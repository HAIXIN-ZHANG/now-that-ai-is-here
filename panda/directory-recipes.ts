import { defineRecipe } from '@pandacss/dev';
import { frameSides, hairline, phone, tablet, touch, uiFont, wide } from './foundations.ts';

// Contents pages and the English lists that point to Chinese chapters.

// Book map, part pages and edition notes share one column, back link and title.
export const pageColumn = defineRecipe({
  className: 'page-column',
  base: {
    width: 'min(100% - 44px, 760px)', marginInline: 'auto', paddingBlock: '8px 48px', overflowWrap: 'anywhere',
    '& .page-back': {
      display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, color: 'token(colors.fg.link)', textDecoration: 'none',
      font: uiFont('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' },
    },
    '& h1': { margin: 0, font: '700 2rem/1.375 token(fonts.ui)', letterSpacing: 0, textWrap: 'balance' },
    '@media (min-width: 768px)': { paddingBlock: '28px 64px', '& h1': { fontSize: '2.25rem' } },
  },
});

// One soft card per group. The number has its own column; an unnumbered piece starts at the edge.
export const chapterRows = defineRecipe({
  className: 'chapter-rows',
  base: {
    listStyle: 'none', margin: 0, padding: 0, borderRadius: '20px', background: 'token(colors.bg.inset)',
    '& > li': { position: 'relative', margin: 0, paddingInline: '20px', borderTop: hairline, '&:first-child': { borderTop: 0 } },
    '& :is(a, p[aria-disabled])': {
      display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: '52px', margin: 0, paddingBlock: '14px',
      color: 'token(colors.fg.default)', textDecoration: 'none', font: '500 1rem/1.5 token(fonts.ui)',
      '&:lang(en)': { fontWeight: 600 },
    },
    '& p[aria-disabled]': { color: 'token(colors.fg.muted)' },
    '& li:has(.directory-chapter-number) a': { paddingInlineStart: '2.25rem' },
    '& .directory-chapter-number': {
      whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6, 500),
    },
    // Beside the first line of its title, inside the same link area.
    '& li > .directory-chapter-number': { position: 'absolute', insetBlockStart: '14px', pointerEvents: 'none' },
    '& .directory-chapter-title': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
    '& a:hover .directory-chapter-title': { textDecoration: 'underline' },
    '& :is(.directory-chapter-state, .directory-chapter-language)': {
      flex: 'none', color: 'token(colors.fg.muted)', font: uiFont('label', 1.5),
    },
  },
});

// The parts at the side stay in view beside the chapters. Accepted design: Figma 1290:2822 and 1290:2823.
export const contentsPage = defineRecipe({
  className: 'contents-page',
  base: {
    display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', columnGap: '120px', paddingInline: frameSides, paddingBlock: '36px 88px', overflowWrap: 'anywhere',
    [tablet]: { gridTemplateColumns: 'minmax(220px, 30%) minmax(0, 1fr)', columnGap: '44px' }, [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', paddingBlock: '10px 48px' },
    '& h1': { textStyle: 'page-title', margin: '4px 0 0' },
    '& .contents-side > div > p': { margin: '4px 0 0', color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6) },
    '& .contents-side a:not(.contents-parts li a), & .text-link': {
      display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, color: 'token(colors.fg.link)', textDecoration: 'none', font: '500 1rem/1.5 token(fonts.ui)', '&:hover': { textDecoration: 'underline' },
    },
    '& .contents-parts': {
      marginTop: '24px', '& ul': { margin: 0, padding: 0, listStyle: 'none' }, '& a': { textDecoration: 'none' },
      [wide]: {
        // The room above the list is for the title, once the page's own has scrolled away.
        position: 'sticky', top: '148px',
        '& ul': { position: 'relative', maxHeight: 'calc(100dvh - 172px)', overflowY: 'auto', overscrollBehavior: 'contain' },
        '& li a': {
          display: 'grid', gridTemplateColumns: 'minmax(3.5rem, max-content) minmax(0, 1fr)', columnGap: '12px', alignItems: 'baseline', minHeight: '48px', padding: '12px 16px', borderRadius: '14px',
          color: 'token(colors.fg.default)', font: '500 token(fontSizes.ui.subhead)/1.6 token(fonts.ui)', '&:focus-visible': { outlineOffset: '-2px' },
          '&:hover': { background: 'token(colors.state.hover)' },
          '&[aria-current]': { color: 'token(colors.fg.link)', background: 'color-mix(in srgb, token(colors.accent.default) 12%, transparent)', fontWeight: 700, '& small': { color: 'inherit' } },
        },
        '& small': { color: 'token(colors.fg.muted)', font: 'inherit', fontSize: 'token(fontSizes.ui.label)', '[aria-current] > &': { fontWeight: 700 } },
      },
      [tablet]: { '& li a': { gridTemplateColumns: 'minmax(0, 1fr)' }, '& span': { textWrap: 'pretty' } },
      // On a phone the short names stand in a few lines above the chapters.
      [phone]: {
        marginTop: '10px', '& ul': { display: 'flex', flexWrap: 'wrap', columnGap: '18px' }, '& li a': { display: 'inline-flex', alignItems: 'center', minWidth: touch, minHeight: touch, color: 'token(colors.fg.link)', font: uiFont('subhead', 1.45, 500) }, '& small': { font: 'inherit' },
        '& li span': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' },
      },
    },
    '& .contents-again': {
      display: 'none',
      [wide]: {
        position: 'absolute', insetInline: 0, bottom: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', paddingInline: '16px', visibility: 'hidden', opacity: 0,
        '&[data-shown=true]': { visibility: 'visible', opacity: 1 },
        '& b': { textStyle: 'list-heading' },
        '@media (prefers-reduced-motion: no-preference)': { transition: 'opacity 200ms' },
      },
    },
    '& .contents-main': {
      minWidth: 0, paddingTop: '48px', [phone]: { paddingTop: '24px' },
      '& > section:not(.continue-reading) + section': { marginTop: '44px', [phone]: { marginTop: '36px' } },
      '& h2:not(.visually-hidden)': {
        textStyle: 'list-heading', margin: '0 0 16px', scrollMarginBlockStart: '5rem', color: 'token(colors.fg.default)',
        '& a': { color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
      },
      '& .chapter-rows + .chapter-rows': { marginTop: '8px' },
      '& .continue-reading': { marginBottom: '32px' },
      '& > p:last-child': { margin: '32px 0 0' },
    },
  },
});

// Known issues and About. The share and report controls sit side by side under the text.
export const notePage = defineRecipe({
  className: 'note-page',
  base: {
    // A notice has no link back above its heading, and keeps that space free.
    '& > article:first-child': { marginTop: touch },
    '& article': {
      font: '400 token(fontSizes.reading.chinese)/1.88 token(fonts.readingChinese)',
      '&:lang(en)': { font: '400 token(fontSizes.reading.english)/1.67 token(fonts.readingEnglish)' },
      '& h1': { textAlign: 'start' },
      '& > p': { margin: '20px 0 0' },
      '& > :first-child + p': { marginTop: '18px' },
      '& > a[download]': { display: 'inline-flex', alignItems: 'center', minHeight: touch, marginTop: '8px', font: uiFont('subhead', 1.45, 500) },
    },
    '& .note-actions': {
      display: 'flex', flexWrap: 'wrap', gap: '0 28px', marginTop: '28px', paddingTop: '14px', borderTop: hairline,
      '@media (scripting: none)': { display: 'none' },
    },
    '& .note-actions button': {
      minHeight: touch, padding: 0, border: 0, background: 'none', color: 'token(colors.fg.link)', cursor: 'pointer',
      textAlign: 'start', textDecoration: 'none', font: uiFont('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' },
    },
    '& .section-copy-status': { margin: 0, color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
  },
});

export const chineseOriginals = defineRecipe({
  className: 'english-originals',
  base: {
    marginBlock: '12px 20px',
    '& p': {
      margin: '0 0 5px', color: 'token(colors.fg.muted)', font: '550 token(fontSizes.ui.caption)/1.4 token(fonts.ui)',
    },
    '& a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '8px 12px',
      minHeight: touch, padding: '10px 12px', borderRadius: 'token(radii.shape.panel)',
      background: 'token(colors.bg.subtle)', font: 'token(fontSizes.ui.label)/1.4 token(fonts.ui)',
      textDecoration: 'none',
    },
    '& .english-originals-copy': { minInlineSize: 0, color: 'token(colors.fg.default)' },
    '& .english-originals-copy > span': { display: 'block', textWrap: 'balance' },
    '& .english-originals-copy > small': {
      display: 'block', color: 'token(colors.fg.muted)', font: 'token(fontSizes.ui.caption)/1.4 token(fonts.ui)',
    },
    '& a strong': { whiteSpace: 'nowrap' },
  },
});

export const englishNavigation = defineRecipe({
  className: 'english-chapter-navigation',
  base: {
    '.chapter-layout & .reading-nav__link[href]': {
      display: 'grid', gridTemplateColumns: 'minmax(1.6em, max-content) minmax(0, 1fr) auto', alignItems: 'start',
      gap: '6px',
    },
    '& .reading-nav__availability': {
      gridColumn: 3, alignSelf: 'start', minBlockSize: 0, borderRadius: 'token(radii.shape.pill)', padding: '2px 7px',
      color: 'token(colors.fg.muted)', background: 'token(colors.bg.subtle)',
      font: '650 .6875rem/1.35 token(fonts.ui)', whiteSpace: 'nowrap',
    },
    '.chapter-layout & .reader-contents-title': { gridColumn: 2, textWrap: 'balance' },
  },
});
