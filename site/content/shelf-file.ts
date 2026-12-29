import { bookCatalog } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { licences } from '../config/rights.ts';
import type { FormerChapters } from '../reading-progress/model.ts';
import { origins, type Origin } from './shelf-list.ts';

// What book.json and the three shared lists beside the books may say, and the checks on them.
// A build log is public, so a message names a folder, a key or a number and never the book's words.

export const locales = ['zh', 'en'] as const;
/** `topic` marks the few tags that a filter offers. Only the repository's own tags.json sets it. */
export type SharedNames = Record<string, Record<Locale, string> & { topic?: boolean }>;
/** The names behind the keys that books use. Renaming one changes neither a book nor an address. */
export type ShelfNames = Record<'categories' | 'tags' | 'series', SharedNames>;
export type Names = Partial<Record<Locale, string>>;
export type Fail = (problem: string) => never;

/** What `npm run shelf publish` and `withdraw` record about one language. Nobody types these. */
export type EditionRecord = {
  /** True when every chapter written in this language was out at the last publishing, or is only withdrawn. */
  complete: boolean;
  /** How many written chapters are withdrawn, a preface not counted. Without it there is none. */
  missing?: number;
  /** The day of the first chapter and the day of the latest new one. */
  published: string; latestChapter: string;
  /** The day of the latest change that was not a new chapter: a text, a title or another detail. */
  corrected?: string;
  /** Chapter numbers whose text was taken back, each with the day. */
  withdrawn?: Record<string, string>;
};

/** book.json, as written in the file. */
export type BookFile = {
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
  /** Whether the author has written the last chapter: `true` for the original language, or one answer per language. */
  finished: boolean | Partial<Record<Locale, boolean>>;
  /** The number a reader sees, where it is not the file's own: { "13": 2 } shows 13.md as chapter 2. */
  places?: Record<string, number>;
  /** A published chapter that has another number now: { "03": "05" }. Its old address leads to the new one. */
  moved?: Record<string, string>;
  rights: { licence: string; author: Record<Locale, string>; year: number };
  /** Only in the repository, where it also says that the book was published on purpose. */
  editions?: Partial<Record<Locale, EditionRecord>>;
};

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const chapterSlug = /^\d{2,4}$/;
const taken = new Set(['series', ...Object.values(bookCatalog).flatMap(({ id, path: address, editions }) =>
  [id, address, ...Object.values(editions).flatMap(edition => 'home' in edition ? [edition.home] : [])].map(text => text.split('/').filter(Boolean).at(-1)!))]);

export function shelfIdProblem(id: string) {
  if (!slug.test(id) || id.length > 60) return 'the folder name must be lower-case letters, digits and single hyphens';
  // A book's search file is <id>-<language>.json, so these two names would overwrite the site's own files, such as site-zh.json.
  return taken.has(id) || id === 'site' || id === 'explanations' ? 'this name is already in use' : null;
}

function realDate(text: unknown): text is string {
  return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) &&
    new Date(text).toISOString().startsWith(text);
}

/** Refuses a field this format does not have, so that a private remark never travels with a book. */
function only(value: unknown, fields: readonly string[], where: string, fail: Fail) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail(`${where} must be an object`);
  for (const key of Object.keys(value)) if (!fields.includes(key)) fail(`unknown field "${key}" in ${where}`);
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
function checkKey(key: unknown, kind: 'category' | 'tag' | 'series', list: keyof ShelfNames, names: ShelfNames, fail: Fail) {
  if (typeof key === 'string' && Object.hasOwn(names[list], key)) return;
  const wanted = String(key).toLowerCase();
  const nearest = Object.entries(names[list])
    .map(([id, { zh, en }]) => ({ id, zh, far: Math.min(...[id, zh, en].map(name => distance(wanted, name.toLowerCase()) / Math.max(wanted.length, name.length))) }))
    .sort((a, b) => a.far - b.far).slice(0, 3).map(({ id, zh }) => `${id} (${zh})`);
  fail(`book.json: ${kind} "${key}" is not in ${list}.json. ${nearest.length ? `The closest there: ${nearest.join(', ')}` : 'That list is empty'}`);
}

function checkGroups({ category, tags = [], series, origin = 'original', credit }: Partial<BookFile>, names: ShelfNames, fail: Fail) {
  if (category != null) checkKey(category, 'category', 'categories', names, fail);
  if (!Array.isArray(tags) || tags.length > 6 || new Set(tags).size !== tags.length) fail('tags is a list of up to six different keys');
  for (const tag of tags) checkKey(tag, 'tag', 'tags', names, fail);
  if (series != null) {
    only(series, ['id', 'place'], 'series', fail);
    if (!Number.isInteger(series.place) || series.place < 1) fail('series needs an id and a place, a number from 1');
    checkKey(series.id, 'series', 'series', names, fail);
  }
  if (!origins.includes(origin)) fail(`origin must be one of: ${origins.join(', ')}`);
  const credited = Object.values(credit ?? {}).some(text => text.trim());
  if (credited === (origin === 'original')) fail('a continuation or a translation needs a credit, and an original book has none');
}

function checkNumbers({ places = {}, moved = {} }: Partial<BookFile>, fail: Fail) {
  if (Object.entries(places).some(([chapter, place]) => !chapterSlug.test(chapter) || !Number.isInteger(place) || place < 1)) {
    fail('places names a chapter and the number to show, such as { "13": 2 }');
  }
  for (const [old, now] of Object.entries(moved)) {
    if (!chapterSlug.test(old) || !chapterSlug.test(now) || old === now || Object.hasOwn(moved, now)) {
      fail('moved names an old chapter number and its last new one, such as { "03": "05" }');
    }
  }
}

function checkEdition({ complete, missing = 1, published, latestChapter, corrected, withdrawn = {} }: EditionRecord, fail: Fail) {
  if (typeof complete !== 'boolean') fail('editions: complete must be true or false');
  if (!Number.isInteger(missing) || missing < 1) fail('editions: missing counts chapters');
  const dates = [published, latestChapter, corrected ?? latestChapter, ...Object.values(withdrawn)];
  if (!dates.every(date => realDate(date) && date >= published)) fail('editions: a date is wrong, or earlier than the first one');
  if (!Object.keys(withdrawn).every(chapter => chapterSlug.test(chapter))) fail('editions: withdrawn names chapter numbers');
}

const fields = ['category', 'tags', 'series', 'origin', 'credit', 'note', 'original', 'title', 'line', 'finished', 'places', 'moved', 'rights'];

/** `open` is the repository's own folder, where the record that publishing writes has to be there. */
export function checkFile(file: Partial<BookFile>, names: ShelfNames, open: boolean, fail: Fail) {
  // Early private books carry `visibility: draft`. In the repository no field can hide a text, so there it is refused.
  only(file, [...fields, open ? 'editions' : 'visibility'], 'book.json', fail);
  const { original, title, rights, finished, places, moved, editions } = file;
  only(rights ?? {}, ['licence', 'author', 'year'], 'rights', fail);
  const { licence, author, year } = rights ?? {};
  if (!licence || !Object.hasOwn(licences, licence)) fail(`rights.licence must be one of: ${Object.keys(licences).join(', ')}`);
  only(author ?? {}, locales, 'rights.author', fail);
  if (!author?.zh || !author.en || !Number.isInteger(year)) fail('rights needs an author in zh and en, and a year');
  if (original !== 'zh' && original !== 'en') fail('original must be zh or en');
  if (typeof finished !== 'boolean') {
    only(finished, locales, 'finished', fail);
    if (Object.values(finished!).some(value => typeof value !== 'boolean')) fail('finished must be true or false');
  }
  for (const [field, texts] of Object.entries({ title, line: file.line ?? {}, credit: file.credit ?? {}, note: file.note ?? {} })) {
    only(texts, locales, field, fail);
    if (Object.values(texts!).some(text => typeof text !== 'string')) fail(`${field} holds one text for zh, en or both`);
  }
  for (const [field, value] of Object.entries({ places, moved })) if (value !== undefined) only(value, Object.keys(value), field, fail);
  checkNumbers(file, fail);
  if (open) {
    if (!editions || !Object.keys(editions).length) fail('nothing says that it was published. Use npm run shelf publish, and never copy a private folder here');
    only(editions, locales, 'editions', fail);
    for (const edition of Object.values(editions!)) {
      only(edition, ['complete', 'missing', 'published', 'latestChapter', 'corrected', 'withdrawn'], 'editions', fail);
      checkEdition(edition, fail);
    }
    if (!file.category) fail('a published book needs a category');
  }
  checkGroups(file, names, fail);
}

/** Checks one shared list. Two keys with one name would be the same idea spelled twice. */
export function checkNames(list: keyof ShelfNames, names: SharedNames, fail: Fail) {
  const seen = new Map<string, string>();
  for (const [id, name] of Object.entries(names)) {
    only(name, ['zh', 'en', 'topic'], `${list}.json: "${id}"`, fail);
    if (!slug.test(id) || !name.zh || !name.en) fail(`${list}.json: "${id}" needs a zh and an en name, and a key in lower-case letters, digits and hyphens`);
    for (const text of new Set([name.zh, name.en].map(text => text.trim().toLowerCase()))) {
      if (seen.has(text)) fail(`${list}.json: "${seen.get(text)}" and "${id}" have the same name`);
      seen.set(text, id);
    }
  }
}

/**
 * What became of a chapter number: the number that has its text now, null where the text was withdrawn, and
 * undefined for a number with its own text or none yet. Publishing, the reader and every message ask here.
 */
export function movedTo({ moved = {}, editions }: Pick<BookFile, 'moved' | 'editions'>, locale: Locale, chapter: string) {
  if (Object.hasOwn(editions?.[locale]?.withdrawn ?? {}, chapter)) return null;
  return Object.hasOwn(moved, chapter) ? moved[chapter] : undefined;
}

/** Every old address of one language and where it leads. `present` are the chapters with a text. */
export function formerChapters(file: Pick<BookFile, 'moved' | 'editions'>, locale: Locale, present: readonly string[]): FormerChapters {
  const old = [...Object.keys(file.moved ?? {}), ...Object.keys(file.editions?.[locale]?.withdrawn ?? {})];
  return Object.fromEntries(old.flatMap(chapter => {
    const now = movedTo(file, locale, chapter), end = now && movedTo(file, locale, now) === null ? null : now!;
    return end === null || present.includes(end) ? [[chapter, end]] : [];
  }));
}

/** Every chapter number a book uses, in its files and in book.json. */
export function numbersUsed(present: readonly string[], { places = {}, moved = {}, editions = {} }: Pick<BookFile, 'places' | 'moved' | 'editions'>) {
  const withdrawn = Object.values(editions).flatMap(edition => Object.keys(edition.withdrawn ?? {}));
  return [...present, ...withdrawn, ...Object.keys(moved), ...Object.values(moved), ...Object.keys(places)];
}

/** A chapter is its number, so 02 and 002 are the same one. A book writes each in one way, and then plain comparison is right everywhere. */
export function checkSpelling(numbers: readonly string[], fail: Fail) {
  const first = new Map<number, string>();
  for (const chapter of numbers) {
    const known = first.get(Number(chapter)) ?? chapter;
    if (known !== chapter) fail(`chapter ${Number(chapter)} is written as ${known} and as ${chapter}. Use ${known} for its files and in book.json`);
    first.set(Number(chapter), known);
  }
}

/** Has the author written the last chapter in this language? */
export function writtenToTheEnd({ finished, original }: Pick<BookFile, 'finished' | 'original'>, locale: Locale) {
  return typeof finished === 'boolean' ? finished && locale === original : finished[locale] === true;
}

/** How whole an edition is for readers. A private folder shows every chapter there is, so there its last chapter alone decides. */
export function completeness(file: BookFile, locale: Locale, open: boolean) {
  const { complete = false, missing = 0 } = file.editions?.[locale] ?? {};
  if (!writtenToTheEnd(file, locale) || open && !complete) return { finished: false, missing: 0 };
  return { finished: !missing, missing };
}
