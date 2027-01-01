import type { Locale } from '../config/i18n.ts';
import { filterShelf, searchShelf, similarBooks, sortShelf, type RowEdition, type ShelfList, type ShelfMatch, type ShelfRow, type ShelfView } from './shelf-list.ts';

// What a shelf page says about a book, and which books it lists. Browser safe, like shelf-list.ts.

export const shelfStatus = { zh: { ongoing: '连载中', finished: '已完结' }, en: { ongoing: 'Ongoing', finished: 'Finished' } } as const;

/** The bookmark that stands out of a book. The visible character alone says too little when it is read aloud. */
export const shelfMarks = { zh: { new: ['新', '书'], hot: ['热', '门'] }, en: { new: ['New', ''], hot: ['Hot', ''] } } as const;
/** One of the two under every book, and what they mean, once at the foot of the shelf. */
export const authorPartText = { zh: { lead: '作者主创', support: '作者辅创' }, en: { lead: 'Led by the author', support: 'Chosen by the author' } } as const;
export const authorPartMeaning = { lead: '点子和方向是作者的，AI 帮着写。', support: '点子多半是 AI 的，作者来挑、来定。' } as const;

/** A book the author wrote to the end, with chapters withdrawn. It is not finished for readers until they are back. */
export const missingText = (chapters: number, locale: Locale) => locale === 'zh' ? `已写完，暂缺 ${chapters} 章`
  : `Written to the end, ${chapters} ${chapters === 1 ? 'chapter' : 'chapters'} missing for now`;

/** A story in one piece says how long it takes. Everything else counts its chapters. */
export function lengthText({ chapters, minutes, finished }: Pick<RowEdition, 'chapters' | 'minutes' | 'finished'>, category: string | null, locale: Locale) {
  const zh = locale === 'zh';
  if (finished && (chapters === 1 || category === 'short-stories')) return zh ? `约 ${minutes} 分钟` : `About ${minutes} min`;
  return zh ? `${chapters} 章` : chapters === 1 ? '1 chapter' : `${chapters} chapters`;
}

/** The mark at the end of a book's line: both languages, or the one language that is not the page's. */
export function languageMark({ editions }: Pick<ShelfRow, 'editions'>, shown: RowEdition, locale: Locale) {
  if (shown.language !== locale) return shown.language === 'en' ? { mark: 'EN', name: '英文版' } : { mark: '中文', name: 'Chinese edition' };
  if (!editions.zh || !editions.en) return null;
  return locale === 'zh' ? { mark: '中英', name: '中文版和英文版' } : { mark: 'EN · 中文', name: 'English and Chinese editions' };
}

const suggested = 4;
/** What a view lists, and what it offers beside a short answer. */
export type ShelfAnswer = { found: ShelfMatch[]; near: ShelfMatch[]; /** False when `near` is only the newest books. */ related: boolean };
const plain = (book: ShelfRow): ShelfMatch => ({ book, reasons: [] });

/** The books that a view lists, and the ones to offer beside a short answer or none. Suggestions never join the results. */
export function shelfAnswer(list: ShelfList, { filter, query, order }: Pick<ShelfView, 'filter' | 'query' | 'order'>): ShelfAnswer {
  const books = filterShelf(list, filter, order);
  const { loosened, matches } = query ? searchShelf({ ...list, books }, query) : { loosened: false, matches: books.map(plain) };
  if (!loosened && matches.length) {
    if (!query || matches.length > 3) return { found: matches, near: [], related: true };
    const listed = new Set(matches.map(({ book }) => book.id));
    const beside = matches.flatMap(({ book }) => similarBooks(book, list, suggested + listed.size).map(row => row.book))
      .filter(({ id }) => !listed.has(id) && listed.add(id));
    return { found: matches, near: beside.slice(0, suggested).map(plain), related: true };
  }
  const near = matches.length ? matches : query ? searchShelf(list, query).matches : [];
  return { found: [], near: near.length ? near.slice(0, suggested) : sortShelf(list.books, list.locale).slice(0, suggested).map(plain), related: near.length > 0 };
}
