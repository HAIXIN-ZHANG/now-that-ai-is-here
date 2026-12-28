import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, type Dirent } from 'node:fs';
import path from 'node:path';
import { bookRoot, type ShelfFacts, type ShelfId } from '../config/books.ts';
import { localePath, type Locale } from '../config/i18n.ts';
import { shelfKinds } from '../config/shelf-section.ts';
import { licenceIn, licences, type Rights } from '../config/rights.ts';
import type { LoadedChapter } from './load-book.ts';
import { fontCharacters, shelfFontFile } from './heading-font.ts';
import { parseMarkdown } from './markdown.ts';
import { pictureProblem } from './picture-file.ts';
import { minutesToRead, readingLength, type ReadingLength } from './reading-time.ts';
import {
  checkFile, checkNames, checkSpelling, completeness, formerChapters, locales, movedTo, numbersUsed, shelfIdProblem,
  type BookFile, type Fail, type Names, type ShelfNames, type SharedNames,
} from './shelf-file.ts';
import { sortShelf, type Origin, type RowEdition, type ShelfGroups, type ShelfList, type ShelfRow } from './shelf-list.ts';
import type { FormerChapters } from '../reading-progress/model.ts';
import { checkSourceLinks, previewChapters, previewEditions, type CatalogueEdition, type PreviewEdition, type PreviewEntry } from './preview-books.ts';

// One folder is one book:
//   <id>/book.json            what the book is. shelf-file.ts describes it.
//   <id>/zh/01.md, 02.txt     one text per chapter. The number is its address for good, and 00 is a preface.
//   <id>/en/01.md             the same number is the same chapter in English
//   <id>/cover.webp           optional. cover-zh.webp and cover-en.webp replace it in one language.
//   titles.woff2              the heading font for the characters that only these titles need. `publish` builds it.
//   categories.json, tags.json, series.json   each key with its name in zh and en, shared by the books.
// The folder name is the ID and the address, so nothing here repeats it.
// Chapter lists, lengths, reading times and digests are read from the files and never typed.

/** The published books. The private ones stay outside the repository: see scripts/shelf.ts. */
export const shelfDirectory = path.join('book', 'shelf');

export type ShelfEdition = PreviewEdition & {
  bookId: ShelfId; line: string | null; shelf: ShelfFacts;
  /** Where the texts and the cover are read from. These never reach a page. */
  directory: string; coverFile: string | null;
  length: ReadingLength;
  /** Its chapters, a preface not counted. */
  chapters: number;
  former: FormerChapters;
} & Pick<RowEdition, 'finished' | 'missing' | 'published' | 'latestChapter' | 'corrected'>;
export type ShelfBook = ShelfGroups & {
  id: ShelfId; origin: Origin; rights: Rights; file: BookFile;
  /** The languages with something to read. A withdrawn book has none. */
  editions: Partial<Record<Locale, ShelfEdition>>;
};
export type Shelf = ShelfNames & { books: ShelfBook[] };

/** A break between scenes: a line of three or more of one usual mark, with or without spaces. Two dashes alone are somebody's silence. */
export const isSceneBreak = (line: string) => /^\s*([*＊\-－—※☆★◇◆·・•])(?:\s*\1){2,}\s*$/.test(line);

/** Plain text has no markup: the first line is the title and every other line is a paragraph. */
export function plainTextToMarkdown(text: string) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return lines.map((line, index) => index && isSceneBreak(line) ? '***'
    : (index ? '' : '# ') + line.replace(/[!-/:-@[-`{-~]/g, '\\$&')).join('\n\n');
}

export function readText(file: string) {
  const bytes = readFileSync(file);
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new Error('save it as UTF-8 text'); }
  return { sha256: createHash('sha256').update(bytes).digest('hex'), markdown: file.endsWith('.txt') ? plainTextToMarkdown(text) : text };
}

function parseText(file: string) {
  const { sha256, markdown } = readText(file);
  const parsed = parseMarkdown(markdown);
  checkSourceLinks(parsed.tree);
  return { ...parsed, sha256 };
}

// Finder writes this file. Git ignores it, so it never leaves the computer.
const fromFinder = (item: Dirent) => item.name === '.DS_Store' && item.isFile();

/** The chapter files of one language. */
export function chapterFiles(folder: string, locale: Locale) {
  const files = path.join(folder, locale);
  return existsSync(files) ? readdirSync(files, { withFileTypes: true }).filter(item => item.isFile() && /^\d{2,4}\.(?:md|txt)$/.test(item.name)).map(({ name }) => name) : [];
}
/** The languages that can be read now: those with a chapter. A record of publishing alone, as a withdrawn edition leaves, does not count. */
export const readableLanguages = (folder: string) => locales.filter(locale => chapterFiles(folder, locale).length);

type Folder = { directory: string; id: ShelfId; file: BookFile; open: boolean; fail: Fail };

function readChapters({ directory, id, file, open, fail }: Folder, locale: Locale, finished: boolean) {
  const length: ReadingLength = { characters: 0, words: 0 };
  const folder = path.join(directory, id, locale);
  if (!existsSync(folder)) return { entries: [], length };
  const { places = {}, moved = {}, editions } = file;
  const names = chapterFiles(path.join(directory, id), locale);
  const other = open && readdirSync(folder, { withFileTypes: true }).find(item => !fromFinder(item) && !names.includes(item.name));
  if (other) fail(`${locale}/${other.name} is not a chapter. Name chapters 01.md or 01.txt`);
  const files = names.map(name => ({ name, slug: name.split('.')[0], file: Number.parseInt(name) }));
  const texts = files.map(chapter => ({ ...chapter, order: chapter.file && (places[chapter.slug] ?? chapter.file) })).sort((a, b) => a.order - b.order);
  const seen = new Set<number>(), titles = new Map<string, string>();
  texts.forEach(({ name, slug, file: number, order }, index) => {
    if (seen.has(number)) fail(`${locale} has two files for chapter ${number}`);
    seen.add(number);
    if (order === texts[index - 1]?.order) fail(`${locale} shows two chapters as number ${order}. Correct places in book.json`);
    // An address keeps its text, or a saved place would open a stranger.
    // `moved` counts for both languages, so the text in the other one is often what is left at the old number.
    if (Object.hasOwn(moved, slug)) {
      const now = moved[slug], free = !files.some(other => other.file === Number(now));
      fail(`${path.join(folder, name)} is in the way, because moved in book.json sends chapter ${slug} to ${now} in both languages. ` +
        (free ? `Rename that file to ${now}${path.extname(name)}` : `${locale}/${now} is there already, so give that file a number that was never used or take it out of the folder`));
    }
    if (movedTo(file, locale, slug) === null) fail(`${locale}/${slug} was withdrawn. A used number never gets another text`);
  });
  const entries = texts.map(({ name, slug, order }): PreviewEntry => {
    let text;
    try { text = parseText(path.join(folder, name)); }
    catch (error) { return fail(`${locale}/${name}: ${(error as Error).message}`); }
    // Two browser tabs or two search results must not read the same.
    const twin = titles.get(text.title);
    if (twin) fail(`${locale}/${name} has the title of ${locale}/${twin}. Give each chapter its own title, or if ${slug} is that chapter with a new number, say so with moved in book.json`);
    if (!text.title.trim()) fail(`${locale}/${name}: give each chapter its own title`);
    titles.set(text.title, name);
    const { characters, words } = readingLength(text.tree);
    length.characters += characters;
    length.words += words;
    // A preface and a finished story in one piece have no number to show. What is left of a longer book is not its full text.
    const number = order === 0 || finished && texts.length === 1 && !editions?.[locale]?.withdrawn ? null : order;
    const zh = locale === 'zh';
    return {
      bookId: id, locale, order, number, part: number === null ? 0 : 1, partTitle: null, kind: 'chapter',
      label: number !== null ? zh ? `第 ${number} 章` : `Chapter ${number}` : order === 0 ? zh ? '序' : 'Preface' : zh ? '全文' : 'Full text',
      title: text.title, slug, source: [id, locale, name].join('/'), sha256: text.sha256,
    };
  });
  return { entries, length };
}

export function readCover(folder: string, locale: Locale) {
  const names = ['cover-' + locale, 'cover'].flatMap(name => ['.webp', '.jpg', '.png'].map(extension => name + extension));
  return names.map(name => path.join(folder, name)).find(existsSync) ?? null;
}

function readJson(file: string, fail: (problem: string) => never) {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return fail(path.basename(file) + ' is missing or is not valid JSON'); }
}

function readEdition(book: Folder, locale: Locale): ShelfEdition | undefined {
  const { directory, id, file, open, fail } = book;
  const folder = path.join(directory, id), record = file.editions?.[locale];
  const { finished, missing } = completeness(file, locale, open);
  const { entries, length } = readChapters(book, locale, finished);
  if (open && !entries.length && record && !record.withdrawn) fail(`${locale} was published and has no chapters. Take a book back with npm run shelf withdraw`);
  if (!entries.length) return;
  if (open && !record) fail(`nothing says that ${locale} was published. Use npm run shelf publish`);
  const chapters = entries.filter(row => row.order > 0).length;
  if (open && !chapters) fail(`${locale} has a preface and no chapter yet`);
  const title = file.title[locale]?.trim() || fail(`it has ${locale} chapters and no ${locale} title`);
  const author = file.rights.author[locale];
  const coverFile = readCover(folder, locale);
  if (coverFile && statSync(coverFile).size > 1_000_000) fail('a cover must be under 1 MB');
  return {
    bookId: id, locale, title, author, notice: '', entries, about: [], line: file.line?.[locale]?.trim() || null, directory, coverFile, length,
    chapters, finished, missing, former: formerChapters(file, locale, entries.map(row => row.slug)),
    published: record?.published ?? null, latestChapter: record?.latestChapter ?? null, corrected: record?.corrected ?? null,
    shelf: { title, author, licence: licenceIn(file.rights.licence, locale), cover: coverFile && `/shelf-files/${id}-${locale}${path.extname(coverFile)}` },
  };
}

function readShelfBook(directory: string, id: ShelfId, names: ShelfNames, open: boolean): ShelfBook {
  const fail = (problem: string): never => { throw new Error(`Shelf book "${id}": ${problem}`); };
  const problem = shelfIdProblem(id);
  if (problem) fail(problem);
  const folder = path.join(directory, id);
  const file: BookFile = readJson(path.join(folder, 'book.json'), fail);
  checkFile(file, names, open, fail);
  // A note beside a published book would go public with it. A private folder can hold anything.
  if (open) for (const item of readdirSync(folder, { withFileTypes: true })) {
    const { name } = item, isLanguage = (locales as readonly string[]).includes(name);
    if (fromFinder(item)) continue;
    if (isLanguage ? !item.isDirectory() : !item.isFile() || !/^(?:book\.json|cover(?:-zh|-en)?\.(?:webp|jpg|png))$/.test(name)) fail(`${name} does not belong here`);
    if (!name.startsWith('cover')) continue;
    const wrong = pictureProblem(readFileSync(path.join(folder, name)), path.extname(name));
    if (wrong) fail(`${name} ${wrong}. Copy covers here with npm run shelf publish, which takes everything but the picture out`);
  }
  const { rights: { licence, author, year }, category = null, tags = [], series = null, origin = 'original' } = file;
  const editions = Object.fromEntries(locales.flatMap(locale => {
    const edition = readEdition({ directory, id, file, open, fail }, locale);
    return edition ? [[locale, edition]] : [];
  }));
  checkSpelling(numbersUsed(locales.flatMap(locale => chapterFiles(folder, locale).map(name => path.parse(name).name)), file), fail);
  return { id, category, tags, series, origin, rights: { licence: licences[licence], author, year }, file, editions };
}

/** One shared list. A private list can add names and never change one that is public. */
function readNames(directory: string, list: keyof ShelfNames, before?: SharedNames): SharedNames {
  const fail = (problem: string): never => { throw new Error('Shelf: ' + problem); };
  const file = path.join(directory, list + '.json');
  const own: SharedNames = existsSync(file) ? readJson(file, fail) : {};
  if (before) for (const [id, name] of Object.entries(own)) {
    const open = before[id];
    if (name?.topic !== undefined && !open?.topic) fail(`${list}.json: only book/shelf/${list}.json marks a topic, and "${id}" is private`);
    if (open && (name.zh !== open.zh || name.en !== open.en || (name.topic ?? open.topic) !== open.topic)) {
      fail(`${list}.json: "${id}" already has a public name, ${open.zh} / ${open.en}. Other books use it, so change it in book/shelf/${list}.json or take another key`);
    }
  }
  const names = { ...own, ...before };
  checkNames(list, names, fail);
  return names;
}

/** Everything about the shelf that a page sets in the heading font: the titles, and the names above a list of books. */
export function shelfHeadings({ books, tags, series }: Pick<Shelf, 'books' | 'tags' | 'series'>) {
  if (!books.length) return [];
  const names = [...Object.values(series), ...Object.values(tags).filter(({ topic }) => topic)].flatMap(({ zh, en }) => [zh, en]);
  return [...books.flatMap(({ editions }) => Object.values(editions).map(({ title }) => title)), ...names];
}

/** Reads and checks every book in a folder, or `only` one. `open` is the repository's own folder, where nothing else may lie around. */
export function readShelf(directory: string, { open = true, names: before, only }: { open?: boolean; names?: ShelfNames; only?: string } = {}): Shelf {
  // The private folder may add tags and series. The categories are the shelf's own and few.
  const names: ShelfNames = {
    categories: before?.categories ?? readNames(directory, 'categories'),
    tags: readNames(directory, 'tags', before?.tags), series: readNames(directory, 'series', before?.series),
  };
  if (!existsSync(directory)) return { ...names, books: [] };
  if (open) for (const item of readdirSync(directory, { withFileTypes: true })) {
    if (!fromFinder(item) && !(item.isDirectory() ? shelfIdProblem(item.name) === null : item.isFile() && /^(?:(?:categories|tags|series)\.json|titles\.woff2)$/.test(item.name))) {
      throw new Error(`Shelf: ${item.name} does not belong in book/shelf. Everything there is public once it is pushed`);
    }
  }
  const books = readdirSync(directory, { withFileTypes: true })
    .filter(item => item.isDirectory() && !item.name.startsWith('.') && (only === undefined || item.name === only))
    .map(item => readShelfBook(directory, item.name as ShelfId, names, open));
  // Name both folders, because the shelf may hold hundreds.
  const unique = (what: string, value: (book: ShelfBook) => string | undefined) => {
    const seen = new Map<string, ShelfId>();
    for (const book of books) {
      const own = value(book);
      if (own === undefined) continue;
      const other = seen.get(own);
      if (other) throw new Error(`Shelf: two books have the same ${what}, ${own}: ${path.join(directory, other)} and ${path.join(directory, book.id)}`);
      seen.set(own, book.id);
    }
  };
  for (const locale of locales) unique(locale + ' title', book => book.editions[locale]?.title);
  // A character of a private title would show in the public file, so it may hold nothing else.
  const font = path.join(directory, path.basename(shelfFontFile));
  if (open && existsSync(font)) {
    const known = new Set([...shelfHeadings({ ...names, books }), ...books.flatMap(({ file }) => Object.values(file.title))].join(''));
    const others = [...fontCharacters(readFileSync(font), Infinity)].filter(character => !known.has(character));
    if (others.length) throw new Error(`Shelf: titles.woff2 holds characters that no published title has: ${others.join('')}. Build it again: npm run heading-font`);
  }
  unique('place in a series', ({ series }) => series ? series.id + ' ' + series.place : undefined);
  return { ...names, books };
}

const isLive = process.env.NODE_ENV === 'development';

// Private texts have one way in: `npm run shelf preview` names their folder to the development server
// it starts. A build refuses it even in an environment that sets both values.
function privateShelf(names: ShelfNames): Shelf {
  const directory = isLive && process.env.NEXT_PHASE !== 'phase-production-build' && !process.env.CI && process.env.SHELF_PREVIEW_FOLDER;
  return directory ? readShelf(directory, { open: false, names }) : { ...names, books: [] };
}

/** The books with something to read. The shelf is open as soon as there is one, and nobody has to say so. */
export function readableBooks({ books }: Pick<Shelf, 'books'>) {
  return books.filter(({ editions }) => locales.some(locale => editions[locale]));
}

/** The kinds of text that the footer lists: in Chinese those on the shelf's page, which shows both languages, and in English those with a book in English. */
export function kindsWithBooks({ books }: Pick<Shelf, 'books'>): Record<Locale, { id: string; name: string }[]> {
  const kinds = (locale: Locale) => shelfKinds.filter(({ id }) => readableBooks({ books }).some(book => book.category === id && (locale === 'zh' || book.editions.en)))
    .map(({ id, name }) => ({ id, name: name[locale] }));
  return { zh: kinds('zh'), en: kinds('en') };
}

let built: Shelf | undefined;

/** The shelf this site shows. A preview adds the private books. */
export function siteShelf(): Shelf {
  if (built && !isLive) return built;
  const shelf = readShelf(shelfDirectory);
  const drafts = privateShelf(shelf);
  const own = new Set(drafts.books.map(book => book.id));
  return built = { ...drafts, books: [...shelf.books.filter(book => !own.has(book.id)), ...drafts.books] };
}

export function shelfEditions(): ShelfEdition[] {
  return siteShelf().books.flatMap(book => locales.flatMap(locale => book.editions[locale] ?? []));
}

export function shelfEdition(id: string, locale: Locale) {
  return siteShelf().books.find(book => book.id === id)?.editions[locale];
}

/** An address that was published and has no text of its own now. It opens a short notice. */
export type ShelfNotice = {
  bookId: ShelfId; locale: Locale; route: string; book: ShelfFacts;
  /** The chapter's old number, or null for a whole book. */
  chapter: number | null;
  /** Where to go from here: the chapter's new place, the book's own page, its other language or the home page. */
  to: { kind: 'chapter' | 'book' | 'other-language' | 'home'; route: string; title: string | null };
};

export function shelfNotices({ books }: Pick<Shelf, 'books'> = siteShelf()): ShelfNotice[] {
  return books.flatMap(({ id, file, rights, editions }) => locales.flatMap((locale): ShelfNotice[] => {
    const edition = editions[locale], root = bookRoot(id, locale);
    const chapter = (slug: string) => `${root}read/${slug}/`;
    if (edition) return Object.entries(edition.former).map(([old, now]) => ({
      bookId: id, locale, book: edition.shelf, route: chapter(old), chapter: Number(old),
      to: now ? { kind: 'chapter', route: chapter(now), title: edition.entries.find(row => row.slug === now)!.title } : { kind: 'book', route: root, title: edition.title },
    }));
    const record = file.editions?.[locale];
    if (!record) return [];
    const other = editions[locale === 'zh' ? 'en' : 'zh'];
    const book = { title: file.title[locale]!, author: rights.author[locale], licence: rights.licence, cover: null };
    const to: ShelfNotice['to'] = other ? { kind: 'other-language', route: bookRoot(id, other.locale), title: other.title } : { kind: 'home', route: localePath(locale), title: null };
    const gone = Object.keys(formerChapters(file, locale, [])).map(slug => ({ route: chapter(slug), chapter: Number(slug) }));
    return [{ route: root, chapter: null }, { route: root + 'read/', chapter: null }, ...gone].map(page => ({ bookId: id, locale, book, to, ...page }));
  }));
}

const inLanguage = (texts: Names | undefined, locale: Locale) => texts?.[locale]?.trim() || null;

function rowEditionOf({ id, file: { credit, note } }: ShelfBook, edition: ShelfEdition): RowEdition {
  const { locale, title, line, author, length, chapters, finished, missing, published, latestChapter, corrected, shelf: { cover } } = edition;
  return {
    language: locale, title, line, author, cover, home: bookRoot(id, locale),
    // A credit in the wrong language still beats none. A note is only useful to someone who can read it.
    credit: inLanguage(credit, locale) ?? inLanguage(credit, 'zh') ?? inLanguage(credit, 'en'), note: inLanguage(note, locale),
    chapters, length: length.characters + length.words, minutes: minutesToRead(length), finished, missing, published, latestChapter, corrected,
  };
}

/**
 * The books for a page in one language, the latest new chapter first, with only the names they use. Each
 * row holds every edition of its book, so a filter by language needs no second list. `rowEdition` picks one.
 * This is all a browser script needs for the functions in shelf-list.ts.
 */
export function shelfList(locale: Locale, shelf: Shelf = siteShelf()): ShelfList {
  const books = sortShelf(readableBooks(shelf).map((book): ShelfRow => {
    const { id, category, tags, series, origin, editions } = book;
    return { id, category, tags, series, origin,
      editions: Object.fromEntries(locales.flatMap(language => editions[language] ? [[language, rowEditionOf(book, editions[language])]] : [])) };
  }), locale);
  const used = (names: SharedNames, keys: readonly (string | null | undefined)[]) =>
    Object.fromEntries(Object.entries(names).flatMap(([id, name]) => keys.includes(id) ? [[id, name[locale]]] : []));
  const tags = used(shelf.tags, books.flatMap(row => row.tags));
  return {
    locale, categories: used(shelf.categories, books.map(row => row.category)), tags, topics: Object.keys(tags).filter(id => shelf.tags[id].topic),
    series: used(shelf.series, books.map(row => row.series?.id)), books,
  };
}

/** The same books in groups, in the order of categories.json. Private books without a category come last. */
export function shelfByCategory(locale: Locale, list = shelfList(locale)) {
  return [...Object.keys(list.categories), null].flatMap(category => {
    const books = list.books.filter(row => row.category === category);
    return books.length ? [{ id: category, name: category && list.categories[category], books }] : [];
  });
}

/** Every book that opens in the shared reader below /books/, except Volume I. */
export type ReaderEdition = CatalogueEdition | ShelfEdition;
export function readerEditions(): ReaderEdition[] {
  return [...previewEditions(), ...shelfEditions()];
}

export const isShelfEdition = (edition: ReaderEdition): edition is ShelfEdition => 'shelf' in edition;

// A chapter's page needs its whole book. Pages of one book are built close together, so keep the last few.
const parsed = new Map<string, LoadedChapter[]>();

export function editionChapters(edition: ReaderEdition): LoadedChapter[] {
  if (!isShelfEdition(edition)) return previewChapters(edition);
  const key = edition.directory + edition.entries.map(row => row.source! + row.sha256).join();
  const known = parsed.get(key);
  if (known) return known;
  const chapters = edition.entries.map(({ slug, bookId, locale, title, order, part, source, sha256 }): LoadedChapter => {
    const text = parseText(path.join(edition.directory, source!));
    if (text.sha256 !== sha256 || text.title !== title) throw new Error(`${source} changed while it was read`);
    return { ...text, entry: {
      id: slug, bookId, locale, title, slug, order: order + 1, part: part!, source: source!, sha256,
      status: 'reviewed-draft', revision: 'revised', review: shelfDirectory,
    } };
  });
  if (parsed.size > 3) parsed.delete(parsed.keys().next().value!);
  parsed.set(key, chapters);
  return chapters;
}
