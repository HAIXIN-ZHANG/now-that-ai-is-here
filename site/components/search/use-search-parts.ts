import { useCallback, useMemo, useRef, useState } from 'react';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { SearchIndex } from '../../content/search.ts';
import type { ExplanationIndex, SiteIndex } from '../../content/site-index.ts';
import { loadParts, searchParts, type LoadedPart, type SearchPart } from './load-search.ts';
import { siteSearch } from './site-search.ts';

/** Search over whatever has arrived so far, and which parts have not. `book` is the one the page belongs to. */
export function useSearchParts(locale: Locale, book: BookId | undefined) {
  const parts = useMemo(() => searchParts(locale, book), [locale, book]);
  const [indexes, setIndexes] = useState<ReadonlyMap<SearchPart, LoadedPart>>(new Map());
  const [failures, setFailures] = useState<ReadonlySet<SearchPart>>(new Set());
  const asked = useRef(new Set<SearchPart>());

  const load = useCallback(() => {
    const wanted = parts.filter(part => !asked.current.has(part));
    if (!wanted.length) return;
    for (const part of wanted) asked.current.add(part);
    setFailures(new Set());
    void loadParts(wanted, locale, (part, index) => {
      if (index) { setIndexes(before => new Map(before).set(part, index)); return; }
      asked.current.delete(part);
      setFailures(before => new Set(before).add(part));
    });
  }, [parts, locale]);

  const search = useMemo(() => siteSearch(locale, indexes.get('site') as SiteIndex | undefined,
    parts.flatMap(part => part !== 'site' && part !== 'explanations' && indexes.has(part) ? [indexes.get(part) as SearchIndex] : []),
    indexes.get('explanations') as ExplanationIndex | undefined), [locale, parts, indexes]);
  const missing = parts.filter(part => !indexes.has(part)), failed = missing.filter(part => failures.has(part));
  return { search, load, failed, pending: failed.length < missing.length, allFailed: failed.length === parts.length };
}
export type SearchParts = ReturnType<typeof useSearchParts>;
