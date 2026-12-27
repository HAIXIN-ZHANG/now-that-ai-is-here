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
