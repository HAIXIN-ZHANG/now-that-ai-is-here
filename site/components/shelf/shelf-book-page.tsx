import Link from 'next/link';
import { bookSelectionPath, getMessages } from '../../config/i18n.ts';
import { shelfName, shelfPath } from '../../config/shelf-section.ts';
import { inHeadingFont } from '../../content/heading-font.ts';
import { nodeText } from '../../content/markdown.ts';
import { readingLocator } from '../../content/reading-locator.ts';
import { editionChapters, shelfList, type ShelfEdition } from '../../content/shelf-books.ts';
import { isOngoing, moreOfTopics, rowEdition, seriesBooks, shelfAddress, similarBooks } from '../../content/shelf-list.ts';
import { authorPartText, lengthText, shelfStatus } from '../../content/shelf-text.ts';
import { bookData } from '../../content/structured-data.ts';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { StructuredData } from '../structured-data.tsx';
import { BackLink } from '../ui/back-link.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { shelfBook } from '../../styled-system/recipes/shelf-book.js';
import { bookPage } from '../../styled-system/recipes/book-page.js';
import { bookLanguages, BookPage } from '../book-page.tsx';
import { BookCover } from './book-cover.tsx';
import { ShelfMark } from './shelf-mark.tsx';
import { RevealFresh } from '../ui/reveal-fresh.tsx';
import { BooksBeside } from './shelf-book.tsx';
import { coverTitles } from './cover-titles.ts';
import { ShelfTitleFont } from './shelf-title-font.tsx';
import { BookState, StartBook } from '../reading/start-book.tsx';

/** A shelf book's own page. Accepted design: Figma 1289:2002. */
export function ShelfBookPage({ edition, alternate }: { edition: ShelfEdition; alternate?: string }) {
  const { bookId, locale, title, chapters, finished, missing, withdrawn, shelf } = edition;
  const zh = locale === 'zh';
  const list = shelfList(locale);
  const row = list.books.find(book => book.id === bookId)!;
  const own = rowEdition(row, locale), category = row.category && list.categories[row.category];
  const texts = editionChapters(edition);
  const locators = texts.map(readingLocator);
  const item = { id: bookId, chapters: locators, ...(withdrawn.length ? { withdrawn } : {}) };
  const opening = texts[0].tree.children.find(node => node.type === 'paragraph');
  const line = own.line ?? (opening ? nodeText(opening) : null);
  // A finished text in one piece has no contents to show, so its line says how long it takes.
  const onePiece = finished && locators.length === 1;
  const facts = [category, !finished ? null : onePiece ? lengthText(own, 'short-stories', locale) : shelfStatus[locale].finished, bookLanguages(locale, !!alternate)].filter(Boolean);

  // Each book stands in one list, the closest one: its series, then a shared tag, then a shared topic.
  const listed = new Set<string>();
  const fresh = <Row extends { book: { id: string } }>(rows: Row[]) => rows.filter(({ book }) => !listed.has(book.id) && listed.add(book.id));
  const groups = [
    { id: 'series', title: row.series ? list.series[row.series.id] : '', books: fresh(seriesBooks(row, list).map(book =>
      ({ book, mark: zh ? `第 ${book.series!.place} 本` : `Book ${book.series!.place}` }))) },
    { id: 'similar', title: zh ? '类似的书' : 'Similar books', books: fresh(similarBooks(row, list, 4).map(({ book, tags }) =>
      ({ book, mark: tags.map(tag => list.tags[tag]).join(zh ? '、' : ', ') }))) },
    ...moreOfTopics(row, list, 4).slice(0, 2).map(({ topic, books }) => ({ id: topic, title: list.tags[topic], books: fresh(books.map(book => ({ book }))) })),
  ].filter(({ books }) => books.length);
  const titles = coverTitles([row, ...groups.flatMap(({ books }) => books.map(({ book }) => book))]);
  // The shelf is a Chinese page, so from an English book the link says so.
  const toShelf = <TextLink href={shelfPath} hrefLang="zh">{zh ? shelfName.zh : shelfName.en + ' · 中文'} <span aria-hidden="true">›</span></TextLink>;

  return <SeriesPage className={bookPage() + ' ' + shelfBook()} locale={locale} bookId={bookId} shelf={{ ...shelf, alternate }}>
    <ShelfTitleFont />
    <StructuredData data={bookData(bookId, locale)} />
    <ReaderLandingHeader locale={locale} bookId={bookId} language={alternate} />
    <BookPage locale={locale} title={title} readingFont={titles[bookId]?.[locale]?.readingFont} line={line}
      back={zh ? <BackLink href={shelfPath}>{shelfName.zh}</BackLink> : <><BackLink href={bookSelectionPath('en')}>{getMessages('en').books}</BackLink>{toShelf}</>}
      cover={<>
        <ShelfMark row={row} edition={own} locale={locale} />
        <BookCover book={{ id: bookId, author: own.author, cover: own.cover }} title={titles[bookId]?.[locale] ?? null} eager />
        <RevealFresh />
      </>}
      facts={<>{isOngoing(edition) && <><b className="shelf-ongoing">{shelfStatus[locale].ongoing}</b>{' '}</>}{facts.join(' · ')}</>}
      details={<>
        <p className="book-note">{[own.author, row.authorPart && authorPartText[locale][row.authorPart]].filter(Boolean).join(zh ? '，' : ' · ')}</p>
        {own.credit && <p className="book-note">{own.credit}</p>}
        {own.note && <p className="book-note">{own.note}</p>}
        {!!row.tags.length && <ul className="shelf-tags" aria-label={zh ? '标签' : 'Tags'}>{row.tags.map(tag => <li key={tag}>
          {zh ? <Link prefetch={false} href={shelfPath + shelfAddress({ filter: { tag } })}>{list.tags[tag]}</Link> : list.tags[tag]}</li>)}</ul>}
      </>}
      start={<StartBook item={item} locale={locale} />}
      about={!onePiece && <section aria-labelledby="contents-title">
        <h2 id="contents-title">{zh ? '目录' : 'Contents'}</h2>
        <ol className="shelf-chapters">{locators.map(({ href, title, number }) => <li key={href}>
          <Link prefetch={false} href={href}><span aria-hidden="true">{number}</span><span>{title}</span></Link></li>)}</ol>
        <BookState item={item} locale={locale} finished={finished} missing={missing} chapters={chapters} updated={own.latestChapter} />
      </section>}>
      {!!groups.length && <div className="shelf-groups">{groups.map(({ id, title, books }, index) =>
        <BooksBeside key={id} id={'more-' + id} title={title} readingFont={!inHeadingFont(title) || undefined} books={books} names={list} titles={titles} more={zh && !index ? toShelf : undefined} />)}</div>}
    </BookPage>
  </SeriesPage>;
}
