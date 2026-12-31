import { defineRecipe } from '@pandacss/dev';
import { cardRow, colourChange, currentTint, easing, hairline, motion, phone, pointer, reach, ringInside, size, tinted, touch, uiFont, layer } from './foundations.ts';

// What the controls of the UI library, paperglass, need in a place of this site, and the rows shared by every page.

// Appears only when the browser refuses to copy.
export const copyField = defineRecipe({
  className: 'copy-field',
  base: { gridColumn: '1 / -1', width: '100%', minHeight: '7rem', marginBlock: '10px' },
});

// Nothing can be ticked without JavaScript.
export const checkBox = defineRecipe({
  className: 'check-box',
  base: {
    '@media (scripting: none)': { display: 'none' },
    // A tick made now is drawn. The library cuts the tick out of a plain ground, so what moves is a mask over it.
    '& input[data-now=on]': {
      [motion]: {
        animation: `check-box-fill 300ms ${easing.settle}`,
        '&::before': { maskImage: 'linear-gradient(currentcolor 0 0)', maskRepeat: 'no-repeat', animation: 'tick-draw 180ms 90ms ease-out backwards' },
      },
    },
  },
  // A tick without visible words stands in the middle of its place at the end of a row.
  variants: { alone: { true: { width: '48px', gridTemplateColumns: 'auto', justifyContent: 'center', '& > span': { display: 'none' } } } },
});

// On a phone the parts share the width equally, and words that do not fit side by side take another line.
export const segments = defineRecipe({
  className: 'segments',
  base: {
    // A finger has 44px: the groove belongs to the choice. The input stays on top, where a press finds it.
    '& > label': { minWidth: '4.5rem', ...reach('-3px 0'), '& > input': { zIndex: layer.raised } },
    [phone]: {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 3.25rem), 1fr))', rowGap: '6px', borderRadius: '22px', '& > label': { minWidth: 0, paddingInline: '4px' },
      // Four of them make two pairs: each takes a quarter of the width, or half once a quarter is less than a word.
      '&[data-options="4"]': { gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(25%, (13rem - 100%) * 999, 50%), 1fr))' },
    },
  },
  // In a panel of settings it is as wide as what stands around it.
  variants: { wide: { true: { width: '100%' } } },
});

/** A chosen condition or a choice that opens more: 32px to look at, 44px to touch. The outer part is the control and the inner one shows it. */
export const chip = {
  padding: 0, border: 0, background: 'none', color: 'inherit', cursor: 'pointer', minHeight: touch,
  '& > span': { display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: size.chip, paddingInline: '12px', borderRadius: 'token(radii.full)', background: 'token(colors.bg.subtle)', transition: colourChange },
  [pointer]: { '&:hover:not(:active, [data-chosen], [aria-pressed=true]) > span': { background: tinted('hover', 'token(colors.bg.subtle)') } },
  '&:active > span': { background: tinted('pressed', 'token(colors.bg.subtle)') },
  '&:is([data-chosen], [aria-pressed=true]) > span': { color: 'token(colors.fg.link)', background: currentTint, boxShadow: 'inset 0 0 0 1px color-mix(in srgb, token(colors.accent.default) 45%, transparent)', fontWeight: 600, '@media (forced-colors: active)': { outline: '2px solid Highlight' } },
} as const;


// One soft card per group. A row is a link, plain text or a fold, with an optional control at its end.
export const rowList = defineRecipe({
  className: 'row-list',
  base: {
    listStyle: 'none', margin: 0, padding: 0, overflow: 'clip', borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.subtle)',
    '& > li': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', margin: 0, borderTop: hairline,
      // The tint is the whole row's, also where a control of its own stands at the end.
      transition: colourChange, [pointer]: { '&:has(> a.row:hover:not(:active))': { background: 'token(colors.state.hover)' } }, '&:has(> a.row:active)': { background: 'token(colors.state.pressed)' },
      '&:first-child': { borderTop: 0 },
      // The row keeps a faint tint for a moment after its tick.
      [motion]: { '&:has(> .check-box input[data-now=on])': { animation: 'row-ticked 1.2s ease-out' } },
    },
    '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
    '& .row': {
      display: 'grid', gridTemplateColumns: '30px minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px', minHeight: size.cardRow,
      gridColumn: '1 / -1', gridRow: 1, padding: '12px 16px', color: 'inherit', textDecoration: 'none',
    },
    '& a.row': ringInside,
    '& .row-number': { font: uiFont('subhead', 1.45, 500), fontVariantNumeric: 'tabular-nums' },
    '& .row-title': { minWidth: 0, font: '400 1rem/1.5 token(fonts.ui)', '& small': { display: 'block' } },
    // The end control keeps its own touch area beside the row's link.
    '& .row:not(:only-child)': {
      gridColumn: 1, paddingInlineEnd: '4px',
      '@media (max-width: 599px)': {
        gridTemplateColumns: '30px minmax(0, 1fr)', paddingBlock: '11px', rowGap: '2px',
        '&:has(.row-meta) .row-number': { gridRow: '1 / span 2' }, '& .row-meta': { gridColumn: 2 },
      },
    },
    '& .row:only-child .row-meta': { textAlign: 'end' },
    // A mark follows its title. On a phone it comes before the time, on the second line.
    '& .row:has(.row-mark:not([hidden]))': {
      gridTemplateColumns: '30px auto auto minmax(max-content, 1fr)', '& .row-mark': { marginInlineStart: '4px' }, '& .row-meta': { textAlign: 'end' },
      '@media (max-width: 599px)': {
        gridTemplateColumns: '30px auto minmax(0, 1fr)', '& .row-title': { gridColumn: '2 / -1' }, '& .row-mark': { gridColumn: 2, margin: 0 }, '& .row-meta': { gridColumn: 3, textAlign: 'start' },
      },
    },
    '& details': { gridColumn: '1 / -1' },
    '& summary': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', cursor: 'pointer', ...cardRow,
      font: '400 1rem/1.5 token(fonts.ui)', listStyle: 'none', '&::-webkit-details-marker': { display: 'none' },
      '& small': { color: 'token(colors.fg.link)', font: uiFont('label', 1.5, 500) },
    },
    '& details[open] .fold-more, & details:not([open]) .fold-less': { display: 'none' },
    '& summary > span': { minWidth: 0, '& small': { display: 'block', color: 'token(colors.fg.muted)', fontWeight: 400 } },
    '& summary > small': { flex: 'none' },
    // Nothing written inside yet. It still opens, to show what is planned.
    '& details[data-empty] summary > small:not(.fold-less)': { color: 'token(colors.fg.muted)', fontWeight: 400 },
    '& details > div > small': { display: 'inline-flex', alignItems: 'center', minHeight: touch },
    '& details > div': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '22px', padding: '0 16px 8px' },
    '& details.fold-rows': { '& > div': { display: 'block', padding: 0, borderTop: hairline } },
  },
});
