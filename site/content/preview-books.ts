import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { bookCatalog, hasEdition, openEdition, type BookId, type CatalogueId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { backendContent } from './backend-content.ts';
import type { LoadedChapter } from './load-book.ts';
import { parseMarkdown, walkMarkdown } from './markdown.ts';
import { digest } from './source-digest.ts';

export { bookRoot as previewRoot } from '../config/books.ts';

// Volume I has its own manifest. Every other book is listed in book/editions/index.json.
type PreviewBook = Exclude<CatalogueId, 'work'>;
type Edition = { bookId: Exclude<BookId, 'work'>; locale: Locale; author: string; title: string; notice: string };
export type PreviewEntry = Pick<Edition, 'bookId' | 'locale'> & {
  order: number; number: number | null; part: number | null; partTitle: string | null;
  draft?: true; kind: string; label: string; title: string; slug: string; source: string | null; sha256: string | null;
};
type Index = { books: Edition[]; entries: PreviewEntry[]; about: PreviewEntry[] };
/** A row as written. The order is its place in the list, and the SHA-256 comes from the file. */
type Written = Omit<PreviewEntry, 'order' | 'sha256'>;
export type PreviewEdition = Edition & Pick<Index, 'entries' | 'about'>;
export type CatalogueEdition = Omit<PreviewEdition, 'bookId'> & { bookId: PreviewBook };

function readFile(source: string) {
  const directory = path.resolve('book/editions');
  const root = realpathSync(directory);
  if (root !== path.join(realpathSync(process.cwd()), 'book', 'editions')) throw new Error('Invalid editions root');
  const file = realpathSync(path.join(root, source));
  if (!file.startsWith(root + path.sep)) throw new Error('Source outside the editions directory');
  return readFileSync(file);
}

function hasExpectedSlug({ bookId, slug, number }: PreviewEntry, order: number, last: number) {
  if (bookId === 'life' || bookId === 'guide') {
    if (order === 0) return slug === 'opening';
    if (order === last) return slug === 'closing';
  }
  // Volume II names its essays by number. One added later has no number, so that no other address moves, and a slug of its own.
  if (bookId === 'life' && number !== null) return slug === 'essay-' + String(number).padStart(2, '0');
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !/^essay-\d/.test(slug);
}

const pieceLabels: Record<Locale, { opening: string; closing: string; chapter: (number: number) => string }> = {
  zh: { opening: '序', closing: '尾声', chapter: number => '第' + number + '章' },
  en: { opening: 'Preface', closing: 'Afterword', chapter: number => 'Chapter ' + number },
};

// A chapter is numbered by its place, and its part is that of the chapter before it or the next one.
function hasExpectedPlace({ kind, locale, order, number, label, part, partTitle }: PreviewEntry, before?: PreviewEntry) {
  if (kind === 'opening' || kind === 'closing') return number === null && part === null && label === pieceLabels[locale][kind];
  if (kind === 'chapter' && (number !== order || part === null || label !== pieceLabels[locale].chapter(number))) return false;
  if (part === null) return true;
  return Boolean(partTitle) && (part === before?.part ? partTitle === before.partTitle : part === (before?.part ?? 0) + 1);
}

/** A translation has the same pieces in the same places, each under a title of its own. */
function isTranslationOf(row: PreviewEntry, original: PreviewEntry | undefined) {
  return original !== undefined && (['slug', 'kind', 'number', 'part'] as const).every(key => row[key] === original[key]) &&
    row.title !== original.title && (row.partTitle === null || row.partTitle !== original.partTitle);
}

/** Refuses an edition with a piece out of place, a wrong label or a draft that does not say so. */
export function checkEntries(entries: readonly PreviewEntry[], key: string, drafts: readonly string[] = [], original?: readonly PreviewEntry[]) {
  // An essay without a number can wait for its translation.
  const expected = original?.filter(({ kind, number, slug }) => kind !== 'essay' || number !== null || entries.some(row => row.slug === slug));
  if (expected && expected.length !== entries.length) throw new Error('Not the pieces of the original in ' + key);
  for (const field of ['slug', 'source'] as const) {
    if (new Set(entries.map(row => row[field])).size !== entries.length) throw new Error(`Repeated ${field} in ${key}`);
  }
  let essays = 0;
  for (const [order, row] of entries.entries()) {
    const place = key + '/' + String(order).padStart(2, '0');
    if (!row.title || !hasExpectedSlug(row, order, entries.length - 1) || !/^\d+\.md$/.test(row.source?.slice(key.length + 1) ?? '') ||
      !row.source!.startsWith(key + '/')) throw new Error('Invalid chapter at ' + place);
    if (row.draft !== (drafts.includes(row.slug) ? true : undefined) || !hasExpectedPlace(row, entries[order - 1])) throw new Error('Invalid draft status or numbering at ' + place);
    if (row.kind === 'essay' && !(row.number === null ? row.label : row.number === ++essays)) throw new Error('Invalid essay number at ' + place);
    if (expected && !isTranslationOf(row, expected[order])) throw new Error('Not the piece of the original at ' + place);
  }
}

const isLive = process.env.NODE_ENV === 'development';
let built: CatalogueEdition[] | undefined;

// The catalogue holds published works only, so a draft's texts are never opened here.
// A local drafts directory cannot affect a build either.
export function previewEditions(): CatalogueEdition[] {
  if (built && !isLive) return built;
  const index: Record<'entries' | 'about', Written[]> & Pick<Index, 'books'> = JSON.parse(readFile('index.json').toString('utf8'));
  const given = backendContent();
  const withDigest = (row: Written, order: number): PreviewEntry => ({ ...row, order, sha256: row.source && digest(readFile(row.source)) });
  const chapter = (row: Written, order: number): PreviewEntry =>
    given ? { ...row, order, sha256: given.chapter(row.bookId, row.locale, row.slug).sha256 } : withDigest(row, order);
  return built = (Object.keys(bookCatalog) as CatalogueId[]).flatMap(bookId => bookId === 'work' ? [] : (['zh', 'en'] as const).flatMap(locale => {
    if (!hasEdition(bookId, locale)) return [];
    const key = bookId + '/' + locale;
    const edition = openEdition(bookId, locale);
    const match = (row: Pick<Edition, 'bookId' | 'locale'>) => row.bookId === bookId && row.locale === locale;
    const [book, ...others] = index.books.filter(match);
    if (!book || others.length || book.title !== edition.title || book.author !== bookCatalog[bookId].rights.author[locale]) {
      throw new Error('Unexpected book title or author for ' + key);
    }
    const written = index.entries.filter(match);
    given?.checkBook(bookId, locale, written.map(({ slug }) => slug));
    const entries = written.map(chapter);
    const about = index.about.filter(match).map(withDigest);
    if (!entries.length || about.length !== 2 ||
        !['about', 'known-issues'].every(slug => about.some(row => row.slug === slug))) throw new Error('Incomplete edition ' + key);
    for (const row of about) {
      const note = bookId + '-' + locale + (row.slug === 'about' ? '' : '-known-issues');
      if (row.source !== 'about/' + note + '.md') throw new Error('Invalid note at ' + key);
    }
    const { drafts }: { id: string; drafts?: readonly string[] } = bookCatalog[bookId];
    checkEntries(entries, key, drafts,
      locale === 'en' && hasEdition(bookId, 'zh') ? index.entries.filter(row => row.bookId === bookId && row.locale === 'zh').map(chapter) : undefined);
    return [{ ...book, bookId, entries, about }];
  }));
}

export function workKnownIssues(locale: Locale) {
  return readPreviewFile('about/work-' + locale + '.md');
}

/** A note beside a book is always a file. A chapter can come with its text from the backend. */
export function readPreviewFile(source: string, given?: string) {
  if (!/^[\w/-]+\.md$/.test(source)) throw new Error('Invalid preview source');
  const data = given === undefined ? readFile(source) : Buffer.from(given);
  // Preserve the source line and make only the printed URL clickable.
  const text = data.toString('utf8').replace(/^((?:资料｜|Source \| ).*?(?:\u3000| {2}))(https:\/\/[^\s<>]+)$/gm, '$1<$2>');
  const parsed = parseMarkdown(text);
  try { checkSourceLinks(parsed.tree); } catch { throw new Error('Unexpected source link in ' + source); }
  return { ...parsed, sha256: digest(data) };
}

/** A text below /books/ links to whole https addresses only. */
export function checkSourceLinks(tree: LoadedChapter['tree']) {
  walkMarkdown(tree, node => {
    if (node.type !== 'link') return;
    const url = URL.canParse(node.url) ? new URL(node.url) : null;
    if (url?.protocol !== 'https:' || url.username || url.password) throw new Error('a link must be a full https address');
  });
}

export function previewChapters(edition: PreviewEdition): LoadedChapter[] {
  return edition.entries.flatMap(row => {
    if (!row.source) return [];
    const { sha256, ...parsed } = readPreviewFile(row.source, backendContent()?.chapter(row.bookId, row.locale, row.slug).text);
    if (parsed.title !== row.title) throw new Error('Unexpected heading in ' + row.source);
    return [{
      ...parsed, entry: {
        id: row.slug, bookId: row.bookId, locale: row.locale, title: row.title, slug: row.slug,
        order: row.order + 1, number: row.number, part: row.part ?? 0, source: row.source, sha256,
        status: 'reviewed-draft', revision: 'revised', review: 'book/editions/index.json',
      },
    }];
  });
}
