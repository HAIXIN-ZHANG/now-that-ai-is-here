// Run after verify:export, from the repository root:
// node scripts/heading-characters.ts site/out [subset.woff2] > chars.txt
// stdout is a UTF-8 character list without a trailing newline. Counts go to stderr.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { volumePartPath, volumeParts } from '../site/config/volume-map-paths.ts';
import type { Locale } from '../site/config/i18n.ts';
import { getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { chapterNumber, chapterPath } from '../site/content/manifest.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { readingPartTitle } from '../site/content/reading-parts.ts';

const landingPage = 'zh/books/index.html';
type Opening = {
  locale: Locale;
  title: string;
  number?: string;
  chapter?: { label: string; sha256: string };
};

// Enumerate the live editions, never beta proofs, previous editions or unfilled slots.
export async function headingPages() {
  const pages = new Map<string, Opening>();
  function add(route: string, opening: Opening) {
    const page = route.slice(1) + 'index.html';
    assert.ok(!pages.has(page), 'Duplicate heading route: ' + route);
    pages.set(page, opening);
  }
  const work = await getRevisedBook();
  const english = await getReaderEnglishProofs();
  assert.equal(work.length, 51);
  assert.equal(english.length, work.length);
  for (const { entry } of [...work, ...english.map(item => item.body)]) {
    const { locale, title, sha256, part } = entry;
    add(chapterPath(entry), { locale, title, number: chapterNumber(entry)?.toString(),
      chapter: { label: readingPartTitle(part, locale), sha256 } });
  }
  for (const edition of previewEditions()) {
    for (const row of edition.entries) {
      if (!row.source || !row.sha256) continue;
      add(chapterPath(row), { locale: row.locale, title: row.title, number: row.number?.toString(),
        chapter: { label: row.partTitle ?? row.label, sha256: row.sha256 } });
    }
  }
  for (const locale of ['zh', 'en'] as const) {
    for (const part of volumeParts) {
      const number = readingPartTitle(part, 'en').match(/^Part ([IVX]+) · /)?.[1];
      assert.ok(number, 'Missing part numeral: ' + part);
      add(volumePartPath(part, locale), { locale, number, title: readingPartTitle(part, locale).split(' · ')[1] });
    }
  }
  return pages;
}

// Match only the static opener markup. Unknown markup or changed text needs review.
export function openingText(page: string, html: string, opening: Opening): string[] {
  const { locale, chapter, title, number } = opening;
  assert.ok(html.includes('<html lang="' + (locale === 'zh' ? 'zh-CN' : 'en') + '"'), page + ': wrong language');
  const headers = [...html.matchAll(/<header class="(chapter-opener|volume-part-start)(?: [^"]*)?">([\s\S]*?)<\/header>/g)];
  assert.equal(headers.length, 1, page + ': expected one opener');
  const [, kind, body] = headers[0];
  assert.equal(kind, chapter ? 'chapter-opener' : 'volume-part-start', page);
  if (chapter) {
    const article = html.match(/<article class="chapter-prose"[^>]*>/)?.[0];
    assert.ok(article?.includes('data-source-sha256="' + chapter.sha256 + '"'), page + ': stale chapter');
  }
  const fields = [...body.matchAll(/<p class="(chapter-part-label|chapter-number|volume-part-number)"[^>]*>([^<]*)<\/p>|<h1\b[^>]*>([\s\S]*?)<\/h1>/g)]
    .map(([, role, text, heading]) => {
      if (role) return [role, text];
      if (!chapter) return ['title', heading];
      const label = heading.match(/^<a class="heading-link"(?: href="#[^"]+")?>(.+)<\/a>$/)?.[1];
      assert.ok(label, page + ': invalid title link');
      return ['title', locale === 'zh' ? label.replace(/<span class="title-word">(\p{Script=Han}{2,4})<\/span>/gu, '$1') : label];
    });
  const expected: [string, string][] = [];
  if (chapter) expected.push(['chapter-part-label', chapter.label]);
  if (number !== undefined) expected.push([chapter ? 'chapter-number' : 'volume-part-number', number]);
  expected.push(['title', title]);
  for (const [i, [role, value]] of expected.entries()) {
    const escaped = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
    assert.ok(value.trim() && fields[i]?.[0] === role && fields[i][1] === escaped, page + ': unexpected ' + role);
  }
  assert.equal(fields.length, expected.length, page + ': extra heading text');
  return expected.map(([, text]) => text);
}

/** Everything the Chinese landing page sets in the heading font: its titles and the day of each update. */
export function landingHeadings(html: string): string[] {
  assert.ok(html.includes('<html lang="zh-CN"'), landingPage + ': wrong language');
  const start = html.indexOf('class="landing-body"'), end = html.indexOf('<footer', start);
  assert.ok(start > 0 && end > start, landingPage + ': missing page body');
  const headings = [...html.slice(start, end).matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>|<time\b[^>]*>[\s\S]*?<b>(\d+)<\/b>/g)]
    .map(([, , title, day]) => (day ?? title).replace(/<[^>]+>/g, '').replaceAll('&quot;', '"').replaceAll('&#x27;', "'")
      .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));
  // The opening, three sections, three books, six directions, and a day and a title for each of three updates.
  assert.equal(headings.length, 19, landingPage + ': unexpected number of headings');
  assert.ok(headings.every(text => text.trim()), landingPage + ': empty heading');
  return headings;
}

/** The characters a WOFF2 subset can draw, read from its own character table. */
export function fontCharacters(bytes: Buffer) {
  subsetBytes(bytes);
  let at = 48, before = 0, start = -1;
  for (let i = 0; i < bytes.readUInt16BE(12); i++) {
    const flags = bytes[at++];
    assert.ok(flags < 63, 'Transformed or custom font table');
    if (flags === 0) start = before;
    let length = 0, byte;
    do { byte = bytes[at++]; length = length * 128 + (byte & 127); } while (byte & 128);
    before += length;
  }
  assert.ok(start >= 0, 'Font has no character table');
  const cmap = brotliDecompressSync(bytes.subarray(at, at + bytes.readUInt32BE(20))).subarray(start);
  const table = cmap.subarray(cmap.readUInt32BE(8)), segments = table.readUInt16BE(6) / 2;
  assert.equal(table.readUInt16BE(0), 4, 'Unexpected character table');
  const characters = new Set<string>();
  for (let i = 0; i < segments; i++) {
    const last = table.readUInt16BE(14 + 2 * i);
    for (let code = table.readUInt16BE(16 + 2 * (segments + i)); code <= last && code < 0xffff; code++) characters.add(String.fromCharCode(code));
  }
  return characters;
}

/** Stops with the title and the characters it needs, before a reader sees two typefaces in one line. */
export function assertDrawable(texts: Iterable<string>, font: ReadonlySet<string>, page: string) {
  for (const text of texts) {
    const missing = [...new Set(text)].filter(character => !font.has(character));
    assert.ok(!missing.length, `${page}: the heading font has no ${missing.join(' ')} for “${text}”. ` +
      'Add the characters to VibeHeadingSerif-Bold.woff2 (docs/engineering.md) or reword the title.');
  }
}

export function collectCharacters(directory: string, pages: ReadonlyMap<string, Opening>, font?: ReadonlySet<string>) {
  const root = realpathSync(directory);
  const characters = new Set<string>();
  let strings = 0;
  for (const [page, opening] of pages) {
    const file = path.join(root, page);
    assert.ok(file.startsWith(root + path.sep), 'Invalid heading route: ' + page);
    assert.equal(realpathSync(file), file, page + ': linked page');
    const texts = openingText(page, readFileSync(file, 'utf8'), opening);
    if (font) assertDrawable(texts, font, page);
    for (const text of texts) {
      strings++;
      for (const character of text) characters.add(character);
    }
  }
  const chars = [...characters].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join('');
  return { chars, pages: pages.size, strings, characters: characters.size };
}

/** Every exported heading in the bundled font, checked against the font itself. */
export async function verifyHeadingFont(directory: string) {
  const font = fontCharacters(readFileSync(path.join(directory, 'fonts/VibeHeadingSerif-Bold.woff2')));
  const { pages } = collectCharacters(directory, await headingPages(), font);
  assertDrawable(landingHeadings(readFileSync(path.join(directory, landingPage), 'utf8')), font, landingPage);
  return { pages: pages + 1, characters: font.size };
}

// A file-size preflight only. Browser loading, glyph coverage and first-load transfer need separate checks.
export function subsetBytes(bytes: Buffer) {
  assert.ok(bytes.length <= 150_000, 'Heading WOFF2 exceeds 150000 bytes');
  assert.ok(bytes.length > 48 && bytes.toString('latin1', 0, 4) === 'wOF2' &&
    bytes.readUInt32BE(8) === bytes.length && bytes.readUInt16BE(12) > 0 &&
    bytes.readUInt32BE(20) > 0 && bytes.readUInt32BE(20) <= bytes.length - 48, 'Invalid WOFF2 header');
  return bytes.length;
}

if (import.meta.main) {
  const [directory, font, ...extra] = process.argv.slice(2);
  assert.ok(directory && !extra.length, 'Expected export directory and optional WOFF2 file');
  const woff2FileBytes = font ? subsetBytes(readFileSync(font)) : undefined;
  const { chars, ...counts } = collectCharacters(directory, await headingPages());
  const landing = landingHeadings(readFileSync(path.join(directory, landingPage), 'utf8'));
  const all = [...new Set(chars + landing.join(''))].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!);
  console.error(JSON.stringify({ ...counts, landing: landing.length, characters: all.length, woff2FileBytes }));
  process.stdout.write(all.join(''));
}
