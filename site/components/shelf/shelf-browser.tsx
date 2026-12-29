'use client';

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { booksBeforeSearch, booksPerBatch, rowEdition, shelfOrders, type ShelfFilter, type ShelfList, type ShelfMatch } from '../../content/shelf-list.ts';
import { shelfAnswer } from '../../content/shelf-text.ts';
import { searchChapters } from '../search/search-openers.ts';
import { quietAction } from '../../styled-system/recipes/quiet-action.js';
import { Button } from '../ui/button.tsx';
import { IconButton } from '../ui/icon-button.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { Segments } from '../ui/segments.tsx';
import { BookCover } from './book-cover.tsx';
import { BookFacts, BooksBeside, BookTitle, StandingBook, type CoverTitles } from './shelf-book.tsx';
import { ChosenFilters, FilterMenus, FilterSheet, OrderMenu } from './shelf-filters.tsx';
import { StartBook, type StartingBook } from '../reading/start-book.tsx';
import { bookLeftBy, useShelfView } from './use-shelf-view.ts';

type Props = {
  /** The section's name. Imported here, it would be in a public script while the shelf is closed. */
  name: string;
  list: ShelfList; titles: CoverTitles; /** The way into the only book, while there is one. */ only?: StartingBook
};

function Ledges({ matches, few, line, level, list, titles, language, onLeave }: {
  matches: readonly ShelfMatch[]; few?: number; line?: boolean; level?: 'h3'; language?: ShelfFilter['language']; onLeave: (event: MouseEvent) => void;
} & Pick<Props, 'list' | 'titles'>) {
  return <div className="shelf-rows" data-few={few}>
    {/* Before the link itself is handled, because it may replace this page at once. */}
    <ul className="shelf-books" onClickCapture={onLeave}>{matches.map(({ book, reasons }, index) =>
      <li key={book.id}><StandingBook row={book} names={list} titles={titles} language={language} reasons={reasons} level={level} line={line} eager={index < 4} /></li>)}</ul>
  </div>;
}

/** The shelf with a single book on it. */
function OnlyBook({ list, titles, only }: Required<Omit<Props, 'name'>>) {
  const [open, setOpen] = useState(false);
  const row = list.books[0], edition = rowEdition(row, list.locale), foreign = edition.language !== list.locale ? edition.language : undefined;
  return <div className="shelf-rows" data-few="1">
    <div className="shelf-only">
      <span className="shelf-standing"><BookCover book={{ id: row.id, author: edition.author, cover: edition.cover }} title={titles[row.id]?.[edition.language] ?? null} eager /></span>
      <BookFacts row={row} edition={edition} names={list} />
      <BookTitle row={row} names={list} titles={titles} />
      {edition.line && <p className="shelf-line" lang={foreign}>{edition.line}</p>}
      <div className="shelf-actions">
        <StartBook item={only} locale={edition.language} />
        <Button visual={null} className="shelf-text-button" aria-expanded={open} aria-controls="shelf-contents" onClick={() => setOpen(!open)}>
          目录 <span aria-hidden="true">{open ? '−' : '＋'}</span>
        </Button>
        <noscript><a className="shelf-text-button" href={withBasePath(edition.home + 'read/', process.env.NEXT_PUBLIC_BASE_PATH)}>目录</a></noscript>
      </div>
      <ol id="shelf-contents" className="shelf-chapters" hidden={!open} lang={foreign}>{only.chapters.map(({ href, title, number }) =>
        <li key={href}><a href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)}><span aria-hidden="true">{number}</span>{title}</a></li>)}</ol>
    </div>
  </div>;
}

export function ShelfBrowser({ name, list, titles, only }: Props) {
  const { view, text, type, apply, showMore, leaveBy } = useShelfView(list);
  const { filter, query, order, shown } = view;
  const page = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const searchable = list.books.length >= booksBeforeSearch;
  const conditions = Boolean(query || Object.keys(filter).length);
  const { found, near, related } = shelfAnswer(list, view);
  const matches = found.slice(0, shown), rest = found.length - matches.length;
  // A short shelf shows larger covers in the middle of its ledge. Results never do.
  const few = !conditions && found.length <= 3 ? found.length : undefined;

  useEffect(() => {
    const id = bookLeftBy();
    if (typeof id === 'string') page.current?.querySelector<HTMLElement>(`a[data-book="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }, []);

  const choose = (next: ShelfFilter) => {
    apply({ filter: next });
    // The word that was pressed is gone, so its place in the page has to go somewhere near.
    requestAnimationFrame(() => { if (document.activeElement === document.body) page.current?.querySelector<HTMLElement>('.shelf-count')?.focus({ preventScroll: true }); });
  };
  const clearSearch = () => { apply({ query: '' }); input.current?.focus({ preventScroll: true }); };
  function submit(event: FormEvent) {
    event.preventDefault();
    // The keyboard of a phone covers the books.
    input.current?.blur();
  }
  function more() {
    const next = matches.length;
    showMore(shown + booksPerBatch);
    requestAnimationFrame(() => page.current?.querySelectorAll<HTMLElement>('.shelf-panel [data-book]')[next]?.focus({ preventScroll: true }));
  }
  function leave(event: MouseEvent) {
    const id = event.target instanceof Element && event.target.closest<HTMLElement>('a[data-book]')?.dataset.book;
    if (id) leaveBy(id);
  }

  const answer = found.length ? query ? `找到 ${found.length} 本` : `${found.length} 本` : query ? `没找到“${query}”` : '没找到';
  const ledges = { list, titles, language: filter.language, onLeave: leave };
  const filters = { list, filter, query, choose };
  // Always every kind on the shelf: a control that changes its shape under a typed word is hard to hit.
  const kinds = Object.entries(list.categories).map(([id, name]) => ({ id, name }));
  if (list.books.length === 1 && only) return <section className="shelf-panel" aria-label={name}><OnlyBook list={list} titles={titles} only={only} /></section>;
  return <div ref={page}>
    {searchable && <div className="shelf-find">
      <form role="search" className="shelf-search" onSubmit={submit}>
        <MaskIcon name="search" className="shelf-search-icon" />
        <input ref={input} type="search" aria-label="在书架上找书" placeholder="在书架上找书" value={text} maxLength={80} autoComplete="off" enterKeyHint="search"
          onChange={event => type(event.target.value, (event.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={event => type(event.currentTarget.value)} />
        {text && <IconButton visual={null} label="清空搜索" onClick={clearSearch}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" /><path d="m7.4 7.4 7.2 7.2m0-7.2-7.2 7.2" /></svg>
        </IconButton>}
      </form>
      <Segments label="类别" options={kinds} chosen={filter.category} choose={category => choose({ ...filter, category })} />
    </div>}
    <p className="visually-hidden" role="status">{(searchable || conditions) && answer}</p>
    <section className="shelf-panel" aria-label={name}>
      {(searchable || conditions) && <div className="shelf-toolbar" data-none={found.length ? undefined : true}>
        <div className="shelf-answer">
          {found.length ? <p className="shelf-count" tabIndex={-1}>{answer}</p> : <h2 className="shelf-count" tabIndex={-1}>{answer}</h2>}
          {!!found.length && <OrderMenu orders={shelfOrders(filter)} order={order} choose={next => apply({ order: next })} />}
        </div>
        <ChosenFilters list={list} filter={filter} choose={choose} clear={() => choose({})} />
        {!found.length && <div className="shelf-ways">
          {query && <Button visual={null} className="shelf-text-button" onClick={clearSearch}>清空搜索</Button>}
          {conditions && !query && filter.category && <Button visual={null} className="shelf-text-button" onClick={() => choose({})}>全部清空</Button>}
          {query && <Button visual={null} className="shelf-text-button" onClick={() => searchChapters(query)}>去全站搜章节 <span aria-hidden="true">›</span></Button>}
        </div>}
        {searchable && (!!found.length || Object.keys(filter).length > 0) && <><FilterMenus {...filters} /><FilterSheet {...filters} /></>}
      </div>}
      {found.length ? <Ledges matches={matches} few={few} line={!!few} {...ledges} />
        : <div className="shelf-near"><h2>{related ? '类似的书' : '最近更新的书'}</h2><Ledges matches={near} line level="h3" {...ledges} /></div>}
      {rest > 0 && <div className="shelf-more">
        <Button visual={null} className={quietAction({ size: 'opening' }) + ' shelf-more-button'} onClick={more}>再看 {Math.min(booksPerBatch, rest)} 本</Button>
        <p>已显示 {matches.length} / {found.length} 本</p>
        <noscript><ul>{found.slice(shown).map(({ book }) => {
          const { home, title } = rowEdition(book, list.locale);
          return <li key={book.id}><a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{title}</a></li>;
        })}</ul></noscript>
      </div>}
    </section>
    {!!found.length && <BooksBeside id="shelf-near" title="类似的书" books={near.map(({ book }) => ({ book }))} names={list} titles={titles} />}
  </div>;
}
