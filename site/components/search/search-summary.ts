import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { completeEnglishEdition, englishEditionCounts, englishFullLabel } from '../../content/english-edition.ts';
import { requestedChapter } from '../../content/search-chapters.ts';
import { normalizeSearch, type SearchIndex } from '../../content/search.ts';
import { searchMessages } from './messages.ts';
import type { SearchStatus } from './use-search-index.ts';

type SearchState = {
  locale: Locale; bookId: BookId; trial: boolean; status: SearchStatus; index: SearchIndex | null;
  query: string; composing: boolean; matchCount: number;
};

function headline(state: SearchState, emptyCorpus: boolean, searching: boolean) {
  const { locale, bookId, trial, status, query, matchCount } = state;
  const m = searchMessages(locale, bookId);
  const work = bookId === 'work';
  if (emptyCorpus) return m.unavailable;
  if (status === 'loading') return m.loading;
  if (status === 'error') return m.failed;
  if (!searching) return trial ? '搜索中文修订版' : work && locale === 'en' && completeEnglishEdition ? 'Search the English book' : m.ready;
  if (locale === 'en' && matchCount === 1) return work ? '1 match · English chapters' : bookId === 'life' ? '1 match · English essays' : '1 match · This book';
  if (matchCount) return `${matchCount} ${trial ? '条匹配 · 修订版' : m.results}`;
  if (trial) return `没有找到“${query.trim()}”`;
  return locale === 'en' && status === 'ready' ? `No results for “${query.trim()}” in English` : m.empty;
}

// What the panel tells the reader about the current query.
export function searchSummary(state: SearchState) {
  const { locale, bookId, status, index, query, composing, matchCount } = state;
  const ready = status === 'ready';
  const englishWork = locale === 'en' && bookId === 'work';
  const searching = Boolean(normalizeSearch(query)) && !composing;
  const emptyCorpus = ready && !index?.entries.length;
  const noResults = ready && searching && !matchCount;
  const requested = englishWork && ready && !composing ? requestedChapter(normalizeSearch(query)) : undefined;
  return {
    headline: headline(state, emptyCorpus, searching),
    searching, emptyCorpus, noResults,
    missingEnglishText: requested && !index?.entries.some(entry => entry.chapterId === requested.id) ? requested : undefined,
    englishCoverage: englishWork && noResults && !emptyCorpus && index
      ? englishFullLabel(englishEditionCounts([...new Set(index.entries.map(entry => entry.chapterId))].map(id => ({ id }))))
      : null,
  };
}
