import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { brotliCompressSync, constants } from 'node:zlib';

// Writes a small WOFF2 from Source Han Serif CN Bold: the wanted characters with their original outlines and
// widths, and the four layout rules that titles use (kerning, half-width punctuation, ligatures and the local
// forms of Chinese). fontkit comes with the locked Next.js and reads the outlines. It cannot write a web font
// that a browser accepts, so the tables are written here. The same characters always give the same bytes.

/** Source Han Serif CN Bold 2.003, from Adobe's release. The lookup numbers below belong to this file alone. */
export const sourceSha256 = '4ee555ae58b3d22f6a95c2c494f2c36b7cccfc1d2224635f6461a03756f0e3c1';
const lookups = { ccmp: 2, liga: 4, proportional: 8, loclLatin: 10, loclChinese: 11, halt: 4, kern: 5 };
const curlyQuotes = '‘’“”';

type Outline = { command: 'moveTo' | 'lineTo' | 'bezierCurveTo' | 'closePath'; args: number[] };
type SourceFont = {
  hasGlyphForCodePoint(code: number): boolean;
  glyphForCodePoint(code: number): { id: number };
  getGlyph(id: number): { advanceWidth: number; path: { commands: Outline[] } };
};
type Glyph = { id: number; code: number | null; width: number; outline: Outline[] };
type Rule = { from: number[]; to: number };

function openFont(bytes: Buffer): SourceFont {
  // Next.js compiles the package into one file without types.
  const { default: load } = createRequire(import.meta.url)('next/dist/compiled/@next/font/dist/fontkit');
  return (load.default ?? load)(bytes);
}

const words = (...values: number[]) => {
  const bytes = Buffer.alloc(values.length * 2);
  values.forEach((value, index) => bytes.writeUInt16BE(value & 0xffff, index * 2));
  return bytes;
};
const longs = (...values: number[]) => {
  const bytes = Buffer.alloc(values.length * 4);
  values.forEach((value, index) => bytes.writeUInt32BE(value >>> 0, index * 4));
  return bytes;
};
const padded = (bytes: Buffer) => Buffer.concat([bytes, Buffer.alloc(-bytes.length & 3)]);
const range = (count: number) => Array.from({ length: count }, (_, index) => index);

// Reading the source's layout tables. Every offset counts from the start of the table that holds it.
const at = (table: Buffer, index = 0) => table.readUInt16BE(index);
const follow = (table: Buffer, index: number) => table.subarray(at(table, index));
const list = (table: Buffer, index = 0) => range(at(table, index)).map(i => at(table, index + 2 + 2 * i));

function sourceTable(font: Buffer, tag: string) {
  for (let i = 12; i < 12 + 16 * at(font, 4); i += 16) {
    if (font.toString('latin1', i, i + 4) === tag) return font.subarray(font.readUInt32BE(i + 8), font.readUInt32BE(i + 8) + font.readUInt32BE(i + 12));
  }
  throw new Error('The source font has no ' + tag);
}

function subtables(table: Buffer, index: number, type: number) {
  const lookup = follow(follow(table, 8), 2 + 2 * index);
  if (at(lookup) !== type || at(lookup, 2)) throw new Error('Unexpected layout rule in the source font');
  return list(lookup, 4).map(offset => lookup.subarray(offset));
}

const ranges = (table: Buffer) => range(at(table, 2)).map(i => [0, 2, 4].map(part => at(table, 4 + 6 * i + part)));
const covered = (table: Buffer) => at(table) === 1 ? list(table, 2)
  : ranges(table).flatMap(([first, last]) => range(last - first + 1).map(i => first + i));
const classes = (table: Buffer) => new Map(at(table) === 1 ? list(table, 4).map((value, i): [number, number] => [at(table, 2) + i, value])
  : ranges(table).flatMap(([first, last, value]) => range(last - first + 1).map((i): [number, number] => [first + i, value])));

function substitutions(gsub: Buffer, index: number): Rule[] {
  const ligatures = index === lookups.ccmp || index === lookups.liga;
  return subtables(gsub, index, ligatures ? 4 : 1).flatMap(table => {
    const targets = list(table, 4);
    return covered(follow(table, 2)).flatMap((first, i): Rule[] => {
      if (!ligatures) return [{ from: [first], to: targets[i] }];
      const group = table.subarray(targets[i]);
      return list(group).map(offset => {
        const rule = group.subarray(offset);
        return { from: [first, ...range(at(rule, 2) - 1).map(j => at(rule, 4 + 2 * j))], to: at(rule) };
      });
    });
  });
}

/**
 * The rules that change a glyph. The source draws an apostrophe as wide as a Chinese character, and has a narrow one that
 * a page must ask for. Here Latin text in any language but Chinese gets the narrow quotes by itself, like the other local forms.
 */
function formRules(gsub: Buffer, quotes: ReadonlySet<number>) {
  const [ccmp, liga, latin, chinese] = [lookups.ccmp, lookups.liga, lookups.loclLatin, lookups.loclChinese].map(index => substitutions(gsub, index));
  return { ccmp, liga, latin: [...latin, ...substitutions(gsub, lookups.proportional).filter(({ from }) => quotes.has(from[0]))], chinese };
}

/** The distance that the source puts between each pair of kept glyphs. The first table with a rule decides. */
function kerning(gpos: Buffer, kept: ReadonlySet<number>) {
  const pairs = new Map<number, Map<number, number>>();
  const add = (first: number, second: number, value: number) => {
    const row = pairs.get(first) ?? new Map<number, number>();
    if (!row.has(second)) row.set(second, value);
    pairs.set(first, row);
  };
  for (const table of subtables(gpos, lookups.kern, 2)) {
    const firsts = covered(follow(table, 2));
    if (at(table) === 1) {
      list(table, 8).forEach((offset, i) => {
        if (kept.has(firsts[i])) for (const j of range(at(table, offset))) {
          const second = at(table, offset + 2 + 4 * j);
          if (kept.has(second)) add(firsts[i], second, table.readInt16BE(offset + 4 + 4 * j));
        }
      });
      continue;
    }
    const left = classes(follow(table, 8)), right = classes(follow(table, 10));
    for (const first of firsts.filter(id => kept.has(id))) for (const second of kept) {
      add(first, second, table.readInt16BE(16 + 2 * (at(table, 14) * (left.get(first) ?? 0) + (right.get(second) ?? 0))));
    }
  }
  return pairs;
}

// Writing layout tables.
function offsets(items: readonly Buffer[], start: number) {
  let next = start;
  return items.map(item => (next += item.length) - item.length);
}
const linked = (items: readonly Buffer[], lead = Buffer.alloc(0)) =>
  Buffer.concat([lead, words(items.length, ...offsets(items, lead.length + 2 + 2 * items.length)), ...items]);
const tagged = (items: readonly [string, Buffer][]) => Buffer.concat([words(items.length),
  ...offsets(items.map(([, data]) => data), 2 + 6 * items.length).flatMap((offset, i) => [Buffer.from(items[i][0]), words(offset)]), ...items.map(([, data]) => data)]);
const coverage = (glyphs: readonly number[]) => words(1, glyphs.length, ...glyphs);

/** One table per first glyph, in glyph order. The kerning form has two more fields before the list. */
function byFirstGlyph(groups: ReadonlyMap<number, Buffer>, kern = false) {
  const keys = [...groups.keys()].sort((a, b) => a - b);
  const body = linked(keys.map(key => groups.get(key)!), kern ? words(1, 0, 4, 0) : words(1, 0));
  body.writeUInt16BE(body.length, 2);
  return Buffer.concat([body, coverage(keys)]);
}

type Lookup = { tag: string; type: number; tables: Buffer[]; language?: 'latin' | 'chinese' };
function layoutTable(rules: readonly Lookup[]) {
  const features = rules.map((rule, index) => ({ ...rule, index })).sort((a, b) => a.tag.localeCompare(b.tag) || a.index - b.index);
  const language = (wanted?: Lookup['language']) => {
    const chosen = range(features.length).filter(i => !features[i].language || features[i].language === wanted);
    return words(0, 0xffff, chosen.length, ...chosen);
  };
  const scripts = ['DFLT', 'hani', 'latn'].map((tag): [string, Buffer] => {
    const usual = language(tag === 'latn' ? 'latin' : undefined);
    return [tag, tag === 'DFLT' ? Buffer.concat([words(4, 0), usual])
      : Buffer.concat([words(10, 1), Buffer.from('ZHS '), words(10 + usual.length), usual, language('chinese')])];
  });
  const parts = [tagged(scripts), tagged(features.map(({ tag, index }) => [tag, words(0, 1, index)])),
    linked(rules.map(({ type, tables }) => linked(tables, words(type, 0))))];
  return Buffer.concat([words(1, 0, ...offsets(parts, 10)), ...parts]);
}

function layoutTables(source: Buffer, glyphs: readonly Glyph[], rules: ReturnType<typeof formRules>) {
  const place = new Map(glyphs.map(({ id }, index) => [id, index + 1]));
  const gpos = sourceTable(source, 'GPOS');
  const keptOf = (all: readonly Rule[]) => all.filter(({ from, to }) => [...from, to].every(id => place.has(id)))
    .map(({ from, to }) => ({ from: from.map(id => place.get(id)!), to: place.get(to)! }));
  const joined = (all: readonly Rule[]) => {
    const groups = Map.groupBy(keptOf(all), ({ from }) => from[0]);
    return byFirstGlyph(new Map([...groups].map(([first, rules]) =>
      [first, linked(rules.map(({ from, to }) => words(to, from.length, ...from.slice(1))))])));
  };
  const local = (all: readonly Rule[]) => {
    const single = keptOf(all).sort((a, b) => a.from[0] - b.from[0]);
    return Buffer.concat([words(2, 6 + 2 * single.length, single.length, ...single.map(({ to }) => to)), coverage(single.map(({ from }) => from[0]))]);
  };
  const pairs = new Map([...kerning(gpos, new Set(place.keys()))].flatMap(([first, row]): [number, Buffer][] => {
    const values = [...row].filter(([, value]) => value).map(([second, value]) => [place.get(second)!, value]).sort((a, b) => a[0] - b[0]);
    return values.length ? [[place.get(first)!, words(values.length, ...values.flat())]] : [];
  }));
  const half = subtables(gpos, lookups.halt, 1).flatMap(table => {
    const kept = covered(follow(table, 2)).flatMap(id => place.get(id) ?? []).sort((a, b) => a - b);
    if (at(table) !== 1 || ![4, 5].includes(at(table, 4))) throw new Error('Unexpected punctuation rule in the source font');
    const size = at(table, 4) === 4 ? 8 : 10;
    return kept.length ? [Buffer.concat([words(1, size), table.subarray(4, size), coverage(kept)])] : [];
  });
  const forms: Lookup[] = [
    { tag: 'ccmp', type: 4, tables: [joined(rules.ccmp)] }, { tag: 'liga', type: 4, tables: [joined(rules.liga)] },
    { tag: 'locl', type: 1, tables: [local(rules.latin)], language: 'latin' },
    { tag: 'locl', type: 1, tables: [local(rules.chinese)], language: 'chinese' },
  ];
  const used = [rules.ccmp, rules.liga, rules.latin, rules.chinese];
  return {
    GSUB: layoutTable(forms.filter((_, i) => keptOf(used[i]).length)),
    GPOS: layoutTable([{ tag: 'halt', type: 1, tables: half }, { tag: 'kern', type: 2, tables: [byFirstGlyph(pairs, true)] }]),
  };
}

// Writing the outlines, in the compact form of a CFF table.
function indexed(items: readonly Buffer[]) {
  return items.length ? Buffer.concat([words(items.length), Buffer.from([4]), longs(1, ...offsets(items, 1).map((start, i) => start + items[i].length)), ...items]) : words(0);
}
function number(value: number) {
  if (Math.abs(value) <= 107) return [139 + value];
  if (Math.abs(value) <= 1131) return [(value > 0 ? 247 : 251) + (Math.abs(value) - 108 >> 8), Math.abs(value) - 108 & 255];
  return [28, value >> 8 & 255, value & 255];
}
function charstring({ width, outline }: Glyph) {
  let x = 0, y = 0;
  const bytes = number(width);
  for (const { command, args } of outline) {
    if (command === 'closePath') continue;
    const steps = range(args.length / 2).flatMap(i => {
      const step = [args[2 * i] - x, args[2 * i + 1] - y];
      [x, y] = [args[2 * i], args[2 * i + 1]];
      return step;
    });
    const operator = { moveTo: 21, lineTo: 5, bezierCurveTo: 8 }[command];
    if (!operator || steps.some(step => !Number.isInteger(step))) throw new Error('Unexpected outline in the source font');
    bytes.push(...steps.flatMap(number), operator);
  }
  return Buffer.from([...bytes, 14]);
}
function outlineTable(glyphs: readonly Glyph[], bounds: readonly number[], name: string) {
  const names = indexed(glyphs.map(({ id, code }) => Buffer.from(code === null ? 'glyph' + id : 'uni' + code.toString(16).toUpperCase().padStart(4, '0'))));
  const charset = Buffer.concat([Buffer.from([2]), words(391, glyphs.length - 1)]);
  const shapes = indexed([Buffer.from([14]), ...glyphs.map(charstring)]);
  const lead = Buffer.concat([Buffer.from([1, 0, 4, 4]), indexed([Buffer.from(name)])]);
  const trail = Buffer.concat([names, indexed([])]);
  const top = (start: number) => indexed([Buffer.concat([Buffer.from([...bounds.flatMap(number), 5, 29]), longs(start), Buffer.from([15, 29]),
    longs(start + charset.length), Buffer.from([17, 139, 29]), longs(start + charset.length + shapes.length), Buffer.from([18])])]);
  return Buffer.concat([lead, top(lead.length + top(0).length + trail.length), trail, charset, shapes]);
}

function characterTable(glyphs: readonly Glyph[]) {
  const codes = glyphs.flatMap(({ code }) => code ?? []), all = [...codes, 0xffff];
  const count = all.length, power = 31 - Math.clz32(count);
  const table = words(4, 16 + 8 * count, 0, 2 * count, 2 << power, power, 2 * count - (2 << power), ...all, 0, ...all,
    ...codes.map((code, i) => i + 1 - code), 1, ...all.map(() => 0));
  return Buffer.concat([words(0, 2, 0, 3), longs(20), words(3, 1), longs(20), table]);
}
function nameTable(strings: Record<number, string>) {
  const items = Object.entries(strings).map(([id, text]) => ({ id: Number(id), text: Buffer.from(text, 'utf16le').swap16() }));
  const starts = offsets(items.map(({ text }) => text), 0);
  return Buffer.concat([words(0, items.length, 6 + 12 * items.length),
    ...items.map(({ id, text }, i) => words(3, 1, 1033, id, text.length, starts[i])), ...items.map(({ text }) => text)]);
}

const checksum = (bytes: Buffer) => {
  const all = padded(bytes);
  return range(all.length / 4).reduce((sum, i) => (sum + all.readUInt32BE(4 * i)) >>> 0, 0);
};
// WOFF2 numbers the usual tables. These are all that a subset holds.
const tableNumbers: Record<string, number> = { cmap: 0, head: 1, hhea: 2, hmtx: 3, maxp: 4, name: 5, 'OS/2': 6, post: 7, 'CFF ': 13, GPOS: 27, GSUB: 28 };
const variable = (value: number): number[] => value < 128 ? [value] : [...variable(value >> 7).map(byte => byte | 128), value & 127];

/** The parts in one file. The checksum covers the uncompressed font, which has to be written once to be counted. */
function webFont(tables: Record<string, Buffer>) {
  const tags = Object.keys(tables).sort((a, b) => a < b ? -1 : 1);
  const starts = offsets(tags.map(tag => padded(tables[tag])), 12 + 16 * tags.length);
  const power = 31 - Math.clz32(tags.length), search = 16 << power;
  const plain = Buffer.concat([Buffer.from('OTTO'), words(tags.length, search, power, 16 * tags.length - search),
    ...tags.map((tag, i) => Buffer.concat([Buffer.from(tag), longs(checksum(tables[tag]), starts[i], tables[tag].length)])), ...tags.map(tag => padded(tables[tag]))]);
  tables.head.writeUInt32BE((0xb1b0afba - checksum(plain)) >>> 0, 8);
  const directory = Buffer.from(tags.flatMap(tag => [tableNumbers[tag], ...variable(tables[tag].length)]));
  const data = brotliCompressSync(Buffer.concat(tags.map(tag => tables[tag])), { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT } });
  const body = padded(Buffer.concat([directory, data]));
  return Buffer.concat([Buffer.from('wOF2OTTO'), longs(48 + body.length), words(tags.length, 0), longs(plain.length, data.length), words(1, 2), Buffer.alloc(20), body]);
}

export type FontNames = { family: string; file: string; version: string; licence: string };

/** Characters that the source does not have are left out, so the caller can compare. */
export function subsetFont(source: Buffer, characters: Iterable<string>, { family, file, version, licence }: FontNames) {
  if (createHash('sha256').update(source).digest('hex') !== sourceSha256) throw new Error('This is not Source Han Serif CN Bold 2.003');
  const font = openFont(source);
  const codes = [...new Set([...characters].map(character => character.codePointAt(0)!))]
    .filter(code => code < 0xffff && font.hasGlyphForCodePoint(code)).sort((a, b) => a - b);
  const byCode = codes.map(code => ({ code, id: font.glyphForCodePoint(code).id }));
  // Two characters can share a drawing. Each gets its own copy, so that one table is enough to find it.
  const kept = new Set(byCode.map(({ id }) => id));
  const quotes = byCode.filter(({ code }) => curlyQuotes.includes(String.fromCharCode(code))).map(({ id }) => id);
  const rules = formRules(sourceTable(source, 'GSUB'), new Set(quotes));
  // A ligature can itself be the start of another one.
  for (let before = -1; before !== kept.size;) {
    before = kept.size;
    for (const { from, to } of Object.values(rules).flat()) if (from.every(id => kept.has(id))) kept.add(to);
  }
  const extras = [...kept].filter(id => !byCode.some(row => row.id === id)).sort((a, b) => a - b);
  const glyphs = [...byCode, ...extras.map(id => ({ code: null, id }))].map((row): Glyph => {
    const { advanceWidth, path } = font.getGlyph(row.id);
    return { ...row, width: advanceWidth, outline: path.commands };
  });
  const xs = (glyph: Glyph) => glyph.outline.flatMap(({ args }) => args.filter((_, i) => i % 2 === 0));
  const points = glyphs.flatMap(({ outline }) => outline.flatMap(({ args }) => range(args.length / 2).map(i => [args[2 * i], args[2 * i + 1]])));
  const bounds = [0, 1].map(axis => points.reduce((low, point) => Math.min(low, point[axis]), Infinity))
    .concat([0, 1].map(axis => points.reduce((high, point) => Math.max(high, point[axis]), -Infinity)));
  const count = words(glyphs.length + 1), head = sourceTable(source, 'head'), metrics = sourceTable(source, 'OS/2');
  return webFont({
    'CFF ': outlineTable(glyphs, bounds, file),
    head: Buffer.concat([head.subarray(0, 8), longs(0), head.subarray(12, 36), words(...bounds), head.subarray(44, 50), words(0, 0)]),
    hhea: Buffer.concat([sourceTable(source, 'hhea').subarray(0, 34), count]),
    hmtx: words(1000, 0, ...glyphs.flatMap(glyph => [glyph.width, xs(glyph).reduce((low, x) => Math.min(low, x), Infinity)].map(value => Number.isFinite(value) ? value : 0))),
    maxp: Buffer.concat([longs(0x5000), count]),
    post: Buffer.concat([longs(0x30000), sourceTable(source, 'post').subarray(4, 32)]),
    'OS/2': Buffer.concat([metrics.subarray(0, 64), words(codes[0], codes.at(-1)!), metrics.subarray(68)]),
    cmap: characterTable(glyphs),
    // The licence keeps the name of the source for Adobe, so this version has its own.
    name: nameTable({ 0: 'Copyright 2017-2022 Adobe (http://www.adobe.com/)', 1: family, 2: 'Bold', 3: `${family} Bold ${version}`, 4: family + ' Bold',
      5: 'Version ' + version, 6: file, 13: licence, 14: 'https://openfontlicense.org/' }),
    ...layoutTables(source, glyphs, rules),
  });
}
