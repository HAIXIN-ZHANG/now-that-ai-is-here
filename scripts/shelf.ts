// The author's commands for shelf books. Run `npm run shelf` to see them.
// Unpublished books live in .local/shelf/ of the main checkout, which git ignores and every worktree
// shares. SHELF_DRAFTS can name another folder. Nothing here pushes or releases anything.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bookRoot } from '../site/config/books.ts';
import type { Locale } from '../site/config/i18n.ts';
import { penName } from '../site/config/rights.ts';
import { locales, readShelf, shelfDirectory, shelfIdProblem, type BookFile, type ShelfBook, type ShelfNames } from '../site/content/shelf-books.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

export function draftsDirectory() {
  if (process.env.SHELF_DRAFTS) return path.resolve(process.env.SHELF_DRAFTS);
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' }).trim();
  return path.join(path.dirname(common), '.local', 'shelf');
}

const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const stop = (message: string): never => { throw new Error(message); };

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
  return /长篇|\ba novel\b/i.test(title) ? 'novels' : /短篇|\bshort stor(?:y|ies)\b/i.test(title) ? 'short-stories'
    : /随笔|散文|\bessays?\b/i.test(title) ? 'essays' : null;
}

export function newBook(drafts: string, shelf: string, title: string | undefined, wanted?: string) {
  if (!title?.trim()) return stop('Give the book a title: npm run shelf new "书名" paper-boat');
  const used = (id: string) => [drafts, shelf].some(directory => existsSync(path.join(directory, id)));
  const id = wanted ?? freeId(title, used);
  const problem = shelfIdProblem(id);
  if (problem) stop(`${id}: ${problem}`);
  if (used(id)) stop(`${id} already exists. Add another name after the title.`);
  const original: Locale = /\p{Script=Han}/u.test(title) ? 'zh' : 'en';
  const folder = path.join(drafts, id);
  mkdirSync(path.join(folder, original), { recursive: true });
  const file: BookFile = {
    visibility: 'draft', category: obviousCategory(title), tags: [], series: null, origin: 'original', original, title: { [original]: title.trim() }, line: { [original]: '' }, finished: false,
    rights: { licence: 'all-rights-reserved', author: { ...penName }, year: Number(today().slice(0, 4)) },
  };
  writeFileSync(path.join(folder, 'book.json'), json(file), { flag: 'wx' });
  writeFileSync(path.join(folder, original, '01.md'), original === 'zh' ? '# 第一章的标题\n\n从这里开始写。段落之间空一行。\n'
    : '# The first chapter\n\nStart here. Leave an empty line between paragraphs.\n', { flag: 'wx' });
  return { id, folder, original };
}

/** `01` is a chapter in the book's own language, `en/01` one in English, `all` every chapter of the original. */
function chosenTexts(book: ShelfBook, wanted: readonly string[]) {
  if (!wanted.length) stop(`Say which chapters: npm run shelf publish ${book.id} 01 02, or all. For new tags or another category, say details`);
  if (wanted.join() === 'details') return [];
  const chosen = wanted.flatMap(word => {
    const [, language = book.original, chapter] = word.match(/^(?:(zh|en)\/)?(\d{1,4}|all)$/) ?? stop(`${word} is not a chapter`);
    const edition = book.editions[language as Locale];
    const rows = edition?.entries.filter(row => chapter === 'all' || row.order === Number(chapter)) ?? [];
    return rows.length ? rows : stop(`${book.id} has no ${language}/${chapter}`);
  });
  return [...new Set(chosen)];
}

/** Copies the chosen texts into the repository's shelf. Whatever is not chosen stays private. */
export function publishBook(drafts: string, shelf: string, id: string | undefined, wanted: readonly string[], date = today()) {
  const { books, ...names } = readShelf(drafts, { strict: false, names: readShelf(shelf) });
  const book = books.find(item => item.id === id) ?? stop(`No book ${id ?? ''} in ${drafts}`);
  const chosen = chosenTexts(book, wanted);
  const target = path.join(shelf, book.id);
  if (!chosen.length && !existsSync(target)) stop(`${book.id} is not published yet. Say which chapters to publish`);
  if (!book.category) {
    stop(`Choose a category first. Write one of these in ${path.join(drafts, book.id, 'book.json')}:\n` +
      Object.entries(names.categories).map(([key, { zh, en }]) => `  "category": "${key}"   ${zh} / ${en}`).join('\n'));
  }
  const file: BookFile = JSON.parse(readFileSync(path.join(drafts, book.id, 'book.json'), 'utf8'));
  const record = path.join(target, 'book.json');
  const before: Partial<BookFile> = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : {};

  const changed: string[] = [];
  function copy(from: string, name: string) {
    const to = path.join(target, name);
    if (existsSync(to) && readFileSync(to).equals(readFileSync(from))) return;
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
    changed.push(name);
  }
  let added = false;
  for (const { source, locale, slug } of chosen) {
    const name = path.basename(source!);
    // The same chapter may have changed from plain text to Markdown, or from 01 to 001.
    const folder = path.join(target, locale);
    const present = existsSync(folder) ? readdirSync(folder) : [];
    added ||= !present.some(old => Number.parseInt(old) === Number(slug));
    for (const old of present) {
      if (old !== name && Number.parseInt(old) === Number(slug)) rmSync(path.join(folder, old));
    }
    copy(path.join(drafts, source!), path.join(locale, name));
  }
  const languages = locales.filter(locale => existsSync(path.join(target, locale)));
  for (const locale of languages) {
    const cover = book.editions[locale]?.coverFile;
    if (cover) copy(cover, path.basename(cover));
  }
  const only = (names: BookFile['title'] = {}) => Object.fromEntries(languages.flatMap(locale => names[locale]?.trim() ? [[locale, names[locale]]] : []));
  writeFileSync(record, json({
    ...file, title: only(file.title), line: only(file.line), ...file.note && { note: only(file.note) },
    // The source is named even when it was only written in a language that stays private.
    ...file.credit && { credit: Object.keys(only(file.credit)).length ? only(file.credit) : file.credit },
    visibility: 'published', published: before.published ?? date, revised: changed.length || !before.revised ? date : before.revised,
    latestChapter: added ? date : before.latestChapter ?? before.published,
  } satisfies BookFile));
  // Only the names this book uses go along. Those of private books stay private.
  for (const [list, keys] of [['tags', book.tags], ['series', book.series ? [book.series.id] : []]] as const) {
    const shared = path.join(shelf, list + '.json');
    const used = Object.fromEntries(keys.map(key => [key, names[list][key]]));
    if (keys.length) writeFileSync(shared, json({ ...JSON.parse(existsSync(shared) ? readFileSync(shared, 'utf8') : '{}'), ...used }));
  }
  const after = readShelf(shelf).books.find(item => item.id === book.id)!;
  return { book: after, changed };
}

function list(books: readonly ShelfBook[], empty: string) {
  if (!books.length) console.log('  ' + empty);
  for (const { id, editions } of books) {
    console.log(`  ${id}  ` + Object.values(editions).map(({ locale, title, entries }) => `${title} (${locale}: ${entries.map(row => row.slug).join(' ')})`).join('; '));
  }
}

function preview(drafts: string, port = '4400') {
  if (!/^\d{4,5}$/.test(port)) stop('The port is a number: npm run shelf preview 4400');
  const { books } = readShelf(drafts, { strict: false, names: readShelf(shelfDirectory) });
  if (!books.length) stop('No private books yet. Start one: npm run shelf new "书名"');
  execFileSync('npm', ['run', 'codegen'], { cwd: root, stdio: 'inherit' });
  console.log(`\nPrivate books, on this computer only, from ${drafts}`);
  for (const book of books) for (const locale of locales) if (book.editions[locale]) {
    console.log(`  ${book.editions[locale].title}: http://127.0.0.1:${port}${bookRoot(book.id, locale)}`);
  }
  console.log('Edit a chapter and reload its page. A new chapter can need a second reload. Press Ctrl+C to stop.\n');
  // The development server keeps copies of the pages it showed. Private text must not stay in them,
  // and their generated types would also stop the next type check.
  const cache = path.join(root, 'site', '.next', 'dev');
  rmSync(cache, { recursive: true, force: true });
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', 'site', '--hostname', '127.0.0.1', '--port', port], {
    cwd: root, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', CI: '', SHELF_PREVIEW_FOLDER: drafts },
  });
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.kill(signal));
  server.on('exit', code => {
    rmSync(cache, { recursive: true, force: true });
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
  const { books: own, ...names } = readShelf(drafts, { strict: false, names: open });
  const books = [...own, ...open.books.filter(book => !own.some(({ id }) => id === book.id))];
  const count = (list: keyof ShelfNames, uses: (book: ShelfBook, key: string) => boolean) => Object.entries(names[list])
    .map(([key, { zh, en, topic = false }]) => ({ key, zh, en, topic, books: books.filter(book => uses(book, key)).length }));
  return {
    tags: count('tags', (book, key) => book.tags.includes(key)).sort((a, b) => b.books - a.books),
    categories: count('categories', (book, key) => book.category === key), series: count('series', (book, key) => book.series?.id === key),
  };
}

function main([command, ...words]: string[]) {
  const drafts = draftsDirectory();
  if (command === 'new') {
    const { id, folder, original } = newBook(drafts, shelfDirectory, words[0], words[1]);
    console.log(`Started ${id}. Only this computer has it.\n  ${folder}\n` +
      `  Write ${original}/01.md, then 02.md and so on. Plain text works too: 01.txt, with the title on the first line.\n` +
      `  Its address will be ${bookRoot(id as ShelfBook['id'], original)} Rename the folder before you publish to change that, not after.\n` +
      '  book.json says all rights reserved. Change it there if you want another licence.\n  See it: npm run shelf preview');
  } else if (command === 'preview') preview(drafts, words[0]);
  else if (command === 'tags') {
    if (words.length) addTag(drafts, shelfDirectory, words);
    for (const [list, rows] of Object.entries(countNames(drafts, shelfDirectory))) {
      console.log(list + (rows.length ? '' : ': none yet'));
      for (const { key, zh, en, topic, books } of rows) console.log(`  ${String(books).padStart(3)}  ${key}  ${zh} / ${en}${topic ? '  (topic)' : ''}`);
    }
    console.log(`Private names are in ${drafts}/tags.json and series.json. Filters offer only the topics, which book/shelf/tags.json marks.`);
  } else if (command === 'publish') {
    const { book, changed } = publishBook(drafts, shelfDirectory, words[0], words.slice(1));
    console.log(changed.length ? `Copied to ${path.join(shelfDirectory, book.id)}: ${changed.join(', ')}` : 'No text or cover changed.');
    console.log('The book as published now:');
    list([book], '');
    console.log('Nothing is online yet. Once these files are pushed, anyone can read them on GitHub.');
  } else {
    console.log('npm run shelf new "书名" [address]           start a private book\n' +
      'npm run shelf preview [port]                 read the private books in a browser on this computer\n' +
      'npm run shelf publish <book> 01 02 | all     copy those chapters into the repository; en/01 is an English one\n' +
      'npm run shelf publish <book> details         update only its description, category, tags and cover\n' +
      'npm run shelf tags                           count the books behind each tag, category and series\n' +
      'npm run shelf tags moving 搬家 "Moving house"  add a free tag\n');
    console.log('Private, in ' + drafts);
    list(readShelf(drafts, { strict: false, names: readShelf(shelfDirectory) }).books, 'none');
    console.log('Published, in ' + shelfDirectory);
    list(readShelf(shelfDirectory).books, 'none');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.chdir(root);
  try { main(process.argv.slice(2)); } catch (error) { console.error((error as Error).message); process.exitCode = 1; }
}
