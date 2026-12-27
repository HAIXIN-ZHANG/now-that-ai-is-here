import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { bookCatalog, bookRoot, type ShelfFacts, type ShelfId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { published } from '../config/published.ts';
import { licences, type Rights } from '../config/rights.ts';
import type { LoadedChapter } from './load-book.ts';
import { parseMarkdown } from './markdown.ts';
import { checkSourceLinks, previewChapters, previewEditions, type CatalogueEdition, type PreviewEdition, type PreviewEntry } from './preview-books.ts';

// One folder is one book:
//   <id>/book.json            what the book is
//   <id>/zh/01.md, 02.txt     one text per chapter. The number is its place and its address.
//   <id>/en/01.md             the same number is the same chapter in English
//   <id>/cover.webp           optional. cover-zh.webp and cover-en.webp replace it in one language.
// The folder name is the ID and the address, so nothing here repeats it.
// Chapter lists, counts and digests are read from the files and never typed.

/** The published books. The private ones stay outside the repository: see scripts/shelf.ts. */
export const shelfDirectory = path.join('book', 'shelf');
export const locales = ['zh', 'en'] as const;
export type Categories = Record<string, Record<Locale, string>>;
type Names = Partial<Record<Locale, string>>;

/** book.json, as written in the file. */
export type BookFile = {
  visibility: 'draft' | 'published';
  /** The day it first went up and the day of the latest text. `npm run shelf publish` writes both. */
  published?: string;
  revised?: string;
  /** A key of categories.json. A book can wait for one. */
  category?: string | null;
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
};
export type ShelfBook = Omit<BookFile, 'title' | 'line' | 'rights' | 'category'> & {
  id: ShelfId; category: string | null; rights: Rights; editions: Partial<Record<Locale, ShelfEdition>>;
};
export type Shelf = { categories: Categories; books: ShelfBook[] };

const known = ['visibility', 'published', 'revised', 'category', 'original', 'title', 'line', 'finished', 'rights'];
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

// A build log is public, so a message names the folder and never quotes the book.
function checkFile(file: Partial<BookFile>, categories: Categories, fail: (problem: string) => never) {
  for (const key of Object.keys(file)) if (!known.includes(key)) fail(`unknown field "${key}"`);
  const { visibility, original, title, rights, category, finished } = file;
  const { licence, author, year } = rights ?? {};
  if (!licence || !Object.hasOwn(licences, licence)) fail(`rights.licence must be one of: ${Object.keys(licences).join(', ')}`);
  if (!author?.zh || !author.en || !Number.isInteger(year)) fail('rights needs an author in zh and en, and a year');
  if (visibility !== 'draft' && visibility !== 'published') fail('visibility must be draft or published');
  if (visibility === 'published' && !(realDate(file.published) && realDate(file.revised) && file.published <= file.revised)) {
    fail('a published book needs its published and revised dates');
  }
  if (original !== 'zh' && original !== 'en') fail('original must be zh or en');
  if (typeof finished !== 'boolean') fail('finished must be true or false');
  for (const names of [title, file.line ?? {}]) {
    if (!names || Object.entries(names).some(([locale, text]) => !['zh', 'en'].includes(locale) || typeof text !== 'string')) {
      fail('title and line hold one text for zh, en or both');
    }
  }
  if (category != null && !Object.hasOwn(categories, category)) fail(`category "${category}" is not in categories.json`);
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

function readChapters(directory: string, id: ShelfId, locale: Locale, finished: boolean, strict: boolean, fail: (problem: string) => never): PreviewEntry[] {
  const folder = path.join(directory, id, locale);
  if (!existsSync(folder)) return [];
  const files = readdirSync(folder, { withFileTypes: true }).filter(file => {
    if (file.name.startsWith('.')) return false;
    if (file.isFile() && /^\d{2,4}\.(?:md|txt)$/.test(file.name)) return true;
    return strict ? fail(`${locale}/${file.name} is not a chapter. Name chapters 01.md or 01.txt`) : false;
  }).map(file => file.name).sort((a, b) => Number.parseInt(a) - Number.parseInt(b));
  const seen = new Set<number>(), titles = new Set<string>();
  return files.map(name => {
    const order = Number.parseInt(name);
    if (seen.has(order)) fail(`${locale} has two files for chapter ${order}`);
    seen.add(order);
    let text;
    try { text = parseText(path.join(folder, name)); }
    catch (error) { return fail(`${locale}/${name}: ${(error as Error).message}`); }
    // Two browser tabs or two search results must not read the same.
    if (!text.title.trim() || titles.has(text.title)) fail(`${locale}/${name}: give each chapter its own title`);
    titles.add(text.title);
    // A preface and a finished story in one piece have no number to show.
    const number = order === 0 || finished && files.length === 1 ? null : order;
    const zh = locale === 'zh';
    return {
      bookId: id, locale, order, number, part: number === null ? 0 : 1, partTitle: null, kind: 'chapter',
      label: number !== null ? zh ? `第 ${number} 章` : `Chapter ${number}` : order === 0 ? zh ? '序' : 'Preface' : zh ? '全文' : 'Full text',
      title: text.title, slug: name.split('.')[0], source: [id, locale, name].join('/'), sha256: text.sha256,
    };
  });
}

function readCover(folder: string, locale: Locale) {
  const names = ['cover-' + locale, 'cover'].flatMap(name => ['.webp', '.jpg', '.png'].map(extension => name + extension));
  return names.map(name => path.join(folder, name)).find(existsSync) ?? null;
}

function readJson(file: string, fail: (problem: string) => never) {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return fail(path.basename(file) + ' is missing or is not valid JSON'); }
}

function readShelfBook(directory: string, id: ShelfId, categories: Categories, strict: boolean): ShelfBook {
  const fail = (problem: string): never => { throw new Error(`Shelf book "${id}": ${problem}`); };
  const problem = shelfIdProblem(id);
  if (problem) fail(problem);
  const folder = path.join(directory, id);
  const file: BookFile = readJson(path.join(folder, 'book.json'), fail);
  checkFile(file, categories, fail);
  // A note beside a published book would go public with it. A private folder can hold anything.
  if (strict) for (const item of readdirSync(folder, { withFileTypes: true })) {
    if (!/^(?:\..*|book\.json|zh|en|cover(?:-zh|-en)?\.(?:webp|jpg|png))$/.test(item.name) || item.isSymbolicLink()) fail(`${item.name} does not belong here`);
  }
  const { title, line, rights: { licence, author, year }, category = null, ...facts } = file;
  const rights = { licence: licences[licence], author, year };
  const editions: ShelfBook['editions'] = {};
  for (const locale of locales) {
    const entries = readChapters(directory, id, locale, file.finished, strict, fail);
    if (!entries.length) continue;
    const name = title[locale]?.trim() || fail(`it has ${locale} chapters and no ${locale} title`);
    const coverFile = readCover(folder, locale);
    if (coverFile && statSync(coverFile).size > 1_000_000) fail('a cover must be under 1 MB');
    editions[locale] = {
      bookId: id, locale, title: name, author: author[locale], notice: '', entries, about: [], line: line?.[locale]?.trim() || null, directory, coverFile,
      shelf: { title: name, author: author[locale], licence: rights.licence,
        cover: coverFile && `/shelf-covers/${id}-${locale}${path.extname(coverFile)}` },
    };
  }
  if (strict && !Object.keys(editions).length) fail('it has no chapters');
  return { ...facts, id, category, rights, editions };
}

/** Reads and checks every book in a folder. In the repository's own folder, nothing else may lie around. */
export function readShelf(directory: string, { strict = true, names = {} }: { strict?: boolean; names?: Categories } = {}): Shelf {
  if (!existsSync(directory)) return { categories: names, books: [] };
  const list = path.join(directory, 'categories.json');
  const categories: Categories = { ...names, ...(existsSync(list) ? readJson(list, problem => { throw new Error('Shelf: ' + problem); }) : {}) };
  for (const [id, name] of Object.entries(categories)) {
    if (!slug.test(id) || !name?.zh || !name.en) throw new Error(`Shelf: category "${id}" needs a zh and an en name`);
  }
  const books = readdirSync(directory, { withFileTypes: true })
    .filter(item => item.isDirectory() && !item.name.startsWith('.'))
    .map(item => readShelfBook(directory, item.name as ShelfId, categories, strict));
  for (const locale of locales) {
    const titles = books.flatMap(book => book.editions[locale]?.title ?? []);
    const twice = titles.findIndex((title, index) => titles.indexOf(title) !== index);
    if (twice >= 0) throw new Error(`Shelf: two books have the same ${locale} title`);
  }
  return { categories, books };
}

const isLive = process.env.NODE_ENV === 'development';

// Private texts have one way in: `npm run shelf preview` names their folder to the development server
// it starts. A build refuses it even in an environment that sets both values.
function privateShelf(names: Categories): Shelf {
  const directory = isLive && process.env.NEXT_PHASE !== 'phase-production-build' && !process.env.CI && process.env.SHELF_PREVIEW_FOLDER;
  return directory ? readShelf(directory, { strict: false, names }) : { categories: names, books: [] };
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
  const drafts = privateShelf(shelf.categories);
  const own = new Set(drafts.books.map(book => book.id));
  return built = { categories: drafts.categories, books: [...publishedBooks(shelf).filter(book => !own.has(book.id)), ...drafts.books] };
}

export function shelfEditions(): ShelfEdition[] {
  return siteShelf().books.flatMap(book => locales.flatMap(locale => book.editions[locale] ?? []));
}

export function shelfEdition(id: string, locale: Locale) {
  return siteShelf().books.find(book => book.id === id)?.editions[locale];
}

/**
 * Everything the shelf page needs in one language: categories in the order of categories.json, with
 * the books that have none yet at the end, and the newest book first in each. A book written only in
 * the other language is included, and `language` says which edition the title and address belong to.
 */
export function shelfByCategory(locale: Locale) {
  const { categories, books } = siteShelf();
  const rows = books.flatMap(({ id, category, editions, finished, published: added, revised }) => {
    const edition = editions[locale] ?? editions.zh ?? editions.en;
    if (!edition) return [];
    return [{
      id, category, title: edition.title, line: edition.line, author: edition.author, cover: edition.shelf.cover,
      language: edition.locale, languages: locales.filter(item => editions[item]), home: bookRoot(id, edition.locale),
      chapters: edition.entries.length, finished, published: added ?? null, revised: revised ?? null,
    }];
  }).sort((a, b) => (b.published ?? '9').localeCompare(a.published ?? '9') || a.id.localeCompare(b.id));
  return [...Object.keys(categories), null].flatMap(category => {
    const found = rows.filter(row => row.category === category);
    return found.length ? [{ id: category, name: category && categories[category][locale], books: found }] : [];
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
