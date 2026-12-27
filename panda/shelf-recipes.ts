import { defineRecipe } from '@pandacss/dev';
import { easing, elevation, hairline, layer, radius, scrim, shelfCover, touch } from './foundations.ts';

// The shelf 随便写. Figma page 1239:2, the version 3 frames.
const reading = 'token(fonts.readingChinese)';
const heading = `"Vibe Heading Serif", ${reading}`;

/** A shelf book's front. The width comes from its place. The height is fixed by the shape, so nothing moves while a page loads. */
export const bookCover = defineRecipe({
  className: 'book-cover',
  base: {
    position: 'relative', display: 'block', width: '100%', aspectRatio: '240 / 341', overflow: 'hidden', borderRadius: '2px 5px 5px 2px',
    // Paper grain and the fold beside the spine lie over a drawn cover and over a picture alike.
    '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: 'inherit', background: `${shelfCover.spine}, ${shelfCover.grain}`, pointerEvents: 'none' },
    '& > :is(svg, img)': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
    '& .cover-title': { fontFamily: heading, fontWeight: 700, '&[data-reading-font]': { fontFamily: reading } },
    '& .cover-author': { fontFamily: 'token(fonts.ui)', fontWeight: 500 },
  },
});

const muted = 'token(colors.fg.muted)';
const link = 'token(colors.fg.link)';
const phone = '@media (max-width: 767px)';
const tablet = '@media (min-width: 768px) and (max-width: 1100px)';
const motion = '@media (prefers-reduced-motion: no-preference)';
const pointer = '@media (hover: hover)';
const clamp = (lines: number) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' }) as const;
const plainButton = { padding: 0, border: 0, background: 'none', color: 'inherit', cursor: 'pointer' } as const;
const ring = { '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px' } } as const;
const drawn = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// Shared by the page and by the sheet, which the browser draws outside the page's own box.
const choices = {
  '& .shelf-segments': {
    display: 'inline-flex', maxWidth: '100%', padding: '4px', borderRadius: 'token(radii.full)', background: 'token(colors.panel.groove)', boxShadow: elevation.groove,
    '& button': {
      ...plainButton, ...ring, flex: '1 1 auto', minWidth: '4.5rem', minHeight: touch, padding: '8px 14px', borderRadius: 'token(radii.full)', color: muted,
      font: '500 1rem/1.5 token(fonts.ui)', textAlign: 'center',
      [pointer]: { '&:hover': { color: 'token(colors.fg.default)' } },
      '&[aria-pressed=true]': {
        color: 'token(colors.fg.default)', background: 'token(colors.panel.raised)', boxShadow: elevation.raisedOption, fontWeight: 700,
        '@media (forced-colors: active)': { outline: '2px solid Highlight' },
      },
      '&:active': { color: 'token(colors.fg.default)' },
      [motion]: { transition: 'color 200ms, background-color 200ms, box-shadow 200ms' },
    },
    [phone]: { display: 'flex', '& button': { minWidth: 0, paddingInline: '4px' } },
  },
  '& .shelf-text-button': { ...plainButton, ...ring, minHeight: touch, color: link, font: '500 1rem/1.5 token(fonts.ui)', textDecoration: 'none', whiteSpace: 'nowrap', '&:is(a)': { display: 'inline-flex', alignItems: 'center', gap: '6px' }, '&:hover': { textDecoration: 'underline' } },
  '& :is(.shelf-chip, .shelf-sheet-opening button) svg': { ...drawn, flex: 'none' },
} as const;

const opening = {
  '& .shelf-body': {
    maxWidth: '1240px', width: '100%', marginInline: 'auto', padding: '0 max(20px, env(safe-area-inset-left)) 56px', overflowWrap: 'anywhere', lineBreak: 'strict',
    [phone]: { padding: '0 max(10px, env(safe-area-inset-left)) 21px' },
    '& :where(h1, h2, h3, p, ul, ol)': { margin: 0, padding: 0 }, '& :where(ul, ol)': { listStyle: 'none' },
  },
  '& .shelf-opening': {
    padding: '48px 0 28px', textAlign: 'center', [phone]: { padding: '44px 0 30px' },
    '& h1': { font: `700 4.25rem/1.32 ${heading}`, letterSpacing: '-.015em', [phone]: { fontSize: '2.5rem', lineHeight: 1.25 } },
    '& p': { marginTop: '10px', color: muted, font: '400 1.25rem/1.6 token(fonts.ui)', textWrap: 'balance', [phone]: { fontSize: '1.125rem' } },
    '& p span': { display: 'inline-block' },
  },
  '& .shelf-find': { display: 'grid', justifyItems: 'center', gap: '14px', marginBottom: '18px', [phone]: { justifyItems: 'stretch', gap: '10px', marginBottom: '16px' } },
  '& .shelf-search': {
    position: 'relative', width: 'min(640px, 100%)', color: 'token(colors.fg.default)',
    '& input': {
      appearance: 'none', width: '100%', minHeight: '52px', padding: '10px 52px', border: 0, borderRadius: 'token(radii.full)', background: 'token(colors.bg.surface)',
      boxShadow: elevation.searchField, color: 'inherit', font: '400 1.0625rem/1.5 token(fonts.ui)', ...ring,
      '&::placeholder': { color: muted, opacity: 1 }, '&::-webkit-search-cancel-button': { display: 'none' },
      '@media (forced-colors: active)': { border: '1px solid FieldText' },
    },
    '& .shelf-search-icon': {
      position: 'absolute', insetBlock: 0, insetInlineStart: '18px', marginBlock: 'auto', width: '24px', height: '24px', background: 'currentColor',
      maskPosition: 'center', maskRepeat: 'no-repeat', maskSize: 'contain', pointerEvents: 'none',
    },
    '& button': {
      ...plainButton, ...ring, position: 'absolute', insetBlock: 0, insetInlineEnd: '4px', display: 'grid', placeItems: 'center', width: touch, height: touch, marginBlock: 'auto',
      borderRadius: 'token(radii.full)', '& circle': { fill: muted }, '& path': { ...drawn, stroke: 'token(colors.bg.surface)', strokeWidth: 1.8 },
    },
  },
  // Without a script nothing here can answer, and the page lists every book instead.
  '@media (scripting: none)': { '& :is(.shelf-find, .shelf-toolbar, .shelf-more-button, .shelf-more > p, .shelf-actions > button)': { display: 'none' } },
} as const;

const toolbar = {
  '& .shelf-toolbar': {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 22px', marginBottom: '22px', font: '500 .9375rem/1.6 token(fonts.ui)',
    [phone]: { marginBottom: '14px', columnGap: '12px' },
    // Nothing found: the answer and the ways out stand above a line.
    '&[data-none]': { paddingBottom: '8px', borderBottom: hairline, marginBottom: '9px', [phone]: { paddingBottom: '10px', marginBottom: '12px' } },
  },
  '& .shelf-answer': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '18px', minHeight: touch, minWidth: 0, [phone]: { columnGap: '12px' } },
  '& .shelf-count': { outline: 'none', '&:is(p)': { color: muted, fontWeight: 400 }, '&:is(h2)': { font: `700 1.25rem/1.5 ${reading}` } },
  '& .shelf-ways': { display: 'flex', flexWrap: 'wrap', columnGap: '28px', marginInlineStart: 'auto', [phone]: { flexBasis: '100%', columnGap: '24px', marginInlineStart: 0 } },
  '& .shelf-chosen': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '10px', [phone]: { order: 1, flexBasis: '100%' } },
  '& .shelf-chip': {
    ...plainButton, minHeight: touch, font: '500 .9375rem/1.5 token(fonts.ui)',
    '& > span': { display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '36px', padding: '5px 12px 5px 14px', borderRadius: 'token(radii.full)', background: 'token(colors.bg.subtle)' },
    '& svg': { color: muted }, '&[data-chosen]': { color: link, '& svg': { color: 'inherit' } },
    '&:focus-visible': { outline: 'none', '& > span': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px' } },
    [pointer]: { '&:hover > span': { background: 'token(colors.panel.groove)' } },
    [motion]: { '& > span': { transition: 'transform 160ms, background-color 200ms' }, '&:active > span': { transform: 'scale(.96)' } },
  },
  '& .shelf-menus': { display: 'flex', flexWrap: 'wrap', columnGap: '32px', marginInlineStart: 'auto', [phone]: { display: 'none' } },
  '& .shelf-sheet-control': { display: 'none', marginInlineStart: 'auto', [phone]: { display: 'block' } },
  '& .shelf-menu': {
    position: 'relative',
    '& summary': {
      ...ring, display: 'flex', alignItems: 'center', minHeight: touch, cursor: 'pointer', listStyle: 'none', borderRadius: 'token(radii.sm)', whiteSpace: 'nowrap',
      '&::-webkit-details-marker': { display: 'none' }, '& svg': { ...drawn, flex: 'none' }, [pointer]: { '&:hover': { color: link } },
    },
    '&[data-chosen] summary': { color: link },
    '&[open] summary svg': { transform: 'rotate(180deg)' },
    [motion]: { '& summary svg': { transition: `transform 240ms ${easing.settle}` } },
    '& ul': {
      position: 'absolute', zIndex: layer.openMenu, top: 'calc(100% + 2px)', insetInlineStart: '-14px', minWidth: '180px', maxHeight: 'min(60vh, 26rem)', overflow: 'auto', overscrollBehavior: 'contain',
      padding: '6px', borderRadius: '18px', background: 'token(colors.bg.surface)', boxShadow: elevation.choiceMenu,
      '@media (forced-colors: active)': { border: '1px solid CanvasText' },
      [motion]: { transformOrigin: 'top', animation: `shelf-menu 200ms ${easing.settle}` },
    },
    '&[data-end] ul': { insetInline: 'auto -14px' },
    '& li button': {
      ...plainButton, ...ring, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto 16px', alignItems: 'center', gap: '12px', width: '100%', minHeight: touch, padding: '8px 14px',
      borderRadius: '12px', textAlign: 'start', font: '500 1rem/1.5 token(fonts.ui)',
      '& small': { gridColumn: 2, color: muted, font: '400 .875rem/1.5 token(fonts.ui)', fontVariantNumeric: 'tabular-nums' },
      '& svg': { ...drawn, gridColumn: 3, strokeWidth: 1.9, color: link, visibility: 'hidden' },
      '&[aria-pressed=true]': { background: 'token(colors.bg.subtle)', '& svg': { visibility: 'visible' } },
      [pointer]: { '&:hover': { background: 'token(colors.bg.subtle)' } },
    },
  },
} as const;

const facts = {
  '& .shelf-title': {
    font: `700 1.25rem/1.45 ${heading}`, '&[data-reading-font]': { fontFamily: reading },
    '& a': { color: 'inherit', textDecoration: 'none' },
  },
  '& mark': { background: 'none', color: link },
  '& .shelf-line': { color: muted, font: '400 .9375rem/1.6 token(fonts.ui)', textWrap: 'pretty' },
  '& .shelf-facts': {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', columnGap: '8px', alignItems: 'baseline', color: muted, font: '400 .9375rem/1.6 token(fonts.ui)',
    '& .shelf-length': { display: 'inline-block' },
  },
  '& .shelf-ongoing': {
    display: 'inline-block', marginInlineEnd: '4px', padding: '1px 6px', borderRadius: '5px', color: link, background: 'color-mix(in srgb, token(colors.accent.default) 12%, transparent)',
    font: '500 .8125rem/1.54 token(fonts.ui)', whiteSpace: 'nowrap',
  },
  '& .shelf-language': { gridColumn: 2, gridRow: 1, font: '500 .875rem/1.6 token(fonts.ui)', whiteSpace: 'nowrap' },
} as const;

// A row's first book carries the ledge for the whole row, so a short row has a full one too.
const perRow = (columns: number) => ({
  '& .shelf-books': { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` },
  [`& .shelf-books > li:nth-child(${columns}n + 1) .shelf-standing::before`]: { display: 'block' },
});

const ledges = {
  '& .shelf-panel': {
    padding: '20px 66px 56px', borderRadius: radius.panel, background: 'token(colors.bg.surface)', boxShadow: elevation.panel,
    '--gap': '52px', '--over': '34px', [tablet]: { paddingInline: '36px', '--gap': '32px', '--over': '20px' },
    [phone]: { padding: '8px 24px 40px', borderRadius: radius.panelCompact, '--gap': '18px', '--over': '14px' },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
    '&:not(:has(.shelf-toolbar))': { paddingTop: '72px', [phone]: { paddingTop: '44px' } },
  },
  '& .shelf-rows': { container: 'shelf / inline-size' },
  '& .shelf-books': { display: 'grid', columnGap: 'var(--gap)', rowGap: '52px', [phone]: { rowGap: '30px' } },
  // The smallest width a card can be read at decides, and it grows with the reader's own text size.
  '@container shelf (width < 13rem)': perRow(1),
  '@container shelf (13rem <= width < 35rem)': perRow(2),
  '@container shelf (35rem <= width < 54rem)': perRow(3),
  '@container shelf (width >= 54rem)': perRow(4),
  '& .shelf-books > li': { position: 'relative', minWidth: 0 },
  '& .shelf-standing': {
    position: 'relative', display: 'block', marginBottom: '28px', [phone]: { marginBottom: '20px' },
    '&::before': {
      content: '""', position: 'absolute', display: 'none', top: '100%', insetInlineStart: 'calc(var(--over) * -1)', width: 'calc(100cqw + 2 * var(--over))', height: '8px', borderRadius: '3px',
      background: shelfCover.ledge, [phone]: { height: '6px' }, '@media (forced-colors: active)': { borderTop: '2px solid CanvasText' },
    },
    // The shade under the book, on the ledge.
    '&::after': { content: '""', position: 'absolute', inset: 'auto 3px -4px', height: '5px', background: 'token(colors.panel.bookShade)', filter: 'blur(2px)' },
    '& .book-cover': { zIndex: layer.raised, boxShadow: shelfCover.contact },
  },
  '& .shelf-books .shelf-title': { ...clamp(2), textWrap: 'balance', [phone]: { ...clamp(3), fontSize: '1.0625rem', lineHeight: 1.47 } },
  // The one link of a book covers its cover and its lines.
  '& .shelf-books .shelf-title a::after': { content: '""', position: 'absolute', inset: 0, zIndex: layer.above, borderRadius: '6px' },
  '& .shelf-books .shelf-title a:focus-visible': { outline: 'none', '&::after': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '6px' } },
  '& .shelf-books .shelf-line': { ...clamp(3), marginTop: '6px' },
  '& .shelf-books .shelf-facts': { marginTop: '6px' },
  [phone]: {
    '& .shelf-books :is(.shelf-line, .shelf-facts)': { marginTop: '4px', fontSize: '.875rem', lineHeight: 1.5 },
    '& .shelf-books .shelf-facts[data-ongoing] .shelf-length': { display: 'block', marginTop: '4px' },
    '& .shelf-books .shelf-language': { fontSize: '.8125rem' },
    // On a cover this small the name could not be read.
    '& .shelf-books .cover-author': { display: 'none' },
  },
  [pointer]: { '& .shelf-books > li:hover .shelf-title': { color: link } },
  '@media (prefers-reduced-motion: no-preference)': {
    '& .shelf-books .book-cover': { transition: `transform 420ms ${easing.settle}, box-shadow 420ms ${easing.settle}`, transformOrigin: 'bottom' },
    '& .shelf-books .shelf-title': { transition: 'color 200ms' },
    '& .shelf-books > li:active .book-cover': { transform: 'scale(.985)', transitionDuration: '120ms' },
    '@media (hover: hover)': { '& .shelf-books > li:hover:not(:active) .book-cover': { transform: 'translateY(-7px)', boxShadow: elevation.standingBook } },
  },
  '& .shelf-more': {
    display: 'grid', justifyItems: 'center', gap: '10px', marginTop: '56px', [phone]: { marginTop: '36px' },
    '& > p': { color: muted, font: '400 .9375rem/1.6 token(fonts.ui)', [phone]: { fontSize: '.875rem' } },
    '& li a': { display: 'inline-block', paddingBlock: '9px', color: link, font: '500 1rem/1.6 token(fonts.ui)' },
  },
  '& .shelf-more-button': {
    ...plainButton, ...ring, minHeight: '52px', padding: '10px 28px', borderRadius: 'token(radii.full)', color: link, background: 'token(colors.bg.surface)', boxShadow: elevation.lightCapsule,
    font: '600 1.0625rem/1.6 token(fonts.ui)', '@media (forced-colors: active)': { border: '1px solid ButtonText' },
    [pointer]: { '&:hover': { background: 'token(colors.bg.subtle)' } },
    [motion]: { transition: `transform 380ms ${easing.spring}, background-color 200ms`, '@media (hover: hover)': { '&:hover': { transform: 'translateY(-2px)' } }, '&:active': { transform: 'scale(.96)', transitionDuration: '100ms' } },
  },
  '& .shelf-near > h2, & .shelf-beside h2': { font: `700 1.375rem/1.45 ${heading}`, '&[data-reading-font]': { fontFamily: reading } },
  '& .shelf-near > h2': { marginBottom: '16px' },
} as const;

// One, two or three books: larger covers in the middle of one ledge.
const wide = '@media (min-width: 768px)';
const few = {
  [wide]: {
    '& .shelf-rows[data-few]': { '--card': '264px', '--space': '84px', [tablet]: { '--space': '40px', '--card': 'min(264px, (100cqw - 80px) / 3)' } },
    '& .shelf-rows[data-few="2"]': { '--total': 'calc(2 * var(--card) + var(--space))' }, '& .shelf-rows[data-few="3"]': { '--total': 'calc(3 * var(--card) + 2 * var(--space))' },
    '& .shelf-rows[data-few="2"] .shelf-books': { gridTemplateColumns: 'repeat(2, var(--card))' }, '& .shelf-rows[data-few="3"] .shelf-books': { gridTemplateColumns: 'repeat(3, var(--card))' },
    '& .shelf-rows[data-few] .shelf-books': { justifyContent: 'center', columnGap: 'var(--space)' },
    '& .shelf-rows[data-few] .shelf-books > li .shelf-standing::before': { display: 'none' },
    '& .shelf-rows[data-few] .shelf-books > li:first-child .shelf-standing::before': { display: 'block', insetInlineStart: 'calc((var(--total) - 100cqw) / 2 - var(--over))' },
  },
  // On a phone the newest of three stands alone, with its line. The other two share the next ledge.
  [phone]: {
    '& .shelf-rows[data-few="3"] .shelf-books > li:first-child': { gridColumn: '1 / -1', justifySelf: 'center', width: 'min(226px, 100%)', '& .shelf-standing::before': { insetInlineStart: 'calc(50% - 50cqw - var(--over))' } },
    '& .shelf-rows[data-few="3"] .shelf-books > li:nth-child(2) .shelf-standing::before': { display: 'block' },
    '& .shelf-rows[data-few="3"] .shelf-books > li:nth-child(3) .shelf-standing::before': { display: 'none' },
    '& .shelf-rows[data-few="3"] .shelf-books > li:first-child .cover-author': { display: 'revert' },
    '& .shelf-rows[data-few] .shelf-books > li:not(:first-child) .shelf-line, & .shelf-rows[data-few="2"] .shelf-line': { display: 'none' },
  },
  '& .shelf-only': {
    display: 'grid', justifyItems: 'center', textAlign: 'center', '& .shelf-standing': { width: 'min(288px, 100%)', marginBottom: '52px', [phone]: { width: 'min(226px, 100%)', marginBottom: '38px' } },
    '& .shelf-standing::before': { display: 'block', insetInlineStart: 'calc(50% - 50cqw - var(--over))' },
    '& .shelf-facts': { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', fontSize: '1.0625rem', [phone]: { fontSize: '1rem' } },
    '& .shelf-title': { marginTop: '8px', fontSize: '2.25rem', lineHeight: 1.39, textWrap: 'balance', [phone]: { fontSize: '1.75rem', lineHeight: 1.43 } },
    '& .shelf-line': { maxWidth: '36rem', marginTop: '8px', color: 'token(colors.fg.default)', font: `400 1.25rem/1.8 ${reading}`, textWrap: 'balance', [phone]: { fontSize: '1.125rem', lineHeight: 1.75 } },
  },
  '& .shelf-actions': {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '8px 28px', marginTop: '24px',
    '& .primary-action': { minHeight: '52px', borderRadius: 'token(radii.full)', font: '600 1.0625rem/1.4 token(fonts.ui)' },
    '& > small': { color: muted, font: '400 .9375rem/1.6 token(fonts.ui)' },
  },
  '& .shelf-chapters': {
    width: 'min(100%, 40rem)', marginTop: '16px', textAlign: 'start',
    '& a': {
      ...ring, display: 'grid', gridTemplateColumns: '2.25rem minmax(0, 1fr)', alignItems: 'baseline', minHeight: '56px', padding: '14px 0', borderTop: hairline, color: 'inherit', textDecoration: 'none',
      font: '500 1.0625rem/1.65 token(fonts.ui)', '&:hover': { color: link },
    },
    '& a > span:first-child': { color: muted, fontSize: '.9375rem', fontVariantNumeric: 'tabular-nums' },
    '& li:last-child a': { borderBottom: hairline },
  },
} as const;

const beside = {
  '& .shelf-beside': { marginTop: '56px', paddingInline: '66px', [tablet]: { paddingInline: '36px' }, [phone]: { marginTop: '36px', paddingInline: '24px' } },
  '& .shelf-beside-opening': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0 24px', marginBottom: '22px', [phone]: { marginBottom: '16px' } },
  '& .shelf-beside ul': {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 13rem), 1fr))', gap: '28px 24px', [phone]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '28px 18px' },
  },
  '& .shelf-beside li': { position: 'relative', display: 'flex', gap: '16px', minWidth: 0, [phone]: { flexDirection: 'column', gap: '10px' } },
  '& .shelf-beside li > div': { minWidth: 0 },
  '& .shelf-small-cover': { flex: 'none', width: '84px', '& .book-cover': { boxShadow: shelfCover.contact }, '& .cover-author': { display: 'none' } },
  '& .shelf-beside .shelf-title': {
    fontSize: '1rem', lineHeight: 1.5, textWrap: 'balance',
    '& a::after': { content: '""', position: 'absolute', inset: 0, zIndex: layer.raised }, '& a:hover': { color: link },
    '& a:focus-visible': { outline: 'none', '&::after': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '4px' } },
  },
  '& .shelf-beside .shelf-facts': { display: 'flex', flexWrap: 'wrap', columnGap: '8px', marginTop: '4px', fontSize: '.875rem', '& .shelf-ongoing': { marginInlineEnd: 0 } },
  '& .shelf-beside .shelf-line': { ...clamp(3), marginTop: '4px', fontSize: '.875rem', lineHeight: 1.5, textWrap: 'balance' },
} as const;

export const shelfPage = defineRecipe({
  className: 'shelf-page',
  base: {
    '--page-line': '1200px', background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)',
    ...choices, ...opening, ...toolbar, ...facts, ...ledges, ...beside,
    // The two layouts below have their own rules at the same widths, so they stay in a block of their own.
    '&': few,
  },
});

// A shelf book's own page, Figma 1255:3155 and 1266:5312. It shares the lines and small cards of the shelf.
export const shelfBook = defineRecipe({
  className: 'shelf-book',
  base: {
    // Two classes, because the shelf's own page has other measures for the same parts.
    '&.shelf-page': {
      background: 'token(colors.bg.surface)',
      '& .shelf-body': { maxWidth: '1048px', [tablet]: { paddingInline: '32px' }, [phone]: { paddingInline: 'max(20px, env(safe-area-inset-left))', paddingBottom: '40px' } },
      '& .shelf-beside': { marginTop: '64px', paddingInline: 0, [phone]: { marginTop: '44px' } },
      '& .shelf-beside .shelf-small-cover': { [phone]: { width: '96px' } },
      // Short lists after the first one share a row, so three books do not take three screens.
      '@media (min-width: 1101px)': {
        '& .shelf-groups': { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', columnGap: '24px' },
        '& .shelf-groups > *': { gridColumn: '1 / -1' },
        '& .shelf-groups > * + [data-books="1"]': { gridColumn: 'span 1', '& ul': { gridTemplateColumns: 'minmax(0, 1fr)' } },
        '& .shelf-groups > * + [data-books="2"]': { gridColumn: 'span 2', '& ul': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
      },
    },
    '& .shelf-back': {
      display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: '24px', paddingBlock: '18px 14px', [phone]: { paddingBlock: '8px' },
      '& a': { ...ring, display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: touch, color: link, font: '500 1rem/1.5 token(fonts.ui)', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    },
    '& .shelf-book-hero': {
      display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', columnGap: '80px', alignItems: 'start', [tablet]: { gridTemplateColumns: 'minmax(0, 220px) minmax(0, 1fr)', columnGap: '44px' },
      [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', rowGap: '28px' },
    },
    '& .shelf-book-cover': {
      '& .book-cover': { boxShadow: elevation.standingBook },
      // A tall window keeps the cover beside a long table of contents.
      [wide]: { '@media (min-height: 640px)': { position: 'sticky', top: '84px' } },
      [phone]: { width: 'min(220px, 100%)', marginInline: 'auto' },
    },
    '& .shelf-book-intro': {
      minWidth: 0, [wide]: { paddingTop: '28px' },
      '& > .shelf-facts': { fontSize: '.875rem' },
      '& h1': { marginTop: '10px', font: `700 2.875rem/1.26 ${heading}`, textWrap: 'balance', '&[data-reading-font]': { fontFamily: reading }, [tablet]: { fontSize: '2.375rem' }, [phone]: { fontSize: '2rem', lineHeight: 1.32 } },
      '& blockquote': { margin: '20px 0 0', paddingInlineStart: '16px', borderInlineStart: '2px solid token(colors.accent.default)', font: `400 1.1875rem/1.7 ${reading}`, textWrap: 'balance', [phone]: { marginTop: '16px', fontSize: '1.125rem' } },
      '&:lang(en) blockquote': { fontFamily: 'token(fonts.readingEnglish)' },
      '& .shelf-credit': { marginTop: '14px', color: muted, font: '400 .9375rem/1.6 token(fonts.ui)' },
      '& .shelf-tags': {
        display: 'flex', flexWrap: 'wrap', columnGap: '4px', marginTop: '10px', font: '400 .9375rem/1.6 token(fonts.ui)', color: muted,
        '& li': { display: 'flex', alignItems: 'center', minHeight: touch, '&:not(:has(a))': { minHeight: '32px', paddingInlineEnd: '14px' } },
        '& a': { ...ring, display: 'inline-flex', alignItems: 'center', minHeight: touch, minWidth: touch, paddingInlineEnd: '14px', color: 'inherit', textDecorationColor: 'token(colors.border.default)', textUnderlineOffset: '5px', '&:hover': { color: link } },
      },
      '& .shelf-actions': {
        justifyContent: 'start', marginTop: '14px', '& > .primary-action': { minWidth: '124px', [phone]: { width: '100%' } },
        '& > .resume-card': { maxWidth: '30rem' }, '& > :is(.withdrawn-place, .reading-restart)': { flexBasis: '100%', margin: 0 }, '& > .withdrawn-place': { padding: '12px' },
      },
      '& h2': { marginTop: '44px', font: `700 1.625rem/1.54 ${heading}`, [phone]: { marginTop: '36px', fontSize: '1.375rem' } },
      '& .shelf-chapters': { width: '100%', marginTop: '10px' },
      '& .shelf-state': { marginTop: '14px', color: muted, font: '400 .9375rem/1.6 token(fonts.ui)', textWrap: 'balance' },
    },
  },
});

// The newest books on the front page, Figma 1256:4362. One ledge carries them all. On a phone they slide along it.
export const homeShelf = defineRecipe({
  className: 'home-shelf',
  base: {
    '--ledge': '8px', '--out': '24px', position: 'relative', marginInline: 'calc(var(--out) * -1)', [phone]: { '--ledge': '6px', '--out': '20px' },
    '&::after': {
      content: '""', position: 'absolute', inset: 'auto 0 0', height: 'var(--ledge)', borderRadius: '3px', background: shelfCover.ledge, [phone]: { insetInline: '6px' },
      '@media (forced-colors: active)': { borderTop: '2px solid CanvasText' },
    },
    // The attribute makes this stronger than the page's own reset of lists.
    '& > ul[data-books]': {
      display: 'flex', justifyContent: 'center', gap: '36px', paddingInline: 'var(--out)', paddingBlock: '12px var(--ledge)', [tablet]: { gap: '20px' },
      // The first book starts at the page's edge, and the next one shows that there are more.
      [phone]: { gap: '18px', '&:not([data-books="1"])': { justifyContent: 'flex-start', overflowX: 'auto', overscrollBehaviorX: 'contain', scrollSnapType: 'x proximity', scrollPaddingInline: 'var(--out)', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } } },
    },
    '& li': { flex: '0 1 184px', minWidth: 0, [phone]: { flex: '0 0 min(232px, 72vw)', scrollSnapAlign: 'start' } },
    '& [data-books="1"] li': { flexBasis: '264px', [phone]: { flexBasis: '226px' } },
    '& a': { ...ring, position: 'relative', display: 'block', borderRadius: '5px' },
    '& .book-cover': { boxShadow: shelfCover.contact },
    [motion]: {
      '& .book-cover': { transition: `transform 420ms ${easing.settle}, box-shadow 420ms ${easing.settle}`, transformOrigin: 'bottom' },
      '& a:active .book-cover': { transform: 'scale(.985)', transitionDuration: '120ms' },
      '@media (hover: hover)': { '& a:hover:not(:active) .book-cover': { transform: 'translateY(-7px)', boxShadow: elevation.standingBook } },
    },
  },
});

// The filters of a phone, from the lower edge.
export const shelfSheet = defineRecipe({
  className: 'shelf-sheet',
  base: {
    position: 'fixed', inset: 'auto 0 0', width: '100%', maxWidth: 'none', maxHeight: 'calc(100dvh - 24px)', margin: 0, border: 0, borderRadius: radius.sheetTop,
    padding: '0 max(20px, env(safe-area-inset-left)) calc(24px + env(safe-area-inset-bottom))', overflow: 'auto', overscrollBehavior: 'contain',
    color: 'token(colors.fg.default)', background: 'token(colors.bg.surface)', boxShadow: elevation.readerSheet, font: '400 1rem/1.5 token(fonts.ui)',
    'html:has(&[open])': { overflow: 'hidden' },
    '&::backdrop': { background: scrim.readerSheet }, '&[data-closing=true]::backdrop': { opacity: 0 }, [motion]: { '&::backdrop': { transition: 'opacity 260ms' } },
    ...choices,
    '& .reader-sheet-grab': { display: 'grid', placeItems: 'start center', height: '20px', paddingTop: '10px', cursor: 'grab', touchAction: 'none', '& > span': { width: '36px', height: '5px', borderRadius: '3px', background: 'token(colors.border.default)' } },
    '& .shelf-sheet-opening': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', '& h2': { margin: 0, font: `700 1.375rem/1.45 ${reading}` },
      '& button': { ...plainButton, ...ring, display: 'grid', placeItems: 'center', width: touch, height: touch, marginInlineEnd: '-6px', borderRadius: 'token(radii.full)' },
      '& button > span': { display: 'grid', placeItems: 'center', width: '32px', height: '32px', borderRadius: 'token(radii.full)', background: 'token(colors.bg.subtle)' },
    },
    '& .shelf-sheet-part': { marginBottom: '22px', '& > small': { display: 'block', marginBottom: '10px', color: muted, font: '400 .875rem/1.43 token(fonts.ui)' } },
    '& .shelf-topics': {
      display: 'flex', flexWrap: 'wrap', gap: '10px',
      '& button': {
        ...plainButton, ...ring, minHeight: touch, minWidth: '68px', padding: '8px 18px', borderRadius: 'token(radii.full)', background: 'token(colors.bg.subtle)', color: muted, font: '500 1rem/1.5 token(fonts.ui)',
        '&[aria-pressed=true]': { color: link, background: 'color-mix(in srgb, token(colors.accent.default) 12%, transparent)', '@media (forced-colors: active)': { outline: '2px solid Highlight' } },
      },
    },
    '& .shelf-sheet-actions': {
      display: 'grid', gridTemplateColumns: '100px minmax(0, 1fr)', alignItems: 'center', '& .primary-action': { minHeight: '52px', borderRadius: 'token(radii.full)', font: '600 1.0625rem/1.5 token(fonts.ui)' },
      '& .shelf-text-button': { textAlign: 'center' },
    },
  },
});
