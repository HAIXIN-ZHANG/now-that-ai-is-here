import type { Locale } from './i18n.ts';
import { site } from './site.ts';

/** The section's name, once for each language. */
export const shelfName: Record<Locale, string> = { zh: '随便写', en: 'Fiction & Essays' };

/** The line below the name, on the shelf and on the front page. */
export const shelfLine = '省下来的时间，有一些拿去写这些了。我随便写写，你随便看看。';

/** The shelf's one page. It is Chinese and shows the books of both languages. */
export const shelfPath = '/zh/shelf/';
/** The kinds of text a shelf book can be, in the footer's order. A kind is listed there once it has a book, and opens the shelf with only that kind. */
export const shelfKinds: { id: string; name: Record<Locale, string> }[] = [
  { id: 'novels', name: { zh: '长篇', en: 'Novels' } },
  { id: 'novellas', name: { zh: '中篇', en: 'Novellas' } },
  { id: 'short-stories', name: { zh: '短篇', en: 'Stories' } },
  { id: 'essays', name: { zh: '随笔', en: 'Essays' } },
  { id: 'magazines', name: { zh: '杂志', en: 'Magazines' } },
];
export const shelfTitle = `${shelfName.zh} | ${site.name.zh}`;
