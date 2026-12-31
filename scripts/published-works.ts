import catalogue from '../site/content/practice-catalogue.json' with { type: 'json' };
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { backendContent } from '../site/content/backend-content.ts';
import { publishedView, register } from '../site/config/works.ts';
import { clearAbandonedPreview, requireShelf, work } from './shelf-state.ts';

requireShelf('book/shelf', work);
clearAbandonedPreview();

const view = publishedView(register);
// The English front door needs version 1 of the project and no more, as in practice-opening.ts.
const firstVersion = catalogue.project.topics.slice(0, catalogue.project.versions[0]!.stages!.at(-1)!.end);
const given = backendContent();
const practiceOpen = given ? given.works('en').some(({ details }) => details.project === true) : firstVersion.every(item =>
  existsSync('book/practice/en/topics/' + (typeof item === 'string' ? item : item.id) + '.md'));

// Everything in site/public is copied to the site as it is, so a draft's pictures cannot wait there.
const assets = readdirSync(new URL('../site/public/', import.meta.url), { recursive: true, encoding: 'utf8' }).map(file => '/' + file);
for (const [id, { visibility, editions, named }] of Object.entries(register.works)) {
  if (visibility === 'published') continue;
  const covers = [...Object.values(editions), ...Object.values(named)].map(({ readerCover }) => readerCover);
  if (assets.some(file => covers.includes(file) || file.split(/[/.]/).some(part => part === id || part.startsWith(id + '-')))) {
    throw new Error(`Work "${id}" is a draft, but a file of its own is already in site/public`);
  }
}

// The site and its browser scripts import only this file, so a draft has no way into them. The shelf
// is one yes or no, never a list: a page that shows its books passes their facts down.
type Shelf = { name: Record<'zh' | 'en', string>; line: string; path: string; kinds: Record<'zh' | 'en', { id: string; name: string }[]> };
let sincePrint: (number | string)[] = [];
const write = (shelf?: Shelf) => writeFileSync(new URL('../site/config/published.ts', import.meta.url),
  '// Written by `npm run codegen` from works.ts and book/shelf. Do not edit.\n' +
  `export const published = ${JSON.stringify(view, null, 2)} as const;\nexport const englishPracticeOpen: boolean = ${practiceOpen};\nexport const shelfOpen: boolean = ${Boolean(shelf)};\n` +
  `/** Volume I chapters that are newer on the website than in the revised PDF. */\nexport const revisedSincePrint: readonly (number | 'opening' | 'closing')[] = ${JSON.stringify(sincePrint)};\n` +
  `/** The section's name, line, address and the kinds of text it holds, for browser code. A closed shelf has none, so no script can mention it. */\n` +
  `export const publishedShelf: { name: Record<'zh' | 'en', string>; line: string; path: string; kinds: Record<'zh' | 'en', { id: string; name: string }[]> } | null = ${JSON.stringify(shelf ?? null)};\n`);
write();

// These imports wait for the file written above, which the list of taken names needs.
const { revisedSincePrint } = await import('../site/content/print-differences.ts');
sincePrint = revisedSincePrint();
write();
// The shelf's books are folders. Reading them all here checks every text before a build starts.
const { kindsWithBooks, readableBooks, readShelf, shelfDirectory } = await import('../site/content/shelf-books.ts');
const { books } = readShelf(shelfDirectory);
const live = readableBooks({ books });
if (live.length) {
  const { shelfLine: line, shelfName: name, shelfPath: path } = await import('../site/config/shelf-section.ts');
  write({ name, line, path, kinds: kindsWithBooks({ books }) });
}

// One list of everything this build publishes. Drafts are counted and never named: build logs are public.
const texts = (rows: readonly { slug: string }[]) => rows.length === 1 ? rows[0].slug : `${rows[0].slug}-${rows.at(-1)!.slug}, ${rows.length} texts`;
console.log(`This build publishes ${2 + Object.keys(view.works).length + live.length} works:`);
console.log(`  work, life${Object.keys(view.works).map(id => ', ' + id).join('')}`);
for (const { id, editions } of live) {
  console.log(`  shelf/${id}: ` + Object.values(editions).map(({ locale, title, entries }) => `${locale} ${title} (${texts(entries)})`).join('; '));
}
if (books.length > live.length) console.log(`  Withdrawn from the shelf: ${books.length - live.length}.`);
const drafts = Object.keys(register.works).length - Object.keys(view.works).length;
if (drafts) console.log(`  Not published: ${drafts} marked draft.`);

const { contentWarnings } = await import('./content-warnings.ts');
for (const warning of await contentWarnings()) console.log(`  Warning. ${warning}.`);
