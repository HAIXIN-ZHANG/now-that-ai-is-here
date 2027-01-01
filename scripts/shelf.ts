// The author's commands for shelf books. Run `npm run shelf` to see them.
// Unpublished books live in .local/shelf/ of the main checkout, which git ignores and every worktree
// shares. SHELF_DRAFTS can name another folder. Nothing here pushes or releases anything.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bookRoot } from '../site/config/books.ts';
import type { Locale } from '../site/config/i18n.ts';
import { penName } from '../site/config/rights.ts';
import { shelfLine, shelfName, shelfPath } from '../site/config/shelf-section.ts';
import { kindsWithBooks, readShelf, shelfDirectory, shelfHeadings, type ShelfBook } from '../site/content/shelf-books.ts';
import { locales, shelfIdProblem, type BookFile, type ShelfNames } from '../site/content/shelf-file.ts';
import { describeImport, readManuscript, writeImport } from './shelf-import.ts';
import { json, planPublish, planWithdraw, today, type Places } from './shelf-change.ts';
import { confirmChange, describePublish, describeWithdraw, leftToFill, printNotTaken, typedYes } from './shelf-report.ts';
import { previewFont, titleFont } from './shelf-font.ts';
import { clearPreviewCache, root, notePreview, stop, work } from './shelf-state.ts';

export function draftsDirectory() {
  if (process.env.SHELF_DRAFTS) return path.resolve(process.env.SHELF_DRAFTS);
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' }).trim();
  return path.join(path.dirname(common), '.local', 'shelf');
}

/** A Latin title names the address. A Chinese one gets the next free number until the author renames the folder. */
function freeId(title: string, used: (id: string) => boolean) {
  const words = title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().match(/[a-z0-9]+/g)?.join('-').slice(0, 60).replace(/-$/, '');
  if (words && !/\p{Script=Han}/u.test(title) && !shelfIdProblem(words)) return words;
  for (let number = 1; ; number++) {
    const id = 'book-' + String(number).padStart(3, '0');
    if (!used(id)) return id;
  }
}

/** Only a title that says what it is gives a category away. The author chooses the others. */
function obviousCategory(title: string) {
  return /长篇|\ba novel\b/i.test(title) ? 'novels' : /中篇|\bnovella\b/i.test(title) ? 'novellas' : /短篇|\bshort stor(?:y|ies)\b/i.test(title) ? 'short-stories'
    : /随笔|散文|\bessays?\b/i.test(title) ? 'essays' : null;
}

/** `others` is the private folder when the book is prepared in another one. */
export function newBook(drafts: string, shelf: string, title: string | undefined, wanted?: string, others = drafts) {
  if (!title?.trim()) return stop('Give the book a title: npm run shelf new "书名" paper-boat');
  const used = (id: string) => [drafts, others, shelf].some(directory => existsSync(path.join(directory, id)));
  const id = wanted ?? freeId(title, used);
  const problem = shelfIdProblem(id);
  if (problem) stop(`${id}: ${problem}`);
  if (used(id)) stop(`${id} already exists. Add another name after the title.`);
  const original: Locale = /\p{Script=Han}/u.test(title) ? 'zh' : 'en';
  const folder = path.join(drafts, id);
  mkdirSync(path.join(folder, original), { recursive: true });
  const file: BookFile = {
    category: obviousCategory(title), tags: [], series: null, origin: 'original', original, title: { [original]: title.trim() }, line: { [original]: '' }, finished: false,
    rights: { licence: 'all-rights-reserved', author: { ...penName }, year: Number(today().slice(0, 4)) },
  };
  writeFileSync(path.join(folder, 'book.json'), json(file), { flag: 'wx' });
  writeFileSync(path.join(folder, original, '01.md'), original === 'zh' ? '# 第一章的标题\n\n从这里开始写。段落之间空一行。\n'
    : '# The first chapter\n\nStart here. Leave an empty line between paragraphs.\n', { flag: 'wx' });
  return { id, folder, original };
}

function list(books: readonly ShelfBook[], empty: string) {
  if (!books.length) console.log('  ' + empty);
  for (const { id, editions } of books) {
    console.log(`  ${id}  ` + Object.values(editions).map(({ locale, title, entries }) => `${title} (${locale}: ${entries.map(row => row.slug).join(' ')})`).join('; '));
  }
}

function preview(drafts: string, port = '4400') {
  if (!/^\d{4,5}$/.test(port)) stop('The port is a number: npm run shelf preview 4400');
  const { books, ...names } = readShelf(drafts, { open: false, names: readShelf(shelfDirectory) });
  if (!books.length) stop('No private books yet. Start one: npm run shelf new "书名"');
  execFileSync('npm', ['run', 'codegen'], { cwd: root, stdio: 'inherit' });
  console.log(`\nPrivate books, on this computer only, from ${drafts}`);
  printNotTaken(drafts);
  for (const book of books) for (const locale of locales) if (book.editions[locale]) {
    console.log(`  ${book.editions[locale].title}: http://127.0.0.1:${port}${bookRoot(book.id, locale)}`);
  }
  console.log('Edit a chapter and reload its page. A new chapter can need a second reload. Press Ctrl+C to stop.\n');
  // The development server keeps copies of the pages it showed. Private text must not stay in them,
  // and their generated types would also stop the next type check.
  // A preview that is killed cannot clear it. The note it leaves makes the next build do that.
  clearPreviewCache();
  const font = previewFont([...shelfHeadings(readShelf(shelfDirectory)), ...shelfHeadings({ ...names, books })]);
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', 'site', '--hostname', '127.0.0.1', '--port', port], {
    cwd: root, stdio: 'inherit', detached: true, env: { ...process.env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', CI: '', SHELF_PREVIEW_FOLDER: drafts, ...font, NEXT_PUBLIC_SHELF_PREVIEW: 'yes', NEXT_PUBLIC_SHELF_SECTION: JSON.stringify({ name: shelfName, line: shelfLine, path: shelfPath, kinds: kindsWithBooks({ books: [...books, ...readShelf(shelfDirectory).books] }) }) },
  });
  notePreview(server.pid!);
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, () => process.kill(-server.pid!, signal));
  server.on('exit', code => {
    clearPreviewCache();
    process.exitCode = code ?? 0;
  });
}

/** A free tag, for this computer until a published book uses it. A topic is added by hand in book/shelf/tags.json. */
export function addTag(drafts: string, shelf: string, [key, zh, en]: string[]) {
  if (!key || !zh || !en) stop('A tag needs a key and two names: npm run shelf tags moving 搬家 "Moving house"');
  const open = readShelf(shelf), file = path.join(drafts, 'tags.json');
  const own: ShelfNames['tags'] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const taken = Object.entries({ ...open.tags, ...own }).find(([id, name]) => id === key || [name.zh, name.en].some(text => [zh, en].includes(text)));
  if (taken) stop(`There is already a tag ${taken[0]} (${taken[1].zh})`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)) stop('The key is lower-case letters, digits and single hyphens');
  mkdirSync(drafts, { recursive: true });
  writeFileSync(file, json({ ...own, [key]: { zh, en } }));
}

/** Every tag, category and series with the number of books that use it, private books included. */
export function countNames(drafts: string, shelf: string) {
  const open = readShelf(shelf);
  const { books: own, ...names } = readShelf(drafts, { open: false, names: open });
  const books = [...own, ...open.books.filter(book => !own.some(({ id }) => id === book.id))];
  const count = (list: keyof ShelfNames, uses: (book: ShelfBook, key: string) => boolean) => Object.entries(names[list])
    .map(([key, { zh, en, topic = false }]) => ({ key, zh, en, topic, books: books.filter(book => uses(book, key)).length }));
  return {
    tags: count('tags', (book, key) => book.tags.includes(key)).sort((a, b) => b.books - a.books),
    categories: count('categories', (book, key) => book.category === key), series: count('series', (book, key) => book.series?.id === key),
  };
}

async function main([command, ...given]: string[]) {
  const yes = given.includes('--yes'), words = given.filter(word => word !== '--yes').map(word => word === '--restore' ? 'restore' : word);
  const drafts = draftsDirectory();
  const places: Places = { drafts, shelf: shelfDirectory, work, titleFont: titleFont() };
  if (command === 'new') {
    const { id, folder, original } = newBook(drafts, shelfDirectory, words[0], words[1]);
    console.log(`Started ${id}. Only this computer has it.\n  ${folder}\n` +
      `  Write ${original}/01.md, then 02.md and so on. Plain text works too: 01.txt, with the title on the first line.\n` +
      `  Its address will be ${bookRoot(id as ShelfBook['id'], original)} Rename the folder before you publish to change that, not after.\n` +
      '  book.json says all rights reserved. Change it there if you want another licence.\n  See it: npm run shelf preview');
  } else if (command === 'import') {
    const level = words.find(word => /^level=\d$/.test(word)), [file, title, address] = words.filter(word => word !== level);
    if (!file || !title) stop('Give a file and a title: npm run shelf import ~/Desktop/story.docx "书名" paper-boat');
    const book = { drafts, shelf: shelfDirectory, title, address, ...readManuscript(path.resolve(process.env.INIT_CWD ?? root, file), title, level ? Number(level.slice(-1)) : undefined) };
    console.log(describeImport(book));
    if (await typedYes('This goes to the private folder only. The file itself stays as it is.', yes)) {
      const { id, folder } = writeImport(book);
      console.log(`Started ${id}. Only this computer has it.\n  See it: npm run shelf preview\n${leftToFill(folder, readShelf(shelfDirectory).categories)}`);
      printNotTaken(drafts);
    }
  } else if (command === 'withdraw') {
    const change = planWithdraw(places, words[0], words.slice(1));
    if (await confirmChange(change, describeWithdraw(change), yes)) console.log('Taken out of the site from its next release on. Git history still holds it.');
  } else if (command === 'preview') preview(drafts, words[0]);
  else if (command === 'tags') {
    if (words.length) addTag(drafts, shelfDirectory, words);
    for (const [list, rows] of Object.entries(countNames(drafts, shelfDirectory))) {
      console.log(list + (rows.length ? '' : ': none yet'));
      for (const { key, zh, en, topic, books } of rows) console.log(`  ${String(books).padStart(3)}  ${key}  ${zh} / ${en}${topic ? '  (topic)' : ''}`);
    }
    console.log(`Private names are in ${drafts}/tags.json and series.json. Filters offer only the topics, which book/shelf/tags.json marks.`);
  } else if (command === 'publish') {
    let change;
    try { change = planPublish(places, words[0], words.slice(1)); } catch (error) {
      // The reason may be a chapter whose name does not count.
      if (words[0]) printNotTaken(drafts, words[0]);
      throw error;
    }
    if (await confirmChange(change, describePublish(change, change.draft), yes)) {
      console.log(`Written to ${path.join(shelfDirectory, change.id)}. Nothing is online yet. Once these files are pushed, anyone can read them on GitHub.`);
    }
  } else {
    console.log('npm run shelf new "书名" [address]           start a private book\n' +
      'npm run shelf import <file> "书名" [address]  split a .docx, .md or .txt file into a private book; level=2 splits at another heading level\n' +
      'npm run shelf preview [port]                 read the private books in a browser on this computer\n' +
      'npm run shelf publish <book> 01 02 | all     copy those chapters into the repository; en/01 is an English one.\n' +
      '                                             It shows what becomes public and waits for a typed yes; --yes is for scripts\n' +
      'npm run shelf publish <book> 04 restore      bring a withdrawn chapter back to its own address; all restore brings back every one\n' +
      'npm run shelf publish <book> details         update only its description, category, tags and cover\n' +
      'npm run shelf withdraw <book> 04 | en/04 | all  take a chapter or the whole book off the site; the address keeps a short notice\n' +
      'npm run shelf tags                           count the books behind each tag, category and series\n' +
      'npm run shelf tags moving 搬家 "Moving house"  add a free tag\n');
    console.log('Private, in ' + drafts);
    printNotTaken(drafts);
    list(readShelf(drafts, { open: false, names: readShelf(shelfDirectory) }).books, 'none');
    console.log('Published, in ' + shelfDirectory);
    list(readShelf(shelfDirectory).books, 'none');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.chdir(root);
  try { await main(process.argv.slice(2)); } catch (error) { console.error((error as Error).message); process.exitCode = 1; }
}
