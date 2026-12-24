import { defineRecipe } from '@pandacss/dev';

// Pages a reader passes through before a chapter: home, bookshelf, part openers and the book map.
const touch = 'token(sizes.size.actionMin)';
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
// Settle is the calm curve. Spring runs a little past its target, for small things under the pointer.
const settle = 'cubic-bezier(.2,.8,.2,1)';
const spring = 'cubic-bezier(.34,1.56,.64,1)';
const sheen = 'linear-gradient(rgb(255 255 255 / .08), transparent 75%)';
// The main reading action: a capsule with a faint sheen on top, a soft coloured shadow below and a glow that follows the pointer.
const capsule = {
  position: 'relative', isolation: 'isolate', border: 'none', borderRadius: '24px', textDecoration: 'none',
  color: 'token(colors.onAccent)', backgroundColor: 'token(colors.accent.default)', backgroundImage: sheen,
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .18), 0 6px 14px -8px color-mix(in srgb, token(colors.accent.default) 45%, transparent)',
  '&::before': {
    content: '""', position: 'absolute', inset: 0, zIndex: -1, borderRadius: 'inherit', opacity: 0,
    background: 'radial-gradient(72px circle at var(--light-x, 50%) var(--light-y, 0px), rgb(255 255 255 / .16), transparent)',
  },
  '&:visited': { color: 'token(colors.onAccent)' },
  '@media (hover: hover)': {
    '&:hover': {
      // A deeper base keeps the label readable under the glow.
      color: 'token(colors.onAccent)', textDecoration: 'none', backgroundColor: 'token(colors.accent.hover)',
      boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .18), 0 12px 20px -10px color-mix(in srgb, token(colors.accent.default) 60%, transparent)',
      '&::before': { opacity: 1 },
    },
  },
  '@media (prefers-reduced-motion: no-preference)': {
    transition: `transform 380ms ${spring}, box-shadow 300ms, background-color 300ms`,
    '&::before': { transition: 'opacity 240ms' },
    '@media (hover: hover)': { '&:hover': { transform: 'translateY(-2px)' } },
    '&:active': { transform: 'scale(.96)', transitionDuration: '100ms' },
  },
  '@media (forced-colors: active)': { border: '1px solid LinkText' },
} as const;
const coverShadow = '0 10px 24px rgb(20 31 61 / .14), 0 2px 5px rgb(20 31 61 / .08)';

export const entryPage = defineRecipe({
  className: 'entry09',
  base: {
    // Accepted shelf and book entrances. Keep tap targets and allow titles to grow.
    'main:has(> &)': { width: '100%', maxWidth: 'none', padding: 0, margin: 0 },
    '--face': 'token(fonts.readingChinese)',
    '--hair': '1px solid token(colors.border.default)', color: 'token(colors.fg.default)', lineBreak: 'strict',
    overflowWrap: 'anywhere',
    '&:lang(en)': { '--face': 'token(fonts.readingEnglish)' },
    '& :is(h1, blockquote, p), & .entry-list :is(h2, ul)': { margin: 0, padding: 0 },
    '& h1': { font: '700 1.75rem/1.36 var(--face)', textWrap: 'balance' },
    '& h1:lang(en)': { fontWeight: 600 },
    '& small': {
      display: 'block', font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)', color: 'token(colors.fg.muted)',
    },
    '& :is(.entry-hero, .v4-home-shelf, .entry-more)': {
      width: 'min(100% - 44px, 1008px)', marginInline: 'auto',
    },
    '& img[data-book]': {
      display: 'block', height: 'auto', borderRadius: '3px 5px 5px 3px', boxShadow: coverShadow,
    },
    '& .entry-hero': {
      display: 'grid', alignItems: 'center', paddingTop: '18px', rowGap: '24px',
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
    '& .entry-cover': { width: 'min(220px, 100%)', justifySelf: 'center' },
    '& .entry-cover img': { width: '100%' },
    '& .entry-intro small': { fontWeight: 500 },
    '& .entry-intro h1': { marginTop: '8px' },
    '& .entry-next': { marginTop: '-10px' },
    '& .entry-next blockquote': {
      borderInlineStart: 'token(borderWidths.stroke.focus) solid token(colors.accent.default)',
      paddingInlineStart: '14px', font: '400 1.0625rem/1.65 var(--face)',
    },
    '& .entry-hero[data-resume=true]': { gridTemplateColumns: 'min(96px, 30%) minmax(0,1fr)', gap: '14px 16px' },
    '& .entry-hero[data-resume=true] h1': { fontSize: '1.375rem' },
    '& .entry-hero[data-resume=true] .entry-next': { gridColumn: '1 / -1', margin: 0 },
    '& .entry-buttons, & .shelf-actions .entry-actions, & .entry-more': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px',
    },
    '& .entry-buttons': { margin: '22px 0 12px', justifyContent: 'center' },
    '& .entry-hero[data-resume=true] .entry-buttons': { marginTop: '4px' },
    '& .entry-buttons .resume-card': { marginBottom: '6px' },
    '& :is(.shelf-actions, .entry-buttons, .entry-more) a:where(:not(.resume-card))': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minHeight: touch, maxWidth: '100%', color: 'token(colors.fg.link)',
      textDecoration: 'none', font: '500 token(fontSizes.ui.subhead)/1.4 token(fonts.ui)',
    },
    '& .entry-buttons a:where(:not(.resume-card))': {
      minHeight: '48px', paddingInline: '22px', border: 'var(--hair)', borderRadius: '24px',
    },
    '& .entry-buttons .entry-primary': { ...capsule, width: '100%', fontSize: '1rem', fontWeight: 600 },
    '& .entry-list h2 a': { color: 'inherit', textDecoration: 'none' },
    '& .entry-more': { marginBlock: '0 48px', gap: '0 18px', borderTop: 'var(--hair)', paddingTop: '12px' },
    '& :is(.entry-list h2, .entry-more, .entry-buttons, .shelf-actions) a:where(:not(.resume-card)):hover': { textDecoration: 'underline' },
    '@media (max-width:899px)': {
      '& .entry-hero[data-resume=false] .entry-intro h1:lang(zh) span:not(:only-child)': { display: 'block' },
    },
    '@media (min-width:900px)': {
      '& :is(.entry-hero, .v4-home-shelf, .entry-more)': { width: 'min(1008px, 88vw)' },
      '& h1': { fontSize: '2.875rem' },
      '& h1:lang(en)': { fontSize: '2.75rem' },
      '& .entry-hero': { gridTemplateColumns: '300px minmax(0,1fr)', gap: '0 8%', marginTop: '56px', padding: 0 },
      '& .entry-cover': { width: '100%', gridRow: '1 / 3' },
      '& .entry-intro': { alignSelf: 'end' },
      '& .entry-intro h1': { marginTop: '14px' },
      '& .entry-next': { marginTop: '14px', alignSelf: 'start' },
      '& .entry-next blockquote': { textWrap: 'balance', fontSize: '1.1875rem' },
      '& .entry-hero[data-resume=true]': { gridTemplateColumns: '176px minmax(0,1fr)', gap: '0 28px', padding: 0 },
      '& .entry-hero[data-resume=true] h1': { fontSize: '2.25rem' },
      '& .entry-hero[data-resume=true] .entry-next': { gridColumn: 2, marginTop: '12px' },
      '& .entry-buttons': { justifyContent: 'start', gap: '12px', marginTop: '20px' },
      '& .entry-hero[data-resume=true] .entry-buttons': { marginTop: '16px' },
      // The card takes the row to itself, so the quiet actions always start below it.
      '& .entry-buttons .resume-card': { flex: 'none', width: 'min(480px, 100%)', marginInlineEnd: 'max(0px, 100% - 480px)', marginBottom: '4px' },
      '& .entry-buttons .entry-primary': { width: 'auto', paddingInline: '30px' },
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
    '& .entry-list .resume-card': { maxWidth: '600px', margin: '4px auto 6px' },
    '& .entry-list:has(.resume-card) li:first-child': { borderTop: 'none' },
    '& .entry-list li img': { width: '100%' },
    '& .entry-list h2': { marginBlock: '7px 6px', font: '700 1.0625rem/1.42 var(--face)', textWrap: 'pretty' },
    '& .entry-list blockquote': { font: '400 token(fontSizes.ui.subhead)/1.72 var(--face)', marginBottom: '10px' },
    '& .entry-list blockquote:lang(en)': { fontSize: '1.0625rem', lineHeight: '1.4' },
    '& .entry-list .shelf-actions': { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 14px' },
    '& .entry-list .shelf-actions > :is(small,a)': { flexBasis: '100%' },
    // Give the opening, resume and contents controls a single line-wrapping context.
    '& .entry-list .entry-actions': { display: 'contents' },
    '& .entry-list .entry-actions a:first-child': {
      ...capsule, fontWeight: 600, minWidth: 'min(104px, 100%)', paddingInline: '12px',
    },
    // The book leans towards the reader who is about to open it.
    '@media (prefers-reduced-motion: no-preference) and (hover: hover)': {
      '& :is(.entry-list li > img, .entry-cover img)': { transition: `transform 480ms ${spring}` },
      '& :is(.entry-list li:has(.entry-actions a:first-child:hover) > img, .entry-hero:has(:is(.entry-primary, .resume-card):hover) .entry-cover img)': {
        transform: 'translateY(-5px) rotate(-1.5deg)',
      },
    },
    '& .entry-list button': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minHeight: touch, minWidth: 'min(72px,100%)', border: 'none', background: 'transparent',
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
      minHeight: touch, color: 'inherit',
      font: '400 token(fontSizes.ui.subhead)/1.6 var(--face)', borderTop: 'var(--hair)', textDecoration: 'none',
    },
    '& .shelf-outline a:has(.shelf-draft)': { gridTemplateColumns: '1.75rem 1fr auto auto' },
    '& .shelf-outline a:focus-visible': { outlineOffset: '-2px' },
    '& .shelf-outline a span, & .shelf-outline a:hover': { color: 'token(colors.fg.link)' },
    '& .shelf-latest': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', columnGap: '20px', marginBlock: '20px 40px', padding: '14px 16px 6px', borderRadius: '14px', background: 'token(colors.bg.subtle)',
    },
    '& .shelf-latest > div': { color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.5 token(fonts.ui)' },
    '& .shelf-latest :is(h2, small)': { display: 'inline', margin: 0, font: 'inherit' },
    '& .shelf-latest a': {
      display: 'flex', alignItems: 'center', gap: '.3em', minHeight: touch, justifySelf: 'start',
      textDecoration: 'none', font: '600 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
    },
    '& .shelf-latest a:hover': { textDecoration: 'underline' },
    '& .shelf-latest div + a': { color: 'inherit', font: '600 1.0625rem/1.45 var(--face)' },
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
      '& .entry-list:has(.resume-card) ul': { borderTop: 0 },
      '& .entry-list li': {
        gridTemplateColumns: 'minmax(0,1fr)', gridRow: 'span 6', gridTemplateRows: 'subgrid', justifyItems: 'center',
        textAlign: 'center', paddingBlock: '30px 24px', gap: 0, border: 0,
      },
      '& .entry-list li > div:first-of-type': { display: 'contents' },
      '& .entry-list li img': { width: '176px', marginBottom: '26px' },
      '& .shelf-latest': { gridTemplateColumns: 'minmax(0, 1fr) auto', padding: '14px 20px 8px', marginBlock: '24px 56px' },
      '& .shelf-latest a:last-child': { gridArea: '1 / 2 / 3', alignSelf: 'center' },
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

// Shelf, home and book-map pages share one sticky header.
export const landingHeader = defineRecipe({
  className: 'v4-home-bar',
  base: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px',
    font: '500 token(fontSizes.ui.subhead)/1.4 token(fonts.ui)',
    position: 'sticky', top: 0, zIndex: 8, minHeight: '54px',
    paddingInline: 'max(min(22px, 5.65vw), (100% - 1112px) / 2)', background: 'token(colors.bg.canvas)',
    borderBottom: hairline,
    '& :is(.v4-home-brand, .v4-home-language, .v4-home-practice)': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'inherit',
      textDecoration: 'none',
    },
    '& .v4-home-brand': { gap: '8px', minWidth: 0, overflowWrap: 'anywhere' },
    '& .v4-home-mark': {
      width: '24px', height: '24px', flex: 'none', fill: 'token(colors.onAccent)',
      '& rect': { fill: 'token(colors.accent.default)' },
      '& path + path': { opacity: .62 },
    },
    '& .v4-home-tools': { display: 'flex', alignItems: 'center' },
    '& .v4-home-language': { justifyContent: 'center', minWidth: touch },
    '& .v4-home-practice': { paddingInline: '6px', whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' } },
    '& .v4-home-practice[aria-current]': { color: 'token(colors.fg.link)' },
    // The name needs more room than a small phone has beside the section link.
    '@media (max-width: 374px)': {
      '&:has(.v4-home-practice) .v4-home-brand': { width: touch, fontSize: 0, gap: 0 },
    },
    // Both triggers get their whole appearance here, not from the action recipe.
    '& :is(.search-trigger, .appearance-trigger)': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 'token(spacing.control.gap)',
      width: touch, minHeight: touch, padding: 0, border: 'none', borderRadius: 'token(radii.shape.control)',
      color: 'inherit', background: 'transparent', font: 'inherit', textStyle: 'ui', cursor: 'pointer',
      '&:focus-visible': {
        outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: 'token(spacing.focus.inset)',
      },
      '@media (forced-colors: active)': { '&:focus-visible': { outlineColor: 'Highlight' } },
    },
    '& .search-trigger': { display: 'grid', placeItems: 'center' },
    '& .appearance-trigger': { minWidth: touch, flexShrink: 0 },
    '& :is(.search-trigger-label, kbd)': { display: 'none' },
    '@media (scripting: none)': {
      '& .search-trigger, & .appearance-control': { display: 'none' },
    },
    'body:has(&) > .site-header': { display: 'none' },
    'html:has(&)': { scrollPaddingTop: '70px' },
    '& .appearance-trigger svg': { display: 'none' },
    '& .appearance-trigger::after': { content: '"Aa"', font: '600 1.1875rem/1 token(fonts.ui)' },
    '@media (min-width: 600px) and (max-width: 1023px)': { paddingInline: '32px' },
    '@media (min-width: 768px)': {
      minHeight: '60px', fontSize: '1rem',
      '& .v4-home-brand': { gap: '9px' },
      '& .v4-home-mark': { width: '28px', height: '28px' },
    },
    '@supports (backdrop-filter: blur(20px))': {
      background: 'color-mix(in srgb, token(colors.bg.canvas) 92%, transparent)', backdropFilter: 'blur(20px)',
    },
    '@media (prefers-reduced-transparency: reduce), (forced-colors: active)': {
      background: 'token(colors.bg.canvas)', backdropFilter: 'none',
    },
    '@media (min-width: 1024px) and (scripting: enabled)': {
      '& .v4-home-tools': { gap: '16px' },
      '& .search-trigger': {
        display: 'inline-flex', width: 'auto', gap: '8px', paddingInline: '8px', font: 'inherit',
      },
      '& .search-trigger::after': { content: '"搜索"' },
      '& .search-trigger:lang(en)::after': { content: '"Search"' },
    },
  },
});

export const homePage = defineRecipe({
  className: 'home-page',
  base: {
    '--v4-home-paper': 'token(colors.bg.canvas)',
    '--v4-home-reading-face': 'token(fonts.readingChinese)', color: 'token(colors.fg.default)',
    background: 'var(--v4-home-paper)',
    // Fill the shared width, so changing language does not move the page.
    '& .v4-home-body': { width: '100%', maxWidth: '1072px', marginInline: 'auto', paddingInline: 'clamp(16px, 5.65vw, 32px)' },
    '& .v4-home-hero': { display: 'grid', minWidth: 0, paddingBlockStart: '22px', alignItems: 'center' },
    '& .v4-home-cover': { width: 'min(220px, 100%)', justifySelf: 'center', perspective: '1250px' },
    '& .v4-cover-plane': {
      position: 'relative', transform: 'rotateY(var(--cover-rest, -10deg)) rotateX(0deg)', pointerEvents: 'none',
    },
    '& .v4-cover': {
      display: 'block', width: 'min(220px, 100%)', height: 'auto', borderRadius: '3px 9px 9px 3px',
      boxShadow: '0 15px 28px rgb(16 53 123 / .3)', justifySelf: 'center',
    },
    '& .v4-cover-compact': { width: '86px', boxShadow: '0 6px 14px rgb(16 53 123 / .2)', transform: 'none' },
    '& .v4-home-introduction': { minWidth: 0, marginBlockStart: '21px' },
    '& .v4-home-introduction h1': {
      margin: 0, font: '700 clamp(1.6rem, 8.2vw, 2rem)/1.22 var(--v4-home-reading-face)', textWrap: 'wrap',
      lineBreak: 'strict',
    },
    '& .v4-home-introduction h1 span': { display: 'block' },
    '& .v4-home-introduction p': {
      margin: '10px 0 0', color: 'token(colors.fg.muted)', font: '400 1rem/1.5 var(--v4-home-reading-face)',
    },
    '& .v4-home-quote': {
      margin: '18px 0 0', borderInlineStart: 'token(borderWidths.stroke.focus) solid #1958cf',
      paddingInlineStart: '13px', color: 'token(colors.fg.default)', font: '400 1rem/1.7 var(--v4-home-reading-face)',
    },
    '& .v4-home-reading': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '10px', marginBlockStart: '18px', minWidth: 0 },
    '& .v4-home-primary': {
      ...capsule, display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', minHeight: '48px',
      padding: '8px 18px', textAlign: 'center', font: '650 1rem/1.25 token(fonts.ui)',
    },
    '& .v4-home-secondary': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: '18px',
    },
    '& .v4-home-secondary a': {
      display: 'inline-grid', alignItems: 'center', minHeight: touch,
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
      textDecoration: 'none',
    },
    '& .v4-home-secondary a:hover': { textDecoration: 'underline' },
    '&:is(.v4-zh-home, .v4-en-home) .v4-home-secondary': { gap: '8px 12px' },
    '&:is(.v4-zh-home, .v4-en-home) .v4-home-secondary a': {
      minHeight: touch,
      border: hairline,
      borderRadius: '24px', paddingInline: '18px', justifyContent: 'center',
    },
    '&:is(.v4-zh-home, .v4-en-home) .v4-home-secondary > a:first-child, & .v4-home-secondary a[data-pdf-edition="revised"]': {
      color: 'token(colors.fg.link)',
    },
    '& .v4-home-secondary .volume-one-downloads': { justifyContent: 'center' },
    '& .v4-home-hero[data-returning="true"]': {
      gridTemplateColumns: 'auto minmax(0, 1fr)', gap: '14px 16px', paddingBlockStart: '18px',
    },
    '& .v4-home-hero[data-returning="true"] .v4-home-introduction': { margin: 0 },
    '& .v4-home-hero[data-returning="true"] h1': { fontSize: 'clamp(1.2rem, 6vw, 1.4375rem)' },
    '& .v4-home-hero[data-returning="true"] .v4-home-introduction p': { fontSize: 'token(fontSizes.ui.label)' },
    '& .v4-home-hero[data-returning="true"] .v4-home-reading': { gridColumn: '1 / -1', marginBlockStart: 0 },
    // The English home uses its own reading face and a quieter opening.
    '&.v4-en-home': { '--v4-home-reading-face': 'token(fonts.readingEnglish)' },
    '&.v4-en-home .v4-home-introduction h1': { fontWeight: 550 },
    '@media (max-width: 899px)': {
      '&.v4-en-home .v4-home-hero[data-returning="false"] h1': { fontSize: 'clamp(1.625rem, 7.2vw, 1.8rem)' },
    },
    '&.v4-en-home .v4-home-introduction > p:not(.v4-english-availability)': { fontStyle: 'italic' },
    '&.v4-en-home .v4-home-introduction .v4-english-availability': {
      marginBlockStart: '20px', padding: '8px 12px', color: 'token(colors.fg.default)',
      borderInlineStart: 'token(borderWidths.stroke.focus) solid token(colors.accent.default)',
      font: 'token(fontSizes.ui.subhead)/1.6 token(fonts.ui)',
    },
    '@media (min-width: 900px)': {
      '& .v4-home-hero': {
        gridTemplateColumns: 'minmax(220px, 300px) minmax(0, 1fr)', gridTemplateRows: '1fr 1fr',
        columnGap: 'clamp(38px, 6vw, 80px)', paddingBlockStart: '58px',
      },
      '& .v4-cover, & .v4-home-cover': { gridRow: '1 / 3', width: '100%' },
      '& .v4-home-cover': { '--cover-rest': '-12deg' },
      '& .v4-home-introduction': { margin: 0, alignSelf: 'end' },
      '& .v4-home-introduction h1': { fontSize: 'clamp(1.95rem, 3.25vw, 2.875rem)' },
      '& .v4-home-introduction h1 span': { display: 'inline' },
      '& .v4-home-introduction p': { fontSize: '1.25rem' },
      '& .v4-home-quote': { marginBlockStart: '28px', fontSize: '1.1875rem' },
      '& .v4-home-reading': {
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignSelf: 'start', marginBlockStart: '28px',
        gap: '12px 18px',
      },
      '& .v4-home-primary': { width: 'auto', minWidth: '136px' },
      '& .v4-home-hero[data-returning="true"]': {
        gridTemplateColumns: '132px minmax(0, 1fr)', gridTemplateRows: 'auto auto', paddingBlockStart: '52px',
        gap: '18px 24px',
      },
      '& .v4-home-hero[data-returning="true"] .v4-cover': { width: '132px' },
      '& .v4-home-hero[data-returning="true"] h1': { fontSize: '2.125rem' },
      '& .v4-home-hero[data-returning="true"] .v4-home-introduction p': { fontSize: '1rem' },
      '& .v4-home-hero[data-returning="true"] .v4-home-reading': { gridColumn: 2 },
      '& .v4-home-reading .resume-card': { flex: '0 1 520px', width: 'auto' },
      // Break the title between its sentences, and inside one only when it is wider than the page.
      '&.v4-en-home .v4-home-introduction h1 span': { display: 'inline-block' },
      '&.v4-en-home .v4-home-introduction .v4-english-availability': { marginBlockStart: '24px' },
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '& .v4-cover-plane': {
        transition: 'transform 380ms cubic-bezier(.18,.86,.24,1.08), scale 400ms cubic-bezier(.2,.8,.2,1)',
      },
      '& .v4-cover-plane::after': {
        content: '""', position: 'absolute', inset: 0, opacity: 0, borderRadius: '3px 9px 9px 3px',
        background: 'radial-gradient(ellipse at var(--cover-glint, 50%) 20%, #fff4, transparent 70%)',
        boxShadow: '3px 0 #faf9f5, 4px 0 #bbb, 6px 0 #fff, 7px 0 #5558', transition: 'opacity 220ms',
      },
      '& .v4-home-cover[data-turning] .v4-cover-plane': {
        transform: 'rotateY(calc(var(--cover-rest, -10deg) + var(--cover-yaw))) rotateX(var(--cover-pitch))',
        scale: '1.035',
      },
      '& .v4-home-cover[data-turning] .v4-cover-plane::after': { opacity: 1 },
    },
  },
});

// Phones and the two-book rows put the cover beside its text. The home page stacks them from 900px.
export const bookShelf = defineRecipe({
  className: 'v4-home-shelf',
  base: {
    '--shelf-face': 'token(fonts.readingChinese)', '&:lang(en)': { '--shelf-face': 'token(fonts.readingEnglish)' },
    margin: '48px 0', scrollMarginTop: '72px', overflowWrap: 'anywhere',
    '& :is(h2, h3)': { margin: 0, color: 'token(colors.fg.default)', font: '700 1.125rem/1.45 var(--shelf-face)' },
    '& h2 a': { display: 'inline-flex', alignItems: 'center', gap: '.25em', minHeight: touch, marginBlock: '-9px' },
    '& :is(h2, h3) a': { color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    '& ul': { display: 'grid', gap: '28px', margin: '28px 0 0', padding: 0, listStyle: 'none' },
    '& li': {
      position: 'relative', display: 'grid', gridTemplateColumns: 'min(96px, 30%) minmax(0, 1fr)', alignItems: 'center',
      columnGap: '18px', minWidth: 0,
    },
    '& .v4-shelf-cover': {
      display: 'block', width: '100%', height: 'auto', borderRadius: '3px 5px 5px 3px', boxShadow: coverShadow,
    },
    // One link per book: the title, with its target stretched over the cover.
    '& h3 a::after': {
      content: '""', position: 'absolute', insetInlineStart: 0, top: '50%', transform: 'translateY(-50%)',
      width: 'min(96px, 30%)', aspectRatio: '740 / 1050',
    },
    '& small': {
      display: 'block', marginTop: '2px', color: 'token(colors.fg.muted)', font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .entry-place + small': { marginTop: 0 },
    '& .entry-actions': { display: 'flex', flexWrap: 'wrap', gap: '0 20px' },
    '& .entry-actions a': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'token(colors.fg.link)', textDecoration: 'none',
      font: '600 token(fontSizes.ui.subhead)/1.45 token(fonts.ui)', '&:hover': { textDecoration: 'underline' },
    },
    '@media (min-width: 900px)': {
      marginBlock: '64px',
      '&[data-layout="rows"] ul': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      '&[data-layout="columns"]': {
        '& ul': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' },
        '& li': { display: 'flex', flexDirection: 'column', textAlign: 'center' },
        '& .v4-shelf-cover': { width: '168px' },
        '& li > div': { display: 'flex', flexDirection: 'column', flex: 1, width: '100%', marginTop: '22px' },
        '& h3': { textWrap: 'balance' },
        '& h3 a::after': { insetInlineStart: 'calc(50% - 84px)', top: 0, transform: 'none', width: '168px' },
        '& small': { marginTop: '6px' },
        '& .entry-place': { marginTop: '12px' },
        '& .entry-place + small': { marginTop: 0 },
        // Keep the actions of all three books on one line, whatever the title length.
        '& .entry-actions': { justifyContent: 'center', marginTop: 'auto', paddingTop: '1px' },
      },
    },
  },
});

// The saved place, wherever a reader can pick it up again. The colours behind the glass come from each cover.
export const resumeCard = defineRecipe({
  className: 'resume-card',
  base: {
    position: 'relative', isolation: 'isolate', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: '12px',
    width: '100%', minWidth: 0, padding: '16px 14px 16px 18px', border: hairline, borderRadius: '24px',
    background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)', textDecoration: 'none',
    boxShadow: 'inset 0 1px 0 token(colors.glass.edge), 0 1px 2px token(colors.glass.shade), 0 12px 28px -12px token(colors.glass.shade)',
    // A quiet surface: one soft light by the arrow, in the reader's accent colour. On hover the light follows the pointer.
    '&::before': {
      content: '""', position: 'absolute', inset: '-30%', zIndex: -1, opacity: .1,
      background: 'radial-gradient(48% 78% at 84% 60%, token(colors.accent.default), transparent 74%)',
    },
    '&::after': {
      content: '""', position: 'absolute', inset: 0, zIndex: -1, opacity: 0,
      background: 'radial-gradient(240px circle at var(--light-x, 70%) var(--light-y, 50%), color-mix(in srgb, token(colors.accent.default) 9%, transparent), transparent 72%)',
    },
    '& img': {
      flex: 'none', width: '52px', height: 'auto', borderRadius: '4px', transformOrigin: '0 100%',
      boxShadow: '0 5px 12px token(colors.glass.shade)',
    },
    '&:has(> img)': { gap: '14px', paddingInlineStart: '16px' },
    '& .resume-text': { display: 'grid', gap: '2px', flex: 1, minWidth: 0, overflowWrap: 'anywhere', textAlign: 'start' },
    '& :is(.resume-place, .resume-note)': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .resume-place': { textWrap: 'pretty' },
    '& .resume-note': { fontWeight: 400 },
    '& b': { color: 'token(colors.fg.link)', fontWeight: 650 },
    '& strong': {
      font: '700 1.125rem/1.45 token(fonts.readingChinese)', textWrap: 'pretty',
      '&:lang(en)': { fontFamily: 'token(fonts.readingEnglish)', fontWeight: 600, lineHeight: 1.35 },
    },
    '& .resume-go': {
      display: 'grid', placeItems: 'center', flex: 'none', width: touch, height: touch, borderRadius: '50%',
      backgroundColor: 'token(colors.accent.default)', backgroundImage: sheen, color: 'token(colors.onAccent)',
    },
    '& svg': { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
    '@media (min-width: 600px)': {
      gap: '20px', padding: '18px 20px 18px 24px',
      '&:has(> img)': { gap: '20px', paddingInlineStart: '20px' },
      '& strong': { fontSize: '1.25rem', lineHeight: 1.4 },
    },
    '@media (hover: hover)': {
      '&:hover': {
        color: 'token(colors.fg.default)',
        boxShadow: 'inset 0 1px 0 token(colors.glass.edge), 0 2px 4px token(colors.glass.shade), 0 20px 36px -14px token(colors.glass.shade)',
        '&::after': { opacity: 1 },
      },
    },
    '@media (prefers-reduced-motion: no-preference)': {
      transition: `transform 420ms ${settle}, box-shadow 420ms`,
      '&::before': { transition: `transform 900ms ${settle}, opacity 420ms` },
      '&::after': { transition: 'opacity 300ms' },
      '& :is(img, svg)': { transition: `transform 420ms ${spring}` },
      '&:focus-visible img': { transform: 'rotate(-5deg)' },
      '@media (hover: hover)': {
        '&:hover': {
          transform: 'translateY(-2px)',
          '&::before': { transform: 'scale(1.06)' },
          '& img': { transform: 'rotate(-5deg) scale(1.05)' },
          '& svg': { transform: 'translateX(3px)' },
        },
      },
      '&:active': { transform: 'scale(.98)', transitionDuration: '100ms' },
    },
    '@media (prefers-reduced-transparency: reduce), (forced-colors: active)': { '&::before, &::after': { display: 'none' } },
  },
});

export const readingRestart = defineRecipe({
  className: 'v4-home-restart',
  base: {
    display: 'grid', placeItems: 'center', width: 'max-content', minHeight: touch,
    paddingInline: '8px', marginInline: 'auto', color: 'token(colors.fg.link)',
    font: '600 1rem/1.3 token(fonts.ui)', textDecoration: 'none',
    '.v4-home-reading &': { maxWidth: '100%', overflowWrap: 'anywhere' },
    '@media (min-width: 900px)': { marginInline: 0 },
  },
});

export const volumePage = defineRecipe({
  className: 'volume-page',
  base: {
    '& :is(.volume-map-shell, .volume-part-shell)': {
      '--map-face': 'token(fonts.readingChinese)', background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)',
      '&:lang(en)': { '--map-face': 'token(fonts.readingEnglish)' },
    },
    '& .volume-map-intro': {
      margin: '10px 0 24px', font: '400 token(fontSizes.reading.chinese)/1.65 var(--map-face)', color: 'token(colors.fg.muted)',
    },
    '& .volume-map-layers': { display: 'grid', gap: '10px', listStyle: 'none', margin: 0, padding: 0 },
    '& .volume-map-layer': {
      isolation: 'isolate', position: 'relative', minWidth: 0, padding: '18px 16px 8px', borderRadius: '14px',
      background: 'token(colors.bg.subtle)',
    },
    // The first four regions answer a request. The rest keep the whole site running.
    '& .volume-map-layer[data-layer="5"]': { marginTop: '25px' },
    '& .volume-map-layer[data-layer="5"]::before': {
      content: '""', position: 'absolute', inset: '-18px 0 auto',
      borderTop: '1px dashed token(colors.border.default)',
    },
    '& .volume-layer-tint': {
      position: 'absolute', inset: 0, borderRadius: 'inherit', zIndex: -1, pointerEvents: 'none',
      visibility: 'hidden', background: 'token(colors.bg.selected)',
    },
    '& .volume-map-layer[data-chosen] .volume-layer-tint': { visibility: 'visible' },
    '& .volume-map-layers:not(:has([data-chosen])) .volume-map-layer:is([data-current], :has(:target))': {
      background: 'token(colors.bg.selected)',
    },
    '& .volume-map-layer[data-chosen] .volume-layer-label, & .volume-map-layers:not(:has([data-chosen])) .volume-map-layer:is([data-current], :has(:target)) .volume-layer-label': {
      color: 'token(colors.fg.link)',
    },
    '& .volume-layer-label': { margin: 0, overflowWrap: 'anywhere', font: '700 1.125rem/1.45 var(--map-face)' },
    '& :is(.volume-layer-description, small)': {
      margin: '2px 0 0', color: 'token(colors.fg.muted)', font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .volume-map-layer a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'baseline', columnGap: '12px',
      minHeight: touch, paddingBlock: '12px', scrollMarginBlockStart: '80px', borderTop: hairline, color: 'inherit',
      textDecoration: 'none', touchAction: 'manipulation',
    },
    '& .volume-layer-description + a': { marginTop: '14px' },
    '& .volume-map-layer a:is(:hover, :focus-visible, :target, [aria-current]) .volume-map-question': {
      color: 'token(colors.fg.link)', textDecoration: 'underline',
    },
    '& .volume-map-question': {
      gridColumn: '1 / -1', overflowWrap: 'anywhere', font: '400 token(fontSizes.reading.chinese)/1.55 var(--map-face)',
    },
    '& .volume-layer-part': {
      whiteSpace: 'nowrap', color: 'token(colors.fg.link)', font: '500 token(fontSizes.ui.subhead)/1.45 token(fonts.ui)',
    },
    '& .volume-map-location': {
      margin: '14px 0 0', color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.45 token(fonts.ui)',
    },
    '& .volume-sr-only': {
      position: 'absolute', width: '1px', height: '1px', margin: '-1px', clipPath: 'inset(50%)', overflow: 'hidden',
      whiteSpace: 'nowrap',
    },
    '@media (min-width: 768px)': {
      '& .volume-map-intro': { marginBottom: '26px' },
      '& .volume-map-layer': { paddingInline: '22px' },
      '& .volume-map-question': { gridColumn: 1, fontSize: '1.125rem' },
      '& .volume-layer-part': { gridArea: '1 / 2 / 3', alignSelf: 'center' },
    },
    '& .volume-part-start': { textAlign: 'center' },
    // Part titles keep the reader's own scale and heading face, at the sizes of this page.
    '& .volume-part-body .volume-part-start:not([data-original])': {
      '--number-size': '3.25rem', '--number-leading': '1.2', '--title-size': '1.75rem', '--title-leading': '1.42',
      paddingBlock: '20px 0', marginBlockEnd: '24px',
      '@media (min-width: 768px)': {
        '--number-size': '4rem', '--title-size': '2.125rem', paddingTop: '36px', marginBlockEnd: '36px',
      },
    },
    '& .volume-part-body .volume-part-number': { margin: '0 0 6px', color: 'token(colors.fg.link)' },
    '& .volume-part-start h1': { margin: 0 },
    '& .volume-part-intro': {
      margin: '0 0 28px', font: '400 token(fontSizes.reading.chinese)/1.9 var(--map-face)', textAlign: 'justify', lineBreak: 'strict',
      '&:lang(en)': { fontSize: 'token(fontSizes.reading.english)', lineHeight: 1.67, textAlign: 'start' },
    },
    '& .volume-part-map-link': {
      display: 'inline-flex', alignItems: 'center', gap: '.35em', minHeight: touch, marginTop: '10px', color: 'token(colors.fg.link)',
      textDecoration: 'none', font: '500 token(fontSizes.ui.subhead)/1.45 token(fonts.ui)', '&:hover': { textDecoration: 'underline' },
    },
    '@media (prefers-reduced-motion: no-preference) and (scripting: enabled)': {
      '& .volume-map-layer': {
        animation: 'volume-map-settle 1500ms cubic-bezier(.3,.7,.2,1) both',
        animationDelay: 'calc((var(--layer, 1) - 1) * 16ms)',
      },
      '& .volume-map-layer[data-layer="2"]': { '--layer': 2 },
      '& .volume-map-layer[data-layer="3"]': { '--layer': 3 },
      '& .volume-map-layer[data-layer="4"]': { '--layer': 4 },
      '& .volume-map-layer[data-layer="5"]': { '--layer': 5 },
      '& .volume-map-layer[data-layer="6"]': { '--layer': 6 },
      '& .volume-map-layer[data-layer="7"]': { '--layer': 7 },
      '& .volume-map-layers:not([data-pressing]):has(a:focus-visible) .volume-map-layer': { animation: 'none' },
      '& .volume-map-layers[data-pressing] .volume-map-layer': { animationPlayState: 'paused' },
    },
  },
});

export const volumeMapLink = defineRecipe({
  className: 'volume-map-link',
  base: { display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'token(colors.fg.link)' },
});
