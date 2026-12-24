import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { volumeParts, volumePartPath } from '../config/volume-map-paths.ts';
import { readingPartTitle } from '../content/reading-parts.ts';
import { publishedLog } from '../content/published-log.ts';
import { bookCatalog, readingRoot, type BookId } from '../config/books.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { readingMetadata, seriesMetadataName } from '../config/page-metadata.ts';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { nodeText } from '../content/markdown.ts';
import { allPlaces } from '../content/practice.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { BookShelf } from './book-shelf.tsx';
import { PracticePanel } from './practice/practice-controls.tsx';
import { BookEntry, ShelfCards, type ShelfItem } from './reading/shelf-cards.tsx';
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

// Only the current language and verified destinations cross into a shelf card.
// Titles, numbers and quotes come from the selected edition, never the mock reader.
export async function PreviewEntryPage({ locale, current }: { locale: Locale; current?: Current }) {
  const zh = locale === 'zh';
  const other = zh ? 'en' : 'zh';
  const editions = previewEditions().filter(book => book.locale === locale);
  const work = await (zh ? getRevisedBook() : getReaderEnglishBook());
  const cards: ShelfItem[] = [{ id: 'work', home: localePath(locale), chapters: work.map(readingLocator),
    outline: current ? [] : volumeParts.map(part => ({
      label: String(part).padStart(2, '0'), title: readingPartTitle(part, locale).split(' · ')[1], href: volumePartPath(part, locale),
    })) }];
  let quote = '';
  for (const id of ['life', 'guide'] as const) {
    const book = editions.find(edition => edition.bookId === id);
    const texts = book ? previewChapters(book) : [];
    cards.push({ id, home: book ? previewRoot(id, locale) : null, chapters: texts.map(readingLocator),
      outline: current || !book ? [] : book.entries.flatMap((entry, index) => {
        if (!entry.source || (id === 'life' && (!entry.partTitle || entry.part === book.entries[index - 1]?.part))) return [];
        return [{ label: id === 'life' ? String(entry.part).padStart(2, '0')
          : entry.number === null ? entry.label : String(entry.number).padStart(2, '0'),
          draft: entry.draft, title: id === 'life' ? entry.partTitle!.split(' · ')[1] : entry.title, href: readingRoot(id, locale) + entry.slug + '/' }];
      }) });
    if (id === current) {
      quote = texts[0].tree.children.filter(node => node.type === 'paragraph')
        .slice(0, id === 'guide' ? 2 : 1).map(nodeText).join('');
    }
  }
  const active = cards.find(book => book.id === current);
  const alternate = current ? previewRoot(current, other) : shelf(other);
  return <SeriesPage className={entryPage()} locale={locale} bookId={current}>
    <ReaderLandingHeader locale={locale} bookId={current} shelf={!current}
      language={{ href: alternate, label: getMessages(locale).switchLabel }} />
    {active && current ? <>
      <BookEntry item={active} locale={locale} quote={quote}
        scope={current === 'life' ? bookCatalog.life.editions[locale].status + (zh ? ' · 试读版' : ' · Beta') : bookCatalog.guide.editions.zh.status} />
      <BookShelf locale={locale} current={current} />
      <nav className="entry-more" aria-label={zh ? '关于本书' : 'About this book'}>
        <Link prefetch={false} href={active.home + 'about/'}>
          {current === 'life' ? zh ? '关于这一版与 PDF' : 'Edition & PDF' : zh ? '关于这一版' : 'About this edition'}
        </Link>
        <Link prefetch={false} href={active.home + 'updates/'}>{zh ? '更新记录' : 'Updates'}</Link>
        <Link prefetch={false} href={active.home + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>
      </nav>
    </> : <section className="entry-shelf">
      <h1>{zh ? '先读，还是先动手，都行。' : 'On software, work, and everyday life.'}</h1>
      {zh && <p>三本书，聊软件、工作和下班后的日子。</p>}
      <ShelfCards locale={locale} items={cards} />
      {zh && <PracticePanel places={allPlaces()} />}
      <LatestUpdate locale={locale} />
    </section>}
  </SeriesPage>;
}

function LatestUpdate({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const books = zh ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  const latest = (['work', 'life', 'guide'] as const).flatMap(bookId => {
    if (!zh && bookId === 'guide') return [];
    const { route, days } = publishedLog({ bookId, locale });
    return days.length ? [{ route, date: days[0].date, update: days[0].updates[0] }] : [];
  }).sort((a, b) => Date.parse(b.update.changedAt) - Date.parse(a.update.changedAt))[0];
  if (!latest) return null;
  const { route, date, update } = latest;
  const unit = update.bookId === 'life' ? (zh ? '篇' : 'Essay') : (zh ? '章' : 'Chapter');
  return <section className="shelf-latest">
    <div>
      <h2>{zh ? '最近更新' : 'Latest update'}</h2>
      <small> · <time dateTime={date}>{zh ? date.replaceAll('-', '.') :
        new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(date))}</time> · {books[update.bookId]}
      {update.number && (zh ? ' · 第 ' + update.number + ' ' + unit : ' · ' + unit + ' ' + update.number)}</small>
    </div>
    <Link prefetch={false} href={update.href}>{update.title}</Link>
    <Link prefetch={false} href={route}>{books[update.bookId]}{zh ? '更新' : ' updates'} <span aria-hidden="true">→</span></Link>
  </section>;
}
