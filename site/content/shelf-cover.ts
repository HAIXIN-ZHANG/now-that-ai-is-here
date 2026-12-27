// A cover for every book that brings no picture. Accepted design: Figma 1256:4435.
// The ID alone picks the ground, the mark and its variations, so neither a new book nor a new title
// repaints an old one. The category picks the family of marks. The title is set on top and decides
// only which part of the cover is free. Everything here is plain arithmetic: a build and every
// browser must arrive at the same picture. Words are split in cover-title.ts, on the server.

/** Part of every choice below. Books are already out with this version, so a new look needs a new number beside it. */
const version = 1;
export const coverSize = { width: 240, height: 341 } as const;

type Ground = { ground: string; ink: string; mark: string; spot?: string };
// Five of the fifteen have a second colour, so it stays the exception. Never reorder or recolour these.
const grounds: readonly Ground[] = [
  { ground: '#2b4a41', ink: '#f2eddf', mark: '#cdbb8a' },
  { ground: '#dae1e8', ink: '#232f45', mark: '#7f93ae' },
  { ground: '#925549', ink: '#fbf3e9', mark: '#e3c2a4', spot: '#2c3a52' },
  { ground: '#e9e1cf', ink: '#2c2c28', mark: '#b98a52' },
  { ground: '#e6d0c4', ink: '#3b2822', mark: '#a9705d' },
  { ground: '#48608a', ink: '#f7f8fb', mark: '#b4c4de', spot: '#ddb668' },
  { ground: '#f2ede3', ink: '#2a2926', mark: '#5f7f78' },
  { ground: '#2c3a52', ink: '#eef0f4', mark: '#b9c6d6' },
  { ground: '#cfcbc2', ink: '#2b2a27', mark: '#87837a', spot: '#8f4a3a' },
  { ground: '#3a3d42', ink: '#f0eee8', mark: '#9ea3a8' },
  { ground: '#c8d1c1', ink: '#28362e', mark: '#6b8772' },
  { ground: '#574052', ink: '#f5ecee', mark: '#c9a3a0', spot: '#ddbe7c' },
  { ground: '#d9bf85', ink: '#2f2817', mark: '#faf1da' },
  { ground: '#3e6468', ink: '#eff3f0', mark: '#aecbc8' },
  { ground: '#d6d2de', ink: '#2e2a3b', mark: '#8c84a3', spot: '#a4533f' },
];

/** Lines of the title, from the top, or its columns, from the right. `readingFont` when the heading font lacks a character. */
export type CoverTitle = { place: 'columns' | 'top' | 'bottom'; size: number; leading: number; lines: string[]; readingFont?: true };
/** One path of the mark. `line` is the width of a stroke. Without it the path is filled. */
export type CoverShape = { d: string; colour: string; line?: number; round?: boolean; dash?: string; opacity?: number };

/** A number from 0 up to 1 that depends on the words given and on nothing else. */
export function chance(...words: (string | number)[]) {
  let hash = 0x811c9dc5;
  for (const character of [version, ...words].join(':')) hash = Math.imul(hash ^ character.codePointAt(0)!, 0x01000193);
  hash = Math.imul(hash ^ hash >>> 16, 0x85ebca6b);
  hash = Math.imul(hash ^ hash >>> 13, 0xc2b2ae35);
  return ((hash ^ hash >>> 16) >>> 0) / 2 ** 32;
}

const margin = 24, right = coverSize.width - margin, floor = 278.4, gap = 21.6;
const n = (value: number) => String(Math.round(value * 10) / 10);
const p = (...values: number[]) => values.map(n).join(' ');
const range = (count: number) => Array.from({ length: count }, (_, index) => index);

export const titleTop = 21.6;
/** The baseline block of a title in columns: where each column's middle is. */
export const columnMiddle = (size: number, column: number) => right - size / 2 - column * size * 1.42;

type Area = { x: number; y: number; w: number; h: number };
function freeArea({ place, size, leading, lines }: CoverTitle): Area {
  const height = (place === 'columns' ? Math.max(...lines.map(line => [...line].length)) : lines.length) * size * leading;
  if (place === 'bottom') return { x: margin, y: 26.4, w: right - margin, h: floor + 7.2 - height - gap - 26.4 };
  const below = titleTop + height + gap;
  if (place === 'top' || floor - below >= 90) return { x: margin, y: below, w: right - margin, h: floor - below };
  // Beside long columns: a narrower and taller part.
  const w = columnMiddle(size, lines.length - 1) - size / 2 - 16.8 - margin;
  return { x: margin, y: floor - w * 1.6, w, h: w * 1.6 };
}

type Pen = Area & { colour: string; spot?: string; left: boolean; pick: (name: string | number) => number };
type Mark = (pen: Pen) => CoverShape[];

const disc = (x: number, y: number, r: number) => `M${p(x - r, y)}a${p(r, r)} 0 1 0 ${p(2 * r, 0)}a${p(r, r)} 0 1 0 ${p(-2 * r, 0)}z`;
/** Half a disc beside the upright line at x. `side` is 1 to the right of it and -1 to the left. */
const half = (x: number, y: number, r: number, side: 1 | -1) => `M${p(x, y - r)}a${p(r, r)} 0 0 ${side > 0 ? 1 : 0} ${p(0, 2 * r)}z`;
const slab = (x: number, y: number, w: number, h: number) => `M${p(x, y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const bottom = ({ y, h }: Area) => y + h;

const circles: readonly Mark[] = [
  pen => {
    const r = Math.min(pen.h * .46, 66);
    return [{ d: disc(pen.left ? 12 : 228, bottom(pen) - r, r), colour: pen.spot ?? pen.colour }];
  },
  pen => {
    const r = Math.min(pen.h / 2, pen.w * .32), small = r * .62, x = pen.x + (pen.left ? r : pen.w - r);
    return [
      { d: disc(x, bottom(pen) - r, r), colour: pen.colour },
      { d: disc(x + (pen.left ? 1 : -1) * r * 1.12, bottom(pen) - r * (.62 + pen.pick('lift') * .68), small), colour: pen.spot ?? pen.colour, opacity: pen.spot ? .8 : .5 },
    ];
  },
  pen => {
    const r = Math.min(pen.h * .47, 46), x = pen.left ? 11.6 : 234;
    return [{ d: [1, .75, .5].map(part => disc(x, bottom(pen) - r - 1.8, r * part)).join(''), colour: pen.spot ?? pen.colour, line: 3.6 }];
  },
  pen => {
    const r = Math.min(pen.h / 2, 75, pen.w);
    return [{ d: half(pen.left ? pen.x : pen.x + pen.w, bottom(pen) - r, r, pen.left ? 1 : -1), colour: pen.spot ?? pen.colour }];
  },
  pen => {
    const r = Math.min(pen.h * .4, 58);
    return [{ d: disc(pen.left ? 2.3 : 237.7, bottom(pen) - r * 1.24, r), colour: pen.spot ?? pen.colour, line: r * .476 }];
  },
  pen => {
    const r = Math.min(pen.h * .42, 44, pen.w / 2.1), x = pen.left ? pen.x + r : pen.x + pen.w - r - 2;
    return [
      { d: half(x, bottom(pen) - r * 1.4, r, -1), colour: pen.colour },
      { d: half(x + 2.4, bottom(pen) - r, r, 1), colour: pen.spot ?? pen.colour, opacity: pen.spot ? undefined : .6 },
    ];
  },
  pen => {
    // Three in a row, each smaller, all on one line.
    const r = Math.min(pen.w / 4, pen.h / 2), sizes = [r, r * .62, r * .38];
    if (!pen.left) sizes.reverse();
    let x = pen.x + (pen.left ? 0 : pen.w - 4 * r);
    return sizes.map(size => ({ d: disc((x += 2 * size) - size, bottom(pen) - size, size), colour: size === r && pen.spot ? pen.spot : pen.colour, opacity: size < r * .5 ? .6 : undefined }));
  },
  pen => {
    const r = Math.min(pen.h / 2.05, 67, pen.w), x = pen.left ? pen.x : pen.x + pen.w - r, y = bottom(pen) - 2 * r - 2.8;
    return [
      { d: `M${p(x, y + r)}v${n(-r)}a${p(r, r)} 0 0 1 ${p(r, r)}z`, colour: pen.colour },
      { d: `M${p(x + r, y + r + 2.8)}v${n(r)}a${p(r, r)} 0 0 1 ${p(-r, -r)}z`, colour: pen.spot ?? pen.colour, opacity: pen.spot ? undefined : .6 },
    ];
  },
];

const slabs: readonly Mark[] = [
  pen => {
    const count = Math.max(3, Math.min(4, Math.floor(pen.h / 23))), pitch = Math.min(25.4, pen.h / count), thick = pitch * .756;
    const special = Math.floor(pen.pick('special') * (count - 1));
    return range(count).map(i => {
      const start = i === count - 1 ? 0 : pen.w * (.08 + pen.pick(i) * .34);
      return { d: slab(pen.x + start, bottom(pen) - (count - i) * pitch + pitch - thick, pen.w - start, thick), colour: i === special && pen.spot ? pen.spot : pen.colour };
    });
  },
  pen => {
    const size = Math.min(pen.h / 1.36, 78, pen.w / 1.6);
    const x = pen.left ? pen.x : pen.x + pen.w - size * 1.56;
    return [
      { d: slab(x, bottom(pen) - size, size, size), colour: pen.colour },
      { d: slab(x + size * .62, bottom(pen) - size * 1.35, size * .94, size * .84), colour: pen.spot ?? pen.colour, opacity: pen.spot ? .8 : .5 },
    ];
  },
  pen => {
    const h = Math.min(pen.h, 167), tall = pen.w * .33, wide = Math.min(pen.w * .47, h * .6), short = h * (.32 + pen.pick('height') * .1);
    const x = pen.left ? pen.x : pen.x + pen.w - tall;
    return [
      { d: slab(x, bottom(pen) - h, tall, h), colour: pen.colour },
      { d: slab(pen.left ? x + tall + 5.8 : x - wide - 5.8, bottom(pen) - h, wide, short), colour: pen.spot ?? pen.colour },
    ];
  },
  pen => {
    const size = Math.min(pen.h, 118, pen.w), arm = size * .42, inner = size * .53, x = pen.left ? pen.x : pen.x + pen.w - size, y = bottom(pen) - size;
    return [
      { d: `M${p(x + size, y)}h${n(-arm)}v${n(size - arm)}h${n(arm - size)}v${n(arm)}h${n(size)}z`, colour: pen.colour },
      { d: slab(x, y, inner, inner), colour: pen.spot ?? pen.colour, opacity: pen.spot ? undefined : .6 },
    ];
  },
  pen => {
    const size = Math.min(pen.h / 2, 64.6, pen.w / 2), x = pen.left ? pen.x : pen.x + pen.w - 2 * size, y = bottom(pen) - 2 * size;
    const down = pen.pick('down') < .5;
    return [
      { d: slab(x + (down ? 0 : size), y, size, size), colour: pen.colour },
      { d: slab(x + (down ? size : 0), y + size, size, size), colour: pen.spot ?? pen.colour, opacity: pen.spot ? undefined : .6 },
    ];
  },
  pen => {
    const h = Math.min(pen.h * .72, 57), long = Math.min(172, pen.x + pen.w), thin = 72 + pen.pick('thin') * 50;
    return [{ d: slab(pen.left ? 0 : 240 - long, bottom(pen) - h, long, h), colour: pen.colour },
      { d: slab(pen.left ? 0 : 240 - thin, bottom(pen) - h - 13, thin, 7.2), colour: pen.spot ?? pen.colour }];
  },
  pen => {
    // A band across the whole cover, over the edges on both sides.
    const rise = pen.w < 150 ? 30 : Math.min(50, pen.h * .55), thick = 28.4, low = bottom(pen);
    return [{ d: pen.left ? `M${p(-2, low - rise - thick)}L${p(242, low - thick)}v${n(thick)}L${p(-2, low - rise)}z`
      : `M${p(-2, low - thick)}L${p(242, low - rise - thick)}v${n(thick)}L${p(-2, low)}z`, colour: pen.spot ?? pen.colour }];
  },
  pen => {
    const w = (pen.w - 11.6) / 3, h = Math.min(pen.h * .75, w * 1.5), room = Math.min(pen.h, h * 1.34) - h, high = Math.floor(pen.pick('high') * 3);
    return range(3).map(i => ({ d: slab(pen.x + i * (w + 5.8), bottom(pen) - h - room * (i === high ? 1 : pen.pick(i) * .7), w, h),
      colour: i === high && pen.spot ? pen.spot : pen.colour, opacity: (i + 1) % 3 === high ? .6 : undefined }));
  },
];

const lines: readonly Mark[] = [
  pen => {
    const count = Math.max(5, Math.min(9, Math.floor(pen.h / 15.4) + 1)), pitch = Math.min(15.4, pen.h / count), special = 1 + Math.floor(pen.pick('special') * (count - 2));
    const row = (i: number) => `M${p(pen.x, bottom(pen) - 1.2 - (count - 1 - i) * pitch)}h${n(pen.w * (i === 0 ? 1 : .45 + pen.pick(i) * .5))}`;
    return [{ d: range(count).filter(i => !pen.spot || i !== special).map(row).join(''), colour: pen.colour, line: 2.4 },
      ...pen.spot ? [{ d: row(special), colour: pen.spot, line: 4.3 }] : []];
  },
  pen => {
    const top = Math.max(pen.y, bottom(pen) - 150), low = bottom(pen) - 24, end = Math.min(pen.x + pen.w - 6, 150), x = (value: number) => pen.left ? value : 240 - value;
    return [{ d: `M${p(x(-14), top + 6)}C${p(x(end * .58), top - 20, x(end * .12), low + 32, x(end), low)}`, colour: pen.spot ?? pen.colour, line: 10.5, round: true }];
  },
  pen => {
    const count = Math.max(4, Math.min(6, Math.floor(pen.h / 20))), wide = Math.ceil((pen.w + 28) / 43.6), y = bottom(pen) - 10;
    return [{ d: range(count).map(i => `M${p(-4.7, y - i * 20.2)}${range(wide).map(j => `q${p(21.8, j % 2 ? 19.2 : -19.2, 43.6, 0)}`).join('')}`).join(''), colour: pen.spot ?? pen.colour, line: 3.1 }];
  },
  pen => {
    const count = Math.floor(pen.w / 14.8) + 1, h = Math.min(pen.h, 145);
    const stick = (i: number) => `M${p(pen.x + 1.2 + i * 14.6, bottom(pen) - h)}v${n(h * (.34 + pen.pick(i) * .62))}`;
    return [{ d: range(count - (pen.spot ? 1 : 0)).map(stick).join(''), colour: pen.colour, line: 2.4 },
      ...pen.spot ? [{ d: stick(count - 1), colour: pen.spot, line: 4.3 }] : []];
  },
  pen => {
    // Slanted lines inside a square.
    const size = Math.min(pen.h, 160, pen.w), x = pen.left ? pen.x : pen.x + pen.w - size, y = bottom(pen) - size, count = Math.round(size / 17.8);
    return [{ d: range(2 * count - 1).map(i => {
      const at = (i + 1) * size / count;
      return at <= size ? `M${p(x, y + at)}L${p(x + at, y)}` : `M${p(x + at - size, y + size)}L${p(x + size, y + at - size)}`;
    }).join(''), colour: pen.spot ?? pen.colour, line: 2.4 }];
  },
  pen => {
    const size = Math.min(pen.h, 128, pen.w), foot = pen.left ? pen.x : pen.x + pen.w, side = pen.left ? 1 : -1;
    return [{ d: range(12).map(i => `M${p(foot, bottom(pen) - size * (1 - i / 12))}L${p(foot + side * size * (i + .3) / 12, bottom(pen))}`).join(''), colour: pen.spot ?? pen.colour, line: 1.9 }];
  },
  pen => {
    const h = Math.min(pen.h, 124), y = bottom(pen) - h, count = Math.min(7, Math.floor(h / 14)), x = (step: number) => pen.left ? pen.x + 1.4 + step : pen.x + pen.w - 1.4 - step;
    return [{ d: range(count).map(i => `M${p(x(i * 16.8), y)}V${n(y + h - 1.4 - i * h / count)}H${n(pen.left ? pen.x + pen.w : pen.x)}`).join(''), colour: pen.spot ?? pen.colour, line: 2.8 }];
  },
  pen => {
    const h = Math.min(pen.h, 145), count = Math.floor(h / 12.5), w = Math.min(pen.w, 150), x = pen.left ? pen.x : pen.x + pen.w - w, y = bottom(pen) - h;
    const comb = (from: number, to: number, shift: number) => range(count).map(i => `M${p(x + from * w, y + 1.4 + shift + i * 12.5)}H${n(x + to * w)}`).join('');
    return [{ d: comb(0, .55, 0), colour: pen.colour, line: 2.8 }, { d: comb(.55, 1, 6.2), colour: pen.spot ?? pen.colour, line: 2.8, opacity: pen.spot ? undefined : .6 }];
  },
];

const units: readonly Mark[] = [
  pen => {
    // A dash of no length with round ends is a dot, so one path draws a whole field of them.
    const pitch = 22.6, columns = Math.floor((pen.w - 11.5) / pitch) + 1, rows = Math.max(3, Math.min(6, Math.floor(pen.h / pitch) + 1));
    return [{ d: range(rows).map(i => `M${p(pen.x + 5.75, bottom(pen) - 5.75 - i * Math.min(pitch, (pen.h - 11.5) / (rows - 1)))}h${n((columns - 1) * pitch + .1)}`).join(''), colour: pen.spot ?? pen.colour, line: 11.5, round: true, dash: '0 ' + pitch }];
  },
  pen => {
    const pitch = 21, columns = Math.min(8, Math.floor(pen.w / pitch)), rows = Math.min(8, Math.floor(pen.h / pitch)), steps = columns + rows - 1;
    const dots = Map.groupBy(range(columns * rows).map(i => ({ column: i % columns, row: Math.floor(i / columns) })), ({ column, row }) => column + row);
    return [...dots].map(([step, places]) => ({ colour: pen.spot ?? pen.colour, round: true, line: 3 + 14 * step / steps,
      d: places.map(({ column, row }) => `M${p(pen.x + 9 + (pen.left ? column : columns - 1 - column) * pitch, bottom(pen) - 9 - (rows - 1 - row) * pitch)}h0`).join('') }));
  },
  pen => {
    const columns = pen.w > 150 ? 3 : 2, rows = pen.w > 150 ? 2 : 3, size = Math.min(pen.w / columns, pen.h / rows, 49.4);
    const x = pen.left ? pen.x : pen.x + pen.w - columns * size, y = bottom(pen) - rows * size;
    const tiles = (odd: number) => range(columns * rows).filter(i => (i % columns + Math.floor(i / columns) + odd) % 2 === 0)
      .map(i => `M${p(x + i % columns * size, y + Math.floor(i / columns) * size)}v${n(size)}h${n(size)}a${p(size, size)} 0 0 0 ${p(-size, -size)}z`).join('');
    return [{ d: tiles(0), colour: pen.colour }, { d: tiles(1), colour: pen.spot ?? pen.colour, opacity: pen.spot ? undefined : .6 }];
  },
  pen => {
    const columns = pen.w > 150 ? 5 : 3, size = Math.min(pen.w / columns, 38.4), rows = Math.max(2, Math.min(pen.w > 150 ? 3 : 4, Math.floor(pen.h / size)));
    const special = pen.spot ? Math.floor(pen.pick('special') * columns * rows) : -1, y = bottom(pen) - rows * size;
    const corner = (i: number) => `M${p(pen.x + i % columns * size, y + Math.floor(i / columns) * size)}v${n(size)}h${n(size)}z`;
    const every = (odd: number) => range(columns * rows).filter(i => i !== special && (i % columns + Math.floor(i / columns) + odd) % 2 === 0).map(corner).join('');
    return [{ d: every(0), colour: pen.colour }, { d: every(1), colour: pen.colour, opacity: .5 }, ...pen.spot ? [{ d: corner(special), colour: pen.spot }] : []];
  },
  pen => {
    const pitch = 32.9, columns = Math.floor((pen.w + 5.3) / pitch), rows = Math.max(2, Math.min(4, Math.floor((pen.h + 5.3) / pitch)));
    const cells = range(columns * rows).map(i => ({ i, luck: pen.pick(i) })), special = pen.spot ? Math.floor(pen.pick('special') * cells.length) : -1;
    const square = ({ i }: { i: number }) => slab(pen.x + i % columns * pitch, bottom(pen) - 27.6 - Math.floor(i / columns) * pitch, 27.6, 27.6);
    const some = (from: number, to: number) => cells.filter(({ i, luck }) => i !== special && luck >= from && luck < to).map(square).join('');
    return [{ d: some(.32, 1), colour: pen.colour }, { d: some(.18, .32), colour: pen.colour, opacity: .5 }, ...pen.spot ? [{ d: square(cells[special]), colour: pen.spot }] : []]
      .filter(({ d }) => d);
  },
  pen => {
    const pitch = 21.9, columns = Math.floor((pen.w + 7.5) / pitch), rows = Math.max(3, Math.min(8, Math.floor((pen.h + 7.5) / pitch)));
    return [{ d: range(columns * rows).map(i => {
      const x = pen.x + i % columns * pitch, y = bottom(pen) - 14.4 - Math.floor(i / columns) * pitch;
      return (i % columns + Math.floor(i / columns)) % 2 ? `M${p(x, y + 7.2)}h14.4` : `M${p(x + 7.2, y)}v14.4`;
    }).join(''), colour: pen.spot ?? pen.colour, line: 3.1 }];
  },
  pen => {
    const columns = pen.w > 150 ? 6 : 3, size = Math.min(pen.w / columns, 32), rows = Math.max(2, Math.min(4, Math.floor(pen.h / size))), y = bottom(pen) - rows * size;
    const all = columns * rows, first = Math.floor(pen.pick('first') * all), others = [1, 2].map(i => (first + Math.floor(all / 3) * i + Math.floor(pen.pick(i) * all / 4)) % all);
    const cell = (i: number) => slab(pen.x + i % columns * size, y + Math.floor(i / columns) * size, size, size);
    return [{ d: cell(first), colour: pen.spot ?? pen.colour }, { d: cell(others[0]), colour: pen.colour }, { d: cell(others[1]), colour: pen.colour, opacity: .5 },
      { d: range(columns + 1).map(i => `M${p(pen.x + i * size, y)}v${n(rows * size)}`).join('') + range(rows + 1).map(i => `M${p(pen.x, y + i * size)}h${n(columns * size)}`).join(''), colour: pen.colour, line: 1.9 }];
  },
  pen => {
    // Frames that all share one corner, with a small solid square in it.
    const size = Math.min(pen.h, pen.w, 147), x = pen.left ? pen.x + 1.4 : pen.x + pen.w - 1.4, y = bottom(pen) - 1.4, side = pen.left ? 1 : -1;
    const frame = (part: number) => `M${p(x, y)}h${n(side * size * part)}v${n(-size * part)}h${n(-side * size * part)}z`;
    return [{ d: frame(.184), colour: pen.spot ?? pen.colour }, { d: [.388, .592, .796, .98].map(frame).join(''), colour: pen.colour, line: 2.8 }];
  },
];

// Essays have two families: lines, and small things in rows. The third category of an earlier plan joined them.
const families: Record<string, readonly Mark[]> = { novels: circles, 'short-stories': slabs, essays: [...lines, ...units] };
const everyMark = [...circles, ...slabs, ...lines, ...units];

/** The picture on a book's cover and the colour of the words on it. */
export function coverArt(id: string, category: string | null, title: CoverTitle): Ground & { shapes: CoverShape[] } {
  const colours = grounds[Math.floor(chance(id, 'ground') * grounds.length)];
  const family = category && Object.hasOwn(families, category) ? families[category] : everyMark;
  const mark = family[Math.floor(chance(id, 'mark') * family.length)];
  const area = freeArea(title);
  // Beside columns only the left edge is free.
  const left = area.w < 150 || chance(id, 'side') < .5;
  const shapes = mark({ ...area, colour: colours.mark, spot: colours.spot, left, pick: name => chance(id, 'detail', name) });
  return { ...colours, shapes };
}
