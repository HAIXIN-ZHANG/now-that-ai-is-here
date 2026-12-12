'use client';

import { englishStatus, hasEnglishEdition, revisedEnglish } from '../../content/english-edition.ts';
import { useSyncExternalStore } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { alternateLocalePath, getMessages } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { parseReadingPosition, resolveReadingPosition } from '../../reading-progress/model.ts';
import { getEnglishReadingSnapshot, getReadingSnapshot, getServerReadingSnapshot, subscribeEnglishReading, subscribeReadingPosition } from '../../reading-progress/store.ts';
import { action } from '../../styled-system/recipes/action.js';

type ReadingProps = { locale: Locale; chapters: readonly ReadingLocator[]; english?: readonly ReadingLocator[] };

export function useLastPosition(
  locale: Locale, chapters: readonly ReadingLocator[], english: readonly ReadingLocator[] = [], trial: readonly ReadingLocator[] = [],
) {
  const raw = useSyncExternalStore(subscribeReadingPosition, getReadingSnapshot, getServerReadingSnapshot);
  const position = trial.length ? parseReadingPosition(raw) : null;
  const exactTrial = position && trial.find(chapter => chapter.chapterId === position.chapterId && chapter.sourceHash === position.sourceHash);
  const result = resolveReadingPosition(raw, exactTrial ? [exactTrial] : chapters);
  const localEnglish = useSyncExternalStore(subscribeEnglishReading, getEnglishReadingSnapshot, getServerReadingSnapshot);
  if (locale === 'zh') return result;
  const savedEnglish = resolveReadingPosition(localEnglish, english);
  if (savedEnglish || !result) return savedEnglish;
  if (!hasEnglishEdition(result.chapter.chapterId)) return null;
  return {
    ...result,
    href: alternateLocalePath(result.chapter.href, 'zh'),
    chapter: { ...result.chapter, title: revisedEnglish(result.chapter.chapterId)?.title
      ?? getMessages(locale).chapterLabels[result.chapter.chapterId] ?? result.chapter.title },
    heading: undefined, recovered: undefined,
  };
}

export function RecoveredSectionLink({ locale, result }: {
  locale: Locale; result: ReturnType<typeof useLastPosition>;
}) {
  if (!result?.recovered) return null;
  return <a className="v4-home-restart" hrefLang={locale}
    href={withBasePath(result.recovered.href, process.env.NEXT_PUBLIC_BASE_PATH)}>
    {locale === 'zh' ? '回到原小节' : 'Return to the same section'} · {result.recovered.title}
  </a>;
}

export function HomeReadingAction({ locale, chapters, english, firstLabel }: ReadingProps & { firstLabel: string }) {
  const result = useLastPosition(locale, chapters, english);
  const copy = getMessages(locale).continueReading;
  const label = result?.stale ? copy.restart : result ? copy.resume : firstLabel;
  const firstChapter = locale === 'zh' ? chapters[0].href : alternateLocalePath(chapters[0].href, 'zh');
  return <div className="home-reading-action">
    <a className={action({ visual: 'primary' })} hrefLang={locale} aria-describedby={result?.stale ? 'last-section changed-section' : result ? 'last-section' : undefined}
      href={withBasePath(result?.href ?? firstChapter, process.env.NEXT_PUBLIC_BASE_PATH)}>
      {label} <span aria-hidden="true">→</span>
    </a>
    {result ? <small id="last-section">{result.heading?.title ?? result.chapter.title}{locale === 'en' ? ` · ${englishStatus(result.chapter.chapterId)}` : ''}</small> : null}
    <RecoveredSectionLink locale={locale} result={result} />
    {result?.stale ? <small id="changed-section">{copy.fallback}</small> : null}
  </div>;
}

export function ContinueReading({ locale, chapters, english, compact = false }: ReadingProps & { compact?: boolean }) {
  const result = useLastPosition(locale, chapters, english), messages = getMessages(locale), m = messages.continueReading;
  if (!result) return null;
  const fallback = result.recovered ? (locale === 'zh' ? '本章已更新。' : 'This chapter has been revised.') : m.fallback;
  if (compact) return <section className="reader-bookmarks-continue" aria-label={locale === 'zh' ? '上次读到' : 'Last read'}>
    <h3>{locale === 'zh' ? '上次读到' : 'Last read'}</h3>
    <p>{result.heading?.title ?? result.chapter.title}</p>
    <a href={withBasePath(result.href, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={locale}>
      {result.stale ? m.restart : m.return}
    </a>
    <RecoveredSectionLink locale={locale} result={result} />
    <small>{result.stale ? fallback : (locale === 'zh' ? '自动保存的阅读位置，独立于书签。' : 'Automatically saved reading position, separate from bookmarks.')}</small>
  </section>;
  return <section className="continue-reading" aria-labelledby="continue-reading-title">
    <h2 id="continue-reading-title" className="visually-hidden">{m.title}</h2>
    <a className={action({ visual: 'quiet' })} href={withBasePath(result.href, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={locale}>
      {result.stale ? m.restart : m.resume} · <span className="continue-chapter" lang={messages.lang}>{result.chapter.title}</span>
      {result.heading && result.heading.title !== result.chapter.title && <> · {result.heading.title}</>}
    </a>
    {result.stale && <p className="continue-fallback">{fallback}</p>}
    <RecoveredSectionLink locale={locale} result={result} />
  </section>;
}
