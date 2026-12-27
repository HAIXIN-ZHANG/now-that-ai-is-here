'use client';

import Link from 'next/link';
import { inCatalogue, type BookId } from '../config/books.ts';
import { bookSelectionPath, getMessages, type Locale } from '../config/i18n.ts';
import { shelfName, shelfPath } from '../config/shelf-section.ts';
import { rememberBookReturn } from './reading/book-return.ts';
import { ReaderIcon } from './reading/reader-icon.tsx';

/** The way from a chapter back to where its book was chosen. The shelf is a Chinese page, so an English shelf reader goes to the English home page. */
export function BooksLink({ locale, bookId }: { locale: Locale; bookId: BookId }) {
  const toShelf = !inCatalogue(bookId) && locale === 'zh';
  const label = toShelf ? shelfName.zh : getMessages(locale).books;
  return <Link prefetch={bookId === 'work' ? false : undefined} className="books-link" href={toShelf ? shelfPath : bookSelectionPath(locale)}
    aria-label={label} onNavigate={() => rememberBookReturn()}>
    <ReaderIcon name="back" /><span>{label}</span>
  </Link>;
}
