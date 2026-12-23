import { defineRecipe } from '@pandacss/dev';

// Contents pages and the English lists that point to Chinese chapters.
const touch = 'token(sizes.size.actionMin)';
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
const ui = (size: 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;

export const directoryPage = defineRecipe({
  className: 'v4-zh-directory',
  base: {
    'body:has(&) > .site-header': { display: 'none' },
    '& .v4-home-language': { minWidth: touch, paddingInline: '6px' },
  },
});

// Contents, book map, part pages and edition notes share one column, back link and title.
export const pageColumn = defineRecipe({
  className: 'page-column',
  base: {
    width: 'min(100% - 44px, 760px)', marginInline: 'auto', paddingBlock: '8px 48px', overflowWrap: 'anywhere',
    '& .page-back': {
      display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, color: 'token(colors.fg.link)', textDecoration: 'none',
      font: ui('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' },
    },
    '& h1': { margin: 0, font: '700 2rem/1.375 token(fonts.ui)', letterSpacing: 0, textWrap: 'balance' },
    '@media (min-width: 768px)': { paddingBlock: '28px 64px', '& h1': { fontSize: '2.25rem' } },
  },
});

// One soft card per group. The number has its own column; an unnumbered piece starts at the edge.
export const chapterRows = defineRecipe({
  className: 'chapter-rows',
  base: {
    listStyle: 'none', margin: 0, padding: 0, borderRadius: '14px', background: 'token(colors.bg.subtle)',
    '& > li': { position: 'relative', margin: 0, paddingInline: '18px', borderTop: hairline, '&:first-child': { borderTop: 0 } },
    '& :is(a, p[aria-disabled])': {
      display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: '50px', margin: 0, paddingBlock: '13px',
      color: 'token(colors.fg.default)', textDecoration: 'none', font: '500 1rem/1.5 token(fonts.ui)',
      '&:lang(en)': { fontWeight: 600 },
    },
    '& p[aria-disabled]': { color: 'token(colors.fg.muted)' },
    '& li:has(.directory-chapter-number) a': { paddingInlineStart: '2.375rem' },
    '& .directory-chapter-number': {
      whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: 'token(colors.fg.muted)', font: ui('subhead', 1.6, 500),
    },
    // Beside the first line of its title, inside the same link area.
    '& li > .directory-chapter-number': { position: 'absolute', insetBlockStart: '13px', pointerEvents: 'none' },
    '& .directory-chapter-title': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
    '& a:hover .directory-chapter-title': { textDecoration: 'underline' },
    '& :is(.directory-chapter-state, .directory-chapter-language)': {
      flex: 'none', color: 'token(colors.fg.muted)', font: ui('label', 1.5),
    },
  },
});

export const directoryLayout = defineRecipe({
  className: 'directory-layout',
  base: {
    '& .reading-index': { maxWidth: 'none' },
    // When the title and the map link do not fit side by side, the link moves below as a whole.
    '& .v4-contents-heading': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: '12px' },
    '& .v4-contents-heading h1': { maxWidth: '100%', overflowWrap: 'break-word' },
    '& .v4-contents-heading a': { display: 'inline-flex', alignItems: 'center', minHeight: touch, marginBlock: '3px', textDecoration: 'none', font: ui('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' } },
    '& .reading-index > p': { margin: '8px 0 0', color: 'token(colors.fg.muted)', font: ui('subhead', 1.6) },
    '& .directory-jumps': { display: 'flex', flexWrap: 'wrap', gap: '0 18px', marginTop: '10px' },
    '& :is(.directory-jumps a, .text-link)': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'token(colors.fg.link)', textDecoration: 'none',
      font: ui('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' },
    },
    '& .directory-chapters': { margin: '32px 0 24px', padding: 0, border: 0 },
    '& .directory-chapters > section + section': { marginTop: '32px' },
    '& .directory-chapters > section > :is(h2, h3)': {
      margin: '0 0 12px', scrollMarginBlockStart: '5rem', color: 'token(colors.fg.default)', font: '700 1.0625rem/1.53 token(fonts.ui)',
      '& a': { color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    },
    '& .chapter-rows + .chapter-rows': { marginTop: '8px' },
    '& .reading-index .continue-reading': { margin: '8px 0 0', padding: 0, border: 0, background: 'none', maxWidth: 'none' },
    '& .reading-index .continue-reading a': {
      display: 'block', margin: 0, padding: '10px 0', minHeight: touch, border: 0, background: 'none',
      color: 'token(colors.fg.link)', textDecoration: 'none', font: ui('subhead', 1.6, 500), '&:hover': { textDecoration: 'underline' },
      whiteSpace: 'normal', overflowWrap: 'anywhere', textAlign: 'start',
    },
    '& .reading-index .continue-reading .continue-chapter': { display: 'inline', margin: 0, font: 'inherit' },
  },
});

// Known issues and About. The share and report controls sit side by side under the text.
export const notePage = defineRecipe({
  className: 'note-page',
  base: {
    '& article': {
      font: '400 token(fontSizes.reading.chinese)/1.88 token(fonts.readingChinese)',
      '&:lang(en)': { font: '400 token(fontSizes.reading.english)/1.67 token(fonts.readingEnglish)' },
      '& h1': { textAlign: 'start' },
      '& > p': { margin: '20px 0 0' },
      '& > :first-child + p': { marginTop: '18px' },
      '& > a[download]': { display: 'inline-flex', alignItems: 'center', minHeight: touch, marginTop: '8px', font: ui('subhead', 1.45, 500) },
    },
    '& .note-actions': {
      display: 'flex', flexWrap: 'wrap', gap: '0 28px', marginTop: '28px', paddingTop: '14px', borderTop: hairline,
      '@media (scripting: none)': { display: 'none' },
    },
    '& .note-actions button': {
      minHeight: touch, padding: 0, border: 0, background: 'none', color: 'token(colors.fg.link)', cursor: 'pointer',
      textAlign: 'start', textDecoration: 'none', font: ui('subhead', 1.45, 500), '&:hover': { textDecoration: 'underline' },
    },
    '& .section-copy-status': { margin: 0, color: 'token(colors.fg.muted)', font: ui('label', 1.5) },
  },
});

export const chapterOverview = defineRecipe({
  className: 'english-chapter-overview',
  base: {
    'body:has(&) > .site-header': { display: 'none' },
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
      minHeight: touch, padding: '10px 12px', borderRadius: '14px',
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
