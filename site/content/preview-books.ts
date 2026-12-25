import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { bookCatalog, type BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import type { LoadedChapter } from './load-book.ts';
import { parseMarkdown, walkMarkdown } from './markdown.ts';

type PreviewBook = 'life' | 'guide';
type Edition = { bookId: PreviewBook; locale: Locale; author: string; title: string; notice: string };
export type PreviewEntry = Pick<Edition, 'bookId' | 'locale'> & {
  order: number; number: number | null; part: number | null; partTitle: string | null;
  draft?: true; kind: string; label: string; title: string; slug: string; source: string | null; sha256: string | null;
};
type Index = { books: Edition[]; entries: PreviewEntry[]; about: PreviewEntry[] };
export type PreviewEdition = Edition & Pick<Index, 'entries' | 'about'>;

export function previewRoot(bookId: BookId, locale: Locale) {
  const slug = { work: 'volume-one', guide: 'production-guide', life: 'everyday-life' }[bookId];
  return (locale === 'en' ? '/' : '/zh/') + 'books/' + slug + '/';
}

function readFile(source: string) {
  const directory = path.resolve('book/editions');
  const root = realpathSync(directory);
  if (root !== path.join(realpathSync(process.cwd()), 'book', 'editions')) throw new Error('Invalid editions root');
  const file = realpathSync(path.join(root, source));
  if (!file.startsWith(root + path.sep)) throw new Error('Source outside the editions directory');
  return readFileSync(file);
}

function expectedSlug(life: boolean, order: number, last: number) {
  if (order === 0) return 'opening';
  if (order === last) return 'closing';
  const number = String(order).padStart(2, '0');
  if (life) return 'essay-' + number;
  return order === 18 ? 'incident' : order === 19 ? 'fishing' : 'chapter-' + number;
}

// The guide's last three pieces are labelled drafts; everything before them is reviewed.
function hasExpectedStatus(row: PreviewEntry, draft: boolean) {
  if (row.draft !== (draft ? true : undefined)) return false;
  if (!draft) return true;
  return row.order === 20
    ? row.kind === 'closing' && row.number === null && row.label === '尾声' && row.part === null
    : row.kind === 'chapter' && row.number === row.order && row.label === '第' + row.order + '章' && row.part === 3;
}

function checkEntries(entries: readonly PreviewEntry[], key: string, life: boolean) {
  for (const [order, row] of entries.entries()) {
    const place = key + '/' + String(order).padStart(2, '0');
    if (!row.title || row.order !== order || row.slug !== expectedSlug(life, order, entries.length - 1) ||
      row.source !== place + '.md' || !row.sha256) throw new Error('Invalid chapter at ' + place);
    if (!hasExpectedStatus(row, !life && order >= 18)) throw new Error('Invalid draft status or numbering at ' + place);
  }
}

// Read only the tracked inventory. A local drafts directory cannot affect a build.
export function previewEditions(): PreviewEdition[] {
  const index: Index = JSON.parse(readFile('index.json').toString('utf8'));
  if (index.books.length !== 3 || index.entries.length !== 129 || index.about.length !== 6) throw new Error('Incomplete preview index');
  const keys = ['life/zh', 'life/en', 'guide/zh'];
  return keys.map(key => {
    const match = (row: Pick<Edition, 'bookId' | 'locale'>) => row.bookId + '/' + row.locale === key;
    const book = index.books.find(match);
    if (!book || book.title !== bookCatalog[book.bookId].editions[book.locale].title) throw new Error('Unexpected book title for ' + key);
    const entries = index.entries.filter(match);
    const about = index.about.filter(match);
    const life = book.bookId === 'life';
    if (entries.length !== (life ? 54 : 21) || about.length !== 2 ||
        !['about', 'known-issues'].every(slug => about.some(row => row.slug === slug))) throw new Error('Incomplete edition ' + key);
    for (const row of about) {
      const note = book.bookId + '-' + book.locale + (row.slug === 'about' ? '' : '-known-issues');
      if (!row.sha256 || row.source !== 'about/' + note + '.md') throw new Error('Invalid note at ' + key);
    }
    checkEntries(entries, key, life);
    return { ...book, entries, about };
  });
}

export function workKnownIssues(locale: Locale) {
  return readPreviewFile('about/work-' + locale + '.md', {
    zh: 'cd6abcd03f52df45f3bb711bc681a63d13f5403987dd38d977a68505511cacef',
    en: 'df9175903073b2dffb55f6adfdc75d3c5be70aee65fe1bf1db56eaee904674f6',
  }[locale]);
}

export function readPreviewFile(source: string, expected?: string) {
  if (!/^[\w/-]+\.md$/.test(source)) throw new Error('Invalid preview source');
  const data = readFile(source);
  const sha256 = createHash('sha256').update(data).digest('hex');
  if (expected !== undefined && sha256 !== expected) throw new Error('Unexpected source hash for ' + source);
  // Preserve the source line and make only the printed URL clickable.
  const text = data.toString('utf8').replace(/^((?:资料｜|Source \| ).*?(?:\u3000| {2}))(https:\/\/[^\s<>]+)$/gm, '$1<$2>');
  const parsed = parseMarkdown(text);
  walkMarkdown(parsed.tree, node => {
    if (node.type !== 'link') return;
    const url = new URL(node.url);
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Unexpected source link in ' + source);
  });
  return { ...parsed, sha256 };
}

export function previewChapters(edition: PreviewEdition): LoadedChapter[] {
  return edition.entries.flatMap(row => {
    if (!row.source || !row.sha256) return [];
    const parsed = readPreviewFile(row.source, row.sha256);
    if (parsed.title !== row.title) throw new Error('Unexpected heading in ' + row.source);
    return [{
      ...parsed, entry: {
        id: row.slug, bookId: row.bookId, locale: row.locale, title: row.title, slug: row.slug,
        order: row.order + 1, part: row.part ?? 0, source: row.source, sha256: row.sha256,
        status: 'reviewed-draft', revision: 'revised', review: 'book/editions/index.json',
      },
    }];
  });
}
