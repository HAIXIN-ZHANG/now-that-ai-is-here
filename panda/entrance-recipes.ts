import { defineRecipe } from '@pandacss/dev';
import { alsoHovered, colourChange, current, currentTint, elevation, frameSides, hairline, layer, onSubtle, openingRow, pointer, radius, ringInside, size, textLink, tinted, tool, touch } from './foundations.ts';

// Pages a reader passes through before a chapter: home, bookshelf, part openers and the book map.

// A book's outline opens in place on both bookshelves.
export const outlineButton = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  minWidth: 'min(72px,100%)', border: 'none', background: 'transparent',
  padding: 0, gap: '7px', color: 'token(colors.fg.link)',
  font: '600 token(fontSizes.ui.label)/1.4 token(fonts.ui)', cursor: 'pointer', ...textLink,
} as const;
export const bookOutline = {
  '& .shelf-outline': { gridColumn: '1 / -1' },
  '& .shelf-outline > div:first-child': { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  // With large text the line beside it wraps, never the word on the button.
  '& .shelf-outline > div:first-child > button': { flex: 'none', whiteSpace: 'nowrap' },
  '& .shelf-outline > div:last-child': {
    maxHeight: 'max(176px,11rem)', overflow: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'thin',
    containerType: 'inline-size', display: 'grid', rowGap: '5px', marginInline: '-12px', paddingBlock: '3px 2px',
  },
  '& .shelf-outline a': {
    display: 'grid', gridTemplateColumns: 'var(--label, 1.75rem) 1fr auto', alignItems: 'center', gap: '10px',
    ...openingRow, marginInline: 0, color: 'inherit',
    font: '400 token(fontSizes.ui.subhead)/1.6 var(--face)',
    // The line between two rows, clear of both.
    '&::before': { content: '""', position: 'absolute', inset: '-3px 12px auto', borderTop: 'var(--hair)' },
  },
  '& .shelf-outline a:has(.shelf-draft)': { gridTemplateColumns: 'var(--label, 1.75rem) 1fr auto auto' },
  // The column holds a number or two Chinese characters. A word such as Preface takes the room it needs,
  // and a line of its own where large text would leave its title only a few letters wide.
  '& .shelf-outline a[data-word]': { '--label': 'max-content', '@container (max-width: 16.5rem)': { rowGap: 0, gridTemplateColumns: '1fr auto' } },
  '& .shelf-outline a[data-word]:has(.shelf-draft)': { '@container (max-width: 16.5rem)': { gridTemplateColumns: '1fr auto auto' } },
  '& .shelf-outline a[data-word] small:first-child': { whiteSpace: 'nowrap', '@container (max-width: 16.5rem)': { gridColumn: '1 / -1' } },
  '& .shelf-outline a span': { color: 'token(colors.fg.link)' },
} as const;

// The header holds one row from this width on. Below it the sections take a second row, which scrolls away while the
// first one stays. The width counts in rem, so larger text gets two rows on a wider screen.
const oneRow = '44rem';
const sectionRow = 'max(44px, 2rem)';
const rowAlone = 'max(60px, 2.75rem)', rowAboveSections = 'max(56px, 2.25rem)';
/** The height of the row that stays at the top of the window, for what has to stop below it. */
export const firstHeaderRow = `clamp(${rowAboveSections}, (100vw - ${oneRow}) * 9999, ${rowAlone})`;

/** Every page's header except a chapter's. */
export const landingHeader = defineRecipe({
  className: 'v4-home-bar',
  base: {
    // Three names with large text take two lines on a phone. This is the window they need for one: their letters, then the room around them.
    '--one-line': '0px',
    '&:has(.v4-home-sections a:nth-child(3))': { '--one-line': 'calc(13rem + 40px + 2 * token(spacing.frame.side))', '&:lang(zh)': { '--one-line': 'calc(8.5rem + 40px + 2 * token(spacing.frame.side))' } },
    '--names': `clamp(${sectionRow}, (var(--one-line) - 100vw) * 9999, 2 * ${sectionRow})`,
    // The second row's height, or 0 where there is one row. A container cannot ask about itself, so this reads the window.
    '--second': `clamp(0px, (${oneRow} - 100vw) * 9999, var(--names))`,
    position: 'sticky', top: 'calc(-1 * var(--second))', zIndex: layer.siteHeader, container: 'home-bar / inline-size',
    font: '500 1rem/1.375 token(fonts.ui)', borderBottom: hairline,
    // On phones the second row is shared out. A wider window with large text keeps its names together.
    '--share': 1, '@media (min-width: 768px)': { '--share': 0 },
    // A section reached with the keyboard after scrolling must not stay hidden behind the first row.
    '&:has(.v4-home-sections :focus-visible)': { top: 0 },
    'html:has(&)': { scrollPaddingTop: 'max(72px, 3rem)' },
    '& .v4-home-row': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', gridTemplateRows: rowAlone, alignItems: 'center',
      paddingInline: frameSides,
      // The first row's ground, out to both edges of the window. A page may have another colour behind it.
      '&::before': {
        content: '""', gridArea: '1 / 1 / 2 / -1', alignSelf: 'stretch', marginInline: 'calc(50% - 50cqw)', background: 'token(colors.bg.canvas)',
        '@supports (backdrop-filter: blur(20px))': {
          background: 'color-mix(in srgb, token(colors.bg.canvas) 92%, transparent)', backdropFilter: 'blur(20px)',
        },
        '@media (prefers-reduced-transparency: reduce), (forced-colors: active)': { background: 'token(colors.bg.canvas)', backdropFilter: 'none' },
      },
      '& > *': { gridRow: 1, zIndex: layer.raised },
    },
    '& :is(.v4-home-brand, .v4-home-language, .v4-home-sections a)': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'inherit', textDecoration: 'none', whiteSpace: 'nowrap',
    },
    // Names and tools: 36px for a mouse, with air above and below. The line under the current name lies on the header's own.
    '& :is(.v4-home-sections a, .v4-home-language, .search-trigger, .appearance-trigger)': tool,
    // The name shows only where it fits on one line beside its mark. Otherwise it wraps below the box and is clipped.
    '& .v4-home-brand': {
      gridColumn: 1, justifySelf: 'start', maxWidth: '100%', flexWrap: 'wrap', alignContent: 'flex-start', gap: '0 9px', minWidth: touch,
      height: `max(${touch}, 1.4em)`, overflow: 'clip',
    },
    // The drawing stays centred in its taller box, which fills the first line.
    '& .v4-home-mark': {
      width: 'max(28px, 1.75rem)', height: '100%', flex: 'none', fill: 'token(colors.onAccent)',
      '& rect': { fill: 'token(colors.accent.default)' },
      '& path + path': { opacity: .62 },
    },
    '& .v4-home-sections': {
      gridColumn: 2, alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: '8px',
      '& a': {
        paddingInline: '12px',
        '& span': { display: 'inline-flex', alignItems: 'center' },
        '&[aria-current]': {
          position: 'relative', background: 'none', fontWeight: 600,
          // The mark does not depend on colour. It is as wide as the name and stands at the foot of the row.
          '& span::after': { content: '""', position: 'absolute', insetInline: '12px', bottom: `calc((${size.tool} - ${rowAlone}) / 2)`, borderBottom: '2px solid', borderRadius: '2px' },
        },
      },
    },
    // The last letters end on the same line as the content below.
    '& .v4-home-tools': { gridColumn: 3, justifySelf: 'end', display: 'flex', alignItems: 'center', gap: '4px', marginInlineEnd: '-10px' },
    '& .v4-home-language': { justifyContent: 'center', paddingInline: '10px' },
    // Both triggers get their whole appearance here, not from the action recipe.
    '& :is(.search-trigger, .appearance-trigger)': {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      width: 'max-content', flexShrink: 0, padding: 0, border: 'none',
      color: 'inherit', background: 'transparent', font: 'inherit', whiteSpace: 'nowrap', cursor: 'pointer',
    },
    '& .search-trigger-icon': { width: 'max(20px, 1.25rem)', height: 'max(20px, 1.25rem)' },
    '& .appearance-trigger svg': { display: 'none' },
    '& .appearance-trigger::after': { content: '"Aa"', font: '600 1.1875rem/1 token(fonts.ui)' },
    '& .search-trigger-label': { display: 'none' },
    '& :is(a, button):focus-visible': { outlineOffset: '-2px', '@media (forced-colors: active)': { outlineColor: 'Highlight' } },
    [`& .appearance-control:has(:popover-open) .appearance-trigger${alsoHovered}`]: { ...current, fontWeight: 'inherit' },
    '@media (scripting: none)': { '& .search-trigger, & .appearance-control': { display: 'none' } },
    [`@container home-bar (width < ${oneRow})`]: {
      '& .v4-home-row': {
        gridTemplateColumns: 'minmax(0, 1fr) auto', gridTemplateRows: `${rowAboveSections} minmax(var(--names), auto)`, fontSize: '.9375rem',
        // The first row stays at the top of the window and slides over the second.
        '& > :not(.v4-home-sections), &::before': { position: 'sticky', top: 0 },
        '&::before': { zIndex: layer.raised },
        '& > :not(.v4-home-sections)': { zIndex: layer.above },
      },
      '& .v4-home-brand': { columnGap: '8px' },
      '& .v4-home-mark': { width: 'max(24px, 1.5rem)' },
      '& .v4-home-tools': { gridColumn: 2, gap: 0 },
      '& .v4-home-sections': {
        gridArea: '2 / 1 / 3 / -1', zIndex: 'auto', flexWrap: 'wrap', gap: 0, marginInline: '-10px', background: 'token(colors.bg.canvas)',
        '& a': { flex: 'var(--share) 1 auto', justifyContent: 'center', minHeight: sectionRow, paddingInline: '10px', whiteSpace: 'normal', '&[aria-current] span': { position: 'relative', alignSelf: 'stretch', '&::after': { insetInline: 0, bottom: 0 } } },
      },
    },
    '@container home-bar (width >= 64rem)': {
      '& .search-trigger-label': { display: 'inline' },
      '& .search-trigger': { paddingInline: '10px' },
    },
    '@container home-bar (width < 11rem)': { '& .v4-home-sections': { marginInline: 0, gap: '0 4px', '& a': { paddingInline: '1px' } } },
    [`@container home-bar (${oneRow} <= width < 64rem)`]: { '& .v4-home-sections': { gap: '4px' } },
  },
});

// The saved place, wherever a reader can pick it up again. The colours behind the glass come from each cover.
export const resumeCard = defineRecipe({
  className: 'resume-card',
  base: {
    overflow: 'hidden', display: 'flex', alignItems: 'center', gap: '12px',
    width: '100%', minWidth: 0, minHeight: '88px', padding: '12px 6px 12px 18px', borderRadius: radius.large,
    background: 'token(colors.bg.surface)', color: 'token(colors.fg.default)', textDecoration: 'none',
    boxShadow: elevation.card, transition: colourChange,
    [pointer]: { '&:hover:not(:active)': { background: tinted('hover', 'token(colors.bg.surface)') } }, '&:active': { background: tinted('pressed', 'token(colors.bg.surface)') },
    '&:has(.resume-picture)': { paddingInlineStart: '14px' },
    '& .resume-picture': { flex: 'none', display: 'block', minWidth: '53px' },
    '& .resume-picture > img': { display: 'block', width: '53px', height: 'auto', borderRadius: '4px', boxShadow: elevation.updateCover },
    '& .resume-picture > .book-cover': { width: '53px', boxShadow: elevation.updateCover },
    '& .resume-model': {
      display: 'grid', placeItems: 'center', width: '76px', height: '76px', borderRadius: '16px', background: 'token(colors.bg.inset)',
      '& img': { width: '68px', height: 'auto' },
    },
    '& .resume-text': { display: 'grid', gap: '2px', flex: 1, minWidth: 0, overflowWrap: 'anywhere', textAlign: 'start' },
    '& :is(.resume-place, .resume-note)': {
      color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .resume-place': { textWrap: 'pretty' },
    '& .resume-note': { fontWeight: 400 },
    '& b': { font: 'inherit' },
    '& strong': {
      font: '700 1.125rem/1.45 token(fonts.readingChinese)', textWrap: 'pretty',
      '&:lang(en)': { fontFamily: 'token(fonts.readingEnglish)', fontWeight: 600, lineHeight: 1.35 },
    },
    '& .resume-go': {
      display: 'grid', placeItems: 'center', flex: 'none', width: touch, height: touch, color: 'token(colors.fg.link)',
    },
    '& .resume-go svg': { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
    '@media (min-width: 600px)': {
      gap: '18px', padding: '12px 10px 12px 24px',
      '&:has(.resume-picture)': { paddingInlineStart: '18px' },
      '& strong': { fontSize: '1.25rem', lineHeight: 1.4 },
    },
  },
});

export const readingRestart = defineRecipe({
  className: 'v4-home-restart',
  base: {
    display: 'grid', placeItems: 'center', width: 'max-content',
    paddingInline: '8px', marginInline: 'auto', color: 'token(colors.fg.link)',
    font: '600 1rem/1.3 token(fonts.ui)', ...textLink,
    maxWidth: '100%', overflowWrap: 'anywhere',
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
      '--side': '16px', isolation: 'isolate', position: 'relative', minWidth: 0, padding: '18px var(--side) 8px', borderRadius: 'token(radii.shape.panel)', ...onSubtle,
      background: 'token(colors.bg.subtle)',
    },
    // The first four regions answer a request. The rest keep the whole site running.
    '& .volume-map-layer[data-layer="5"]': { marginTop: '25px' },
    '& .volume-map-layer[data-layer="5"]::before': {
      content: '""', position: 'absolute', inset: '-18px 0 auto',
      borderTop: '1px dashed token(colors.border.default)',
    },
    '& .volume-layer-tint': {
      position: 'absolute', inset: 0, borderRadius: 'inherit', zIndex: layer.behind, pointerEvents: 'none',
      visibility: 'hidden', background: currentTint,
    },
    '& .volume-map-layer[data-chosen] .volume-layer-tint': { visibility: 'visible' },
    '& .volume-map-layers:not(:has([data-chosen])) .volume-map-layer:is([data-current], :has(:target))': {
      backgroundImage: `linear-gradient(${currentTint} 0 0)`,
    },
    '& .volume-map-layer[data-chosen] .volume-layer-label, & .volume-map-layers:not(:has([data-chosen])) .volume-map-layer:is([data-current], :has(:target)) .volume-layer-label': {
      color: 'token(colors.fg.current)',
    },
    '& .volume-layer-label': { margin: 0, overflowWrap: 'anywhere', font: '700 1.125rem/1.45 var(--map-face)' },
    '& :is(.volume-layer-description, small)': {
      margin: '2px 0 0', color: 'token(colors.fg.muted)', font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .volume-map-layer a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'baseline', columnGap: '12px',
      minHeight: touch, paddingBlock: '12px', scrollMarginBlockStart: '80px', borderTop: hairline, color: 'inherit',
      textDecoration: 'none', touchAction: 'manipulation', transition: colourChange,
      // The tint reaches the edges of the layer.
      marginInline: 'calc(-1 * var(--side))', paddingInline: 'var(--side)', ...ringInside,
      [pointer]: { '&:hover:not(:active)': { background: 'token(colors.state.hover)' } }, '&:active': { background: 'token(colors.state.pressed)' },
    },
    '& .volume-layer-description + a': { marginTop: '14px' },
    '& .volume-map-layer a:is(:focus-visible, :target, [aria-current]) .volume-map-question': {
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
      '& .volume-map-layer': { '--side': '22px' },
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
      display: 'inline-flex', alignItems: 'center', gap: '.35em', marginTop: '10px', color: 'token(colors.fg.link)',
      font: '500 token(fontSizes.ui.subhead)/1.45 token(fonts.ui)', ...textLink,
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
  base: { display: 'inline-flex', alignItems: 'center', color: 'token(colors.fg.link)', ...textLink },
});
