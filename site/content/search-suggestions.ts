import type { BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import type { ReadingLocator } from '../reading-progress/model.ts';
import { getReaderEnglishBook, getRevisedBook } from './book.ts';
import { previewChapters, previewEditions } from './preview-books.ts';
import { seriesUpdates } from './published-log.ts';
import { readingLocator } from './reading-locator.ts';
import { routeHref, volumeOneStudy } from './volume-one-study.ts';

export type Suggestion = { title: string; meta: string; href: string };
export type SearchSuggestions = {
  // The reader's own place stays in this browser. These chapters only resolve it.
  books: { id: BookId; chapters: ReadingLocator[] }[];
  routes: Suggestion[];
  revised: Suggestion[];
};

// Shown before anything is typed. Every row comes from reviewed routes or the
// published log. There is no popularity list because the site measures no reading.
export async function buildSearchSuggestions(locale: Locale): Promise<SearchSuggestions> {
  const zh = locale === 'zh';
  const work = await (zh ? getRevisedBook() : getReaderEnglishBook());
  const study = volumeOneStudy(work, locale);
  const names = zh ? { work: '第一册', life: '第二册', guide: '制作指南' } : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: zh ? 'numeric' : 'short', timeZone: 'Australia/Perth' });
  const revised = new Map<string, Suggestion>();
  for (const { bookId, chapterId, number, title, href, changedAt } of seriesUpdates(locale)) {
    if (!chapterId || revised.has(bookId + '/' + chapterId)) continue;
    const parts = Object.fromEntries(day.formatToParts(Date.parse(changedAt)).map(part => [part.type, part.value]));
    const unit = bookId === 'life' ? (zh ? '篇' : 'Essay') : (zh ? '章' : 'Chapter');
    const meta = [names[bookId], number && (zh ? `第 ${number} ${unit}` : `${unit} ${number}`),
      zh ? `${parts.month} 月 ${parts.day} 日` : `${parts.day} ${parts.month}`];
    revised.set(bookId + '/' + chapterId, { title, meta: meta.filter(Boolean).join(' · '), href });
    if (revised.size === 2) break;
  }
  return {
    books: [{ id: 'work', chapters: work.map(readingLocator) },
      ...previewEditions().filter(edition => edition.locale === locale)
        .map(edition => ({ id: edition.bookId, chapters: previewChapters(edition).map(readingLocator) }))],
    routes: Object.entries(study.routes).map(([key, { name, promise, chapterIds }]) => ({
      title: promise,
      meta: zh ? `${name}路线 · ${chapterIds.length} 章` : `${name.replace(' ', '-')} route · ${chapterIds.length} chapters`,
      href: routeHref(study.chapters[chapterIds[0]].path, key),
    })),
    revised: [...revised.values()],
  };
}
