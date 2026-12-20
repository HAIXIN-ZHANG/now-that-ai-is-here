import type { ShelfBookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { parseReadingPosition, readingStorageKey } from './model.ts';
import type { ReadingPosition } from './model.ts';

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>;

export function createReadingStore(access: () => StorageAccess | null, key: string = readingStorageKey) {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(listener => listener());
  const pointKey = key + '.point';
  const getSnapshot = (): string | null => {
    try {
      const storage = access();
      if (!storage) return null;
      const raw = storage.getItem(key);
      const section = parseReadingPosition(raw);
      if (!section) return null;
      if (section.point) return raw; // Earlier local previews used an inline point.
      try {
        const extra = storage.getItem(pointKey);
        const precise = parseReadingPosition(extra);
        if (precise?.point && precise.chapterId === section.chapterId &&
            precise.headingId === section.headingId && precise.sourceHash === section.sourceHash) return extra;
      } catch { /* Keep the ordinary section if precise storage is unavailable. */ }
      return raw;
    } catch { return null; }
  };
  const activityKey = key + '.activity';
  const getReadAt = (): number => {
    try {
      const record = access()?.getItem(activityKey);
      if (!record || record.length > 2200) return 0;
      const { readAt, position } = JSON.parse(record);
      return Number.isSafeInteger(readAt) && readAt > 0 && readAt <= Date.now() &&
        JSON.stringify(position) === getSnapshot() ? readAt : 0;
    } catch { return 0; }
  };
  return {
    getSnapshot, getReadAt, notify,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    write(position: ReadingPosition, readAt?: number) {
      const raw = JSON.stringify(position);
      if (!parseReadingPosition(raw)) return false;
      try {
        const storage = access();
        if (!storage) return false;
        // A pending scroll in a background tab may predate another tab's save.
        if (readAt !== undefined && getReadAt() > readAt) return true;
        // Old clients strictly accept four v1 fields. Save the usable
        // section first, even when there is no space for the finer position.
        const { point, ...section } = position;
        const base = JSON.stringify(section);
        if (storage.getItem(key) !== base) storage.setItem(key, base);
        if (storage.getItem(key) !== base) return false;
        const extra = point ? raw : null;
        const prior = storage.getItem(pointKey);
        if (prior !== extra) {
          // If a new point fails (e.g. quota), don't revive the old offset
          // within this same section. The verified section remains usable.
          if (prior !== null) storage.removeItem?.(pointKey);
          try {
            if (extra) storage.setItem(pointKey, extra);
            if (storage.getItem(pointKey) !== extra) { notify(); return false; }
          } catch { notify(); return false; }
        }
        // A deliberate read can move between books without changing a section.
        // Keep this clock independent of the update notice and the four v1 fields.
        if (readAt !== undefined) {
          try { storage.setItem(activityKey, JSON.stringify({ readAt, position })); }
          catch { /* Ranking is optional. Never disable recording for a saved place. */ }
        }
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
    key, getSnapshot: store.getSnapshot, getReadAt: store.getReadAt, write: store.write,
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
    if (area && event.storageArea === area && (event.key === key || event.key === key + '.point' || event.key === key + '.activity' || event.key === null)) listener();
  };
  window.addEventListener('storage', change);
  return () => window.removeEventListener('storage', change);
}
