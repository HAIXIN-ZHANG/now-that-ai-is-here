import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { bookCatalog, bookRoot, type ShelfFacts, type ShelfId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { published } from '../config/published.ts';
import { licences, type Rights } from '../config/rights.ts';
import type { LoadedChapter } from './load-book.ts';
import { parseMarkdown } from './markdown.ts';
import { minutesToRead, readingLength, type ReadingLength } from './reading-time.ts';
import { origins, sortShelf, type Origin, type ShelfGroups, type ShelfList, type ShelfRow } from './shelf-list.ts';
import { checkSourceLinks, previewChapters, previewEditions, type CatalogueEdition, type PreviewEdition, type PreviewEntry } from './preview-books.ts';

// One folder is one book:
//   <id>/book.json            what the book is
//   <id>/zh/01.md, 02.txt     one text per chapter. The number is its place and its address.
//   <id>/en/01.md             the same number is the same chapter in English
//   <id>/cover.webp           optional. cover-zh.webp and cover-en.webp replace it in one language.
//   <id>/book-zh.pdf          the place for a finished book's PDF. Nothing makes, copies or serves one yet.
//   categories.json, tags.json, series.json   each key with its name in zh and en, shared by the books.
// The folder name is the ID and the address, so nothing here repeats it.
// Chapter lists, lengths, reading times and digests are read from the files and never typed.

/** The published books. The private ones stay outside the repository: see scripts/shelf.ts. */
export const shelfDirectory = path.join('book', 'shelf');
export const locales = ['zh', 'en'] as const;
/** `topic` marks the few tags that a filter offers. Only the repository's own tags.json sets it. */
type SharedNames = Record<string, Record<Locale, string> & { topic?: boolean }>;
/** The names behind the keys that books use. Renaming one changes neither a book nor an address. */
export type ShelfNames = Record<'categories' | 'tags' | 'series', SharedNames>;
type Names = Partial<Record<Locale, string>>;

/** book.json, as written in the file. */
export type BookFile = {
  visibility: 'draft' | 'published';
  /** The day it first went up, the day of the latest change to a text and the day of the latest new chapter. `npm run shelf publish` writes them. */
  published?: string;
  revised?: string;
  latestChapter?: string;
  /** A key of categories.json. A private book can wait for one. */
  category?: string | null;
  /** Up to six keys of tags.json. */
  tags?: string[];
  /** A key of series.json and the book's place in that series, from 1. */
  series?: { id: string; place: number } | null;
  /** `original` unless it says otherwise. The other two need a credit in at least one language. */
  origin?: Origin;
  credit?: Names;
  /** What a reader may want to know before starting. */
  note?: Names;
  original: Locale;
  title: Names;
  /** One line about the book, for lists and search results. */
  line?: Names;
  /** False while more chapters are coming. */
  finished: boolean;
  rights: { licence: string; author: Record<Locale, string>; year: number };
};
export type ShelfEdition = PreviewEdition & {
  bookId: ShelfId; line: string | null; shelf: ShelfFacts;
  /** Where the texts and the cover are read from. These never reach a page. */
  directory: string; coverFile: string | null;
  length: ReadingLength; pdf: boolean;
};
export type ShelfBook = Omit<BookFile, 'title' | 'line' | 'rights' | keyof ShelfGroups | 'origin'> & ShelfGroups & {
  id: ShelfId; origin: Origin; rights: Rights; editions: Partial<Record<Locale, ShelfEdition>>;
};
export type Shelf = ShelfNames & { books: ShelfBook[] };

const known = ['visibility', 'published', 'revised', 'latestChapter', 'category', 'tags', 'series', 'origin', 'credit', 'note', 'original', 'title', 'line', 'finished', 'rights'];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const taken = new Set(['series', ...Object.values(bookCatalog).flatMap(({ id, path: address, editions }) =>
  [id, address, ...Object.values(editions).flatMap(edition => 'home' in edition ? [edition.home] : [])].map(text => text.split('/').filter(Boolean).at(-1)!))]);

export function shelfIdProblem(id: string) {
  if (!slug.test(id) || id.length > 60) return 'the folder name must be lower-case letters, digits and single hyphens';
  // Search files are named after the book, beside these two.
  return taken.has(id) || /^(?:palette|suggestions)(?:-|$)/.test(id) ? 'this name is already in use' : null;
}

function realDate(text: unknown): text is string {
  return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) &&
    new Date(text).toISOString().startsWith(text);
}

/** How many letters to change to turn one word into the other. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

/** A key must be in its shared list. A wrong one gets the three nearest, by key or by either name. */
function checkKey(key: unknown, kind: 'category' | 'tag' | 'series', list: keyof ShelfNames, names: ShelfNames, fail: (problem: string) => never) {
  if (typeof key === 'string' && Object.hasOwn(names[list], key)) return;
  const wanted = String(key).toLowerCase();
  const nearest = Object.entries(names[list])
    .map(([id, { zh, en }]) => ({ id, zh, far: Math.min(...[id, zh, en].map(name => distance(wanted, name.toLowerCase()) / Math.max(wanted.length, name.length))) }))
    .sort((a, b) => a.far - b.far).slice(0, 3).map(({ id, zh }) => `${id} (${zh})`);
  fail(`book.json: ${kind} "${key}" is not in ${list}.json. ${nearest.length ? `The closest there: ${nearest.join(', ')}` : 'That list is empty'}`);
}

function checkGroups({ visibility, category, tags = [], series, origin = 'original', credit }: Partial<BookFile>, names: ShelfNames, fail: (problem: string) => never) {
  if (category != null) checkKey(category, 'category', 'categories', names, fail);
  else if (visibility === 'published') fail('a published book needs a category');
  if (!Array.isArray(tags) || tags.length > 6 || new Set(tags).size !== tags.length) fail('tags is a list of up to six different keys');
  for (const tag of tags) checkKey(tag, 'tag', 'tags', names, fail);
  if (series != null) {
    if (typeof series !== 'object' || !Number.isInteger(series.place) || series.place < 1) fail('series needs an id and a place, a number from 1');
    checkKey(series.id, 'series', 'series', names, fail);
  }
  if (!origins.includes(origin)) fail(`origin must be one of: ${origins.join(', ')}`);
  const credited = Object.values(credit ?? {}).some(text => text.trim());
  if (credited === (origin === 'original')) fail('a continuation or a translation needs a credit, and an original book has none');
}

// A build log is public, so a message names the folder and a key at most, never the book's words.
function checkFile(file: Partial<BookFile>, names: ShelfNames, fail: (problem: string) => never) {
  for (const key of Object.keys(file)) if (!known.includes(key)) fail(`unknown field "${key}"`);
  const { visibility, original, title, rights, finished } = file;
  const { licence, author, year } = rights ?? {};
  if (!licence || !Object.hasOwn(licences, licence)) fail(`rights.licence must be one of: ${Object.keys(licences).join(', ')}`);
  if (!author?.zh || !author.en || !Number.isInteger(year)) fail('rights needs an author in zh and en, and a year');
  if (visibility !== 'draft' && visibility !== 'published') fail('visibility must be draft or published');
  if (visibility === 'published' && !(realDate(file.published) && realDate(file.revised) && file.published <= file.revised)) {
    fail('a published book needs its published and revised dates');
  }
  if (file.latestChapter !== undefined && !realDate(file.latestChapter)) fail('latestChapter must be a date');
  if (original !== 'zh' && original !== 'en') fail('original must be zh or en');
  if (typeof finished !== 'boolean') fail('finished must be true or false');
  for (const texts of [title, file.line ?? {}, file.credit ?? {}, file.note ?? {}]) {
    if (!texts || Object.entries(texts).some(([locale, text]) => !['zh', 'en'].includes(locale) || typeof text !== 'string')) {
      fail('title, line, credit and note hold one text for zh, en or both');
    }
  }
  checkGroups(file, names, fail);
}

/** Plain text has no markup: the first line is the title and every other line is a paragraph. */
export function plainTextToMarkdown(text: string) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return lines.map((line, index) => index && /^(?:\* ?){3,}$|^-{3,}$/.test(line) ? '***'
    : (index ? '' : '# ') + line.replace(/[!-/:-@[-`{-~]/g, '\\$&')).join('\n\n');
}

function readText(file: string) {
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

function readChapters(directory: string, id: ShelfId, locale: Locale, finished: boolean, strict: boolean, fail: (problem: string) => never) {
  const length: ReadingLength = { characters: 0, words: 0 };
  const folder = path.join(directory, id, locale);
  if (!existsSync(folder)) return { entries: [], length };
  const files = readdirSync(folder, { withFileTypes: true }).filter(file => {
    if (file.name.startsWith('.')) return false;
    if (file.isFile() && /^\d{2,4}\.(?:md|txt)$/.test(file.name)) return true;
    return strict ? fail(`${locale}/${file.name} is not a chapter. Name chapters 01.md or 01.txt`) : false;
  }).map(file => file.name).sort((a, b) => Number.parseInt(a) - Number.parseInt(b));
  const seen = new Set<number>(), titles = new Set<string>();
  const entries = files.map((name): PreviewEntry => {
    const order = Number.parseInt(name);
    if (seen.has(order)) fail(`${locale} has two files for chapter ${order}`);
    seen.add(order);
    let text;
    try { text = parseText(path.join(folder, name)); }
    catch (error) { return fail(`${locale}/${name}: ${(error as Error).message}`); }
    // Two browser tabs or two search results must not read the same.
    if (!text.title.trim() || titles.has(text.title)) fail(`${locale}/${name}: give each chapter its own title`);
    titles.add(text.title);
    const { characters, words } = readingLength(text.tree);
    length.characters += characters;
    length.words += words;
    // A preface and a finished story in one piece have no number to show.
    const number = order === 0 || finished && files.length === 1 ? null : order;
    const zh = locale === 'zh';
    return {
      bookId: id, locale, order, number, part: number === null ? 0 : 1, partTitle: null, kind: 'chapter',
      label: number !== null ? zh ? `第 ${number} 章` : `Chapter ${number}` : order === 0 ? zh ? '序' : 'Preface' : zh ? '全文' : 'Full text',
      title: text.title, slug: name.split('.')[0], source: [id, locale, name].join('/'), sha256: text.sha256,
    };
  });
  return { entries, length };
}

function readCover(folder: string, locale: Locale) {
  const names = ['cover-' + locale, 'cover'].flatMap(name => ['.webp', '.jpg', '.png'].map(extension => name + extension));
  return names.map(name => path.join(folder, name)).find(existsSync) ?? null;
}

function readJson(file: string, fail: (problem: string) => never) {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return fail(path.basename(file) + ' is missing or is not valid JSON'); }
}

function readShelfBook(directory: string, id: ShelfId, names: ShelfNames, strict: boolean): ShelfBook {
  const fail = (problem: string): never => { throw new Error(`Shelf book "${id}": ${problem}`); };
  const problem = shelfIdProblem(id);
  if (problem) fail(problem);
  const folder = path.join(directory, id);
  const file: BookFile = readJson(path.join(folder, 'book.json'), fail);
  checkFile(file, names, fail);
  // A note beside a published book would go public with it. A private folder can hold anything.
  if (strict) for (const item of readdirSync(folder, { withFileTypes: true })) {
    if (!/^(?:\..*|book\.json|zh|en|cover(?:-zh|-en)?\.(?:webp|jpg|png)|book-(?:zh|en)\.pdf)$/.test(item.name) || item.isSymbolicLink()) fail(`${item.name} does not belong here`);
  }
  const { title, line, rights: { licence, author, year }, category = null, tags = [], series = null, origin = 'original', ...facts } = file;
  const rights = { licence: licences[licence], author, year };
  const editions: ShelfBook['editions'] = {};
  for (const locale of locales) {
    const { entries, length } = readChapters(directory, id, locale, file.finished, strict, fail);
    if (!entries.length) continue;
    const name = title[locale]?.trim() || fail(`it has ${locale} chapters and no ${locale} title`);
    const coverFile = readCover(folder, locale);
    if (coverFile && statSync(coverFile).size > 1_000_000) fail('a cover must be under 1 MB');
    const pdf = existsSync(path.join(folder, `book-${locale}.pdf`));
    if (pdf && !file.finished) fail('only a finished book can have a PDF');
    editions[locale] = {
      bookId: id, locale, title: name, author: author[locale], notice: '', entries, about: [], line: line?.[locale]?.trim() || null, directory, coverFile, length, pdf,
      shelf: { title: name, author: author[locale], licence: rights.licence,
        cover: coverFile && `/shelf-covers/${id}-${locale}${path.extname(coverFile)}` },
    };
  }
  if (strict && !Object.keys(editions).length) fail('it has no chapters');
  return { ...facts, id, category, tags, series, origin, rights, editions };
}

/** One shared list. Two keys with one name would be the same idea spelled twice. */
function readNames(directory: string, list: keyof ShelfNames, before?: SharedNames): SharedNames {
  const fail = (problem: string): never => { throw new Error('Shelf: ' + problem); };
  const file = path.join(directory, list + '.json');
  const own: SharedNames = existsSync(file) ? readJson(file, fail) : {};
  const names: SharedNames = { ...before };
  for (const [id, name] of Object.entries(own)) {
    if (before && name?.topic && !before[id]?.topic) fail(`${list}.json: "${id}" is a topic. Mark topics in book/shelf/tags.json only`);
    names[id] = { ...before?.[id], ...name };
  }
  const seen = new Map<string, string>();
  for (const [id, name] of Object.entries(names)) {
    if (!slug.test(id) || !name?.zh || !name.en) fail(`${list}.json: "${id}" needs a zh and an en name, and a key in lower-case letters, digits and hyphens`);
    for (const text of new Set([name.zh, name.en].map(text => text.trim().toLowerCase()))) {
      if (seen.has(text)) fail(`${list}.json: "${seen.get(text)}" and "${id}" have the same name`);
      seen.set(text, id);
    }
  }
  return names;
}

/** Reads and checks every book in a folder. In the repository's own folder, nothing else may lie around. */
export function readShelf(directory: string, { strict = true, names: before }: { strict?: boolean; names?: ShelfNames } = {}): Shelf {
  // The private folder may add tags and series. The categories are the shelf's own and few.
  const names: ShelfNames = {
    categories: before?.categories ?? readNames(directory, 'categories'),
    tags: readNames(directory, 'tags', before?.tags), series: readNames(directory, 'series', before?.series),
  };
  if (!existsSync(directory)) return { ...names, books: [] };
  const books = readdirSync(directory, { withFileTypes: true })
    .filter(item => item.isDirectory() && !item.name.startsWith('.'))
    .map(item => readShelfBook(directory, item.name as ShelfId, names, strict));
  for (const locale of locales) {
    const titles = books.flatMap(book => book.editions[locale]?.title ?? []);
    const twice = titles.findIndex((title, index) => titles.indexOf(title) !== index);
    if (twice >= 0) throw new Error(`Shelf: two books have the same ${locale} title`);
  }
  const places = books.flatMap(({ series }) => series ? [series.id + ' ' + series.place] : []);
  const shared = places.find((place, index) => places.indexOf(place) !== index);
  if (shared) throw new Error(`Shelf: two books have the same place in a series: ${shared}`);
  return { ...names, books };
}

const isLive = process.env.NODE_ENV === 'development';

// Private texts have one way in: `npm run shelf preview` names their folder to the development server
// it starts. A build refuses it even in an environment that sets both values.
function privateShelf(names: ShelfNames): Shelf {
  const directory = isLive && process.env.NEXT_PHASE !== 'phase-production-build' && !process.env.CI && process.env.SHELF_PREVIEW_FOLDER;
  return directory ? readShelf(directory, { strict: false, names }) : { ...names, books: [] };
}

/** What a build may publish: a book marked published, once the shelf's own page is open. */
export function publishedBooks({ books }: Shelf) {
  return Object.hasOwn(published.sections, 'shelf') ? books.filter(book => book.visibility === 'published') : [];
}

let built: Shelf | undefined;

/** The books this site shows. A preview adds the private ones. */
export function siteShelf(): Shelf {
  if (built && !isLive) return built;
  const shelf = readShelf(shelfDirectory);
  const drafts = privateShelf(shelf);
  const own = new Set(drafts.books.map(book => book.id));
  return built = { ...drafts, books: [...publishedBooks(shelf).filter(book => !own.has(book.id)), ...drafts.books] };
}

export function shelfEditions(): ShelfEdition[] {
  return siteShelf().books.flatMap(book => locales.flatMap(locale => book.editions[locale] ?? []));
}

export function shelfEdition(id: string, locale: Locale) {
  return siteShelf().books.find(book => book.id === id)?.editions[locale];
}

const inLanguage = (texts: Names | undefined, locale: Locale) => texts?.[locale]?.trim() || null;

/**
 * The books in one language, the latest update first, with only the names they use. A book written only in
 * the other language is included, and `language` says which edition the title and address belong to.
 * This is all a browser script needs for the functions in shelf-list.ts.
 */
export function shelfList(locale: Locale, shelf: Shelf = siteShelf()): ShelfList {
  const books = sortShelf(shelf.books.flatMap((book): ShelfRow[] => {
    const { id, category, tags, series, origin, credit, note, editions, finished, published: added, revised, latestChapter } = book;
    const edition = editions[locale] ?? editions.zh ?? editions.en;
    if (!edition) return [];
    const { characters, words } = edition.length;
    return [{
      id, category, tags, series, origin, title: edition.title, otherTitle: editions[edition.locale === 'zh' ? 'en' : 'zh']?.title ?? null,
      line: edition.line, author: edition.author,
      // A credit in the wrong language still beats none. A note is only useful to someone who can read it.
      credit: inLanguage(credit, locale) ?? inLanguage(credit, 'zh') ?? inLanguage(credit, 'en'), note: inLanguage(note, locale),
      cover: edition.shelf.cover, language: edition.locale, languages: locales.filter(item => editions[item]), home: bookRoot(id, edition.locale),
      chapters: edition.entries.length, length: characters + words, minutes: minutesToRead(edition.length),
      finished, pdf: edition.pdf, published: added ?? null, revised: revised ?? null, latestChapter: latestChapter ?? added ?? null,
    }];
  }));
  const used = (names: SharedNames, keys: readonly (string | null | undefined)[]) =>
    Object.fromEntries(Object.entries(names).flatMap(([id, name]) => keys.includes(id) ? [[id, name[locale]]] : []));
  const tags = used(shelf.tags, books.flatMap(row => row.tags));
  return {
    categories: used(shelf.categories, books.map(row => row.category)), tags, topics: Object.keys(tags).filter(id => shelf.tags[id].topic),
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
