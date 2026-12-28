import { readFileSync } from 'node:fs';
import path from 'node:path';
import { shelfFont } from './heading-font.ts';
import { shelfEditions } from './shelf-books.ts';
import { shelfPlace, shelfPlaceFile } from './shelf-place.ts';

/** Everything the site serves below /shelf-files/: the covers of the books it shows, the font of their titles, and a file per book for the reader who goes on with it from the home page. A release holds these and nothing else. */
export function shelfFiles() {
  const editions = shelfEditions(), font = editions.length ? shelfFont() : null;
  const files: { file: string; read: () => Buffer }[] = editions.flatMap(({ shelf, coverFile }) => coverFile && shelf.cover ? [{ file: path.basename(shelf.cover), read: () => readFileSync(coverFile) }] : []);
  if (font) files.push({ file: font.file, read: () => font.bytes });
  files.push(...editions.map(edition => ({ file: shelfPlaceFile(edition), read: () => Buffer.from(JSON.stringify(shelfPlace(edition))) })));
  // A static export refuses a route without a single file, so an empty shelf says that it is empty.
  return files.length ? files : [{ file: 'none.json', read: () => Buffer.from('[]') }];
}
