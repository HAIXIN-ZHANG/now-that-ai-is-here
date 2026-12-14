import { completeEnglishEdition } from '../content/english-edition.ts';

export const bookCatalog = {
  work: {
    id: 'work',
    state: 'readable',
    editions: {
      en: {
        title: 'AI Wrote It. It Runs. Then What?',
        description: "Stories from the system behind the code you didn't write",
        home: '/', entry: '/read/',
        readerCover: '/covers/volume-one-en.webp',
        availability: (count: number) => completeEnglishEdition
          ? `${count} pieces in each language.`
          : `${count} entries in the full Chinese edition. Selected chapters are available in English.`,
      },
      zh: {
        title: 'AI 写完了，能跑，然后呢？',
        description: 'AI 写的代码背后，那套系统的故事',
        home: '/zh/', entry: '/zh/read/',
        readerCover: '/covers/volume-one-zh.webp',
        availability: (count: number) => `中文完整版 · 共 ${count} 篇可阅读。`,
      },
    },
  },
  life: {
    id: 'life',
    state: 'introduction-only',
    editions: {
      en: {
        title: 'Where Does the Saved Time Go?',
        description: 'When everyday tasks get faster, what do we want to do with the time we save?',
        home: '/books/everyday-life/', entry: '/books/everyday-life/',
        readerCover: '/covers/volume-two-en.webp',
        status: 'Introduction only',
      },
      zh: {
        title: '省下来的时间，去哪儿了？',
        description: '当事情做得越来越快，我们想怎样度过省下来的时间？',
        home: '/zh/books/everyday-life/', entry: '/zh/books/everyday-life/',
        readerCover: '/covers/volume-two-zh.webp',
        status: '仅开放本书介绍',
      },
    },
  },
  guide: {
    id: 'guide',
    state: 'not-yet-readable',
    editions: {
      en: {
        title: 'Leave It to the Agents. I’m Going Fishing.',
        status: 'In preparation',
        readerCover: '/covers/production-guide-en.webp',
      },
      zh: {
        title: '活交给 AI，我去钓会儿鱼',
        status: '筹备中',
        readerCover: '/covers/production-guide-zh.webp',
      },
    },
  },
} as const;

export type ShelfBookId = keyof typeof bookCatalog;

// Manuscript identities require an existing book route.
export type BookId = Exclude<ShelfBookId, typeof bookCatalog.guide.id>;

export function isRoutedBook(bookId: string): bookId is BookId {
  return bookId !== bookCatalog.guide.id && Object.hasOwn(bookCatalog, bookId);
}
