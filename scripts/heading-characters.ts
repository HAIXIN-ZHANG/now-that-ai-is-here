// Run after verify:export, from the repository root:
// node scripts/heading-characters.ts site/out [subset.woff2] > chars.txt
// stdout is a UTF-8 character list without a trailing newline. Counts go to stderr.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { volumePartPath, volumeParts } from '../site/config/volume-map-paths.ts';
import type { Locale } from '../site/config/i18n.ts';
import { getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { chapterNumber, chapterPath } from '../site/content/manifest.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { readingPartTitle } from '../site/content/reading-parts.ts';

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

export function collectCharacters(directory: string, pages: ReadonlyMap<string, Opening>) {
  const root = realpathSync(directory);
  const characters = new Set<string>();
  let strings = 0;
  for (const [page, opening] of pages) {
    const file = path.join(root, page);
    assert.ok(file.startsWith(root + path.sep), 'Invalid heading route: ' + page);
    assert.equal(realpathSync(file), file, page + ': linked page');
    for (const text of openingText(page, readFileSync(file, 'utf8'), opening)) {
      strings++;
      for (const character of text) characters.add(character);
    }
  }
  const chars = [...characters].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join('');
  return { chars, pages: pages.size, strings, characters: characters.size };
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
  console.error(JSON.stringify({ ...counts, woff2FileBytes }));
  process.stdout.write(chars);
}
