import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { bookScope, hasEdition, openEdition, type CatalogueId } from '../config/books.ts';
import { localePath, type Locale } from '../config/i18n.ts';
import { homeText, readingMetadata } from '../config/page-metadata.ts';
import { nodeText } from '../content/markdown.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { openingText } from '../content/page-descriptions.ts';
import { bookData } from '../content/structured-data.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { BookShelf } from './book-shelf.tsx';
import { BookEntry } from './reading/shelf-cards.tsx';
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
      language={hasEdition(current, zh ? 'en' : 'zh') ? previewRoot(current, zh ? 'en' : 'zh') : undefined} />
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
