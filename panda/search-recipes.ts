import { defineRecipe } from '@pandacss/dev';
import { elevation, hairline, radius, touch, uiFont } from './foundations.ts';

const muted = 'token(colors.fg.muted)', link = 'token(colors.fg.link)';
const reading = 'token(fonts.readingChinese)', readingEnglish = 'token(fonts.readingEnglish)';
const ring = { '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '-2px' } } as const;
const plain = { padding: 0, border: 0, background: 'none', cursor: 'pointer', ...ring } as const;
const chosen = 'color-mix(in srgb, token(colors.accent.default) 12%, transparent)';
const pointer = '@media (hover: hover)';
const wide = '@media (min-width: 600px)', phone = '@media (max-width: 599px)';

// The rows that lead to the sections: links on a missing page, options in the search window.
export const sectionLinks = defineRecipe({
  className: 'section-links',
  base: {
    '& > a': {
      display: 'flex', alignItems: 'center', gap: '16px', minHeight: '85px', padding: '14px 16px', borderBottom: hairline,
      color: 'token(colors.fg.default)', textDecoration: 'none', font: uiFont('subhead', 1.6), ...ring,
      '&:last-child': { borderBottom: 0 },
      [pointer]: { '&:hover': { background: chosen } },
      '&[aria-selected=true]': { background: chosen },
      '@media (forced-colors: active)': { '&[aria-selected=true]': { outline: 'token(borderWidths.stroke.focus) solid Highlight', outlineOffset: '-2px' } },
    },
    '& > a > span:first-child': { flex: '1 1 7rem', minWidth: 0 },
    // With large text the language moves below the name, so a name is never broken in the middle.
    '& > a:has(.section-language)': { flexWrap: 'wrap', rowGap: '4px' },
    '& strong': { display: 'block', font: `700 1.25rem/1.5 "Vibe Heading Serif", ${reading}` },
    '&:lang(en) strong': { font: `700 1.25rem/1.5 ${readingEnglish}` },
    '& .section-line': { display: 'block', color: muted },
    '& .section-language': { flex: 'none', color: link },
    '& svg': { flex: 'none', width: '20px', height: '20px', fill: 'none', stroke: link, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
  },
});

// The one search window: 760 px wide over a page, the whole screen on a phone.
export const searchDialog = defineRecipe({
  className: 'search-dialog',
  base: {
    position: 'fixed', inset: 'min(96px, 11vh) 0 auto', width: 'min(760px, 100% - 32px)', maxWidth: 'none', maxHeight: 'calc(var(--search-height, 100dvh) - min(96px, 11vh) - 16px)',
    margin: '0 auto', padding: 0, border: 0, borderRadius: radius.large, overflow: 'hidden', boxShadow: elevation.searchDialog,
    color: 'token(colors.fg.default)', background: 'token(colors.bg.surface)', font: '400 1rem/1.6 token(fonts.ui)', overflowWrap: 'anywhere',
    '&::backdrop': { background: 'token(colors.shadow.overlay)' },
    '&[open]': { display: 'flex' },
    [phone]: { inset: 'var(--search-top, 0px) 0 auto', width: '100%', height: 'var(--search-height, 100dvh)', maxHeight: 'none', borderRadius: 0 },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },

    '& .search-window': { flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', containerType: 'inline-size' },
    '& .search-bar': {
      flex: 'none', display: 'flex', alignItems: 'center', gap: '18px', padding: '14px 24px 14px 14px', borderBottom: hairline,
      [phone]: { gap: '4px', padding: 'calc(10px + env(safe-area-inset-top)) 10px 10px 14px' },
    },
    '& .search-field': {
      flex: 1, minWidth: 0, position: 'relative',
      '& .search-trigger-icon': { position: 'absolute', insetBlock: 0, insetInlineStart: '20px', marginBlock: 'auto', width: '24px', height: '24px', pointerEvents: 'none' },
      '& input': {
        appearance: 'none', display: 'block', width: '100%', minHeight: '48px', padding: '9px 52px 9px 56px', borderRadius: 'token(radii.full)',
        border: '1px solid token(colors.border.field)', background: 'token(colors.bg.canvas)', color: 'inherit', font: '500 1.0625rem/1.65 token(fonts.ui)',
        '&::placeholder': { color: muted, opacity: 1, fontWeight: 400 }, '&::-webkit-search-cancel-button': { display: 'none' },
        // The field shows focus by its own edge.
        '&:focus-visible': { outline: '2px solid token(colors.accent.default)', outlineOffset: '-2px' },
      },
      '& button': {
        ...plain, position: 'absolute', insetBlock: 0, insetInlineEnd: '4px', display: 'grid', placeItems: 'center', width: touch, height: touch, marginBlock: 'auto', borderRadius: 'token(radii.full)',
        '& circle': { fill: muted }, '& path': { fill: 'none', stroke: 'token(colors.bg.surface)', strokeWidth: 1.8, strokeLinecap: 'round' },
      },
    },
    '& .search-scope': { flex: 'none', color: muted, font: uiFont('label', 1.5, 500), [phone]: { display: 'none' } },
    '& .search-close': { ...plain, flex: 'none', minWidth: touch, minHeight: touch, paddingInline: '10px', color: link, font: '500 1rem/1.5 token(fonts.ui)', [wide]: { display: 'none' } },

    '& :is(.search-ways, .search-notice)': { flex: '0 1 auto', minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain', padding: '14px' },
    '& h3': { margin: '6px 16px', font: `700 1.375rem/1.5 ${reading}`, '&:lang(en)': { font: `700 1.375rem/1.5 ${readingEnglish}` } },
    '& .search-notice': {
      padding: '32px 30px', '& p': { margin: 0, fontSize: '1.0625rem' },
      '& > div': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 24px', marginTop: '16px' },
      '& a': { display: 'inline-flex', alignItems: 'center', minHeight: touch, fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    },
    '& .search-retry': {
      ...plain, minHeight: '48px', padding: '10px 26px', borderRadius: 'token(radii.full)', color: link, background: 'token(colors.bg.surface)', boxShadow: elevation.lightCapsule, font: '500 1rem/1.5 token(fonts.ui)',
      '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '3px' },
      [pointer]: { '&:hover': { background: 'token(colors.bg.canvas)' } }, '@media (forced-colors: active)': { border: '1px solid ButtonText' },
    },

    '& .search-results': {
      flex: '0 1 456px', minHeight: 0, display: 'grid', gridTemplateColumns: '400px minmax(0, 1fr)', gridTemplateRows: 'minmax(0, 1fr)',
      [phone]: { flex: 1 },
      // A narrow window, or large text, has room for the list only. It then shows the words around a match itself.
      '@container (max-width: 40rem)': { gridTemplateColumns: 'minmax(0, 1fr)', '& .search-preview': { display: 'none' }, '& .search-excerpt': { display: 'block' }, '& .search-list': { borderInlineEnd: 0 } },
    },
    '& mark': { color: link, background: 'none', fontWeight: 700 },
    '& .search-list': {
      overflow: 'auto', overscrollBehavior: 'contain', padding: '16px 12px', borderInlineEnd: hairline, [phone]: { paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' },
      '& [role=group] + [role=group]': { marginTop: '16px' },
      '& [role=group] > p': { margin: 0, padding: '4px 14px', color: muted, font: uiFont('label', 1.5, 700) },
      '& [role=option]': {
        position: 'relative', display: 'grid', alignContent: 'center', width: '100%', minHeight: '60px', padding: '8px 14px', borderRadius: '14px', color: 'inherit', textDecoration: 'none', textAlign: 'start',
        [pointer]: { '&[aria-selected=true]': { background: chosen } },
        '@media (forced-colors: active)': { '&[aria-selected=true]': { outline: 'token(borderWidths.stroke.focus) solid Highlight', outlineOffset: '-2px' } },
      },
      // A finger does not hover, so there the first row of a new answer is marked only once the reader has moved.
      '&[data-moved] [aria-selected=true]': { background: chosen },
      '& .search-title': { fontWeight: 500 },
      '& :is(.search-meta, .search-excerpt)': { color: muted, font: uiFont('label', 1.5) },
      '& .search-excerpt': { display: 'none' },
      '& .search-more': { ...plain, padding: '8px 14px', minHeight: touch, color: link, font: uiFont('subhead', 1.5, 500) },
    },
    '& .search-preview': {
      overflow: 'auto', overscrollBehavior: 'contain', padding: '28px', fontSize: '1.0625rem', lineHeight: 1.75,
      '& small': { display: 'block', color: muted, font: uiFont('label', 1.5) },
      '& strong': { display: 'block', marginTop: '10px', font: `700 1.25rem/1.5 ${reading}`, '&:lang(en)': { font: `700 1.25rem/1.5 ${readingEnglish}` } },
      '& p': { margin: '14px 0 0' },
      '& a': { display: 'inline-flex', alignItems: 'center', minHeight: touch, marginTop: '14px', font: '500 1rem/1.5 token(fonts.ui)', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    },
    '& footer': {
      flex: 'none', display: 'flex', alignItems: 'center', gap: '26px', minHeight: '48px', padding: '0 26px', borderTop: hairline, color: muted, font: uiFont('label', 1.5),
      '& span.search-keys': { display: 'inline-flex', gap: '26px' },
      '& button': { ...plain, minHeight: touch, color: 'inherit', font: 'inherit', whiteSpace: 'pre', [pointer]: { '&:hover': { color: 'token(colors.fg.default)' } } },
      // A screen without a keyboard needs only the way out.
      '@media (hover: none)': { '& .search-keys, & span.search-keys': { display: 'none' } },
      [phone]: { display: 'none' },
    },
  },
});
