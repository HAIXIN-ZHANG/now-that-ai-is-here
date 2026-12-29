import printed from '../../book/print/volume-one/revised-a5-chapters.json' with { type: 'json' };
import { digest } from './source-digest.ts';
import { volumeTwoProofs } from './downloads.ts';
import { localEntries } from './local-edition.ts';
import { chapterNumber } from './manifest.ts';
import { previewEditions, type PreviewEntry } from './preview-books.ts';

/** The Volume I chapters whose text on the website is newer than the one in the revised PDF. Codegen passes them to the download links. */
export function revisedSincePrint(entries = localEntries) {
  const inPdf: Readonly<Record<string, string>> = printed;
  return entries.filter(({ id, sha256 }) => inPdf[id] !== sha256).map(entry => chapterNumber(entry) ?? (entry.part ? 'closing' : 'opening'));
}

// The print process hashed the rows with these fields in this order.
const printedFields = ['bookId', 'locale', 'order', 'kind', 'title', 'slug', 'source', 'sha256', 'number', 'part', 'partTitle', 'label'];

/** What the Volume II print process recorded about its texts. */
export const printedDigest = (entries: readonly PreviewEntry[]) => digest(JSON.stringify(entries, printedFields));

/** The Volume II editions that have changed since their PDF was made. */
export function volumeTwoSincePrint() {
  return previewEditions().filter(({ bookId, locale, entries }) => bookId === 'life' &&
    printedDigest(entries) !== volumeTwoProofs[locale].sourceChaptersSha256).map(({ locale }) => locale);
}
