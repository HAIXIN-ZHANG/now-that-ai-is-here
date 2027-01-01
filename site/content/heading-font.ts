import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

// Two files of one bold font hold only the characters that titles need. The first has the site's own titles.
// The second has what the shelf's titles need besides, and a page that shows none of them never loads it.
// `npm run heading-font` builds both, and `npm run shelf publish` the second.

export const headingFontFile = path.join('site', 'public', 'fonts', 'VibeHeadingSerif-Bold.woff2');
export const shelfFontFile = path.join('book', 'shelf', 'titles.woff2');
/** The largest size of the site's own file, because a first visit loads it. */
export const headingFontLimit = 150_000;

// A file-size preflight only. Browser loading, glyph coverage and first-load transfer need separate checks.
export function subsetBytes(bytes: Buffer, limit = headingFontLimit) {
  assert.ok(bytes.length <= limit, `Heading WOFF2 exceeds ${limit} bytes`);
  assert.ok(bytes.length > 48 && bytes.toString('latin1', 0, 4) === 'wOF2' &&
    bytes.readUInt32BE(8) === bytes.length && bytes.readUInt16BE(12) > 0 &&
    bytes.readUInt32BE(20) > 0 && bytes.readUInt32BE(20) <= bytes.length - 48, 'Invalid WOFF2 header');
  return bytes.length;
}

/** The characters a WOFF2 subset can draw, read from its own character table. */
export function fontCharacters(bytes: Buffer, limit?: number) {
  subsetBytes(bytes, limit);
  let at = 48, before = 0, start = -1;
  for (let i = 0; i < bytes.readUInt16BE(12); i++) {
    const flags = bytes[at++], table = flags & 63, version = flags >> 6;
    assert.ok(table < 63, 'Custom font table');
    const size = () => { let length = 0, byte; do { byte = bytes[at++]; length = length * 128 + (byte & 127); } while (byte & 128); return length; };
    if (table === 0) start = before;
    // Outlines and their index (10 and 11) are stored in a shorter form unless the version is 3, and other tables unless it is 0.
    const length = size();
    before += version === (table === 10 || table === 11 ? 3 : 0) ? length : size();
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

type Fonts = { site: ReadonlySet<string>; shelf: ReadonlySet<string>; bytes: Buffer | null };
let fonts: Fonts | undefined;

/** The private preview names a file of its own, which Git ignores. A build never reads it: see privateShelf. */
function readFonts(): Fonts {
  const preview = process.env.NODE_ENV === 'development' && !process.env.CI && process.env.SHELF_PREVIEW_FONT;
  const file = preview || shelfFontFile, bytes = existsSync(file) ? readFileSync(file) : null;
  return { site: fontCharacters(readFileSync(headingFontFile)), shelf: bytes ? fontCharacters(bytes, Infinity) : new Set(), bytes };
}

/**
 * Whether the bundled font has every character of a title. A title it cannot set whole uses the
 * reading font instead, so that no reader sees two typefaces in one line.
 */
export function inHeadingFont(title: string) {
  const { site, shelf } = fonts ??= readFonts();
  return [...title].every(character => site.has(character) || shelf.has(character));
}

/** The shelf's own font file: its name, its bytes, and the characters a browser should load it for. */
export function shelfFont() {
  const { site, shelf, bytes } = fonts ??= readFonts();
  const codes = [...shelf].filter(character => !site.has(character)).map(character => character.codePointAt(0)!).sort((a, b) => a - b);
  if (!bytes || !codes.length) return null;
  return { file: `titles-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.woff2`, bytes, range: codes.map(code => 'U+' + code.toString(16)).join(',') };
}
