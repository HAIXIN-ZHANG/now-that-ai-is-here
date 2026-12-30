'use client';

import { prepareContinue } from './resume-point.ts';
import { useSyncExternalStore, type SyntheticEvent } from 'react';
import { TextLink } from 'paperglass';
import { bookRoot, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { parseReadingPosition, resolveReadingPosition, withdrawnChapter } from '../../reading-progress/model.ts';
import { getServerReadingSnapshot, readingStore } from '../../reading-progress/store.ts';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { adaptationNote } from '../../styled-system/recipes/adaptation-note.js';
import { readingRestart } from '../../styled-system/recipes/reading-restart.js';

type ReadingProps = { bookId?: BookId; locale: Locale; chapters: readonly ReadingLocator[]; english?: readonly ReadingLocator[] };

export function useLastPosition(
  locale: Locale, chapters: readonly ReadingLocator[], english: readonly ReadingLocator[] = [], trial: readonly ReadingLocator[] = [], bookId: BookId = 'work',
) {
  const store = readingStore(bookId, locale);
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerReadingSnapshot);
  const position = locale === 'zh' && trial.length ? parseReadingPosition(raw) : null;
  const exactTrial = position && trial.find(chapter => chapter.chapterId === position.chapterId && chapter.sourceHash === position.sourceHash);
  const edition = locale === 'en' ? english : exactTrial ? [exactTrial] : chapters;
  const result = resolveReadingPosition(raw, edition, { bookId, locale });
  if (!result) return null;
  const onContinue = !result.stale && raw && parseReadingPosition(raw)?.point
    ? (event: SyntheticEvent) => prepareContinue(event, raw) : undefined;
  return { ...result, onContinue };
}

/** Says that the chapter of a saved place was withdrawn. `home` links to the book from its other pages. */
export function WithdrawnPlace({ bookId, locale, withdrawn, home }: { bookId: BookId; locale: Locale; withdrawn?: readonly string[]; home?: string }) {
  const store = readingStore(bookId, locale);
  const raw = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerReadingSnapshot);
  const chapter = withdrawnChapter(raw, withdrawn);
  if (!chapter) return null;
  const zh = locale === 'zh', number = Number(chapter);
  const text = zh ? `上次读到的${number ? `第 ${number} 章` : '序'}已经撤下。` : `The ${number ? 'chapter' : 'preface'} you last read${number ? ', ' + number + ',' : ''} is no longer available.`;
  return <p className={'withdrawn-place ' + adaptationNote()} role="note">{text}{home && <> <a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{zh ? '回到这本书' : 'Go to the book'}</a></>}</p>;
}

export function RecoveredSectionLink({ locale, result }: {
  locale: Locale; result: ReturnType<typeof useLastPosition>;
}) {
  if (!result?.recovered) return null;
  return <TextLink className={readingRestart()} hrefLang={locale}
    href={withBasePath(result.recovered.href, process.env.NEXT_PUBLIC_BASE_PATH)}>
    {locale === 'zh' ? '回到原小节' : 'Return to the same section'} · {result.recovered.title}
  </TextLink>;
}

export function ContinueReading({ locale, chapters, english, bookId = 'work', compact = false, withdrawn }: ReadingProps & { compact?: boolean; withdrawn?: readonly string[] }) {
  const result = useLastPosition(locale, chapters, english, [], bookId), messages = getMessages(locale), m = messages.continueReading;
  if (!result) return withdrawn ? <WithdrawnPlace bookId={bookId} locale={locale} withdrawn={withdrawn} home={bookRoot(bookId, locale)} /> : null;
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
      card={{ saved: result, place: inline ? place + ' · ' + note : place, note: inline ? null : note }} />
    <RecoveredSectionLink locale={locale} result={result} />
  </section>;
}
