import { publishedLog } from './published-log.ts';
import { bookCatalog, bookRoot, type BookId } from '../config/books.ts';
import { localePath, type Locale } from '../config/i18n.ts';
import { homeText, updatesPageText } from '../config/page-metadata.ts';
import { shelfPath, shelfTitle } from '../config/shelf-section.ts';
import { updatesPath } from '../config/updates-address.ts';
import { previewEditions, previewRoot, workKnownIssues, readPreviewFile } from './preview-books.ts';
import { noticeTitle } from './shelf-notice-text.ts';
import { shelfEditions, shelfNotices } from './shelf-books.ts';

// Both the sitemap and the release record use the same set of admitted URLs.
// Project fields explicitly. A manuscript path must never enter the public JSON.
type RecordPage = {
  bookId: BookId | 'series';
  locale: Locale;
  kind: 'directory' | 'chapter' | 'companion' | 'home' | 'shelf' | 'bookshelf' | 'updates' | 'notice';
  route: string;
  /** The complete title a browser tab shows. */
  title: string;
  sha256?: string;
  /** Set on an old address that still opens. It shows this page and stays out of the sitemap. */
  canonical?: string;
};

/** Pages that a search engine may list. An old address and a notice about a moved or withdrawn text are not among them. */
export const listedRoutes = () => previewRoutes().filter(({ kind, canonical }) => kind !== 'notice' && !canonical);

export function previewRoutes(): RecordPage[] {
  const editions = shelfEditions();
  // The page 随便写 is there exactly while it has a published book.
  const shelf: RecordPage[] = editions.length ? [{ bookId: 'series', locale: 'zh', kind: 'bookshelf', route: shelfPath, title: shelfTitle }] : [];
  return [...cataloguePages(), ...shelf, ...editions.flatMap(({ bookId, locale, title: book, entries }): RecordPage[] => {
    const home = bookRoot(bookId, locale);
    return [
      { bookId, locale, kind: 'home', route: home, title: book },
      { bookId, locale, kind: 'directory', route: home + 'read/', title: (locale === 'en' ? 'Contents' : '目录') + ' | ' + book },
      ...entries.map(({ slug, title, sha256 }): RecordPage =>
        ({ bookId, locale, kind: 'chapter', route: home + 'read/' + slug + '/', title: title + ' | ' + book, sha256: sha256! })),
    ];
  }), ...shelfNotices().map(notice => ({ bookId: notice.bookId, locale: notice.locale, kind: 'notice' as const,
    route: notice.route, title: noticeTitle(notice) }))];
}

function cataloguePages() {
  const editions = previewEditions();
  const pages: RecordPage[] = [];
  for (const { bookId, locale, entries, about } of editions) {
    const root = previewRoot(bookId, locale);
    const book = bookCatalog[bookId].editions[locale].title;
    const titled = (title: string) => title + ' | ' + book;
    pages.push({ bookId, locale, kind: 'home', route: root, title: book });
    pages.push({ bookId, locale, kind: 'directory', route: root + 'read/', title: titled(locale === 'en' ? 'Contents' : '目录') });
    for (const entry of entries) {
      if (!entry.source || !entry.sha256) continue;
      pages.push({ bookId, locale, kind: 'chapter', route: root + 'read/' + entry.slug + '/',
        title: titled(entry.title), sha256: entry.sha256 });
    }
    for (const entry of about) {
      if (!entry.source || !entry.sha256) throw new Error('Missing edition note');
      const { title, sha256 } = readPreviewFile(entry.source, entry.sha256);
      pages.push({ bookId, locale, kind: 'companion', route: root + entry.slug + '/', title: titled(title), sha256 });
    }
  }
  for (const locale of ['zh', 'en'] as const) {
    const { home, title: work } = bookCatalog.work.editions[locale];
    pages.push({ bookId: 'series', locale, kind: 'shelf', route: localePath(locale), title: homeText[locale].title },
      { bookId: 'series', locale, kind: 'shelf', route: localePath(locale, 'books/'), title: homeText[locale].title, canonical: localePath(locale) },
      { bookId: 'series', locale, kind: 'updates', route: updatesPath(locale), title: updatesPageText[locale].title },
      { bookId: 'work', locale, kind: 'home', route: home, title: work });
    const { title, sha256 } = workKnownIssues(locale);
    pages.push({ bookId: 'work', locale, kind: 'companion', route: previewRoot('work', locale) + 'known-issues/', title: title + ' | ' + work, sha256 });
  }
  for (const { bookId, locale } of [...editions, { bookId: 'work', locale: 'zh' } as const, { bookId: 'work', locale: 'en' } as const]) {
    const { route, title, sha256 } = publishedLog({ bookId, locale });
    pages.push({ bookId, locale, kind: 'companion', route, title: title + ' | ' + bookCatalog[bookId].editions[locale].title, sha256 });
  }
  return pages;
}
