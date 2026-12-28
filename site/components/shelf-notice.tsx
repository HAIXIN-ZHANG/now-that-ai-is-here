import Link from 'next/link';
import { readingMetadata } from '../config/page-metadata.ts';
import type { ShelfNotice } from '../content/shelf-books.ts';
import { noticeText, noticeTitle } from '../content/shelf-notice-text.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { SeriesPage } from './series-page.tsx';
import { chapterProse } from '../styled-system/recipes/chapter-prose.js';
import { directoryPage } from '../styled-system/recipes/directory-page.js';
import { notePage } from '../styled-system/recipes/note-page.js';
import { pageColumn } from '../styled-system/recipes/page-column.js';

// A reader with an old link still arrives here. A search engine should forget the address.
export function shelfNoticeMetadata(notice: ShelfNotice) {
  const { locale, bookId, route } = notice;
  return { ...readingMetadata(locale, bookId, { kind: 'notice', route, title: noticeTitle(notice), description: noticeText(notice).text }), robots: { index: false, follow: true } };
}

/** What the old address of a renumbered or withdrawn chapter, or of a withdrawn book, still opens. */
export function ShelfNoticePage({ notice }: { notice: ShelfNotice }) {
  const { heading, text, link } = noticeText(notice);
  const { locale, bookId, book, to } = notice;
  return <SeriesPage className={directoryPage()} locale={locale} bookId={bookId} shelf={book}>
    <ReaderLandingHeader locale={locale} section="shelf" />
    <div className={pageColumn() + ' ' + notePage()}>
      <article className={chapterProse()}>
        <h1>{heading}</h1>
        <p>{text}</p>
        <p><Link prefetch={false} href={to.route}>{link}</Link></p>
      </article>
    </div>
  </SeriesPage>;
}
