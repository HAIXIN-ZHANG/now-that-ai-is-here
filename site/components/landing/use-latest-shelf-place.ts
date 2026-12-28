import { useEffect, useState, useSyncExternalStore } from 'react';
import { inCatalogue, type ShelfId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { shelfIsOpen } from '../../config/shelf-open.ts';
import type { ShelfPlace } from '../../content/shelf-place.ts';
import { readingStore } from '../../reading-progress/store.ts';
import { useLastPosition } from '../reading/continue-reading.tsx';

const placeKey = /^vctw\.reading\.v1\.([a-z0-9-]+)\.(zh|en)\.last$/;

/** The address of the file about the shelf book read last on this device. Chinese pages show both languages of the shelf. */
function latestFile(page: Locale): string | null {
  if (!shelfIsOpen) return null;
  try {
    const places = Object.keys(window.localStorage).flatMap(key => {
      const [, id, locale] = placeKey.exec(key) ?? [];
      if (!id || inCatalogue(id as ShelfId) || page === 'en' && locale === 'zh') return [];
      return [{ id, locale, readAt: readingStore(id as ShelfId, locale as Locale).getReadAt() }];
    }).sort((a, b) => b.readAt - a.readAt);
    return places.length ? `${places[0].id}-${places[0].locale}` : null;
  } catch { return null; }
}
function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  return () => window.removeEventListener('storage', update);
}

/** The place in the shelf book read last. The page knows no shelf book by itself, so this one is fetched, and only for a reader who has it. */
export function useLatestShelfPlace(page: Locale) {
  const latest = useSyncExternalStore(subscribe, () => latestFile(page), () => null);
  const [loaded, load] = useState<{ latest: string; book: ShelfPlace } | null>(null);
  useEffect(() => {
    if (!latest) return;
    const leaving = new AbortController();
    fetch(withBasePath(`/shelf-files/place-${latest}.json`, process.env.NEXT_PUBLIC_BASE_PATH), { signal: leaving.signal })
      .then(async answer => { if (answer.ok) load({ latest, book: await answer.json() }); })
      .catch(() => { /* Without it the page offers the reader's other places. */ });
    return () => leaving.abort();
  }, [latest]);

  const book = loaded && loaded.latest === latest ? loaded.book : null;
  const id = (latest?.slice(0, -3) ?? 'none') as ShelfId, locale: Locale = latest?.endsWith('-en') ? 'en' : 'zh';
  const chapters = book?.chapters ?? [];
  const saved = useLastPosition(locale, locale === 'zh' ? chapters : [], locale === 'en' ? chapters : [], [], id, book?.former);
  return book && saved ? { id, locale, book, saved, readAt: readingStore(id, locale).getReadAt() } : null;
}
