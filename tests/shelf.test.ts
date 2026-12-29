import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { closeSync, constants, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { type TestContext } from 'node:test';
import { setTimeout } from 'node:timers/promises';
import { addTag, countNames, newBook } from '../scripts/shelf.ts';
import { describeImport, readManuscript, writeImport } from '../scripts/shelf-import.ts';
import { applyChange, changedFiles, discardChange, planPublish, planWithdraw, type Places } from '../scripts/shelf-change.ts';
import { titleFont } from '../scripts/shelf-font.ts';
import { describePublish, describeWithdraw, leftToFill, notTaken } from '../scripts/shelf-report.ts';
import { recoverShelf, requireShelf } from '../scripts/shelf-state.ts';
import { isSceneBreak, plainTextToMarkdown, readableBooks, readShelf, shelfByCategory, shelfDirectory, shelfList, shelfNotices } from '../site/content/shelf-books.ts';
import {
  booksPerBatch, filterOptions, filterShelf, moreOfTopics, readShelfAddress, rowEdition, searchShelf, seriesBooks, shelfAddress, shelfOrders,
  similarBooks, sortShelf, type RowEdition, type ShelfList, type ShelfRow,
} from '../site/content/shelf-list.ts';
import { shelfIdProblem } from '../site/content/shelf-file.ts';
import { fontCharacters, headingFontFile } from '../site/content/heading-font.ts';
import { resolveReadingPosition, withdrawnChapter } from '../site/reading-progress/model.ts';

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
  const places = { drafts, shelf, work: path.join(root, 'work') };
  const publish = (id: string, wanted: string[], date?: string) => {
    const change = planPublish(places, id, wanted, date);
    applyChange(change);
    return { ...change, files: changedFiles(change) };
  };
  /** Every byte of the public folder. */
  const bytes = () => readdirSync(shelf, { recursive: true, encoding: 'utf8' }).sort()
    .map(name => name + ' ' + (statSync(path.join(shelf, name)).isFile() ? readFileSync(path.join(shelf, name), 'base64') : '')).join('\n');
  return { places, drafts, shelf, write, change, publish, bytes };
}

test('a title starts a private book, and publishing copies only the chosen chapters', t => {
  const { drafts, shelf, write, change, publish } = folders(t);
  assert.equal(newBook(drafts, shelf, '虚构的灯').id, 'book-001');
  const { id } = newBook(drafts, shelf, 'The Invented Boat');
  assert.equal(id, 'the-invented-boat');
  assert.throws(() => newBook(drafts, shelf, '又一本', 'everyday-life'), /already in use/);
  for (const name of ['site', 'explanations']) assert.throws(() => newBook(drafts, shelf, '又一本', name), /already in use/, 'the site-wide search files have this name');
  assert.equal(shelfIdProblem('site-notes'), null);
  write(id + '/en/01.md', '# Invented one\n\nFirst.\n');
  write(id + '/en/02.txt', 'Invented two\nSecond.\n');
  write(id + '/en/03.md', '# Invented three\n\nStill private.\n');
  assert.throws(() => publish(id, ['01']), /Choose a category first[^]*"category": "tales"/);
  change(id, { category: 'tales' });
  assert.throws(() => publish(id, ['details']), /not published yet/);
  assert.ok(!existsSync(path.join(shelf, id)));

  assert.deepEqual(publish(id, ['01'], '2026-01-01').files, [`+ ${id}/book.json`, `+ ${id}/en/01.md`]);
  // Later chapters join one at a time. The unpublished one stays private.
  const { book } = publish(id, ['02'], '2026-01-08');
  assert.deepEqual(book.editions.en!.entries.map(row => [row.slug, row.number]), [['01', 1], ['02', 2]]);
  assert.ok(!existsSync(path.join(shelf, id, 'en/03.md')) && !existsSync(path.join(shelf, 'book-001')));
  assert.throws(() => publish(id, []), /Say which chapters/);
  assert.throws(() => publish(id, ['zh/01']), /has no zh\/01/);
});

test('each language has its own dates, and is finished only when written to the end and all out', t => {
  const { drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, '虚构的湖', 'lake');
  mkdirSync(path.join(drafts, 'lake/en'));
  write('lake/zh/00.md', '# 开头\n\n序。\n');
  write('lake/zh/01.md', '# 一\n\n甲。\n');
  write('lake/zh/02.md', '# 二\n\n乙。\n');
  write('lake/en/01.md', '# One\n\nA.\n');
  change('lake', { category: 'tales', finished: { zh: true, en: true }, title: { zh: '虚构的湖', en: 'Invented Lake' } });
  const edition = (language: 'zh' | 'en') => {
    const { chapters, finished, published, latestChapter, corrected } = rowEdition(shelfList('zh', readShelf(shelf)).books[0], 'zh', language);
    return [chapters, finished, published, latestChapter, corrected];
  };
  assert.throws(() => publish('lake', ['00']), /a preface and no chapter/);
  assert.equal(publish('lake', ['01'], '2026-01-01').book.editions.zh!.entries[0].label, '第 1 章', 'one chapter of two is not the full text');
  assert.deepEqual(edition('zh'), [1, false, '2026-01-01', '2026-01-01', null]);
  publish('lake', ['00', '02'], '2026-01-03');
  assert.deepEqual(edition('zh'), [2, true, '2026-01-01', '2026-01-03', null], 'a preface is not counted');
  assert.equal(publish('lake', ['en/01'], '2026-01-05').book.editions.en!.entries[0].label, 'Full text');
  assert.deepEqual([edition('zh'), edition('en')], [[2, true, '2026-01-01', '2026-01-03', null], [1, true, '2026-01-05', '2026-01-05', null]]);
  // A corrected text or title is no new chapter, and only counts in its own language.
  change('lake', { title: { zh: '虚构的大湖', en: 'Invented Lake' } });
  publish('lake', ['details'], '2026-01-07');
  assert.deepEqual([edition('zh')[4], edition('en')[4]], ['2026-01-07', null]);
  write('lake/en/01.md', '# One\n\nB.\n');
  publish('lake', ['en/01'], '2026-01-09');
  assert.deepEqual(edition('en'), [1, true, '2026-01-05', '2026-01-05', '2026-01-09']);
  // Another chapter in the private folder means that not everything is out.
  write('lake/zh/03.md', '# 三\n\n丙。\n');
  publish('lake', ['details']);
  assert.deepEqual([edition('zh')[1], edition('en')[1]], [false, true]);
});

test('a chapter address is never given to another text, and an old one leads to where the text went', t => {
  const { drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  const text = (chapter: string, title: string, words: string) => write(`boat/en/${chapter}.md`, `# ${title}\n\n${words}\n`);
  change('boat', { category: 'tales' });
  text('01', 'Harbour', 'Ropes.'); text('02', 'Storm', 'Rain.'); text('03', 'Morning', 'Sun.');
  publish('boat', ['all'], '2026-01-01');
  // Renumbering the private files after an inserted chapter would hand out used addresses.
  text('02', 'Fog', 'Nothing to see.'); text('03', 'Storm', 'Rain.');
  assert.throws(() => publish('boat', ['all']), /en\/02 is already the address of another text, "Storm"/);
  // The new chapter takes an unused number and says where it stands.
  text('02', 'Storm', 'Rain.'); text('03', 'Morning', 'Sun.'); text('04', 'Fog', 'Nothing to see.');
  change('boat', { places: { '04': 2, '02': 3, '03': 4 } });
  const shown = publish('boat', ['04'], '2026-01-02').book.editions.en!.entries.map(row => row.slug + ':' + row.number + ' ' + row.title);
  assert.deepEqual(shown, ['01:1 Harbour', '04:2 Fog', '02:3 Storm', '03:4 Morning']);
  // A file that did get another number says so. It is not a new chapter.
  renameSync(path.join(drafts, 'boat/en/03.md'), path.join(drafts, 'boat/en/07.md'));
  change('boat', { places: { '04': 2, '02': 3, '07': 4 }, moved: { '03': '07' } });
  assert.throws(() => publish('boat', ['details']), /en\/03 moved to 07. Publish en\/07 in the same command/);
  const { book } = publish('boat', ['07'], '2026-01-05');
  assert.deepEqual([book.editions.en!.former, book.editions.en!.latestChapter, book.editions.en!.corrected], [{ '03': '07' }, '2026-01-02', '2026-01-05']);
  assert.deepEqual(shelfNotices({ books: [book] }).map(({ route, chapter, to }) => [route, chapter, to.kind, to.route]), [['/books/boat/read/03/', 3, 'chapter', '/books/boat/read/07/']]);
  text('09', 'Another', 'New words.');
  renameSync(path.join(drafts, 'boat/en/09.md'), path.join(drafts, 'boat/en/03.md'));
  change('boat', { moved: {}, places: { '04': 2, '02': 3, '07': 4, '03': 5 } });
  assert.throws(() => publish('boat', ['03']), /en\/03 was moved to 07/);

  const place = JSON.stringify({ version: 1, chapterId: '03', headingId: 'morning', sourceHash: 'a'.repeat(64) });
  const chapters = [{ chapterId: '07', title: 'Morning', href: '/books/boat/read/07/', sourceHash: 'a'.repeat(64), headings: [{ id: 'morning', title: 'Morning' }] }];
  assert.equal(resolveReadingPosition(place, chapters, undefined, { '03': '07' })!.href, '/books/boat/read/07/#morning');
  assert.deepEqual([resolveReadingPosition(place, chapters, undefined, { '03': null }), withdrawnChapter(place, { '03': null })], [null, '03']);
});

test('a chapter with a title and nothing to read is never published', t => {
  const { drafts, shelf, write, change, publish, bytes } = folders(t);
  newBook(drafts, shelf, '虚构的船', 'boat');
  change('boat', { category: 'tales' });
  rmSync(path.join(drafts, 'boat/zh/01.md'));
  write('boat/zh/01.txt', '起雾\n雾来了。\n———\n船没有动。\n');
  write('boat/zh/02.txt', '靠岸\n———\n');
  const refused = /boat\/zh\/0[12]\.txt has a title and no words below it/;
  assert.throws(() => publish('boat', ['02']), refused, 'a first text');
  // An unfinished chapter does not hold up the others, and a break between scenes stays.
  publish('boat', ['01']);
  const before = bytes();
  for (const title of ['起雾', '散雾']) for (const body of ['———', '', '……\n＊＊＊']) {
    write('boat/zh/01.txt', `${title}\n${body}\n`);
    assert.throws(() => publish('boat', ['01']), refused, title + body);
  }
  write('boat/zh/01.txt', '散雾\n灯亮了。\n———\n人都醒着。\n');
  const another = /zh\/01 is already the address of another text/;
  assert.throws(() => publish('boat', ['01']), another);
  assert.equal(bytes(), before);
  write('boat/zh/01.txt', '散雾\n雾来了。\n———\n船动了。\n');
  publish('boat', ['01']);
  // An empty text in the public folder proves nothing about a new one.
  writeFileSync(path.join(shelf, 'boat/zh/01.txt'), '起雾\n———\n');
  assert.throws(() => publish('boat', ['01']), another);
});

test('a chapter moves only with its own text, to a number that nothing had before', t => {
  const { places, drafts, shelf, write, change, publish, bytes } = folders(t);
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  change('boat', { category: 'tales' });
  const texts = { '01': '# Harbour\n\nRopes.\n', '02': '# Storm\n\nRain.\n', '03': '# Morning\n\nSun.\n' };
  for (const [chapter, text] of Object.entries(texts)) write(`boat/en/${chapter}.md`, text);
  publish('boat', ['all'], '2026-01-01');
  applyChange(planWithdraw(places, 'boat', ['03'], '2026-01-02'));
  const before = bytes();
  /** The private folder has only these chapters now, and says these moves. */
  const refused = (chapters: Record<string, string>, moved: object, wanted: string[], message: RegExp) => {
    rmSync(path.join(drafts, 'boat/en'), { recursive: true });
    mkdirSync(path.join(drafts, 'boat/en'));
    for (const [chapter, text] of Object.entries(chapters)) write(`boat/en/${chapter}.md`, text);
    change('boat', { moved });
    assert.throws(() => publish('boat', wanted), message);
    assert.equal(bytes(), before);
  };
  const { '01': harbour, '02': storm, '03': morning } = texts;
  for (const wanted of ['details', '02']) refused({ '02': storm }, { '01': '02' }, [wanted], /en\/01 cannot move to 02, which was the address of another text/);
  refused({ '02': storm, '03': harbour }, { '01': '03' }, ['03', 'restore'], /en\/01 cannot move to 03/);
  refused({ '02': storm, '05': '# Fog\n\nGrey.\n' }, { '01': '05' }, ['05'], /en\/05 does not have exactly the text of en\/01, "Harbour"/);
  refused({ '05': harbour }, { '01': '05', '02': '05' }, ['05'], /01 and 02 both move to 05/);
  refused({ '02': storm, '05': '# Harbour\n\nA new story.\n' }, { '01': '05' }, ['05'], /en\/05 does not have exactly the text of en\/01, "Harbour"[^]*two commands/);
  refused({ '01': harbour, '02': storm, '05': morning }, { '03': '05' }, ['05'], /03 was withdrawn[^]*take it out of moved/);
  refused({ '02': storm, '05': harbour }, { '01': '05' }, ['details'], /Publish en\/05 in the same command: npm run shelf publish boat en\/05/);
  publish('boat', ['05'], '2026-01-03');
  // Moved once more, both old addresses lead to the last one.
  renameSync(path.join(drafts, 'boat/en/05.md'), path.join(drafts, 'boat/en/06.md'));
  change('boat', { moved: { '01': '06', '05': '06' } });
  assert.deepEqual(publish('boat', ['06'], '2026-01-04').book.editions.en!.former, { '01': '06', '05': '06', '03': null });
});

test('a move takes exactly the same text in every language, and a revision is a second command', t => {
  const { drafts, shelf, write, change, publish, bytes } = folders(t);
  newBook(drafts, shelf, '虚构的船', 'boat');
  mkdirSync(path.join(drafts, 'boat/en'));
  change('boat', { category: 'tales', title: { zh: '虚构的船', en: 'Invented Boat' } });
  write('boat/zh/01.md', '# 相逢\n\n甲。\n\n乙。\n');
  write('boat/en/01.md', '# Boat\n\nHello.\n');
  publish('boat', ['all', 'en/01'], '2026-01-01');
  const before = bytes();
  change('boat', { moved: { '01': '03' } });
  for (const locale of ['zh', 'en']) renameSync(path.join(drafts, `boat/${locale}/01.md`), path.join(drafts, `boat/${locale}/03.md`));
  // Both once passed: the old title over a new story, and one old paragraph among new ones.
  for (const [locale, text] of [['zh', '# 相逢\n\n新故事。\n'], ['zh', '# 陌路\n\n甲。\n\n丙。\n\n丁。\n'], ['en', '# Boat\n\nGoodbye.\n'], ['zh', '# 相逢\n\n甲。\n\n乙。\n\n丙。\n']]) {
    const file = `boat/${locale}/03.md`, kept = readFileSync(path.join(drafts, file), 'utf8');
    write(file, text);
    assert.throws(() => publish('boat', ['zh/03', 'en/03']), new RegExp(`${locale}/03 does not have exactly the text of ${locale}/01`), text);
    assert.equal(bytes(), before);
    write(file, kept);
  }
  // Another title, and the line endings of another computer, leave the text as it was.
  write('boat/zh/03.md', '# 陌路\r\n\r\n甲。\r\n\r\n乙。\r\n');
  assert.deepEqual(publish('boat', ['zh/03', 'en/03'], '2026-01-02').book.editions.zh!.former, { '01': '03' });
  write('boat/zh/03.md', '# 陌路\n\n甲。\n\n丙。\n\n丁。\n');
  assert.equal(publish('boat', ['zh/03'], '2026-01-03').book.editions.zh!.corrected, '2026-01-03');
});

test('a chapter with a new number names the file that is still at the old one in the other language', t => {
  const { places, drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, '虚构的船', 'boat');
  mkdirSync(path.join(drafts, 'boat/en'));
  change('boat', { category: 'tales', title: { zh: '虚构的船', en: 'Invented Boat' } });
  for (const [file, text] of [['zh/01', '# 相逢\n\n甲。\n'], ['en/01', '# Boat\n\nHello.\n'], ['en/02', '# Storm\n\nRain.\n']]) write(`boat/${file}.md`, text);
  publish('boat', ['all', 'en/all'], '2026-01-01');
  applyChange(planWithdraw(places, 'boat', ['en/01'], '2026-01-02'));
  const rename = (from: string, to: string) => renameSync(path.join(drafts, 'boat', from), path.join(drafts, 'boat', to));
  rename('zh/01.md', 'zh/05.md');
  assert.throws(() => publish('boat', ['05']), /zh\/05\.md has the title of zh\/01\.md.*say so with moved in book\.json/);
  change('boat', { moved: { '01': '05' } });
  assert.throws(() => publish('boat', ['05']), /boat\/en\/01\.md is in the way.*Rename that file to 05\.md/);
  // Doing what it says is enough, and the withdrawn text stays private.
  rename('en/01.md', 'en/05.md');
  const { editions } = publish('boat', ['05'], '2026-01-03').book;
  assert.deepEqual([editions.zh!.former, editions.en!.former, editions.en!.entries.map(row => row.slug)], [{ '01': '05' }, { '01': null }, ['02']]);
});

test('02 and 002 are one chapter, and its address keeps the first spelling', t => {
  const { places, drafts, shelf, write, change, publish, bytes } = folders(t);
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  change('boat', { category: 'tales' });
  write('boat/en/02.md', '# Storm\n\nRain.\n');
  publish('boat', ['all'], '2026-01-01');
  const respelled = () => {
    renameSync(path.join(drafts, 'boat/en/02.md'), path.join(drafts, 'boat/en/002.md'));
    const before = bytes();
    for (const wanted of [['002'], ['2'], ['01'], ['002', 'restore'], ['details']]) {
      assert.throws(() => publish('boat', wanted), /chapter 2 is written as 02 and as 002/, wanted.join());
    }
    assert.equal(bytes(), before);
    renameSync(path.join(drafts, 'boat/en/002.md'), path.join(drafts, 'boat/en/02.md'));
  };
  respelled();
  applyChange(planWithdraw(places, 'boat', ['002'], '2026-01-02'));
  respelled();
  // On the command line any spelling of the number will do.
  assert.deepEqual(publish('boat', ['2', 'restore'], '2026-01-03').book.editions.en!.entries.map(row => row.slug), ['01', '02']);
  for (const fields of [{ places: { '002': 5 } }, { moved: { '002': '07' } }, { moved: { '09': '002' } }]) {
    change('boat', { places: undefined, moved: undefined, ...fields });
    assert.throws(() => publish('boat', ['02']), /chapter 2 is written as/, JSON.stringify(fields));
  }
  mkdirSync(path.join(shelf, 'boat/zh'));
  writeFileSync(path.join(shelf, 'boat/zh/002.md'), '# 风暴\n\n雨。\n');
  const file = path.join(shelf, 'boat/book.json'), book = JSON.parse(readFileSync(file, 'utf8'));
  writeFileSync(file, JSON.stringify({ ...book, title: { ...book.title, zh: '虚构的船' }, editions: { ...book.editions, zh: book.editions.en } }));
  assert.throws(() => readShelf(shelf), /chapter 2 is written as 002 and as 02/, 'in two languages as well');
});

// A small invented picture: a real PNG head, a remark that a drawing program could leave, and the end.
const chunk = (name: string, body: string) => {
  const size = Buffer.alloc(4);
  size.writeUInt32BE(body.length);
  return Buffer.concat([size, Buffer.from(name + body, 'latin1'), Buffer.alloc(4)]);
};
const png = (...parts: Buffer[]) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', 'x'.repeat(13)), ...parts, chunk('IDAT', 'x'), chunk('IEND', '')]);

test('publishing says what becomes public, takes nothing else along, and changes nothing when it fails', t => {
  const { places, drafts, shelf, write, change, publish, bytes } = folders(t);
  newBook(drafts, shelf, '虚构的船', 'boat');
  mkdirSync(path.join(drafts, 'boat/en'));
  write('boat/zh/01.md', '# 开船\n\n甲。\n');
  write('boat/zh/02.md', '# 还没写好\n\n乙。\n');
  write('boat/en/01.md', '# Sailing\n\nA.\n');
  write('boat/ideas.md', 'A private idea.');
  writeFileSync(path.join(drafts, 'boat/cover.png'), png(chunk('tEXt', 'Author\0Somebody Private')));
  const title = { zh: '虚构的船', en: 'Unready Boat' };
  change('boat', { category: 'tales', title, line: { zh: '一条虚构的船。' } });
  const plan = planPublish(places, 'boat', ['01'], '2026-01-01');
  const report = describePublish(plan, plan.draft);
  for (const line of [/address {2}\/zh\/books\/boat\//, /new {6}zh\/01.md {2}第 1 章 · 开船/, /title: zh “虚构的船”\n/, /line: zh “一条虚构的船。”/, /all-rights-reserved/, /cover.png/]) assert.match(report, line);
  assert.match(report, /Stays private: zh\/02 还没写好; en title “Unready Boat”; en\/01 Sailing/);
  assert.match(report, /Not taken:\n {2}boat\/ideas.md\n/);
  assert.match(report, /Chinese edition as 连载中, because finished in .*boat\/book\.json does not say/);
  assert.doesNotMatch(report, /Warning/);
  // The last word before the yes is what readers will see, and what they will miss.
  const shown = (fields: object, ...wanted: string[]) => {
    discardChange(plan);
    change('boat', fields);
    const other = planPublish(places, 'boat', wanted, '2026-01-01');
    const text = describePublish(other, other.draft);
    discardChange(other);
    return text;
  };
  assert.match(shown({ finished: true, line: { zh: ' ' } }, '01'), /as 连载中, because not every chapter is public\.\nWarning: line is empty in Chinese/);
  assert.match(shown({}, 'all'), /Chinese edition as 已完结\.\nWarning/);
  assert.match(leftToFill(path.join(drafts, 'boat'), { tales: { zh: '虚构', en: 'Invented' } }), /^Before you publish it, fill in .*boat\/book\.json:\n {2}line [^\n]*$/);
  change('boat', { finished: false, line: { zh: '一条虚构的船。' } });
  // A chapter whose name does not count is said, and with the name that would.
  for (const file of ['zh/1.md', 'zh/３ 靠岸.TXT', '04.md', 'Cover.webp']) write('boat/' + file, 'x');
  assert.deepEqual(notTaken(drafts), ['boat/04.md: a chapter belongs in boat/zh or boat/en', 'boat/Cover.webp: the name of a cover is cover.webp, .jpg or .png, or cover-zh and cover-en', 'boat/ideas.md',
    'boat/zh/1.md: the name of a chapter is 01.md. 01.md already is chapter 1, so keep one of them or use a free number', 'boat/zh/３ 靠岸.TXT: the name of a chapter is 03.txt']);
  for (const file of ['zh/1.md', 'zh/３ 靠岸.TXT', '04.md', 'Cover.webp']) rmSync(path.join(drafts, 'boat', file));
  discardChange(plan);
  assert.ok(!existsSync(path.join(shelf, 'boat')) && !existsSync(plan.candidate), 'without a yes nothing is written');
  publish('boat', ['01'], '2026-01-01');
  assert.doesNotMatch(readFileSync(path.join(shelf, 'boat/cover.png'), 'latin1'), /Private/);
  assert.doesNotMatch(readFileSync(path.join(shelf, 'boat/book.json'), 'utf8'), /Unready/);
  assert.deepEqual(readdirSync(path.join(shelf, 'boat')).sort(), ['book.json', 'cover.png', 'zh']);

  // Each of these fails late or early, and the public folder stays byte for byte what it was.
  const before = bytes();
  const fails = (what: () => unknown, message: RegExp) => { assert.throws(what, message); assert.equal(bytes(), before); };
  newBook(drafts, shelf, '另一条船', 'lamp');
  change('lamp', { category: 'tales', title: { zh: '虚构的船' } });
  change('boat', { title: { ...title, zh: '改过名字的船' } });
  fails(() => publish('lamp', ['01']), /two books have the same zh title, .+[\\/]\S+ and .+[\\/]lamp$/m);
  rmSync(path.join(drafts, 'lamp'), { recursive: true });
  const rights = { licence: 'all-rights-reserved', author: { zh: '虚构作者', en: 'Nobody Real' }, year: 2026 };
  for (const [fields, message] of [
    [{ internal: 'x' }, /unknown field "internal" in book.json/], [{ internal: undefined, rights: { ...rights, contract: 'x' } }, /unknown field "contract" in rights/],
    [{ rights: { ...rights, author: { ...rights.author, realName: 'x' } } }, /unknown field "realName" in rights.author/], [{ rights, line: { zh: '', fr: 'x' } }, /unknown field "fr" in line/],
  ] as const) {
    change('boat', fields);
    fails(() => publish('boat', ['02']), message);
  }
  change('boat', { line: {} });
  // A command that is killed in the middle leaves the old shelf aside. A build stops, and the next command puts it back.
  renameSync(shelf, path.join(places.work, 'shelf-before'));
  assert.throws(() => requireShelf(shelf, places.work), /was interrupted. Its last good copy is safe/);
  assert.ok(recoverShelf(shelf, places.work));
  assert.equal(bytes(), before);
  assert.deepEqual(readdirSync(places.work), []);
});

test('one command at a time changes the shelf, from its first look at it to the end', { timeout: 30_000 }, async t => {
  const { places, drafts, shelf, write, change, publish, bytes } = folders(t);
  for (const [id, tag] of [['boat', 'sea'], ['lamp', 'light']]) {
    newBook(drafts, shelf, 'Invented ' + id, id);
    change(id, { category: 'tales', tags: [tag] });
  }
  write('tags.json', '{ "sea": { "zh": "海", "en": "Sea" }, "light": { "zh": "灯", "en": "Light" } }');
  // Another process publishes the lamp. It has read the public shelf when it opens this pipe, and waits there for the private book.
  const file = path.join(drafts, 'lamp/book.json'), words = readFileSync(file);
  rmSync(file);
  execFileSync('mkfifo', [file]);
  const other = spawn(process.execPath, ['--input-type=module', '--eval', `
    import { applyChange, planPublish } from ${JSON.stringify(new URL('../scripts/shelf-change.ts', import.meta.url).href)};
    applyChange(planPublish(${JSON.stringify(places)}, 'lamp', ['01'], '2026-01-01'));`], { stdio: ['ignore', 'ignore', 'pipe'] });
  t.after(() => other.kill());
  let said = '';
  other.stderr.on('data', part => { said += part; });
  const ended = once(other, 'close');
  let pipe: number | undefined;
  while (pipe === undefined && other.exitCode === null) {
    // Without a reader this fails, so it succeeds exactly when the other process has got there.
    try { pipe = openSync(file, constants.O_WRONLY | constants.O_NONBLOCK); } catch { await setTimeout(10); }
  }
  assert.ok(pipe !== undefined, said);
  const before = bytes(), lock = path.join(places.work, 'lock'), busy = new RegExp(`shelf command, process ${other.pid}, is at work`);
  assert.throws(() => publish('boat', ['01'], '2026-01-01'), busy);
  assert.throws(() => planWithdraw(places, 'boat', ['all']), busy);
  assert.throws(() => recoverShelf(path.join(places.work, 'no-shelf'), places.work), busy);
  discardChange({ places, candidate: path.join(places.work, 'shelf-candidate'), lock: `${process.pid} another call` });
  assert.ok(readFileSync(lock, 'utf8').startsWith(other.pid + ' '), 'only its owner takes the lock away');
  assert.equal(bytes(), before);
  writeSync(pipe, words);
  closeSync(pipe);
  assert.deepEqual([(await ended)[0], said], [0, '']);
  rmSync(file);
  writeFileSync(file, words);
  publish('boat', ['01'], '2026-01-02');
  assert.deepEqual(Object.keys(readShelf(shelf).tags), ['light', 'sea'], 'neither change lost the other');
  // Nobody can tell here whether an old or unreadable lock still counts, so the author removes it.
  // A process number can come round again, so this one's own number proves nothing.
  for (const owner of ['', 'x', '999999', String(process.pid)]) {
    writeFileSync(lock, owner);
    assert.throws(() => publish('boat', ['details']), /If none is running, one was interrupted: delete .+lock and run this again/, owner);
    assert.throws(() => recoverShelf(path.join(places.work, 'no-shelf'), places.work), /at work on book\/shelf/, owner);
    assert.equal(readFileSync(lock, 'utf8'), owner);
  }
});

test('only the call that took the lock gives it back', t => {
  const { places, drafts, shelf, change, bytes } = folders(t), lock = path.join(places.work, 'lock');
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  change('boat', { category: 'tales' });
  const first = planPublish(places, 'boat', ['01']);
  discardChange(first);
  const second = planPublish(places, 'boat', ['01']), before = bytes(), held = readFileSync(lock, 'utf8');
  // The same process, and the same candidate folder, but an earlier call.
  discardChange(first);
  assert.throws(() => applyChange(first), /no longer holds the lock/);
  assert.throws(() => planPublish(places, 'boat', ['01']), /at work on book\/shelf/);
  assert.throws(() => recoverShelf(path.join(places.work, 'no-shelf'), places.work), /at work on book\/shelf/);
  assert.deepEqual([readFileSync(lock, 'utf8'), bytes()], [held, before]);
  applyChange(second);
  assert.deepEqual([existsSync(lock), readShelf(shelf).books.length], [false, 1]);
});

test('publishing builds the font of the shelf titles from the public ones alone', t => {
  const { places, drafts, shelf, change, bytes } = folders(t), file = path.join(shelf, 'titles.woff2');
  const publish = (id: string, words: string[], draw: Places['titleFont']) => applyChange(planPublish({ ...places, titleFont: draw }, id, words));
  for (const [id, title] of [['boat', '随便写鑫'], ['lamp', '随便写淼']]) {
    newBook(drafts, shelf, title, id);
    change(id, { category: 'tales' });
  }
  const seen: string[][] = [];
  publish('boat', ['01'], titles => { seen.push([...titles]); return null; });
  assert.deepEqual(seen, [['随便写鑫']]);
  assert.ok(!existsSync(file), 'no file without a character of its own');
  // Any other character in the file could come from a private title, so nothing at all is written.
  const before = bytes();
  assert.throws(() => publish('boat', ['details'], () => readFileSync(headingFontFile)), /titles.woff2 holds characters that no published title has/);
  assert.equal(bytes(), before);
  // The source font is only on the author's computer.
  const draw = titleFont();
  if (!draw) return;
  const characters = () => [...fontCharacters(readFileSync(file), Infinity)].sort().join('');
  publish('boat', ['details'], draw);
  assert.equal(characters(), '鑫');
  publish('lamp', ['01'], draw);
  assert.equal(characters(), '淼鑫');
  applyChange(planWithdraw({ ...places, titleFont: draw }, 'lamp', ['all']));
  assert.equal(characters(), '鑫');
});

test('the public folder refuses notes, hidden files, links and pictures that carry more than a picture', t => {
  const { drafts, shelf, change, publish } = folders(t);
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  change('boat', { category: 'tales' });
  publish('boat', ['01']);
  const folder = Symbol('a folder with a note in it');
  const refused = (name: string, content: string | Buffer | null | typeof folder, message: RegExp) => {
    const file = path.join(shelf, name);
    if (content === null) symlinkSync(path.join(drafts, 'boat/book.json'), file);
    else if (content === folder) { mkdirSync(file); writeFileSync(path.join(file, 'notes.md'), 'A private note.'); } else writeFileSync(file, content);
    assert.throws(() => readShelf(shelf), message, name);
    rmSync(file, { recursive: true });
  };
  refused('ideas.md', 'x', /ideas.md does not belong in book.shelf/);
  refused('.ideas', 'x', /.ideas does not belong/);
  refused('boat/.note', 'x', /.note does not belong here/);
  for (const name of ['boat/cover-en.jpg', 'boat/notes', 'boat/en/02.md', 'tags.json']) refused(name, folder, /does not belong|is not a chapter|tags.json is missing or is not valid/);
  refused('boat/zh', 'A private note.', /zh does not belong here/);
  refused('boat/zh', null, /zh does not belong here/);
  refused('boat/book-en.pdf', '%PDF-1.7', /book-en.pdf does not belong here/);
  refused('boat/en/.02.md.swp', 'x', /is not a chapter/);
  refused('boat/en/02.md', null, /is not a chapter/);
  refused('boat/en/02.md', '# Two\n\n<!-- remember to change this -->\n', /Unsupported or unsafe Markdown/);
  refused('boat/cover.png', 'A private note.', /not a complete webp, jpg or png picture/);
  refused('boat/cover.webp', png(), /is a png picture under another name/);
  refused('boat/cover.png', png(chunk('eXIf', 'x')), /carries more than its picture: eXIf/);
  refused('boat/cover.png', Buffer.concat([png(), Buffer.from('hidden')]), /data after the picture/);
  writeFileSync(path.join(shelf, 'boat/cover.png'), png());
  assert.equal(readShelf(shelf).books.length, 1);
});

test('one manuscript file becomes a private book, split at its headings', t => {
  const { places: { drafts, shelf, work } } = folders(t);
  const inbox = path.join(work, 'inbox');
  mkdirSync(path.join(inbox, 'word'), { recursive: true });
  const read = (name: string, content: string | Buffer) => {
    writeFileSync(path.join(inbox, name), content);
    return readManuscript(path.join(inbox, name), '虚构的雾');
  };
  const split = ({ chapters }: ReturnType<typeof readManuscript>) => chapters.map(({ file, title }) => file + ' ' + title);

  const text = read('a.txt', '写在前面。\r\n第一章 起雾\r\n　　雾来了 *真的*。\r\n第一章的事以后再说。\r\n第二十章：靠岸\r\n船到了。\r\n番外\r\n灯。\r\n');
  assert.deepEqual(split(text), ['00.txt 序', '01.txt 起雾', '02.txt 靠岸', '03.txt 番外']);
  assert.match(text.warnings.join(), /before the first heading becomes the preface[^]*第二十章：靠岸 becomes chapter 2/);
  const book = { drafts, shelf, title: '虚构的雾', address: 'fog', ...text };
  assert.match(describeImport(book), /01.txt {2}起雾 {2}\d+ characters {2}雾来了/);
  assert.ok(!existsSync(drafts), 'showing the split writes nothing');
  writeImport(book);
  assert.match(readFileSync(path.join(drafts, 'fog/zh/01.txt'), 'utf8'), /雾来了 \*真的\*。\n第一章的事以后再说。/);
  assert.throws(() => writeImport(book), /already exists/);
  assert.deepEqual(readdirSync(drafts), ['fog']);

  const markdown = '# Invented Fog\n\n## Chapter 1: Mist\n\nIt *came*.\n\n```\n## Not a chapter\n```\n\n### At night\n\nLight.\n\n## Chapter 2: Shore\n\nLand.\n';
  const chapters = read('b.md', markdown);
  assert.deepEqual(split(chapters), ['01.md Mist', '02.md Shore']);
  assert.match(chapters.chapters[0].content, /^# Mist\n\nIt \*came\*[^]*## Not a chapter[^]*\n## At night\n/);
  for (const [content, message] of [
    ['# One\n\nA.\n\n# One\n\nB.\n', /Two chapters have the title One/], ['# One\n\n# Two\n\nB.\n', /One has no text/], ['Only words.\n', /No heading was found/],
    ['# One\n\n![](here.png)\n', /Line 3 shows the picture here.png/], ['# One\n\n![x](https://example.com/a.png)\n', /Line 3 shows the picture https/],
    ['# One\n\n```\n# Two\n', /never closed/], ['# One\n\nTwo\n---\n', /Line 4 underlines/],
  ] as const) assert.throws(() => read('c.md', content), message);

  // Word names its heading styles differently in every language, so the level comes from the style itself.
  const paragraph = (words: string, style = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr><w:r><w:t>${words}</w:t></w:r></w:p>`;
  const word = (body: string) => {
    writeFileSync(path.join(inbox, 'word/document.xml'), `<w:document><w:body>${body}</w:body></w:document>`);
    writeFileSync(path.join(inbox, 'word/styles.xml'), '<w:styles><w:style w:type="paragraph" w:styleId="line"><w:name w:val="Scene"/><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="auto"/></w:pBdr></w:pPr></w:style><w:style w:type="paragraph" w:styleId="a1"><w:name w:val="标题 一"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="a3"><w:name w:val="Title"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>');
    rmSync(path.join(inbox, 'd.docx'), { force: true });
    execFileSync('zip', ['-qr', 'd.docx', 'word'], { cwd: inbox });
    return readManuscript(path.join(inbox, 'd.docx'), '虚构的雾');
  };
  const styled = word(paragraph('起雾', 'a1') + paragraph('甲 &amp; 乙。') + '<w:p><w:r><w:rPr><w:vanish/></w:rPr><w:t>别给人看</w:t></w:r></w:p>' + paragraph('靠岸', 'a1') + paragraph('丙。'));
  assert.deepEqual(styled.chapters.map(({ content }) => content), ['起雾\n甲 & 乙。\n', '靠岸\n丙。\n']);
  assert.match(styled.warnings.join(), /1 pieces of hidden text/);
  // Smaller headings make the chapter Markdown, where the marks of a break would be escaped like any other.
  const centred = '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>＊　＊　＊</w:t></w:r></w:p>';
  assert.equal(word(paragraph('起雾', 'a1') + '<w:p><w:pPr><w:outlineLvl w:val="1"/></w:pPr><w:r><w:t>夜里</w:t></w:r></w:p>' + paragraph('甲。') + centred + paragraph('* * *') + paragraph('——')).chapters[0].content,
    '# 起雾\n\n## 夜里\n\n甲。\n\n***\n\n***\n\n——\n');
  assert.deepEqual(split(word(paragraph('第一章') + paragraph('甲。') + paragraph('第二章') + paragraph('乙。'))), ['01.txt 第一章', '02.txt 第二章']);
  // Word turns *** or --- and Enter into the border of a paragraph, and inserts a horizontal line as a shape.
  const side = (name: string, value = 'dotted') => `<w:${name} w:val="${value}" w:sz="24" w:space="1" w:color="auto"/>`;
  const bordered = (words: string, sides: string, before = '') => `<w:p w:rsidR="00A1"><w:pPr>${before}<w:pBdr>${sides}</w:pBdr></w:pPr>${words && `<w:r><w:t>${words}</w:t></w:r>`}</w:p>`;
  const below = side('bottom'), heading = '<w:pStyle w:val="a1"/>', box = ['top', 'left', 'bottom', 'right'].map(name => side(name, 'single')).join('');
  const shape = '<w:p><w:r><w:pict w14:anchorId="1A2B3C4D"><v:rect id="_x0000_i1025" style="width:0;height:1.5pt" o:hralign="center" o:hrstd="t" o:hr="t" fillcolor="#a0a0a0" stroked="f"/></w:pict></w:r></w:p>';
  const lines = (...body: string[]) => {
    const { chapters: [{ content, breaks }, ...others], warnings } = word(paragraph('起雾', 'a1') + body.join('') + paragraph('靠岸', 'a1') + paragraph('丙。'));
    assert.deepEqual([others.length, breaks], [1, content.split(/\*{3}|＊{3}/).length - 1]);
    return [content.trim().split('\n').slice(1).join(' '), ...warnings].join(' | ');
  };
  const [a, b] = ['甲。', '乙。'].map(words => paragraph(words));
  for (const [body, expected] of [
    [[bordered('甲。', below), b], '甲。 *** 乙。'], [[a, bordered('', below), b], '甲。 *** 乙。'], [[a, bordered('乙。', side('top'))], '甲。 *** 乙。'], [[a, shape, b], '甲。 *** 乙。'],
    [[bordered('甲。', below), bordered('', side('top')), shape, paragraph('＊＊＊'), b], '甲。 ＊＊＊ 乙。'],
    // Word draws one line for neighbours with the same border, but an empty paragraph between them parts them.
    [[bordered('甲。', below), bordered('乙。', below), a], '甲。 乙。 *** 甲。'], [[bordered('甲。', below), '<w:p w:rsidR="00A1"/>', bordered('乙。', below), a], '甲。 *** 乙。 *** 甲。'],
    [[shape, bordered('甲。', side('top')), bordered('乙。', below)], '甲。 乙。'],
    [[paragraph('甲。', 'line'), b], '甲。 *** 乙。'], [[bordered('甲。', side('bottom', 'nil'), '<w:pStyle w:val="line"/>'), b], '甲。 乙。'],
    [[a, '<w:p><w:pPr><w:pPrChange w:id="1" w:author="x"><w:pPr><w:pBdr>' + below + '</w:pBdr></w:pPr></w:pPrChange></w:pPr><w:r><w:t>乙。</w:t></w:r></w:p>', a], '甲。 乙。 甲。'],
    [[a, bordered('框。', box), bordered('框。', box), b], '甲。 框。 框。 乙。 | Not taken over: 1 frames drawn around text. The text is there, and a frame is no break'],
  ] as const) assert.equal(lines(...body), expected);
  const underlined = word(bordered('虚构的雾', below) + bordered('作者：虚构作者', side('bottom', 'single')) + bordered('起雾', below, heading) + bordered('甲。', below) + b + bordered('靠岸', below, heading) + paragraph('丙。'));
  assert.deepEqual(underlined.chapters.map(({ content }) => content), ['起雾\n甲。\n***\n乙。\n', '靠岸\n丙。\n'], 'the line below a heading or the book’s title is no break');
  assert.match(describeImport({ ...book, ...underlined }), /2 texts, 1 break between scenes\n {2}01.txt {2}起雾 {2}4 characters, 1 break between scenes {2}甲/);
  // The title and the author of the book are no preface, in the Title style or as plain lines. Any other words there are.
  const titled = word(paragraph('另一个书名', 'a3') + paragraph('作者：虚构作者') + paragraph('起雾', 'a1') + paragraph('甲。') + paragraph('靠岸', 'a1') + paragraph('乙。'));
  assert.deepEqual([split(titled), titled.warnings], [['01.txt 起雾', '02.txt 靠岸'], ['Left out: 另一个书名 / 作者：虚构作者, which only names the book or its author']]);
  assert.deepEqual(split(word(paragraph('第一章', 'a3') + paragraph('甲。') + paragraph('第二章', 'a3') + paragraph('乙。'))), ['01.txt 第一章', '02.txt 第二章'], 'a style used twice is no book title');
  assert.deepEqual(split(read('e.txt', '《虚构的雾》\n虚构作者 著\n第一章 起雾\n甲。\n')), ['01.txt 起雾']);
  assert.match(read('e.txt', '虚构的雾\n文章从这里说起。\n第一章 起雾\n甲。\n').chapters[0].content, /^序\n文章从这里说起。\n$/);
  assert.deepEqual(split(read('e.md', '# 虚构的雾\n\n甲。\n')), ['01.md 虚构的雾'], 'a story keeps its own title');
  assert.throws(() => word(paragraph('起雾', 'a1') + '<w:p><w:r><w:drawing/></w:r></w:p>'), /holds pictures/);
});

test('withdrawing takes the text back, keeps the number, and says what Git still holds', t => {
  const { places, drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, '虚构的雾', 'fog');
  mkdirSync(path.join(drafts, 'fog/en'));
  for (const chapter of ['01', '02']) write(`fog/zh/${chapter}.md`, `# 第 ${chapter} 篇\n\n暗号 ${chapter}。\n`);
  write('fog/en/01.md', '# One\n\nA.\n');
  writeFileSync(path.join(drafts, 'fog/cover.png'), png());
  change('fog', { category: 'tales', title: { zh: '虚构的雾', en: 'Invented Fog' }, line: { zh: '一句话。', en: 'A line.' } });
  publish('fog', ['all', 'en/01'], '2026-01-01');
  change('fog', { moved: { '01': '03' }, places: { '03': 1 } });
  renameSync(path.join(drafts, 'fog/zh/01.md'), path.join(drafts, 'fog/zh/03.md'));
  renameSync(path.join(drafts, 'fog/en/01.md'), path.join(drafts, 'fog/en/03.md'));
  const published = publish('fog', ['zh/03', 'en/03'], '2026-01-02').book.editions.zh!;

  assert.throws(() => planWithdraw(places, 'fog', []), /Say what/);
  assert.throws(() => planWithdraw(places, 'fog', ['09']), /no published 09/);
  const withdraw = (...wanted: string[]) => {
    const plan = planWithdraw(places, 'fog', wanted, '2026-02-01'), report = describeWithdraw(plan);
    applyChange(plan);
    return report;
  };
  // A moved address leads to the withdrawn chapter's notice, and the number stays taken.
  assert.match(withdraw('zh/03'), /removed {2}zh\/03.md[^]*stays in the Git history of a public repository, and in every copy/);
  const [book] = readShelf(shelf).books;
  assert.deepEqual([book.editions.zh!.entries.map(row => row.slug), book.editions.zh!.former], [['02'], { '01': null, '03': null }]);
  // The same text comes back only when the author says so. Its old links and saved places then work again.
  assert.throws(() => publish('fog', ['zh/03']), /was withdrawn[^]*publish fog zh\/03 restore/);
  assert.throws(() => publish('fog', ['zh/02', 'restore']), /zh\/02 was not withdrawn/);
  const plan = planPublish(places, 'fog', ['all', 'restore'], '2026-02-03');
  assert.match(describePublish(plan, plan.draft), /returns {2}zh\/03.md[^]*only you can tell/);
  applyChange(plan);
  const back = plan.book.editions.zh!;
  assert.deepEqual([back.entries.map(row => [row.slug, row.sha256]), back.former], [published.entries.map(row => [row.slug, row.sha256]), { '01': '03' }]);
  assert.deepEqual([plan.book.file.editions!.zh!.withdrawn, back.published, back.latestChapter, back.corrected], [undefined, published.published, published.latestChapter, '2026-02-03']);
  withdraw('zh/03');
  assert.doesNotMatch(withdraw('en/03'), /the shelf closes/);
  assert.deepEqual(readdirSync(path.join(shelf, 'fog')).sort(), ['book.json', 'cover.png', 'zh']);

  assert.match(withdraw('all'), /last book, so the shelf closes/);
  const left = readShelf(shelf);
  assert.deepEqual([readdirSync(path.join(shelf, 'fog')), readableBooks(left), shelfList('zh', left).books], [['book.json'], [], []]);
  assert.doesNotMatch(readFileSync(path.join(shelf, 'fog/book.json'), 'utf8'), /一句话|A line|暗号/);
  assert.deepEqual(new Set(shelfNotices(left).map(({ locale, book: { title } }) => locale + ' ' + title)), new Set(['zh 虚构的雾', 'en Invented Fog']));
  assert.ok(existsSync(path.join(drafts, 'fog/zh/03.md')), 'the private copy stays');
});

test('a language without a public text takes nothing new from the private book', t => {
  const { places, drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, '虚构的船', 'boat');
  mkdirSync(path.join(drafts, 'boat/en'));
  write('boat/zh/01.md', '# 开船\n\n甲。\n');
  write('boat/zh/02.md', '# 靠岸\n\n乙。\n');
  write('boat/en/01.md', '# Sailing\n\nA.\n');
  const words = (en: string) => ({ title: { zh: '虚构的船', en: 'Title ' + en }, line: { zh: '一句。', en: 'Line ' + en }, note: { zh: '说明。', en: 'Note ' + en }, credit: { zh: '译自虚构的书', en: 'Credit ' + en } });
  change('boat', { category: 'tales', origin: 'translation', ...words('first') });
  writeFileSync(path.join(drafts, 'boat/cover-en.png'), png());
  publish('boat', ['zh/01', 'en/01'], '2026-01-01');
  applyChange(planWithdraw(places, 'boat', ['en/all'], '2026-01-02'));
  /** Every word that such a command would leave in the public folder, file names included. */
  const candidate = (...wanted: string[]) => {
    const plan = planPublish(places, 'boat', wanted, '2026-01-03');
    discardChange(plan);
    return [...plan.after].map(([name, file]) => name + '\n' + file).join('\n');
  };
  assert.doesNotMatch(readFileSync(path.join(shelf, 'boat/book.json'), 'utf8'), /(?:Line|Note|Credit) first/);
  change('boat', words('SECRET'));
  const plan = planPublish(places, 'boat', ['details']), report = describePublish(plan, plan.draft).split('Stays private:');
  discardChange(plan);
  assert.doesNotMatch(report[0], /SECRET/);
  assert.match(report[1], /en title “Title SECRET”/);
  for (const wanted of ['details', 'zh/02']) {
    assert.doesNotMatch(candidate(wanted), /SECRET|cover-en/, wanted);
    assert.match(candidate(wanted), /"en": "Title first"/, 'the notice keeps the title that was public');
  }
  // Once it can be read again, it has its new words. Taken back once more, it keeps only the title.
  publish('boat', ['en/01', 'restore'], '2026-01-04');
  assert.match(candidate('details'), /Title SECRET[^]*Line SECRET/);
  applyChange(planWithdraw(places, 'boat', ['en/all'], '2026-01-05'));
  change('boat', words('LATER'));
  assert.doesNotMatch(candidate('details'), /LATER|(?:Line|Note|Credit) SECRET/);
  // A source that is only named in a private language does not come along by itself.
  change('boat', { credit: { en: 'Credit LATER' } });
  assert.throws(() => candidate('details'), /names its source only in en[^]*credit in zh/);
});

test('a finished book is not finished for readers while one of its chapters is withdrawn', t => {
  const { places, drafts, shelf, write, change, publish } = folders(t);
  newBook(drafts, shelf, '虚构的湖', 'lake');
  for (const chapter of ['01', '02', '03']) write(`lake/zh/${chapter}.md`, `# 第 ${chapter} 篇\n\n暗号 ${chapter}。\n`);
  change('lake', { category: 'tales', finished: true });
  const state = () => { const [{ file, editions: { zh } }] = readShelf(shelf).books; return [file.finished, zh!.finished, zh!.missing]; };
  const written = { zh: true };
  publish('lake', ['all']);
  assert.deepEqual(state(), [written, true, 0]);
  const plan = planWithdraw(places, 'lake', ['03']);
  assert.match(describeWithdraw(plan), /Chinese: Written to the end, 1 chapter missing for now/);
  applyChange(plan);
  assert.deepEqual(state(), [written, false, 1], 'the author still wrote it to the end');
  for (const wanted of ['details', '01']) {
    publish('lake', [wanted]);
    assert.deepEqual(state(), [written, false, 1], wanted);
  }
  applyChange(planWithdraw(places, 'lake', ['02']));
  assert.deepEqual(state(), [written, false, 2]);
  publish('lake', ['all', 'restore']);
  assert.deepEqual(state(), [written, true, 0]);
  // A chapter that never came out is not missing: the book is still coming out. One that the author deleted is due no more.
  write('lake/zh/04.md', '# 第 04 篇\n\n暗号。\n');
  applyChange(planWithdraw(places, 'lake', ['02']));
  publish('lake', ['details']);
  assert.deepEqual(state(), [written, false, 0]);
  for (const chapter of ['02', '04']) rmSync(path.join(drafts, `lake/zh/${chapter}.md`));
  publish('lake', ['details']);
  assert.deepEqual(state(), [written, true, 0]);
});

test('the shelf opens with its first public book and closes with its last', t => {
  const { drafts, shelf, change, publish } = folders(t);
  const open = () => { const read = readShelf(shelf); return [readableBooks(read).length, shelfList('zh', read).books.length, shelfNotices(read).length]; };
  newBook(drafts, shelf, 'Invented Boat', 'boat');
  assert.deepEqual(open(), [0, 0, 0], 'a private book opens nothing');
  change('boat', { category: 'tales' });
  publish('boat', ['01']);
  assert.deepEqual(open(), [1, 1, 0], 'one book in English is enough, on the Chinese page too');
  // A private folder that was copied by hand has no record of publishing.
  mkdirSync(path.join(shelf, 'lamp/en'), { recursive: true });
  writeFileSync(path.join(shelf, 'lamp/book.json'), readFileSync(path.join(drafts, 'boat/book.json')));
  writeFileSync(path.join(shelf, 'lamp/en/01.md'), '# One\n\nPrivate.\n');
  assert.throws(() => readShelf(shelf), /"lamp": nothing says that it was published/);
  rmSync(path.join(shelf, 'lamp'), { recursive: true });
  rmSync(path.join(shelf, 'boat'), { recursive: true });
  assert.deepEqual(open(), [0, 0, 0]);
});

test('a book that is unclear about its rights, dates or category stops the build', t => {
  const { drafts, shelf, change } = folders(t);
  const { id } = newBook(drafts, shelf, 'Invented Boat');
  const rights = { licence: 'all-rights-reserved', author: { zh: '虚构作者', en: 'Nobody Real' }, year: 2026 };
  const read = () => readShelf(drafts, { open: false });
  for (const wrong of [undefined, {}, { ...rights, licence: undefined }, { ...rights, licence: 'free' }, { ...rights, author: {} }, { ...rights, year: '2026' }]) {
    change(id, { rights: wrong });
    assert.throws(read, /"invented-boat": rights/);
  }
  change(id, { rights, category: 'tales' });
  assert.throws(read, /not in categories.json/);
  change(id, { category: null });
  assert.equal(read().books[0].rights.licence.url, null, 'never the books’ licence');
  change(id, { editions: { en: { complete: true, published: '2026-01-01', latestChapter: '2025-01-01' } } });
  assert.throws(read, /unknown field "editions"/, 'only publishing writes the record');
  assert.throws(() => readShelf(drafts), /a date is wrong/);
  change(id, { editions: { en: { complete: true, published: '2026-01-01', latestChapter: '2026-01-01' } } });
  assert.throws(() => readShelf(drafts), /needs a category/);
});

test('plain text keeps its characters and its paragraphs', () => {
  assert.equal(plainTextToMarkdown('虚构的渡口\r\n\r\n　　第一段 *星号*\r\n1. 不是列表\n***\n'),
    '# 虚构的渡口\n\n第一段 \\*星号\\*\n\n1\\. 不是列表\n\n***');
  for (const line of ['＊　＊　＊', '***', '* * *', '-----', '－－－', '— — —', '———', '※※※', '☆ ☆ ☆', '★★★', '◇　◇　◇', '◆◆◆', '···', '・・・', '• • • •']) assert.ok(isSceneBreak(line), line);
  for (const line of ['——', '— —', '……', '………', '**', '＊　＊', '*＊*', '——嗯。', '＊注＊＊', '- - x -', '……——']) assert.ok(!isSceneBreak(line), line);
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
  const { drafts, shelf, write, change, publish } = folders(t);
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
    assert.throws(() => readShelf(drafts, { open: false, names: readShelf(shelf) }), message);
  }
  const text = { zh: '秘密说明', en: 'Quiet storms' };
  change('invented-boat', { category: 'tales', tags: ['pirates'], series: { id: 'harbour', place: 2 }, origin: 'continuation', credit: { en: 'After an invented writer' }, note: text });
  // Topics are marked in the shelf's own list, and publishing a book does not unmark one.
  assert.throws(() => addTag(drafts, shelf, ['raiders', '海盗', 'Raiders']), /already a tag pirates/);
  addTag(drafts, shelf, ['moving', '搬家', 'Moving house']);
  assert.deepEqual(countNames(drafts, shelf).tags.map(({ key, books, topic }) => [key, books, topic]), [['pirates', 1, false], ['secret-idea', 1, false], ['moving', 0, false]]);
  writeFileSync(path.join(shelf, 'tags.json'), '{ "pirates": { "zh": "海盗", "en": "Pirates", "topic": true } }');
  publish('invented-boat', ['01'], '2026-01-01');
  const everything = ['tags.json', 'series.json', 'invented-boat/book.json'].map(file => readFileSync(path.join(shelf, file), 'utf8')).join();
  assert.match(everything, /海盗[^]*虚构港[^]*After an invented writer[^]*Quiet storms/);
  assert.doesNotMatch(everything, /secret|秘密/i);

  // A later tag reaches the published book without another chapter. A public name stays as it is.
  write('tags.json', '{ "pirates": { "zh": "海上", "en": "At sea" } }');
  assert.throws(() => publish('invented-boat', ['details']), /"pirates" already has a public name, 海盗 \/ Pirates/);
  write('tags.json', '{ "ghosts": { "zh": "鬼怪", "en": "Ghosts", "topic": true } }');
  assert.throws(() => publish('invented-boat', ['details']), /only book.shelf.tags.json marks a topic/);
  write('tags.json', '{ "ghosts": { "zh": "鬼怪", "en": "Ghosts" }, "secret-idea": { "zh": "秘密点子", "en": "Secret idea" } }');
  change('invented-boat', { tags: ['ghosts', 'pirates'], category: 'essays' });
  assert.deepEqual(publish('invented-boat', ['details'], '2026-02-01').files, ['~ invented-boat/book.json', '~ tags.json']);
  const { tags, topics, books: [row] } = shelfList('en', readShelf(shelf));
  assert.deepEqual([tags, topics, row.tags, row.category], [{ pirates: 'Pirates', ghosts: 'Ghosts' }, ['pirates'], ['ghosts', 'pirates'], 'essays']);
  const edition = rowEdition(row, 'zh');
  assert.deepEqual(edition, { ...edition, language: 'en', credit: 'After an invented writer', note: 'Quiet storms', chapters: 1, finished: false, missing: 0, minutes: 1 });
  write('tags.json', '{ "buccaneers": { "zh": "海盗", "en": "Buccaneers" } }');
  assert.throws(() => readShelf(drafts, { open: false, names: readShelf(shelf) }), /"buccaneers" and "pirates" have the same name/);
});

test('a new category, tag or name moves no address, reading place or bookmark', t => {
  const { drafts, shelf, write, change } = folders(t);
  newBook(drafts, shelf, 'Invented Boat');
  // Addresses come from the folder and the file. Places and bookmarks are kept under the ID and the text's digest.
  const kept = () => {
    const names = readShelf(shelf), books = readShelf(drafts, { open: false, names }).books;
    const [row] = shelfList('en', { ...names, books }).books;
    return { id: row.id, home: row.editions.en!.home, chapters: books[0].editions.en!.entries.map(({ slug, sha256, label, bookId }) => ({ slug, sha256, label, bookId })) };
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
type Fields = Partial<Omit<ShelfRow, 'editions'>>;
const edition = (id: string, title: string, day: string, fields: Partial<RowEdition> = {}): RowEdition => ({
  language: 'zh', title, line: null, author: '虚构作者', home: `/zh/books/${id}/`, cover: null, credit: null, note: null,
  chapters: 1, length: 10, minutes: 1, finished: false, missing: 0, published: day, latestChapter: day, corrected: null, ...fields,
});
const row = (id: string, fields: Fields, editions: ShelfRow['editions']) => ({ category: 'novels', tags: [], series: null, origin: 'original', ...fields, id, editions }) as ShelfRow;
const list: ShelfList = { locale: 'zh', ...names, books: [
  row('ship', { tags: ['space'], series: { id: 'stars', place: 2 } }, { zh: edition('ship', '飞船晚点四十年', '2026-01-05') }),
  // Corrected long after its last chapter: that is no reason to come first.
  row('moon', { tags: ['space', 'home'], series: { id: 'stars', place: 1 } }, { zh: edition('moon', '月亮的背面', '2026-01-01', { finished: true, latestChapter: '2026-01-04', corrected: '2026-06-01' }) }),
  row('soup', { category: 'essays', tags: ['home'] }, {
    zh: edition('soup', '一碗汤的早晨', '2026-01-03', { line: '船到桥头的那天。', finished: true, chapters: 9 }),
    en: edition('soup', 'A Morning Start of Soup', '2026-03-01', { language: 'en', home: '/books/soup/' }),
  }),
  row('walk', { category: 'essays' }, { zh: edition('walk', '我的散步', '2026-01-02') }),
] };
const ids = (books: readonly { id: string }[]) => books.map(book => book.id);

test('the shelf sorts and filters together, and a filter by language shows and counts that edition', () => {
  assert.deepEqual(Object.values(readShelf(shelfDirectory).categories).map(({ zh }) => zh), ['长篇', '短篇', '随笔']);
  assert.deepEqual([ids(sortShelf(list.books, 'zh')), ids(sortShelf(list.books, 'zh', 'newest'))], [['ship', 'moon', 'soup', 'walk'], ['ship', 'soup', 'walk', 'moon']]);
  assert.deepEqual(shelfByCategory('zh', { ...list, books: sortShelf(list.books, 'zh') }).map(({ name, books }) => [name, ids(books)]), [['长篇', ['ship', 'moon']], ['随笔', ['soup', 'walk']]]);
  assert.deepEqual(ids(filterShelf(list, { category: 'novels', status: 'ongoing', tag: 'space', language: 'zh' })), ['ship']);
  // The Chinese edition is finished and the English one is not.
  const [soup] = filterShelf(list, { language: 'en', status: 'ongoing' });
  assert.deepEqual([rowEdition(soup, 'zh', 'en').home, rowEdition(soup, 'zh', 'en').chapters, rowEdition(soup, 'zh').home, rowEdition(soup, 'en').home], ['/books/soup/', 1, '/zh/books/soup/', '/books/soup/']);
  assert.deepEqual([ids(filterShelf(list, { language: 'en', status: 'finished' })), ids(filterShelf({ ...list, locale: 'en' }, { status: 'finished' }))], [[], ['moon']]);
  assert.deepEqual([ids(filterShelf(list, { series: 'stars' }, 'newest')), shelfOrders({ series: 'stars' }), shelfOrders({})], [['moon', 'ship'], [], ['updated', 'newest']]);
});

test('filters count what the list shows, and keep a chosen option that finds nothing', () => {
  const counts = (...given: Parameters<typeof filterOptions>) =>
    Object.fromEntries(Object.entries(filterOptions(...given)).map(([kind, options]) => [kind, options.map(({ id, books, chosen }) => (chosen ? '*' : '') + id + ' ' + books)]));
  assert.deepEqual(counts(list, { category: 'essays' }), { category: ['novels 2', '*essays 2'], status: ['ongoing 1', 'finished 1'], tag: ['home 1'], language: ['zh 2', 'en 1'], series: [] });
  assert.deepEqual(counts(list, { language: 'en' }).status, ['ongoing 1'], 'the state of the English edition');
  assert.deepEqual(counts(list, { category: 'novels' }, '汤'), { category: ['*novels 0', 'essays 1'], status: [], tag: [], language: [], series: [] });
  // Written to the end, but a chapter was withdrawn: it promises neither the whole text nor more to come.
  const fog = row('fog', { category: 'essays' }, { zh: edition('fog', '雾', '2026-01-06', { missing: 1 }) }), more = { ...list, books: [...list.books, fog] };
  assert.deepEqual([ids(filterShelf(more))[0], ...(['ongoing', 'finished'] as const).map(status => ids(filterShelf(more, { status })))], ['fog', ['ship', 'walk'], ['moon', 'soup']]);
  assert.deepEqual([counts(more, {}).status, counts(more, {}).category], [['ongoing 2', 'finished 2'], ['novels 2', 'essays 3']]);
  // A free tag and a series are never offered. Once a link has chosen one, it can be taken back.
  assert.deepEqual(counts({ ...list, topics: ['space'] }, { tag: 'home', series: 'stars' }).tag, ['space 2', '*home 1']);
  assert.deepEqual(counts(list, { series: 'stars' }).series, ['*stars 2']);
});

test('the address keeps the search, the filters, the order and how much is shown', () => {
  const long = { ...list, books: Array.from({ length: 60 }, (_, index) => ({ ...list.books[0], id: 'b' + index }) as ShelfRow) };
  const view = { filter: { category: 'novels', status: 'finished', tag: 'space', language: 'zh' }, query: '飞船 & 月亮', order: 'newest', shown: 48 } as const;
  assert.equal(shelfAddress(view), '?q=%E9%A3%9E%E8%88%B9+%26+%E6%9C%88%E4%BA%AE&category=novels&status=finished&tag=space&language=zh&order=newest&shown=48');
  assert.deepEqual(readShelfAddress(shelfAddress(view), long), view);
  assert.deepEqual(readShelfAddress('?series=stars&order=newest&shown=999', long), { filter: { series: 'stars' }, query: '', order: 'updated', shown: 60 });
  assert.equal(shelfAddress({ filter: { series: 'stars' }, order: 'newest' }), '?series=stars');
  const plain = { filter: {}, query: '', order: 'updated', shown: booksPerBatch } as const;
  assert.equal(shelfAddress(plain), '');
  for (const wrong of ['?tag=gone&status=&order=best&language=fr&toString=1&shown=-5', '?shown=1.5&q=%20', '?shown=abc']) assert.deepEqual(readShelfAddress(wrong, list), plain);
});

test('a series, similar books and more of a topic are three different lists', () => {
  const [ship, moon, soup, walk] = list.books;
  const third = row('dawn', { series: { id: 'stars', place: 3 }, tags: ['sea'] }, { zh: edition('dawn', '黎明', '2026-01-06') });
  const raid = row('raid', { tags: ['sea', 'space'] }, { zh: edition('raid', '夜航', '2026-01-07') });
  const more = { ...list, books: [...list.books, third, raid] };
  assert.deepEqual([ids(seriesBooks(ship, more)), ids(seriesBooks(walk, more))], [['dawn', 'moon'], []], 'the next volume first');
  assert.deepEqual(similarBooks(third, more).map(({ book, tags }) => [book.id, tags]), [['raid', ['sea']]]);
  for (const book of [ship, soup, walk]) assert.deepEqual(similarBooks(book, more), [], 'a topic, a series or a category alone is not similar');
  assert.deepEqual(moreOfTopics(moon, more).map(({ topic, books }) => [topic, ids(books)]), [['space', ['raid', 'ship']], ['home', ['soup']]]);
});

test('a search matches whole English words, and suggestions say which part they share', () => {
  const search = (query: string, books = list.books) => {
    const { loosened, matches } = searchShelf({ ...list, books }, query);
    return [loosened, ...matches.map(({ book, reasons }) => [book.id, ...reasons.map(({ field, matched }) => field + ':' + matched.join('+'))].join(' '))];
  };
  assert.deepEqual(search('《飞船》'), [false, 'ship title:飞船']);
  assert.deepEqual(search('morning soup'), [false, 'soup title:morning+soup']);
  assert.deepEqual(search('art'), [true], '"art" is not in "Start"');
  assert.deepEqual(search('海盗船'), [true, 'ship title:船'], 'one character in a description is chance');
  const pirates = row('raid', { tags: ['sea'] }, { zh: edition('raid', '夜航', '2026-01-01') });
  assert.deepEqual(search('海盗船', [...list.books, pirates]), [true, 'raid tag:海盗', 'ship title:船']);
  assert.deepEqual(search('科幻小说'), [true, 'ship tag:科幻', 'moon tag:科幻']);
  assert.deepEqual(search('随笔'), [true, 'soup category:随笔', 'walk category:随笔']);
  assert.deepEqual(search('桥头'), [true, 'soup line:桥头']);
  assert.deepEqual(search('soups'), [true, 'soup title:soup']);
  // One character of a category, a series or a tag says nothing.
  for (const nothing of ['火车', '了不', 'xy', 'the oup', '笔', '虚', '幻']) assert.deepEqual(search(nothing), [true]);
  assert.deepEqual(search(' 。'), [false]);
  const many = Array.from({ length: 30 }, (_, index) => row('b' + index, {}, { zh: edition('b' + index, `第${index}条船`, '2026-01-01') }));
  assert.deepEqual(search('海盗船', many), [true], 'a character that many titles have finds nothing on its own');
});
