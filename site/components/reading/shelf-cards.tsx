'use client';

import { bookCatalog, type BookId, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import type { FormerChapters, ReadingLocator } from '../../reading-progress/model.ts';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';
import { followLight } from '../ui/follow-light.ts';
import { placeLabel } from './resume-card.tsx';
import type { OutlineRow } from './book-outline.tsx';

type Item = { id: BookId; home?: string | null; chapters: ReadingLocator[]; former?: FormerChapters };
export type ShelfItem = { id: CatalogueId; home: string | null; chapters: ReadingLocator[]; outline?: OutlineRow[] };
type Props = { item: ShelfItem; locale: Locale };
const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

/** Where a book's links lead: its opening, or the place this device saved. */
export function usePlace({ item, locale }: { item: Item; locale: Locale }) {
  const zh = locale === 'zh';
  const saved = useLastPosition(locale, zh ? item.chapters : [], zh ? [] : item.chapters, [], item.id, item.former);
  const label = placeLabel(item, locale, saved?.chapter);
  const last = (zh ? '上次读到 · ' : 'Last read · ') + label;
  const copy = getMessages(locale).continueReading;
  const start = item.chapters[0].href;
  // Compare the full destination. A section in the preface is distinct from its start.
  const resume = saved?.href === start ? null : saved;
  const action = saved?.stale ? copy.restart : saved ? zh ? '继续阅读' : 'Continue' : zh ? '开始阅读' : 'Start reading';
  const startLabel = resume ? zh ? '从头读' : 'Start again' : action;
  return { saved, label, last, fallback: saved?.stale ? copy.fallback : null, action, start, resume, startLabel };
}

/** Says when the saved place is not exactly where the reader stopped. */
export function PlaceNotices({ locale, saved, fallback }: Pick<ReturnType<typeof usePlace>, 'saved' | 'fallback'> & { locale: Locale }) {
  return <>
    {saved?.nearby && <small>{locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
    {fallback && <small>{fallback}</small>}
  </>;
}

export function EditionActions({ item, locale }: Props) {
  const { saved, last, fallback, action, start, resume, startLabel } = usePlace({ item, locale });
  const title = bookCatalog[item.id].editions[locale].title;
  return <>
    {saved && <small className="entry-place">{last}</small>}
    <PlaceNotices locale={locale} saved={saved} fallback={fallback} />
    <div className="entry-actions" data-resume={!!resume}>
      {/* Keep a focused start link pointing to the opening when saved progress arrives. */}
      {resume && <a href={local(resume.href)} onClick={resume.onContinue} onPointerMove={followLight} aria-label={action + ' · ' + title}>{action}</a>}
      <a href={local(start)} onClick={resume ? undefined : saved?.onContinue} onPointerMove={followLight} aria-label={startLabel + ' · ' + title}>{startLabel}</a>
    </div>
    <RecoveredSectionLink locale={locale} result={saved} />
  </>;
}
