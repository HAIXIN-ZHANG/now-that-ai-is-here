import type { ShelfId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { normalizeSearch } from './search.ts';

// The shelf as a page and its browser script see it: one small row per book, and pure functions that
// find rows. Nothing here reads a file, so a client component may import it. shelf-books.ts makes the rows.

/** Search and filters appear once the shelf holds this many books. */
export const booksBeforeSearch = 9;

export const origins = ['original', 'continuation', 'translation'] as const;
export type Origin = typeof origins[number];

/** Keys of the shared lists beside the books, so a name is written and changed in one place. */
export type ShelfGroups = { category: string | null; tags: readonly string[]; series: { id: string; place: number } | null };

export type ShelfRow = ShelfGroups & {
  id: ShelfId;
  title: string;
  /** Its title in the other language, so that a search in either one finds it. */
  otherTitle: string | null;
  line: string | null; author: string;
  origin: Origin;
  /** Whose work it continues or translates. Always there unless the origin is `original`. */
  credit: string | null;
  /** What a reader may want to know before starting. */
  note: string | null;
  cover: string | null;
  /** The edition that `title` and `home` belong to, and every edition there is. */
  language: Locale; languages: Locale[]; home: string;
  chapters: number;
  /** Characters in Chinese and words in English. */
  length: number;
  /** The whole book, for a list to show beside a book in one piece. */
  minutes: number;
  finished: boolean; pdf: boolean;
  /** The first day and the day of the latest text. A private book in a preview has neither. */
  published: string | null; revised: string | null;
  /** The day of the latest new chapter. A correction moves `revised` and not this one. */
  latestChapter: string | null;
};
type NamesInOneLanguage = Record<string, string>;
export type ShelfList = {
  categories: NamesInOneLanguage; tags: NamesInOneLanguage; series: NamesInOneLanguage;
  /** The tags that a filter offers, so that it stays short. The others are free: a link or an address can still use them. */
  topics: string[];
  books: ShelfRow[];
};

const orders = ['updated', 'newest'] as const;
/** `updated` puts the latest text first and is the usual order. `newest` puts the latest arrival first. */
export type ShelfOrder = typeof orders[number];
type Dated = Pick<ShelfRow, 'id' | 'published' | 'revised'>;

// A private book has no dates yet. It comes first, where its author can see it.
const latest = (a: string | null, b: string | null) => (b ?? '9').localeCompare(a ?? '9');
const newestFirst = (a: Dated, b: Dated) => latest(a.published, b.published) || a.id.localeCompare(b.id);

export function sortShelf(books: readonly ShelfRow[], order: ShelfOrder = 'updated'): ShelfRow[] {
  return books.toSorted((a, b) => order === 'updated' && latest(a.revised, b.revised) || newestFirst(a, b));
}

const statuses = ['ongoing', 'finished'] as const;
const languages = ['zh', 'en'] as const;
export type ShelfFilter = { category?: string; status?: typeof statuses[number]; tag?: string; language?: Locale; series?: string };

/** The books that meet every condition given, in the order they came. One series comes in its own order. */
export function filterShelf(books: readonly ShelfRow[], { category, status, tag, language, series }: ShelfFilter): ShelfRow[] {
  const found = books.filter(book =>
    (!category || book.category === category) &&
    (!status || book.finished === (status === 'finished')) &&
    (!tag || book.tags.includes(tag)) &&
    (!language || book.languages.includes(language)) &&
    (!series || book.series?.id === series));
  return series ? found.sort((a, b) => a.series!.place - b.series!.place) : found;
}

/** What each filter can offer beside the other chosen ones, with the number of books. Nothing here is ever empty. */
export function filterOptions({ books, categories, topics }: ShelfList, filter: ShelfFilter) {
  function options<Kind extends 'category' | 'status' | 'tag' | 'language'>(kind: Kind, values: readonly NonNullable<ShelfFilter[Kind]>[]) {
    const others = filterShelf(books, { ...filter, [kind]: undefined });
    return values.map(id => ({ id, books: filterShelf(others, { [kind]: id }).length })).filter(option => option.books);
  }
  return {
    category: options('category', Object.keys(categories)), status: options('status', statuses),
    tag: options('tag', topics), language: options('language', languages),
  };
}

/** Reads a page address such as `?category=novels&status=ongoing`. Whatever this shelf does not know is left out. */
export function readShelfAddress(search: string, list: ShelfList): { filter: ShelfFilter; order: ShelfOrder } {
  const given = new URLSearchParams(search);
  const one = <Value extends string>(key: string, values: readonly Value[]) => values.find(value => value === given.get(key));
  const filter: ShelfFilter = {
    category: one('category', Object.keys(list.categories)), status: one('status', statuses),
    tag: one('tag', Object.keys(list.tags)), language: one('language', languages), series: one('series', Object.keys(list.series)),
  };
  return { filter: Object.fromEntries(Object.entries(filter).filter(([, value]) => value)), order: one('order', orders) ?? 'updated' };
}

/** The other way round. One choice always gives one address, and the plain shelf gives an empty string. */
export function shelfAddress({ category, status, tag, language, series }: ShelfFilter, order: ShelfOrder = 'updated'): string {
  const chosen = Object.entries({ category, status, tag, language, series, order: order === 'updated' ? undefined : order });
  const search = new URLSearchParams(chosen.flatMap(([key, value]) => value ? [[key, value]] : []));
  return search.size ? '?' + search : '';
}

/**
 * Related books: the most shared free tags first, then shared topics, which many books have, then the same
 * series, the same category and the newest.
 */
export function similarBooks(book: ShelfGroups & { id: string }, { books, topics }: Pick<ShelfList, 'books' | 'topics'>, limit = 3): ShelfRow[] {
  const shared = (other: ShelfRow, topic: boolean) => other.tags.filter(tag => book.tags.includes(tag) && topics.includes(tag) === topic).length;
  return books.filter(other => other.id !== book.id).map(other => ({
    other,
    ties: [
      shared(other, false), shared(other, true),
      Number(book.series !== null && other.series?.id === book.series.id),
      Number(book.category !== null && other.category === book.category),
    ],
  })).filter(({ ties }) => ties.some(Boolean))
    .sort((a, b) => b.ties.map((tie, index) => tie - a.ties[index]).find(Boolean) || newestFirst(a.other, b.other))
    .slice(0, limit).map(({ other }) => other);
}

/** Where a loosened search found something: the text it was found in, and the parts of the query it holds. */
export type MatchReason = { field: 'title' | 'tag' | 'series' | 'category' | 'line'; text: string; matched: string[] };
export type ShelfMatch = { book: ShelfRow; reasons: MatchReason[] };

const plain = (text: string) => normalizeSearch(text).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const han = /\p{Script=Han}/u;
// These say nothing about a book on their own.
const emptyCharacters = new Set('的了着过是在和与及之其而或也都就不没有这那个我你他她它们一');
const emptyWords = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'are', 'was', 'not', 'you', 'who']);

/** 海盗船 gives 海盗船, 海盗, 盗船, 海, 盗 and 船. English gives its words. */
function piecesOf(query: string) {
  const pieces = new Set<string>();
  for (const run of plain(query).match(/\p{Script=Han}+|[^\p{Script=Han}\s]+/gu) ?? []) {
    if (!han.test(run)) {
      if (run.length > 2 && !emptyWords.has(run)) pieces.add(run.length > 4 ? run.replace(/s$/, '') : run);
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
// English matches from the start of a word: "art" is not in "start".
const holds = (text: string, piece: string) => han.test(piece) ? text.includes(piece) : (' ' + text).includes(' ' + piece);
const fieldWeight = { title: 3, tag: 3, series: 2, category: 2, line: 1 };

/**
 * Books whose title holds every word of the query. When there are none, `loosened` is true and the
 * matches are books that share a part of it, the closest first, each with its reasons. An empty list
 * means that nothing is related, and a page should say so before it shows something else.
 */
export function searchShelf({ books, ...names }: ShelfList, query: string): { loosened: boolean; matches: ShelfMatch[] } {
  const terms = plain(query).split(' ').filter(Boolean);
  if (!terms.length) return { loosened: false, matches: [] };
  const titled = books.flatMap(book => {
    const text = [book.title, book.otherTitle].find(title => title && terms.every(term => plain(title).includes(term)));
    return text ? [{ book, reasons: [{ field: 'title' as const, text, matched: terms }] }] : [];
  });
  if (titled.length) return { loosened: false, matches: titled };

  const pieces = piecesOf(query), whole = plain(query);
  const rows = books.map(book => {
    const fields: [MatchReason['field'], string | null][] = [
      ['title', book.title], ['title', book.otherTitle], ...book.tags.map((tag): ['tag', string] => ['tag', names.tags[tag]]),
      ['series', book.series && names.series[book.series.id]], ['category', book.category && names.categories[book.category]], ['line', book.line],
    ];
    return { book, found: fields.flatMap(([field, text]) => {
      if (!text) return [];
      const searched = plain(text);
      // One character inside a sentence is chance. In a title or a name it can be the subject.
      const matched = pieces.filter(piece => !(field === 'line' && single(piece)) && holds(searched, piece));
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
  }).sort((a, b) => b.score - a.score || newestFirst(a.book, b.book));
  return { loosened: true, matches: matches.map(({ book, reasons }) => ({ book, reasons })) };
}
