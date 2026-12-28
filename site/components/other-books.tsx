import Link from 'next/link';
import { bookCatalog, bookScope, hasEdition, openEdition, type BookId } from '../config/books.ts';
import { bookSelectionPath, type Locale } from '../config/i18n.ts';
import { sectionName } from '../config/site-sections.ts';
import { EditionActions } from './reading/shelf-cards.tsx';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { previewChapters, previewEditions } from '../content/preview-books.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { ReaderBookCover } from './reader-book-cover.tsx';
import { TextLink } from './ui/text-link.tsx';
import { otherBooks } from '../styled-system/recipes/other-books.js';

/** At the end of a book's entrance: the two books of the same section. */
export async function OtherBooks({ locale, current }: { locale: Locale; current: BookId }) {
  const editions = previewEditions().filter(item => item.locale === locale);
  const work = (await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook())).map(readingLocator);
  const books = Object.values(bookCatalog).filter(book => book.section === 'books' && book.id !== current);
  return <nav className={otherBooks()} id="books" aria-labelledby="v4-books-title">
    <BookChoiceAnchor />
    <div className="book-heading">
      <h2 id="v4-books-title">{locale === 'zh' ? '另外两本' : 'The other two books'}</h2>
      <TextLink href={bookSelectionPath(locale)}>{sectionName('books', locale)} <span aria-hidden="true">›</span></TextLink>
    </div>
    <ul>
      {books.map(book => {
        const edition = editions.find(item => item.bookId === book.id);
        const chapters = edition ? previewChapters(edition).map(readingLocator) : book.id === 'work' ? work : [];
        const { title } = book.editions[locale];
        const home = hasEdition(book.id, locale) ? openEdition(book.id, locale).home : null;
        return <li key={book.id} data-edition={book.id} data-book-state={chapters.length ? 'readable' : 'not-yet-readable'}>
          <ReaderBookCover book={book.id} locale={locale} className="other-cover" />
          <div>
            <h3>{home ? <Link prefetch={false} href={home}>{title}</Link> : title}</h3>
            <small>{bookScope(book.id, locale)}</small>
            {home !== null && <EditionActions item={{ id: book.id, home, chapters }} locale={locale} />}
          </div>
        </li>;
      })}
    </ul>
  </nav>;
}
