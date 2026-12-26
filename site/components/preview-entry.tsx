import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { publishedLog } from '../content/published-log.ts';
import { bookCatalog, bookShortName, type BookId } from '../config/books.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { readingMetadata, seriesMetadataName } from '../config/page-metadata.ts';
import { nodeText } from '../content/markdown.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { BookShelf } from './book-shelf.tsx';
import { BookEntry, ShelfCards } from './reading/shelf-cards.tsx';
import { shelfItems } from './shelf-items.ts';
import { entryPage } from '../styled-system/recipes/entry-page.js';

type Current = Exclude<BookId, 'work'>;
const shelf = (locale: Locale) => localePath(locale, 'books/');

export function entryMetadata(locale: Locale, id: Current | 'series') {
  const other = locale === 'zh' ? 'en' : 'zh';
  const subtitle = locale === 'zh' ? '三本书' : 'Three books';
  return readingMetadata(locale, id, id === 'series'
    ? { kind: 'shelf', route: shelf(locale), alternate: shelf(other),
      title: subtitle + ' | ' + seriesMetadataName(locale),
      description: locale === 'zh'
        ? `${getMessages(locale).authorName}的三本中文作品，聊软件、工作和日常生活。制作指南收录序、19 章与尾声，末三篇为初稿。`
        : `On software, work, and everyday life. Read two books by ${getMessages(locale).authorName} in English. The production guide is available in Chinese only.` }
    : { kind: 'home', route: previewRoot(id, locale), alternate: id === 'life' ? previewRoot(id, other) : undefined,
      title: (locale === 'zh' ? '首页' : 'Home') + ' | ' + bookCatalog[id].editions[locale].title });
}

/** A companion book's own entrance: its cover, one way in and the other two books. */
export function PreviewEntryPage({ locale, current }: { locale: Locale; current: Current }) {
  const zh = locale === 'zh';
  const book = previewEditions().find(edition => edition.locale === locale && edition.bookId === current);
  if (!book) throw new Error(`No ${locale} edition of ${current}`);
  const texts = previewChapters(book);
  const home = previewRoot(current, locale);
  const quote = texts[0].tree.children.filter(node => node.type === 'paragraph')
    .slice(0, current === 'guide' ? 2 : 1).map(nodeText).join('');
  return <SeriesPage className={entryPage()} locale={locale} bookId={current}>
    <ReaderLandingHeader locale={locale} bookId={current}
      language={{ href: previewRoot(current, zh ? 'en' : 'zh'), label: getMessages(locale).switchLabel }} />
    <BookEntry item={{ id: current, home, chapters: texts.map(readingLocator) }} locale={locale} quote={quote}
      scope={current === 'life' ? bookCatalog.life.editions[locale].status + (zh ? ' · 试读版' : ' · Beta') : bookCatalog.guide.editions.zh.status} />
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

/** The English bookshelf. Chinese readers get the landing page instead. */
export async function EnglishShelfPage() {
  return <SeriesPage className={entryPage()} locale="en">
    <ReaderLandingHeader locale="en" shelf language={{ href: shelf('zh'), label: getMessages('en').switchLabel }} />
    <section className="entry-shelf">
      <h1>On software, work, and everyday life.</h1>
      <ShelfCards items={await shelfItems('en')} />
      <LatestUpdate />
    </section>
  </SeriesPage>;
}

function LatestUpdate() {
  const latest = (['work', 'life'] as const).flatMap(bookId => {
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
