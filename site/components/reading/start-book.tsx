'use client';

import { withBasePath } from '../../config/deployment.ts';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { missingText } from '../../content/shelf-text.ts';
import type { FormerChapters, ReadingLocator } from '../../reading-progress/model.ts';
import { RecoveredSectionLink, WithdrawnPlace } from './continue-reading.tsx';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { usePlace } from './shelf-cards.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { textAction } from '../../styled-system/recipes/text-action.js';

export type StartingBook = { id: BookId; chapters: ReadingLocator[]; former?: FormerChapters };
const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

/** One strong way into a book: its opening, or the place this device saved. */
export function StartBook({ item, locale, contents }: { item: StartingBook; locale: Locale; /** The page with its contents, when this is not that page. */ contents?: string }) {
  const { saved, label, action, start, resume, startLabel } = usePlace({ item, locale });
  return <>
    {/* The keys keep a focused start link pointing to the opening when a saved place arrives. */}
    <ReadingLink key={resume ? 'resume' : 'opening'} className={primaryAction({ size: 'opening' }) + ' book-start'} locale={locale} href={local(saved?.href ?? start)} onClick={saved?.onContinue}
      label={action} card={saved && { saved, place: label, note: resumeNote(saved, locale) }} />
    {contents && <TextLink key="contents" href={contents}>{locale === 'zh' ? '目录' : 'Contents'}</TextLink>}
    {resume && <ReadingLink key="opening" className={textAction()} locale={locale} href={local(start)} label={startLabel} />}
    <RecoveredSectionLink locale={locale} result={saved} />
    {item.former && <WithdrawnPlace bookId={item.id} locale={locale} former={item.former} />}
  </>;
}

// Always with the year: a serial can rest for longer than one. Chinese has the spaces of the rest of the site: 2026 年 12 月 28 日.
function longDate(day: string, locale: Locale) {
  const date = new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(day));
  return locale === 'zh' ? date.replace(/\d+/g, ' $& ').trim() : date;
}

/** How far a book is written. A device with a saved place adds it, so a reader sees whether there is more. */
export function BookState({ item, locale, finished, missing, chapters, updated }: {
  item: StartingBook; locale: Locale; finished: boolean; missing: number; chapters: number; /** The day of the latest new chapter. A private book has none. */ updated: string | null;
}) {
  const { saved } = usePlace({ item, locale });
  const zh = locale === 'zh', last = item.chapters.at(-1)!;
  if (finished) return <p className="shelf-state">{zh ? `已完结，共 ${chapters} 章` : `Finished, ${chapters} chapters`}</p>;
  if (missing) return <p className="shelf-state">{missingText(missing, locale)}</p>;
  const latest = saved?.chapter.chapterId === last.chapterId;
  return <p className="shelf-state">
    {last.number ? zh ? `写到第 ${last.number} 章` : `Up to chapter ${last.number}` : zh ? '写到序' : 'The preface is out'}
    {updated && <> · <time dateTime={updated}>{zh ? `${longDate(updated, locale)}更新` : `Updated ${longDate(updated, locale)}`}</time></>}
    {saved && ' · ' + (zh ? '上次读到' : 'Last read: ') + (latest ? zh ? '最新一章' : 'the latest chapter' : placeLabel(item, locale, saved.chapter))}
  </p>;
}
