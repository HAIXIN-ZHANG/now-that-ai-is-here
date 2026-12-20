import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { collectCharacters, headingPages, openingText, subsetBytes } from '../scripts/heading-characters.ts';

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
  subsetBytes(readFileSync(font));
  const licence = readFileSync(new URL('VibeHeadingSerif-LICENSE.txt', font), 'utf8');
  assert.match(licence, /Copyright .* Adobe/);
  assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/);
});
