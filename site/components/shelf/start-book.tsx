'use client';

import { withBasePath } from '../../config/deployment.ts';
import type { ShelfId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { FormerChapters, ReadingLocator } from '../../reading-progress/model.ts';
import { RecoveredSectionLink, WithdrawnPlace } from '../reading/continue-reading.tsx';
import { PlaceNotices, usePlace } from '../reading/shelf-cards.tsx';
import { followLight } from '../ui/follow-light.ts';
import { useHeldStart } from '../ui/use-held-start.ts';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';

export type StartingBook = { id: ShelfId; chapters: ReadingLocator[]; former?: FormerChapters };

/** One strong way into a shelf book: its opening, or the place this device saved. */
export function StartBook({ item, locale }: { item: StartingBook; locale: Locale }) {
  const { saved: place, last, fallback, action, start } = usePlace({ item, locale });
  const held = useHeldStart('start-reading', start, place);
  const saved = held ? null : place;
  return <>
    <a id="start-reading" className={primaryAction()} href={withBasePath(saved?.href ?? start, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={locale}
      aria-describedby={saved ? 'last-place' : undefined} onClick={saved?.onContinue} onPointerMove={followLight}>
      {held ? locale === 'zh' ? '开始阅读' : 'Start reading' : action}
    </a>
    {saved && <small id="last-place">{last}</small>}
    <PlaceNotices locale={locale} saved={saved} fallback={held ? null : fallback} />
    <RecoveredSectionLink locale={locale} result={saved} />
    {item.former && <WithdrawnPlace bookId={item.id} locale={locale} former={item.former} />}
  </>;
}
