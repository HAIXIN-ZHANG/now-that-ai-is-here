'use client';

import Link from 'next/link';
import { bookRoot, inCatalogue, type BookId } from '../config/books.ts';
import { bookSelectionPath, getMessages, type Locale } from '../config/i18n.ts';
import { rememberBookReturn } from './reading/book-return.ts';
import { ReaderIcon } from './reading/reader-icon.tsx';

/** The way back from a chapter. The three books return to where they were chosen, a shelf book to its own page, which leads on to the shelf. */
export function BooksLink({ locale, bookId, bookTitle }: { locale: Locale; bookId: BookId; bookTitle?: string }) {
  const ownPage = !inCatalogue(bookId);
  const label = ownPage && bookTitle || getMessages(locale).books;
  return <Link prefetch={bookId === 'work' ? false : undefined} className="books-link" href={ownPage ? bookRoot(bookId, locale) : bookSelectionPath(locale)}
    aria-label={label} onNavigate={() => rememberBookReturn()}>
    <ReaderIcon name="back" />{!ownPage && <span>{label}</span>}
  </Link>;
}
