import { defineRecipe } from '@pandacss/dev';
import { elevation, frameSides, hairline, phone, touch, uiFont, wide } from './foundations.ts';

// Shorthand, so a component also resets any inherited style or stretch.
const chinese = 'token(fontSizes.reading.chinese)/1.85 token(fonts.readingChinese)';
const english = 'token(fontSizes.reading.english)/1.6 token(fonts.readingEnglish)';

export const chapterEdition = defineRecipe({
  className: 'chapter-edition',
  base: {
    display: 'inline-block', flexShrink: 0, marginInlineStart: '.4em',
    color: 'token(colors.fg.muted)', font: uiFont('caption', 1.4, 500),
    '&[data-revision="revised"]': { color: 'token(colors.fg.link)' },
  },
});

export const editionReference = defineRecipe({
  className: 'chapter-edition-reference',
  base: {
    marginBlock: 'token(spacing.4)',
    '& summary': { cursor: 'pointer', color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
    // An old address opens the passage it named; otherwise these notes stay hidden.
    '& > .first-edition-fragment': { display: 'none', '&:target': { display: 'block' } },
    '& > :is(.first-edition-fragment, details)': { scrollMarginBlockStart: 'calc(var(--reader-header-height, 68px) + 12px)' },
  },
});

export const chineseDestinations = defineRecipe({
  className: 'english-chinese-destinations',
  base: {
    paddingInlineStart: 'token(spacing.4)',
    '& a': { display: 'inline-flex', alignItems: 'center', minBlockSize: touch },
  },
});

export const updateLog = defineRecipe({
  className: 'update-log',
  base: {
    width: 'min(token(sizes.size.readerMeasure), 100% - 44px)', margin: '20px auto 46px', font: chinese, overflowWrap: 'anywhere',
    '&:lang(en)': { font: english },
    '& .page-back': { display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, font: uiFont('subhead', 1.45, 500) },
    '& > .page-back + p, & h2': {
      color: 'token(colors.fg.muted)', font: uiFont('footnote', 1.5, 500), margin: 0, textTransform: 'uppercase',
    },
    '& h1': { font: 'bold 1.875rem/1.35 token(fonts.readingChinese)', margin: '12px 0 40px' },
    '&:lang(en) h1': { fontFamily: 'token(fonts.readingEnglish)' },
    '& h2, & .update-empty': {
      color: 'token(colors.fg.muted)', borderBottom: hairline, paddingBottom: '14px', textTransform: 'none',
    },
    '& section': { marginBottom: '50px' },
    '& h3': { font: 'inherit', fontWeight: 'bold', lineHeight: 1.4, margin: '22px 0 10px' },
    '& section p': { margin: 0 },
    '& a': { color: 'token(colors.fg.link)', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    '@media (min-width: 1200px)': { marginTop: '74px', fontSize: '1.1875rem', '& h1': { fontSize: '2.125rem' } },
    // The log has its own 22px reading gutter inside the full-width landing shell.
    'main.shell:has(&)': { margin: 0, padding: 0, maxWidth: 'none', width: '100%' },
  },
});

export const updateNotice = defineRecipe({
  className: 'update-notice',
  base: {
    position: 'relative', background: 'token(colors.bg.subtle)', padding: '16px 16px 6px', margin: '24px 0',
    borderRadius: 'token(radii.shape.card)', font: uiFont('subhead', 1.5),
    '& p': { margin: '0 56px 8px 0' },
    '& :is(a, button)': {
      minWidth: touch, minHeight: touch, display: 'inline-grid', placeItems: 'center', font: 'inherit',
      color: 'token(colors.fg.link)', textDecoration: 'none', '&:hover': { textDecoration: 'underline' },
    },
    '& button': { position: 'absolute', top: '5px', right: '8px', border: 0, cursor: 'pointer', background: 'none' },
  },
});

export const queueFigure = defineRecipe({
  className: 'queue-figure',
  base: {
    margin: '2.5rem 0', color: 'token(colors.fg.default)', textAlign: 'start',
    font: '1rem/1.65 token(fonts.readingChinese)',
    '&:lang(en)': { fontFamily: 'token(fonts.readingEnglish)' },
    '& figcaption': {
      font: 'bold clamp(1.35rem, 3vw, 1.875rem)/1.42 token(fonts.readingChinese)', color: 'inherit',
      textAlign: 'start', margin: '0 0 1.125rem',
    },
    '&:lang(en) figcaption': { fontFamily: 'token(fonts.readingEnglish)' },
    '& .queue-assumptions': { marginBottom: '2rem', color: 'token(colors.fg.muted)' },
    '& :is(.queue-values, .queue-label, legend, .queue-sample)': { font: uiFont('label', 1.65), color: 'token(colors.fg.muted)' },
    '& .queue-values': { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 12px', justifyContent: 'space-between' },
    '& .queue-values strong': { color: 'token(colors.fg.default)' },
    '& .queue-values > span:first-child': { color: 'token(colors.fg.link)' },
    '& :is(.queue-label, .queue-row, fieldset)': { marginBottom: '1.5rem' },
    '& .queue-track': { marginBlock: '12px', background: 'token(colors.bg.subtle)', height: '18px', borderRadius: '4px' },
    '& .queue-track > div': {
      height: '100%', borderRadius: 'inherit', background: 'token(colors.accent.default)',
      '@media (prefers-reduced-motion: no-preference)': { transition: 'width 200ms ease-out' },
      '@media (forced-colors: active)': { background: 'Highlight', forcedColorAdjust: 'none' },
    },
    '& .queue-return, & .queue-options span': {
      font: uiFont('subhead', 1.5, 500), minHeight: touch, background: 'transparent', color: 'token(colors.fg.link)',
      border: 0, cursor: 'pointer',
    },
    '& button': { marginTop: '1.25rem' },
    '& .queue-return': { borderRadius: 'token(radii.shape.control)' },
    '& .queue-try': {
      '@media (scripting: none)': { display: 'none' },
    },
    '& fieldset': { minWidth: 0, border: 0, padding: 0 },
    '& .queue-options': { display: 'flex', marginTop: '10px', padding: '4px', borderRadius: '14px', background: 'token(colors.bg.subtle)' },
    '& .queue-options label': { flex: 1, position: 'relative' },
    '& .queue-options input': { position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, opacity: 0, cursor: 'pointer' },
    '& .queue-options span': { display: 'grid', placeItems: 'center', borderRadius: 'token(radii.shape.control)', color: 'token(colors.fg.default)' },
    '& .queue-options input:focus-visible + span': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px',
    },
    '& .queue-options input:checked + span': {
      background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
      '@media (forced-colors: active)': { outline: 'token(borderWidths.stroke.focus) solid Highlight' },
    },
    '& :is(.queue-drain, .queue-sample)': { borderTop: hairline, paddingTop: '1.125rem', marginTop: '1.5rem' },
  },
});

export const glossaryWord = defineRecipe({
  className: 'glossary-word',
  base: {
    '&[role="button"]': {
      color: 'token(colors.fg.link)', textDecoration: 'underline dotted', textUnderlineOffset: '.12em',
      cursor: 'pointer', userSelect: 'text', scrollMarginBlock: '100px',
    },
  },
});

export const glossaryCard = defineRecipe({
  className: 'glossary-card',
  base: {
    '&[popover]': {
      position: 'fixed', inset: 'auto', width: 'min(360px, calc(100vw - 24px))', maxHeight: 'calc(100dvh - 24px)',
      overflow: 'auto', overscrollBehavior: 'contain', margin: 0, padding: '20px 20px 17px', border: 0,
      borderRadius: 'token(radii.shape.panel)', color: 'token(colors.fg.default)', background: 'token(colors.bg.surface)',
      boxShadow: elevation.glossaryCard,
    },
    '& .reader-sheet-body': { padding: '20px 22px calc(48px + env(safe-area-inset-bottom))' },
    '& p': {
      margin: '0 0 8px', minHeight: 'calc(3lh + 13px)', paddingBottom: '12px', borderBottom: hairline,
      font: `400 ${chinese}`, overflowWrap: 'anywhere',
    },
    '& p:lang(en)': { font: `400 ${english}` },
    '& .reader-sheet-body p': { minHeight: 'calc(3lh + 16px)', paddingBottom: '15px' },
    '& .glossary-destination': {
      display: 'block', alignContent: 'center', width: '100%', minHeight: touch, padding: 0, border: 'none',
      background: 'transparent', color: 'token(colors.fg.link)', font: uiFont('subhead', 1.45), textDecoration: 'none',
      textAlign: 'start', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', cursor: 'pointer',
      '&:hover': { textDecoration: 'underline' },
    },
    '& .glossary-close': {
      position: 'absolute', inset: '5px 8px auto auto', minHeight: touch, paddingInline: '12px', border: 'none',
      borderRadius: 'token(radii.shape.control)', background: 'token(colors.bg.surface)', color: 'token(colors.fg.link)',
      font: uiFont('subhead', 1.45),
      '&:not(:focus-visible)': { clipPath: 'inset(50%)' },
    },
  },
});

// The shared shell gutters belong around text, never around the full-width bars.
export const seriesPage = defineRecipe({
  className: 'series-page',
  base: {
    width: '100%', minHeight: '100svh',
    '&, & > main': { display: 'flex', flexDirection: 'column' },
    '& main > .reader-missing': { width: 'calc(100% - 28px)' },
    '@media (scripting: enabled)': { '& .reader-missing[data-auxiliary]': { display: 'none' } },
  },
});

export const seriesFooter = defineRecipe({
  className: 'series-footer',
  base: {
    marginTop: 'auto', padding: `12px ${frameSides} 0`, background: 'token(colors.bg.footer)', color: 'token(colors.fg.default)',
    font: uiFont('subhead', 1.45, 500), overflowWrap: 'anywhere',
    'body:has(&) > .site-footer': { display: 'none' },
    '& :is(summary, h2)': { margin: 0, font: '700 1rem/1.375 token(fonts.ui)' },
    '& nav > details': {
      borderBottom: hairline,
      '& > summary': {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '52px', cursor: 'pointer',
        '&::-webkit-details-marker': { display: 'none' }, '&::after': { content: '"+"', fontSize: '1.125rem', fontWeight: 500 },
      },
      '&[open] > summary::after': { content: '"−"' },
      '& > div': { paddingBottom: '16px' },
    },
    '& nav > * > div': { display: 'grid', justifyItems: 'start', alignContent: 'start' },
    '& .series-note': { display: 'flex', alignItems: 'center', minHeight: touch, color: 'token(colors.fg.muted)' },
    '& a': {
      display: 'inline-flex', alignItems: 'center', gap: '.3em', minHeight: touch, color: 'token(colors.fg.muted)', textDecoration: 'none', font: 'inherit',
      '&:hover': { textDecoration: 'underline' },
    },
    '& .series-book': {
      display: 'grid', justifyItems: 'start', alignContent: 'start', columnGap: '20px', paddingBottom: '10px',
      '& strong': { color: 'token(colors.fg.default)', font: 'inherit' }, '& > strong': { display: 'flex', alignItems: 'center', minHeight: touch },
    },
    '& .series-book-links': { display: 'flex', flexWrap: 'wrap', columnGap: '20px' },
    '& .series-download': { display: 'block', paddingTop: '10px' },
    '& .series-download small': { display: 'block', marginTop: '2px', font: '400 token(fontSizes.ui.label)/1.43 token(fonts.ui)', wordBreak: 'keep-all' },
    '& .series-credits': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: '16px', minHeight: '58px', paddingBlock: '6px 8px',
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.43 token(fonts.ui)',
    },
    // In the group about the project where the groups stand open, and a line of its own where they are folded.
    '& nav > .series-updates': {
      display: 'flex', justifyContent: 'space-between', minHeight: '52px', borderBottom: hairline, color: 'token(colors.fg.default)', font: '700 1rem/1.375 token(fonts.ui)',
      '&::after': { content: '"›"', fontSize: '1.125rem' }, [wide]: { display: 'none' },
    },
    '& div > .series-updates': { [phone]: { display: 'none' } },
    '& .appearance-control': { maxWidth: '100%', '@media (scripting: none)': { display: 'none' } },
    '@media (min-width: 768px)': {
      paddingTop: '24px',
      '& nav': {
        display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px 24px', paddingBottom: '20px', borderBottom: hairline,
        '&[data-groups="3"]': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
        '& > [data-group=books]': { gridColumn: '1 / -1' },
      },
      '& nav > section > h2': { display: 'flex', alignItems: 'center', minHeight: touch },
      // Without a script the groups stay open, so their signs would promise something that does not happen.
      '& nav > details': {
        borderBottom: 0, '& > div': { paddingBottom: 0 }, '& > summary': { minHeight: touch, cursor: 'default', pointerEvents: 'none', '&::after': { display: 'none' } },
        '&::details-content': { contentVisibility: 'visible' },
      },
      // The first book has two PDFs and the longest row of links. The other two share the column beside it.
      '& [data-group=books] > div': { gridTemplateColumns: '456fr 224fr', columnGap: '24px' },
      '& .series-book:first-child': {
        gridRow: 'span 2', gridTemplateColumns: 'minmax(0, 260fr) minmax(0, 176fr)', '& > :not(.series-download)': { gridColumn: '1 / -1' },
      },
    },
    // Four columns in one row, and the second and third books side by side below the first.
    '@media (min-width: 1200px)': {
      paddingTop: '32px',
      '& nav': {
        gridTemplateColumns: '560fr 150fr 120fr 160fr', columnGap: '70px', paddingBottom: '26px',
        '&[data-groups="3"]': { gridTemplateColumns: '560fr 270fr 230fr' }, '& > [data-group=books]': { gridColumn: 'auto' },
      },
      '& [data-group=books] > div': { gridTemplateColumns: 'minmax(0, 330fr) minmax(0, 210fr)', columnGap: '20px' },
      '& .series-book:first-child': { gridRow: 'auto', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid' },
      // English names are longer.
      '&:lang(en)': {
        '& nav': { gridTemplateColumns: '580fr 156fr 126fr 191fr', columnGap: '48px', '&[data-groups="3"]': { gridTemplateColumns: '580fr 280fr 240fr' } },
        '& [data-group=books] > div': { gridTemplateColumns: 'minmax(0, 300fr) minmax(0, 260fr)' },
      },
    },
  },
});

// The footer shows the shared appearance trigger as one more text link.
export const footerTrigger = defineRecipe({
  className: 'footer-trigger',
  base: {
    display: 'flex', flexShrink: 0, gap: 'token(spacing.control.gap)', alignItems: 'center', justifyContent: 'flex-start', maxWidth: '100%', minHeight: touch, padding: 0,
    border: 'none', background: 'transparent', color: 'token(colors.fg.muted)', font: 'inherit', textAlign: 'start',
    borderRadius: 'token(radii.shape.control)', overflowWrap: 'anywhere', cursor: 'pointer',
    '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: 'token(spacing.focus.inset)' },
  },
});
