import { defineRecipe } from '@pandacss/dev';

// The three reading routes: their cards on the home page and the status line inside a chapter.
const touch = 'token(sizes.size.actionMin)';
const face = 'var(--v4-home-reading-face)';
const ui = (size: 'footnote' | 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;
const ring = {
  outline: 'token(borderWidths.stroke.focus) solid token(colors.fg.link)', outlineOffset: '2px',
} as const;

export const studyRoutes = defineRecipe({
  className: 'study-routes',
  base: {
    gridColumn: '1 / -1', minWidth: 0, marginBlock: '36px 28px', scrollMarginTop: '80px', overflowWrap: 'anywhere',
    // A returning reader's hero has a row gap of its own.
    '[data-returning="true"] > &': { marginBlockEnd: '14px' },
    '& + .v4-home-secondary': { gridColumn: '1 / -1' },
    '& :is(h2, h3)': { color: 'token(colors.fg.default)', font: `700 1.125rem/1.45 ${face}`, margin: 0 },
    '& .study-route-cards': {
      display: 'grid', alignItems: 'start', gridTemplateColumns: 'minmax(0, 1fr)', gap: '16px', marginTop: '18px',
    },
    '& .study-route-card': {
      position: 'relative', background: 'token(colors.bg.subtle)', padding: '7px 14px 4px',
      borderRadius: 'token(radii.shape.panel)', color: 'token(colors.fg.muted)', font: ui('label', 1.45, 500),
    },
    '& :is(.study-route-title, summary)': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0 8px', minHeight: touch,
    },
    '& a': { textDecoration: 'none' },
    '& .study-route-title a': {
      display: 'grid', alignItems: 'center', minHeight: touch, minWidth: 'min(112px, 100%)', textAlign: 'end',
      position: 'relative', zIndex: 1, color: 'token(colors.fg.link)',
    },
    '& p': { margin: '0 0 6px', font: ui('subhead', 1.45) },
    // English runs longer, so its line and note step down one size.
    '&:lang(en) p': { fontSize: 'token(fontSizes.ui.label)' },
    '&:lang(en) summary > span:first-child': { fontSize: 'token(fontSizes.ui.footnote)' },
    '& summary': {
      cursor: 'pointer', listStyle: 'none',
      '&::-webkit-details-marker': { display: 'none' },
      // The whole card toggles the chapter list, except its direct links.
      '&::before': { content: '""', position: 'absolute', inset: 0, borderRadius: 'token(radii.shape.panel)' },
    },
    '& :is(.study-route-expand, .study-route-fold)': { color: 'token(colors.fg.link)' },
    '& details:not([open]) .study-route-fold, & details[open] .study-route-expand': { display: 'none' },
    '& ol': { position: 'relative', listStyle: 'none', padding: 0, margin: '0 0 6px' },
    '& li': { borderTop: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)' },
    '& li a': {
      display: 'grid', gridTemplateColumns: '2rem minmax(0, 1fr)', alignItems: 'center', minHeight: touch,
      color: 'token(colors.fg.default)', font: `400 token(fontSizes.ui.subhead)/1.5 ${face}`,
    },
    '& li span': { color: 'token(colors.fg.muted)', font: ui('label', 1.4, 500) },
    '& a:hover, & summary:hover span:last-of-type, & summary:hover .study-route-expand': { textDecoration: 'underline' },
    '& :is(a, summary):focus-visible': ring,
    '@media (min-width: 900px)': {
      marginBlockStart: '52px',
      '[data-returning="true"] > &': { marginBlock: '36px 10px' },
      '& .study-route-cards': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
      // Reserve two lines for English promises. An open list affects its own card only.
      '.v4-en-home & p': { minBlockSize: '2lh' },
      '.v4-en-home & summary': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto' },
    },
  },
});

export const routeProgress = defineRecipe({
  className: 'study-route-progress',
  base: {
    '.reader-header-title > &': {
      whiteSpace: 'normal', textWrap: 'balance', overflowWrap: 'anywhere', color: 'token(colors.fg.link)', fontWeight: 500,
      '&[data-left="true"]': { color: 'token(colors.fg.muted)' },
    },
  },
});

export const routeStatus = defineRecipe({
  className: 'study-route-status',
  base: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 12px',
    minHeight: touch, marginTop: '26px', font: ui('footnote', 1.4, 500), color: 'token(colors.fg.muted)',
    '& button': {
      minHeight: touch, minWidth: '100px', background: 'none', border: 'none', color: 'token(colors.fg.link)',
      font: 'inherit', cursor: 'pointer',
      '&:hover': { textDecoration: 'underline' },
      '&:focus-visible': ring,
    },
    '& + .chapter-opener :is(.chapter-number, .chapter-part-label)': { display: 'none' },
    '& + .chapter-opener h1': { textAlign: 'start' },
  },
});
