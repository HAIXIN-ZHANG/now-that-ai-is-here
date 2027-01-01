'use client';

import type { Locale } from '../../config/i18n.ts';
import { newUntil, type RowEdition, type ShelfRow } from '../../content/shelf-list.ts';
import { shelfMarks } from '../../content/shelf-text.ts';
import { useFresh } from '../ui/use-fresh.ts';

function Words({ kind, locale }: { kind: 'new' | 'hot'; locale: Locale }) {
  const [shown, rest] = shelfMarks[locale][kind];
  return <>{shown}{rest && <span className="visually-hidden">{rest}</span>}</>;
}

function NewMark({ until, locale }: { until: number; locale: Locale }) {
  const fresh = useFresh(until);
  return <span className="shelf-mark" data-kind="new" data-until={until} hidden={!fresh} suppressHydrationWarning><Words kind="new" locale={locale} /></span>;
}

/** A bookmark that stands out of the top of a book. The one the author picked takes the place of the new one. It goes before the cover, which hides its lower half. */
export function ShelfMark({ row, edition, locale }: { row: Pick<ShelfRow, 'hot'>; edition: RowEdition; locale: Locale }) {
  if (row.hot) return <span className="shelf-mark" data-kind="hot"><Words kind="hot" locale={locale} /></span>;
  const until = newUntil(edition);
  return until ? <NewMark until={until} locale={locale} /> : null;
}
