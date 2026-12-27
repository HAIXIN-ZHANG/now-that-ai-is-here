import { completeEnglishEdition } from '../content/english-edition.ts';
import type { Locale } from './i18n.ts';
import { published } from './published.ts';
import { ccBySa, penName, type Rights } from './rights.ts';

const rights = { licence: ccBySa, author: penName, year: 2026 } as const;

// Volumes I and II keep their own shape here. Other works come from works.ts, already published.
export const bookCatalog = {
  work: {
    id: 'work',
    section: 'books',
    path: 'books/volume-one/',
    rights,
    editions: {
      en: {
        title: 'AI Wrote It. It Runs. Then What?',
        shortName: 'Volume I', scope: 'Volume I · 49 chapters',
        description: "Stories from the system behind the code you didn't write",
        home: '/books/ai-wrote-it/', entry: '/read/',
        readerCover: '/covers/volume-one-en.webp',
        availability: (count: number) => completeEnglishEdition
          ? `${count} pieces in each language.`
          : `${count} entries in the full Chinese edition. Selected chapters are available in English.`,
      },
      zh: {
        title: 'AI 写完了，能跑，然后呢？',
        shortName: '第一册', scope: '第一册 · 全本 49 章',
        description: 'AI 写的代码背后，那套系统的故事',
        home: '/zh/books/ai-wrote-it/', entry: '/zh/read/',
        readerCover: '/covers/volume-one-zh.webp',
        availability: (count: number) => `中文完整版 · 共 ${count} 篇可阅读。`,
      },
    },
  },
  life: {
    id: 'life',
    section: 'books',
    path: 'books/everyday-life/',
    rights,
    editions: {
      en: {
        title: 'Where Does the Saved Time Go?',
        shortName: 'Volume II', scope: 'Volume II · 52 essays · Beta',
        description: 'When everyday tasks get faster, what do we want to do with the time we save?',
        home: '/books/everyday-life/', entry: '/books/everyday-life/read/',
        readerCover: '/covers/volume-two-en.webp',
        status: 'Preface, 52 essays and afterword · Beta', stage: 'Beta', pieces: 54,
      },
      zh: {
        title: '省下来的时间，去哪儿了？',
        shortName: '第二册', scope: '第二册 · 试读版 52 篇',
        description: '当事情做得越来越快，我们想怎样度过省下来的时间？',
        home: '/zh/books/everyday-life/', entry: '/zh/books/everyday-life/read/',
        readerCover: '/covers/volume-two-zh.webp',
        status: '序、52 篇与尾声 · 试读版', stage: '试读版', pieces: 54,
      },
    },
  },
  ...published.works,
} as const satisfies Record<string, { id: string; section: string; path: string; rights: Rights; editions: object }>;

/** The books described above. Browser code can look up their titles, covers and rights. */
export type CatalogueId = keyof typeof bookCatalog;

declare const shelf: unique symbol;
/**
 * A book in book/shelf/. The browser knows its ID and nothing more: a list of every book here would
 * be downloaded with every page. A page that shows one passes its facts down.
 */
export type ShelfId = string & { readonly [shelf]: true };
export type BookId = CatalogueId | ShelfId;

/** What the browser parts of a shelf book's page show about it. */
export type ShelfFacts = { title: string; cover: string | null; author: string; licence: Rights['licence'] };

export function inCatalogue(id: BookId): id is CatalogueId {
  return Object.hasOwn(bookCatalog, id);
}

/** The edition that opens in this language. A book without one can still be named in a list. */
export function openEdition(id: CatalogueId, locale: Locale) {
  const edition = bookCatalog[id].editions[locale];
  if (!('home' in edition)) throw new Error(`No ${locale} home for ${id}`);
  return edition;
}

export function hasEdition(id: CatalogueId, locale: Locale) {
  return 'home' in bookCatalog[id].editions[locale];
}

/** The books a reader can open in this language, in shelf order. */
export function booksIn(locale: Locale) {
  return Object.values(bookCatalog).flatMap(({ id, section }) => {
    if (section !== 'books' || !hasEdition(id, locale)) return [];
    const { title, home } = openEdition(id, locale);
    return [{ id, title, home }];
  });
}

/** Where a book's own pages start: its notes, its update log and usually its entrance. */
export function bookRoot(id: BookId, locale: Locale) {
  return (locale === 'en' ? '/' : '/zh/') + (inCatalogue(id) ? bookCatalog[id].path : 'books/' + id + '/');
}

// The short line under a title on every shelf.
export function bookScope(id: CatalogueId, locale: Locale) {
  return bookCatalog[id].editions[locale].scope;
}

/** The short name beside a date, a place or an outline. */
export function bookShortName(id: CatalogueId, locale: Locale) {
  return bookCatalog[id].editions[locale].shortName;
}

export function readingRoot(bookId: BookId, locale: Locale) {
  return inCatalogue(bookId) ? openEdition(bookId, locale).entry : bookRoot(bookId, locale) + 'read/';
}

/** The chapter manifest holds the books whose chapters are listed there, not in the text index. */
export function isRoutedBook(bookId: string): bookId is CatalogueId {
  return Object.hasOwn(bookCatalog, bookId) && !Object.hasOwn(published.works, bookId);
}
