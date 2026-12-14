import { bookmarkStorageKey, type ReaderScope } from '../../config/reader-scope.ts';
import type { Bookmark } from './passage-model.ts';
import { bookmarkKey, distinctBookmarks, isReaderBookmark } from './passage-model.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH || '';

function storageKey(scope: ReaderScope) {
  return bookmarkStorageKey(scope.bookId, scope.locale, prefix);
}

function changed({ bookId, locale }: ReaderScope) {
  return 'vctw:bookmarks:' + bookId + ':' + locale;
}

// Keep the original array for edits. Volume I has both languages in one key,
// and an older client must not discard entries it cannot interpret.
function storedBookmarks(scope: ReaderScope): unknown[] | null {
  const raw = window.localStorage.getItem(storageKey(scope));
  if (raw === null) return [];
  const items: unknown = JSON.parse(raw);
  return Array.isArray(items) ? items : null;
}

function visible(items: unknown[], scope: ReaderScope) {
  const origin = window.location.origin;
  return distinctBookmarks(items.filter(item => isReaderBookmark(item, origin, prefix, scope)), origin);
}

export function loadBookmarks(scope: ReaderScope): Bookmark[] | null {
  try {
    const items = storedBookmarks(scope);
    return items && visible(items, scope);
  } catch { return null; }
}

export function sameBookmark(left: Pick<Bookmark, 'href'>, right: Pick<Bookmark, 'href'>) {
  return bookmarkKey(left, window.location.origin) === bookmarkKey(right, window.location.origin);
}

export function changeBookmark(scope: ReaderScope, mark: Bookmark, add: boolean): Bookmark[] | null {
  try {
    const origin = window.location.origin;
    if (!isReaderBookmark(mark, origin, prefix, scope)) return null;
    const current = storedBookmarks(scope);
    if (!current) return null;
    const items = current.filter(item => !isReaderBookmark(item, origin, prefix, scope) || !sameBookmark(item, mark));
    if (add) items.unshift(mark);
    const key = storageKey(scope);
    const raw = JSON.stringify(items);
    window.localStorage.setItem(key, raw);
    if (window.localStorage.getItem(key) !== raw) return null;
    window.dispatchEvent(new Event(changed(scope)));
    return visible(items, scope);
  } catch { return null; }
}

export function subscribeBookmarks(scope: ReaderScope, update: () => void) {
  function external(event: StorageEvent) {
    if (event.key === null || event.key === storageKey(scope)) update();
  }
  window.addEventListener(changed(scope), update);
  window.addEventListener('storage', external);
  return () => {
    window.removeEventListener(changed(scope), update);
    window.removeEventListener('storage', external);
  };
}
