import { useCallback, useState } from 'react';
import type { BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { readSearchIndex, type SearchIndex } from '../../content/search.ts';
import { searchSource } from './search-source.ts';

export type SearchStatus = 'idle' | 'loading' | 'ready' | 'error';

// The index of one book in one language, fetched when the reader first opens search.
export function useSearchIndex(locale: Locale, bookId: BookId) {
  const { path, trial } = searchSource(locale, bookId);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await fetch(withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH), { cache: 'no-store' });
      if (!response.ok) throw new Error('Search index unavailable');
      setIndex(readSearchIndex(await response.json(), locale, bookId, trial)); setStatus('ready');
    } catch { setStatus('error'); }
  }, [bookId, locale, path, trial]);
  return { index, status, load, trial };
}
