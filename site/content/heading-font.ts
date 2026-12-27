import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

// The bundled bold font holds only the characters that titles need. `npm run heading-font` builds it.

export const headingFontFile = path.join('site', 'public', 'fonts', 'VibeHeadingSerif-Bold.woff2');
/** The largest font file a first visit may load. */
export const headingFontLimit = 150_000;

// A file-size preflight only. Browser loading, glyph coverage and first-load transfer need separate checks.
export function subsetBytes(bytes: Buffer) {
  assert.ok(bytes.length <= headingFontLimit, `Heading WOFF2 exceeds ${headingFontLimit} bytes`);
  assert.ok(bytes.length > 48 && bytes.toString('latin1', 0, 4) === 'wOF2' &&
    bytes.readUInt32BE(8) === bytes.length && bytes.readUInt16BE(12) > 0 &&
    bytes.readUInt32BE(20) > 0 && bytes.readUInt32BE(20) <= bytes.length - 48, 'Invalid WOFF2 header');
  return bytes.length;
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

let bundled: ReadonlySet<string> | undefined;

/**
 * Whether the bundled font has every character of a title. A title it cannot set whole uses the
 * reading font instead, so that no reader sees two typefaces in one line.
 */
export function inHeadingFont(title: string) {
  bundled ??= fontCharacters(readFileSync(headingFontFile));
  return [...title].every(character => bundled!.has(character));
}
