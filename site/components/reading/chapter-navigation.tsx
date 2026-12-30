import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ChapterEntry } from '../../content/manifest.ts';
import { ChapterEdition } from './chapter-edition.tsx';
import { readingNavigation } from '../../styled-system/recipes/reading-navigation.js';

/** A number of null keeps the number column empty, so that the title stays in line with its neighbours. */
type AvailableChapter = { id: string; number?: number | null; numberLabel?: string; title: string; availability: string; status: 'available'; href: string; lang?: string; current?: boolean; revision?: ChapterEntry['revision'] };
type PlannedChapter = { id: string; title: string; availability: string; status: 'planned'; href?: never; current?: never };
export type ChapterNavigationGroup = { id: string; title: string; chapters: readonly (AvailableChapter | PlannedChapter)[] };

export function ChapterNavigation({ label, groups, showAvailability = true, currentOutline }: {
  label: string; groups: readonly ChapterNavigationGroup[]; showAvailability?: boolean; currentOutline?: ReactNode;
}) {
  return <nav className={readingNavigation()} aria-label={label}>
    {groups.map(group => <section className="reading-nav__group" key={group.id} aria-label={group.title}>
      <p className="reading-nav__heading">{group.title}</p>
      <ul className="reading-nav__list">{group.chapters.map(chapter => {
        const editionId = chapter.status === 'available' && chapter.revision ? `chapter-edition-${chapter.id}` : undefined;
        return <li className="reading-nav__item" key={chapter.id}>
          {chapter.status === 'available'
            ? <Link prefetch={false} className="reading-nav__link" data-chapter-link="contents" href={chapter.href} lang={chapter.lang} aria-current={chapter.current ? 'page' : undefined}
                aria-label={editionId && chapter.number === undefined ? chapter.title : undefined} aria-describedby={editionId} data-numbered={chapter.number !== undefined || undefined}>
              {chapter.number !== undefined && <span className="reader-contents-number" aria-hidden="true">{chapter.number}</span>}
              <span className="reader-contents-title">
                {typeof chapter.number === 'number' && <span className="visually-hidden">{chapter.numberLabel ? chapter.numberLabel + ' · ' : chapter.lang === 'en' ? 'Chapter ' + chapter.number + ' · ' : '第 ' + chapter.number + ' 章 · '}</span>}
                {chapter.title}
              </span>{chapter.revision && <ChapterEdition id={editionId} revision={chapter.revision} />}
              {showAvailability ? <span className="reading-nav__availability">{chapter.availability}</span> : null}
            </Link>
            : <span className="reading-nav__link" aria-disabled="true">{chapter.title}{showAvailability ? <span className="reading-nav__availability">{chapter.availability}</span> : null}</span>}
          {chapter.current && currentOutline && <div className="reader-current-chapter-outline">{currentOutline}</div>}
        </li>;
      })}</ul>
    </section>)}
  </nav>;
}
