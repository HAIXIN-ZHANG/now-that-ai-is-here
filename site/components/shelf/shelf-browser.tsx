'use client';

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { Button, IconButton, TextField, TextLink } from 'paperglass';
import { withBasePath } from '../../config/deployment.ts';
import { authorParts, booksBeforeSearch, booksPerBatch, rowEdition, shelfOrders, type ShelfFilter, type ShelfList, type ShelfMatch } from '../../content/shelf-list.ts';
import { authorPartMeaning, authorPartText, shelfAnswer } from '../../content/shelf-text.ts';
import { searchChapters } from '../search/search-openers.ts';
import { crossIcon } from '../ui/cross-icon.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { BookCover } from './book-cover.tsx';
import { AuthorPart, BookFacts, BooksBeside, BookTitle, StandingBook, type CoverTitles } from './shelf-book.tsx';
import { ShelfMark } from './shelf-mark.tsx';
import { ChosenFilters, FilterMenus, FilterSheet, KindChoice, OrderMenu } from './shelf-filters.tsx';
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

/** Once at the foot of the shelf: what the words under the books mean. */
function PartMeanings({ list: { books } }: Pick<Props, 'list'>) {
  const used = authorParts.filter(part => books.some(({ authorPart }) => authorPart === part));
  return !!used.length && <p className="shelf-parts">{used.map(part => <span key={part}>{authorPartText.zh[part]}：{authorPartMeaning[part]}</span>)}</p>;
}

/** The shelf with a single book on it. */
function OnlyBook({ list, titles, only }: Required<Omit<Props, 'name'>>) {
  const [open, setOpen] = useState(false);
  const row = list.books[0], edition = rowEdition(row, list.locale), foreign = edition.language !== list.locale ? edition.language : undefined;
  return <div className="shelf-rows" data-few="1">
    <div className="shelf-only">
      <span className="shelf-standing"><ShelfMark row={row} edition={edition} locale={list.locale} /><BookCover book={{ id: row.id, author: edition.author, cover: edition.cover }} title={titles[row.id]?.[edition.language] ?? null} eager /></span>
      <BookFacts row={row} edition={edition} names={list} />
      <AuthorPart row={row} locale={list.locale} />
      <BookTitle row={row} names={list} titles={titles} />
      {edition.line && <p className="shelf-line" lang={foreign}>{edition.line}</p>}
      <div className="shelf-actions">
        <StartBook item={only} locale={edition.language} />
        <Button variant="plain" aria-expanded={open} aria-controls="shelf-contents" onClick={() => setOpen(!open)}>
          目录 <span aria-hidden="true">{open ? '−' : '＋'}</span>
        </Button>
        <noscript><TextLink href={withBasePath(edition.home + 'read/', process.env.NEXT_PUBLIC_BASE_PATH)}>目录</TextLink></noscript>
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
  // The line of kinds says by itself how many books a kind has. The bar below it is for everything else a reader can ask.
  const toolbar = searchable || Boolean(query) || Object.keys(filter).some(key => key !== 'category');
  if (list.books.length === 1 && only) return <section className="shelf-panel" aria-label={name}><OnlyBook list={list} titles={titles} only={only} /><PartMeanings list={list} /></section>;
  return <div ref={page}>
    {searchable && <div className="shelf-find">
      <form role="search" className="shelf-search" onSubmit={submit}>
        <TextField ref={input} type="search" aria-label="在书架上找书" placeholder="在书架上找书" value={text} maxLength={80} autoComplete="off" enterKeyHint="search"
          icon={<MaskIcon name="search" className="search-trigger-icon" />}
          action={text ? <IconButton label="清空搜索" onClick={clearSearch}>{crossIcon}</IconButton> : undefined}
          onChange={event => type(event.target.value, (event.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={event => type(event.currentTarget.value)} />
      </form>
    </div>}
    <p className="visually-hidden" role="status">{(searchable || conditions) && answer}</p>
    <section className="shelf-panel" aria-label={name}>
      <KindChoice {...filters} />
      {toolbar && <div className="shelf-toolbar" data-none={found.length ? undefined : true}>
        <div className="shelf-answer">
          {found.length ? <p className="shelf-count" tabIndex={-1}>{answer}</p> : <h2 className="shelf-count" tabIndex={-1}>{answer}</h2>}
          {!!found.length && <OrderMenu orders={shelfOrders(filter)} order={order} choose={next => apply({ order: next })} />}
        </div>
        <ChosenFilters list={list} filter={filter} choose={choose} clear={() => choose({})} />
        {!found.length && <div className="shelf-ways">
          {query && <Button variant="plain" onClick={clearSearch}>清空搜索</Button>}
          {conditions && !query && filter.category && <Button variant="plain" onClick={() => choose({})}>全部清空</Button>}
          {query && <Button variant="plain" onClick={() => searchChapters(query)}>去全站搜章节 <span aria-hidden="true">›</span></Button>}
        </div>}
        {searchable && (!!found.length || Object.keys(filter).length > 0) && <><FilterMenus {...filters} /><FilterSheet {...filters} /></>}
      </div>}
      {found.length ? <Ledges matches={matches} few={few} line={!!few} {...ledges} />
        : <div className="shelf-near"><h2>{related ? '类似的书' : '最近更新的书'}</h2><Ledges matches={near} line level="h3" {...ledges} /></div>}
      {rest > 0 && <div className="shelf-more">
        <Button variant="secondary" size="lg" className="shelf-more-button" onClick={more}>再看 {Math.min(booksPerBatch, rest)} 本</Button>
        <p>已显示 {matches.length} / {found.length} 本</p>
        <noscript><ul>{found.slice(shown).map(({ book }) => {
          const { home, title } = rowEdition(book, list.locale);
          return <li key={book.id}><a href={withBasePath(home, process.env.NEXT_PUBLIC_BASE_PATH)}>{title}</a></li>;
        })}</ul></noscript>
      </div>}
      <PartMeanings list={list} />
    </section>
    {!!found.length && <BooksBeside id="shelf-near" title="类似的书" books={near.map(({ book }) => ({ book }))} names={list} titles={titles} />}
  </div>;
}
