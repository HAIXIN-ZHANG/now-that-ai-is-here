import Link from 'next/link';
import { bookCatalog, type BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { englishFullLabel, englishOverviewLabel, type englishEditionCounts } from '../content/english-edition.ts';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { ReaderBookCover } from './reader-book-cover.tsx';

export function BookShelf({ locale, chineseCount, english, current = 'work' }: {
  locale: Locale;
  current?: BookId;
  chineseCount?: number;
  english?: ReturnType<typeof englishEditionCounts>;
}) {
  const action = locale === 'zh' ? '阅读全文' : 'Read the book';
  const availability = !english || !chineseCount ? '' : locale === 'zh'
    ? `中文 ${chineseCount} 篇 · 英文全文 ${english.preface + english.full + english.closing} 篇`
    : `${chineseCount} pieces in Chinese · ${englishFullLabel(english)} in full in English${english.overview ? ' · ' + englishOverviewLabel(english.overview) : ''}`;

  return <nav className={current === 'life' ? 'v4-home-shelf volume-switch' : 'v4-home-shelf'} id="books" aria-labelledby="v4-books-title">
    <BookChoiceAnchor />
    <h2 id="v4-books-title">{locale === 'zh' ? '三本书' : 'Three books'}</h2>
    <ul>
      {Object.values(bookCatalog).map(book => {
        const { title } = book.editions[locale];
        const readable = book.state === 'readable';
        const status = readable ? [action, availability].filter(Boolean).join(' · ') : book.state === 'introduction-only'
          ? (locale === 'zh' ? '查看本书介绍' : 'Read the introduction') : book.editions[locale].status;
        const content = <>
          <ReaderBookCover book={book.id} locale={locale} className="v4-shelf-cover" />
          <span><strong>{title}</strong><small>{status}</small></span>
        </>;
        return <li key={book.id} data-book-state={book.state}>
          {book.state === 'not-yet-readable'
            ? <div className="v4-shelf-unavailable">{content}</div>
            : <Link href={book.editions[locale].home} aria-current={book.id === current ? 'page' : undefined}>{content}<span aria-hidden="true">›</span></Link>}
        </li>;
      })}
    </ul>
  </nav>;
}
