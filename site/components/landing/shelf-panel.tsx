import Link from 'next/link';
import { ButtonLink } from 'paperglass';
import { shelfName, shelfPath } from '../../config/shelf-section.ts';
import { shelfList } from '../../content/shelf-books.ts';
import { rowEdition, sortShelf } from '../../content/shelf-list.ts';
import { homeShelf } from '../../styled-system/recipes/home-shelf.js';
import { BookCover } from '../shelf/book-cover.tsx';
import { coverTitles } from '../shelf/cover-titles.ts';
import { ShelfTitleFont } from '../shelf/shelf-title-font.tsx';
import { LandingPanel } from './landing-panel.tsx';

/** The way from the English front page to the shelf: its newest books in this language on one ledge. */
export function ShelfPanel() {
  const all = sortShelf(shelfList('en').books, 'en'), own = all.filter(({ editions }) => editions.en);
  // A shelf with books in the other language only still shows them.
  const books = (own.length ? own : all).slice(0, 5), titles = coverTitles(books);
  const shown = books.map(row => ({ id: row.id, edition: rowEdition(row, 'en') }));
  return <LandingPanel id="shelf" title={shelfName.en} line={own.length ? null : 'No English edition yet'}>
    <ShelfTitleFont />
    <div className={homeShelf()} data-arrive="">
      <ul data-books={books.length}>{shown.map(({ id, edition }) => <li key={id}>
        <Link prefetch={false} href={edition.home} hrefLang={edition.language}>
          <span className="visually-hidden">{edition.title}</span>
          <BookCover book={{ id, author: edition.author, cover: edition.cover }} title={titles[id]?.[edition.language] ?? null} />
        </Link>
      </li>)}</ul>
    </div>
    <div className="landing-actions">
      <ButtonLink as={Link} prefetch={false} size="lg" href={shelfPath} hrefLang="zh">Open the shelf</ButtonLink>
    </div>
  </LandingPanel>;
}
