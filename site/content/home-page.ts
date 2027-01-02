import { bookCatalog, bookRoot, bookShortName, type CatalogueId } from '../config/books.ts';
import { shelfIsOpen } from '../config/shelf-open.ts';
import { getRevisedBook } from './book.ts';
import { practiceDirections } from './practice-directions.ts';
import { previewEditions } from './preview-books.ts';
import { shelfEditions, shelfList } from './shelf-books.ts';
import { isOngoing, rowEdition, sortShelf, type ShelfRow } from './shelf-list.ts';
import { lengthText } from './shelf-text.ts';

// What only the Chinese home page says: the banners under its headline and the line of the day. Accepted Figma page 1381:2.

/** A banner's two colours, by name: colors.home.banner in panda/tokens.ts. `plain` needs no choice. */
export const looks = ['life', 'work', 'guide', 'first', 'aiCode', 'backEnd', 'aiApp', 'yearZero', 'cat', 'doom', 'sock', 'wood', 'island', 'winter', 'print', 'egg', 'office', 'copy', 'basement', 'porcelain', 'dawn', 'market', 'cement', 'village', 'soy', 'blackboard', 'plain'] as const;
type Look = typeof looks[number];
export type Banner = { id: string; look: Look; href: string; over: string; lines: readonly string[]; action: string };

const bookBanners: readonly { id: CatalogueId; lines: readonly string[] }[] = [
  { id: 'life', lines: ['猫身上多了个', '小疙瘩，我怎么', '今年才摸到？'] },
  { id: 'work', lines: ['页面说“报名', '成功”，老师能', '找到你吗？'] },
  { id: 'guide', lines: ['三张首页摆着，', '哪些事得自己', '拿主意？'] },
];
/** The note of a direction, broken where the drawing breaks it. */
const directionBanners: readonly { model: string; look: Look; lines: readonly string[] }[] = [
  { model: 'compass', look: 'first', lines: ['从零做出', '一个网页'] },
  { model: 'laptop', look: 'aiCode', lines: ['会一点，', '想用好它'] },
  { model: 'database', look: 'backEnd', lines: ['喜欢数据', '和系统'] },
  { model: 'chip', look: 'aiApp', lines: ['想把 AI', '做进产品'] },
];
/** Optional: a new shelf book goes first, with its title and the plain colours, until it has a line here. The lines are in the brush font, or `serif` in the font of the headings. */
const shelfBanners: Record<string, { look: Look; lines: readonly string[]; serif?: true }> = {
  'dungeon-office': { look: 'basement', lines: ['打怪归他们，', '盒饭归我'], serif: true },
  'village-chief': { look: 'village', lines: ['勇者睡一觉，', '村里过一年'], serif: true },
  'year-end-wood': { look: 'wood', lines: ['门板上四个字，', '重金求子'], serif: true },
  'all-came-back': { look: 'blackboard', lines: ['全班都回来了，', '就我没有'], serif: true },
  'soy-sauce': { look: 'soy', lines: ['抢着不要的酱油厂，', '越救越走不掉'], serif: true },
  'year-zero-2027': { look: 'yearZero', lines: ['七岁男孩捡到', '一部手机，它', '来自2027年'] },
  'fake-only': { look: 'porcelain', lines: ['这个真是假的，', '这个我不会'], serif: true },
  'morning-shop': { look: 'dawn', lines: ['还没到早晨，', '再睡一会儿'], serif: true },
  'same-place': { look: 'island', lines: ['两个人一起去，', '写回来两个岛'], serif: true },
  'market-spies': { look: 'market', lines: ['你那秤不准，', '你豆腐掺水'], serif: true },
  'bare-walls': { look: 'cement', lines: ['戴上是皇宫，', '摘了是水泥'], serif: true },
  'famous-detective': { look: 'winter', lines: ['求你别出事，', '你出事算我的'], serif: true },
  'half-fussy': { look: 'egg', lines: ['鸡蛋要圆的，', '不圆就打散'], serif: true },
  'no-such-book': { look: 'print', lines: ['你读过吗？', '读过两遍。'], serif: true },
  'color-plus-50c': { look: 'copy', lines: ['人也能印，', '黑白两块钱'], serif: true },
  'rule-two-later': { look: 'office', lines: ['天凉了，', '让他破产吧'], serif: true },
  'cat-says-so': { look: 'cat', lines: ['在岗六年的', '老职工，说说', '单位近况'] },
  'doomsday-postponed': { look: 'doom', lines: ['星期四下午', '三点那件事，', '改期了'] },
  'the-other-sock': { look: 'sock', lines: ['它坚持说', '自己没有丢'] },
};

/** The characters in site/public/fonts/MaShanZheng-Home.woff2. Digits stay in the serif on purpose. */
export const brushLines = () => ['随便写', ...Object.values(shelfBanners).flatMap(({ lines, serif }) => serif ? [] : lines)];
export const inBrush = (id: string) => id in shelfBanners && !shelfBanners[id]!.serif;

export const readBanners = (): Banner[] => bookBanners.map(({ id, lines }) =>
  ({ id, look: id as Look, href: bookCatalog[id].editions.zh.home, over: bookShortName(id, 'zh'), lines, action: '翻开看看' }));

export const makeBanners = (): Banner[] => directionBanners.flatMap(({ model, look, lines }) => {
  const direction = practiceDirections().find(item => item.model === model);
  return direction ? [{ id: model, look, href: direction.href, over: direction.name, lines, action: direction.count }] : [];
});

/** The shelf's books on the home page: one without a line above is new and goes first, and the others keep that order. */
export function homeShelf(limit = 5): ShelfRow[] {
  if (!shelfIsOpen) return [];
  const order = Object.keys(shelfBanners), place = ({ id }: ShelfRow) => order.indexOf(id);
  const all = sortShelf(shelfList('zh').books, 'zh'), own = all.filter(({ editions }) => editions.zh);
  return (own.length ? own : all).sort((a, b) => place(a) - place(b)).slice(0, limit);
}

const kindOf = ({ category }: ShelfRow) => category && shelfList('zh').categories[category] || null;
const joined = (...parts: (string | null)[]) => parts.filter(Boolean).join('，');

export function shelfBookFacts(row: ShelfRow) {
  const edition = rowEdition(row, 'zh');
  return joined(kindOf(row), isOngoing(edition) ? `写到第 ${edition.chapters} 章` : lengthText(edition, row.category, 'zh'));
}

export const writeBanners = (): Banner[] => homeShelf().map(row => {
  const edition = rowEdition(row, 'zh'), ongoing = isOngoing(edition);
  return {
    id: row.id, ...shelfBanners[row.id] ?? { look: 'plain', lines: [edition.title] }, href: edition.home,
    over: joined(kindOf(row), ongoing ? '在连载' : null), action: ongoing ? `读前 ${edition.chapters} 章` : lengthText(edition, row.category, 'zh'),
  };
});

/** One line a day, word for word from a published text. Only the last mark can differ, where the sentence goes on. A test looks each one up. */
export const dailyLines: readonly { book: string; slug: string; lines: readonly string[] }[] = [
  { book: 'doomsday-postponed', slug: '01', lines: ['是延期，不是取消。', '那么冬天的被子要不要洗，', '这个本人答不了。'] },
  { book: 'life', slug: 'essay-27', lines: ['这案子好破。', '嫌疑人一共就俩，都在家。'] },
  { book: 'cat-says-so', slug: '02', lines: ['凳子没有编制，', '是自己走来的。'] },
  { book: 'guide', slug: 'fishing', lines: ['您看，我连鱼饵都省了。', '坐在这儿，隔着水，', '照样可以办公。'] },
  { book: 'the-other-sock', slug: '01', lines: ['我在脚上干了两年，', '没有一只袜子到过脑门儿。'] },
  { book: 'year-zero-2027', slug: '01', lines: ['那些照片，', '明天才会被送到照相馆。'] },
  { book: 'life', slug: 'essay-49', lines: ['我还是喜欢纸。书一合上，', '心里就松快些。'] },
  { book: 'doomsday-postponed', slug: '06', lines: ['有人问，为什么要看下不下雨。', '葛师傅说，湿的收起来会发霉。'] },
  { book: 'life', slug: 'essay-37', lines: ['同学说，那不就落在', '他张嘴那一下了吗？', '台下还以为他要打喷嚏。'] },
  { book: 'life', slug: 'essay-39', lines: ['回到饭桌上，太太看了一眼，', '说：“真好。人呢？”'] },
];

/** The text a line is from. A line whose text is not published here stops the build. */
export async function dailyLineSources() {
  const work = (await getRevisedBook()).map(({ entry }) => entry), catalogue = previewEditions(), shelf = shelfEditions();
  return dailyLines.map(({ book, slug, lines }) => {
    const edition = [...catalogue, ...shelf].find(({ bookId, locale }) => bookId === book && locale === 'zh');
    const entries = book === 'work' ? work : edition?.entries, entry = entries?.find(item => item.slug === slug);
    if (!entry) throw new Error(`The line of the day names a text that is not published: ${book}/${slug}`);
    const title = book in bookCatalog ? bookCatalog[book as CatalogueId].editions.zh.title : shelf.find(({ bookId }) => bookId === book)!.title;
    return { book: title, chapter: entry.title, lines, href: book === 'work' ? `/zh/read/${slug}/` : `${bookRoot(book as CatalogueId, 'zh')}read/${slug}/` };
  });
}

/** What this page alone sets in the heading font, for the build of that font. The shelf's titles have their own file. */
export const homeTitles = () => ['刚写好的', '月日', ...bookBanners.flatMap(({ lines }) => lines), ...Object.values(shelfBanners).flatMap(({ lines, serif }) => serif ? lines : []), ...dailyLines.flatMap(({ lines }) => lines)];
