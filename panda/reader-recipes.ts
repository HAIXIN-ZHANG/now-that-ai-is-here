import { defineRecipe } from '@pandacss/dev';

// Shorthand, so a component also resets any inherited style or stretch.
const ui = (size: 'caption' | 'footnote' | 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;
const chinese = 'token(fontSizes.reading.chinese)/1.85 token(fonts.readingChinese)';
const english = 'token(fontSizes.reading.english)/1.6 token(fonts.readingEnglish)';
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
const touch = 'token(sizes.size.actionMin)';

export const chapterEdition = defineRecipe({
  className: 'chapter-edition',
  base: {
    display: 'inline-block', flexShrink: 0, marginInlineStart: '.4em',
    color: 'token(colors.fg.muted)', font: ui('caption', 1.4, 500),
    '&[data-revision="revised"]': { color: 'token(colors.fg.link)' },
  },
});

export const editionReference = defineRecipe({
  className: 'chapter-edition-reference',
  base: {
    marginBlock: 'token(spacing.4)',
    '& summary': { cursor: 'pointer', color: 'token(colors.fg.muted)', font: ui('label', 1.5) },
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
    width: 'min(token(sizes.size.readerMeasure), 100% - 44px)', margin: '46px auto', font: chinese, overflowWrap: 'anywhere',
    '&:lang(en)': { font: english },
    '& > p:first-child, & h2': {
      color: 'token(colors.fg.link)', font: ui('footnote', 1.5, 500), margin: 0, textTransform: 'uppercase',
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
    borderRadius: 'token(radii.shape.card)', font: ui('subhead', 1.5),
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
    '& :is(.queue-values, .queue-label, legend, .queue-sample)': { font: ui('label', 1.65), color: 'token(colors.fg.muted)' },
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
    '& button, & .queue-options span': {
      font: ui('subhead', 1.5, 500), minHeight: touch, background: 'transparent', color: 'token(colors.fg.link)',
      border: 0, cursor: 'pointer',
    },
    '& button': { marginTop: '1.25rem', borderRadius: 'token(radii.shape.control)' },
    '& .queue-try': {
      padding: '8px 24px', minWidth: '112px', background: 'token(colors.accent.default)', color: 'var(--colors-on-accent, white)',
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
      background: 'token(colors.accent.default)', color: 'var(--colors-on-accent, white)',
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
      boxShadow: '0 24px 60px rgb(0 0 0 / .22)',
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
      background: 'transparent', color: 'token(colors.fg.link)', font: ui('subhead', 1.45), textDecoration: 'none',
      textAlign: 'start', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', cursor: 'pointer',
      '&:hover': { textDecoration: 'underline' },
    },
    '& .glossary-close': {
      position: 'absolute', inset: '5px 8px auto auto', minHeight: touch, paddingInline: '12px', border: 'none',
      borderRadius: 'token(radii.shape.control)', background: 'token(colors.bg.surface)', color: 'token(colors.fg.link)',
      font: ui('subhead', 1.45),
      '&:not(:focus-visible)': { clipPath: 'inset(50%)' },
    },
  },
});

export const entryPage = defineRecipe({
  className: 'entry09',
  base: {
    // Accepted shelf and book entrances. Keep tap targets and allow titles to grow.
    'main:has(> &)': { width: '100%', maxWidth: 'none', padding: 0, margin: 0 },
    '--v4-cover-blue': '#0d65f4', '--face': 'token(fonts.readingChinese)',
    '--hair': '1px solid token(colors.border.default)', color: 'token(colors.fg.default)', lineBreak: 'strict',
    overflowWrap: 'anywhere',
    '&:lang(en)': { '--face': 'token(fonts.readingEnglish)' },
    '& :is(h1, h2, blockquote, ul, p)': { margin: 0, padding: 0 },
    '& :is(h1, h2)': { font: '700 1.875rem/1.3 var(--face)', textWrap: 'balance' },
    '& h1:lang(en)': { fontWeight: 600, fontSize: '1.75rem' },
    '& small': {
      display: 'block', font: '500 token(fontSizes.ui.caption)/1.45 token(fonts.ui)', color: 'token(colors.fg.muted)',
    },
    '& :is(.entry-hero, .entry-strip, .entry-more)': {
      width: 'min(100% - 44px, 1008px)', marginInline: 'auto',
    },
    '& img[data-book]': {
      display: 'block', height: 'auto', borderRadius: '3px 8px 8px 3px', boxShadow: '0 6px 12px rgb(16 39 85 / .18)',
    },
    '& .entry-hero': {
      display: 'grid', alignItems: 'center', paddingTop: '22px', rowGap: '20px',
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
    '& .entry-cover': { width: 'min(220px, 100%)', justifySelf: 'center' },
    '& .entry-cover img': { width: '100%' },
    '& .entry-hero[data-resume=false] .entry-cover img[data-book]': { boxShadow: '0 16px 28px rgb(16 53 123 / .25)' },
    '& .entry-intro h1': { marginTop: '7px' },
    '& .entry-next': { marginTop: '-8px' },
    '& .entry-next blockquote': {
      borderInlineStart: 'token(borderWidths.stroke.focus) solid token(colors.accent.default)',
      paddingInlineStart: '14px', font: '400 1rem/1.75 var(--face)',
    },
    '& .entry-hero[data-resume=true]': { gridTemplateColumns: '86px minmax(0,1fr)', gap: '12px', paddingTop: '12px' },
    '& .entry-hero[data-resume=true] h1': { fontSize: '1.375rem' },
    '& .entry-hero[data-resume=true] .entry-next': { gridColumn: '1 / -1', margin: 0 },
    '& .entry-last': { padding: '13px 16px', border: 'var(--hair)', borderRadius: '14px' },
    '& .entry-last strong': { display: 'block', marginTop: '4px', font: '600 1.25rem/1.3 var(--face)' },
    '& .entry-buttons, & .entry-actions, & .entry-more': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px',
    },
    '& .entry-buttons': { margin: '22px 0 12px', justifyContent: 'center' },
    '& .entry-last + .entry-buttons': { marginTop: '14px' },
    '& :is(.entry-actions, .entry-buttons, .entry-more) a': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minHeight: 'token(sizes.size.actionMin)', maxWidth: '100%', color: 'token(colors.fg.link)',
      textDecoration: 'none', font: '500 token(fontSizes.ui.label)/1.35 token(fonts.ui)',
    },
    '& .entry-buttons a': {
      minWidth: 'min(105px, 100%)', paddingInline: '14px', border: 'var(--hair)',
      borderRadius: 'token(radii.shape.card)',
    },
    '& .entry-buttons .entry-primary': {
      color: 'var(--colors-on-accent, #fff)', background: 'token(colors.accent.default)', border: 'none',
      width: '100%', fontSize: '1rem', fontWeight: 600, borderRadius: '14px', minHeight: '50px',
    },
    '& .entry-strip ul': { display: 'grid', listStyle: 'none', gap: '6px' },
    '& .entry-strip li': { display: 'flex', alignItems: 'flex-start', gap: '12px', minHeight: '78px' },
    '& h2 a': { color: 'inherit', textDecoration: 'none' },
    '& .entry-actions': { marginTop: '9px', gap: '8px' },
    '& .entry-strip': { marginTop: '18px' },
    '& .entry-strip li h2': { fontSize: 'token(fontSizes.ui.subhead)' },
    '& .entry-strip .entry-actions': { marginTop: 0, columnGap: '16px' },
    '& .entry-strip li img': { width: '52px', flex: 'none' },
    '& .entry-more': { marginBlock: '32px 52px', gap: '18px', borderTop: 'var(--hair)' },
    '& :is(h2, .entry-more, .entry-buttons, .entry-actions) a:hover': { textDecoration: 'underline' },
    '@media (max-width:899px)': {
      '& .entry-hero[data-resume=false] .entry-intro h1:lang(zh) span:not(:only-child)': { display: 'block' },
      '& .entry-hero[data-resume=false] + .entry-strip:not(:target)': { display: 'none' },
    },
    '@media (min-width:900px)': {
      '& :is(.entry-hero, .entry-strip, .entry-more)': { width: 'min(1008px, 88vw)' },
      '& small': { fontSize: 'token(fontSizes.ui.footnote)', letterSpacing: '.04em' },
      '& .entry-strip ul': { gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: '28px' },
      '& h1': { fontSize: '2.875rem' },
      '& h1:lang(en)': { fontSize: '2.75rem' },
      '& .entry-hero': { gridTemplateColumns: '300px minmax(0,1fr)', gap: '0 8%', marginTop: '68px', padding: 0 },
      '& .entry-cover': { width: '100%', gridRow: '1 / 3' },
      '& .entry-intro': { alignSelf: 'end' },
      '& .entry-next': { marginTop: '18px', alignSelf: 'start' },
      '& .entry-next blockquote': { textWrap: 'balance', fontSize: '1.1875rem' },
      '& .entry-hero[data-resume=true]': { gridTemplateColumns: '132px minmax(0,1fr)', gap: '0 28px', padding: 0 },
      '& .entry-hero[data-resume=true] .entry-cover': { alignSelf: 'start' },
      '& .entry-hero[data-resume=true] h1': { fontSize: '2.25rem' },
      '& .entry-hero[data-resume=true] .entry-next': { gridColumn: 2, marginTop: '22px' },
      '& .entry-last': { maxWidth: '480px' },
      '& .entry-buttons, & .entry-last + .entry-buttons': { justifyContent: 'start', gap: '12px', marginTop: '22px' },
      '& .entry-buttons .entry-primary': { width: 'auto', paddingInline: '26px' },
      '& .entry-strip': { marginTop: '68px', borderTop: 'var(--hair)', paddingTop: '22px' },
      '& .entry-strip li img': { width: '56px' },
    },
    '& .entry-shelf': { width: 'min(100% - 44px, 1112px)', marginInline: 'auto' },
    '& .entry-shelf h1:lang(zh), & .entry-shelf h1:lang(en)': {
      paddingBlock: '24px', font: '400 1rem/1.75 var(--face)', textWrap: 'pretty',
    },
    '& .entry-shelf h1:lang(en)': { fontStyle: 'italic', fontSize: '1.125rem' },
    '& .entry-list ul': { listStyle: 'none', display: 'grid' },
    '& .entry-list li': {
      display: 'grid', alignItems: 'start', gridTemplateColumns: 'min(100px, 30%) minmax(0, 1fr)', gap: '10px 20px',
      paddingBlock: '24px 18px', borderTop: 'var(--hair)',
    },
    '& .entry-list:has(.shelf-resume) li:first-child': { borderTop: 'none' },
    '& .entry-list img': { width: '100%' },
    '& .entry-list h2': { marginBlock: '7px 6px', font: '700 1.0625rem/1.42 var(--face)', textWrap: 'pretty' },
    '& .entry-list blockquote': { font: '400 token(fontSizes.ui.subhead)/1.72 var(--face)', marginBottom: '10px' },
    '& .entry-list blockquote:lang(en)': { fontSize: '1.0625rem', lineHeight: '1.4' },
    '& .entry-list .shelf-actions': { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 14px' },
    '& .entry-list .shelf-actions > :is(small,a)': { flexBasis: '100%' },
    // Give the opening, resume and contents controls a single line-wrapping context.
    '& .entry-list .entry-actions': { display: 'contents' },
    '& .entry-list .entry-actions a:first-child': {
      background: 'token(colors.accent.default)', color: 'var(--colors-on-accent, #fff)', fontWeight: 600,
      borderRadius: '6px', minWidth: 'min(104px, 100%)', paddingInline: '12px',
    },
    '& .entry-list button': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minHeight: 'token(sizes.size.actionMin)', minWidth: 'min(72px,100%)', border: 'none', background: 'transparent',
      padding: 0, gap: '7px', color: 'token(colors.fg.link)',
      font: '600 token(fontSizes.ui.label)/1.4 token(fonts.ui)', cursor: 'pointer',
    },
    '& .entry-list button:hover': { textDecoration: 'underline' },
    '@media (scripting: none)': {
      '& .entry-list button': { display: 'none' },
    },
    '& .shelf-outline': { gridColumn: '1 / -1' },
    '& .shelf-outline > div:first-child': { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    '& .shelf-outline > div:last-child': {
      maxHeight: 'max(176px,11rem)', overflow: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'thin',
    },
    '& .shelf-outline a': {
      display: 'grid', gridTemplateColumns: '1.75rem 1fr auto', alignItems: 'center', gap: '10px',
      minHeight: 'token(sizes.size.actionMin)', color: 'inherit',
      font: '400 token(fontSizes.ui.subhead)/1.6 var(--face)', borderTop: 'var(--hair)', textDecoration: 'none',
    },
    '& .shelf-outline a:has(.shelf-draft)': { gridTemplateColumns: '1.75rem 1fr auto auto' },
    '& .shelf-outline a:focus-visible': { outlineOffset: '-2px' },
    '& .shelf-outline a span, & .shelf-outline a:hover': { color: 'token(colors.fg.link)' },
    '& .shelf-latest': {
      display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', paddingBlock: '12px',
      borderTop: 'var(--hair)', font: '500 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
    },
    '& .shelf-latest h2': { font: 'inherit' },
    '& .shelf-latest a': {
      display: 'flex', alignItems: 'center', minHeight: 'token(sizes.size.actionMin)', textDecoration: 'none',
    },
    '& .shelf-latest a:hover': { textDecoration: 'underline' },
    '& .shelf-latest :is(small, a:last-child)': { gridColumn: '1 / -1' },
    '& .shelf-latest a:last-child': { color: 'inherit', font: '600 1.0625rem/1.45 var(--face)' },
    '@media (max-width: 479px)': {
      '& .entry-list .shelf-actions:has(.entry-actions a + a)': {
        display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      },
      '& .entry-list .shelf-actions > :is(small,a), & .entry-list .entry-actions a:has(+ a)': { gridColumn: '1 / -1' },
    },
    '@media (max-width: 374px)': {
      '& .entry-list li': { gridTemplateColumns: 'clamp(68px, 100% - 208px, 30%) minmax(0, 1fr)', columnGap: '12px' },
      '& .entry-list .shelf-actions': { columnGap: '6px' },
      '& .entry-list .entry-actions a:first-child': { paddingInline: '6px' },
    },
    '@media (min-width: 600px) and (max-width: 1023px)': {
      '& .entry-shelf': { width: 'calc(100% - 64px)' },
      '& .entry-list li': { gridTemplateColumns: '130px minmax(0, 1fr)' },
      '& .entry-list h2': { fontSize: '1.375rem' },
    },
    '@media (min-width: 1024px)': {
      '& .entry-shelf h1:lang(zh), & .entry-shelf h1:lang(en)': {
        fontSize: '1.375rem', textAlign: 'center', paddingBlock: '22px',
      },
      '& .entry-list ul': {
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '40px', borderTop: 'var(--hair)', rowGap: 0,
      },
      '& .entry-list:has(.shelf-resume) ul': { borderTop: 0 },
      '& .entry-list li': {
        gridTemplateColumns: 'minmax(0,1fr)', gridRow: 'span 6', gridTemplateRows: 'subgrid', justifyItems: 'center',
        textAlign: 'center', paddingBlock: '30px 24px', gap: 0, border: 0,
      },
      '& .entry-list li > div:first-of-type': { display: 'contents' },
      '& .entry-list img': { width: '176px', marginBottom: '26px' },
      '& .entry-list h2': { fontSize: '1.375rem', textWrap: 'balance' },
      '& .entry-list blockquote': {
        minHeight: '2lh', fontSize: '1rem', lineHeight: '1.65', marginBottom: '14px', maxInlineSize: '14em',
        textWrap: 'balance',
      },
      '& .entry-list blockquote:lang(en)': { fontSize: '1.125rem', maxInlineSize: '18em' },
      '& .entry-list .shelf-actions': {
        justifySelf: 'stretch', alignSelf: 'end', justifyContent: 'center', gap: '8px 28px',
      },
      '& .entry-list .shelf-actions:has(.entry-actions a + a)': { columnGap: '16px' },
      // Wider English labels can use the gap, then wrap Start again at the space.
      '& .entry-list .shelf-actions:lang(en):has(.entry-actions a + a)': { columnGap: 'clamp(8px, 100% - 320px, 16px)' },
      '& .entry-list .entry-actions a + a:lang(en)': {
        flex: '1 1 44px', minWidth: 'min-content', maxWidth: 'max-content', overflowWrap: 'break-word',
      },
      '& .shelf-outline': { width: '100%', textAlign: 'start', marginTop: '10px' },
      '& .shelf-outline > div:last-child': { maxHeight: '22rem' },
    },
  },
});


// The shared shell gutters belong around text, never around the full-width bars.
export const seriesPage = defineRecipe({
  className: 'series-page',
  base: {
    width: '100%', minHeight: '100svh',
    '&, & > main': { display: 'flex', flexDirection: 'column' },
    '&.v4-zh-directory > main > .chapter-column': { width: 'min(100% - 44px, token(sizes.size.readerMeasure))', margin: '40px auto' },
    '& main > .reader-missing': { width: 'min(100% - 44px, 390px)' },
    '@media (scripting: enabled)': { '& .reader-missing[data-auxiliary]': { display: 'none' } },
  },
});

export const seriesFooter = defineRecipe({
  className: 'series-footer',
  base: {
    marginTop: 'auto', background: 'token(colors.bg.subtle)', padding: '16px max(22px, (100% - 1112px) / 2) 0',
    font: ui('label', 1.45, 500), color: 'token(colors.fg.default)', overflowWrap: 'anywhere',
    'body:has(&) > .site-footer': { display: 'none' },
    '& nav > details': { borderBottom: hairline },
    '& nav > details > summary': {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: touch, cursor: 'pointer', fontWeight: 600,
      '&::-webkit-details-marker': { display: 'none' },
      '&::after': { content: '"+"', fontWeight: 700, fontSize: '1.125rem' },
    },
    '& nav > details[open] > summary::after': { content: '"−"' },
    '& nav > :is(details, section) > div': { display: 'grid', justifyItems: 'start', paddingBottom: '10px' },
    '& a': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, cursor: 'pointer',
      color: 'token(colors.fg.muted)', textDecoration: 'none', font: 'inherit',
    },
    '& :is(a, summary):hover': { textDecoration: 'underline' },
    '& .series-credits': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', minHeight: '58px', justifyContent: 'space-between',
      color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.footnote)',
    },
    '& .appearance-control': { maxWidth: '100%', '@media (scripting: none)': { display: 'none' } },
    '@media (min-width: 768px)': {
      '& nav': { display: 'grid', gridTemplateColumns: '1.35fr 1.25fr 1fr .85fr', borderBottom: hairline },
      '& nav > section > h2': { display: 'flex', alignItems: 'center', minHeight: touch, margin: 0, font: ui('label', 1.4, 600) },
      '& nav > details::details-content': { contentVisibility: 'visible' },
    },
    '@media (min-width: 1024px)': { '& nav': { gap: '36px' } },
    '@media (min-width: 600px) and (max-width: 1023px)': { paddingInline: '32px', '& nav': { gap: '36px 20px' } },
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
