import { defineRecipe } from '@pandacss/dev';
import { colourChange, frameSides, hairline, phone, pointer, ringInside, row, rowGap, size, tablet, textLink, tinted, titleLink, touch, uiFont, wide } from './foundations.ts';

// Contents pages and the English lists that point to Chinese chapters.

// Book map, part pages and edition notes share one column, back link and title.
export const pageColumn = defineRecipe({
  className: 'page-column',
  base: {
    width: 'min(100% - 44px, 760px)', marginInline: 'auto', paddingBlock: '8px 48px', overflowWrap: 'anywhere',
    '& .page-back': {
      display: 'inline-flex', alignItems: 'center', gap: '.3em', color: 'token(colors.fg.link)',
      font: '500 1rem/1.5 token(fonts.ui)', ...textLink,
    },
    // Any words can stand here, so the title takes the reading serif, which every device has, and not the bundled subset.
    '& h1': { margin: 0, font: '700 1.75rem/1.36 token(fonts.readingChinese)', letterSpacing: 0, textWrap: 'balance' }, '&:lang(en) h1': { fontFamily: 'token(fonts.readingEnglish)' },
    '@media (min-width: 768px)': { paddingBlock: '28px 64px', '& h1': { fontSize: '2.25rem' } },
  },
});

// Puts the first line of a title in the middle of a row of one line, and its number beside it.
const beside = `max(12px, (${size.cardRow} - 1.5rem) / 2)`;

// One soft card per group. The number has its own column; an unnumbered piece starts at the edge.
export const chapterRows = defineRecipe({
  className: 'chapter-rows',
  base: {
    listStyle: 'none', margin: 0, padding: 0, overflow: 'clip', borderRadius: '20px', background: 'token(colors.bg.inset)',
    '& > li': { position: 'relative', margin: 0, paddingInline: '20px', borderTop: hairline, transition: colourChange, '&:first-child': { borderTop: 0 } },
    // The whole row, up to the edges of the card, shows that it opens.
    [pointer]: { '& > li:has(a:hover):not(:active)': { background: 'token(colors.state.hover)' } }, '& > li:has(a:active)': { background: 'token(colors.state.pressed)' },
    '& :is(a, p[aria-disabled])': {
      display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: size.cardRow, margin: 0, paddingBlock: beside,
      color: 'token(colors.fg.default)', textDecoration: 'none', borderRadius: 'token(radii.shape.control)', font: '400 1rem/1.5 token(fonts.ui)', ...ringInside,
    },
    '& p[aria-disabled]': { color: 'token(colors.fg.muted)' },
    '& li:has(.directory-chapter-number) a': { paddingInlineStart: '2.25rem' },
    '& .directory-chapter-number': {
      whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6, 500),
    },
    // Beside the first line of its title, inside the same link area.
    '& li > .directory-chapter-number': { position: 'absolute', insetBlockStart: beside, pointerEvents: 'none' },
    '& .directory-chapter-title': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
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
      display: 'inline-flex', alignItems: 'center', gap: '.3em', color: 'token(colors.fg.link)', font: '500 1rem/1.5 token(fonts.ui)', ...textLink,
    },
    '& .contents-parts': {
      marginTop: '24px', '& ul': { margin: 0, padding: 0, listStyle: 'none' }, '& a': { textDecoration: 'none' },
      [wide]: {
        // The room above the list is for the title, once the page's own has scrolled away.
        position: 'sticky', top: '148px',
        '& ul': { display: 'grid', rowGap, paddingBlock: '2px', position: 'relative', maxHeight: 'calc(100dvh - 172px)', overflowY: 'auto', overscrollBehavior: 'contain' },
        '& li a': {
          display: 'grid', gridTemplateColumns: 'minmax(3.5rem, max-content) minmax(0, 1fr)', columnGap: '12px', alignItems: 'baseline', ...row,
          color: 'token(colors.fg.default)', font: '400 token(fontSizes.ui.subhead)/1.6 token(fonts.ui)', '&[aria-current] small': { color: 'inherit' },
        },
        '& small': { color: 'token(colors.fg.muted)', font: 'inherit', fontSize: 'token(fontSizes.ui.label)', '[aria-current] > &': { fontWeight: 600 } },
      },
      [tablet]: { '& li a': { gridTemplateColumns: 'minmax(0, 1fr)' }, '& span': { textWrap: 'pretty' } },
      // On a phone the short names stand in a few lines above the chapters.
      [phone]: {
        marginTop: '10px', '& ul': { display: 'flex', flexWrap: 'wrap', columnGap: '18px' }, '& li a': { display: 'inline-flex', alignItems: 'center', minWidth: touch, color: 'token(colors.fg.link)', font: uiFont('subhead', 1.45, 500), ...textLink, minHeight: touch }, '& small': { font: 'inherit' },
        '& li span': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' },
      },
    },
    '& .contents-again': {
      display: 'none',
      [wide]: {
        position: 'absolute', insetInline: 0, bottom: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', paddingInline: '12px', visibility: 'hidden', opacity: 0,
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
        '& a': titleLink,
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
      '& > a[download]': { display: 'inline-flex', alignItems: 'center', marginTop: '8px', font: uiFont('subhead', 1.45, 500), ...textLink },
    },
    '& .note-actions': {
      display: 'flex', flexWrap: 'wrap', gap: '0 28px', marginTop: '28px', paddingTop: '14px', borderTop: hairline,
      '@media (scripting: none)': { display: 'none' },
    },
    '& .note-actions button': {
      padding: 0, border: 0, background: 'none', color: 'token(colors.fg.link)', cursor: 'pointer',
      textAlign: 'start', font: uiFont('subhead', 1.45, 500), ...textLink,
    },
    '& .section-copy-status': { margin: 0, font: uiFont('label', 1.5) },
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
      minHeight: size.cardRow, padding: '10px 12px', borderRadius: 'token(radii.shape.panel)',
      background: 'token(colors.bg.subtle)', font: 'token(fontSizes.ui.label)/1.4 token(fonts.ui)',
      textDecoration: 'none', transition: colourChange, [pointer]: { '&:hover:not(:active)': { background: tinted('hover', 'token(colors.bg.subtle)') } }, '&:active': { background: tinted('pressed', 'token(colors.bg.subtle)') },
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
