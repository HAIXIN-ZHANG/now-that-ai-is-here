import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { type TestContext } from 'node:test';
import { newBook, publishBook } from '../scripts/shelf.ts';
import { plainTextToMarkdown, readShelf } from '../site/content/shelf-books.ts';

// Every text here is invented for the test. Real unpublished text never belongs in this repository.
function folders(t: TestContext) {
  const root = mkdtempSync(path.join(tmpdir(), 'shelf-'));
  t.after(() => rmSync(root, { recursive: true }));
  const drafts = path.join(root, 'drafts'), shelf = path.join(root, 'shelf');
  mkdirSync(shelf);
  const write = (file: string, text: string) => writeFileSync(path.join(drafts, file), text);
  const change = (id: string, fields: object) => {
    const file = id + '/book.json';
    write(file, JSON.stringify({ ...JSON.parse(readFileSync(path.join(drafts, file), 'utf8')), ...fields }));
  };
  return { drafts, shelf, write, change };
}

test('a title starts a private book, and publishing copies only the chosen chapters', t => {
  const { drafts, shelf, write, change } = folders(t);
  assert.equal(newBook(drafts, shelf, '虚构的灯').id, 'book-001');
  const { id } = newBook(drafts, shelf, 'The Invented Boat');
  assert.equal(id, 'the-invented-boat');
  assert.throws(() => newBook(drafts, shelf, '又一本', 'everyday-life'), /already in use/);
  write(id + '/en/01.md', '# Invented one\n\nFirst.\n');
  write(id + '/en/02.txt', 'Invented two\nSecond.\n');
  write(id + '/en/03.md', '# Invented three\n\nStill private.\n');
  write('categories.json', '{ "tales": { "zh": "虚构", "en": "Invented" } }');
  change(id, { category: 'tales' });

  publishBook(drafts, shelf, id, ['01'], '2026-01-01');
  assert.deepEqual(readShelf(shelf).books.map(book => [book.id, book.editions.en!.entries.map(row => row.title)]), [[id, ['Invented one']]]);
  // Later chapters join one at a time. The first day stays, and the unpublished one stays private.
  const { book } = publishBook(drafts, shelf, id, ['02'], '2026-01-08');
  assert.deepEqual([book.visibility, book.published, book.revised, book.finished, book.category], ['published', '2026-01-01', '2026-01-08', false, 'tales']);
  assert.deepEqual(book.editions.en!.entries.map(row => [row.slug, row.number]), [['01', 1], ['02', 2]]);
  assert.ok(!existsSync(path.join(shelf, id, 'en/03.md')) && !existsSync(path.join(shelf, 'book-001')));
  assert.throws(() => publishBook(drafts, shelf, id, []), /Say which chapters/);
  assert.throws(() => publishBook(drafts, shelf, id, ['zh/01']), /has no zh\/01/);
});

test('a book that is unclear about its rights, texts or category stops the build', t => {
  const { drafts, shelf, write, change } = folders(t);
  const { id } = newBook(drafts, shelf, 'Invented Boat');
  const rights = { licence: 'all-rights-reserved', author: { zh: '虚构作者', en: 'Nobody Real' }, year: 2026 };
  for (const wrong of [undefined, {}, { ...rights, licence: undefined }, { ...rights, licence: 'free' }, { ...rights, author: {} }, { ...rights, year: '2026' }]) {
    change(id, { rights: wrong });
    assert.throws(() => readShelf(drafts), /"invented-boat": rights/);
  }
  change(id, { rights, category: 'tales' });
  assert.throws(() => readShelf(drafts), /not in categories.json/);
  change(id, { category: null, visibility: 'published' });
  assert.throws(() => readShelf(drafts), /published and revised dates/);
  change(id, { visibility: 'draft' });
  assert.equal(readShelf(drafts).books[0].rights.licence.url, null, 'never the books’ licence');
  write(id + '/note.md', 'A private note.');
  assert.throws(() => readShelf(drafts), /note.md does not belong here/);
});

test('plain text keeps its characters and its paragraphs', () => {
  assert.equal(plainTextToMarkdown('虚构的渡口\r\n\r\n　　第一段 *星号*\r\n1. 不是列表\n***\n'),
    '# 虚构的渡口\n\n第一段 \\*星号\\*\n\n1\\. 不是列表\n\n***');
});

test('only the preview’s own development server can see private books', t => {
  const { drafts, shelf } = folders(t);
  newBook(drafts, shelf, 'Invented Boat');
  const seen = (env: Record<string, string>) => execFileSync(process.execPath, ['--input-type=module', '--eval',
    "const { shelfEditions } = await import('./site/content/shelf-books.ts'); console.log(shelfEditions().some(book => book.bookId === 'invented-boat'));"],
  { encoding: 'utf8', env: { PATH: process.env.PATH, NODE_ENV: 'production', ...env } }).trim();
  const preview = { NODE_ENV: 'development', SHELF_PREVIEW_FOLDER: drafts };
  assert.equal(seen(preview), 'true');
  assert.equal(seen({ ...preview, NODE_ENV: 'production' }), 'false');
  assert.equal(seen({ ...preview, NEXT_PHASE: 'phase-production-build' }), 'false');
  assert.equal(seen({ ...preview, CI: 'true' }), 'false');
  assert.equal(seen({ NODE_ENV: 'development', SHELF_DRAFTS: drafts }), 'false');
});
