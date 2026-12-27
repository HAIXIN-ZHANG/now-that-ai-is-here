import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { publishedLog } from '../content/published-log.ts';
import { booksIn, bookScope, bookShortName, hasEdition, openEdition, type CatalogueId } from '../config/books.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { homeText, readingMetadata } from '../config/page-metadata.ts';
import { nodeText } from '../content/markdown.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { openingText } from '../content/page-descriptions.ts';
import { editionChapters, type ShelfEdition } from '../content/shelf-books.ts';
import { bookData, homeData } from '../content/structured-data.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { BookChoiceAnchor } from './book-choice-anchor.tsx';
import { BookShelf } from './book-shelf.tsx';
import { MovedAnchor } from './moved-anchor.tsx';
import { BookEntry, ShelfCards } from './reading/shelf-cards.tsx';
import { shelfItems } from './shelf-items.ts';
import { StructuredData } from './structured-data.tsx';
import { entryPage } from '../styled-system/recipes/entry-page.js';

type Current = Exclude<CatalogueId, 'work'>;

/** The project's home page. Its old address, /books/, shows the same page and points here. */
export function homeMetadata(locale: Locale, oldAddress = false) {
  return readingMetadata(locale, 'series', { kind: 'shelf', route: localePath(locale), ...homeText[locale],
    alternate: oldAddress ? undefined : localePath(locale === 'zh' ? 'en' : 'zh') });
}

export function entryMetadata(locale: Locale, id: Current) {
  // A book without a description of its own lets its first text speak for it.
  const book = 'description' in openEdition(id, locale) ? undefined
    : previewEditions().find(edition => edition.bookId === id && edition.locale === locale);
  const description = book && bookScope(id, locale) + (locale === 'zh' ? '。' : '. ') + openingText(previewChapters(book)[0].tree, locale);
  const other = locale === 'zh' ? 'en' : 'zh';
  return readingMetadata(locale, id, { kind: 'home', route: previewRoot(id, locale), description,
    alternate: hasEdition(id, other) ? previewRoot(id, other) : undefined });
}

/** A companion book's own entrance: its cover, one way in and the other two books. */
export function PreviewEntryPage({ locale, current }: { locale: Locale; current: Current }) {
  const zh = locale === 'zh';
  const book = previewEditions().find(edition => edition.locale === locale && edition.bookId === current);
  if (!book) throw new Error(`No ${locale} edition of ${current}`);
  const texts = previewChapters(book);
  const edition = openEdition(current, locale);
  const home = previewRoot(current, locale);
  const quote = texts[0].tree.children.filter(node => node.type === 'paragraph')
    .slice(0, current === 'guide' ? 2 : 1).map(nodeText).join('');
  return <SeriesPage className={entryPage()} locale={locale} bookId={current}>
    <StructuredData data={bookData(current, locale)} />
    <ReaderLandingHeader locale={locale} bookId={current}
      language={{ href: previewRoot(current, zh ? 'en' : 'zh'), label: getMessages(locale).switchLabel }} />
    <BookEntry item={{ id: current, home, chapters: texts.map(readingLocator) }} locale={locale} quote={quote}
      scope={'status' in edition ? edition.status : bookScope(current, locale)} />
    <BookShelf locale={locale} current={current} />
    <nav className="entry-more" aria-label={zh ? '关于本书' : 'About this book'}>
      <Link prefetch={false} href={home + 'about/'}>
        {current === 'life' ? zh ? '关于这一版与 PDF' : 'Edition & PDF' : zh ? '关于这一版' : 'About this edition'}
      </Link>
      <Link prefetch={false} href={home + 'updates/'}>{zh ? '更新记录' : 'Updates'}</Link>
      <Link prefetch={false} href={home + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>
    </nav>
  </SeriesPage>;
}

/** A shelf book's own entrance. The shelf leads to it, so it does not list other books. */
export function ShelfEntryPage({ edition, alternate }: { edition: ShelfEdition; alternate?: string }) {
  const { bookId, locale, shelf, chapters, finished, former } = edition;
  const zh = locale === 'zh';
  const texts = editionChapters(edition);
  const quote = texts[0].tree.children.find(node => node.type === 'paragraph');
  const one = chapters === 1;
  const count = one && finished ? zh ? '一篇' : 'One piece' : zh ? `${chapters} 章` : one ? '1 chapter' : `${chapters} chapters`;
  const state = finished ? zh ? '完结' : 'Complete' : zh ? '连载中' : 'In progress';
  return <SeriesPage className={entryPage()} locale={locale} bookId={bookId} shelf={{ ...shelf, alternate }}>
    <StructuredData data={bookData(bookId, locale)} />
    <ReaderLandingHeader locale={locale} bookId={bookId}
      language={alternate ? { href: alternate, label: getMessages(locale).switchLabel } : undefined} />
    <BookEntry item={{ id: bookId, chapters: texts.map(readingLocator), ...(Object.keys(former).length ? { former } : {}) }} locale={locale} shelf={shelf}
      quote={edition.line ?? (quote ? nodeText(quote) : '')} scope={count + ' · ' + state} />
  </SeriesPage>;
}

/** The English home page. Chinese readers get the landing page instead. */
export async function EnglishShelfPage() {
  return <SeriesPage className={entryPage()} locale="en">
    <StructuredData data={homeData('en')} />
    <MovedAnchor locale="en" />
    <BookChoiceAnchor />
    <ReaderLandingHeader locale="en" shelf language={{ href: localePath('zh'), label: getMessages('en').switchLabel }} />
    <section className="entry-shelf">
      <h1>On software, work, and everyday life.</h1>
      <ShelfCards items={await shelfItems('en')} />
      <LatestUpdate />
    </section>
  </SeriesPage>;
}

function LatestUpdate() {
  const latest = booksIn('en').flatMap(({ id: bookId }) => {
    const { route, days } = publishedLog({ bookId, locale: 'en' });
    return days.length ? [{ route, date: days[0].date, update: days[0].updates[0] }] : [];
  }).sort((a, b) => Date.parse(b.update.changedAt) - Date.parse(a.update.changedAt))[0];
  if (!latest) return null;
  const { route, date, update } = latest;
  const book = bookShortName(update.bookId, 'en');
  return <section className="shelf-latest">
    <div>
      <h2>Latest update</h2>
      <small> · <time dateTime={date}>{
        new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(date))}</time> · {book}
      {update.number && ` · ${update.bookId === 'life' ? 'Essay' : 'Chapter'} ${update.number}`}</small>
    </div>
    <Link prefetch={false} href={update.href}>{update.title}</Link>
    <Link prefetch={false} href={route}>{book} updates <span aria-hidden="true">→</span></Link>
  </section>;
}
