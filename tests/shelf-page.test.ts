import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { ShelfId } from '../site/config/books.ts';
import { namesShelf, shelfEntries } from '../scripts/shelf-entries.ts';
import { shelfKinds } from '../site/config/shelf-section.ts';
import { kindsWithBooks, type ShelfBook } from '../site/content/shelf-books.ts';
import { isOngoing, type RowEdition, type ShelfList, type ShelfRow } from '../site/content/shelf-list.ts';
import { languageMark, lengthText, missingText, shelfAnswer } from '../site/content/shelf-text.ts';

const edition = (id: string, language: 'zh' | 'en', title: string, line = ''): RowEdition => ({
  language, title, line, author: 'Invented', home: `/zh/books/${id}/`, cover: null, credit: null, note: null, chapters: 1, length: 900,
  minutes: 3, finished: true, missing: 0, published: '2026-12-01', latestChapter: '2026-12-01', corrected: null,
});
const row = (id: string, title: string, tags: string[], line?: string): ShelfRow =>
  ({ id: id as ShelfId, category: 'essays', tags, series: null, origin: 'original', authorPart: 'support', hot: false, editions: { zh: edition(id, 'zh', title, line) } });
const list: ShelfList = {
  locale: 'zh', categories: { essays: '随笔' }, tags: { cat: '猫', rain: '雨' }, topics: [], series: {},
  books: [row('one', '纸船', ['rain']), row('two', '伞', ['rain'], '纸船漂走以后'), row('three', '罐头', ['cat']), row('four', '尾巴', ['cat']), row('five', '门', [])],
};
const ids = (matches: { book: ShelfRow }[]) => matches.map(({ book }) => book.id);
const ask = (query: string, filter = {}) => shelfAnswer(list, { query, filter, order: 'updated' });

test('suggestions stay beside the results, and an answer of nothing never pretends to be one', () => {
  const short = ask('纸船');
  assert.deepEqual([ids(short.found), ids(short.near)], [['one'], ['two']]);
  const loose = ask('漂走');
  assert.deepEqual([ids(loose.found), ids(loose.near), loose.related], [[], ['two'], true]);
  const nothing = ask('zzz');
  assert.deepEqual([nothing.found.length, nothing.near.length, nothing.related], [0, 4, false]);
  // Without a search, a short list is simply the whole answer.
  assert.deepEqual([ids(ask('', { tag: 'cat' }).found).sort(), ask('', { tag: 'cat' }).near], [['four', 'three'], []]);
});

test('a short story says its reading time, everything else its chapters, and a language is marked when it matters', () => {
  assert.equal(lengthText({ chapters: 1, minutes: 7, finished: true }, 'short-stories', 'zh'), '约 7 分钟');
  assert.equal(lengthText({ chapters: 1, minutes: 7, finished: false }, 'novels', 'zh'), '1 章');
  assert.deepEqual([missingText(1, 'zh'), missingText(1, 'en'), missingText(2, 'en')],
    ['已写完，暂缺 1 章', 'Written to the end, 1 chapter missing for now', 'Written to the end, 2 chapters missing for now']);
  assert.deepEqual([{ finished: false, missing: 0 }, { finished: false, missing: 1 }, { finished: true, missing: 0 }].map(isOngoing), [true, false, false]);
  assert.equal(lengthText({ chapters: 24, minutes: 90, finished: true }, 'novels', 'en'), '24 chapters');
  const zh = edition('a', 'zh', '甲'), en = edition('a', 'en', 'A');
  assert.equal(languageMark({ editions: { zh } }, zh, 'zh'), null);
  assert.equal(languageMark({ editions: { en } }, en, 'zh')?.mark, 'EN');
  assert.equal(languageMark({ editions: { zh, en } }, zh, 'zh')?.mark, '中英');
});

test('the footer lists only kinds that have a book, in English one in English', () => {
  const kinds = JSON.parse(readFileSync('book/shelf/categories.json', 'utf8')) as Record<string, { zh: string }>;
  assert.deepEqual(shelfKinds.map(({ id, name }) => [id, name.zh]), Object.entries(kinds).map(([id, name]) => [id, name.zh]));
  const book = (category: string, ...languages: string[]) => ({ category, editions: Object.fromEntries(languages.map(language => [language, {}])) }) as ShelfBook;
  const listed = (...books: ShelfBook[]) => Object.values(kindsWithBooks({ books })).map(kinds => kinds.map(({ name }) => name));
  assert.deepEqual(listed(book('short-stories', 'zh'), book('novels')), [['短篇'], []], 'a withdrawn novel is no novel to open');
  assert.deepEqual(listed(book('short-stories', 'zh'), book('essays', 'en')), [['短篇', '随笔'], ['Essays']]);
});

test('a way into the shelf is told from the ordinary phrase', () => {
  const found = (html: string, page = 'zh/index.html') => shelfEntries(html, page, '/base').length;
  for (const entry of ['<a href="/base/zh/shelf/">去看看</a>', '<a href="/base/zh/shelf">去看看</a>', '<a href="shelf/?category=essays">随笔</a>',
    '<a hidden="" href="#shelf">去看看</a>', '<a href="/base/"><span>随便写</span></a>', '<button aria-label="随便写">×</button>', '<summary>Fiction &amp; Essays</summary>']) {
    assert.equal(found(entry), 1, entry);
  }
  for (const other of ['<p>每条先随便写一个样式。</p>', '<a href="/base/zh/practice/">随便写一个也行</a>', '<a href="/base/zh/practice/shelf/">练习</a>', '<strong>随便写</strong>']) {
    assert.equal(found(other), 0, other);
  }
  assert.ok(namesShelf('<h2>随便写</h2>') && !namesShelf('<p>可以随便写。</p>'));
});
