import { bookmarkStorageKey, previousPagesPrefix, type ReaderScope } from '../../config/reader-scope.ts';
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
  if (raw !== null) {
    const items: unknown = JSON.parse(raw);
    return Array.isArray(items) ? items : null;
  }

  const previous = previousPagesPrefix(prefix);
  if (!previous) return [];
  const legacy = window.localStorage.getItem(bookmarkStorageKey(scope.bookId, scope.locale, previous));
  if (legacy === null) return [];
  let items: unknown;
  try { items = JSON.parse(legacy); } catch { return []; }
  if (!Array.isArray(items)) return [];

  // Read both languages before the first edit of Volume I's shared key.
  // Leave all original records in the old key, including unsupported formats.
  const origin = window.location.origin;
  const edition = scope.bookId === 'work' ? undefined : scope;
  const migrated: Bookmark[] = [];
  for (const item of items) {
    if (!isReaderBookmark(item, origin, previous, edition)) continue;
    const path = new URL(item.href, origin).pathname;
    const absolute = item.href.startsWith(origin + '/');
    const href = absolute ? item.href.slice(origin.length) : item.href;
    if (href.split(/[?#]/, 1)[0] !== path) continue;
    migrated.push({ ...item, href: (absolute ? origin : '') + prefix + href.slice(previous.length) });
  }
  return migrated;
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
