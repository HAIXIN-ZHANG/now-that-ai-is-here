import { defineRecipe } from '@pandacss/dev';
import { bookOutline } from './entrance-recipes.ts';
import { easing, elevation, frameSides, hairline, layer, motion, mouse, openingPicture, phone, pointer, radius, tablet, textLink, touch, uiAt, wide } from './foundations.ts';

// The Chinese home page. Accepted design: Figma page 1381:2. Its colours are colors.home in tokens.ts, on the ground of landingPalette.
const serif = `700 var(--size)/var(--line) token(fonts.heading)`;
const sans = `700 var(--size)/var(--line) token(fonts.ui)`;
const brush = `400 var(--size)/var(--line) "Home Brush", token(fonts.heading)`;
const home = (name: string) => `token(colors.home.${name})`;
const faces = { read: serif, practice: sans, shelf: brush } as const;
const order = ['read', 'practice', 'shelf'] as const;
const looks = ['life', 'work', 'guide', 'first', 'aiCode', 'backEnd', 'aiApp', 'yearZero', 'cat', 'doom', 'sock', 'wood', 'island', 'winter', 'print', 'egg', 'office', 'copy', 'basement', 'porcelain', 'dawn', 'market', 'cement', 'village', 'soy', 'blackboard'] as const;
/** The same rule for several names. */
const each = <T extends string>(names: readonly T[], rule: (name: T) => [string, object]) => Object.fromEntries(names.map(rule)) as object;
/** How long a chosen name takes to grow, and the marble to roll under it. */
const grow = '420ms', roll = '600ms';

// The chosen name is large and the other two are small. A Chinese character is as wide as its size, so the marble's
// place follows from the sizes alone.
const headline = {
  '& .landing-opening': { '--big': '5.75rem', '--small': '2.625rem', '--gap': '2.75rem', [tablet]: { '--big': 'min(5.75rem, 9.6vw)', '--small': 'min(2.625rem, 4.6vw)', '--gap': 'min(2.75rem, 4vw)' }, [phone]: { '--big': 'min(2.625rem, 13vw)', '--small': 'min(1.25rem, 6.4vw)', '--gap': 'min(1.25rem, 5.1vw)' } },
  '& .home-head': {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 27.5rem)', alignItems: 'end', columnGap: '32px', paddingInline: frameSides, paddingTop: '50px',
    [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', paddingTop: '24px' },
    '& > h1': { gridColumn: '1 / -1' },
    '& .resume-card': { marginBottom: '56px', [phone]: { margin: '8px 0 0' } },
  },
  '& h1': { font: '700 2.5rem/1.35 token(fonts.heading)', [phone]: { fontSize: 'min(1.5625rem, 8vw)', lineHeight: 1.36 } },
  '& .home-tabs': {
    position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 'var(--gap)', minWidth: 0, margin: 0, padding: '0 0 44px', border: 0, whiteSpace: 'nowrap',
    height: 'calc(var(--big) * 1.3 + 34px)', [phone]: { paddingBottom: '30px', height: 'calc(var(--big) * 1.3 + 36px)' },
    '& label': {
      // The names are small to look at and large to touch.
      position: 'relative', display: 'block', cursor: 'pointer', color: home('text.tabRest'), borderRadius: 'token(radii.shape.control)',
      '--size': 'var(--small)', '--line': 1.3, marginBottom: '12px', [phone]: { marginBottom: '5px' },
      '&::after': { content: '""', position: 'absolute', inset: '-10px calc(var(--gap) / -2)', minHeight: touch },
      '& > span': { display: 'block' },
      '&:has(:checked)': { '--size': 'var(--big)', color: 'token(colors.fg.default)', marginBottom: 0 },
      [pointer]: { '&:hover': { color: 'token(colors.fg.default)' } },
      '&:has(:focus-visible)': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px' },
      [motion]: { transition: `font-size ${grow} ${easing.settle}, margin ${grow} ${easing.settle}, color 200ms` },
    },
    ...each(order, id => [`& label[data-of="${id}"]`, { font: faces[id] }]),
    // The brush is drawn smaller than its box.
    '& label[data-of="shelf"] > span': { fontSize: '1.08em', lineHeight: 1.2, marginInline: '-.04em' },
    '& input': { position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, opacity: 0, cursor: 'pointer' },
  },
  '& .home-marble': {
    '--ball': '22px', position: 'absolute', bottom: '10px', insetInlineStart: 0, width: 'var(--ball)', height: 'var(--ball)', overflow: 'visible',
    '--centre': 'calc(var(--big) * 1.5)', translate: 'calc(var(--centre) - 50%) 0', rotate: 'var(--turned, 0deg)',
    [phone]: { '--ball': '14px', bottom: '8px' },
    [motion]: { transition: `translate ${roll} ${easing.settle}, rotate ${roll} ${easing.settle}` },
    '& circle': { fill: 'url(#home-marble)' },
    '& path': { fill: 'none', stroke: home('text.onColour'), strokeOpacity: .72, strokeWidth: 1.6, strokeLinecap: 'round' },
    '& stop': { stopColor: home('marble.lit'), '&:nth-of-type(2)': { stopColor: home('marble.body') }, '&:nth-of-type(3)': { stopColor: home('marble.shade') } },
  },
  '& .home-tabs:has([value="practice"]:checked) .home-marble': { '--centre': 'calc(var(--big) * 1.5 + var(--small) * 3 + var(--gap))', '--turned': '140deg' },
  '& .home-tabs:has([value="shelf"]:checked) .home-marble': { '--centre': 'calc(var(--big) * 1.5 + var(--small) * 6 + var(--gap) * 2)', '--turned': '250deg' },
} as const;

const banners = {
  // Without JavaScript the choice still works, because the styles read it from the radio button.
  '& .home-banners': { position: 'relative', display: 'none' },
  ...each(order, id => [`& .landing-opening:has([value="${id}"]:checked) .home-banners[data-of="${id}"]`, { display: 'block' }]),
  '& .home-banners > ul': {
    // The covers stand out at the top, and a scrolling box would cut them off there.
    display: 'flex', gap: '20px', overflowX: 'auto', overscrollBehaviorX: 'contain', scrollbarWidth: 'none', padding: `58px ${frameSides} 30px`,
    scrollSnapType: 'x proximity', scrollPaddingInline: frameSides, [phone]: { gap: '12px', padding: `40px ${frameSides} 22px` },
    '& > li': { flex: 'none', scrollSnapAlign: 'start' },
    [motion]: { scrollBehavior: 'smooth' },
  },
  '& .home-banner': {
    container: 'banner / inline-size', position: 'relative', display: 'flex', flexDirection: 'column', width: 'min(46.25rem, 82vw)', minHeight: '20.625rem', height: '100%', padding: '36px 40px 32px',
    borderRadius: '32px', textDecoration: 'none', background: home('make.ground'), color: home('text.onColour'),
    [phone]: { width: 'min(19.375rem, 100vw - 44px)', minHeight: '13.375rem', padding: '18px 20px 17px', borderRadius: radius.large },
    '& > small': { font: uiAt('1rem', '1.5'), [phone]: { fontSize: '.8125rem', lineHeight: 1.54 } },
    '& > strong': { '--size': '2.25rem', '--line': 1.417, font: serif, marginTop: '10px', [phone]: { '--size': '1.3125rem', '--line': 1.43, marginTop: '6px' }, '& > span': { display: 'block' } },
    '& > b': { font: uiAt('1.0625rem', '1.53', 700), marginTop: 'auto', paddingTop: '12px', [phone]: { fontSize: '.9375rem', lineHeight: 1.47 } },
    '& > :is(small, strong, b)': { position: 'relative', zIndex: layer.raised },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
    [motion]: { transition: 'scale 160ms ease-out', '&:active': { scale: '.985' } },
  },
  '& .home-banners[data-of="practice"] strong': { font: sans },
  '& .home-banner[data-brush] > strong': { '--size': '2.5rem', '--line': 1.275, font: brush, [phone]: { '--size': '1.5rem', '--line': 1.25 } },
  ...each(looks, look => [`& .home-banner[data-look="${look}"]`, { background: home(`banner.${look}.ground`), color: home(`banner.${look}.ink`) }]),
  '& .home-banner-cover': {
    position: 'absolute', top: '-24px', insetInlineEnd: '46px', width: '14.125rem', rotate: '4deg', borderRadius: '3px 8px 8px 3px', boxShadow: elevation.leaningBook,
    [phone]: { top: '-30px', insetInlineEnd: '14px', width: '7.25rem' },
    '& > img': { display: 'block', width: '100%', height: 'auto', borderRadius: 'inherit' },
    [motion]: { transition: `rotate 420ms ${easing.settle}, translate 420ms ${easing.settle}` },
  },
  '& .home-banner-model': { ...openingPicture, position: 'absolute', insetInlineEnd: '-10px', bottom: '14px', width: '23.75rem', [phone]: { insetInlineEnd: '-16px', bottom: '12px', width: '11.875rem' } },
  '@container banner (width < 18.5rem)': { '& .home-banner-cover': { width: '5.5rem', insetInlineEnd: '12px' } },
  // With very large text the words take the whole banner. The picture only repeats them.
  '@container banner (width < 16rem)': { '& :is(.home-banner-cover, .home-banner-model)': { display: 'none' } },
  [pointer]: { [motion]: { '& .home-banner:hover .home-banner-cover': { rotate: '1deg', translate: '0 -6px' } } },
  // Only for a mouse, which has nothing to slide with, and only where there is more on that side.
  '& .home-slide': {
    display: 'none', position: 'absolute', zIndex: layer.above, top: 'calc(50% - 8px)', placeItems: 'center', width: '48px', height: '48px', padding: 0, border: 0, borderRadius: 'token(radii.full)', cursor: 'pointer',
    background: 'token(colors.bg.surface)', color: 'token(colors.fg.default)', boxShadow: elevation.window, opacity: 0, visibility: 'hidden',
    '& svg': { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
    '&[data-side="before"]': { insetInlineStart: '20px' }, '&[data-side="after"]': { insetInlineEnd: '20px' },
    [mouse]: { display: 'grid' }, [motion]: { transition: 'opacity 160ms' },
  },
  // A screen reader finds the arrow without a mouse over the row, so it is there and only not seen.
  '& .home-banners[data-more~="before"] [data-side="before"], & .home-banners[data-more~="after"] [data-side="after"]': { visibility: 'visible' },
  '& .home-banners:is(:hover, :focus-within) .home-slide': { opacity: 1 },
  '@media screen and (prefers-reduced-motion: no-preference)': {
    '& .landing-opening[data-chosen] .home-banners li': {
      animation: `banner-in 520ms ${easing.settle} backwards`, '&:nth-child(2)': { animationDelay: '60ms' }, '&:nth-child(n + 3)': { animationDelay: '120ms' },
    },
  },
} as const;

const days = Array.from({ length: 31 }, (_, i) => `& > [data-day="${i}"] > [data-line="${i}"]`).join(', ') as '& [data-line]';
const line = {
  '& .home-line': {
    display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: '34px', padding: `54px ${frameSides} 84px`, [phone]: { columnGap: '16px', padding: `28px ${frameSides} 48px` },
    '& h2': { writingMode: 'vertical-rl', justifySelf: 'start', alignSelf: 'start', paddingTop: '10px', color: 'token(colors.fg.muted)', font: uiAt('.9375rem', '1.1'), letterSpacing: '.42em', whiteSpace: 'nowrap', [phone]: { paddingTop: '5px', fontSize: '.8125rem', letterSpacing: '.36em' } },
    '& figure': { display: 'none', margin: 0 }, [days]: { display: 'block' },
    '& blockquote': {
      margin: 0, font: '700 2.75rem/1.5 token(fonts.heading)', textWrap: 'balance', '& span': { display: 'inline-block' },
      [tablet]: { fontSize: '2.125rem' }, [phone]: { fontSize: 'min(1.5rem, 7.2vw)', lineHeight: 1.54 },
    },
    '& figcaption': { marginTop: '14px', color: 'token(colors.fg.muted)', font: uiAt('1.0625rem', '1.65'), [phone]: { marginTop: '8px', fontSize: '.875rem', lineHeight: 2 }, '& a': { ...textLink, display: 'inline-block', color: 'token(colors.fg.link)' } },
  },
} as const;

const parts = {
  '& .landing-panel': {
    // A link to a part puts its title right below the header.
    scrollMarginTop: 'calc(8px - var(--top))', padding: `var(--top) ${frameSides} var(--bottom)`,
  },
  '& .home-part-head': {
    display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '14px 24px', [phone]: { display: 'block' },
    '& h2': { '--size': '3.75rem', '--line': 1.2, font: serif, [phone]: { '--size': 'min(2.625rem, 14vw)', '--line': 1.24 } },
    '& p': { marginTop: '8px', color: 'token(colors.fg.muted)', font: uiAt('1.1875rem', '1.58'), textWrap: 'pretty', [phone]: { fontSize: '1rem', lineHeight: 1.625 } },
  },
  '& #practice h2': { font: sans },
  '& #shelf h2': { '--size': '4.125rem', font: brush, [phone]: { '--size': 'min(2.875rem, 15vw)' } },
  '& .landing-actions': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 18px' },
} as const;

const books = {
  '& .home-read': { '--top': '76px', '--bottom': '72px', background: home('read.ground'), [phone]: { '--top': '44px', '--bottom': '42px' } },
  '& .landing-books > ul': {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', columnGap: '24px', marginTop: '44px', [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', rowGap: '26px', marginTop: '26px' },
  },
  // On wide screens an open outline takes the row below all three books. On phones it follows its own book.
  '& .landing-books li': { [wide]: { display: 'contents' } },
  '& .landing-book': {
    position: 'relative', display: 'flex', alignItems: 'flex-end', gap: '24px', [wide]: { gridRow: 1 }, [tablet]: { flexDirection: 'column', alignItems: 'flex-start', gap: '20px' }, [phone]: { alignItems: 'center', gap: '20px' },
    '& > div': { flex: 1, minWidth: 0 },
    '& small': { display: 'block', color: home('read.muted'), font: uiAt('.9375rem', '1.6'), [phone]: { fontSize: '.875rem', lineHeight: 1.7 } },
    '& h3': { margin: '4px 0 6px', font: '700 1.4375rem/1.48 token(fonts.heading)', [phone]: { margin: '4px 0 2px', fontSize: '1.25rem', lineHeight: 1.5 }, '& span': { display: 'inline-block' } },
    '& h3 a': {
      color: 'inherit', textDecoration: 'none', [pointer]: { '&:hover': { textDecoration: 'underline', textDecorationThickness: '1px', textUnderlineOffset: '4px' } },
      // One link per book: the title, with its target stretched over the cover.
      '&::after': { content: '""', position: 'absolute', zIndex: layer.raised, insetInlineStart: 0, bottom: 0, width: 'var(--cover)', aspectRatio: '740 / 1050', [tablet]: { bottom: 'auto', top: 0 }, [phone]: { bottom: 'auto', top: 'calc(50% - var(--cover) * .7095)' } },
    },
    '& .landing-actions > :is(small, .v4-home-restart)': { flexBasis: '100%' },
    '@media (scripting: none)': { '& .landing-actions button': { display: 'none' } },
  },
  '& .landing-books': { '--cover': '9.375rem', '@media (min-width: 768px) and (max-width: 1240px)': { '--cover': '8rem' }, [phone]: { '--cover': 'min(7rem, 34vw)' } },
  '& .landing-cover': {
    flex: 'none', position: 'relative', display: 'block', width: 'var(--cover)', borderRadius: '3px 8px 8px 3px', overflow: 'hidden', boxShadow: elevation.leaningBook,
    '& img': { display: 'block', width: '100%', height: 'auto' },
    [motion]: { transition: `translate 420ms ${easing.settle}` },
  },
  '& .landing-book:has(h3 a:is(:hover, :focus-visible)) .landing-cover': { translate: '0 -6px' },
  '& .home-start': { ...textLink, display: 'inline-flex', alignItems: 'center', minHeight: touch, color: 'token(colors.fg.link)', font: uiAt('1.0625rem', '1.53', 700), [phone]: { fontSize: '1rem', lineHeight: 1.625 } },
  ...bookOutline,
  '& .shelf-outline': { gridColumn: '1 / -1', marginTop: '24px', [wide]: { gridRow: 2, marginTop: '40px' }, '& small': { font: uiAt('token(fontSizes.ui.label)', '1.5') } },
  '& .shelf-outline > div:last-child': {
    ...bookOutline['& .shelf-outline > div:last-child'],
    // About four and a half rows on phones and eight and a half on wide screens. The outline then measures its own rows.
    '--limit': 'max(200px, 12.5rem)', maxHeight: 'var(--outline-height, var(--limit))', [wide]: { '--limit': '23.5rem' },
  },
} as const;

const make = {
  '& .home-make': {
    '--top': '60px', '--bottom': '52px', position: 'relative', margin: `108px ${frameSides} 0`, paddingInline: '60px', borderRadius: radius.panel, background: home('make.ground'), color: home('text.onColour'),
    '--colors-fg-default': home('text.onColour'), '--colors-fg-muted': home('make.muted'), '--colors-fg-link': home('make.link'), '--colors-focus-ring': home('text.onColour'),
    [tablet]: { paddingInline: '40px' }, [phone]: { '--top': '118px', '--bottom': '34px', margin: '70px 0 0', paddingInline: frameSides, borderRadius: radius.panelCompact },
    '& .home-part-head p': { color: home('make.muted') },
    '& .landing-actions': { marginTop: '34px', gap: '8px 24px', [phone]: { marginTop: '24px' } },
    '& .landing-actions .side-link': { fontSize: '1rem' },
    '& .landing-place': { marginTop: '34px', '& small': { display: 'block', color: home('make.muted'), font: uiAt('1rem', '1.7') }, '& strong': { font: uiAt('1.25rem', '1.45', 700) }, '& + .landing-actions': { marginTop: '16px' } },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
  },
  // Three models stand on the card's upper edge.
  '& .home-models img': {
    position: 'absolute', height: 'auto', pointerEvents: 'none', width: '180px', right: '370px', top: '76px',
    '&:nth-child(2)': { width: '220px', right: '-10px', top: '40px' }, '&:nth-child(3)': { width: '330px', right: '150px', top: '-64px' },
    [tablet]: { width: '104px', right: '228px', top: '70px', '&:nth-child(2)': { width: '128px', right: '-4px', top: '36px' }, '&:nth-child(3)': { width: '200px', right: '84px', top: '-40px' } },
    [phone]: {
      width: '104px', right: 'auto', left: 'calc(50% - 185px)', top: '10px',
      '&:nth-child(2)': { width: '128px', right: 'auto', left: 'calc(50% + 67px)', top: '-2px' }, '&:nth-child(3)': { width: '200px', right: 'auto', left: 'calc(50% - 101px)', top: '-46px' },
    },
  },
  '& .landing-directions': {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', columnGap: '45px', marginTop: '84px', [tablet]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginTop: '56px' }, [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', marginTop: '22px' },
    '& > li': { borderTop: `1px solid ${home('make.line')}`, paddingBlock: '2px' },
    '& a': {
      display: 'flex', alignItems: 'center', gap: '4px 14px', minHeight: '62px', marginInline: '-12px', paddingInline: '12px', color: 'inherit', textDecoration: 'none', borderRadius: radius.menu, [phone]: { minHeight: '51px' },
      '&:focus-visible': { outlineOffset: '-2px' }, '&:active': { background: home('make.line') }, [pointer]: { '&:hover': { background: 'color-mix(in srgb, token(colors.home.make.line) 55%, transparent)' } },
      // Very large text on a phone.
      '@container page (width < 18rem)': { flexWrap: 'wrap', paddingBlock: '6px', '& > span': { order: 1, flexBasis: '100%' }, '& > b': { marginInlineStart: 'auto' } },
    },
    '& h3': { flex: 'none', font: uiAt('1.25rem', '1.4', 700), [phone]: { fontSize: '1.125rem' } },
    '& a > span': { flex: 1, minWidth: 0, color: home('make.muted'), font: uiAt('.9375rem', '1.45'), [phone]: { fontSize: '.875rem' } },
    '& b': { color: home('make.count'), font: uiAt('1.3125rem', '1.4', 300), [phone]: { fontSize: '1.125rem' } },
  },
} as const;

const write = {
  '& .home-write': {
    '--top': '104px', '--bottom': '90px', [phone]: { '--top': '54px', '--bottom': '46px' },
    '& .home-part-head > a': { flex: 'none', [phone]: { marginTop: '14px' } },
  },
  '& .home-ledge': {
    display: 'flex', overflowX: 'auto', overscrollBehaviorX: 'contain', scrollbarWidth: 'none', margin: '30px -12px 0', padding: '14px 12px 2px',
    [phone]: { margin: '10px calc(-1 * token(spacing.frame.side)) 0', padding: '14px token(spacing.frame.side) 2px' },
    '& > li': { flex: '1 0 16rem', minWidth: 0, maxWidth: '300px', '--width': '82.7%', '&:nth-child(4n + 2)': { '--width': '74.7%' }, '&:nth-child(4n)': { '--width': '77.3%' }, [phone]: { flex: '0 0 9.75rem', '&&': { '--width': '8.625rem' } } },
    '& a': { display: 'block', height: '100%', color: 'inherit', textDecoration: 'none', borderRadius: radius.menu, '&:focus-visible': { outlineOffset: '-2px' } },
    '& .home-standing': { display: 'flex', alignItems: 'flex-end', height: '364px', paddingInlineStart: '26px', borderBottom: `12px solid ${home('write.ledge')}`, '@media (min-width: 768px) and (max-width: 1240px)': { height: '330px' }, [phone]: { height: 'calc(8.625rem * 1.421 + 9px)', paddingInlineStart: '8px', borderBottomWidth: '9px' } },
    '& li:first-child .home-standing': { borderEndStartRadius: '4px' }, '& li:last-child .home-standing': { borderEndEndRadius: '4px' },
    '& .book-cover': { width: 'var(--width)', boxShadow: elevation.ledgeBook, [motion]: { transition: `translate 420ms ${easing.settle}` } },
    [pointer]: { '& a:hover .book-cover': { translate: '0 -5px' } },
    '& :is(h3, small)': { display: 'block', marginInline: '26px 12px', [phone]: { marginInline: '8px 6px' } },
    '& h3': { marginTop: '18px', font: '700 1.25rem/1.5 token(fonts.heading)', textWrap: 'balance', '&[data-reading-font]': { fontFamily: 'var(--face)' }, [phone]: { marginTop: '12px', fontSize: '1rem', lineHeight: 1.625 } },
    '& small': { color: 'token(colors.fg.muted)', font: uiAt('.9375rem', '1.6'), [phone]: { fontSize: '.8125rem', lineHeight: 1.62 } },
  },
} as const;

const news = {
  '& .home-news': {
    '--top': '12px', '--bottom': '100px', scrollMarginTop: '8px', display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', columnGap: '40px',
    [tablet]: { gridTemplateColumns: '180px minmax(0, 1fr)', columnGap: '20px' }, [phone]: { '--top': '4px', '--bottom': '54px', display: 'block' },
    '& .home-part-head': { display: 'block', [phone]: { marginBottom: '14px' } },
    '& .home-part-head h2': { '--size': '2.125rem', '--line': 1.35, [phone]: { '--size': '1.6875rem', '--line': 1.4 } },
    '& .side-link': { fontSize: '1rem' },
  },
  '& .landing-updates': {
    '& > li': { display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr)', columnGap: '20px', borderTop: `1px solid ${home('line.day')}`, paddingBlock: '20px', [tablet]: { gridTemplateColumns: '118px minmax(0, 1fr)', columnGap: '8px' }, [phone]: { gridTemplateColumns: '5.625rem minmax(0, 1fr)', columnGap: '8px', paddingBlock: '14px' }, '@container page (width < 18rem)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
    '& time': { whiteSpace: 'nowrap', font: uiAt('.875rem', '1', 500), [phone]: { fontSize: '.6875rem' }, '& b': { font: '700 2.75rem/1.36 token(fonts.heading)', [tablet]: { fontSize: '2rem' }, [phone]: { fontSize: '1.6875rem', lineHeight: 1.63 } } },
    '& a': {
      display: 'flex', alignItems: 'center', gap: '14px', minHeight: '64px', marginInline: '-10px', padding: '6px 10px', color: 'inherit', textDecoration: 'none', borderRadius: radius.menu, [phone]: { minHeight: '56px' },
      [pointer]: { '&:hover': { background: 'token(colors.state.hover)' } }, '&:active': { background: 'token(colors.state.pressed)' }, '&:focus-visible': { outlineOffset: '-2px' },
    },
    '& .home-update-picture': { flex: 'none', display: 'flex', justifyContent: 'center', alignSelf: 'flex-start', width: '60px', '& > img': { width: '58px', height: 'auto' }, '& > :is([data-book]:not([data-book=""]), .book-cover)': { width: '48px', borderRadius: '3px', [phone]: { width: '38px' } }, [phone]: { width: '46px', '& > img': { width: '46px' } } },
    '& a > div': { minWidth: 0 },
    '& h3': { font: uiAt('1.1875rem', '1.47', 700), [phone]: { fontSize: '1rem', lineHeight: 1.56 } },
    '& small': { display: 'block', color: 'token(colors.fg.muted)', font: uiAt('.9375rem', '1.6'), textWrap: 'pretty', [phone]: { fontSize: '.875rem', lineHeight: 1.5 } },
  },
} as const;

export const homePage = defineRecipe({
  className: 'home-page',
  base: {
    '--face': 'token(fonts.readingChinese)', '--hair': hairline, background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)',
    '& .landing-body': { container: 'page / inline-size', overflow: 'clip', overflowWrap: 'anywhere', lineBreak: 'strict', '& :where(h1, h2, h3, p, ul, ol)': { margin: 0, padding: 0 }, '& :where(ul, ol)': { listStyle: 'none' } },
    // On a narrow window the headline does the work of the header's second row.
    '@media (max-width: 43.99rem)': { '& .v4-home-bar': { '--names': '0px' }, '& .v4-home-sections': { display: 'none' } },
    ...headline, ...banners, ...line, ...parts, ...books, ...make, ...write, ...news,
    '@media (prefers-reduced-motion: no-preference)': {
      '& [data-arrive="waiting"]': { opacity: 0, transform: 'translateY(18px)' },
      '& [data-arrive="arrived"]': { transition: `opacity 700ms ${easing.settle}, transform 700ms ${easing.settle}` },
    },
  },
});
