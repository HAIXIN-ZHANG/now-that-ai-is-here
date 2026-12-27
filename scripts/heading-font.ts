// npm run heading-font [source.otf]   build the heading font again from every public title
// npm run heading-font -- --check     only list the shelf titles that the present font cannot set
// The source stays outside the repository. A new book needs no run of this: until then its title is set
// whole in the reading font.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bookCatalog, booksIn } from '../site/config/books.ts';
import { fontCharacters, headingFontFile, headingFontLimit } from '../site/content/heading-font.ts';
import { practiceDirections } from '../site/content/practice-directions.ts';
import { publishedLog } from '../site/content/published-log.ts';
import { readShelf, shelfDirectory } from '../site/content/shelf-books.ts';
import { sourceSha256, subsetFont } from './font-subset.ts';
import { headingPages } from './heading-characters.ts';

// Always there, so that an English title or a new sentence of our own rarely waits for a new font.
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const ownWords = [latin, '，。、：；？！·—…“”‘’《》「」（）', '既然 AI 已经来了，慢慢读，动手做。', '随便写', '最近更新', '目录', '类似的书', '月日'];

/** What the site itself sets in this font. It must fit, or the build of the font stops. */
async function siteTitles() {
  const openings = [...(await headingPages()).values()].flatMap(({ title, number, chapter }) => [title, number ?? '', chapter?.label ?? '']);
  const books = Object.values(bookCatalog).flatMap(({ editions }) => Object.values(editions).map(({ title }) => title));
  const updates = booksIn('zh').flatMap(({ id }) => publishedLog({ bookId: id, locale: 'zh' }).days[0]?.updates[0].title ?? []);
  return [...ownWords, ...openings, ...books, ...practiceDirections().map(({ name }) => name), ...updates];
}

/** The titles on the shelf's own pages, the earliest book first. A chapter's page uses the reading font. */
export function shelfTitles(directory = shelfDirectory) {
  return readShelf(directory).books.filter(book => book.visibility === 'published')
    .sort((a, b) => (a.published ?? '').localeCompare(b.published ?? '') || a.id.localeCompare(b.id))
    .flatMap(({ editions }) => Object.values(editions).map(({ title }) => title));
}

/** Adds whole titles in order while the file stays small enough, so no title is ever half in the font. */
export function chooseTitles(base: ReadonlySet<string>, titles: readonly string[], size: (characters: Iterable<string>) => number) {
  const withTitles = (count: number) => new Set([...base, ...titles.slice(0, count).join('')]);
  if (size(withTitles(0)) > headingFontLimit) throw new Error(`The site's own titles need more than ${headingFontLimit} bytes`);
  let fits = 0, over = titles.length + 1;
  while (over - fits > 1) {
    const middle = fits + over >> 1;
    if (size(withTitles(middle)) <= headingFontLimit) fits = middle; else over = middle;
  }
  return withTitles(fits);
}

function sourceFont(given?: string) {
  if (given) return given;
  // Where the author's computer already keeps it: git ignores this folder and every worktree shares it.
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim();
  const kept = ['fonts', 'fifth-plan-20261215/dev/font'].map(folder => path.join(path.dirname(common), '.local', folder, 'SourceHanSerifCN-Bold.otf'));
  const found = kept.find(existsSync);
  if (!found) throw new Error(`Name the source font: npm run heading-font SourceHanSerifCN-Bold.otf (SHA-256 ${sourceSha256}). Looked for ${kept[0]}`);
  return found;
}

const missing = (titles: readonly string[], font: ReadonlySet<string>) => titles.filter(title => [...title].some(character => !font.has(character)));

async function main(argument?: string) {
  const present = fontCharacters(readFileSync(headingFontFile)), shelf = shelfTitles();
  if (argument !== '--check') {
    const source = readFileSync(sourceFont(argument));
    const licence = readFileSync(path.join(path.dirname(headingFontFile), 'VibeHeadingSerif-LICENSE.txt'), 'utf8');
    const build = (characters: Iterable<string>) => subsetFont(source, characters,
      { family: 'Vibe Heading Serif', file: 'VibeHeadingSerif-Bold', version: '1.2', licence });
    const site = await siteTitles();
    // A character that is there today stays, so an old title can come back and nothing on the site changes.
    const characters = chooseTitles(new Set([...present, ...site.join('')]), shelf, wanted => build(wanted).length);
    const bytes = build(characters), font = fontCharacters(bytes);
    const lost = missing([[...present].join(''), ...site], font);
    if (lost.length) throw new Error('The source font cannot set: ' + lost.join(' / '));
    writeFileSync(headingFontFile, bytes);
    console.log(`${headingFontFile}: ${font.size} characters (${font.size - present.size} new), ${bytes.length} of ${headingFontLimit} bytes`);
  }
  const waiting = missing(shelf, fontCharacters(readFileSync(headingFontFile)));
  console.log(waiting.length ? `Set whole in the reading font: ${waiting.join(' / ')}` : 'Every shelf title is in the heading font.');
}

if (import.meta.main) {
  process.chdir(fileURLToPath(new URL('../', import.meta.url)));
  await main(process.argv[2]);
}
