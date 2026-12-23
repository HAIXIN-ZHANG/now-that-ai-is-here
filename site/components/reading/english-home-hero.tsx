'use client';

import { Fragment, type ReactNode } from 'react';
import { bookCatalog } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { englishIsComplete, englishOverviewLabel, englishReadingRange, type englishEditionCounts } from '../../content/english-edition.ts';
import { HomeCover } from './home-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';
import { readingRestart } from '../../styled-system/recipes/reading-restart.js';

export function EnglishHomeHero({ chinese, english, availability, routes, actions }: {
  chinese: readonly ReadingLocator[]; english: readonly ReadingLocator[]; availability: ReturnType<typeof englishEditionCounts>;
  routes: ReactNode; actions: ReactNode;
}) {
  const published = bookCatalog.work.editions;
  const saved = useLastPosition('en', chinese, english);
  const copy = getMessages('en');
  const action = saved ? saved.stale ? copy.continueReading.restart : 'Continue reading' : copy.startReading;
  const labels = saved ? `v4-last-chapter${saved.heading || saved.stale ? ' v4-last-section' : ''}` : undefined;
  const first = english[0]?.href ?? published.en.entry;
  return <section className="v4-home-hero" data-returning={Boolean(saved)} aria-labelledby="book-title">
    <HomeCover locale="en" compact={Boolean(saved)} />
    <div className="v4-home-introduction">
      <h1 id="book-title">{published.en.title.split(/(?<=\.)\s+/).map((line, index) =>
        <Fragment key={line}>{index > 0 && ' '}<span>{line}</span></Fragment>)}</h1>
      <p>{published.en.description}</p>
      {!saved && <blockquote className="v4-home-quote">The page says you’re enrolled. Why isn’t your name on the list?</blockquote>}
      {!englishIsComplete(availability) && <p className="v4-english-availability">Available in English: <strong>{englishReadingRange(availability)}</strong>.
        {availability.overview > 0 && ` Also available: ${englishOverviewLabel(availability.overview)}.`}</p>}
    </div>
    <div className="v4-home-reading" id="start-reading">
      {saved && <div className="v4-home-resume">
        <p>Last read · Saved only on this device</p>
        <strong id="v4-last-chapter">{saved.chapter.title}</strong>
        {saved.stale ? <span id="v4-last-section">{saved.recovered ? 'This chapter has been revised.' : copy.continueReading.fallback}</span>
          : saved.heading && <span id="v4-last-section">{saved.heading.title}</span>}
      </div>}
      {saved && saved.href !== first && <a key="resume" className="v4-home-primary" onClick={saved.onContinue}
        href={withBasePath(saved.href, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang="en" aria-describedby={labels}>{action}</a>}
      <a key="opening" className={saved && saved.href !== first ? readingRestart() : 'v4-home-primary'}
        href={withBasePath(first, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang="en" aria-describedby={saved?.href === first ? labels : undefined}>
        {saved && saved.href !== first ? 'Start from the beginning' : action}
      </a>
      <RecoveredSectionLink result={saved} locale="en" />
    </div>
    {routes}
    {actions}
  </section>;
}
