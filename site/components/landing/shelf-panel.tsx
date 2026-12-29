import Link from 'next/link';
import type { Locale } from '../../config/i18n.ts';
import { shelfLine, shelfName, shelfPath } from '../../config/shelf-section.ts';
import { shelfList } from '../../content/shelf-books.ts';
import { rowEdition, sortShelf } from '../../content/shelf-list.ts';
import { homeShelf } from '../../styled-system/recipes/home-shelf.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { BookCover } from '../shelf/book-cover.tsx';
import { coverTitles } from '../shelf/cover-titles.ts';
import { ShelfTitleFont } from '../shelf/shelf-title-font.tsx';
import { LandingPanel } from './landing-panel.tsx';

/** The way from either front page to the shelf: its newest books in this language on one ledge. */
export function ShelfPanel({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const all = sortShelf(shelfList(locale).books, locale), own = all.filter(({ editions }) => editions[locale]);
  // A shelf with books in the other language only still shows them.
  const books = (own.length ? own : all).slice(0, 5), titles = coverTitles(books);
  const shown = books.map(row => ({ id: row.id, edition: rowEdition(row, locale) }));
  const line = zh ? shelfLine.split(/(?<=。)/).map(part => <span key={part}>{part}</span>) : own.length ? null : 'No English edition yet';
  return <LandingPanel id="shelf" title={shelfName[locale]} line={line}>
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
      <Link prefetch={false} className={primaryAction({ size: 'opening' })} href={shelfPath} hrefLang="zh">{zh ? '去书架看看' : 'Open the shelf'}</Link>
      {zh && <Link prefetch={false} className="landing-more" href={shown[0].edition.home}>{books.length > 1 ? '读最新这本' : '先读这本'} <span aria-hidden="true">›</span></Link>}
    </div>
  </LandingPanel>;
}
