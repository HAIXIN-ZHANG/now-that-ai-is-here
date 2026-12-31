import type { ReactNode } from 'react';
import type { BookId, ShelfFacts } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { SeriesFooter } from './series-footer.tsx';
import { seriesPage } from '../styled-system/recipes/series-page.js';

// Page and footer share the paper palette. Only the page content is a skip target.
export function SeriesPage({ children, locale, bookId, recovery, className, shelf, language }: {
  children: ReactNode; locale: Locale; bookId?: BookId; recovery?: boolean; className?: string; shelf?: ShelfFacts & { alternate?: string };
  language?: { href: string; name: string };
}) {
  return <div className={className ? seriesPage() + ' ' + className : seriesPage()}>
    <main id="main" tabIndex={-1}>{children}</main>
    <SeriesFooter locale={locale} bookId={bookId} recovery={recovery} shelf={shelf} language={language} />
  </div>;
}
