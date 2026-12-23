import { defineRecipe } from '@pandacss/dev';

// The chapter itself: its column, opening, text and ending.
const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
const touch = 'token(sizes.size.actionMin)';

export const chapterLayout = defineRecipe({
  className: 'chapter-layout',
  base: {
    // Keep the 2px dock trigger centred in the space before the closing rule.
    '& .chapter-column:has(.chapter-opener:not([data-original]))': { '--closing-gap': '48px' },
    '@media (min-width: 744px)': {
      '& .chapter-column:has(.chapter-opener:not([data-original]))': { '--closing-gap': '64px' },
    },
    '@media (min-width: 1280px)': {
      '& .chapter-column:has(.chapter-opener:not([data-original]))': { '--closing-gap': '72px' },
    },
    '& .chapter-column:has(.chapter-opener:not([data-original])) > .chapter-end-marker': {
      marginBlock: 'calc((var(--closing-gap) - 2px) / 2)',
    },
    '& .chapter-column:has(.chapter-opener:not([data-original])) > .chapter-end': {
      marginBlockStart: 'var(--closing-gap)',
    },
    '& .chapter-column:has(.chapter-opener:not([data-original])) > .chapter-end-marker + .chapter-end': {
      marginBlockStart: 0,
    },
    '@media (max-width: 340px)': {
      'html[data-reader-scale="1.45"] &[data-reader-locale="zh"] .reader-body': { paddingInline: '16px' },
    },
    '& .reader-book-navigation': {
      borderBlockStart: hairline,
      marginBlockStart: '10px',
    },
    '& .reader-current-chapter-outline': { display: 'none' },
    '& .reader-contents-number': {
      color: 'token(colors.fg.muted)', fontFamily: 'token(fonts.readingEnglish)', whiteSpace: 'nowrap',
      fontVariantNumeric: 'tabular-nums',
    },
    '& .reader-contents-links': {
      display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', padding: '.5rem',
      font: 'token(fontSizes.ui.label) token(fonts.ui)',
    },
    '& .reader-contents-links a': { minHeight: touch, alignContent: 'center' },
    '@media (min-width: 820px)': {
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) nav, & :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) :is(nav section, nav ul, nav ol, nav li)': {
        display: 'block', width: '100%', margin: 0, padding: 0, minWidth: 0,
      },
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) .book-overview': {
        display: 'inline-grid', alignItems: 'center', minHeight: touch,
      },
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) nav p': {
        color: 'token(colors.fg.muted)', margin: '12px 0 5px', padding: 0, fontSize: 'token(fontSizes.ui.caption)',
      },
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) nav ul a': {
        display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '6px',
        minHeight: touch, padding: '6px 8px', overflowWrap: 'anywhere',
      },
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) nav ul a[data-numbered]': {
        gridTemplateColumns: 'minmax(1.6em, max-content) minmax(0, 1fr) auto',
      },
      '& :is(.reader-wide-contents-scroll, .reader-contents .reading-disclosure-body) nav ul a[aria-current="page"]': {
        color: 'token(colors.fg.link)', background: 'var(--colors-bg-selected, token(colors.bg.hover))',
      },
      '& :is(.reader-wide-contents, .reader-contents .reading-disclosure-body) .reader-current-chapter-outline': {
        display: 'block', paddingInlineStart: '15px',
      },
      '& :is(.reader-wide-contents, .reader-contents .reading-disclosure-body) .reader-current-chapter-outline nav > p': {
        display: 'none',
      },
      '& :is(.reader-wide-contents, .reader-contents .reading-disclosure-body) .reader-current-chapter-outline a': {
        display: 'flex', minHeight: '36px', fontSize: 'token(fontSizes.ui.footnote)', color: 'token(colors.fg.muted)',
      },
      '& :is(.reader-wide-contents, .reader-contents .reading-disclosure-body) .reader-current-chapter-outline a[aria-current="location"]': {
        color: 'token(colors.fg.link)', fontWeight: 650,
      },
    },
    '@media (min-width: 1024px)': {
      '& .chapter-column': { maxWidth: '640px' },
      '&[data-enhanced="true"] .reader-body': { paddingInlineStart: 'calc(32px + var(--reader-contents-space, 0px))' },
      '&[data-wide-contents="open"]': { '--reader-contents-space': '300px' },
    },
    '@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)': {
      '&[data-enhanced="true"] .reader-body': { transition: 'padding-inline-start 460ms cubic-bezier(.25,.78,.28,1)' },
    },
  },
});

export const openingTitles = defineRecipe({
  className: 'opening-titles',
  base: {
    // PDR-014, U1/U2. Unitless leading follows both the scale and the title override.
    '&:not([data-original])': {
      '--opening-gap': '40px', '--title-gap': '32px', '--label-size': '.75rem', '--label-leading': 'calc(17 / 12)',
      '--number-size': '2.875rem', '--number-leading': 'calc(54 / 46)', '--title-size': '1.6875rem',
      '--title-leading': 'calc(37 / 27)', '--title-fallback': 'token(fonts.readingChinese)',
    },
    '&:lang(en)': {
      '--title-size': '1.875rem', '--title-leading': 'calc(38 / 30)',
      '--title-fallback': 'token(fonts.readingEnglish)',
    },
    '@media (min-width: 744px)': {
      '&:not([data-original])': {
        '--opening-gap': '64px', '--title-gap': '40px', '--label-size': '.8125rem',
        '--label-leading': 'calc(19 / 13)', '--number-size': '3.375rem', '--number-leading': 'calc(64 / 54)',
        '--title-size': '2rem', '--title-leading': 'calc(44 / 32)',
      },
      '&:lang(en)': { '--title-size': '2.125rem', '--title-leading': 'calc(43 / 34)' },
    },
    '@media (min-width: 1280px)': {
      '&:not([data-original])': {
        '--opening-gap': '72px', '--number-size': '3.75rem', '--number-leading': 'calc(72 / 60)',
        '--title-size': '2.125rem', '--title-leading': 'calc(47 / 34)',
      },
      '&:lang(en)': { '--title-size': '2.25rem', '--title-leading': 'calc(46 / 36)' },
    },
    ':is(.chapter-prose, .volume-part-body) &:not([data-original]) :is(.chapter-part-label, .chapter-number, .volume-part-number, h1)': {
      fontFamily: '"Vibe Heading Serif", var(--title-fallback)', fontWeight: 700, textWrap: 'balance',
      overflowWrap: 'anywhere', wordBreak: 'normal', lineBreak: 'strict',
    },
    ':is(.chapter-prose, .volume-part-body) &:not([data-original]) h1': {
      fontSize: 'var(--reader-size-title, calc(var(--title-size) * var(--reader-scale, 1)))',
      lineHeight: 'var(--title-leading)', textSpacingTrim: 'trim-start',
    },
    '@media (max-width: 360px)': {
      '&:not([data-original]):lang(en) h1': { hyphens: 'auto', letterSpacing: '-.012em' },
    },
    '&:not([data-original]) :is(.chapter-number, .volume-part-number)': {
      marginBottom: '12px', fontSize: 'calc(var(--number-size) * var(--reader-scale, 1))',
      lineHeight: 'var(--number-leading)', letterSpacing: '.02em', fontVariantNumeric: 'normal',
    },
    '.volume-part-body &:not([data-original])': {
      paddingBlock: 'calc(var(--opening-gap) - 16px) 0', marginBlockEnd: 'var(--title-gap)',
    },
  },
});

export const chapterOpener = defineRecipe({
  className: 'chapter-opener',
  base: {
    '& h1 .title-word': { whiteSpace: 'nowrap' },
    '&:not([data-original]) .chapter-part-label': {
      marginBottom: '12px', fontSize: 'calc(var(--label-size) * var(--reader-scale, 1))',
      lineHeight: 'var(--label-leading)', letterSpacing: '.06em', textTransform: 'none',
    },
    '&:not([data-original])': { paddingBlockStart: 'var(--opening-gap)' },
    '&:not([data-original]) .section-heading': { paddingBlockEnd: 0, marginBlockEnd: 'var(--title-gap)' },
    '&:not([data-original]) .chapter-lead': { marginBlockStart: 0 },
    '&:not([data-original]) .section-heading + :is(.chapter-lead, .chapter-opening-grid)': { paddingBlockStart: 0 },
    '@media (width < 40rem)': {
      // A full-width lead must clear the 44px section actions button.
      '&:not([data-original]) .section-heading:has(.section-actions):has(+ :is(.chapter-lead, .chapter-opening-grid))': {
        marginBlockEnd: '44px',
      },
      // A full-width lead starts after 18px. Keep the entire 44px target clear of its first line.
      '& .section-heading + :is(.chapter-lead, .chapter-opening-grid)': { paddingBlockStart: '26px' },
    },
    '@media (744px <= width < 1024px)': {
      // Only the heading uses the wider tablet measure. Leave the reading column alone.
      '&:not([data-original]) :is(.chapter-part-label, .section-heading)': { marginInline: 'calc(50% - 320px)' },
    },
    // Leave the title and its focus ring full width. The control shares the reading-time row.
    '& .section-heading': { paddingBlockEnd: '6px' },
    '.chapter-prose & .section-heading > .section-actions': { insetBlockStart: '100%' },
    '.chapter-prose &:hover .section-actions > summary': { opacity: 1, background: 'token(colors.bg.subtle)' },
    '.chapter-prose &:hover .section-actions:not([open]) > summary': { pointerEvents: 'auto' },
    paddingBlockStart: '26px', minWidth: 0,
    '& .chapter-part-label, & .chapter-reading-time': {
      color: 'token(colors.fg.muted)', textAlign: 'center',
      font: '500 token(fontSizes.ui.caption)/1.4 token(fonts.ui)',
    },
    '& .chapter-part-label': { margin: '0 0 10px' },
    '[data-reader-locale="en"] &[data-original] .chapter-part-label': { textTransform: 'uppercase', letterSpacing: '.08em' },
    '& .chapter-number': {
      margin: '0 0 8px', color: 'token(colors.fg.link)', textAlign: 'center',
      font: '400 2.875rem/1 Spectral, "Iowan Old Style", Georgia, serif', fontVariantNumeric: 'oldstyle-nums',
    },
    '.chapter-prose & h1': { margin: 0 },
    '& .chapter-lead': {
      display: 'block', maxWidth: 'min(100%, 27.75rem)', margin: '18px auto 0', color: 'token(colors.fg.muted)',
      textAlign: 'center', fontSize: '.9706em', lineHeight: '1.78', overflowWrap: 'anywhere',
    },
    '[data-reader-locale="en"] & .chapter-lead': { fontSize: '1em', fontStyle: 'italic', lineHeight: '1.55' },
    '& .chapter-reading-time': { margin: '12px 0 0' },
    '& .chapter-opening-passage': { margin: 0, minWidth: 0 },
    '& .chapter-opening-rest': { display: 'block', marginBlockStart: '1.75em' },
    '[data-reader-locale="zh"] & .chapter-opening-rest': { textAlign: 'justify', lineBreak: 'strict' },
    '@supports (grid-template-rows: subgrid)': {
      '& .chapter-opening-grid': {
        display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'auto auto auto',
      },
      '& .chapter-opening-grid .chapter-opening-passage': {
        display: 'grid', gridColumn: 1, gridRow: '1 / 4', gridTemplateRows: 'subgrid',
      },
      '& .chapter-opening-grid .chapter-lead': { gridRow: 1 },
      '& .chapter-opening-grid .chapter-reading-time': { gridColumn: 1, gridRow: 2 },
      '& .chapter-opening-grid .chapter-opening-rest': { gridRow: 3 },
    },
    '@media (min-width: 1200px)': {
      paddingBlockStart: '56px',
      '& .chapter-part-label': { marginBottom: '12px' },
      '& .chapter-number': { fontSize: '3.75rem' },
    },
  },
});

export const chapterProse = defineRecipe({
  className: 'chapter-prose',
  base: {
    '[data-reader-body] &': {
      fontSize: 'var(--reader-size-body, calc(var(--reader-body-default) * var(--reader-scale, 1)))',
      lineHeight: '1.76',
    },
    '[data-reader-title] & h1': {
      fontSize: 'var(--reader-size-title, calc(var(--reader-title-default) * var(--reader-scale, 1)))',
      lineHeight: '1.35',
    },
    '[data-reader-heading] & :is(h2,h3,h4,h5,h6)': {
      fontSize: 'var(--reader-size-heading, calc(1.3125rem * var(--reader-scale, 1)))', lineHeight: '1.5',
    },
    '[data-reader-code] & :is(pre,code)': {
      fontSize: 'var(--reader-size-code, calc(.875rem * var(--reader-scale, 1)))', lineHeight: '1.6',
    },
    '[data-reader-notes] & :is(figcaption,caption,blockquote,.chapter-margin-note)': {
      fontSize: 'var(--reader-size-notes, calc(.84375rem * var(--reader-scale, 1)))', lineHeight: '1.6',
    },
    '& p[data-passage-section]': {
      scrollMarginTop: 'calc(var(--reader-sticky-header) + var(--reading-tools-height, var(--reading-tools-fallback)) + 1rem)',
    },
    '@media (max-width: 479px)': {
      '[data-reader-locale="zh"] & p[data-passage-section]:has(code)': { textAlign: 'start' },
    },
    '& [data-passage-arrival]': { background: 'token(colors.bg.selected)' },
    '@media (prefers-reduced-motion: no-preference)': {
      '& [data-passage-arrival]': { animation: 'passage-arrival 2s both' },
      '& h1:not(:focus-within):not(:target) .heading-link': {
        display: 'inline-block', transform: 'scale(calc(1 - .34 * var(--reader-lift, 0)))',
        opacity: 'calc(1 - .84 * var(--reader-lift, 0))',
      },
    },
    '& p[data-passage-arrival]': { borderRadius: '8px' },
    '@media (prefers-reduced-motion: reduce)': {
      '& p[data-passage-arrival]': { boxShadow: '-3px 0 token(colors.fg.link)' },
    },
    '@media (min-width: 800px) and (hover: hover), (min-width: 1024px)': {
      '& p[data-passage-section]:not(:has(.chapter-margin-note))': { position: 'relative' },
    },
    '@media (max-width: 340px)': {
      'html[data-reader-scale="1.45"] [data-reader-locale="zh"] & > p, html[data-reader-scale="1.45"] [data-reader-locale="zh"] & :is(.chapter-note-pair > p, li > p)': {
        textAlign: 'start',
      },
    },
    '& .section-heading': { position: 'relative', display: 'flow-root' },
    '& .section-heading:has(h2, h3, h4, h5, h6)': { marginBlockStart: '2.5rem' },
    '& .section-heading :is(h2, h3, h4, h5, h6)': { marginBlockStart: 0 },
    '& .section-heading .section-actions': { position: 'absolute', inset: '0 0 auto auto', zIndex: 1, margin: 0 },
    '& .section-heading .section-actions[open]': { zIndex: 3 },
    '& .section-heading .section-actions > summary': {
      width: '44px', height: '44px', marginInlineStart: 'auto', padding: 0, display: 'grid', placeItems: 'center',
      borderRadius: 'token(radii.shape.control)', listStyle: 'none', opacity: 0,
    },
    '& .section-heading .section-actions > summary::-webkit-details-marker': { display: 'none' },
    '& .section-heading:is(:hover, :focus-within) .section-actions > summary, & .section-heading .section-actions[open] > summary': {
      opacity: 1, background: 'token(colors.bg.subtle)',
    },
    '& .section-heading .section-actions:not([open]) > summary': { pointerEvents: 'none' },
    '& .section-heading:hover .section-actions:not([open]) > summary, & .section-heading:focus-within .section-actions:not([open]) > summary': {
      pointerEvents: 'auto',
    },
    '& .section-heading .section-actions-body': {
      width: 'min(25rem, calc(100vw - 44px))', padding: '.75rem', maxHeight: 'min(64svh, 27rem)', overflow: 'auto',
      border: hairline,
      borderRadius: 'token(radii.shape.card)', background: 'token(colors.bg.canvas)',
      boxShadow: '0 8px 22px rgb(0 0 0 / .13)',
    },
    '& a:not(.heading-link):not(.section-actions a)': {
      textDecorationColor: 'color-mix(in srgb, currentColor 45%, transparent)',
    },
    '& a:not(.heading-link):not(.section-actions a):is(:hover, :focus-visible)': { textDecorationColor: 'currentColor' },
    '@media (min-width: 1024px)': {
      '.chapter-layout[data-wide-contents="open"] & .chapter-note-pair': { display: 'contents' },
      '.chapter-layout[data-wide-contents="open"] & .chapter-margin-note': {
        position: 'static', width: 'auto',
        borderInlineStart: 'token(borderWidths.stroke.subtle) solid token(colors.border.control)',
        paddingInlineStart: '.75rem', marginBlock: '0 1em',
      },
    },
    '@media (min-width: 1280px) and (prefers-reduced-motion: no-preference)': {
      '.chapter-layout[data-wide-contents="open"] & .chapter-margin-note': {
        animation: 'reader-note-inline 460ms ease-out',
      },
    },
    '& .chapter-note-fold > summary': {
      width: 'fit-content', minInlineSize: touch, minBlockSize: touch,
      paddingBlock: '10px', cursor: 'pointer', color: 'token(colors.fg.link)',
      font: '500 .84375rem/24px token(fonts.ui)',
    },
    '& .chapter-note-fold .chapter-margin-note::before': { content: 'none' },
    '@media (width < 1280px)': {
      '& .chapter-note-pair > aside.chapter-margin-note': { display: 'none' },
    },
    '@media (min-width: 1280px)': {
      '& .chapter-note-fold': { display: 'none' },
    },
    '& > a[data-volume-two-proof]': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch,
      color: 'token(colors.accent.default)', font: '500 token(fontSizes.ui.label)/1.45 token(fonts.ui)',
      textDecoration: 'none',
    },
    '& > a[data-volume-two-proof]:hover': { textDecoration: 'underline' },
  },
});

export const adaptationNote = defineRecipe({
  className: 'reader-adaptation-note',
  base: {
    margin: '16px 0', padding: '12px', borderRadius: 'token(radii.shape.card)', background: 'token(colors.bg.subtle)',
    font: 'token(fontSizes.ui.label)/1.5 token(fonts.ui)',
  },
});

export const shortReading = defineRecipe({
  className: 'browser-short-reading',
  base: {
    '& h2': {
      scrollMarginTop: 'calc(var(--reader-sticky-header) + var(--reading-tools-height, var(--reading-tools-fallback)) + 1rem)',
    },
    marginBlock: '1.75rem', lineHeight: '1.65',
    '& li p': { marginBlockStart: '.25rem' },
  },
});

export const caseIndex = defineRecipe({
  className: 'case-index',
  base: {
    '& summary': {
      cursor: 'pointer', minHeight: touch, alignContent: 'center',
      scrollMarginTop: 'calc(var(--reader-sticky-header) + var(--reading-tools-height, var(--reading-tools-fallback)) + 1rem)',
    },
    '& li': { marginBlock: '.5rem' },
  },
});

export const passageTools = defineRecipe({
  className: 'passage-tools',
  base: {
    '& select': {
      maxWidth: '100%', minHeight: touch, color: 'inherit',
      background: 'token(colors.bg.surface)',
    },
    marginBlock: '.5rem', minWidth: 0,
    '& summary, & button': { cursor: 'pointer', minHeight: touch, alignContent: 'center' },
    '& label': { display: 'block' },
    '& textarea': {
      display: 'block', width: '100%', padding: '.5rem', color: 'inherit', background: 'token(colors.bg.surface)',
      border: 'token(borderWidths.stroke.subtle) solid currentColor',
    },
    '& .passage-actions': { display: 'flex', flexWrap: 'wrap', gap: '.5rem', alignItems: 'center' },
    '& .passage-actions button': { paddingInline: '.5rem', textDecoration: 'underline' },
    '& blockquote': { overflowWrap: 'anywhere', maxHeight: '9rem', overflow: 'auto' },
  },
});

export const chapterAudio = defineRecipe({
  className: 'chapter-audio',
  base: {
    '& select': {
      maxWidth: '100%', minHeight: touch, color: 'inherit',
      background: 'token(colors.bg.surface)',
    },
    '& button': {
      cursor: 'pointer', minHeight: touch, alignContent: 'center', paddingInline: '.5rem',
      textDecoration: 'underline',
    },
    display: 'flex', flexWrap: 'wrap', gap: '.5rem', alignItems: 'center', marginBlock: '.75rem',
    '& audio': { maxWidth: '100%' },
    '& audio[hidden]': { display: 'none' },
  },
});

export const endMarker = defineRecipe({
  className: 'chapter-end-marker',
  base: {
    inlineSize: '32px', blockSize: '2px', borderRadius: '2px', margin: 'clamp(28px, 4vw, 44px) auto 24px',
    background: 'token(colors.border.default)',
  },
});

// The previous, share, next and report controls. The "about" pages use them without a chapter end.
export const chapterEndTools = defineRecipe({
  className: 'chapter-end-tools',
  base: {
    '& .chapter-end-actions': {
      display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateAreas: '"previous share next"',
      alignItems: 'start', gap: '6px', marginBlockStart: '24px',
    },
    '& .chapter-end-prev': { gridArea: 'previous', justifySelf: 'start' },
    '& .chapter-end-share': { gridArea: 'share', justifySelf: 'center', cursor: 'pointer' },
    '& .chapter-end-next': { gridArea: 'next', justifySelf: 'end' },
    '& .chapter-end-actions :is(a, button)': {
      display: 'inline-flex', maxInlineSize: '100%', minBlockSize: touch,
      alignItems: 'center', justifyContent: 'center', gap: '.2em', padding: '6px 8px',
      border: hairline,
      borderRadius: 'token(radii.shape.card)', color: 'token(colors.fg.link)', background: 'transparent',
      textDecoration: 'none', textAlign: 'center', font: '550 token(fontSizes.ui.footnote)/1.3 token(fonts.ui)',
    },
    '& .chapter-end-actions :is(a, button):hover': { textDecoration: 'underline' },
    '& .chapter-end-meta': {
      display: 'flex', alignItems: 'baseline', justifyContent: 'center', flexWrap: 'wrap', gap: '0 8px',
      marginBlockStart: '12px',
    },
    '& .chapter-edition-line, & .chapter-end-meta > .reader-report-trigger': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.caption)/1.4 token(fonts.ui)',
      textAlign: 'center',
    },
    '& .chapter-edition-line': { margin: 0 },
    '& .chapter-end-meta > .reader-report-trigger': {
      minBlockSize: touch, paddingInline: 0, border: 0, background: 'transparent',
      textDecoration: 'underline',
    },
    '& .chapter-end-meta-dot': { color: 'token(colors.fg.muted)' },
    '@media (scripting: none)': {
      '& .chapter-end-actions .chapter-end-share, & .chapter-end-meta > .reader-report-trigger, & .chapter-end-meta-dot': {
        display: 'none',
      },
    },
  },
});

export const chapterEnd = defineRecipe({
  className: 'chapter-end',
  base: {
    '.chapter-layout &#reader-chapter-end': { scrollMarginBlockStart: 'calc(var(--reader-sticky-header) + 1rem)' },
    display: 'block', marginBlockStart: '24px', paddingBlockStart: '14px', borderBlockStart: hairline,
    '& .chapter-next': {
      display: 'flex', flexDirection: 'column', alignItems: 'start', gap: '6px', textDecoration: 'none',
      color: 'token(colors.fg.default)', minWidth: 0,
    },
    '& .chapter-next :is(.chapter-next-label, .chapter-next-excerpt, .chapter-next-availability)': { margin: 0 },
    '& .chapter-next-label': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.caption)/1.4 token(fonts.ui)',
    },
    '& .chapter-next-title': {
      fontFamily: 'token(fonts.readingEnglish)', fontSize: 'clamp(1.125rem, 2vw, 1.375rem)', lineHeight: '1.38',
    },
    '[data-reader-locale="zh"] & .chapter-next-title': { fontFamily: 'token(fonts.readingChinese)' },
    '& :is(.chapter-next-excerpt, .chapter-next-availability)': {
      fontFamily: 'token(fonts.readingEnglish)', fontSize: 'token(fontSizes.ui.label)', lineHeight: '1.55',
      color: 'token(colors.fg.muted)',
    },
    '[data-reader-locale="zh"] & :is(.chapter-next-excerpt, .chapter-next-availability)': {
      fontFamily: 'token(fonts.readingChinese)',
    },
    '& .chapter-next:is(:hover, :focus-visible) .chapter-next-title': { textDecoration: 'underline' },
    '& .section-copy-status': { font: 'token(fontSizes.ui.footnote)/1.4 token(fonts.ui)' },
    '& .section-copy-status:empty': { margin: 0 },
    '&[data-volume-one] > .chapter-end-next': {
      display: 'inline-flex', alignItems: 'center', minHeight: '48px', marginTop: '24px', padding: '10px 28px',
      borderRadius: '14px', background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
      font: '600 1rem/1.4 token(fonts.ui)', textDecoration: 'none',
    },
    '& .chapter-work-actions': {
      display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateAreas: '"previous share report"',
      alignItems: 'center', gap: '6px',
      borderTop: hairline, marginTop: '24px',
    },
    '& .chapter-work-actions .chapter-end-meta': { gridArea: 'report', justifySelf: 'end', margin: 0 },
    '& .chapter-work-actions > :is(.chapter-end-prev, .chapter-end-share), & .chapter-work-actions .chapter-end-meta > .reader-report-trigger': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minHeight: touch, minWidth: touch, maxWidth: '100%',
      padding: '4px 0', border: 0, borderRadius: 0, color: 'token(colors.fg.link)', background: 'none',
      font: '550 token(fontSizes.ui.subhead)/1.4 token(fonts.ui)', textDecoration: 'none', textAlign: 'center',
      whiteSpace: 'normal', overflowWrap: 'anywhere',
    },
    '@media (scripting: none)': {
      '& .chapter-work-actions > .chapter-end-share, & .chapter-work-actions .chapter-end-meta': { display: 'none' },
    },
    '& .chapter-work-actions .chapter-end-prev > [aria-hidden]': {
      margin: '0 .2em 0 0', color: 'inherit', font: 'inherit',
    },
    '&[data-volume-one] :is(.chapter-end-next, .chapter-end-prev, .chapter-end-share, .reader-report-trigger):is(:hover, :focus-visible)': {
      textDecoration: 'underline',
    },
    '@media (width < 600px), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      // The enhanced reader already has a primary action in the bottom dock.
      '.chapter-layout[data-enhanced="true"] &[data-volume-one] > .chapter-end-next': {
        padding: '4px 0', background: 'none', color: 'token(colors.fg.link)', marginTop: '8px',
      },
      // Keep the preview link and keyboard target. Changing the page height when
      // the dock switches modes would look like a reverse scroll at the bottom.
      '.chapter-layout[data-enhanced="true"]:has(.reader-end-go) &[data-volume-one] > .chapter-end-next:not(:focus)': {
        position: 'absolute', clipPath: 'inset(50%)', width: '1px', height: '1px', minHeight: 0, padding: 0,
        margin: 0, overflow: 'hidden',
      },
    },
    '& .chapter-next:is(.study-route-next, :has(.study-rejoined-label))': {
      borderRadius: 'token(radii.shape.panel)', padding: '16px', minHeight: '119px', gap: '14px',
      background: 'token(colors.bg.subtle)',
    },
    '& :is(.study-route-next .chapter-next-label, .study-rejoined-label)': {
      color: 'token(colors.fg.link)', fontSize: 'token(fontSizes.ui.footnote)',
    },
    '& .study-route-next:focus-visible': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.fg.link)', outlineOffset: '2px',
    },
  },
});
