import { paperTones, readerAccents } from './reader-palettes.ts';

// Shared values that recipes use by name. Colours, type and spacing roles live in tokens.ts.
// These stay plain constants because several mix in the accent or border colour: a root-level
// CSS variable would resolve that colour before a chapter page applies its own palette.

export const touch = 'token(sizes.size.actionMin)';
export const hairline = 'token(borderWidths.stroke.subtle) solid token(colors.border.default)';
// The widths at which every page changes its layout, and what the reader's device can do.
export const phone = '@media (max-width: 767px)';
export const wide = '@media (min-width: 768px)';
export const tablet = '@media (min-width: 768px) and (max-width: 1100px)';
export const narrow = '@media (max-width: 1100px)';
export const motion = '@media (prefers-reduced-motion: no-preference)';
export const pointer = '@media (hover: hover)';
export const mouse = '@media (hover: hover) and (pointer: fine)';

/** Keeps content on the frame: 1200px wide in the middle, or the full width less the least space at the sides. */
export const frameSides = 'max(token(spacing.frame.side), (100% - token(sizes.size.frame)) / 2)';

// Controls. Their sizes, tints and shadows are tokens, which know a finger from a mouse and day from night. Accepted design: Figma 1368:2.
export const size = {
  contentsRow: 'token(sizes.control.contentsRow)', outlineRow: 'token(sizes.control.outlineRow)', row: 'token(sizes.control.row)', menuRow: 'token(sizes.control.menuRow)', cardRow: 'token(sizes.control.cardRow)',
  result: 'token(sizes.control.result)', sectionRow: 'token(sizes.control.sectionRow)', button: 'token(sizes.control.button)', openingButton: 'token(sizes.control.openingButton)',
  wideButton: 'token(sizes.control.wideButton)', tool: 'token(sizes.control.tool)', searchField: 'token(sizes.control.searchField)', choice: 'token(sizes.control.choice)',
  chip: 'token(sizes.control.chip)', link: 'token(sizes.control.link)',
} as const;
/** A colour changes in 120 ms, and nothing else moves with it. */
export const colourChange = 'color 120ms ease-out, background-color 120ms ease-out';

/** The keyboard's ring. global-styles.ts draws it around every control; a part that shows it somewhere else uses this. */
export const focusRing = { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px' } as const;
/** Inside its own box: a row, a header tool, and whatever stands in a part that cuts off what reaches past it. */
export const ringInside = { '&:focus-visible': { outlineOffset: '-2px' } } as const;

/** The tint of the state at hand, laid over a ground that is not transparent. */
export const tinted = (state: 'hover' | 'pressed', ground: string) => `color-mix(in srgb, token(colors.state.shade) token(opacity.state.${state}), ${ground})`;
/** Mixed where it is used, because a chapter page and the reader's own accent change the colour. */
export const currentTint = 'color-mix(in srgb, token(colors.accent.default) token(opacity.state.current), transparent)';
/** The place a reader is at, or the choice that holds. */
export const current = { color: 'token(colors.fg.current)', background: currentTint, fontWeight: 600 } as const;
/** For a part on bg.subtle, where words in the accent would fall below 4.5:1. */
export const onSubtle = { '--colors-fg-current': 'token(colors.fg.default)' } as const;
/** Under the pointer, pressed, and current. The current one has no other hover. */
export const states = (chosen = '[aria-current]') => ({
  transition: colourChange,
  [pointer]: { [`&:hover:not(:active, ${chosen})`]: { background: 'token(colors.state.hover)' } },
  [`&:active:not(${chosen})`]: { color: 'token(colors.fg.default)', background: 'token(colors.state.pressed)' },
  [`&:is(${chosen})`]: current,
}) as const;
/** After the name of a trigger that is current while its panel is open: with this, the pointer on it changes nothing. */
export const alsoHovered = ':is(*, :hover)';
/** Reaches past a control that looks lower than 44px. Rows with 4px between them meet in the middle: no dead line, and none lies over another. */
export const reach = (inset = '-2px 0') => ({ position: 'relative', '&::after': { content: '""', position: 'absolute', inset } }) as const;
export const rowGap = '4px';

/** A row on its own ground, with rowGap to the next one. A part adds its columns and its type. */
export const row = {
  ...reach(), ...states(), ...ringInside, minHeight: size.row, padding: '6px 12px', fontWeight: 400, borderRadius: 'token(radii.shape.control)', textDecoration: 'none',
} as const;
/** A row of a contents list beside a text. */
export const contentsRow = { ...row, minHeight: size.contentsRow, padding: '6px 8px' } as const;
/** A row of a card. A hairline keeps it from the next one, and the card cuts its corners. */
export const cardRow = { ...states(), ...ringInside, minHeight: size.cardRow, padding: '12px 16px', borderRadius: 0, textDecoration: 'none' } as const;
/** A row between hairlines on the page itself. Its tint reaches a little past the words, which keep their place. */
export const openingRow = { ...row, '&::after': { ...row['&::after'], inset: '-3px 0 -2px' }, marginInline: '-12px' } as const;
/** What stands around an openingRow: 2px on both sides of the hairline above it. */
export const openingRowPlace = { paddingBlock: '2px' } as const;

/** A name or an icon in a header. */
export const tool = { ...states(), ...ringInside, minWidth: size.tool, minHeight: size.tool, borderRadius: 'token(radii.shape.control)', textDecoration: 'none' } as const;

/** A search field. The part that shows it adds its place, its padding and its ground. */
export const searchInput = {
  appearance: 'none', display: 'block', width: '100%', minHeight: size.searchField, border: 0, borderRadius: 'token(radii.full)', color: 'inherit', font: '400 1rem/1.5 token(fonts.ui)',
  '&:focus-visible': { outlineOffset: '-1px' },
  '&::placeholder': { color: 'token(colors.fg.muted)', opacity: 1 }, '&::-webkit-search-cancel-button': { display: 'none' },
  '@media (forced-colors: active)': { border: '1px solid FieldText' },
} as const;
/** A title that is a link: 44px to touch, while the title keeps its own height. */
export const titleLink = {
  display: 'inline-block', paddingBlock: '9px', marginBlock: '-9px', borderRadius: 'token(radii.shape.control)', color: 'inherit', textDecoration: 'none',
  [pointer]: { '&:hover': { textDecoration: 'underline', textDecorationThickness: '1px', textUnderlineOffset: '4px' } },
} as const;
/** A link or button that is only words. While it is pressed the words turn dark, because the accent is too weak on that ground. */
export const textLink = {
  minHeight: size.link, textDecoration: 'none', borderRadius: 'token(radii.shape.control)', transition: colourChange,
  [pointer]: { '&:hover': { textDecoration: 'underline', textDecorationThickness: '1px', textUnderlineOffset: '4px' } },
  '&:active': { color: 'token(colors.fg.default)', background: 'token(colors.state.pressed)' },
} as const;

export const uiFont = (size: 'caption' | 'footnote' | 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;
/** The same typeface at a size that one page's drawing sets for itself. */
export const uiAt = (size: string, lineHeight: string, weight = 400) => `${weight} ${size}/${lineHeight} token(fonts.ui)`;

// Every shadow of a control or a surface, by what it stands on. The values are shadow tokens; those below them belong to books and to the slider.
export const elevation = {
  button: 'token(shadows.button.main)',
  quiet: 'token(shadows.button.quiet)',
  card: 'token(shadows.card)',
  window: 'token(shadows.window)',
  sheet: 'token(shadows.sheet)',
  groove: 'inset 0 1px 2px token(colors.panel.rim), 0 0 0 1px token(colors.panel.rim)',
  field: 'inset 0 0 0 1px token(colors.border.field)',
  sliderThumb: '0 1px 4px rgb(0 0 0 / .25)',
  shelfCover: '0 10px 24px rgb(20 31 61 / .14), 0 2px 5px rgb(20 31 61 / .08)',
  workPanel: 'inset 0 1px 0 rgb(255 255 255 / .12), 0 14px 28px -16px rgb(20 30 55 / .42)',
  message: '0 0 0 1px token(colors.panel.rim), 0 1px 3px token(colors.panel.rim)',
  standingBook: '0 1px 1px rgb(20 30 50 / .12), 0 18px 36px -16px rgb(20 30 50 / .4)',
  leaningBook: '-1px 22px 26px -14px rgb(16 24 40 / .6)',
  ledgeBook: '0 8px 14px -6px rgb(16 24 40 / .48)',
  updateCover: '0 1px 2px rgb(20 30 50 / .2), 0 10px 18px -8px rgb(20 30 50 / .45)',
} as const;

// The shade behind an open dialog.
export const scrim = {
  bookmarks: 'rgb(0 0 0 / .22)',
  readerSheet: 'rgb(0 0 0 / .23)',
  bottomSheet: 'rgb(0 0 0 / .24)',
  figure: 'rgb(0 0 0 / var(--figure-backdrop-opacity, .6))',
} as const;

// The capsule's faint sheen.
export const sheen = 'linear-gradient(rgb(255 255 255 / .08), transparent 75%)';

// The light on the upper half of a topic's dark panel.
export const panelSheen = 'linear-gradient(rgb(255 255 255 / .035), transparent 50%)';

// A mask for lines that go on below the edge.
export const moreBelow = 'linear-gradient(#000 25%, transparent)';

// Stacking order, lowest first. The first four order things inside one component.
export const layer = {
  behind: -1, raised: 1, above: 2, openMenu: 3,
  panel: 4, chrome: 5, siteHeader: 8, skipLink: 10,
} as const;

export const radius = { large: '24px', window: '20px', menu: '12px', sheetTop: '24px 24px 0 0', panel: '40px', panelCompact: '30px' } as const;

export const easing = {
  // The calm curve, which stops on its target.
  settle: 'cubic-bezier(.2,.8,.2,1)',
  // Side panels and the text column that makes room for them.
  glide: 'cubic-bezier(.25,.78,.28,1)',
  // Sheets and toasts, with a slight overshoot.
  arrive: 'cubic-bezier(.18,.86,.24,1.08)',
} as const;

// Previews in reading settings. A light paper swatch and every accent swatch show the colour
// they select. The dark paper swatches are lifted so four near-black pages can be told apart.
export const swatch = {
  tone: {
    white: '#fff',
    paper: paperTones.paper.base['bg-canvas'],
    mist: paperTones.mist.base['bg-canvas'],
    grey: paperTones.grey.base['bg-canvas'],
  },
  toneDark: { white: '#16181d', paper: '#2b251c', mist: '#1d2738', grey: '#303238' },
  accent: readerAccents,
  mode: { light: '#fff', dark: '#141416' },
  toneEdge: '#797b81',
  modeEdge: '#83858b',
} as const;

/** What a drawn page that lies down throws on the ground. */
export const lyingShade = 'rgb(38 48 90 / .2)';

/** A still model with the canvas that opens it on top. site/components/practice/opening-picture.tsx */
export const openingPicture = {
  position: 'relative', display: 'block', aspectRatio: '560 / 504',
  '& :is(img, canvas)': { position: 'absolute', inset: 0, width: '100%', height: '100%' },
  '& canvas, &[data-playing] img': { opacity: 0 },
  '&[data-playing] canvas': { opacity: 1 },
} as const;

// A cover that turns towards the pointer: page edges down its side and the glint across it.
export const turningCover = {
  pageEdges: '3px 0 #faf9f5, 4px 0 #bbb, 6px 0 #fff, 7px 0 #5558',
  glint: 'radial-gradient(ellipse at var(--cover-glint, 50%) 20%, #fff4, transparent 70%)',
} as const;

// A book standing on the landing page: the fold beside its spine, the light that crosses the cover as it turns,
// the edges of its pages and the shade on the ground.
export const standingBook = {
  light: 'linear-gradient(90deg, rgb(255 255 255 / .28) 0, rgb(0 0 0 / .12) 3%, rgb(0 0 0 / .02) 5%, transparent 7%), linear-gradient(105deg, transparent 30%, rgb(255 255 255 / .26) 48%, transparent 66%)',
  pages: 'repeating-linear-gradient(90deg, #f4f0e6 0 1px, rgb(120 108 80 / .32) 1px 2px)',
  shade: 'radial-gradient(50% 50% at 50% 50%, token(colors.panel.bookShade), transparent)',
} as const;

// The front of a shelf book: the fold beside its spine and a fine paper grain, one small tile that the browser draws once.
// `ledge` is the board it stands on.
const grain = "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='1.6 0 0 0 -.3 1.6 0 0 0 -.3 1.6 0 0 0 -.3 0 0 0 0 .07'/></filter><rect width='160' height='160' filter='url(#g)'/></svg>";
export const shelfCover = {
  spine: 'linear-gradient(90deg, rgb(0 0 0 / .1), rgb(255 255 255 / .16) 1.8%, rgb(0 0 0 / .15) 3.6%, rgb(0 0 0 / .03) 5.6%, transparent 7.2%)',
  contact: '0 0 0 1px rgb(20 30 50 / .06), 0 1px 3px rgb(20 30 50 / .16)',
  ledge: 'linear-gradient(token(colors.panel.ledge), token(colors.panel.ledgeFront))',
  grain: `url("data:image/svg+xml,${encodeURIComponent(grain)}")`,
  // The bookmark above it: light along one edge, and its own small shadow.
  ribbon: 'linear-gradient(90deg, rgb(255 255 255 / .16), transparent 30% 78%, rgb(0 0 0 / .1))',
  ribbonShade: '0 1px 3px rgb(20 30 50 / .18)',
} as const;
