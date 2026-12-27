'use client';

import Link from 'next/link';
import { bookCatalog, bookScope, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { BookOutline, OutlineButton, useBookOutline } from '../reading/book-outline.tsx';
import { RecoveredSectionLink } from '../reading/continue-reading.tsx';
import { PlaceNotices, usePlace, type ShelfItem } from '../reading/shelf-cards.tsx';
import { followLight } from '../ui/follow-light.ts';
import { useHeldStart } from '../ui/use-held-start.ts';

const hooks: Record<CatalogueId, [string, string]> = {
  work: ['页面说「报名成功」，', '明天点名时，老师能找到你吗？'],
  life: ['猫身上多了个小疙瘩，', '我怎么今年才摸到？'],
  guide: ['三张首页摆在眼前，', '哪些事得自己拿主意？'],
};

/** One strong link per book: its opening, or the saved place. */
function StartReading({ item, title }: { item: ShelfItem; title: string }) {
  const { saved: place, fallback, action, start } = usePlace({ item, locale: 'zh' });
  const id = 'start-' + item.id;
  const held = useHeldStart(id, start, place);
  const saved = held ? null : place, label = held ? '开始阅读' : action;
  return <>
    <PlaceNotices locale="zh" saved={saved} fallback={held ? null : fallback} />
    <RecoveredSectionLink locale="zh" result={saved} />
    <a id={id} className="landing-primary" href={withBasePath(saved?.href ?? start, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang="zh"
      onClick={saved?.onContinue} onPointerMove={followLight} aria-label={label + ' · ' + title}>{label}</a>
  </>;
}

/** The three books, each with its cover, one way in and its outline in place. */
export function ReadingShelf({ items }: { items: ShelfItem[] }) {
  const outline = useBookOutline();
  return <nav id="books" className="landing-books" aria-label="三本书">
    <ul>{items.map(item => {
      const { id, home, outline: rows = [] } = item;
      const title = bookCatalog[id].editions.zh.title;
      const open = outline.shown === id;
      return <li key={id} data-edition={id} aria-label={title} onKeyDown={outline.closeOnEscape(id)}>
        <div className="landing-book" data-arrive="">
          <span className="landing-cover"><span><ReaderBookCover book={id} locale="zh" /></span></span>
          <small>{bookScope(id, 'zh')}</small>
          <h3><Link prefetch={false} href={home!}>{title.split(/(?<=，)/).map(part => <span key={part}>{part}</span>)}</Link></h3>
          <p>{hooks[id].map(line => <span key={line}>{line}</span>)}</p>
          <div className="landing-actions">
            <StartReading item={item} title={title} />
            <OutlineButton id={id} locale="zh" open={open} onClick={outline.toggle(id)} />
          </div>
        </div>
        <BookOutline id={id} locale="zh" rows={rows} open={open} onClose={() => outline.close(id)} />
      </li>;
    })}</ul>
  </nav>;
}
