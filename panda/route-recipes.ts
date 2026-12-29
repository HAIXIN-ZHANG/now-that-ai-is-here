import { defineRecipe } from '@pandacss/dev';
import { colourChange, focusRing, layer, pointer, radius, ringInside, textLink, touch, uiFont } from './foundations.ts';

// The three reading routes: their cards on Volume I's page and the status line inside a chapter.
const face = 'var(--serif)';

export const studyRoutes = defineRecipe({
  className: 'study-routes',
  base: {
    minWidth: 0, scrollMarginTop: '80px', overflowWrap: 'anywhere',
    '& h3': { font: '700 1.125rem/1.45 token(fonts.heading)', color: 'token(colors.fg.default)' },
    '& .study-route-cards': {
      display: 'grid', alignItems: 'start', gridTemplateColumns: 'minmax(0, 1fr)', gap: '16px', marginTop: '18px',
    },
    '& .study-route-card': {
      position: 'relative', background: 'token(colors.bg.inset)', padding: '12px 20px 8px',
      borderRadius: radius.large, color: 'token(colors.fg.muted)', font: uiFont('label', 1.45, 500),
    },
    '& :is(.study-route-title, summary)': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0 8px', minHeight: touch,
    },
    '& a': { textDecoration: 'none' },
    '& .study-route-title a': {
      display: 'grid', alignItems: 'center', minWidth: 'min(112px, 100%)', textAlign: 'end',
      position: 'relative', zIndex: layer.raised, color: 'token(colors.fg.link)', ...textLink,
    },
    '& p': { margin: '0 0 6px', font: uiFont('subhead', 1.45) },
    // English runs longer, so its line and note step down one size.
    '&:lang(en) p': { fontSize: 'token(fontSizes.ui.label)' },
    '&:lang(en) summary > span:first-child': { fontSize: 'token(fontSizes.ui.footnote)' },
    '& summary': {
      cursor: 'pointer', listStyle: 'none',
      '&::-webkit-details-marker': { display: 'none' },
      // The whole card toggles the chapter list, except its direct links.
      '&::before': { content: '""', position: 'absolute', inset: 0, borderRadius: radius.large, transition: colourChange },
      '&:focus-visible': { outline: 'none', '&::before': focusRing },
      [pointer]: { '&:hover:not(:active)::before': { background: 'token(colors.state.hover)' } }, '&:active::before': { background: 'token(colors.state.pressed)' },
    },
    '& :is(.study-route-expand, .study-route-fold)': { color: 'token(colors.fg.link)' },
    '& details:not([open]) .study-route-fold, & details[open] .study-route-expand': { display: 'none' },
    '& ol': { position: 'relative', listStyle: 'none', padding: 0, margin: '0 0 6px' },
    '& li': { borderTop: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)' },
    '& li a': {
      display: 'grid', gridTemplateColumns: '2rem minmax(0, 1fr)', alignItems: 'center', minHeight: touch,
      color: 'token(colors.fg.default)', font: `400 token(fontSizes.ui.subhead)/1.5 ${face}`,
      // The tint reaches the edges of the card.
      marginInline: '-20px', paddingInline: '20px', transition: colourChange, ...ringInside,
      [pointer]: { '&:hover': { background: 'token(colors.state.hover)' } }, '&:active': { background: 'token(colors.state.pressed)' },
    },
    '& li span': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.4, 500) },
    '@media (min-width: 900px)': {
      '& .study-route-cards': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
      // Reserve two lines for English promises. An open list affects its own card only.
      '&:lang(en) p': { minBlockSize: '2lh' },
      '&:lang(en) summary': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto' },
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
    minHeight: touch, marginTop: '26px', font: uiFont('footnote', 1.4, 500), color: 'token(colors.fg.muted)',
    '& button': {
      minWidth: '100px', background: 'none', border: 'none', color: 'token(colors.fg.link)',
      font: 'inherit', cursor: 'pointer', ...textLink,
    },
    '& + .chapter-opener :is(.chapter-number, .chapter-part-label)': { display: 'none' },
    '& + .chapter-opener h1': { textAlign: 'start' },
  },
});
