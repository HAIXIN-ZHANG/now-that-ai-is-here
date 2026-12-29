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

/** Keeps content on the frame: 1200px wide in the middle, or the full width less the least space at the sides. */
export const frameSides = 'max(token(spacing.frame.side), (100% - token(sizes.size.frame)) / 2)';

// The states that the shared parts of every section have. Nothing changes its size on hover. Accepted design: Figma 1293:4818 and 1293:5135.
/** The keyboard's ring. global-styles.ts draws it around every control; a part that shows it somewhere else uses this. */
export const focusRing = { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '3px' } as const;
/** The tint of a row or a control under the pointer and while it is pressed. */
export const tint = {
  [pointer]: { '&:hover:not(:active)': { background: 'token(colors.state.hover)' } }, '&:active': { background: 'token(colors.state.pressed)' },
} as const;
/** A row that opens something. Its tint reaches a little past the words, which keep their place. */
export const openingRow = {
  ...tint, '&:active': { ...tint['&:active'], boxShadow: 'none' }, marginInline: '-12px', paddingInline: '12px', borderRadius: '12px', textDecoration: 'none',
} as const;
/** A search field. The part that shows it adds its place, its padding and its ground. */
export const searchInput = {
  appearance: 'none', display: 'block', width: '100%', border: 0, borderRadius: 'token(radii.full)', color: 'inherit',
  '&:focus-visible': { outlineOffset: '-1px' },
  [pointer]: { '&:hover:not(:focus)': { backgroundImage: 'linear-gradient(token(colors.state.hover) 0 0)' } },
  '&::placeholder': { color: 'token(colors.fg.muted)', opacity: 1, fontWeight: 400 }, '&::-webkit-search-cancel-button': { display: 'none' },
  '@media (forced-colors: active)': { border: '1px solid FieldText' },
} as const;
/** A title that is a link: 44px to touch, while the title keeps its own height. */
export const titleLink = {
  display: 'inline-block', paddingBlock: '9px', marginBlock: '-9px', borderRadius: '8px', color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' },
} as const;
/** A link or button that is only words. While it is pressed the words turn dark, because the accent is too weak on that ground. */
export const textLink = {
  textDecoration: 'none', borderRadius: '8px', '&:hover': { textDecoration: 'underline' },
  '&:active': { color: 'token(colors.fg.default)', background: 'token(colors.state.pressed)', boxShadow: '0 0 0 4px token(colors.state.pressed)' },
} as const;

export const uiFont = (size: 'caption' | 'footnote' | 'label' | 'subhead', lineHeight: number, weight = 400) =>
  `${weight} token(fontSizes.ui.${size})/${lineHeight} token(fonts.ui)`;

const capsuleEdge = 'inset 0 1px 0 rgb(255 255 255 / .18)';
export const elevation = {
  capsule: `${capsuleEdge}, 0 6px 14px -8px color-mix(in srgb, token(colors.accent.default) 45%, transparent)`,
  capsuleHover: `${capsuleEdge}, 0 12px 20px -10px color-mix(in srgb, token(colors.accent.default) 60%, transparent)`,
  selectedOption: '0 1px 3px rgb(0 0 0 / .13)',
  sliderThumb: '0 1px 4px rgb(0 0 0 / .25)',
  status: '0 2px 12px rgb(0 0 0 / .1)',
  passageMenu: '0 3px 10px rgb(0 0 0 / .17)',
  toast: '0 5px 14px rgb(0 0 0 / .16)',
  sectionMenu: '0 8px 22px rgb(0 0 0 / .13)',
  contentsMenu: '0 12px 28px color-mix(in srgb, black 13%, transparent)',
  dock: '0 8px 24px rgb(0 0 0 / .12), 0 0 0 1px color-mix(in srgb, token(colors.border.default) 70%, transparent)',
  searchDialog: '0 22px 50px rgb(0 0 0 / .22)',
  glossaryCard: '0 24px 60px rgb(0 0 0 / .22)',
  readerSheet: '0 -10px 40px rgb(0 0 0 / .18)',
  reportSheet: '0 -12px 32px rgb(0 0 0 / .12)',
  languageSheet: '0 -12px 32px rgb(0 0 0 / .16)',
  shelfCover: '0 10px 24px rgb(20 31 61 / .14), 0 2px 5px rgb(20 31 61 / .08)',
  panel: 'inset 0 1px 0 token(colors.panel.edge), 0 0 0 1px token(colors.panel.rim), 0 2px 4px token(colors.panel.near), 0 24px 60px -30px token(colors.panel.shade)',
  card: 'inset 0 1px 0 token(colors.panel.edge), 0 0 0 1px token(colors.panel.rim), 0 10px 26px -16px token(colors.panel.shade)',
  cardHover: 'inset 0 1px 0 token(colors.panel.edge), 0 0 0 1px token(colors.panel.rim), 0 18px 36px -16px token(colors.panel.shade)',
  strip: 'inset 0 1px 0 token(colors.panel.edge), 0 0 0 1px token(colors.panel.rim), 0 2px 4px token(colors.panel.near), 0 14px 30px -14px token(colors.panel.shade)',
  stripHover: 'inset 0 1px 0 token(colors.panel.edge), 0 0 0 1px token(colors.panel.rim), 0 4px 8px token(colors.panel.near), 0 24px 40px -16px token(colors.panel.shade)',
  groove: 'inset 0 1px 2px token(colors.panel.rim), 0 0 0 1px token(colors.panel.rim)',
  raisedOption: '0 6px 14px -6px token(colors.panel.lift), 0 0 0 1px token(colors.panel.rim)',
  searchField: 'inset 0 1px 3px token(colors.panel.rim), 0 0 0 1px token(colors.border.field), 0 6px 14px -8px token(colors.panel.lift)',
  quietCapsule: '0 6px 14px -8px token(colors.panel.lift), 0 0 0 1px token(colors.panel.rim)',
  lightCapsule: '0 12px 28px -10px token(colors.panel.lift), 0 0 0 1px color-mix(in srgb, token(colors.border.default) 70%, transparent)',
  choiceMenu: '0 18px 40px -14px token(colors.panel.lift), 0 0 0 1px color-mix(in srgb, token(colors.border.default) 80%, transparent)',
  workPanel: 'inset 0 1px 0 rgb(255 255 255 / .12), 0 14px 28px -16px rgb(20 30 55 / .42)',
  message: '0 0 0 1px token(colors.panel.rim), 0 1px 3px token(colors.panel.rim)',
  standingBook: '0 1px 1px rgb(20 30 50 / .12), 0 18px 36px -16px rgb(20 30 50 / .4)',
  updateCover: '0 1px 2px rgb(20 30 50 / .2), 0 10px 18px -8px rgb(20 30 50 / .45)',
} as const;

// The shade behind an open dialog.
export const scrim = {
  bookmarks: 'rgb(0 0 0 / .22)',
  readerSheet: 'rgb(0 0 0 / .23)',
  bottomSheet: 'rgb(0 0 0 / .24)',
  figure: 'rgb(0 0 0 / var(--figure-backdrop-opacity, .6))',
} as const;

// The capsule's faint sheen and the light that follows the pointer.
export const sheen = 'linear-gradient(rgb(255 255 255 / .08), transparent 75%)';
export const pointerLight =
  'radial-gradient(72px circle at var(--light-x, 50%) var(--light-y, 0px), rgb(255 255 255 / .16), transparent)';

// The light on the upper half of a topic's dark panel.
export const panelSheen = 'linear-gradient(rgb(255 255 255 / .035), transparent 50%)';

// A mask for lines that go on below the edge.
export const moreBelow = 'linear-gradient(#000 25%, transparent)';

// Stacking order, lowest first. The first four order things inside one component.
export const layer = {
  behind: -1, raised: 1, above: 2, openMenu: 3,
  panel: 4, chrome: 5, siteHeader: 8, skipLink: 10,
} as const;

export const radius = { large: '24px', sheetTop: '24px 24px 0 0', panel: '40px', panelCompact: '30px' } as const;

export const easing = {
  // Runs a little past its target, for small things under the pointer.
  spring: 'cubic-bezier(.34,1.56,.64,1)',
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
} as const;
