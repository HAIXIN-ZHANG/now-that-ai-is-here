import { inCatalogue, bookShortName, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { SectionId } from '../../config/site-sections.ts';
import { numberedChapters, requestedChapter } from '../../content/search-chapters.ts';
import {
  highlightSearch, normalizeSearch, searchEntries, searchExcerpt, type SearchEntry, type SearchFragment, type SearchIndex, type SearchResult,
} from '../../content/search.ts';
import type { ExplanationIndex, ExplanationSection, SiteEntry, SiteIndex } from '../../content/site-index.ts';
import { numberedPlace } from '../reading/reader-chrome-messages.ts';

/** The best match first. The order holds inside a section, across its books. */
const rank = { number: 5, exact: 4, title: 3, heading: 2, text: 1 } as const;

export type SearchRow = {
  href: string; kind: 'chapter' | 'section' | SiteEntry['kind']; title: string;
  /** The line below the title: where it belongs, or what it is about. */
  meta: string;
  /** Above the title in the preview. */
  place: string;
  /** The words around the match, when the title does not show it. */
  readonly excerpt: string;
  readonly preview: string[];
  /** Latin words matched as a whole, so that a part of a longer word is not marked. */
  whole: boolean; rank: number;
};
export type SearchGroup = { section: SectionId; rows: SearchRow[] };

const latinWord = /^\p{Script=Latin}+$/u;
const holdsAll = (text: string, terms: readonly string[]) => terms.every(term => text.includes(term));
function wholeWords(text: string, terms: readonly string[]) {
  const latin = terms.filter(term => latinWord.test(term));
  if (!latin.length) return true;
  const words = new Set(normalizeSearch(text).match(/[\p{Script=Latin}\p{N}_]+/gu));
  return latin.every(term => words.has(term));
}

/** Marks the query in a text. Marking a whole word leaves the same letters inside a longer one alone. */
export function markMatches(text: string, query: string, whole: boolean): SearchFragment[] {
  const parts = highlightSearch(text, query);
  if (!whole) return parts;
  return parts.map((part, i) => part.matched && latinWord.test(normalizeSearch(part.text)) && (
    /[\p{Script=Latin}\p{N}_]$/u.test(parts[i - 1]?.text ?? '') || /^[\p{Script=Latin}\p{N}_]/u.test(parts[i + 1]?.text ?? ''))
    ? { ...part, matched: false } : part);
}

function chapterNumberOf(bookId: BookId, id: string) {
  if (bookId === 'work') return numberedChapters.find(chapter => chapter.id === id)?.number;
  if (bookId === 'guide' && id === 'incident') return 18;
  if (bookId === 'guide' && id === 'fishing') return 19;
  return Number(/^(?:(?:essay|chapter)-)?(\d+)$/.exec(id)?.[1]) || undefined;
}
function chapterPlace(bookId: BookId, id: string, locale: Locale) {
  const zh = locale === 'zh';
  // The browser knows a shelf book by its ID alone, and only the reader of that book searches it.
  const book = inCatalogue(bookId) ? bookShortName(bookId, locale) : zh ? '这本书' : 'This book';
  const place = numberedPlace(bookId, locale, chapterNumberOf(bookId, id)) ??
    (id === 'opening' || id === '00' ? zh ? '序' : 'Preface' : id === 'closing' ? zh ? '尾声' : 'Afterword' : undefined);
  return [book, place].filter(Boolean).join(' · ');
}

/** The paragraph that holds every word, a whole-word one first. Without it a match still leads to its section. */
function passageOf({ kind, entry }: SearchResult, terms: readonly string[]) {
  if (kind === 'chapter') return undefined;
  const found = (entry.passages ?? []).map(([id, start, length]) => ({ id, text: entry.text.slice(start, start + length) }))
    .filter(({ text }) => holdsAll(normalizeSearch(text), terms));
  return found.find(({ text }) => wholeWords(text, terms)) ?? found[0];
}

function searchBook(index: SearchIndex, query: string, locale: Locale): SearchRow[] {
  const bookId = index.bookId ?? 'work', phrase = normalizeSearch(query), terms = phrase.split(' ');
  const results = searchEntries(index, query, locale, bookId);
  const chapters = new Set(results.filter(result => result.kind === 'chapter').map(({ entry }) => entry.chapterId));
  const opens = (entry: SearchEntry) => normalizeSearch(entry.headingTitle) === normalizeSearch(entry.chapterTitle);
  const found = results.map(result => {
    const { entry } = result, passage = passageOf(result, terms);
    return { result, passage, whole: wholeWords(passage?.text ?? (result.kind === 'chapter' ? entry.chapterTitle : entry.headingTitle + ' ' + entry.text), terms) };
    // The opening of a chapter that is already listed adds something only through its own words.
  }).filter(({ result, passage }) => result.kind === 'chapter' || passage || !chapters.has(result.entry.chapterId) || !opens(result.entry));
  // A part of a word stays useful until this book has the whole one.
  const wholeOnly = found.some(({ whole }) => whole), byNumber = bookId === 'work' && requestedChapter(phrase);
  const named = (title: string) => wholeOnly ? holdsAll(normalizeSearch(title), terms) && wholeWords(title, terms) : holdsAll(normalizeSearch(title), terms);
  return found.filter(({ whole }) => byNumber || !wholeOnly || whole).map(({ result, passage, whole }): SearchRow => {
    const { entry, kind } = result, chapter = kind === 'chapter', opening = !chapter && opens(entry);
    const title = chapter || opening ? entry.chapterTitle : entry.headingTitle;
    const place = chapterPlace(bookId, entry.chapterId, locale);
    const inTitle = !opening && named(title);
    return {
      href: passage ? `${entry.href.split('#')[0]}?section=${encodeURIComponent(entry.headingId)}#${passage.id}` : result.href,
      kind, title, place: chapter || opening ? place : place + ' · ' + entry.chapterTitle,
      meta: chapter ? place : place + ' · ' + (opening ? locale === 'en' ? 'Opening' : bookId === 'life' ? '篇首' : '章首' : entry.chapterTitle),
      get excerpt() { return inTitle || chapter ? '' : passage ? searchExcerpt(passage.text, query) : result.excerpt; },
      get preview() { return [passage?.text ?? (chapter ? openingText(index, entry.chapterId) : result.excerpt)].filter(Boolean); },
      whole, rank: chapter && byNumber ? rank.number : inTitle && normalizeSearch(title) === phrase ? rank.exact
        : chapter ? rank.title : inTitle ? rank.heading : rank.text,
    };
  });
}

function openingText({ entries }: SearchIndex, chapterId: string) {
  const first = entries.find(entry => entry.chapterId === chapterId && entry.passages);
  if (!first?.passages) return '';
  const [, start, length] = first.passages[0];
  return first.text.slice(start, start + length);
}

/** A Latin term finds the start of a word: "java" finds JavaScript, and "art" does not find "start". */
function termPattern(term: string) {
  const text = term.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
  return new RegExp(/^[\p{Script=Latin}\p{N}]/u.test(term) ? '(?<![\\p{Script=Latin}\\p{N}])' + text : text, 'u');
}

type Explained = ReadonlyMap<string, readonly ExplanationSection[]>;

function searchSite(entries: readonly SiteEntry[], explained: Explained, query: string): SearchRow[] {
  const phrase = normalizeSearch(query), patterns = phrase.split(' ').map(termPattern);
  const holds = (text: string) => patterns.every(pattern => pattern.test(normalizeSearch(text)));
  const mentions = (text: string) => patterns.some(pattern => pattern.test(normalizeSearch(text)));
  /** One row for the topic, at the heading that says it best: in its own words, in one line, or anywhere below it. */
  function explanation({ title, place, href, kind }: SiteEntry): SearchRow[] {
    const found = (explained.get(href) ?? []).filter(section => holds([title, section.title, ...section.lines].join(' ')));
    const section = found.find(item => holds(item.title)) ?? found.find(item => item.lines.some(holds)) ?? found[0];
    if (!section) return [];
    const { id, lines } = section, named = holds(section.title), line = lines.find(holds) ?? lines.find(mentions) ?? lines[0] ?? '';
    return [{ href: href + '#' + encodeURIComponent(id), kind, title, place, meta: place, get excerpt() { return named ? section.title : searchExcerpt(line, query); },
      preview: [section.title, line].filter(Boolean), whole: false, rank: named ? rank.heading : rank.text }];
  }
  return entries.flatMap((entry): SearchRow[] => {
    const { title, line, place, words, href, kind } = entry;
    if (!holds([title, line, ...words].join(' '))) return explanation(entry);
    const inTitle = holds(title);
    const shown = inTitle ? undefined : [line, ...words].find(mentions);
    // A topic and a book say where they belong. A checklist says what it is about.
    const placed = kind === 'topic' || kind === 'book';
    return [{
      href, kind, title, place, meta: placed ? place : shown || line || place, excerpt: placed && shown ? shown : '',
      preview: [...new Set([line, shown ?? ''])].filter(Boolean), whole: false,
      rank: !inTitle ? rank.text : normalizeSearch(title) === phrase ? rank.exact : rank.title,
    }];
  });
}

export type SiteSearch = (query: string, sections: readonly SectionId[]) => SearchGroup[];

/** `books` starts with the one being read: among equal matches it comes first. */
export function siteSearch(locale: Locale, site: SiteIndex | undefined, books: readonly SearchIndex[], explanations?: ExplanationIndex): SiteSearch {
  const explained: Explained = new Map(explanations?.topics.map(({ href, sections }) => [href, sections]));
  return (query, sections) => {
    if (!normalizeSearch(query)) return [];
    return sections.map(section => {
      const own = books.filter(index => (inCatalogue(index.bookId ?? 'work') ? 'books' : 'shelf') === section);
      const rows = [...own.flatMap(index => searchBook(index, query, locale)), ...searchSite((site?.entries ?? []).filter(entry => entry.section === section), explained, query)];
      return { section, rows: rows.sort((a, b) => b.rank - a.rank) };
    }).filter(({ rows }) => rows.length);
  };
}

type Key = Pick<KeyboardEvent, 'key'> & Partial<Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'keyCode'>>;

/** What a key in the field does to a list of `count` rows. While words are being composed the keys belong to the input method. */
export function searchKey(event: Key, active: number, count: number) {
  if (event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return undefined;
  if (event.key === 'Escape') return { action: 'close' } as const;
  if (event.key === 'ArrowDown' && count) return { action: 'select', active: Math.min(active + 1, count - 1) } as const;
  if (event.key === 'ArrowUp' && count) return { action: 'select', active: Math.max(active - 1, 0) } as const;
  if (event.key === 'Enter' && active >= 0 && active < count) return { action: 'open' } as const;
  return undefined;
}
