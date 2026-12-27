import Link from 'next/link';
import { bookCatalog, bookScope, hasEdition, openEdition, type BookId } from '../config/books.ts';
import { bookSelectionPath, type Locale } from '../config/i18n.ts';
import { EditionActions } from './reading/shelf-cards.tsx';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { previewChapters, previewEditions } from '../content/preview-books.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { ReaderBookCover } from './reader-book-cover.tsx';
import { bookShelf } from '../styled-system/recipes/book-shelf.js';

// Volume I's introduction shows all three books. A book's own entrance shows the other two, as rows.
export async function BookShelf({ locale, current = 'work' }: { locale: Locale; current?: BookId }) {
  const editions = previewEditions().filter(item => item.locale === locale);
  const work = (await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook())).map(readingLocator);
  const books = Object.values(bookCatalog).filter(book => book.section === 'books' && (current === 'work' || book.id !== current));
  return <nav className={bookShelf()} data-layout={current === 'work' ? 'columns' : 'rows'} id="books" aria-labelledby="v4-books-title">
    <BookChoiceAnchor />
    <h2 id="v4-books-title"><Link prefetch={false} href={bookSelectionPath(locale)}>{locale === 'zh' ? '三本书' : 'Three books'} <span aria-hidden="true">›</span></Link></h2>
    <ul>
      {books.map(book => {
        const edition = editions.find(item => item.bookId === book.id);
        const chapters = edition ? previewChapters(edition).map(readingLocator) : book.id === 'work' ? work : [];
        const { title } = book.editions[locale];
        const home = hasEdition(book.id, locale) ? openEdition(book.id, locale).home : null;
        return <li key={book.id} data-edition={book.id} data-book-state={chapters.length ? 'readable' : 'not-yet-readable'}>
          <ReaderBookCover book={book.id} locale={locale} className="v4-shelf-cover" />
          <div>
            <h3>{home
              ? <Link prefetch={false} href={home} aria-current={book.id === current ? 'page' : undefined}>{title}</Link> : title}</h3>
            <small>{bookScope(book.id, locale)}</small>
            {home !== null && <EditionActions item={{ id: book.id, home, chapters }} locale={locale} />}
          </div>
        </li>;
      })}
    </ul>
  </nav>;
}
