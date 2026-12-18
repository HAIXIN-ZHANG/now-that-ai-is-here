import Link from 'next/link';
import { bookCatalog, type BookId } from '../config/books.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { readingMetadata, seriesMetadataName } from '../config/page-metadata.ts';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { nodeText } from '../content/markdown.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { BookEntry, ShelfCards, type ShelfItem } from './reading/shelf-cards.tsx';
import '../styles/preview-entry.css';

type Current = Exclude<BookId, 'work'>;
const shelf = (locale: Locale) => localePath(locale, 'books/');

export function entryMetadata(locale: Locale, id: Current | 'series') {
  const other = locale === 'zh' ? 'en' : 'zh';
  const subtitle = locale === 'zh' ? '三本书' : 'Three books';
  return readingMetadata(locale, id, id === 'series'
    ? { kind: 'shelf', route: shelf(locale), alternate: shelf(other),
      title: subtitle + ' | ' + seriesMetadataName(locale),
      description: locale === 'zh'
        ? `${getMessages(locale).authorName}的三本中文作品，聊软件、工作和日常生活。制作指南开放部分章节试读。`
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
  const cards: ShelfItem[] = [{ id: 'work', home: localePath(locale), chapters: work.map(readingLocator) }];
  let quote = '';
  for (const id of ['life', 'guide'] as const) {
    const book = editions.find(edition => edition.bookId === id);
    const texts = book ? previewChapters(book) : [];
    cards.push({ id, home: book ? previewRoot(id, locale) : null, chapters: texts.map(readingLocator) });
    if (id === current) {
      quote = texts[0].tree.children.filter(node => node.type === 'paragraph')
        .slice(0, id === 'guide' ? 2 : 1).map(nodeText).join('');
    }
  }
  const active = cards.find(book => book.id === current);
  const alternate = current ? previewRoot(current, other) : shelf(other);
  const shelfLabel = zh ? '三本书' : 'Three books';
  return <div className="entry09">
    <ReaderLandingHeader locale={locale} bookId={current} shelf={!current}
      brandHref={current ? shelf(locale) : undefined} language={{ href: alternate, label: getMessages(locale).switchLabel }} />
    {active && current ? <>
      <BookEntry item={active} locale={locale} quote={quote} />
      <ShelfCards locale={locale} items={cards} current={current} />
      <nav className="entry-more" aria-label={zh ? '关于本书' : 'About this book'}>
        <Link prefetch={false} href={shelf(locale)}>{shelfLabel}</Link>
        <Link prefetch={false} href={active.home + 'about/'}>{zh ? '关于这一版' : 'About this edition'}</Link>
        <Link prefetch={false} href={active.home + 'updates/'}>{zh ? '更新记录' : 'Updates'}</Link>
        <Link prefetch={false} href={active.home + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>
      </nav>
    </> : <section className="entry-shelf">
      <h1>{shelfLabel}</h1>
      <ShelfCards locale={locale} items={cards} />
      <p>{cards.some(book => book.id === 'guide' && book.home) ? '制作指南为中文 beta，标注“写作中”的章节暂不可读。'
        : zh ? '本书架中的阅读进度按书、按语言分别保存。' : 'Your reading place is saved separately for each book and language.'}</p>
    </section>}
  </div>;
}
