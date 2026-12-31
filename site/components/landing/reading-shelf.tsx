'use client';

import { Fragment } from 'react';
import { bookCatalog, bookScope, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { BookOutline, OutlineButton, useBookOutline } from '../reading/book-outline.tsx';
import { coverPassage } from '../reading/cover-passage.tsx';
import { RecoveredSectionLink } from '../reading/continue-reading.tsx';
import { PlaceNotices, usePlace, type ShelfItem } from '../reading/shelf-cards.tsx';
import { useHeldStart } from '../ui/use-held-start.ts';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';

const hooks: Record<Locale, Record<CatalogueId, readonly string[]>> = {
  zh: {
    work: ['页面说“报名成功”，', '明天点名时，老师能找到你吗？'],
    life: ['猫身上多了个小疙瘩，', '我怎么今年才摸到？'],
    guide: ['三张首页摆在眼前，', '哪些事得自己拿主意？'],
  },
  en: {
    work: ['You clicked Enrol. Will your name be on the roll tomorrow?'],
    life: ['Why did it take me so long to notice that little bump on the cat?'],
    guide: ['When the agents hand you three homepages, who gets to choose?'],
  },
};

/** One strong link per book: its opening, or the saved place. */
function StartReading({ item, title, locale }: { item: ShelfItem; title: string; locale: Locale }) {
  const { saved: place, fallback, action, start } = usePlace({ item, locale });
  const id = 'start-' + item.id;
  const held = useHeldStart(id, start, place);
  const saved = held ? null : place, label = held ? locale === 'zh' ? '开始阅读' : 'Start reading' : action;
  return <>
    <PlaceNotices locale={locale} saved={saved} fallback={held ? null : fallback} />
    <RecoveredSectionLink locale={locale} result={saved} />
    <a id={id} className={primaryAction({ size: 'opening' }) + ' landing-primary'} href={withBasePath(saved?.href ?? start, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={locale}
      onClick={saved?.onContinue} aria-label={label + ' · ' + title}>{label}</a>
  </>;
}

/** The three books. A title loads its page afresh, so that the browser can carry the cover across. Each has its cover, one way in and its outline in place. A book without this language keeps its cover and its words. */
export function ReadingShelf({ items, locale }: { items: ShelfItem[]; locale: Locale }) {
  const outline = useBookOutline();
  return <nav id="books" className="landing-books" aria-label={locale === 'zh' ? '三本书' : 'Three books'}>
    <ul>{items.map(item => {
      const { id, home, outline: rows = [] } = item;
      const title = bookCatalog[id].editions[locale].title;
      const name = title.split(/(?<=，)|(?<=\.) /).map((part, i) => <Fragment key={part}>{i > 0 && locale === 'en' && ' '}<span>{part}</span></Fragment>);
      const open = outline.shown === id;
      return <li key={id} data-edition={id} aria-label={title} onKeyDown={outline.closeOnEscape(id)}>
        <div className="landing-book" data-arrive="">
          <span className="landing-cover"><span style={coverPassage(id)}><ReaderBookCover book={id} locale={locale} /></span></span>
          <small>{bookScope(id, locale)}</small>
          <h3>{home ? <a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{name}</a> : name}</h3>
          <p>{hooks[locale][id].map(line => <span key={line}>{line}</span>)}</p>
          {home && <div className="landing-actions">
            <StartReading item={item} title={title} locale={locale} />
            <OutlineButton id={id} locale={locale} open={open} onClick={outline.toggle(id)} />
          </div>}
        </div>
        {home && <BookOutline id={id} locale={locale} rows={rows} open={open} onClose={() => outline.close(id)} />}
      </li>;
    })}</ul>
  </nav>;
}
