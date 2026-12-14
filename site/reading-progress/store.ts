import type { ShelfBookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { parseReadingPosition, readingStorageKey } from './model.ts';
import type { ReadingPosition } from './model.ts';

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;

export function createReadingStore(access: () => StorageAccess | null, key: string = readingStorageKey) {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(listener => listener());
  const getSnapshot = (): string | null => {
    try {
      const raw = access()?.getItem(key) ?? null;
      return parseReadingPosition(raw) ? raw : null;
    } catch { return null; }
  };
  return {
    getSnapshot, notify,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    write(position: ReadingPosition) {
      const raw = JSON.stringify(position);
      if (!parseReadingPosition(raw)) return false;
      try {
        const storage = access();
        if (!storage) return false;
        if (storage.getItem(key) !== raw) storage.setItem(key, raw);
        if (storage.getItem(key) !== raw) return false;
        notify(); return true;
      } catch { return false; }
    },
  };
}

function browserStorage(): Storage | null {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
}
export const englishReadingKey = 'vctw.reading.v1.en.last';
export const getServerReadingSnapshot = () => null;

export function readingKey(bookId: ShelfBookId, locale: Locale) {
  if (bookId === 'work') return locale === 'en' ? englishReadingKey : readingStorageKey;
  return 'vctw.reading.v1.' + bookId + '.' + locale + '.last';
}

function browserReadingStore(key: string) {
  const store = createReadingStore(browserStorage, key);
  return {
    key, getSnapshot: store.getSnapshot, write: store.write,
    subscribe(listener: () => void) {
      const local = store.subscribe(listener);
      const external = subscribeExternalReadingChange(listener, key);
      return () => { local(); external(); };
    },
  };
}

// Subscribers in the same tab must see writes from both the dock and page.
const stores = new Map<string, ReturnType<typeof browserReadingStore>>();
export function readingStore(bookId: ShelfBookId, locale: Locale) {
  const key = readingKey(bookId, locale);
  let store = stores.get(key);
  if (!store) {
    store = browserReadingStore(key);
    stores.set(key, store);
  }
  return store;
}

export function subscribeExternalReadingChange(listener: () => void, key: string = readingStorageKey) {
  const change = (event: StorageEvent) => {
    const area = browserStorage();
    if (area && event.storageArea === area && (event.key === key || event.key === null)) listener();
  };
  window.addEventListener('storage', change);
  return () => window.removeEventListener('storage', change);
}
