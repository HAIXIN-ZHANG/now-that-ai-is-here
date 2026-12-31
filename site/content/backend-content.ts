import { readFileSync } from 'node:fs';
import type { Locale } from '../config/i18n.ts';

// With CONTENT_API set, the courses and the text of every chapter come from the backend and not from book/.
// `npm run codegen` asks it once and leaves the answer in this file, so all pages of one build are from one moment.
// Pictures, their places, links, addresses and notes beside a book are still the site's own.
export const snapshotFile = '.artifacts/content/snapshot.json';

type Item = { collection: string; id: string; locale: Locale; title: string; visibility: 'public' | 'locked'; written: boolean };
export type SnapshotTopic = Item & {
  details: Record<string, unknown>;
  body: { text: string | null; prompt?: string | null; prompt_version?: string | null; steps?: string[]; goals?: { id: string; text: string }[] } | null;
  sha256: string | null;
};
export type SnapshotWork = {
  id: string; locale: Locale; kind: 'course' | 'path' | 'book'; title: string; overview: string | null;
  details: Record<string, unknown>; courses: { id: string; stage: string | null }[];
  sections: { title: string | null; details: Record<string, unknown>; items: Item[] }[];
};
export type Snapshot = { release: { id: number; source_commit: string } | null; works: SnapshotWork[]; items: SnapshotTopic[] };

const key = (collection: string, locale: Locale, id: string) => [collection, locale, id].join('/');

export function openSnapshot({ works, items }: Snapshot) {
  // There is no page for a locked text yet, so for now the site leaves it out like a hidden one.
  const open = new Map(items.filter(item => item.visibility === 'public').map(item => [key(item.collection, item.locale, item.id), item]));
  return {
    works: (locale: Locale) => works.filter(work => work.locale === locale),
    item: (collection: string, locale: Locale, id: string) => open.get(key(collection, locale, id)),
    /** The practice topics that have a text. */
    topics: (locale: Locale) => [...open.values()].filter(item => item.collection === 'practice' && item.locale === locale && item.body).map(({ id }) => id),
    /**
     * Refuses a book whose chapters are not the ones the site lists, in the same order. Pictures, links and numbers
     * depend on that list, so the site cannot leave out a chapter by itself.
     */
    checkBook(book: string, locale: Locale, ids: readonly string[]) {
      const work = works.find(item => item.kind === 'book' && item.id === book && item.locale === locale);
      const given = work?.sections.flatMap(section => section.items.map(({ id }) => id)).filter(id => open.get(key(book, locale, id))?.body) ?? [];
      if (given.join() === ids.join()) return;
      const names = (list: string[]) => list.join(', ') || 'none';
      throw new Error(`The backend and the site list different chapters of "${book}" (${locale}).\n` +
        `  Only on the site: ${names(ids.filter(id => !given.includes(id)))}\n  Only in the backend: ${names(given.filter(id => !ids.includes(id)))}\n` +
        'Hidden, locked or not in the live release: change it there, or take it out of the site’s list as well. The same names in both mean another order.');
    },
    /** A chapter's Markdown, and the SHA-256 of its source file. */
    chapter(book: string, locale: Locale, id: string) {
      const { body, sha256 } = open.get(key(book, locale, id)) ?? {};
      if (!body?.text || !sha256) throw new Error(`The backend has no open text for ${key(book, locale, id)}`);
      return { text: body.text, sha256 };
    },
  };
}
export type BackendContent = ReturnType<typeof openSnapshot>;

let read: BackendContent | undefined;
/** Null when the site reads its own files, which it does unless CONTENT_API is set. */
export function backendContent(): BackendContent | null {
  if (!process.env.CONTENT_API) return null;
  return read ??= openSnapshot(JSON.parse(readFileSync(snapshotFile, 'utf8')));
}
