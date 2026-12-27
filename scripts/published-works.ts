import { readdirSync, writeFileSync } from 'node:fs';
import { publishedView, register } from '../site/config/works.ts';

const view = publishedView(register);

// Everything in site/public is copied to the site as it is, so a draft's pictures cannot wait there.
const assets = readdirSync(new URL('../site/public/', import.meta.url), { recursive: true, encoding: 'utf8' }).map(file => '/' + file);
for (const [id, { visibility, editions, named }] of Object.entries(register.works)) {
  if (visibility === 'published') continue;
  const covers = [...Object.values(editions), ...Object.values(named)].map(({ readerCover }) => readerCover);
  if (assets.some(file => covers.includes(file) || file.split(/[/.]/).some(part => part === id || part.startsWith(id + '-')))) {
    throw new Error(`Work "${id}" is a draft, but a file of its own is already in site/public`);
  }
}

// The site and its browser scripts import only this file, so a draft has no way into them.
writeFileSync(new URL('../site/config/published.ts', import.meta.url),
  '// Written by `npm run codegen` from works.ts. Do not edit.\n' +
  `export const published = ${JSON.stringify(view, null, 2)} as const;\n`);

// The shelf's books are folders. Reading them all here checks every text before a build starts.
// The import waits for the file written above, which the shelf reads its section from.
const { publishedBooks, readShelf, shelfDirectory } = await import('../site/content/shelf-books.ts');
const shelf = readShelf(shelfDirectory);
const all = shelf.books;
const live = publishedBooks(shelf);

// One list of everything this build publishes. Drafts are counted and never named: build logs are public.
const texts = (rows: readonly { slug: string }[]) => rows.length === 1 ? rows[0].slug : `${rows[0].slug}-${rows.at(-1)!.slug}, ${rows.length} texts`;
console.log(`This build publishes ${2 + Object.keys(view.works).length + live.length} works:`);
console.log(`  work, life${Object.keys(view.works).map(id => ', ' + id).join('')}`);
for (const { id, editions } of live) {
  console.log(`  shelf/${id}: ` + Object.values(editions).map(({ locale, title, entries }) => `${locale} ${title} (${texts(entries)})`).join('; '));
}
const ready = all.filter(book => book.visibility === 'published').length - live.length;
if (ready) console.log(`  The shelf is not open yet, so ${ready} of its books wait. Open it in site/config/works.ts.`);
const drafts = all.filter(book => book.visibility === 'draft').length + Object.keys(register.works).length - Object.keys(view.works).length;
if (drafts) console.log(`  Not published: ${drafts} marked draft.`);
