// Every change to book/shelf goes through here. The new shelf is built and checked as a whole in a folder
// of its own, and only then takes the place of the old one. Until that moment book/shelf is not touched.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Locale } from '../site/config/i18n.ts';
import { readCover, readShelf, readText, type ShelfBook, type ShelfEdition } from '../site/content/shelf-books.ts';
import { locales, writtenToTheEnd, type BookFile, type EditionRecord, type Names, type ShelfNames } from '../site/content/shelf-file.ts';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
export const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
export const stop = (message: string): never => { throw new Error(message); };

export type Places = {
  /** The private folder, the repository's shelf, and an ignored folder on the same disk for the copy that is checked. */
  drafts: string; shelf: string; work: string;
};
type Files = Map<string, Buffer>;
export type Change = { places: Places; id: string; before: Files; after: Files; book: ShelfBook; candidate: string };

function filesOf(directory: string): Files {
  const files: Files = new Map();
  if (existsSync(directory)) for (const item of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    const file = path.join(item.parentPath, item.name);
    // Finder writes .DS_Store. Git ignores it, so it never leaves this computer.
    if (!item.isDirectory() && item.name !== '.DS_Store') files.set(path.relative(directory, file), item.isFile() ? readFileSync(file) : stop(`${file} is not an ordinary file`));
  }
  return files;
}
const same = (a: Files, b: Files) => a.size === b.size && [...a].every(([name, bytes]) => b.get(name)?.equals(bytes));
export const changedFiles = ({ before, after }: Pick<Change, 'before' | 'after'>) => [
  ...[...after].flatMap(([name, bytes]) => !before.has(name) ? ['+ ' + name] : before.get(name)!.equals(bytes) ? [] : ['~ ' + name]),
  ...[...before.keys()].filter(name => !after.has(name)).map(name => '- ' + name),
].sort((a, b) => a.slice(2).localeCompare(b.slice(2)));

const oldShelf = (work: string) => path.join(work, 'shelf-before');

/** A command that was killed between the two renames below left the old shelf here. Put it back. */
export function recoverShelf({ shelf, work }: Places) {
  if (!existsSync(shelf) && existsSync(oldShelf(work))) renameSync(oldShelf(work), shelf);
}

/** Builds and checks the shelf as it would be. Nothing outside `work` changes. */
export function planChange(places: Places, id: string, edit: (folder: string, shelf: string) => void): Change {
  const { shelf, work } = places;
  recoverShelf(places);
  const candidate = path.join(work, 'shelf-candidate');
  rmSync(candidate, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const before = filesOf(shelf);
  cpSync(shelf, candidate, { recursive: true, filter: file => path.basename(file) !== '.DS_Store' });
  try {
    edit(path.join(candidate, id), candidate);
    const book = readShelf(candidate).books.find(item => item.id === id)!;
    return { places, id, before, after: filesOf(candidate), book, candidate };
  } catch (error) {
    rmSync(candidate, { recursive: true, force: true });
    throw error;
  }
}

export function discardChange({ candidate }: Change) {
  rmSync(candidate, { recursive: true, force: true });
}

/** Puts the checked shelf in place. If that fails, the old one goes back as it was. */
export function applyChange(change: Change) {
  const { places: { shelf, work }, before, after, candidate } = change;
  if (!same(filesOf(shelf), before) || !same(filesOf(candidate), after)) stop('book/shelf changed in the meantime. Nothing was written. Run the command again');
  const old = oldShelf(work);
  rmSync(old, { recursive: true, force: true });
  renameSync(shelf, old);
  try { renameSync(candidate, shelf); } catch (error) {
    renameSync(old, shelf);
    throw error;
  }
  rmSync(old, { recursive: true, force: true });
}

const pick = (names: Names = {}, languages: readonly Locale[]): Names =>
  Object.fromEntries(languages.flatMap(locale => names[locale]?.trim() ? [[locale, names[locale]!.trim()]] : []));
const pickKeys = <Value>(values: Record<string, Value> = {}, keep: (key: string) => boolean) => {
  const kept = Object.entries(values).filter(([key]) => keep(key));
  return kept.length ? Object.fromEntries(kept) : undefined;
};

/** The public book.json. Every field is named here, so a private one cannot come along. */
function publicFile(file: BookFile, languages: readonly Locale[], editions: BookFile['editions'], isPublic: (chapter: string) => boolean, moved?: Record<string, string>): BookFile {
  const { category, tags = [], series, origin = 'original', rights: { licence, author, year } } = file;
  const credit = pick(file.credit, languages), note = pick(file.note, languages);
  const places = pickKeys(file.places, isPublic);
  return {
    category, tags, series: series ? { id: series.id, place: series.place } : null, origin,
    // The source is named even when it was only written in a language that stays private.
    ...origin === 'original' ? {} : { credit: Object.keys(credit).length ? credit : pick(file.credit, locales) },
    ...Object.keys(note).length ? { note } : {},
    original: file.original, title: pick(file.title, languages), line: pick(file.line, languages),
    finished: Object.fromEntries(languages.map(locale => [locale, writtenToTheEnd(file, locale)])),
    ...places ? { places } : {}, ...moved ? { moved } : {},
    rights: { licence, author: { zh: author.zh, en: author.en }, year }, editions,
  };
}

/** `01` is a chapter in the book's own language, `en/01` one in English, `all` every chapter of the original. */
function chosenTexts(book: ShelfBook, wanted: readonly string[]) {
  if (!wanted.length) stop(`Say which chapters: npm run shelf publish ${book.id} 01 02, or all. For new tags or another category, say details`);
  if (wanted.join() === 'details') return [];
  const original = book.file.original;
  const chosen = wanted.flatMap(word => {
    const [, language = original, chapter] = word.match(/^(?:(zh|en)\/)?(\d{1,4}|all)$/) ?? stop(`${word} is not a chapter`);
    const rows = book.editions[language as Locale]?.entries.filter(row => chapter === 'all' || Number(row.slug) === Number(chapter)) ?? [];
    return rows.length ? rows : stop(`${book.id} has no ${language}/${chapter}`);
  });
  return [...new Set(chosen)];
}

const paragraphs = (markdown: string) => new Set(markdown.split(/\n\s*\n/).slice(1).map(text => text.trim()).filter(Boolean));

/** A number belongs to one text. The same title or a fifth of the same paragraphs makes a revision. Anything else is another chapter. */
function isRevision(titles: readonly [string, string], files: readonly [string, string]) {
  if (titles[0] === titles[1]) return true;
  const [before, after] = files.map(file => paragraphs(readText(file).markdown));
  return [...before].filter(text => after.has(text)).length * 5 >= Math.min(before.size, after.size);
}

function checkAddresses(drafts: string, shelf: string, draft: ShelfBook, open: ShelfBook | undefined, chosen: ReturnType<typeof chosenTexts>) {
  const { id, file } = draft;
  for (const row of chosen) {
    const { locale, slug, title, source } = row, name = locale + '/' + slug;
    const edition = open?.editions[locale];
    if (Object.hasOwn(open?.file.moved ?? {}, slug) || Object.hasOwn(open?.file.editions?.[locale]?.withdrawn ?? {}, slug)) {
      stop(`${name} was moved or withdrawn, and readers have saved places there. Give this text a number that was never used`);
    }
    const now = edition?.entries.find(other => Number(other.slug) === Number(slug));
    if (now && now.slug !== slug) stop(`${name} is published as ${locale}/${now.slug}. Name the private file ${now.slug} too, because that is its address`);
    if (now && !isRevision([now.title, title], [path.join(shelf, now.source!), path.join(drafts, source!)])) {
      stop(`${name} is already the address of another text, "${now.title}". Give the new text a number that was never used, and use places in book.json to show it here.\n` +
        `If the published text only has a new number, say so with moved. If this is the same chapter rewritten, publish its new title first.`);
    }
  }
  const moved: Record<string, string> = { ...open?.file.moved };
  for (const [old, now] of Object.entries(file.moved ?? {})) {
    if (moved[old] === now) continue;
    const languages = locales.filter(locale => open?.editions[locale]?.entries.some(row => row.slug === old));
    if (!languages.length) continue;
    for (const locale of languages) {
      const target = chosen.find(row => row.locale === locale && row.slug === now) ?? open!.editions[locale]!.entries.find(row => row.slug === now);
      if (!target) stop(`${locale}/${old} moved to ${now}. Publish ${locale}/${now} in the same command: npm run shelf publish ${id} ${languages.map(item => `${item}/${now}`).join(' ')}`);
    }
    for (const [older, target] of Object.entries(moved)) if (target === old) moved[older] = now;
    moved[old] = now;
  }
  return Object.keys(moved).length ? moved : undefined;
}

/** What one language says about the book. A difference is a correction, even without another text. */
function details({ title, line, note, credit, category, tags, series, origin, rights, places }: BookFile, { locale, entries }: ShelfEdition) {
  return JSON.stringify([title[locale], line?.[locale], note?.[locale], credit?.[locale], category, tags, series, origin,
    rights.licence, rights.author[locale], rights.year, entries.map(({ slug }) => places?.[slug])]);
}

const chapters = (edition: ShelfEdition | undefined) => edition?.entries.map(row => row.slug) ?? [];

/** The checked result of copying the chosen texts into the repository's shelf. Whatever is not chosen stays private. */
export function planPublish(places: Places, id: string | undefined, wanted: readonly string[], date = today()): Change {
  const { drafts, shelf } = places;
  recoverShelf(places);
  const openShelf = readShelf(shelf);
  const { books, ...names } = readShelf(drafts, { open: false, names: openShelf });
  const draft = books.find(item => item.id === id) ?? stop(`No book ${id ?? ''} in ${drafts}`);
  const open = openShelf.books.find(item => item.id === draft.id);
  const chosen = chosenTexts(draft, wanted);
  if (!chosen.length && !(open && Object.keys(open.editions).length)) stop(`${draft.id} is not published yet. Say which chapters to publish`);
  if (!draft.category) {
    stop(`Choose a category first. Write one of these in ${path.join(drafts, draft.id, 'book.json')}:\n` +
      Object.entries(names.categories).map(([key, { zh, en }]) => `  "category": "${key}"   ${zh} / ${en}`).join('\n'));
  }
  const moved = checkAddresses(drafts, shelf, draft, open, chosen);

  return planChange(places, draft.id, (folder, candidate) => {
    const drop = (edition: ShelfEdition | undefined, slug: string) => {
      const row = edition?.entries.find(item => item.slug === slug);
      if (row) rmSync(path.join(candidate, row.source!));
    };
    const editions: BookFile['editions'] = {}, wasMoved = Object.keys(moved ?? {});
    for (const locale of locales) {
      const edition = open?.editions[locale], record = open?.file.editions?.[locale];
      for (const old of wasMoved) drop(edition, old);
      const rows = chosen.filter(row => row.locale === locale);
      for (const { slug, source } of rows) {
        // The same chapter may have changed from plain text to Markdown.
        drop(edition, slug);
        mkdirSync(path.join(folder, locale), { recursive: true });
        copyFileSync(path.join(drafts, source!), path.join(folder, locale, path.basename(source!)));
      }
      const known = chapters(edition), out = new Set([...known.filter(slug => !wasMoved.includes(slug)), ...rows.map(row => row.slug)]);
      if (!out.size && !record) continue;
      const isNew = rows.some(({ slug }) => !known.includes(slug) && !wasMoved.some(old => moved![old] === slug && known.includes(old)));
      const isChanged = wasMoved.some(old => known.includes(old)) ||
        rows.some(({ slug, sha256 }) => known.includes(slug) && edition!.entries.find(row => row.slug === slug)!.sha256 !== sha256);
      const written = chapters(draft.editions[locale]).filter(slug => !Object.hasOwn(record?.withdrawn ?? {}, slug));
      editions[locale] = {
        complete: written.length ? written.every(slug => out.has(slug)) : record?.complete ?? false,
        published: record?.published ?? date, latestChapter: isNew || !record ? date : record.latestChapter,
        ...isChanged ? { corrected: date } : record?.corrected ? { corrected: record.corrected } : {},
        ...record?.withdrawn ? { withdrawn: record.withdrawn } : {},
      } satisfies EditionRecord;
    }
    const languages = locales.filter(locale => editions[locale]);
    const readable = languages.filter(locale => existsSync(path.join(folder, locale)) && readdirSync(path.join(folder, locale)).length);
    // The covers of the private book replace the public ones, so an old one cannot win over a new one.
    const covers = new Map(readable.flatMap(locale => draft.editions[locale]?.coverFile ?? []).map(file => [path.basename(file), file]));
    const cover = (directory: string, locale: Locale) => {
      const file = readCover(directory, locale);
      return file && readFileSync(file).toString('base64');
    };
    const coversBefore = new Map(readable.map(locale => [locale, cover(folder, locale)]));
    for (const file of readdirSync(folder)) if (file.startsWith('cover') && !covers.has(file)) rmSync(path.join(folder, file));
    for (const [name, file] of covers) copyFileSync(file, path.join(folder, name));

    const isPublic = (chapter: string) => languages.some(locale => existsSync(path.join(folder, locale, chapter + '.md')) || existsSync(path.join(folder, locale, chapter + '.txt')));
    const file = publicFile(draft.file, languages, editions, isPublic, moved);
    for (const locale of readable) {
      const edition = open?.editions[locale];
      if (edition && (details(open.file, edition) !== details(file, edition) || coversBefore.get(locale) !== cover(folder, locale))) {
        editions[locale]!.corrected = date;
      }
    }
    writeFileSync(path.join(folder, 'book.json'), json(file));
    // Only the names this book uses go along, and only when the shelf does not have them yet.
    for (const [list, keys] of [['tags', draft.tags], ['series', draft.series ? [draft.series.id] : []]] as const) {
      const added = Object.fromEntries(keys.filter(key => !Object.hasOwn(openShelf[list], key)).map(key => [key, { zh: names[list][key].zh, en: names[list][key].en }]));
      if (Object.keys(added).length) writeFileSync(path.join(candidate, list + '.json'), json({ ...openShelf[list], ...added } satisfies ShelfNames['tags']));
    }
  });
}
