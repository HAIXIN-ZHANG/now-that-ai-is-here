// npm run heading-font [source.otf]   build both files of the heading font again from every public title
// npm run heading-font -- --check     only list the shelf titles that the present font cannot set
// The source stays outside the repository. A new shelf book needs no run of this: `shelf publish` does its part.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bookCatalog, booksIn } from '../site/config/books.ts';
import { getMessages } from '../site/config/i18n.ts';
import { homeUpdates } from '../site/content/all-updates.ts';
import { homeTitles } from '../site/content/home-page.ts';
import { fontCharacters, headingFontFile, headingFontLimit, shelfFontFile } from '../site/content/heading-font.ts';
import { practiceDirections, practiceHeadings } from '../site/content/practice-directions.ts';
import { practiceLists } from '../site/content/practice.ts';
import { publishedLog } from '../site/content/published-log.ts';
import { readShelf, shelfDirectory, shelfHeadings } from '../site/content/shelf-books.ts';
import { shelfKinds } from '../site/config/shelf-section.ts';
import { shelfMarks } from '../site/content/shelf-text.ts';
import { sourceSha256 } from './font-subset.ts';
import { headingPages } from './heading-characters.ts';
import { writeTitleFont } from './shelf-change.ts';
import { drawFont, sourceFont, titleFont, titlesWithoutFont, withoutFont } from './shelf-font.ts';
import { lockShelf, putShelfBack, unlockShelf, work } from './shelf-state.ts';

// Always there, so that an English title or a new sentence of our own rarely waits for a new font.
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const ownWords = [latin, '，。、：；？！·—…“”‘’《》「」（）', '既然 AI 已经来了，慢慢读，动手做。', '随便写', '最近更新', '全部更新', '目录', ...shelfKinds.map(({ name }) => name.zh), '全部', shelfMarks.zh.new[0], shelfMarks.zh.hot[0], '类似的书', '年月日', '›', '阅读路线：前端、后端、产品', getMessages('zh').missing];

/** What the site itself sets in this font. It must fit, or the build of the font stops. */
async function siteTitles() {
  const openings = [...(await headingPages()).values()].flatMap(({ title, number, chapter }) => [title, number ?? '', chapter?.label ?? '']);
  const books = Object.values(bookCatalog).flatMap(({ editions }) => Object.values(editions).map(({ title }) => title));
  const updates = booksIn('zh').flatMap(({ id }) => publishedLog({ bookId: id, locale: 'zh' }).days[0]?.updates[0].title ?? []);
  // A shelf title is in the shelf's own file.
  const news = homeUpdates('zh').flatMap(({ section, name }) => section === 'shelf' ? [] : name);
  // Any checklist can be the next update, so a release rarely waits for a new font.
  const checklists = practiceLists.map(({ name }) => name);
  return [...ownWords, ...openings, ...books, ...practiceDirections().map(({ name }) => name), ...practiceHeadings, ...updates, ...news, ...checklists, ...homeTitles()];
}

const missing = (titles: readonly string[], font: ReadonlySet<string>) => titles.filter(title => [...title].some(character => !font.has(character)));

async function main(argument?: string) {
  const present = fontCharacters(readFileSync(headingFontFile));
  if (argument !== '--check') {
    const source = argument ?? sourceFont().file;
    if (!existsSync(source)) throw new Error(`Name the source font: npm run heading-font SourceHanSerifCN-Bold.otf (SHA-256 ${sourceSha256}). Looked for ${source}`);
    const site = await siteTitles();
    // A character that is there today stays, so nothing on the site changes when a title comes back.
    const bytes = drawFont(readFileSync(source), [...present, ...site.join('')]), font = fontCharacters(bytes);
    const lost = missing([[...present].join(''), ...site], font);
    if (lost.length) throw new Error('The source font cannot set: ' + lost.join(' / '));
    writeFileSync(headingFontFile, bytes);
    console.log(`${headingFontFile}: ${font.size} characters (${font.size - present.size} new), ${bytes.length} of ${headingFontLimit} bytes`);
    const lock = lockShelf(work);
    try { putShelfBack(shelfDirectory, work); writeTitleFont(shelfDirectory, titleFont(source)!); } finally { unlockShelf(work, lock); }
    if (existsSync(shelfFontFile)) console.log(`${shelfFontFile}: ${readFileSync(shelfFontFile).length} bytes`);
  }
  const waiting = titlesWithoutFont(shelfHeadings(readShelf(shelfDirectory)), shelfDirectory);
  console.log(withoutFont(waiting)[0] ?? 'Every shelf title is in the heading font.');
}

if (import.meta.main) {
  process.chdir(fileURLToPath(new URL('../', import.meta.url)));
  await main(process.argv[2]);
}
