import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { assertDrawable, collectCharacters, fontCharacters, headingPages, landingHeadings, openingText, subsetBytes } from '../scripts/heading-characters.ts';

test('the active reader includes five editions and both sets of part openers', async () => {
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
    'zh/books/production-guide/read/': 21,
  });
});

const chapter = { locale: 'en', title: 'A & B', number: '1', chapter: { sha256: 'abc', label: 'Part I' } } as const;
const html = '<html lang="en"><article class="chapter-prose" data-source-sha256="abc"><header class="chapter-opener">' +
  '<p class="chapter-part-label">Part I</p><p class="chapter-number">1</p>' +
  '<h1><a class="heading-link">A &amp; B</a></h1><p class="chapter-lead">Ignore me</p></header></article></html>';

test('validate the exported opener, excluding the lead, reading time and all other prose', () => {
  assert.deepEqual(openingText('a', html, chapter), ['Part I', '1', 'A & B']);
  for (const change of ['abc', 'Part I', '1</p>', 'A &amp; B', 'lang="en"', 'chapter-opener']) {
    assert.throws(() => openingText('a', html.replace(change, 'changed'), chapter));
  }
  assert.throws(() => openingText('a', html + html, chapter), /expected one opener/);
});

test('allow only short Han word spans inside the verified Chinese chapter link', () => {
  const zh = { ...chapter, locale: 'zh', title: '浏览器 & 机会' } as const;
  const fragment = '<span class="title-word">浏览</span>器 &amp; <span class="title-word">机会</span>';
  const page = html.replace('lang="en"', 'lang="zh-CN"').replace('A &amp; B', fragment);
  assert.deepEqual(openingText('a', page, zh), ['Part I', '1', zh.title]);
  for (const change of ['heading-link', 'title-word', '浏览', '&amp;', '机会', '</span>']) {
    assert.throws(() => openingText('a', page.replace(change, 'changed'), zh));
  }
  for (const invalid of ['', '<span class="title-word"></span>', '<span class="title-word">浏览器 &amp; 机会</span>']) {
    assert.throws(() => openingText('a', page.replace(fragment, invalid), zh));
  }
  assert.throws(() => openingText('a', page.replace('zh-CN', 'en'), { ...zh, locale: 'en' }));
});

test('require every listed file, including Roman numerals, and collect unique Unicode scalars in order', t => {
  const root = mkdtempSync(path.join(tmpdir(), 'headings-'));
  t.after(() => rmSync(root, { recursive: true }));
  const part = { locale: 'zh', title: '书𠀀书', number: 'IV' } as const;
  const pages = new Map([['part.html', part]]);
  writeFileSync(path.join(root, 'archive.html'), html);
  assert.throws(() => collectCharacters(root, pages), /ENOENT/);
  const start = '<html lang="zh-CN"><header class="volume-part-start">';
  const end = '<h1 id="volume-part-title">书𠀀书</h1></header></html>';
  writeFileSync(path.join(root, 'part.html'), start + end);
  assert.throws(() => collectCharacters(root, pages), /volume-part-number/);
  writeFileSync(path.join(root, 'part.html'), start + '<p class="volume-part-number">IV</p>' + end);
  assert.deepEqual(collectCharacters(root, pages), { chars: 'IV书𠀀', pages: 1, strings: 2, characters: 4 });
});

test('the WOFF2 file budget uses decimal bytes and checks the declared length', () => {
  const header = Buffer.alloc(150_000);
  header.write('wOF2');
  header.writeUInt32BE(header.length, 8);
  header.writeUInt16BE(1, 12);
  header.writeUInt32BE(1, 20);
  assert.equal(subsetBytes(header), 150_000);
  assert.throws(() => subsetBytes(Buffer.concat([header, Buffer.alloc(1)])), /exceeds 150000/);
  assert.throws(() => subsetBytes(header.subarray(0, 100)), /Invalid WOFF2/);
  assert.throws(() => subsetBytes(Buffer.alloc(100)), /Invalid WOFF2/);
});

test('the published heading subset fits the file limit and ships with its licence', () => {
  const font = new URL('../site/public/fonts/VibeHeadingSerif-Bold.woff2', import.meta.url);
  const characters = fontCharacters(readFileSync(font));
  assertDrawable(['0123456789', '既然 AI 已经来了，慢慢读，动手做。'], characters, 'font');
  assert.throws(() => assertDrawable(['慢慢读', '鑫淼读'], characters, 'zh/books/index.html'),
    /zh\/books\/index\.html: the heading font has no 鑫 淼 for “鑫淼读”/);
  const licence = readFileSync(new URL('VibeHeadingSerif-LICENSE.txt', font), 'utf8');
  assert.match(licence, /Copyright .* Adobe/);
  assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('the landing page gives every title and date to the heading font check', () => {
  const list = (tag: string, count: number) => Array.from({ length: count }, (_, i) => `<${tag}>题 &amp; <span>${i}</span></${tag}>`).join('');
  const update = '<time dateTime="2026-12-23"><span>12 月</span><b>23</b></time><small>第一册</small><h3>改了</h3><p>不算</p>';
  const page = '<html lang="zh-CN"><header><h2>不算</h2></header><div class="landing-body"><h1>慢慢读</h1>' + list('h2', 3) + list('h3', 9) +
    '<b>25 个主题</b>' + update.repeat(3) + '</div><footer><h2>不算</h2></footer></html>';
  const headings = landingHeadings(page);
  assert.deepEqual([...headings.slice(0, 2), ...headings.slice(-2)], ['慢慢读', '题 & 0', '23', '改了']);
  assert.throws(() => landingHeadings(page.replace('<h1>慢慢读</h1>', '')), /unexpected number of headings/);
  assert.throws(() => landingHeadings(page.replace('慢慢读', ' ')), /empty heading/);
  assert.throws(() => landingHeadings(page.replace('zh-CN', 'en')), /wrong language/);
});
