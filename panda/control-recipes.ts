import { defineRecipe } from '@pandacss/dev';
import { easing, elevation, hairline, layer, motion, phone, pointer, pointerLight, radius, sheen, textLink, tint, touch, uiFont } from './foundations.ts';

// Buttons and rows shared by every page. Each recipe belongs to one component in site/components/ui.
// The one solid button on the site: a capsule with a faint sheen on top, a soft coloured shadow below and a glow that follows the pointer.
export const capsule = {
  position: 'relative', isolation: 'isolate', border: 'none', borderRadius: radius.large, textDecoration: 'none',
  color: 'token(colors.onAccent)', backgroundColor: 'token(colors.accent.default)', backgroundImage: sheen,
  boxShadow: elevation.capsule,
  '&::before': {
    content: '""', position: 'absolute', inset: 0, zIndex: layer.behind, borderRadius: 'inherit', opacity: 0,
    background: pointerLight,
  },
  '&:visited': { color: 'token(colors.onAccent)' },
  '@media (hover: hover)': {
    '&:hover:not(:active)': {
      // A deeper base keeps the label readable under the glow.
      color: 'token(colors.onAccent)', textDecoration: 'none', backgroundColor: 'token(colors.accent.hover)',
      boxShadow: elevation.capsuleHover,
      '&::before': { opacity: 1 },
    },
  },
  // Pressed, it lies flat, in a colour between the other two.
  '&:active': { boxShadow: 'none', backgroundColor: 'color-mix(in srgb, token(colors.accent.hover) 45%, token(colors.accent.default))' },
  '@media (prefers-reduced-motion: no-preference)': {
    transition: `transform 380ms ${easing.spring}, box-shadow 300ms, background-color 300ms`,
    '&::before': { transition: 'opacity 240ms' },
    '@media (hover: hover)': { '&:hover': { transform: 'translateY(-2px)' } },
    '&:active': { transform: 'scale(.96)', transitionDuration: '100ms' },
  },
  '@media (forced-colors: active)': { border: '1px solid LinkText' },
} as const;

// Laid over the quiet capsule's own colour.
const capsuleTint = 'linear-gradient(token(colors.state.hover) 0 0)';

// The one strong action on a page or in a dialog, as a link or a button.
export const primaryAction = defineRecipe({
  className: 'primary-action',
  base: {
    ...capsule, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', minHeight: '48px', padding: '10px 28px',
    font: '650 1rem/1.4 token(fonts.ui)', textAlign: 'center', cursor: 'pointer',
  },
});

// The second kind of capsule, for an action beside or after the strong one.
export const quietAction = defineRecipe({
  className: 'quiet-action',
  base: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', minHeight: '48px', padding: '10px 28px', border: 0, borderRadius: radius.large,
    font: '600 1rem/1.4 token(fonts.ui)', textAlign: 'center', cursor: 'pointer',
    color: 'token(colors.fg.link)', backgroundColor: 'token(colors.panel.raised)', boxShadow: elevation.quietCapsule,
    [pointer]: { '&:hover:not(:active)': { backgroundImage: capsuleTint, boxShadow: elevation.lightCapsule } },
    '&:active': { backgroundImage: capsuleTint, boxShadow: 'none' },
    [motion]: { transition: `transform 380ms ${easing.spring}, box-shadow 300ms`, '@media (hover: hover)': { '&:hover:not(:active)': { transform: 'translateY(-2px)' } }, '&:active': { transform: 'scale(.96)', transitionDuration: '100ms' } },
    '@media (forced-colors: active)': { border: '1px solid ButtonText' },
  },
});

export const textAction = defineRecipe({
  className: 'text-action',
  base: {
    display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, padding: 0, border: 0, background: 'none',
    color: 'token(colors.fg.link)', textAlign: 'start', cursor: 'pointer', font: uiFont('subhead', 1.45, 500), ...textLink,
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
      '@media (forced-colors: active)': { appearance: 'auto' },
    },
    '@media (scripting: none)': { display: 'none' },
  },
});

// One choice out of a few, side by side in a groove. The chosen one is raised and bold, so it does not rest on colour.
export const segments = defineRecipe({
  className: 'segments',
  base: {
    display: 'inline-flex', maxWidth: '100%', padding: '4px', borderRadius: 'token(radii.full)', background: 'token(colors.panel.groove)', boxShadow: elevation.groove,
    '& button': {
      flex: '1 1 auto', minWidth: '4.5rem', minHeight: touch, padding: '8px 14px', border: 0, borderRadius: 'token(radii.full)', background: 'none', color: 'token(colors.fg.muted)',
      font: '500 1rem/1.5 token(fonts.ui)', textAlign: 'center', cursor: 'pointer',
      ...tint, '&:is(:hover, :active)': { color: 'token(colors.fg.default)' }, '&:focus-visible': { outlineOffset: 0 },
      '&[aria-pressed=true]': {
        color: 'token(colors.fg.default)', background: 'token(colors.panel.raised)', boxShadow: elevation.raisedOption, fontWeight: 700,
        '@media (forced-colors: active)': { outline: '2px solid Highlight' },
      },
      [motion]: { transition: 'color 200ms, background-color 200ms, box-shadow 200ms' },
    },
    // Equal parts of the width. Words that do not fit side by side take another line.
    [phone]: {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 3.25rem), 1fr))', borderRadius: 'max(26px, .75rem + 12px)', '& button': { minWidth: 0, paddingInline: '4px' },
      // Four of them make two pairs: each takes a quarter of the width, or half once a quarter is less than a word.
      '&[data-options="4"]': { gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(25%, (13rem - 100%) * 999, 50%), 1fr))' },
    },
  },
});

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
    listStyle: 'none', margin: 0, padding: 0, borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.subtle)',
    '& > li': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', margin: 0, borderTop: hairline,
      '&:first-child': { borderTop: 0 },
    },
    '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
    '& .row': {
      display: 'grid', gridTemplateColumns: '30px minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px', minHeight: '51px',
      gridColumn: '1 / -1', gridRow: 1, padding: '13px 18px', color: 'inherit', textDecoration: 'none',
      '&:focus-visible': {
        outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '-3px', borderRadius: 'token(radii.shape.panel)',
      },
    },
    '& .row-number': { font: uiFont('subhead', 1.45, 500), fontVariantNumeric: 'tabular-nums' },
    '& .row-title': { minWidth: 0, font: '500 1rem/1.5 token(fonts.ui)', '& small': { display: 'block' } },
    '& a.row:hover .row-title': { textDecoration: 'underline' },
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
    '& details': { gridColumn: '1 / -1', paddingInline: '18px' },
    '& summary': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '52px', cursor: 'pointer',
      font: '500 1rem/1.5 token(fonts.ui)', listStyle: 'none', '&::-webkit-details-marker': { display: 'none' },
      '& small': { color: 'token(colors.fg.link)', font: uiFont('label', 1.5, 500) }, '&:hover small': { textDecoration: 'underline' },
    },
    '& details[open] .fold-more, & details:not([open]) .fold-less': { display: 'none' },
    '& summary > span': { minWidth: 0, '& small': { display: 'block', color: 'token(colors.fg.muted)', fontWeight: 400 } },
    '& summary:hover > span small': { textDecoration: 'none' },
    '& summary > small': { flex: 'none' },
    // Nothing written inside yet. It still opens, to show what is planned.
    '& details[data-empty] summary > small:not(.fold-less)': { color: 'token(colors.fg.muted)', fontWeight: 400 },
    '& details > div > small': { display: 'inline-flex', alignItems: 'center', minHeight: touch },
    '& details > div': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '22px', paddingBottom: '8px' },
    '& details.fold-rows': { paddingInline: 0, '& > summary': { padding: '13px 18px' }, '& > div': { display: 'block', padding: 0, borderTop: hairline } },
  },
});
