import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { type TestContext } from 'node:test';
import { addTag, countNames, newBook, publishBook } from '../scripts/shelf.ts';
import { plainTextToMarkdown, readShelf, shelfByCategory, shelfDirectory, shelfList } from '../site/content/shelf-books.ts';
import { filterOptions, filterShelf, readShelfAddress, searchShelf, shelfAddress, similarBooks, sortShelf, type ShelfRow } from '../site/content/shelf-list.ts';

// Every text here is invented for the test. Real unpublished text never belongs in this repository.
function folders(t: TestContext) {
  const root = mkdtempSync(path.join(tmpdir(), 'shelf-'));
  t.after(() => rmSync(root, { recursive: true }));
  const drafts = path.join(root, 'drafts'), shelf = path.join(root, 'shelf');
  mkdirSync(shelf);
  // A real shelf keeps its three categories in the repository. The private folder only adds tags and series.
  writeFileSync(path.join(shelf, 'categories.json'), '{ "tales": { "zh": "虚构", "en": "Invented" }, "essays": { "zh": "随笔", "en": "Essays" } }');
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
  assert.throws(() => publishBook(drafts, shelf, id, ['01']), /Choose a category first[^]*"category": "tales"/);
  assert.ok(!existsSync(path.join(shelf, id)));
  change(id, { category: 'tales' });
  assert.throws(() => publishBook(drafts, shelf, id, ['details']), /not published yet/);

  publishBook(drafts, shelf, id, ['01'], '2026-01-01');
  assert.deepEqual(readShelf(shelf).books.map(book => [book.id, book.editions.en!.entries.map(row => row.title)]), [[id, ['Invented one']]]);
  // Later chapters join one at a time. The first day stays, and the unpublished one stays private.
  const { book } = publishBook(drafts, shelf, id, ['02'], '2026-01-08');
  assert.deepEqual([book.visibility, book.published, book.revised, book.finished, book.category], ['published', '2026-01-01', '2026-01-08', false, 'tales']);
  // A correction is not a new chapter.
  write(id + '/en/01.md', '# Invented one\n\nFirst, corrected.\n');
  const { book: corrected } = publishBook(drafts, shelf, id, ['01'], '2026-01-09');
  assert.deepEqual([corrected.revised, corrected.latestChapter], ['2026-01-09', '2026-01-08']);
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
  change(id, { published: '2026-01-01', revised: '2026-01-01' });
  assert.throws(() => readShelf(drafts), /needs a category/);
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

test('tags, series and origin come from shared lists, and publishing takes along only the names it uses', t => {
  const { drafts, shelf, write, change } = folders(t);
  for (const title of ['Invented Boat', 'Invented Lamp']) newBook(drafts, shelf, title);
  write('tags.json', '{ "pirates": { "zh": "海盗", "en": "Pirates" }, "secret-idea": { "zh": "秘密点子", "en": "Secret idea" } }');
  write('series.json', '{ "harbour": { "zh": "虚构港", "en": "Invented Harbour" }, "secret-line": { "zh": "秘密系列", "en": "Secret line" } }');
  write('invented-boat/en/02.md', '# Two\n\nInvented words here.\n');
  change('invented-lamp', { tags: ['secret-idea'], series: { id: 'secret-line', place: 1 } });

  const wrong: [object, RegExp][] = [
    [{ tags: ['pirats'] }, /"invented-boat": book.json: tag "pirats" is not in tags.json. The closest there: pirates \(海盗\)/],
    [{ tags: ['海盗'] }, /The closest there: pirates/],
    [{ tags: ['pirates', 'pirates'] }, /up to six different/],
    [{ tags: [], series: { id: 'harbour' } }, /a place, a number/],
    [{ series: { id: 'secret-line', place: 1 } }, /same place in a series/],
    [{ series: null, origin: 'translation' }, /needs a credit/],
    [{ origin: 'original', credit: { en: 'After Nobody' } }, /an original book has none/],
  ];
  for (const [fields, message] of wrong) {
    change('invented-boat', fields);
    assert.throws(() => readShelf(drafts, { names: readShelf(shelf) }), message);
  }
  const text = { zh: '秘密说明', en: 'Quiet storms' };
  change('invented-boat', { category: 'tales', tags: ['pirates'], series: { id: 'harbour', place: 2 }, origin: 'continuation', credit: { zh: '接着虚构的作者写' }, note: text });
  // Topics are marked in the shelf's own list, and publishing a book does not unmark one.
  assert.throws(() => addTag(drafts, shelf, ['raiders', '海盗', 'Raiders']), /already a tag pirates/);
  addTag(drafts, shelf, ['moving', '搬家', 'Moving house']);
  assert.deepEqual(countNames(drafts, shelf).tags.map(({ key, books, topic }) => [key, books, topic]), [['pirates', 1, false], ['secret-idea', 1, false], ['moving', 0, false]]);
  writeFileSync(path.join(shelf, 'tags.json'), '{ "pirates": { "zh": "海盗", "en": "Pirates", "topic": true } }');
  publishBook(drafts, shelf, 'invented-boat', ['01'], '2026-01-01');
  const everything = ['tags.json', 'series.json', 'invented-boat/book.json'].map(file => readFileSync(path.join(shelf, file), 'utf8')).join();
  assert.match(everything, /海盗[^]*虚构港[^]*接着虚构的作者写[^]*Quiet storms/);
  assert.doesNotMatch(everything, /secret|秘密/i);

  // A later tag reaches the published book without another chapter.
  write('tags.json', '{ "pirates": { "zh": "海上", "en": "At sea" }, "ghosts": { "zh": "鬼怪", "en": "Ghosts" }, "secret-idea": { "zh": "秘密点子", "en": "Secret idea" } }');
  change('invented-boat', { tags: ['ghosts', 'pirates'], category: 'essays' });
  const { changed } = publishBook(drafts, shelf, 'invented-boat', ['details'], '2026-02-01');
  const [row] = shelfList('zh', readShelf(shelf)).books;
  assert.deepEqual([changed, row.tags, row.category, row.chapters, row.published, row.revised], [[], ['ghosts', 'pirates'], 'essays', 1, '2026-01-01', '2026-01-01']);
  assert.deepEqual(row, { ...row, credit: '接着虚构的作者写', note: null, language: 'en', languages: ['en'], finished: false, pdf: false, minutes: 1 });
  const { tags, topics } = shelfList('en', readShelf(shelf));
  assert.deepEqual([tags, topics], [{ pirates: 'At sea', ghosts: 'Ghosts' }, ['pirates']]);
  write('tags.json', '{ "ghosts": { "zh": "鬼怪", "en": "Ghosts", "topic": true } }');
  assert.throws(() => readShelf(drafts, { names: readShelf(shelf) }), /Mark topics in book.shelf.tags.json only/);

  writeFileSync(path.join(shelf, 'invented-boat/book-en.pdf'), '');
  assert.throws(() => readShelf(shelf), /only a finished book can have a PDF/);
  write('tags.json', '{ "pirates": { "zh": "海盗", "en": "Pirates" }, "buccaneers": { "zh": "海盗", "en": "Buccaneers" } }');
  assert.throws(() => readShelf(drafts), /"pirates" and "buccaneers" have the same name/);
});

test('a new category, tag or name moves no address, reading place or bookmark', t => {
  const { drafts, shelf, write, change } = folders(t);
  newBook(drafts, shelf, 'Invented Boat');
  // Addresses come from the folder and the file. Places and bookmarks are kept under the ID and the text's digest.
  const kept = () => {
    const names = readShelf(shelf), books = readShelf(drafts, { names }).books;
    const { id, home, language } = shelfList('en', { ...names, books }).books[0];
    return { id, home, language, chapters: books[0].editions.en!.entries.map(({ slug, sha256, label, bookId }) => ({ slug, sha256, label, bookId })) };
  };
  const before = kept();
  change('invented-boat', { category: 'essays', tags: ['sea'], series: { id: 'harbour', place: 3 } });
  for (const [sea, harbour] of [['Sea', 'Harbour'], ['Water', 'Port']]) {
    write('tags.json', JSON.stringify({ sea: { zh: '虚构' + sea, en: sea } }));
    write('series.json', JSON.stringify({ harbour: { zh: '虚构' + harbour, en: harbour } }));
    assert.deepEqual(kept(), before);
  }
});

const names = { categories: { novels: '长篇', essays: '随笔' }, tags: { space: '科幻', sea: '海盗故事', home: '日常' }, series: { stars: '虚构星路' }, topics: ['space', 'home'] };
const row = (id: string, title: string, fields: Partial<ShelfRow> = {}) => ({
  id, title, otherTitle: null, line: null, author: '虚构作者', origin: 'original', credit: null, note: null, cover: null, category: 'novels', tags: [], series: null,
  language: 'zh', languages: ['zh'], home: `/zh/books/${id}/`, chapters: 1, length: 10, minutes: 1, finished: false, pdf: false, published: '2026-01-01', revised: '2026-01-01', latestChapter: '2026-01-01', ...fields,
}) as ShelfRow;
const list = { ...names, books: [
  row('ship', '飞船晚点四十年', { tags: ['space'], series: { id: 'stars', place: 2 }, published: '2026-01-05', revised: '2026-01-05' }),
  row('moon', '月亮的背面', { tags: ['space', 'home'], series: { id: 'stars', place: 1 }, finished: true, revised: '2026-03-01' }),
  row('soup', '一碗汤的早晨', { category: 'essays', tags: ['home'], line: '船到桥头的那天。', languages: ['zh', 'en'], otherTitle: 'A Morning of Soup', published: '2026-01-03', revised: '2026-01-03' }),
  row('walk', '我的散步', { category: 'essays', published: '2026-01-02', revised: '2026-01-02' }),
] };
const ids = (books: readonly { id: string }[]) => books.map(book => book.id);

test('the shelf sorts and filters together, never offers an empty choice, and keeps both in the address', () => {
  assert.deepEqual(Object.values(readShelf(shelfDirectory).categories).map(({ zh }) => zh), ['长篇', '短篇', '随笔']);
  assert.deepEqual([ids(sortShelf(list.books)), ids(sortShelf(list.books, 'newest'))], [['moon', 'ship', 'soup', 'walk'], ['ship', 'soup', 'walk', 'moon']]);
  assert.deepEqual(shelfByCategory('zh', list).map(({ name, books }) => [name, ids(books)]), [['长篇', ['ship', 'moon']], ['随笔', ['soup', 'walk']]]);
  assert.deepEqual(ids(filterShelf(list.books, { category: 'novels', status: 'ongoing', tag: 'space', language: 'zh' })), ['ship']);
  assert.deepEqual(ids(filterShelf(list.books, { series: 'stars' })), ['moon', 'ship']);
  // Beside the essays: their own two tags at most, but every category that has books.
  assert.deepEqual(filterOptions(list, { category: 'essays' }), {
    category: [{ id: 'novels', books: 2 }, { id: 'essays', books: 2 }], status: [{ id: 'ongoing', books: 2 }],
    tag: [{ id: 'home', books: 1 }], language: [{ id: 'zh', books: 2 }, { id: 'en', books: 1 }],
  });
  // A free tag is never offered, and still works in an address.
  const free = { ...list, topics: ['space'] };
  assert.deepEqual(filterOptions(free, {}).tag, [{ id: 'space', books: 2 }]);
  assert.deepEqual(readShelfAddress('?tag=home', free).filter, { tag: 'home' });
  const filter = { category: 'novels', status: 'finished', tag: 'space', language: 'zh' } as const;
  const address = shelfAddress(filter, 'newest');
  assert.equal(address, '?category=novels&status=finished&tag=space&language=zh&order=newest');
  assert.deepEqual(readShelfAddress(address, list), { filter, order: 'newest' });
  assert.equal(shelfAddress({}), '');
  assert.deepEqual(readShelfAddress('?tag=gone&category=essays&status=&order=best&language=fr&toString=1', list), { filter: { category: 'essays' }, order: 'updated' });
});

test('similar books share free tags first, then topics, a series and a category', () => {
  const [ship, moon, soup, walk] = list.books;
  assert.deepEqual(ids(similarBooks(moon, list)), ['ship', 'soup']);
  assert.deepEqual(ids(similarBooks(moon, { ...list, topics: ['space'] })), ['soup', 'ship'], 'a free tag says more than a topic');
  assert.deepEqual(ids(similarBooks(ship, list)), ['moon']);
  assert.deepEqual(ids(similarBooks(walk, list)), ['soup']);
  assert.deepEqual(similarBooks({ ...soup, tags: [], category: null }, list), []);
  assert.deepEqual(ids(similarBooks(walk, { ...list, books: [...list.books, row('new', '新', { category: 'essays', published: '2026-02-01' })] }, 1)), ['new']);
});

test('a search that finds no title looks for books that share a part of it, and says which part', () => {
  const search = (query: string, books = list.books) => {
    const { loosened, matches } = searchShelf({ ...list, books }, query);
    return [loosened, ...matches.map(({ book, reasons }) => [book.id, ...reasons.map(({ field, matched }) => field + ':' + matched.join('+'))].join(' '))];
  };
  assert.deepEqual(search('《飞船》'), [false, 'ship title:飞船']);
  assert.deepEqual(search('morning soup'), [false, 'soup title:morning+soup']);
  assert.deepEqual(search('海盗船'), [true, 'ship title:船'], 'one character in a description is chance');
  const pirates = row('raid', '夜航', { tags: ['sea'] });
  assert.deepEqual(search('海盗船', [...list.books, pirates]), [true, 'raid tag:海盗', 'ship title:船']);
  assert.deepEqual(search('科幻小说'), [true, 'ship tag:科幻', 'moon tag:科幻']);
  assert.deepEqual(search('随笔'), [true, 'soup category:随笔', 'walk category:随笔']);
  assert.deepEqual(search('桥头'), [true, 'soup line:桥头']);
  assert.deepEqual(search('soups'), [true, 'soup title:soup']);
  for (const nothing of ['火车', '了不', 'xy', 'the oup']) assert.deepEqual(search(nothing), [true]);
  assert.deepEqual(search(' 。'), [false]);
  const many = Array.from({ length: 30 }, (_, index) => row('b' + index, `第${index}条船`));
  assert.deepEqual(search('海盗船', many), [true], 'a character that many titles have finds nothing on its own');
});
