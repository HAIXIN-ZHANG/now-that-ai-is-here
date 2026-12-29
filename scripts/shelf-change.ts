// Every change to book/shelf goes through here. The new shelf is built and checked as a whole in a folder
// of its own, and only then takes the place of the old one. Until that moment book/shelf is not touched.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Locale } from '../site/config/i18n.ts';
import { chapterFiles, isSceneBreak, readableLanguages, readCover, readShelf, readText, shelfHeadings, type Shelf, type ShelfBook, type ShelfEdition } from '../site/content/shelf-books.ts';
import { checkSpelling, locales, movedTo, numbersUsed, writtenToTheEnd, type BookFile, type EditionRecord, type Names, type ShelfNames } from '../site/content/shelf-file.ts';
import { shelfFontFile } from '../site/content/heading-font.ts';
import { parseMarkdown } from '../site/content/markdown.ts';
import { onlyPicture } from '../site/content/picture-file.ts';
import { readingLength } from '../site/content/reading-time.ts';
import { holdsLock, lockShelf, oldShelf, putShelfBack, stop, unlockShelf } from './shelf-state.ts';

export const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
export const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';

export type Places = {
  /** The private folder, the repository's shelf, and an ignored folder on the same disk for the copy that is checked. */
  drafts: string; shelf: string; work: string;
  /** Draws the characters that only these titles and names need, or says null for none. Without it the present file stays. */
  titleFont?: (titles: readonly string[]) => Buffer | null;
};
type Files = Map<string, Buffer>;
export type Change = { places: Places; id: string; before: Files; after: Files; book: ShelfBook; candidate: string; /** What gives the lock back. */ lock: string };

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

/** Built from the public titles and names alone and from nothing before, so a title that was taken back leaves no character. */
export function writeTitleFont(shelf: string, draw: NonNullable<Places['titleFont']>) {
  const file = path.join(shelf, path.basename(shelfFontFile));
  rmSync(file, { force: true });
  const bytes = draw(shelfHeadings(readShelf(shelf)));
  if (bytes) writeFileSync(file, bytes);
}

type Plan = { id: string; edit: (folder: string, shelf: string) => void };

/**
 * Builds and checks the shelf as it would be. Nothing outside `work` changes. The lock comes before the first look
 * at the public shelf and stays until the change is applied or discarded, so no other command works in between.
 */
function planChange<Prepared extends Plan>(places: Places, prepare: (open: Shelf) => Prepared): Change & Prepared {
  const { shelf, work } = places, candidate = path.join(work, 'shelf-candidate');
  const lock = lockShelf(work);
  try {
    putShelfBack(shelf, work);
    const before = filesOf(shelf), plan = prepare(readShelf(shelf));
    rmSync(candidate, { recursive: true, force: true });
    cpSync(shelf, candidate, { recursive: true, filter: file => path.basename(file) !== '.DS_Store' });
    plan.edit(path.join(candidate, plan.id), candidate);
    if (places.titleFont) writeTitleFont(candidate, places.titleFont);
    const book = readShelf(candidate).books.find(item => item.id === plan.id)!;
    return { ...plan, places, before, after: filesOf(candidate), book, candidate, lock };
  } catch (error) {
    discardChange({ candidate, places, lock });
    throw error;
  }
}

export function discardChange({ candidate, places, lock }: Pick<Change, 'candidate' | 'places' | 'lock'>) {
  if (!holdsLock(places.work, lock)) return;
  rmSync(candidate, { recursive: true, force: true });
  unlockShelf(places.work, lock);
}

/** Puts the checked shelf in place. If that fails, the old one goes back as it was. */
export function applyChange(change: Change) {
  const { places: { shelf, work }, before, after, candidate, lock } = change;
  const old = oldShelf(work);
  if (!holdsLock(work, lock)) stop('This command no longer holds the lock on book/shelf. Nothing was written. Run it again');
  try {
    if (!same(filesOf(shelf), before) || !same(filesOf(candidate), after)) stop('book/shelf changed in the meantime. Nothing was written. Run the command again');
    rmSync(old, { recursive: true, force: true });
    renameSync(shelf, old);
    try { renameSync(candidate, shelf); } catch (error) {
      renameSync(old, shelf);
      throw error;
    }
    rmSync(old, { recursive: true, force: true });
  } finally { discardChange(change); }
}

const pick = (names: Names = {}, languages: readonly Locale[]): Names =>
  Object.fromEntries(languages.flatMap(locale => names[locale]?.trim() ? [[locale, names[locale]!.trim()]] : []));
const pickKeys = <Value>(values: Record<string, Value> = {}, keep: (key: string) => boolean) => {
  const kept = Object.entries(values).filter(([key]) => keep(key));
  return kept.length ? Object.fromEntries(kept) : undefined;
};

/** Every field of the public book.json is named here, so a private one cannot come along. Words come only in the languages with something to read. */
function publicFile(file: BookFile, languages: readonly Locale[], isPublic: (chapter: string) => boolean) {
  const { category, tags = [], series, origin = 'original', rights: { licence, author, year } } = file;
  const credit = pick(file.credit, languages), note = pick(file.note, languages), places = pickKeys(file.places, isPublic);
  const [elsewhere] = Object.keys(pick(file.credit, locales));
  if (origin !== 'original' && elsewhere && !Object.keys(credit).length) {
    stop(`The book names its source only in ${elsewhere}, and no ${elsewhere} chapter is public. Write its credit in ${languages.join(' or ')} too`);
  }
  return {
    category, tags, series: series ? { id: series.id, place: series.place } : null, origin,
    ...origin === 'original' ? {} : { credit },
    ...Object.keys(note).length ? { note } : {},
    original: file.original, title: pick(file.title, languages), line: pick(file.line, languages),
    finished: Object.fromEntries(languages.map(locale => [locale, writtenToTheEnd(file, locale)])),
    ...places ? { places } : {},
    rights: { licence, author: { zh: author.zh, en: author.en }, year },
  } satisfies BookFile;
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

const paragraphs = (markdown: string) => new Set(markdown.split(/\n\s*\n/).slice(1).map(text => text.trim()).filter(text => text && !isSceneBreak(text)));

/** A number belongs to one text. The same title or a fifth of the same paragraphs makes a revision. Anything else is another chapter. */
function isRevision(titles: readonly [string, string], files: readonly [string, string]) {
  if (titles[0] === titles[1]) return true;
  const [before, after] = files.map(file => paragraphs(readText(file).markdown));
  const shorter = Math.min(before.size, after.size);
  return shorter > 0 && [...before].filter(text => after.has(text)).length * 5 >= shorter;
}

/** Whether there is anything to read below the title. Headings, scene breaks and punctuation alone are not a chapter. */
function hasWords(file: string) {
  const { tree } = parseMarkdown(readText(file).markdown);
  const { characters, words } = readingLength({ ...tree, children: tree.children.filter(node => node.type !== 'heading') });
  return characters + words > 0;
}

/** The text below the title, whichever computer ended its lines. */
function bodyOf(file: string) {
  const markdown = readText(file).markdown.replace(/\r\n?/g, '\n');
  const title = parseMarkdown(markdown).tree.children.find(node => node.type === 'heading' && node.depth === 1)?.position;
  return (markdown.slice(0, title?.start.offset ?? 0) + markdown.slice(title?.end.offset ?? 0)).replace(/^\n+|\n+$/g, '');
}

type Row = ShelfEdition['entries'][number];
const wasWithdrawn = (open: ShelfBook | undefined, { locale, slug }: Row) => !!open && movedTo(open.file, locale, slug) === null;

function checkAddresses({ drafts, shelf }: Places, { id }: ShelfBook, open: ShelfBook | undefined, chosen: readonly Row[], restore: boolean) {
  for (const row of chosen) {
    const { locale, slug, title, source } = row, name = locale + '/' + slug;
    if (!hasWords(path.join(drafts, source!))) stop(`${path.join(drafts, source!)} has a title and no words below it. Write the chapter first, or leave it out of this command`);
    const now = open?.file.moved?.[slug];
    if (now) stop(`${name} was moved to ${now}, and readers have saved places there. Give this text a number that was never used`);
    if (!restore && wasWithdrawn(open, row)) {
      stop(`${name} was withdrawn, and readers have saved places there. Give another text a number that was never used.\n` +
        `To bring the same text back to its address: npm run shelf publish ${id} ${name} restore`);
    }
    if (restore && !wasWithdrawn(open, row)) stop(`${name} was not withdrawn, so there is nothing to restore. Publish it without the word restore`);
    const old = open?.editions[locale]?.entries.find(other => other.slug === slug);
    if (old && !isRevision([old.title, title], [path.join(shelf, old.source!), path.join(drafts, source!)])) {
      stop(`${name} is already the address of another text, "${old.title}". Give the new text a number that was never used, and use places in book.json to show it here.\n` +
        `If the published text only has a new number, say so with moved. If this is the same chapter rewritten, publish its new title first.`);
    }
  }
}

/** The old numbers and where each leads after this command. A chapter takes its own text along, to a number that its language never used. */
function checkMoves({ drafts, shelf }: Places, { id, file }: ShelfBook, open: ShelfBook | undefined, chosen: readonly Row[]) {
  const moved: Record<string, string> = { ...open?.file.moved }, moves = Object.entries(file.moved ?? {});
  const published = (chapter: string) => locales.flatMap(locale => open?.editions[locale]?.entries.filter(row => row.slug === chapter) ?? []);
  for (const [old, now] of moves) {
    if (!open || moved[old] === now) continue;
    const rows = published(old);
    if (!rows.length) {
      // An older address follows when the chapter it leads to moves on, and a number that was never public has no address.
      if (moved[old] && file.moved![moved[old]] !== now) stop(`${old} leads to ${moved[old]} since it was published. Correct moved in book.json`);
      if (!moved[old] && locales.some(locale => movedTo(open.file, locale, old) === null)) stop(`${old} was withdrawn, and its address keeps the notice. In book.json, take it out of moved`);
      continue;
    }
    const other = moves.find(([chapter, target]) => chapter !== old && target === now && published(chapter).length);
    if (other) stop(`${old} and ${other[0]} both move to ${now}, but a number has one text. Correct moved in book.json`);
    for (const { locale, title, source } of rows) {
      if (published(now).some(row => row.locale === locale) || movedTo(open.file, locale, now) !== undefined) {
        stop(`${locale}/${old} cannot move to ${now}, which was the address of another text. Give the file a number that was never used, and correct moved in book.json`);
      }
      const target = chosen.find(row => row.locale === locale && row.slug === now) ??
        stop(`${locale}/${old} moved to ${now}. Publish ${locale}/${now} in the same command: npm run shelf publish ${id} ${rows.map(row => `${row.locale}/${now}`).join(' ')}`);
      // Old links and saved places follow a move without a word, so nothing but the title may differ.
      if (bodyOf(path.join(shelf, source!)) !== bodyOf(path.join(drafts, target.source!))) {
        stop(`${locale}/${now} does not have exactly the text of ${locale}/${old}, "${title}", so its readers cannot be sent there. Only the title may differ.\n` +
          `A move and a revision are two commands: publish ${locale}/${now} with the old text first, then again with the new one. If it is another chapter, correct moved in book.json`);
      }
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

const coverBytes = (folder: string, locale: Locale) => {
  const file = readCover(folder, locale);
  return file && readFileSync(file).toString('base64');
};

function replaceCovers(folder: string, files: readonly string[]) {
  for (const name of readdirSync(folder)) if (name.startsWith('cover')) rmSync(path.join(folder, name));
  for (const file of files) writeFileSync(path.join(folder, path.basename(file)), onlyPicture(readFileSync(file)));
}

/** What this command records about one language, or nothing for one that was never published. */
function recordOf(draft: ShelfBook, open: ShelfBook | undefined, locale: Locale, rows: readonly Row[], moved: Record<string, string> | undefined, date: string, restore: boolean): EditionRecord | undefined {
  const edition = open?.editions[locale], record = open?.file.editions?.[locale], known = chapters(edition);
  const left = known.filter(slug => moved?.[slug]), arrived = left.map(slug => moved![slug]);
  const out = new Set([...known.filter(slug => !left.includes(slug)), ...rows.map(row => row.slug)]);
  if (!out.size) return record;
  const withdrawn = pickKeys(record?.withdrawn, slug => !out.has(slug)) ?? {};
  const isNew = !restore && rows.some(({ slug }) => !known.includes(slug) && !arrived.includes(slug));
  const isChanged = restore && rows.length > 0 || left.length > 0 || rows.some(({ slug, sha256 }) => edition?.entries.some(row => row.slug === slug && row.sha256 !== sha256));
  // Only the private folder knows what is written. A withdrawn chapter stays missing until it is back, or the author deletes it there.
  const written = chapters(draft.editions[locale]);
  const missing = written.length ? written.filter(slug => withdrawn[slug] && Number(slug)).length : record?.missing;
  return {
    complete: written.length ? written.every(slug => out.has(slug) || withdrawn[slug]) : record?.complete ?? false,
    ...missing ? { missing } : {},
    published: record?.published ?? date, latestChapter: isNew || !record ? date : record.latestChapter,
    ...isChanged ? { corrected: date } : record?.corrected ? { corrected: record.corrected } : {},
    ...Object.keys(withdrawn).length ? { withdrawn } : {},
  };
}

function publishing(places: Places, openShelf: Shelf, id: string | undefined, words: readonly string[], date: string) {
  const { drafts } = places;
  // Only this one. Another private book may be unfinished in any way without holding it up.
  const { books: [draft = stop(`No book ${id ?? ''} in ${drafts}`)], ...names } = readShelf(drafts, { open: false, names: openShelf, only: id ?? '' });
  const open = openShelf.books.find(item => item.id === draft.id);
  // The public file first, because its spelling is the address.
  if (open) checkSpelling([open, draft].flatMap(({ file, editions }) => numbersUsed(locales.flatMap(locale => chapters(editions[locale])), file)), stop);
  const restore = words.includes('restore'), wanted = words.filter(word => word !== 'restore');
  // With `restore`, `all` means every chapter that was withdrawn.
  const chosen = chosenTexts(draft, wanted).filter(row => !restore || wasWithdrawn(open, row) || !wanted.some(word => word.endsWith('all')));
  if (restore && !chosen.length) stop(`${draft.id} has no withdrawn chapter to restore there`);
  if (!chosen.length && !(open && Object.keys(open.editions).length)) stop(`${draft.id} is not published yet. Say which chapters to publish`);
  if (!draft.category) {
    stop(`Choose a category first. Write one of these in ${path.join(drafts, draft.id, 'book.json')}:\n` +
      Object.entries(names.categories).map(([key, { zh, en }]) => `  "category": "${key}"   ${zh} / ${en}`).join('\n'));
  }
  checkAddresses(places, draft, open, chosen, restore);
  const moved = checkMoves(places, draft, open, chosen);

  const edit: Plan['edit'] = (folder, candidate) => {
    const drop = (edition: ShelfEdition | undefined, slug: string) => {
      const row = edition?.entries.find(item => item.slug === slug);
      if (row) rmSync(path.join(candidate, row.source!));
    };
    const editions: BookFile['editions'] = {};
    for (const locale of locales) {
      const edition = open?.editions[locale];
      for (const old of Object.keys(moved ?? {})) drop(edition, old);
      const rows = chosen.filter(row => row.locale === locale);
      for (const { slug, source } of rows) {
        // The same chapter may have changed from plain text to Markdown.
        drop(edition, slug);
        mkdirSync(path.join(folder, locale), { recursive: true });
        copyFileSync(path.join(drafts, source!), path.join(folder, locale, path.basename(source!)));
      }
      const record = recordOf(draft, open, locale, rows, moved, date, restore);
      if (record) editions[locale] = record;
    }
    const readable = readableLanguages(folder), withdrawn = locales.filter(locale => editions[locale] && !readable.includes(locale));
    // The covers of the private book replace the public ones, so an old one cannot win over a new one.
    const coversBefore = new Map(readable.map(locale => [locale, coverBytes(folder, locale)]));
    replaceCovers(folder, readable.flatMap(locale => draft.editions[locale]?.coverFile ?? []));

    const texts = new Set(readable.flatMap(locale => chapterFiles(folder, locale).map(name => path.parse(name).name)));
    const words = publicFile(draft.file, readable, chapter => texts.has(chapter));
    // A withdrawn language shows nothing but its notice, which has the last title that was public.
    const file: BookFile = { ...words, title: { ...pick(open?.file.title, withdrawn), ...words.title }, ...moved ? { moved } : {}, editions };
    for (const locale of readable) {
      const edition = open?.editions[locale];
      if (edition && (details(open.file, edition) !== details(file, edition) || coversBefore.get(locale) !== coverBytes(folder, locale))) {
        editions[locale]!.corrected = date;
      }
    }
    writeFileSync(path.join(folder, 'book.json'), json(file));
    // Only the names this book uses go along, and only when the shelf does not have them yet.
    for (const [list, keys] of [['tags', draft.tags], ['series', draft.series ? [draft.series.id] : []]] as const) {
      const added = Object.fromEntries(keys.filter(key => !Object.hasOwn(openShelf[list], key)).map(key => [key, { zh: names[list][key].zh, en: names[list][key].en }]));
      if (Object.keys(added).length) writeFileSync(path.join(candidate, list + '.json'), json({ ...openShelf[list], ...added } satisfies ShelfNames['tags']));
    }
  };
  return { id: draft.id, draft, edit };
}

/** The checked result of copying the chosen texts into the repository's shelf. Whatever is not chosen stays private. */
export const planPublish = (places: Places, id: string | undefined, words: readonly string[], date = today()) =>
  planChange(places, open => publishing(places, open, id, words, date));

function removeUnusedCovers(folder: string, languages: readonly Locale[]) {
  const used = languages.map(locale => path.basename(readCover(folder, locale) ?? ''));
  for (const name of readdirSync(folder)) if (name.startsWith('cover') && !used.includes(name)) rmSync(path.join(folder, name));
}

/** Nothing is left to describe, so only the title, the author, the category and the numbers stay. */
function forgetDescription(file: BookFile) {
  Object.assign(file, { tags: [], series: null, origin: 'original' } satisfies Partial<BookFile>);
  for (const field of ['line', 'note', 'credit'] as const) delete file[field];
}

function withdrawing({ books }: Shelf, id: string | undefined, wanted: readonly string[], date: string): Plan {
  const open = books.find(book => book.id === id) ?? stop(`No published book ${id ?? ''}. Only a published one can be withdrawn`);
  if (!wanted.length) stop(`Say what: npm run shelf withdraw ${open.id} 04 for a chapter in every language, en/04 for one language, or all for the whole book`);
  const entries = locales.flatMap(locale => open.editions[locale]?.entries ?? []);
  const gone = new Set(wanted.flatMap(word => {
    const [, language, chapter] = word.match(/^(?:(zh|en)\/)?(\d{1,4}|all)$/) ?? stop(`${word} is not a chapter`);
    const rows = entries.filter(row => (!language || row.locale === language) && (chapter === 'all' || Number(row.slug) === Number(chapter)));
    return rows.length ? rows : stop(`${open.id} has no published ${word}`);
  }));
  const edit: Plan['edit'] = (folder, candidate) => {
    const file = structuredClone(open.file);
    for (const row of gone) {
      rmSync(path.join(candidate, row.source!));
      const record = file.editions![row.locale]!;
      record.withdrawn = { ...record.withdrawn, [row.slug]: date };
      record.corrected = date;
      if (row.order) record.missing = (record.missing ?? 0) + 1;
    }
    const left = entries.filter(row => !gone.has(row)), languages = locales.filter(locale => left.some(row => row.locale === locale));
    for (const locale of locales) if (!languages.includes(locale)) {
      rmSync(path.join(folder, locale), { recursive: true, force: true });
      for (const field of ['line', 'note'] as const) delete file[field]?.[locale];
      // The source stays named, in the withdrawn language if there is no other.
      if (languages.some(other => file.credit?.[other])) delete file.credit![locale];
    }
    removeUnusedCovers(folder, languages);
    file.places = pickKeys(file.places, slug => left.some(row => row.slug === slug));
    if (!file.places) delete file.places;
    if (!languages.length) forgetDescription(file);
    writeFileSync(path.join(folder, 'book.json'), json(file));
  };
  return { id: open.id, edit };
}

/** The checked result of taking chapters, or with `all` the whole book, off the shelf. The numbers stay, without a word of the text. */
export const planWithdraw = (places: Places, id: string | undefined, wanted: readonly string[], date = today()) =>
  planChange(places, open => withdrawing(open, id, wanted, date));
