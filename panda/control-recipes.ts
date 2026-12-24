import { defineRecipe } from '@pandacss/dev';

// Shared pieces for checklists. Each recipe belongs to one component in site/components/ui.
const touch = 'token(sizes.size.actionMin)';
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
const ui = (size: 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;
const ring = (offset: string) => ({
  '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: offset },
});

// The one strong action on a page, as a link or a button.
export const primaryAction = defineRecipe({
  className: 'primary-action',
  base: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', minHeight: '48px', padding: '10px 26px',
    border: 0, borderRadius: 'token(radii.shape.control)', background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
    font: '650 1rem/1.4 token(fonts.ui)', textAlign: 'center', textDecoration: 'none', cursor: 'pointer', ...ring('2px'),
    '&:hover': { filter: 'brightness(.93)' },
    '@media (forced-colors: active)': { border: '1px solid ButtonText' },
  },
});

export const textAction = defineRecipe({
  className: 'text-action',
  base: {
    display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, padding: 0, border: 0, background: 'none',
    color: 'token(colors.fg.link)', textDecoration: 'none', textAlign: 'start', cursor: 'pointer', font: ui('subhead', 1.45, 500),
    ...ring('2px'), '&:hover': { textDecoration: 'underline' },
  },
});

// Appears only when the browser refuses to copy.
export const copyField = defineRecipe({
  className: 'copy-field',
  base: {
    display: 'block', gridColumn: '1 / -1', width: '100%', minHeight: '7rem', marginBlock: '10px', padding: '12px',
    border: '1px solid token(colors.border.control)', borderRadius: 'token(radii.shape.control)',
    background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)', font: ui('label', 1.6), ...ring('2px'),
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
      border: '1.5px solid token(colors.border.control)', borderRadius: '5px', background: 'token(colors.bg.canvas)', ...ring('2px'),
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

export const placeCard = defineRecipe({
  className: 'place-card',
  base: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '18px', marginTop: '20px', padding: '14px 16px',
    border: hairline, borderRadius: 'token(radii.shape.panel)',
    'h2 + &': { marginTop: 0 },
    '& > div': { display: 'grid', gap: '4px', minWidth: 0 },
    '& strong': { font: '700 1.125rem/1.45 token(fonts.readingChinese)', textWrap: 'pretty', '&:lang(en)': { fontFamily: 'token(fonts.readingEnglish)' } },
    '& :is(small, span)': { color: 'token(colors.fg.muted)', font: ui('subhead', 1.45) },
    '& small': { fontSize: 'token(fontSizes.ui.label)' },
    '@media (max-width: 599px)': { flexDirection: 'column', alignItems: 'stretch', gap: '14px' },
  },
});

// One soft card per group. A row is a link, plain text or a fold, with an optional control at its end.
export const rowList = defineRecipe({
  className: 'row-list',
  base: {
    listStyle: 'none', margin: 0, padding: 0, borderRadius: '14px', background: 'token(colors.bg.subtle)',
    '& > li': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', margin: 0, borderTop: hairline,
      '&:first-child': { borderTop: 0 },
    },
    '& small': { color: 'token(colors.fg.muted)', font: ui('label', 1.5) },
    '& .row': {
      display: 'grid', gridTemplateColumns: '30px minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px', minHeight: '51px',
      gridColumn: '1 / -1', gridRow: 1, padding: '13px 18px', color: 'inherit', textDecoration: 'none',
      '&:focus-visible': {
        outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '-3px', borderRadius: '14px',
      },
    },
    '& .row-number': { font: ui('subhead', 1.45, 500), fontVariantNumeric: 'tabular-nums' },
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
    '& details': { gridColumn: '1 / -1', paddingInline: '18px' },
    '& summary': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '52px', cursor: 'pointer',
      font: '500 1rem/1.5 token(fonts.ui)', listStyle: 'none', ...ring('2px'), '&::-webkit-details-marker': { display: 'none' },
      '& small': { color: 'token(colors.fg.link)', font: ui('label', 1.5, 500) }, '&:hover small': { textDecoration: 'underline' },
    },
    '& details[open] .fold-more, & details:not([open]) .fold-less': { display: 'none' },
    '& details > div': { display: 'flex', flexWrap: 'wrap', columnGap: '22px', paddingBottom: '8px' },
  },
});
