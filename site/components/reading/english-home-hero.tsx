'use client';

import { Fragment, type ReactNode } from 'react';
import { bookCatalog } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { englishIsComplete, englishOverviewLabel, englishReadingRange, type englishEditionCounts } from '../../content/english-edition.ts';
import { HomeCover } from './home-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { readingRestart } from '../../styled-system/recipes/reading-restart.js';

export function EnglishHomeHero({ chinese, english, availability, routes, actions }: {
  chinese: readonly ReadingLocator[]; english: readonly ReadingLocator[]; availability: ReturnType<typeof englishEditionCounts>;
  routes: ReactNode; actions: ReactNode;
}) {
  const published = bookCatalog.work.editions;
  const saved = useLastPosition('en', chinese, english);
  const first = english[0]?.href ?? published.en.entry;
  const resuming = saved && saved.href !== first;
  const card = saved && { book: 'work' as const, locale: 'en' as const, saved, place: placeLabel({ id: 'work', chapters: english }, 'en', saved.chapter),
    note: saved.stale ? resumeNote(saved, 'en') : [resumeNote(saved, 'en'), 'Saved only on this device'].filter(Boolean).join(' · ') };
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
      {resuming && <ReadingLink key="resume" locale="en" onClick={saved.onContinue}
        href={withBasePath(saved.href, process.env.NEXT_PUBLIC_BASE_PATH)} card={card} />}
      <ReadingLink key="opening" locale="en" className={resuming ? readingRestart() : 'v4-home-primary'}
        href={withBasePath(first, process.env.NEXT_PUBLIC_BASE_PATH)}
        label={resuming ? 'Start from the beginning' : getMessages('en').startReading} card={!resuming && card} />
      <RecoveredSectionLink result={saved} locale="en" />
    </div>
    {routes}
    {actions}
  </section>;
}
