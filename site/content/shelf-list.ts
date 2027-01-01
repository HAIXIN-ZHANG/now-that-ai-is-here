import type { ShelfId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { normalizeSearch } from './search.ts';

// The shelf as a page and its browser script see it: one small row per book, and pure functions that
// find rows. Nothing here reads a file, so a client component may import it. shelf-books.ts makes the rows.

/** Search and filters appear once the shelf holds this many books, filtered or not. */
export const booksBeforeSearch = 9;
/** A long list opens this many books at a time. It fills rows of two, three and four. */
export const booksPerBatch = 24;

export const origins = ['original', 'continuation', 'translation'] as const;
export type Origin = typeof origins[number];

/** `lead`: the ideas and the direction are the author's. `support`: most ideas are the AI's, and the author chose and decided. */
export const authorParts = ['lead', 'support'] as const;
export type AuthorPart = typeof authorParts[number];

/** Keys of the shared lists beside the books, so a name is written and changed in one place. */
export type ShelfGroups = { category: string | null; tags: readonly string[]; series: { id: string; place: number } | null };

/** One book in one language. Everything here belongs to that language alone. */
export type RowEdition = {
  language: Locale;
  title: string; line: string | null; author: string; home: string; cover: string | null;
  /** Whose work it continues or translates. Always there unless the origin is `original`. */
  credit: string | null;
  /** What a reader may want to know before starting. */
  note: string | null;
  /** Readable chapters, a preface not counted. */
  chapters: number;
  /** Characters in Chinese and words in English, and the time to read them. */
  length: number; minutes: number;
  /** The author wrote the last chapter and every chapter is here. */
  finished: boolean;
  /** Chapters of a book written to the end that are withdrawn, and so the only thing between it and finished. */
  missing: number;
  /** The first day, the day of the latest new chapter, and the day of the latest correction or changed detail. A private book has none. */
  published: string | null; latestChapter: string | null; corrected: string | null;
};
export type ShelfRow = ShelfGroups & {
  id: ShelfId; origin: Origin; /** Null only for a private book that does not say yet. */ authorPart: AuthorPart | null; /** The author picked it. */ hot: boolean;
  editions: Partial<Record<Locale, RowEdition>>;
};

type NamesInOneLanguage = Record<string, string>;
export type ShelfList = {
  /** The language of the page. Names are in it, and a book's edition in it comes first. */
  locale: Locale;
  categories: NamesInOneLanguage; tags: NamesInOneLanguage; series: NamesInOneLanguage;
  /** The tags that a filter offers, so that it stays short. The others are free: a link or an address can still use them. */
  topics: string[];
  books: ShelfRow[];
};

/** The edition to show, count and link to: the language asked for, or else the page's own, or else the only one. */
export function rowEdition({ editions }: Pick<ShelfRow, 'editions'>, locale: Locale, language?: Locale): RowEdition {
  return (editions[language ?? locale] ?? editions[locale] ?? editions.zh ?? editions.en)!;
}

/** A book written to the end that lacks a withdrawn chapter is neither finished nor ongoing, so only the whole list has it. */
export const isOngoing = ({ finished, missing }: Pick<RowEdition, 'finished' | 'missing'>) => !finished && !missing;

const orders = ['updated', 'newest'] as const;
/** `updated` puts the latest new chapter first and is the usual order; a correction moves nothing. `newest` puts the latest arrival first. */
export type ShelfOrder = typeof orders[number];

/**
 * The moment a book stops being new: 30 days from the start of its first day, and for a serial again from the day of its last
 * chapter. Every log uses Perth's days, UTC+8 all year. A private book has no dates and no mark.
 */
export function newUntil({ finished, published, latestChapter }: Pick<RowEdition, 'finished' | 'published' | 'latestChapter'>) {
  const day = finished ? latestChapter : published;
  return day && Date.parse(day + 'T00:00:00+08:00') + 30 * 24 * 60 * 60 * 1000;
}

// A private book has no dates yet. It comes first, where its author can see it.
const latest = (a: string | null, b: string | null) => (b ?? '9').localeCompare(a ?? '9');

export function sortShelf(books: readonly ShelfRow[], locale: Locale, order: ShelfOrder = 'updated', language?: Locale): ShelfRow[] {
  return books.toSorted((one, other) => {
    const [a, b] = [one, other].map(book => rowEdition(book, locale, language));
    return order === 'updated' && latest(a.latestChapter, b.latestChapter) || latest(a.published, b.published) || one.id.localeCompare(other.id);
  });
}

const statuses = ['ongoing', 'finished'] as const;
const languages = ['zh', 'en'] as const;
export type ShelfFilter = { category?: string; status?: typeof statuses[number]; tag?: string; language?: Locale; series?: string };

const inSeriesOrder = (a: ShelfRow, b: ShelfRow) => a.series!.place - b.series!.place;

const hasStatus = (edition: RowEdition, status: typeof statuses[number]) => status === 'finished' ? edition.finished : isOngoing(edition);

function meets(locale: Locale, { category, status, tag, language, series }: ShelfFilter) {
  return (book: ShelfRow) => (!language || Boolean(book.editions[language])) &&
    (!category || book.category === category) && (!tag || book.tags.includes(tag)) && (!series || book.series?.id === series) &&
    // Read off the edition that is shown, so a finished Chinese book is still ongoing in English.
    (!status || hasStatus(rowEdition(book, locale, language), status));
}

/** The books that meet every condition, sorted. One series comes in its own order and in no other. */
export function filterShelf({ books, locale }: Pick<ShelfList, 'books' | 'locale'>, filter: ShelfFilter = {}, order: ShelfOrder = 'updated'): ShelfRow[] {
  const found = books.filter(meets(locale, filter));
  return filter.series ? found.sort(inSeriesOrder) : sortShelf(found, locale, order, filter.language);
}

/** The orders to offer. A series has its own, so there is nothing to choose. */
export const shelfOrders = ({ series }: ShelfFilter): readonly ShelfOrder[] => series ? [] : orders;

/**
 * What each filter can offer beside the other chosen ones and the search, with the number of books each
 * would list. An option without books is left out, except a chosen one: it stays, so that it can be taken back.
 */
export function filterOptions(list: ShelfList, filter: ShelfFilter, query = '') {
  const books = query.trim() ? list.books.filter(book => titleMatch(book, query)) : list.books;
  function options<Kind extends keyof ShelfFilter>(kind: Kind, values: readonly NonNullable<ShelfFilter[Kind]>[]) {
    const chosen: ShelfFilter[Kind] = filter[kind];
    return [...new Set(chosen ? [...values, chosen] : values)]
      .map(id => ({ id, chosen: id === chosen, books: books.filter(meets(list.locale, { ...filter, [kind]: id })).length }))
      .filter(option => option.books || option.chosen);
  }
  return {
    category: options('category', Object.keys(list.categories)), status: options('status', statuses),
    tag: options('tag', list.topics), language: options('language', languages),
    // Never offered. It is here once a link to a series has chosen it.
    series: options('series', filter.series ? [filter.series] : []),
  };
}

/** Everything the reader chose. The address keeps all of it, so Back, a reload and a shared link show the same list. */
export type ShelfView = { filter: ShelfFilter; query: string; order: ShelfOrder; shown: number };

/** Reads a page address such as `?q=船&category=novels&shown=48`. Whatever this shelf does not know is left out. */
export function readShelfAddress(search: string, list: ShelfList): ShelfView {
  const given = new URLSearchParams(search);
  const one = <Value extends string>(key: string, values: readonly Value[]) => values.find(value => value === given.get(key));
  const filter: ShelfFilter = {
    category: one('category', Object.keys(list.categories)), status: one('status', statuses),
    tag: one('tag', Object.keys(list.tags)), language: one('language', languages), series: one('series', Object.keys(list.series)),
  };
  const shown = Number(given.get('shown'));
  return {
    filter: Object.fromEntries(Object.entries(filter).filter(([, value]) => value)),
    query: (given.get('q') ?? '').trim().slice(0, 80),
    order: !filter.series && one('order', orders) || 'updated',
    shown: Number.isSafeInteger(shown) && shown > booksPerBatch ? Math.min(shown, Math.max(booksPerBatch, list.books.length)) : booksPerBatch,
  };
}

/** The other way round. One view always gives one address, and the plain shelf gives an empty string. */
export function shelfAddress({ filter = {}, query = '', order = 'updated', shown = booksPerBatch }: Partial<ShelfView>): string {
  const { category, status, tag, language, series } = filter;
  const chosen = Object.entries({
    q: query.trim(), category, status, tag, language, series,
    order: series || order === 'updated' ? undefined : order, shown: shown > booksPerBatch ? String(shown) : undefined,
  });
  const search = new URLSearchParams(chosen.flatMap(([key, value]) => value ? [[key, value]] : []));
  return search.size ? '?' + search : '';
}

type Related = ShelfGroups & { id: string };
type ListOf<Key extends keyof ShelfList> = Pick<ShelfList, 'books' | 'locale' | Key>;

/** The other volumes of the same series in their own order, starting after this one. */
export function seriesBooks({ id, series }: Related, { books }: Pick<ShelfList, 'books'>): ShelfRow[] {
  if (!series) return [];
  const volumes = books.filter(other => other.id !== id && other.series?.id === series.id).sort(inSeriesOrder);
  return [...volumes.filter(other => other.series!.place > series.place), ...volumes.filter(other => other.series!.place < series.place)];
}

const sharedTags = (book: Related, other: ShelfRow) => other.tags.filter(tag => book.tags.includes(tag));

/** Books with a free tag in common, and which. Neither a topic nor a category is enough, and volumes of one series are listed by seriesBooks. */
export function similarBooks(book: Related, { books, locale, topics }: ListOf<'topics'>, limit = 3): { book: ShelfRow; tags: string[] }[] {
  return sortShelf(books, locale).filter(other => other.id !== book.id && (!book.series || other.series?.id !== book.series.id))
    .map(other => ({ book: other, tags: sharedTags(book, other).filter(tag => !topics.includes(tag)), topics: sharedTags(book, other).length }))
    .filter(({ tags }) => tags.length)
    .sort((a, b) => b.tags.length - a.tags.length || b.topics - a.topics)
    .slice(0, limit).map(({ book: other, tags }) => ({ book: other, tags }));
}

/** For each topic of the book, the others in it. This is "more science fiction", never "similar". */
export function moreOfTopics(book: Related, { books, locale, topics }: ListOf<'topics'>, limit = 3): { topic: string; books: ShelfRow[] }[] {
  return book.tags.filter(tag => topics.includes(tag)).flatMap(topic => {
    const others = sortShelf(books.filter(other => other.id !== book.id && other.tags.includes(topic)), locale);
    return others.length ? [{ topic, books: others.slice(0, limit) }] : [];
  });
}

/** Where a search found something: the text it was found in, and the parts of the query it holds. */
export type MatchReason = { field: 'title' | 'tag' | 'series' | 'category' | 'line'; text: string; matched: string[] };
export type ShelfMatch = { book: ShelfRow; reasons: MatchReason[] };

const plain = (text: string) => normalizeSearch(text).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const han = /\p{Script=Han}/u;
const runs = (text: string): string[] => plain(text).match(/\p{Script=Han}+|[^\p{Script=Han}\s]+/gu) ?? [];
const singular = (word: string) => word.length > 4 ? word.replace(/s$/, '') : word;
// These say nothing about a book on their own.
const emptyCharacters = new Set('的了着过是在和与及之其而或也都就不没有这那个我你他她它们一');
const emptyWords = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'are', 'was', 'not', 'you', 'who']);

// Chinese has no spaces, so its parts match anywhere. English matches whole words: "art" is not in "start".
const holds = (text: string, part: string) => han.test(part) ? plain(text).includes(part) : runs(text).includes(part);

/** The title that holds every part of the query, in either language. */
function titleMatch({ editions }: ShelfRow, query: string): MatchReason | undefined {
  const parts = runs(query);
  const title = parts.length && languages.flatMap(language => editions[language]?.title ?? []).find(text => parts.every(part => holds(text, part)));
  return title ? { field: 'title', text: title, matched: parts } : undefined;
}

/** 海盗船 gives 海盗船, 海盗, 盗船, 海, 盗 and 船. English gives its words. */
function piecesOf(query: string) {
  const pieces = new Set<string>();
  for (const run of runs(query)) {
    if (!han.test(run)) {
      if (run.length > 2 && !emptyWords.has(run)) pieces.add(singular(run));
      continue;
    }
    const characters = [...run];
    if (characters.length > 1) pieces.add(run);
    for (let at = 0; at < characters.length - 1; at++) pieces.add(characters[at] + characters[at + 1]);
    for (const character of characters) if (!emptyCharacters.has(character)) pieces.add(character);
  }
  return [...pieces].sort((a, b) => b.length - a.length);
}

const single = (piece: string) => han.test(piece) && [...piece].length === 1;
const touches = (text: string, piece: string) => han.test(piece) ? holds(text, piece) : runs(text).some(word => singular(word) === piece);
const fieldWeight = { title: 3, tag: 3, series: 2, category: 2, line: 1 };

/**
 * Books whose title holds every word of the query, sorted as `filterShelf` left them. When there are none,
 * `loosened` is true and the matches are suggestions: books that share a part of it, the closest first, each
 * with its reasons. A page counts suggestions apart from results. An empty list means that nothing is related.
 * Search inside a filter by passing the filtered books: `searchShelf({ ...list, books }, query)`.
 */
export function searchShelf({ books, ...names }: ShelfList, query: string): { loosened: boolean; matches: ShelfMatch[] } {
  if (!runs(query).length) return { loosened: false, matches: [] };
  const titled = books.flatMap(book => {
    const reason = titleMatch(book, query);
    return reason ? [{ book, reasons: [reason] }] : [];
  });
  if (titled.length) return { loosened: false, matches: titled };

  const pieces = piecesOf(query), whole = plain(query);
  const rows = books.map(book => {
    const editions = languages.flatMap(language => book.editions[language] ?? []);
    const fields: [MatchReason['field'], string | null][] = [
      ...editions.map(({ title }): ['title', string] => ['title', title]), ...book.tags.map((tag): ['tag', string] => ['tag', names.tags[tag]]),
      ['series', book.series && names.series[book.series.id]], ['category', book.category && names.categories[book.category]],
      ...editions.map(({ line }): ['line', string | null] => ['line', line]),
    ];
    return { book, found: fields.flatMap(([field, text]) => {
      if (!text) return [];
      // One character is chance in a sentence or a name. In a title it can be the subject.
      const matched = pieces.filter(piece => (field === 'title' || !single(piece)) && touches(text, piece));
      return matched.length ? [{ field, text, matched }] : [];
    }) };
  });
  // A part that a large share of the books has does not tell them apart.
  const common = new Set(pieces.filter(piece => {
    if (piece === whole && !single(piece)) return false;
    const count = rows.filter(({ found }) => found.some(({ matched }) => matched.includes(piece))).length;
    return count > Math.max(3, books.length / 5) || books.length > 1 && count === books.length;
  }));
  const matches = rows.flatMap(({ book, found }) => {
    const reasons = found.flatMap(({ field, text, matched }) => {
      const telling = matched.filter(piece => !common.has(piece));
      // Longest first, so 海 and 盗 add nothing once 海盗 is there.
      const longest = telling.filter((piece, index) => !telling.slice(0, index).some(longer => longer.includes(piece)));
      return longest.length ? [{ field, text, matched: longest }] : [];
    });
    const score = reasons.reduce((sum, { field, matched }) =>
      sum + fieldWeight[field] * matched.reduce((total, piece) => total + (han.test(piece) ? [...piece].length ** 2 : 4), 0), 0);
    return score ? [{ book, reasons, score }] : [];
  }).sort((a, b) => b.score - a.score);
  return { loosened: true, matches: matches.map(({ book, reasons }) => ({ book, reasons })) };
}
