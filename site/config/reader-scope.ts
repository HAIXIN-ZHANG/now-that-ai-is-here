import { readingRoot, type BookId, type ShelfBookId } from './books.ts';
import type { Locale } from './i18n.ts';
import { site } from './site.ts';

export type ReaderScope = { bookId: BookId; locale: Locale };

// Routes are available only to admitted books. A shelf card alone grants no route.
export function chapterRoot({ bookId, locale }: ReaderScope) {
  return readingRoot(bookId, locale);
}

export function ownsChapter(scope: ReaderScope, path: string) {
  const root = chapterRoot(scope);
  return path.startsWith(root) && /^[a-z0-9-]+\/$/.test(path.slice(root.length));
}

// Volume I predates scoped keys. Keep its progress separate by language and
// its mixed bookmark array in place, including the original deployment suffix.
export function bookmarkStorageKey(bookId: ShelfBookId, locale: Locale, prefix: string) {
  return 'vctw.reader-bookmarks.v1' + (bookId === 'work' ? '' : '.' + bookId + '.' + locale) + prefix;
}

// A new key, even an empty bookmark array, supersedes the previous Pages path.
// Root and custom deployments must never inherit the Pages reader's data.
export function previousPagesPrefix(prefix: string) {
  return prefix === site.publicBasePath ? '/vibe-coding-then-what' : null;
}

export function chapterVisitKeys({ bookId, locale }: ReaderScope, chapterId: string, prefix: string) {
  const keyFor = (path: string) => ['vctw.chapter-visit.v1', path, bookId, locale, chapterId].join(':');
  const previous = previousPagesPrefix(prefix);
  return { key: keyFor(prefix), legacyKey: previous && keyFor(previous) };
}
