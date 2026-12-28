import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { assertDrawable, headingPages, landingHeadings } from '../scripts/heading-characters.ts';
import { hasEdition } from '../site/config/books.ts';
import { getMessages } from '../site/config/i18n.ts';
import { practiceHeadings } from '../site/content/practice-directions.ts';
import { fontCharacters, inHeadingFont } from '../site/content/heading-font.ts';

test('the active reader includes every registered edition and both sets of part openers', async () => {
  const pages = await headingPages();
  const counts = new Map<string, number>();
  for (const [page, opening] of pages) {
    const root = page.slice(0, page.lastIndexOf('/', page.lastIndexOf('/') - 1) + 1);
    assert.doesNotMatch(page, /original-|beta/);
    assert.equal(opening.locale, page.startsWith('zh/') ? 'zh' : 'en');
    counts.set(root, (counts.get(root) ?? 0) + 1);
  }
  assert.deepEqual(Object.fromEntries(counts), {
    'read/': 51, 'zh/read/': 51, 'read/parts/': 8, 'zh/read/parts/': 8,
    'books/everyday-life/read/': 54, 'zh/books/everyday-life/read/': 54,
    'zh/books/production-guide/read/': 21, ...hasEdition('guide', 'en') ? { 'books/production-guide/read/': 21 } : {},
  });
});

test('the published heading subset fits the file limit and ships with its licence', () => {
  const font = new URL('../site/public/fonts/VibeHeadingSerif-Bold.woff2', import.meta.url);
  const characters = fontCharacters(readFileSync(font));
  assertDrawable(['0123456789', '既然 AI 已经来了，慢慢读，动手做。', '阅读路线', '前端', '后端', '产品', getMessages('zh').missing, ...practiceHeadings], characters, 'font');
  assert.throws(() => assertDrawable(['慢慢读', '鑫淼读'], characters, 'zh/index.html'),
    /zh\/index\.html: the heading font has no 鑫 淼 for “鑫淼读”/);
  const licence = readFileSync(new URL('VibeHeadingSerif-LICENSE.txt', font), 'utf8');
  assert.match(licence, /Copyright .* Adobe/);
  assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('a title is in the heading font as a whole or not at all', () => {
  assert.ok(inHeadingFont('随便写') && !inHeadingFont('随便写鑫淼'));
});

test('the landing page gives every title and date to the heading font check', () => {
  const list = (tag: string, count: number) => Array.from({ length: count }, (_, i) => `<${tag}>题 &amp; <span>${i}</span></${tag}>`).join('');
  const update = '<time dateTime="2026-12-23"><span>12 月</span><b>23</b></time><small>第一册</small><h3>改了</h3><p>不算</p>';
  const page = '<html lang="zh-CN"><header><h2>不算</h2></header><div class="landing-body"><h1>慢慢读</h1>' + list('h2', 3) + list('h3', 9) +
    '<b>25 个主题</b>' + update + update.replace('<h3>', '<h3 data-reading-font="true">') + '</div><footer><h2>不算</h2></footer></html>';
  const headings = landingHeadings(page, 4);
  assert.deepEqual([...headings.slice(0, 2), ...headings.slice(-2)], ['慢慢读', '题 & 0', '改了', '23']);
  assert.equal(headings.length, 16, 'a title in the reading font needs no character from the heading font');
  assert.throws(() => landingHeadings(page.replace('<h1>慢慢读</h1>', ''), 4), /unexpected number of headings/);
  assert.throws(() => landingHeadings(page.replace('慢慢读', ' '), 4), /empty heading/);
  assert.throws(() => landingHeadings(page.replace('zh-CN', 'en'), 4), /wrong language/);
});
