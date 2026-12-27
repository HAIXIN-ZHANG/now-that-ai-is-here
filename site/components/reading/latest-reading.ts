'use client';

import { useSyncExternalStore } from 'react';
import { bookShortName, type CatalogueId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { readingStore } from '../../reading-progress/store.ts';
import { useLastPosition } from './continue-reading.tsx';
import { placeLabel } from './resume-card.tsx';

type Item = { id: CatalogueId; chapters: ReadingLocator[] };

function useShelfPosition(items: readonly Item[], locale: Locale, id: CatalogueId) {
  const item = items.find(book => book.id === id);
  const chapters = item?.chapters ?? [];
  const store = readingStore(id, locale);
  const saved = useLastPosition(locale, locale === 'zh' ? chapters : [], locale === 'en' ? chapters : [], [], id);
  const readAt = useSyncExternalStore(store.subscribe, store.getReadAt, () => 0);
  return item && saved && !saved.stale ? { id, saved, readAt, label: placeLabel(item, locale, saved.chapter) } : null;
}

// Book order breaks ties, including legacy places with no activity timestamp.
// Opening an article or acknowledging a revision never changes the order.
export function useLatestReading(items: readonly Item[], locale: Locale) {
  const work = useShelfPosition(items, locale, 'work');
  const life = useShelfPosition(items, locale, 'life');
  const guide = useShelfPosition(items, locale, 'guide');
  const latest = [work, life, guide].filter(entry => entry !== null).sort((a, b) => b.readAt - a.readAt)[0];
  if (!latest) return null;
  return { ...latest, book: bookShortName(latest.id, locale) };
}
