'use client';

import { bookCatalog, bookScope } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { StartReading } from '../landing/start-reading.tsx';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { BookOutline, OutlineButton, useBookOutline } from '../reading/book-outline.tsx';
import { coverPassage } from '../reading/passages.ts';
import type { ShelfItem } from '../reading/shelf-cards.tsx';

/** The three books, each with its cover, one way in and its outline in place. A title loads its page afresh, so that the browser can carry the cover across. */
export function HomeBooks({ items }: { items: ShelfItem[] }) {
  const outline = useBookOutline();
  return <nav id="books" className="landing-books" aria-label="三本书">
    <ul>{items.map(item => {
      const { id, home, outline: rows = [] } = item, title = bookCatalog[id].editions.zh.title, open = outline.shown === id;
      const name = title.split(/(?<=，)/).map(part => <span key={part}>{part}</span>);
      return <li key={id} data-edition={id} aria-label={title} onKeyDown={outline.closeOnEscape(id)}>
        <div className="landing-book" data-arrive="">
          <span className="landing-cover" style={coverPassage(id)}><ReaderBookCover book={id} locale="zh" /></span>
          <div>
            <small>{bookScope(id, 'zh').replace(' · ', '，')}</small>
            <h3>{home ? <a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{name}</a> : name}</h3>
            {home && <div className="landing-actions">
              <StartReading item={item} title={title} locale="zh" quiet />
              <OutlineButton id={id} locale="zh" open={open} onClick={outline.toggle(id)} />
            </div>}
          </div>
        </div>
        {home && <BookOutline id={id} locale="zh" rows={rows} open={open} onClose={() => outline.close(id)} />}
      </li>;
    })}</ul>
  </nav>;
}
