// What the author reads before a change to book/shelf is written: everything that becomes public, and what does not.
import path from 'node:path';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { bookRoot } from '../site/config/books.ts';
import type { Locale } from '../site/config/i18n.ts';
import { readableBooks, readShelf, type ShelfBook, type ShelfEdition } from '../site/content/shelf-books.ts';
import { authorParts, isOngoing } from '../site/content/shelf-list.ts';
import { authorPartMeaning, authorPartText, missingText, shelfStatus } from '../site/content/shelf-text.ts';
import { locales, withdrawnChapters, writtenToTheEnd, type BookFile, type ShelfNames } from '../site/content/shelf-file.ts';
import { changedFiles, discardChange, applyChange, type Change } from './shelf-change.ts';
import { titlesWithoutFont, withoutFont } from './shelf-font.ts';

const zhOrEn = { zh: 'Chinese', en: 'English' };
const quoted = (texts: Partial<Record<Locale, string>> = {}) => Object.entries(texts).filter(([, text]) => text.trim()).map(([locale, text]) => `${locale} “${text.trim()}”`).join('; ');
const size = ({ length }: Buffer) => Math.max(1, Math.round(length / 1000)) + ' KB';

/** One line per fact. A fact that is not public yet, or not in this wording, is marked. */
function facts(file: BookFile, before: BookFile | undefined, shelf: ReturnType<typeof readShelf>) {
  const name = (list: 'tags' | 'series' | 'categories', key: string) => `${shelf[list][key].zh} / ${shelf[list][key].en}`;
  const of = (book: BookFile | undefined) => book && {
    title: quoted(book.title), line: quoted(book.line), note: quoted(book.note),
    credit: book.origin === 'original' ? '' : `${book.origin}: ${quoted(book.credit)}`,
    author: quoted(book.rights.author), rights: `${book.rights.licence}, ${book.rights.year}`,
    "author's part": book.authorPart ? authorPartText.zh[book.authorPart] : '', hot: book.hot ? 'yes' : '',
    category: book.category ? name('categories', book.category) : '',
    tags: (book.tags ?? []).map(key => name('tags', key)).join(', '),
    series: book.series ? `${name('series', book.series.id)}, volume ${book.series.place}` : '',
    'last chapter written': Object.entries(book.finished).flatMap(([locale, done]) => done ? zhOrEn[locale as Locale] : []).join(', '),
  };
  const now = of(file)!, old = of(before);
  return Object.entries(now).flatMap(([field, text]) => {
    const was = old?.[field as keyof typeof now];
    return text || was ? [`  ${text === was ? '       ' : was ? 'changed' : 'new    '}  ${field}: ${text || 'none'}`] : [];
  });
}

function texts(edition: ShelfEdition | undefined, { id, before, after }: Change) {
  const book = before.get(path.join(id, 'book.json')), was = book && JSON.parse(book.toString()) as BookFile;
  return edition?.entries.map(({ source, slug, title, label }) => {
    const bytes = after.get(path.normalize(source!))!, old = before.get(path.normalize(source!));
    return `  ${old?.equals(bytes) ? '       ' : old ? 'changed' : was && withdrawnChapters(was, edition.locale).includes(slug) ? 'returns' : 'new    '}  ${source!.split('/').slice(1).join('/')}  ${label} · ${title} (${size(bytes)})`;
  }) ?? [];
}

const chapterFile = /^\d{2,4}\.(?:md|txt)$/;

/** What a name that is not a chapter was probably meant to be. */
function meantChapter(name: string, chapters: readonly string[]) {
  const digits = name.normalize('NFKC').match(/\d{1,4}/)?.[0], extension = name.match(/\.(md|markdown|txt)$/i)?.[1].toLowerCase();
  if (!extension) return /\.docx$/i.test(name) ? 'a Word file comes in with npm run shelf import' : '';
  const expected = `${digits ? digits.padStart(2, '0') : 'a number, such as 02'}.${extension === 'txt' ? 'txt' : 'md'}`;
  const taken = digits && chapters.find(chapter => Number.parseInt(chapter) === Number(digits));
  return `the name of a chapter is ${expected}` + (taken ? `. ${taken} already is chapter ${Number(digits)}, so keep one of them or use a free number` : '');
}

/** Every file of the private folder, or of one book there, that no command reads, with the name it needs to count. */
export function notTaken(drafts: string, only?: string) {
  const items = (...folders: string[]) => {
    const folder = path.join(drafts, ...folders);
    return existsSync(folder) ? readdirSync(folder, { withFileTypes: true }).filter(({ name }) => name !== '.DS_Store').sort((a, b) => a.name.localeCompare(b.name)) : [];
  };
  const line = (where: string, why: string) => why ? `${where}: ${why}` : where;
  const loose = only === undefined ? items().filter(item => !item.isDirectory() && !['tags.json', 'series.json'].includes(item.name))
    .map(({ name }) => line(name, name === 'categories.json' ? 'the categories are in book/shelf' : 'a chapter belongs in <book>/zh or <book>/en')) : [];
  const books = only === undefined ? items().filter(item => item.isDirectory() && !item.name.startsWith('.')).map(({ name }) => name) : [only];
  return [...loose, ...books.flatMap(id => items(id).flatMap(item => {
    const { name } = item, where = id + '/' + name;
    if (item.isDirectory() && (locales as readonly string[]).includes(name)) {
      const files = items(id, name), chapters = files.filter(file => file.isFile() && chapterFile.test(file.name)).map(file => file.name);
      return files.filter(file => !chapters.includes(file.name)).map(file => line(where + '/' + file.name, meantChapter(file.name, chapters)));
    }
    if (item.isDirectory()) return [line(where, 'chapters belong in zh or en')];
    if (item.isFile() && /^(?:book\.json|cover(?:-zh|-en)?\.(?:webp|jpg|png))$/.test(name)) return [];
    return [line(where, /^cover/i.test(name) ? 'the name of a cover is cover.webp, .jpg or .png, or cover-zh and cover-en'
      : /^\d+\.(?:md|txt)$/.test(name) ? `a chapter belongs in ${id}/zh or ${id}/en` : '')];
  }))];
}
export const printNotTaken = (drafts: string, only?: string) => {
  const lines = notTaken(drafts, only);
  if (lines.length) console.log(['Not taken:', ...lines.map(text => '  ' + text)].join('\n'));
};

/** Everything in the private folder that this change leaves there. */
function privateParts(draft: ShelfBook, { book }: Change) {
  return locales.flatMap(locale => {
    const mine = draft.editions[locale], open = book.editions[locale], title = draft.file.title[locale]?.trim();
    return [
      ...title && title !== book.file.title[locale] ? [`${locale} title “${title}”`] : [],
      ...mine?.entries.filter(row => !open?.entries.some(({ slug }) => slug === row.slug)).map(row => `${locale}/${row.slug} ${row.title}`) ?? [],
    ];
  });
}

/** What a new private book still lacks before it is published, with the file to write it in. */
export function leftToFill(folder: string, categories: ShelfNames['categories']) {
  const file = path.join(folder, 'book.json'), { category, authorPart, line, original, finished }: BookFile = JSON.parse(readFileSync(file, 'utf8'));
  return [`Before you publish it, fill in ${file}:`,
    ...category ? [] : ['  category  one of ' + Object.entries(categories).map(([key, { zh }]) => `"${key}" (${zh})`).join(', ')],
    ...authorPart ? [] : ['  authorPart  ' + authorParts.map(part => `"${part}" (${authorPartText.zh[part]}，${authorPartMeaning[part].replace('。', '')})`).join(' or ')],
    ...line?.[original]?.trim() ? [] : [`  line      one sentence about the book, in "${original}"`],
    ...finished ? [] : [`  finished  true if the last chapter is written. While it is false, readers see ${shelfStatus.zh.ongoing}`],
  ].join('\n');
}

/** How readers will see each edition, and a line about the book that is still missing. Nothing here stops a publication. */
function shownAs(draft: ShelfBook, { places: { drafts }, id, book }: Change) {
  const file = path.join(drafts, id, 'book.json');
  return Object.values(book.editions).flatMap(edition => {
    const { locale, line, finished, missing } = edition, language = zhOrEn[locale];
    const status = finished ? shelfStatus.zh.finished : isOngoing(edition) ? shelfStatus.zh.ongoing : missingText(missing, 'zh');
    const why = !isOngoing(edition) ? '' : writtenToTheEnd(draft.file, locale) ? ', because not every chapter is public' : `, because finished in ${file} does not say that the last ${language} chapter is written`;
    return [`Readers will see the ${language} edition as ${status}${why}.`,
      ...line ? [] : [`Warning: line is empty in ${language}, so the shelf has no sentence about the book and its own page shows the first paragraph instead. Write one in ${file}`]];
  });
}

export function describePublish(change: Change, draft: ShelfBook) {
  const { places: { shelf }, id, book, before, after, candidate } = change;
  const old = before.get(path.join(id, 'book.json'));
  const pictures = [...after].filter(([name]) => path.dirname(name) === id && path.basename(name).startsWith('cover'));
  const names = (['tags', 'series'] as const).flatMap(list => {
    const file = before.get(list + '.json'), known = file ? Object.keys(JSON.parse(file.toString())) : [];
    return Object.entries(readShelf(candidate)[list]).filter(([key]) => !known.includes(key)).map(([key, { zh, en }]) => `  new      ${list}.json: ${key}, ${zh} / ${en}`);
  });
  const files = changedFiles(change), kept = privateParts(draft, change), rows = locales.flatMap(locale => texts(book.editions[locale], change));
  const ignored = notTaken(change.places.drafts, id);
  return [
    `Everything about ${id} that is public after this, first in ${shelf} and on GitHub once it is pushed:`,
    ...locales.flatMap(locale => book.editions[locale] ? [`  address  ${bookRoot(book.id, locale)}`] : []),
    ...rows,
    ...rows.some(row => row.startsWith('  returns')) ? ['  A returned chapter opens at its old links, saved places and bookmarks again. The withdrawn text is gone, so only you can tell that this is the same one.'] : [],
    ...[...before.keys()].filter(name => name.startsWith(id + path.sep) && !after.has(name)).map(name => `  removed  ${path.relative(id, name)}`),
    ...facts(book.file, old && JSON.parse(old.toString()), readShelf(candidate)),
    ...pictures.map(([name, bytes]) => `  ${before.get(name)?.equals(bytes) ? '       ' : before.has(name) ? 'changed' : 'new    '}  ${path.basename(name)} (${size(bytes)}), without any camera or program data`),
    ...names,
    kept.length ? 'Stays private: ' + kept.join('; ') : ignored.length ? 'No other chapter stays private.' : 'Nothing else is in the private folder of this book.',
    ...ignored.length ? ['Not taken:', ...ignored.map(line => '  ' + line)] : [],
    ...withoutFont(titlesWithoutFont(Object.values(book.editions).map(({ title }) => title), candidate)),
    files.length ? 'Files: ' + files.join('  ') : 'Nothing changes.',
    ...shownAs(draft, change),
  ].join('\n');
}

export function describeWithdraw(change: Change) {
  const { id, book, before, after, candidate } = change;
  const old = JSON.parse(before.get(path.join(id, 'book.json'))!.toString()) as BookFile;
  const gone = [...before.keys()].filter(name => name.startsWith(id + path.sep) && !after.has(name)).map(name => path.relative(id, name));
  const recorded = locales.flatMap(locale => Object.keys(book.file.editions?.[locale]?.withdrawn ?? {})
    .filter(slug => !old.editions?.[locale]?.withdrawn?.[slug]).map(slug => `${locale}/${slug}`));
  const closed = locales.filter(locale => old.editions?.[locale] && !book.editions[locale]);
  return [
    `Taken back from ${id}: ${recorded.join(', ')}`,
    `  removed  ${gone.join(', ')}`,
    ...closed.length ? [`  no edition is left in ${closed.map(locale => zhOrEn[locale]).join(' or ')}`] : [],
    ...Object.values(book.editions).flatMap(({ locale, missing }) => missing ? [`  ${zhOrEn[locale]}: ${missingText(missing, 'en')}. It counts as finished again when they are restored`] : []),
    '  From the next release on, the lists, the search and the sitemap no longer have it.',
    '  Each address keeps a short notice without the text. Its number is never used again, and saved places and bookmarks stay.',
    ...readableBooks(readShelf(candidate)).length ? [] : ['  This was the last book, so the shelf closes.'],
    'What this cannot do: if it was ever pushed, the text stays in the Git history of a public repository, and in every copy that a reader,',
    '  a search engine or an archive already made. Removing it from the history is a separate step on GitHub.',
    'The private copy on this computer is not touched.',
  ].join('\n');
}

export async function typedYes(remark: string, yes: boolean) {
  if (yes) return true;
  let answer = '';
  if (process.stdin.isTTY) {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const closed = new Promise<string>(resolve => prompt.once('close', () => resolve('')));
    answer = await Promise.race([prompt.question(`\n${remark && remark + ' '}Type yes to write this: `), closed]);
    prompt.close();
  } else console.log('\nThis needs a typed yes. A script can add: -- --yes');
  if (answer.trim().toLowerCase() === 'yes') return true;
  console.log('Nothing was written.');
  return false;
}

/** Writes the change after a typed yes, or with --yes for a script. Anything else leaves everything as it was. */
export async function confirmChange(change: Change, description: string, yes: boolean) {
  console.log(description);
  if (!changedFiles(change).length) { discardChange(change); return false; }
  if (await typedYes('', yes)) {
    applyChange(change);
    return true;
  }
  discardChange(change);
  return false;
}
