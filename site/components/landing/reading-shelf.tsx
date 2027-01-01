'use client';

import { Fragment } from 'react';
import { bookCatalog, bookScope, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { BookOutline, OutlineButton, useBookOutline } from '../reading/book-outline.tsx';
import { coverPassage } from '../reading/passages.ts';
import type { ShelfItem } from '../reading/shelf-cards.tsx';
import { StartReading } from './start-reading.tsx';

const hooks: Record<CatalogueId, string> = {
  work: 'You clicked Enrol. Will your name be on the roll tomorrow?',
  life: 'Why did it take me so long to notice that little bump on the cat?',
  guide: 'When the agents hand you three homepages, who gets to choose?',
};

/** The three books. A title loads its page afresh, so that the browser can carry the cover across. Each has its cover, one way in and its outline in place. A book without this language keeps its cover and its words. */
export function ReadingShelf({ items }: { items: ShelfItem[] }) {
  const outline = useBookOutline();
  return <nav id="books" className="landing-books" aria-label="Three books">
    <ul>{items.map(item => {
      const { id, home, outline: rows = [] } = item;
      const title = bookCatalog[id].editions.en.title;
      const name = title.split(/(?<=\.) /).map((part, i) => <Fragment key={part}>{i > 0 && ' '}<span>{part}</span></Fragment>);
      const open = outline.shown === id;
      return <li key={id} data-edition={id} aria-label={title} onKeyDown={outline.closeOnEscape(id)}>
        <div className="landing-book" data-arrive="">
          <span className="landing-cover"><span style={coverPassage(id)}><ReaderBookCover book={id} locale="en" /></span></span>
          <small>{bookScope(id, 'en')}</small>
          <h3>{home ? <a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{name}</a> : name}</h3>
          <p><span>{hooks[id]}</span></p>
          {home && <div className="landing-actions">
            <StartReading item={item} title={title} locale="en" />
            <OutlineButton id={id} locale="en" open={open} onClick={outline.toggle(id)} />
          </div>}
        </div>
        {home && <BookOutline id={id} locale="en" rows={rows} open={open} onClose={() => outline.close(id)} />}
      </li>;
    })}</ul>
  </nav>;
}
