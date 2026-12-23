'use client';

import { useSyncExternalStore } from 'react';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { readingStore } from '../../reading-progress/store.ts';
import { useLastPosition } from './continue-reading.tsx';

type Item = { id: BookId; chapters: ReadingLocator[] };

export function placeLabel(item: Item, locale: Locale, chapter?: ReadingLocator) {
  const zh = locale === 'zh';
  const number = chapter && item.chapters.indexOf(chapter);
  return number && number !== item.chapters.length - 1
    ? zh ? '第 ' + number + (item.id === 'life' ? ' 篇' : ' 章')
      : (item.id === 'life' ? 'Essay ' : 'Chapter ') + number
    : number ? (zh ? '尾声' : item.id === 'work' ? 'Closing' : 'Afterword') : (zh ? '序' : 'Preface');
}

function useShelfPosition(items: readonly Item[], locale: Locale, id: BookId) {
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
  const books = locale === 'zh' ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  return { ...latest, book: books[latest.id] };
}
