import { defineRecipe } from '@pandacss/dev';

// Contents pages and the English lists that point to Chinese chapters.
const touch = 'token(sizes.size.actionMin)';

export const directoryPage = defineRecipe({
  className: 'v4-zh-directory',
  base: {
    'body:has(&) > .site-header': { display: 'none' },
    '--v4-cover-blue': '#0d65f4',
    '& .v4-home-language': { minWidth: touch, paddingInline: '6px' },
    '& .directory-layout': { display: 'block', maxWidth: '760px', marginInline: 'auto', minHeight: 0 },
    // Both Volume I editions keep one 532px text column, whatever their longest title.
    '& .directory-layout.volume-one-directory': { width: '100%', maxWidth: '580px' },
    // When the heading and the map link do not fit side by side, the link moves below as a whole.
    '& .volume-one-directory .v4-contents-heading': { flexWrap: 'wrap', columnGap: '12px', rowGap: 0 },
    '& .volume-one-directory .v4-contents-heading h1': { maxWidth: '100%', overflowWrap: 'break-word' },
    '& .volume-one-directory .v4-contents-heading a': { whiteSpace: 'normal' },
    // Keep a wrapped title clear of the rules above and below it.
    '@media (min-width: 600px)': {
      '& .volume-one-directory .directory-chapters .available-chapters li a': { paddingBlock: '8px' },
    },
    '@media (min-width: 900px)': {
      '& .directory-layout.volume-one-directory': { maxWidth: 'calc(532px + 2 * clamp(24px, 4vw, 52px))' },
    },
    '& .v4-contents-heading': { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' },
    '& .v4-contents-heading h1': { margin: 0 },
    '& .v4-contents-heading a': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, whiteSpace: 'nowrap',
    },
    '& .directory-chapters > section': { marginBlock: '0 20px' },
    '& .directory-chapters > section h3': {
      marginBlock: '0 8px', color: 'token(colors.fg.muted)',
      font: '550 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
    },
    '& .directory-layout .directory-chapters .available-chapters': {
      borderRadius: '14px', backgroundColor: 'token(colors.bg.subtle)',
    },
    '& .directory-layout .directory-chapters .available-chapters li': {
      gridTemplateColumns: 'minmax(1.6em, max-content) minmax(0, 1fr)', alignItems: 'center', columnGap: '6px',
      padding: '0 12px',
    },
    '& .directory-layout .directory-chapters .available-chapters li:first-child': { borderTop: 0 },
    '& .directory-chapter-number': { paddingBlockStart: 0 },
    '& .directory-chapters .available-chapters li a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px',
      minBlockSize: touch,
    },
    // The closing sections have no number, so align them with the chapter titles above.
    '& .directory-layout .directory-chapters .closing-sections': { margin: 0, padding: 0, listStyle: 'none' },
    '& .directory-layout .directory-chapters .closing-sections li': {
      gridTemplateColumns: '1.6em minmax(0, 1fr)', columnGap: '6px', padding: '0 12px',
    },
    '& .directory-layout .directory-chapters .closing-sections li:first-child': { borderTop: 0 },
    '& .directory-chapters .closing-sections a': {
      gridColumn: 2, alignItems: 'center', flexDirection: 'row', justifyContent: 'start',
      minBlockSize: touch,
    },
    '& .directory-chapters .available-chapters .chapter-edition': {
      margin: 0, padding: '2px 8px', borderRadius: 'token(radii.shape.pill)', whiteSpace: 'nowrap',
    },
    '& .directory-chapters .chapter-edition[data-revision="revised"]': { backgroundColor: 'token(colors.bg.selected)' },
    // Give the PDF link in the directory introduction the same target as its footer link.
    '& .reading-index > p > a[download]': {
      display: 'inline-flex', alignItems: 'center', minBlockSize: touch,
    },
  },
});

export const directoryLayout = defineRecipe({
  className: 'directory-layout',
  base: {
    '&[data-edition="en"]': { display: 'block', maxWidth: '720px', marginInline: 'auto' },
    '&[data-edition="en"] .directory-chapters h3': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
    },
    '&[data-edition="en"] .directory-chapter-language': {
      alignSelf: 'start', minBlockSize: 0, borderRadius: 'token(radii.shape.pill)', padding: '2px 7px',
      color: 'token(colors.fg.muted)', background: 'token(colors.bg.subtle)',
      font: '650 .6875rem/1.35 token(fonts.ui)', whiteSpace: 'nowrap',
    },
    '&[data-edition="en"] .directory-chapters li a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'start',
      minBlockSize: touch,
    },
    '&[data-edition="en"] .directory-chapter-title': { minInlineSize: 0, textWrap: 'balance' },
    '& .reading-index h1': { textWrap: 'balance' },
    '&[data-edition="zh"] .reading-index h1': { wordBreak: 'keep-all' },
    '& .directory-chapter-number': { whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' },
    '& .directory-jumps': { display: 'flex', flexWrap: 'wrap', gap: '0 12px', marginBlock: '8px 14px' },
    '& .directory-jumps a': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch,
      fontSize: 'token(fontSizes.ui.label)', color: 'token(colors.fg.link)',
    },
    '& .directory-chapters h3': { scrollMarginBlockStart: '5rem' },
    '& .reading-index .continue-reading': { marginBlock: '8px', padding: 0, border: 0 },
    '& .reading-index .continue-reading a': {
      display: 'block', margin: 0, padding: '10px 0', minHeight: touch, lineHeight: '1.5',
      whiteSpace: 'normal', overflowWrap: 'anywhere', textAlign: 'start',
    },
    '& .reading-index .continue-reading .continue-chapter': { display: 'inline', margin: 0, font: 'inherit' },
  },
});

export const chapterOverview = defineRecipe({
  className: 'english-chapter-overview',
  base: {
    'body:has(&) > .site-header': { display: 'none' },
    '& > .v4-home-bar': { '--v4-cover-blue': '#0d65f4' },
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
