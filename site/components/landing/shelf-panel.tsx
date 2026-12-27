import Link from 'next/link';
import { shelfLine, shelfName, shelfPath } from '../../config/shelf-section.ts';
import { shelfList } from '../../content/shelf-books.ts';
import { rowEdition, sortShelf } from '../../content/shelf-list.ts';
import { homeShelf } from '../../styled-system/recipes/home-shelf.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { BookCover } from '../shelf/book-cover.tsx';
import { coverTitles } from '../shelf/cover-titles.ts';
import { ShelfTitleFont } from '../shelf/shelf-title-font.tsx';
import { LandingPanel } from './landing-panel.tsx';

/** The way from the front page to the shelf: its newest books on one ledge. Accepted Figma section 1256:4362. */
export function ShelfPanel() {
  const all = sortShelf(shelfList('zh').books, 'zh'), chinese = all.filter(({ editions }) => editions.zh);
  // A shelf with English books only still shows them.
  const books = (chinese.length ? chinese : all).slice(0, 5), titles = coverTitles(books);
  const shown = books.map(row => ({ id: row.id, edition: rowEdition(row, 'zh') }));
  return <LandingPanel id="shelf" title={shelfName.zh} line={shelfLine.split(/(?<=。)/).map(part => <span key={part}>{part}</span>)}>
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
      <Link prefetch={false} className={primaryAction()} href={shelfPath}>去书架看看</Link>
      <Link prefetch={false} className="landing-more" href={shown[0].edition.home}>{books.length > 1 ? '读最新这本' : '先读这本'} <span aria-hidden="true">›</span></Link>
    </div>
  </LandingPanel>;
}
