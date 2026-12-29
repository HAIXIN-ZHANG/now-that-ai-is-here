import { defineRecipe } from '@pandacss/dev';
import { colourChange, currentTint, elevation, hairline, pointer, radius, reach, ringInside, row, rowGap, searchInput, size, states, textLink, touch, uiFont } from './foundations.ts';

const muted = 'token(colors.fg.muted)', link = 'token(colors.fg.link)';
const reading = 'token(fonts.readingChinese)', readingEnglish = 'token(fonts.readingEnglish)';
const plain = { padding: 0, border: 0, background: 'none', cursor: 'pointer', ...ringInside } as const;
// The search window has its own width at which it fills the screen.
const wide = '@media (min-width: 600px)', phone = '@media (max-width: 599px)';
// The row at hand, under the pointer or reached with the arrows. Its title turns to 600 as well.
const chosen = { background: currentTint } as const;

// The rows that lead to the sections: links on a missing page, options in the search window.
export const sectionLinks = defineRecipe({
  className: 'section-links',
  base: {
    display: 'grid', rowGap,
    '& > a': {
      ...row, display: 'flex', alignItems: 'center', gap: '16px', minHeight: size.sectionRow, padding: '8px 12px',
      color: 'token(colors.fg.default)', font: uiFont('subhead', 1.6),
      // In the search window the row under the pointer is the chosen one.
      ...states('[aria-selected=true]'), '&:is([aria-selected=true])': chosen,
      '@media (forced-colors: active)': { '&[aria-selected=true]': { outline: 'token(borderWidths.stroke.focus) solid Highlight', outlineOffset: '-2px' } },
    },
    '& > a > span:first-child': { flex: '1 1 7rem', minWidth: 0 },
    // With large text the language moves below the name, so a name is never broken in the middle.
    '& > a:has(.section-language)': { flexWrap: 'wrap', rowGap: '4px' },
    '& strong': { display: 'block', font: `700 1.125rem/1.45 "Vibe Heading Serif", ${reading}` },
    '&:lang(en) strong': { font: `700 1.125rem/1.45 ${readingEnglish}` },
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
    margin: '0 auto', padding: 0, border: 0, borderRadius: radius.window, overflow: 'hidden', boxShadow: elevation.window,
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
      '& .search-trigger-icon': { position: 'absolute', insetBlock: 0, insetInlineStart: '18px', marginBlock: 'auto', width: '20px', height: '20px', pointerEvents: 'none' },
      '& input': {
        ...searchInput, padding: '8px 48px', backgroundColor: 'token(colors.bg.canvas)', boxShadow: elevation.field,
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
      '& a': { display: 'inline-flex', alignItems: 'center', fontWeight: 500, ...textLink },
    },

    '& .search-ways > .search-notice': { padding: '8px 16px 16px' },
    '& .search-rest': {
      flex: 'none', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 16px', padding: '6px 26px', borderTop: hairline, color: muted, font: uiFont('label', 1.5),
      '& p': { margin: 0, minHeight: touch, alignContent: 'center' },
      // The parts usually arrive at once, and then nothing flashes.
      transition: 'opacity 200ms 400ms', '@starting-style': { opacity: 0 },
      [phone]: { paddingBottom: 'calc(6px + env(safe-area-inset-bottom))' },
    },

    '& .search-results': {
      flex: '0 1 456px', minHeight: 0, display: 'grid', gridTemplateColumns: '400px minmax(0, 1fr)', gridTemplateRows: 'minmax(0, 1fr)',
      [phone]: { flex: 1 },
      // A narrow window, or large text, has room for the list only. It then shows the words around a match itself.
      '@container (max-width: 40rem)': { gridTemplateColumns: 'minmax(0, 1fr)', '& .search-preview': { display: 'none' }, '& .search-excerpt': { display: 'block' }, '& .search-list': { borderInlineEnd: 0 } },
    },
    '& mark': { color: link, background: 'none', fontWeight: 700 },
    '& .search-list': {
      // The window keeps the row at hand in place itself, in every browser.
      overflowAnchor: 'none',
      overflow: 'auto', overscrollBehavior: 'contain', padding: '16px 12px', borderInlineEnd: hairline, [phone]: { paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' },
      '& [role=group]': { display: 'grid', rowGap }, '& [role=group] + [role=group]': { marginTop: '16px' },
      '& [role=group] > p': { margin: 0, padding: '4px 12px', color: muted, font: uiFont('label', 1.5, 700) },
      '& [role=option]': {
        ...reach(), ...ringInside, display: 'grid', alignContent: 'center', width: '100%', minHeight: size.result, padding: '6px 12px', borderRadius: 'token(radii.shape.control)', color: 'inherit', textDecoration: 'none', textAlign: 'start', transition: colourChange,
        [pointer]: { '&[aria-selected=true]': { ...chosen, '& .search-title': { fontWeight: 600 } } },
        '@media (forced-colors: active)': { '&[aria-selected=true]': { outline: 'token(borderWidths.stroke.focus) solid Highlight', outlineOffset: '-2px' } },
      },
      // A finger does not hover, so there the first row of a new answer is marked only once the reader has moved.
      '&[data-moved] [aria-selected=true]': { ...chosen, '& .search-title': { fontWeight: 600 } },
      '& .search-title': { fontWeight: 400 },
      '& :is(.search-meta, .search-excerpt)': { color: muted, font: uiFont('label', 1.5) },
      '& .search-excerpt': { display: 'none' },
      '& .search-more': { ...plain, padding: '6px 12px', minHeight: touch, color: link, font: uiFont('subhead', 1.5, 500) },
    },
    '& .search-preview': {
      overflow: 'auto', overscrollBehavior: 'contain', padding: '28px', fontSize: '1.0625rem', lineHeight: 1.75,
      '& small': { display: 'block', color: muted, font: uiFont('label', 1.5) },
      '& strong': { display: 'block', marginTop: '10px', font: `700 1.25rem/1.5 ${reading}`, '&:lang(en)': { font: `700 1.25rem/1.5 ${readingEnglish}` } },
      '& p': { margin: '14px 0 0' },
      '& a': { display: 'inline-flex', alignItems: 'center', marginTop: '14px', font: '500 1rem/1.5 token(fonts.ui)', ...textLink },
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
