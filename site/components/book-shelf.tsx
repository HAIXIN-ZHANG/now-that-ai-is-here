import Link from 'next/link';
import { bookCatalog, type BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { englishFullLabel, englishOverviewLabel, type englishEditionCounts } from '../content/english-edition.ts';
import { EditionActions, LatestReading } from './reading/shelf-cards.tsx';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { previewChapters, previewEditions } from '../content/preview-books.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { ReaderBookCover } from './reader-book-cover.tsx';
import { bookShelf } from '../styled-system/recipes/book-shelf.js';

export async function BookShelf({ locale, chineseCount, english, current = 'work' }: {
  locale: Locale;
  current?: BookId;
  chineseCount?: number;
  english?: ReturnType<typeof englishEditionCounts>;
}) {
  const editions = previewEditions().filter(item => item.locale === locale);
  const work = (await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook())).map(readingLocator);
  const action = locale === 'zh' ? '阅读全文' : 'Read the book';
  const availability = !english || !chineseCount ? '' : locale === 'zh'
    ? `中文 ${chineseCount} 篇 · 英文全文 ${english.preface + english.full + english.closing} 篇`
    : `${chineseCount} pieces in Chinese · ${englishFullLabel(english)} in full in English${english.overview ? ' · ' + englishOverviewLabel(english.overview) : ''}`;

  const items = Object.values(bookCatalog).map(book => {
    const edition = editions.find(item => item.bookId === book.id);
    const chapters = edition ? previewChapters(edition).map(readingLocator) : book.id === 'work' ? work : [];
    const editionInfo = book.editions[locale];
    return { id: book.id, home: 'home' in editionInfo ? editionInfo.home : null, chapters };
  });
  return <nav className={current === 'life' ? bookShelf() + ' volume-switch' : bookShelf()} id="books" aria-labelledby="v4-books-title">
    <BookChoiceAnchor />
    <h2 id="v4-books-title"><Link prefetch={false} href={locale === 'zh' ? '/zh/books/' : '/books/'}>{locale === 'zh' ? '三本书' : 'Three books'} ›</Link></h2>
    <LatestReading items={items} locale={locale} />
    <ul>
      {items.map(({ id, chapters: targets }) => {
        const book = bookCatalog[id];
        const { title } = book.editions[locale];
        const status = book.id === 'work' ? [action, availability].filter(Boolean).join(' · ') : book.editions[locale].status;
        const home = book.id === 'guide' ? book.editions.zh.home : book.editions[locale].home;
        const content = <>
          <ReaderBookCover book={book.id} locale={locale} className="v4-shelf-cover" />
          <span><strong>{title}</strong><small>{status}</small></span>
        </>;
        return <li key={book.id} data-book-state={targets.length ? 'readable' : 'not-yet-readable'}>
          {!targets.length
            ? <div className="v4-shelf-unavailable">{content}</div>
            : <Link prefetch={false} href={home} aria-current={book.id === current ? 'page' : undefined}>{content}<span aria-hidden="true">›</span></Link>}
          {targets.length > 0 && <div className="home-book-controls">
            <EditionActions item={{ id: book.id, home, chapters: targets }} locale={locale} inline />
          </div>}
        </li>;
      })}
    </ul>
  </nav>;
}
