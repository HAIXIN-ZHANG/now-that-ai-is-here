import { defineRecipe } from '@pandacss/dev';
import { actionBase } from './recipes.ts';

const touch = 'token(sizes.size.actionMin)';
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';

// The search panel inside one book. The cross-book palette below sits in the same dialog.
export const searchDialog = defineRecipe({
  className: 'search-dialog',
  base: {
    position: 'fixed', inset: 'min(110px, 14vh) 0 auto', width: 'min(640px, calc(100% - 32px))',
    maxHeight: 'calc(100dvh - min(110px, 14vh) - 16px)', margin: '0 auto', padding: 0, overflow: 'auto',
    borderRadius: 'token(radii.shape.panel)', boxShadow: '0 22px 50px rgb(0 0 0 / .22)',
    font: '400 1rem/1.5 token(fonts.ui)',
    '& .search-toolbar': {
      display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderBottom: hairline,
      position: 'sticky', top: 0, zIndex: 1, background: 'token(colors.bg.canvas)',
    },
    '& .search-field': {
      flex: 1, flexWrap: 'nowrap', alignItems: 'center', minWidth: 0, gap: 0, paddingInlineStart: '10px',
      borderRadius: 'token(radii.shape.control)', background: 'token(colors.bg.subtle)',
      // Include the icon in the focus indicator and keep the ring inside the sheet.
      '&:has(input:focus-visible)': { outline: '1.5px solid token(colors.accent.default)', outlineOffset: '-1.5px' },
      '& > .search-trigger-icon': { display: 'block', inlineSize: '16px', blockSize: '16px', flex: 'none' },
      '& input': {
        minInlineSize: 0, minBlockSize: '42px', background: 'transparent', border: 0, borderRadius: 'inherit', font: 'inherit',
        '&::placeholder': { color: 'token(colors.fg.muted)', opacity: 1 },
        '&::-webkit-search-cancel-button': { display: 'none' },
        '&:focus-visible': { outline: 'none', boxShadow: 'none' },
      },
    },
    '& :is(.search-clear, .search-close)': {
      ...actionBase, flex: 'none', borderColor: 'transparent', background: 'transparent', color: 'token(colors.fg.link)',
    },
    '& .search-across': { display: 'none', '@media (min-width: 1024px)': { display: 'inline-flex' } },
    '& .search-feedback': { margin: 0, padding: 0, border: 0, borderRadius: 0, background: 'transparent' },
    '& .search-status': { margin: 0, padding: '8px 16px', font: '500 token(fontSizes.ui.label)/1.45 token(fonts.ui)' },
    '& .search-feedback:not(:has(.search-results))': {
      padding: '24px 22px 32px', textAlign: 'center', overflowWrap: 'anywhere',
      '& .search-status': { fontSize: '1.0625rem', padding: '0 0 12px' },
      '& > a': { display: 'inline-grid', placeItems: 'center', minHeight: touch },
    },
    '& .search-feedback[data-empty]': { paddingBlockStart: '48px' },
    '& .search-results li': { padding: 0, scrollMarginBlockStart: '62px', borderColor: 'token(colors.border.default)' },
    '& .search-results li:is(:hover, :focus-within), & .search-results:not(:has(a:focus)) li:first-child': {
      backgroundColor: 'token(colors.bg.subtle)',
    },
    '& .search-results a': {
      padding: '8px 16px 0', scrollMarginBlockStart: '62px', color: 'token(colors.fg.default)',
      '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '-2px' },
      '&:only-child': { paddingBlockEnd: '8px' },
    },
    '& .search-results p': { padding: '0 16px 10px', margin: 0 },
    '& .search-results strong': { font: '650 1rem/1.5 token(fonts.readingEnglish)' },
    '&:lang(zh) .search-results strong': { fontFamily: 'token(fonts.readingChinese)' },
    '& .search-results mark': { color: 'token(colors.fg.default)', background: 'token(colors.bg.selected)', fontWeight: 700 },
    '& .search-palette-footer': {
      display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px 16px', padding: '10px 16px',
      fontSize: 'token(fontSizes.ui.footnote)', color: 'token(colors.fg.muted)',
    },
    '& .search-scope': { maxWidth: '100%', textWrap: 'pretty' },
    '@media (max-width: 599px)': {
      inset: 0, width: '100%', height: '100dvh', maxHeight: '100dvh', maxWidth: 'none', border: 0, borderRadius: 0,
      '& .search-toolbar': { padding: 'max(4px, env(safe-area-inset-top)) 12px 4px' },
      '& .search-palette-footer > span:first-child': { display: 'none' },
    },
    // An upright tablet uses a bottom sheet for every reader panel.
    '@media (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      '.reader-dock &': {
        inset: 'auto 0 0', width: 'min(560px, 100%)', margin: '0 auto', borderRadius: '24px 24px 0 0',
        paddingBottom: 'env(safe-area-inset-bottom)',
        '& button': { minInlineSize: '44px' },
        '& .search-field input': { minBlockSize: '44px' },
      },
    },
  },
});

export const desktopPalette = defineRecipe({
  className: 'desktop-palette',
  base: {
    font: 'token(fontSizes.ui.subhead)/1.48 token(fonts.ui)', overflowWrap: 'anywhere', color: 'token(colors.fg.default)',
    '& .search-toolbar': { minHeight: '56px' },
    '& input': { color: 'inherit', width: '100%' },
    '& :is(footer, small, .search-toolbar > span, .palette-list p)': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.footnote)/1.45 token(fonts.ui)',
    },
    '& .palette-body': { display: 'grid', gridTemplateColumns: '292px 1fr', height: 'min(432px, 75dvh - 114px)' },
    '& :is(.palette-list, .palette-preview)': { overflow: 'auto', overscrollBehavior: 'contain' },
    '& .palette-list': {
      padding: '24px 12px', borderRight: hairline,
      '& [role=group]': { marginBottom: '18px' },
      '& p': { margin: '0 12px 9px' },
      '& a': {
        display: 'grid', gridTemplateColumns: '2ch 1fr', columnGap: '8px', alignContent: 'center', padding: '10px 12px',
        minHeight: '66px', borderRadius: 'token(radii.shape.control)', color: 'inherit', textDecoration: 'none',
      },
      '& .palette-number': { textAlign: 'end', fontVariantNumeric: 'tabular-nums' },
      '& small': { gridColumn: 2 },
      '& [aria-selected=true]': { background: 'token(colors.bg.subtle)', color: 'token(colors.fg.link)' },
    },
    '& .palette-preview': {
      padding: '28px 25px', font: '1.0625rem/1.85 token(fonts.readingChinese)',
      '&:lang(en)': { font: '1.125rem/1.6 token(fonts.readingEnglish)' },
      '& :is(small, strong)': { display: 'block', marginBottom: '16px' },
      '& b': { color: 'token(colors.fg.link)', fontWeight: 700 },
    },
    '& .palette-empty': { minHeight: '176px', padding: '50px 40px', textAlign: 'center' },
    '& footer': {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '54px', padding: '4px 24px',
      borderTop: hairline,
    },
    '& button': { color: 'inherit', font: 'inherit', border: 0, background: 'transparent', minHeight: touch, cursor: 'pointer' },
    '@media (max-width: 1023px)': {
      '& .palette-body': { gridTemplateColumns: 'minmax(0,1fr)', height: 'max(180px, 72dvh - 114px)' },
      '& .palette-preview': { display: 'none' },
      '& .palette-list': { borderRight: 'none' },
      '& .palette-keys': { visibility: 'hidden' },
      '& button .palette-keys': { display: 'none' },
    },
  },
});
