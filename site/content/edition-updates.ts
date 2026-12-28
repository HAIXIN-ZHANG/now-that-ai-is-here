import type { BookId, CatalogueId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';

export type EditionUpdate = {
  eventId: string;
  bookId: CatalogueId;
  locale: Locale;
  chapterId: string;
  title: string;
  number: number | null;
  changedAt: string;
  sentence: string;
  href: string;
};

const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Australia/Perth' });
/** The author's own day, such as 2026-12-23. */
export const updateDay = ({ changedAt }: Pick<EditionUpdate, 'changedAt'>) => calendar.format(Date.parse(changedAt));

export function updateDays<T extends Pick<EditionUpdate, 'bookId' | 'locale' | 'changedAt'>>(
  entries: readonly T[], bookId: BookId, locale: Locale,
) {
  const days = new Map<string, T[]>();
  for (const row of entries.filter(entry => entry.bookId === bookId && entry.locale === locale)
    .sort((a, b) => Date.parse(b.changedAt) - Date.parse(a.changedAt))) {
    const date = updateDay(row);
    if (!days.has(date)) days.set(date, []);
    days.get(date)!.push(row);
  }
  return Array.from(days, ([date, updates]) => ({ date, updates }));
}

// Times are scoped by the caller to this book, chapter and language.
export function changedSinceVisit(update: Pick<EditionUpdate, 'changedAt'>, previousVisit?: number, dismissedAt = 0) {
  return previousVisit !== undefined && Date.parse(update.changedAt) > Math.max(previousVisit, dismissedAt);
}
