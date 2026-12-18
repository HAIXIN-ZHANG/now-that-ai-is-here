import { publishedLog } from './published-log.ts';
import type { BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { previewEditions, previewRoot, workKnownIssues, readPreviewFile } from './preview-books.ts';

// Both the sitemap and the release record use the same set of admitted URLs.
// Project fields explicitly. A manuscript path must never enter the public JSON.
type RecordPage = {
  bookId: BookId | 'series';
  locale: Locale;
  kind: 'directory' | 'chapter' | 'companion' | 'home' | 'shelf';
  route: string;
  title: string;
  sha256?: string;
};

export function previewRoutes(): RecordPage[] {
  const editions = previewEditions();
  const pages: RecordPage[] = [];
  for (const { bookId, locale, entries, about } of editions) {
    const root = previewRoot(bookId, locale);
    pages.push({ bookId, locale, kind: 'home', route: root, title: (locale === 'zh' ? '首页' : 'Home') });
    pages.push({ bookId, locale, kind: 'directory', route: root + 'read/', title: locale === 'en' ? 'Contents' : '目录' });
    for (const entry of entries) {
      if (!entry.source || !entry.sha256) continue;
      pages.push({ bookId, locale, kind: 'chapter', route: root + 'read/' + entry.slug + '/',
        title: entry.title, sha256: entry.sha256 });
    }
    for (const entry of about) {
      if (!entry.source || !entry.sha256) throw new Error('Missing edition note');
      const { title, sha256 } = readPreviewFile(entry.source, entry.sha256);
      pages.push({ bookId, locale, kind: 'companion', route: root + entry.slug + '/', title, sha256 });
    }
  }
  for (const locale of ['zh', 'en'] as const) {
    pages.push({ bookId: 'series', locale, kind: 'shelf', route: locale === 'zh' ? '/zh/books/' : '/books/',
      title: locale === 'zh' ? '三本书' : 'Three books' });
    const { title, sha256 } = workKnownIssues(locale);
    pages.push({ bookId: 'work', locale, kind: 'companion', route: previewRoot('work', locale) + 'known-issues/', title, sha256 });
  }
  for (const { bookId, locale } of [...editions, { bookId: 'work', locale: 'zh' } as const, { bookId: 'work', locale: 'en' } as const]) {
    const { route, title, sha256 } = publishedLog({ bookId, locale });
    pages.push({ bookId, locale, kind: 'companion', route, title, sha256 });
  }
  return pages;
}
