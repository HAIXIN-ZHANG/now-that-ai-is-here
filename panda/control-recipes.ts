import { defineRecipe } from '@pandacss/dev';
import { cardRow, colourChange, currentTint, easing, elevation, hairline, motion, phone, pointer, reach, ringInside, sheen, size, textLink, tinted, touch, uiFont } from './foundations.ts';

// Drawn in front of the words once a prompt is copied.
const copiedTick = {
  '& .copied-tick': {
    flex: 'none', marginInlineEnd: '6px', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
    [motion]: { '& path': { strokeDasharray: 1, animation: 'copied-tick 200ms ease-out' } },
  },
} as const;

// Buttons and rows shared by every page. Each recipe belongs to one component in site/components/ui.
// Both capsules: 40px for a mouse, 44px for a finger, and pressing makes them a little smaller. Nothing moves on hover.
const button = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', minHeight: size.button, padding: '4px 20px', border: 0, borderRadius: 'token(radii.full)',
  font: '600 token(fontSizes.ui.button)/1.375 token(fonts.ui)', textAlign: 'center', textDecoration: 'none', cursor: 'pointer',
  ...copiedTick,
  transition: colourChange,
  [motion]: { transition: `${colourChange}, transform 80ms ease-out`, '&:active': { transform: 'scale(.98)' } },
  '@media (forced-colors: active)': { border: '1px solid ButtonText' },
} as const;
const shaded = (state: 'hover' | 'pressed') => `color-mix(in srgb, token(colors.button.${state}) token(opacity.button.${state}), token(colors.accent.default))`;
// The first thing to do on a home page, a book's page and the front of 动手做.
const variants = { size: { page: {}, opening: { minHeight: size.openingButton, paddingInline: '22px', fontSize: '1rem' } } } as const;

// The one strong action on a page or in a dialog, as a link or a button: a capsule with a faint sheen on top.
export const primaryAction = defineRecipe({
  className: 'primary-action',
  base: {
    ...button, color: 'token(colors.onAccent)', backgroundColor: 'token(colors.accent.default)', backgroundImage: sheen, boxShadow: elevation.button,
    '&:is(:visited, :hover)': { color: 'token(colors.onAccent)' },
    [pointer]: { '&:hover:not(:active)': { backgroundColor: shaded('hover') } }, '&:active': { backgroundColor: shaded('pressed') },
  },
  variants,
});

// The second kind of capsule, for an action beside or after the strong one.
export const quietAction = defineRecipe({
  className: 'quiet-action',
  base: {
    ...button, color: 'token(colors.fg.link)', backgroundColor: 'token(colors.panel.raised)', boxShadow: elevation.quiet,
    [pointer]: { '&:hover:not(:active)': { backgroundColor: tinted('hover', 'token(colors.panel.raised)') } },
    '&:active': { color: 'token(colors.fg.default)', backgroundColor: tinted('pressed', 'token(colors.panel.raised)') },
  },
  variants,
});

export const textAction = defineRecipe({
  className: 'text-action',
  base: {
    display: 'inline-flex', alignItems: 'center', gap: '.3em', padding: 0, border: 0, background: 'none',
    color: 'token(colors.fg.link)', textAlign: 'start', cursor: 'pointer', font: uiFont('subhead', 1.45, 500), ...textLink, ...copiedTick,
  },
});

// Appears only when the browser refuses to copy.
export const copyField = defineRecipe({
  className: 'copy-field',
  base: {
    display: 'block', gridColumn: '1 / -1', width: '100%', minHeight: '7rem', marginBlock: '10px', padding: '12px',
    border: '1px solid token(colors.border.control)', borderRadius: 'token(radii.shape.control)',
    background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)', font: uiFont('label', 1.6),
  },
});

export const checkBox = defineRecipe({
  className: 'check-box',
  base: {
    display: 'flex', alignItems: 'center', gap: '12px', minWidth: '48px', minHeight: touch, cursor: 'pointer',
    font: '400 1rem/1.625 token(fonts.ui)',
    // A tick without visible text sits alone at the end of its row.
    '&:not(:has(span))': { justifyContent: 'center' },
    '& input': {
      appearance: 'none', display: 'grid', placeItems: 'center', flex: 'none', width: '20px', height: '20px', margin: 0, cursor: 'pointer',
      border: '1.5px solid token(colors.border.control)', borderRadius: '5px', background: 'token(colors.bg.canvas)',
      '&:checked': { borderColor: 'token(colors.accent.default)', background: 'token(colors.accent.default)' },
      '&:checked::before': {
        content: '""', width: '10px', height: '5px', marginTop: '-3px', rotate: '-45deg',
        borderInlineStart: '2px solid token(colors.onAccent)', borderBlockEnd: '2px solid token(colors.onAccent)',
      },
      [motion]: {
        '&:active': { scale: '.96' },
        '&[data-now=on]': { animation: `check-box-fill 300ms ${easing.settle}`, '&::before': { animation: 'tick-draw 180ms 90ms ease-out backwards' } },
      },
      '@media (forced-colors: active)': { appearance: 'auto' },
    },
    '@media (scripting: none)': { display: 'none' },
  },
});

// One choice out of a few, side by side in a groove. The chosen one is raised and bold, so it does not rest on colour.
export const segments = defineRecipe({
  className: 'segments',
  base: {
    display: 'inline-flex', maxWidth: '100%', padding: '3px', borderRadius: 'token(radii.full)', background: 'token(colors.panel.groove)', boxShadow: elevation.groove,
    '& button': {
      // The groove belongs to the choice, so a finger has 44px.
      ...reach('-3px 0'), flex: '1 1 auto', minWidth: '4.5rem', minHeight: size.choice, padding: '4px 14px', border: 0, borderRadius: 'token(radii.full)', background: 'none', color: 'token(colors.fg.muted)',
      font: '500 1rem/1.5 token(fonts.ui)', textAlign: 'center', cursor: 'pointer', transition: colourChange, '&:focus-visible': { outlineOffset: 0 },
      // Under the pointer only the word changes, so that it never looks like a second choice.
      '&:is(:hover, :active)': { color: 'token(colors.fg.default)' },
      '&[aria-pressed=true]': {
        color: 'token(colors.fg.default)', background: 'token(colors.panel.raised)', boxShadow: elevation.quiet, fontWeight: 600,
        '@media (forced-colors: active)': { outline: '2px solid Highlight' },
      },
    },
    // Equal parts of the width. Words that do not fit side by side take another line.
    [phone]: {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 3.25rem), 1fr))', rowGap: '6px', borderRadius: '22px', '& button': { minWidth: 0, paddingInline: '4px' },
      // Four of them make two pairs: each takes a quarter of the width, or half once a quarter is less than a word.
      '&[data-options="4"]': { gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(25%, (13rem - 100%) * 999, 50%), 1fr))' },
    },
  },
});

/** A chosen condition or a choice that opens more: 32px to look at, 44px to touch. The outer part is the control and the inner one shows it. */
export const chip = {
  padding: 0, border: 0, background: 'none', color: 'inherit', cursor: 'pointer', minHeight: touch,
  '& > span': { display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: size.chip, paddingInline: '12px', borderRadius: 'token(radii.full)', background: 'token(colors.bg.subtle)', transition: colourChange },
  [pointer]: { '&:hover:not(:active, [data-chosen], [aria-pressed=true]) > span': { background: tinted('hover', 'token(colors.bg.subtle)') } },
  '&:active > span': { background: tinted('pressed', 'token(colors.bg.subtle)') },
  '&:is([data-chosen], [aria-pressed=true]) > span': { color: 'token(colors.fg.link)', background: currentTint, boxShadow: 'inset 0 0 0 1px color-mix(in srgb, token(colors.accent.default) 45%, transparent)', fontWeight: 600, '@media (forced-colors: active)': { outline: '2px solid Highlight' } },
} as const;

/** A word that marks what is new or changed. The word says it; the ground only helps to find it. */
export const changeMark = defineRecipe({
  className: 'change-mark',
  base: { display: 'inline-block', padding: '1px 6px', borderRadius: '5px', font: uiFont('footnote', 1.54, 500), whiteSpace: 'nowrap', '&[hidden]': { display: 'none' }, '@media (forced-colors: active)': { outline: '1px solid' } },
  variants: {
    kind: {
      changed: { background: 'color-mix(in srgb, token(colors.accent.default) 12%, transparent)', color: 'token(colors.fg.link)' },
      added: { background: 'token(colors.panel.groove)', color: 'token(colors.fg.default)' },
    },
  },
});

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
