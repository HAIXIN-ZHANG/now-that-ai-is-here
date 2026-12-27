'use client';

import { englishStatus } from '../../content/english-edition.ts';
import { prepareContinue } from './resume-point.ts';
import { useSyncExternalStore, type SyntheticEvent } from 'react';
import { bookRoot, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { alternateLocalePath, getMessages } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { FormerChapters, ReadingLocator } from '../../reading-progress/model.ts';
import { parseReadingPosition, resolveReadingPosition, withdrawnChapter } from '../../reading-progress/model.ts';
import { getServerReadingSnapshot, readingStore } from '../../reading-progress/store.ts';
import { action } from '../../styled-system/recipes/action.js';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { adaptationNote } from '../../styled-system/recipes/adaptation-note.js';
import { readingRestart } from '../../styled-system/recipes/reading-restart.js';

type ReadingProps = { bookId?: BookId; locale: Locale; chapters: readonly ReadingLocator[]; english?: readonly ReadingLocator[] };

export function useLastPosition(
  locale: Locale, chapters: readonly ReadingLocator[], english: readonly ReadingLocator[] = [], trial: readonly ReadingLocator[] = [], bookId: BookId = 'work',
  former?: FormerChapters,
) {
  const store = readingStore(bookId, locale);
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerReadingSnapshot);
  const position = locale === 'zh' && trial.length ? parseReadingPosition(raw) : null;
  const exactTrial = position && trial.find(chapter => chapter.chapterId === position.chapterId && chapter.sourceHash === position.sourceHash);
  const edition = locale === 'en' ? english : exactTrial ? [exactTrial] : chapters;
  const result = resolveReadingPosition(raw, edition, { bookId, locale }, former);
  if (!result) return null;
  const onContinue = !result.stale && raw && parseReadingPosition(raw)?.point
    ? (event: SyntheticEvent) => prepareContinue(event, raw) : undefined;
  return { ...result, onContinue };
}

/** Says that the chapter of a saved place was withdrawn. `home` links to the book from its other pages. */
export function WithdrawnPlace({ bookId, locale, former, home }: { bookId: BookId; locale: Locale; former?: FormerChapters; home?: string }) {
  const store = readingStore(bookId, locale);
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerReadingSnapshot);
  const chapter = withdrawnChapter(raw, former);
  if (!chapter) return null;
  const zh = locale === 'zh', number = Number(chapter);
  const text = zh ? `上次读到的${number ? `第 ${number} 章` : '序'}已经撤下。` : `The ${number ? 'chapter' : 'preface'} you last read${number ? ', ' + number + ',' : ''} is no longer available.`;
  return <p className={'withdrawn-place ' + adaptationNote()} role="note">{text}{home && <> <a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{zh ? '回到这本书' : 'Go to the book'}</a></>}</p>;
}

export function RecoveredSectionLink({ locale, result }: {
  locale: Locale; result: ReturnType<typeof useLastPosition>;
}) {
  if (!result?.recovered) return null;
  return <a className={readingRestart()} hrefLang={locale}
    href={withBasePath(result.recovered.href, process.env.NEXT_PUBLIC_BASE_PATH)}>
    {locale === 'zh' ? '回到原小节' : 'Return to the same section'} · {result.recovered.title}
  </a>;
}

export function HomeReadingAction({ locale, chapters, english, firstLabel }: Omit<ReadingProps, 'bookId'> & { firstLabel: string }) {
  const result = useLastPosition(locale, chapters, english);
  const copy = getMessages(locale).continueReading;
  const label = result?.stale ? copy.restart : result ? copy.resume : firstLabel;
  const firstChapter = locale === 'zh' ? chapters[0].href : alternateLocalePath(chapters[0].href, 'zh');
  return <div className="home-reading-action">
    <a className={action({ visual: 'primary' })} hrefLang={locale} aria-describedby={result?.stale ? 'last-section changed-section' : result ? 'last-section' : undefined}
      onClick={result?.onContinue} href={withBasePath(result?.href ?? firstChapter, process.env.NEXT_PUBLIC_BASE_PATH)}>
      {label} <span aria-hidden="true">→</span>
    </a>
    {result ? <small id="last-section">{result.heading?.title ?? result.chapter.title}{locale === 'en' ? ` · ${englishStatus(result.chapter.chapterId)}` : ''}</small> : null}
    <RecoveredSectionLink locale={locale} result={result} />
    {result?.stale ? <small id="changed-section">{copy.fallback}</small> : null}
  </div>;
}

export function ContinueReading({ locale, chapters, english, bookId = 'work', compact = false, former }: ReadingProps & { compact?: boolean; former?: FormerChapters }) {
  const result = useLastPosition(locale, chapters, english, [], bookId, former), messages = getMessages(locale), m = messages.continueReading;
  if (!result) return former ? <WithdrawnPlace bookId={bookId} locale={locale} former={former} home={bookRoot(bookId, locale)} /> : null;
  const fallback = result.recovered ? (locale === 'zh' ? '本章已更新。' : 'This chapter has been revised.') : m.fallback;
  const nearby = locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off';
  if (compact) return <section className="reader-bookmarks-continue" aria-label={locale === 'zh' ? '上次读到' : 'Last read'}>
    <h3>{locale === 'zh' ? '上次读到' : 'Last read'}</h3>
    <p>{result.heading?.title ?? result.chapter.title}</p>
    <a onClick={result.onContinue} href={withBasePath(result.href, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={locale}>
      {result.nearby ? nearby : result.stale ? m.restart : m.return}
    </a>
    <RecoveredSectionLink locale={locale} result={result} />
    <small>{result.stale ? fallback : (locale === 'zh' ? '自动保存的阅读位置，独立于书签。' : 'Automatically saved reading position, separate from bookmarks.')}</small>
  </section>;
  const place = placeLabel({ id: bookId, chapters: locale === 'zh' ? chapters : english ?? [] }, locale, result.chapter);
  // A whole chapter fits on one line with its section. Changed text and nearby passages need their own line.
  const note = resumeNote(result, locale), inline = note && !result.stale && !result.nearby;
  return <section className="continue-reading" aria-labelledby="continue-reading-title">
    <h2 id="continue-reading-title" className="visually-hidden">{m.title}</h2>
    <ReadingLink locale={locale} href={withBasePath(result.href, process.env.NEXT_PUBLIC_BASE_PATH)} onClick={result.onContinue}
      card={{ book: bookId, locale, saved: result, place: inline ? place + ' · ' + note : place, note: inline ? null : note }} />
    <RecoveredSectionLink locale={locale} result={result} />
  </section>;
}
