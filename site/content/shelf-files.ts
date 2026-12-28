import { readFileSync } from 'node:fs';
import path from 'node:path';
import { shelfFont } from './heading-font.ts';
import { shelfEditions } from './shelf-books.ts';

/** Everything the site serves below /shelf-files/: the covers of the books it shows, and the font of their titles. A release holds these and nothing else. */
export function shelfFiles() {
  const editions = shelfEditions(), font = editions.length ? shelfFont() : null;
  const files: { file: string; read: () => Buffer }[] = editions.flatMap(({ shelf, coverFile }) => coverFile && shelf.cover ? [{ file: path.basename(shelf.cover), read: () => readFileSync(coverFile) }] : []);
  if (font) files.push({ file: font.file, read: () => font.bytes });
  // A static export refuses a route without a single file, so an empty shelf says that it is empty.
  return files.length ? files : [{ file: 'none.json', read: () => Buffer.from('[]') }];
}
