import type { ReactNode } from 'react';
import type { Locale } from '../config/i18n.ts';
import { ContentsParts, type ContentsPart } from './reading/contents-parts.tsx';
import { BackLink } from './ui/back-link.tsx';
import { contentsPage } from '../styled-system/recipes/contents-page.js';

/** A book's contents: its parts at the side, its chapters beside them. Accepted design: Figma 1290:2822. */
export function ContentsPage({ locale, home, bookTitle, title, note, map, parts, children }: {
  locale: Locale; home: string; bookTitle: string; title: string; note?: ReactNode; map?: ReactNode; parts: readonly ContentsPart[]; children: ReactNode;
}) {
  return <section className={contentsPage()} data-edition={locale} aria-labelledby="contents-title">
    <div className="contents-side">
      <div>
        <BackLink href={home}>{bookTitle}</BackLink>
        <h1 id="contents-title">{title}</h1>
        {note && <p>{note}</p>}
        {map}
      </div>
      {parts.length > 1 && <ContentsParts parts={parts} locale={locale} title={title} map={map} />}
    </div>
    <div className="contents-main">{children}</div>
  </section>;
}
