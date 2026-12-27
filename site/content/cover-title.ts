import { inHeadingFont } from './heading-font.ts';
import { chance, coverSize, type CoverTitle } from './shelf-cover.ts';

// Sets a title on a generated cover. This runs on the server only: browsers do not split Chinese into
// the same words, and one book must not have two covers. The page passes the result on.

const width = coverSize.width - 48;
const han = /\p{Script=Han}/u;
// The largest size that fits wins. Sizes are in units of a cover 240 wide.
const chinese = [[62.4, 1], [45.6, 2], [36, 3], [28.8, 4], [24, 5], [20.6, 6]] as const;
const english = [[62.4, 1], [40.8, 2], [32.4, 3], [26.4, 4], [21.4, 5], [18.7, 7]] as const;

// The widths of the heading font in thousandths of its size, rounded up to the next fifty.
const letterWidths: readonly (readonly [number, string])[] = [
  [.3, " '"], [.4, '!,-.:;[]ijl|()/\\ft{}‘’–'], [.5, '"1?IJ`*rsz'], [.6, '#$+023456789<=>^_ce·'], [.65, 'agovxy~'],
  [.7, 'EFLPZbdkpqBTYhnu'], [.8, 'ACDGKNOQRUVX&'], [.9, 'Hw%@'], [1.1, 'MmW'],
];

/** The width of a line when one is the height of its letters. A character that is not listed takes a whole square. */
function measure(text: string) {
  return [...text].reduce((sum, character) => sum + (letterWidths.find(([, letters]) => letters.includes(character))?.[0] ?? 1), 0);
}

const single = /^\p{Script=Han}$/u;
const noStart = /^[\p{Pe}\p{Pf}，。、：；？！,.:;?!…—·的了吗呢吧啊]+$/u;
const noEnd = /[\p{Ps}\p{Pi}]$/u;
/**
 * How bad a line break is between two words. A number or a linking word should not end a line (怎样和一 / 盆绿萝相处),
 * and a lone character with a mark should not start one. Two lone characters are often one word that the
 * browser's dictionary does not know (晚 / 点), so a break between them comes last too.
 */
function awkward(before: string, after: string) {
  if (/[一二两三四五六七八九十几半这那每]$/.test(before)) return 3;
  if (/[和与把给被从对向之]$/.test(before) || /^\p{Script=Han}[，。、：；？！]/u.test(after)) return 2;
  return single.test(before) && single.test(after) ? 2 : 0;
}

/** Words that a line may end after. Marks and small endings such as 的 stay with the word before them. */
export function titleWords(title: string) {
  const words: string[] = [];
  for (const { segment } of new Intl.Segmenter(han.test(title) ? 'zh' : 'en', { granularity: 'word' }).segment(title.trim().replace(/\s+/g, ' '))) {
    const last = words.at(-1);
    const joins = last !== undefined && (segment === ' ' || noStart.test(segment) || noEnd.test(last) ||
      // A number holds its counting word: 一盆, 两天, 四十年.
      /[一二两三四五六七八九十几半]$/.test(last) && single.test(segment) ||
      // Latin words hold their marks: it's, well-read, v2.
      !han.test(segment) && !han.test(last) && !last.endsWith(' ') && !/[，。、：；？！]$/.test(last));
    if (joins) words[words.length - 1] += segment; else words.push(segment);
  }
  return words;
}

/** The words on at most `most` lines, as even as they can be, or null when they do not fit. */
function breakLines(words: readonly string[], room: number, most: number): string[] | null {
  type Best = { cost: number; lines: string[] };
  const text = (from: number, to: number) => words.slice(from, to).join('').trimEnd();
  // Fewest lines first, then the most even ones.
  let best: (Best | null)[] = [{ cost: 0, lines: [] }, ...words.map(() => null)];
  for (let count = 1; count <= most; count++) {
    const next: (Best | null)[] = best.map(() => null);
    for (let to = 1; to <= words.length; to++) for (let from = 0; from < to; from++) {
      const before = best[from], line = text(from, to), wide = measure(line);
      if (!before || wide > room) continue;
      const lonely = words.length > 1 && [...line].length === 1 ? 4 : 0;
      const cost = before.cost + (room - wide) ** 2 + (lonely + (to < words.length ? awkward(words[to - 1], words[to]) : 0)) * room;
      const kept = next[to];
      if (!kept || cost < kept.cost) next[to] = { cost, lines: [...before.lines, line] };
    }
    best = next;
    const whole = best.at(-1);
    if (whole) return whole.lines;
  }
  return null;
}

/** One column up to five characters, two up to twelve. Only plain Chinese stands upright. */
function columns(title: string, words: readonly string[]): CoverTitle | null {
  const length = [...title].length;
  if (![...title].every(character => han.test(character)) || length > 12) return null;
  const set = (size: number, lines: string[]): CoverTitle => ({ place: 'columns', size, leading: 1.18, lines });
  if (length <= 5) return set(length <= 3 ? 48 : 40.8, [title]);
  const splits = words.slice(1).map((after, i) => {
    const pair = [words.slice(0, i + 1).join(''), words.slice(i + 1).join('')];
    return { pair, cost: Math.abs(pair[0].length - pair[1].length) + awkward(words[i], after) };
  }).filter(({ pair }) => pair.every(part => [...part].length > 1 && [...part].length <= 6)).sort((a, b) => a.cost - b.cost);
  return splits.length ? set(30.2, splits[0].pair) : null;
}

function rows(title: string, words: readonly string[]) {
  const zh = han.test(title), sizes = zh ? chinese : english, leading = zh ? 1.26 : 1.12;
  for (const [size, most] of sizes) {
    const lines = breakLines(words, width / size, most);
    if (lines) return { size, leading, lines };
  }
  // Too long for any size: the smallest, broken wherever it has to be, and cut at the end. The page shows it whole.
  const [size, most] = sizes.at(-1)!, room = width / size, lines = [''];
  for (const character of title) {
    if (measure(lines.at(-1)! + character) <= room - (lines.length === most ? 1 : 0)) lines[lines.length - 1] += character;
    else if (lines.length < most) lines.push(character.trim());
    else { lines[most - 1] = lines[most - 1].trimEnd() + '…'; break; }
  }
  return { size, leading, lines };
}

/** The ID leans towards one of three layouts. The title takes it when it fits, so most new titles keep it. */
export function coverTitle(id: string, title: string): CoverTitle {
  const words = titleWords(title), font = inHeadingFont(title) ? {} : { readingFont: true } as const;
  const upright = chance(id, 'layout') < .68 && columns(title, words);
  if (upright) return { ...upright, ...font };
  const set = rows(title, words);
  return { place: chance(id, 'end') < .6 && set.lines.length * set.size * set.leading <= 115 ? 'bottom' : 'top', ...set, ...font };
}
