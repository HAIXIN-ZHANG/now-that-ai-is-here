import { completeEnglishEdition } from '../content/english-edition.ts';

export const bookCatalog = {
  work: {
    id: 'work',
    state: 'readable',
    editions: {
      en: {
        title: 'AI Wrote It. It Runs. Then What?',
        description: "Stories from the system behind the code you didn't write",
        home: '/books/ai-wrote-it/', entry: '/read/',
        readerCover: '/covers/volume-one-en.webp',
        availability: (count: number) => completeEnglishEdition
          ? `${count} pieces in each language.`
          : `${count} entries in the full Chinese edition. Selected chapters are available in English.`,
      },
      zh: {
        title: 'AI 写完了，能跑，然后呢？',
        description: 'AI 写的代码背后，那套系统的故事',
        home: '/zh/books/ai-wrote-it/', entry: '/zh/read/',
        readerCover: '/covers/volume-one-zh.webp',
        availability: (count: number) => `中文完整版 · 共 ${count} 篇可阅读。`,
      },
    },
  },
  life: {
    id: 'life',
    state: 'readable',
    editions: {
      en: {
        title: 'Where Does the Saved Time Go?',
        description: 'When everyday tasks get faster, what do we want to do with the time we save?',
        home: '/books/everyday-life/', entry: '/books/everyday-life/read/',
        readerCover: '/covers/volume-two-en.webp',
        status: 'Preface, 52 essays and afterword',
      },
      zh: {
        title: '省下来的时间，去哪儿了？',
        description: '当事情做得越来越快，我们想怎样度过省下来的时间？',
        home: '/zh/books/everyday-life/', entry: '/zh/books/everyday-life/read/',
        readerCover: '/covers/volume-two-zh.webp',
        status: '序、52 篇与尾声',
      },
    },
  },
  guide: {
    id: 'guide',
    state: 'zh-beta',
    editions: {
      en: {
        title: 'Leave It to the Agents. I’m Going Fishing.',
        status: 'In progress · No English edition',
        readerCover: '/covers/production-guide-en.webp',
      },
      zh: {
        title: '活交给 AI，我去钓会儿鱼',
        home: '/zh/books/production-guide/', entry: '/zh/books/production-guide/read/',
        status: '中文 beta · 序、19 章与尾声',
        readerCover: '/covers/production-guide-zh.webp',
      },
    },
  },
} as const;

export type ShelfBookId = keyof typeof bookCatalog;

export type BookId = ShelfBookId;

// The short line under a title on every shelf.
export function bookScope(id: BookId, locale: 'zh' | 'en') {
  return (locale === 'zh'
    ? { work: '第一册 · 全本 49 章', life: '第二册 · 试读版 52 篇', guide: '制作指南 · 序、19 章与尾声' }
    : { work: 'Volume I · 49 chapters', life: 'Volume II · 52 essays · Beta', guide: 'Guide · No English edition yet' })[id];
}

/** The short name beside a date, a place or an outline. */
export function bookShortName(id: BookId, locale: 'zh' | 'en') {
  return (locale === 'zh' ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Guide' })[id];
}

export function readingRoot(bookId: BookId, locale: 'zh' | 'en') {
  if (bookId === 'guide') {
    if (locale !== 'zh') throw new Error('The guide has no English edition');
    return bookCatalog.guide.editions.zh.entry;
  }
  return bookCatalog[bookId].editions[locale].entry;
}

export function isRoutedBook(bookId: string): bookId is BookId {
  return bookId !== bookCatalog.guide.id && Object.hasOwn(bookCatalog, bookId);
}
