// What the author reads before a change to book/shelf is written: everything that becomes public, and what does not.
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { bookRoot } from '../site/config/books.ts';
import type { Locale } from '../site/config/i18n.ts';
import { readShelf, type ShelfBook, type ShelfEdition } from '../site/content/shelf-books.ts';
import { locales, type BookFile } from '../site/content/shelf-file.ts';
import { changedFiles, discardChange, applyChange, type Change } from './shelf-change.ts';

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

function texts(edition: ShelfEdition | undefined, { before, after }: Change) {
  return edition?.entries.map(({ source, title, label }) => {
    const bytes = after.get(path.normalize(source!))!, old = before.get(path.normalize(source!));
    return `  ${old?.equals(bytes) ? '       ' : old ? 'changed' : 'new    '}  ${source!.split('/').slice(1).join('/')}  ${label} · ${title} (${size(bytes)})`;
  }) ?? [];
}

/** Everything in the private folder that this change leaves there. */
function privateParts(draft: ShelfBook, { book }: Change) {
  return locales.flatMap(locale => {
    const mine = draft.editions[locale], open = book.editions[locale], title = draft.file.title[locale]?.trim();
    return [
      ...title && !book.file.title[locale] ? [`${locale} title “${title}”`] : [],
      ...mine?.entries.filter(row => !open?.entries.some(({ slug }) => slug === row.slug)).map(row => `${locale}/${row.slug} ${row.title}`) ?? [],
    ];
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
  const files = changedFiles(change), kept = privateParts(draft, change);
  return [
    `Everything about ${id} that is public after this, first in ${shelf} and on GitHub once it is pushed:`,
    ...locales.flatMap(locale => book.editions[locale] ? [`  address  ${bookRoot(book.id, locale)}`] : []),
    ...locales.flatMap(locale => texts(book.editions[locale], change)),
    ...[...before.keys()].filter(name => name.startsWith(id + path.sep) && !after.has(name)).map(name => `  removed  ${path.relative(id, name)}`),
    ...facts(book.file, old && JSON.parse(old.toString()), readShelf(candidate)),
    ...pictures.map(([name, bytes]) => `  ${before.get(name)?.equals(bytes) ? '       ' : before.has(name) ? 'changed' : 'new    '}  ${path.basename(name)} (${size(bytes)}), without any camera or program data`),
    ...names,
    kept.length ? 'Stays private: ' + kept.join('; ') : 'Nothing else is in the private folder of this book.',
    files.length ? 'Files: ' + files.join('  ') : 'Nothing changes.',
  ].join('\n');
}

/** Writes the change after a typed yes, or with --yes for a script. Anything else leaves everything as it was. */
export async function confirmChange(change: Change, description: string, yes: boolean) {
  console.log(description);
  if (!changedFiles(change).length) { discardChange(change); return false; }
  if (!yes) {
    let answer = '';
    if (process.stdin.isTTY) {
      const prompt = createInterface({ input: process.stdin, output: process.stdout });
      const closed = new Promise<string>(resolve => prompt.once('close', () => resolve('')));
      answer = await Promise.race([prompt.question('\nType yes to write this: '), closed]);
      prompt.close();
    } else console.log('\nThis needs a typed yes. A script can add --yes.');
    if (answer.trim().toLowerCase() !== 'yes') {
      discardChange(change);
      console.log('Nothing was written.');
      return false;
    }
  }
  applyChange(change);
  return true;
}
