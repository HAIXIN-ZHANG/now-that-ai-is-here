// A reader picks a paper and an accent for the book pages. Both replace a few colour roles
// for that page only, so they are kept apart from the site-wide semantic tokens.
type Roles = Record<'bg-canvas' | 'bg-surface' | 'bg-subtle' | 'fg-default' | 'fg-muted' | 'border-default', string>;

export const paperTones: Record<'paper' | 'mist' | 'grey', { base: Roles; _dark: Roles }> = {
  paper: {
    base: {
      'bg-canvas': '#f8f4eb', 'bg-surface': '#fcfaf5', 'bg-subtle': '#efe8da',
      'fg-default': '#2a251d', 'fg-muted': '#605647', 'border-default': '#e2dacb',
    },
    _dark: {
      'bg-canvas': '#1b1814', 'bg-surface': '#26221c', 'bg-subtle': '#221e19',
      'fg-default': '#ece4d6', 'fg-muted': '#b0a690', 'border-default': '#40382e',
    },
  },
  mist: {
    base: {
      'bg-canvas': '#f3f6fb', 'bg-surface': '#fafcfe', 'bg-subtle': '#e6ecf4',
      'fg-default': '#1d2433', 'fg-muted': '#536075', 'border-default': '#d9e0ea',
    },
    _dark: {
      'bg-canvas': '#171b24', 'bg-surface': '#202630', 'bg-subtle': '#1d222b',
      'fg-default': '#e3e8ef', 'fg-muted': '#a6b2c3', 'border-default': '#39424f',
    },
  },
  grey: {
    base: {
      'bg-canvas': '#ededee', 'bg-surface': '#f7f7f7', 'bg-subtle': '#e3e4e6',
      'fg-default': '#222326', 'fg-muted': '#555760', 'border-default': '#d3d4d8',
    },
    _dark: {
      'bg-canvas': '#191a1d', 'bg-surface': '#24262a', 'bg-subtle': '#202126',
      'fg-default': '#e8e9ed', 'fg-muted': '#aaadb6', 'border-default': '#3c3e47',
    },
  },
};

// The landing page sets white panels on a blue-grey ground. A paper tone the reader has chosen still replaces it.
export const landingPalette: { base: Roles; _dark: Roles } = {
  base: {
    'bg-canvas': '#eef2f8', 'bg-surface': '#ffffff', 'bg-subtle': '#e6ecf4',
    'fg-default': '#1d2433', 'fg-muted': '#536075', 'border-default': '#d9e0ea',
  },
  _dark: {
    'bg-canvas': '#11151c', 'bg-surface': '#1c222d', 'bg-subtle': '#222834',
    'fg-default': '#e8ecf4', 'fg-muted': '#a9b3c4', 'border-default': '#39424f',
  },
};

// The dark panel on a topic's page, day and night. Everything inside it, shared buttons included, takes its light-on-dark colours.
const workPanel = {
  'fg-default': '#f5f5f7', 'fg-muted': '#a1a1a8', 'fg-link': '#7fa6ff', 'accent-default': '#7fa6ff', 'accent-hover': '#9cbaff', 'on-accent': '#0b1430',
  'border-control': '#a1a1a8', 'focus-ring': '#f5f5f7', 'panel-raised': '#ffffff24', 'panel-rim': '#ffffff00', 'panel-lift': '#00000000',
  'state-hover': '#ffffff14', 'state-pressed': '#ffffff29',
};
const workGround = { base: { 'bg-canvas': '#1d2637', 'border-default': '#ffffff21' }, _dark: { 'bg-canvas': '#273146', 'border-default': '#ffffff26' } };

export const readerAccents: Record<'blue' | 'purple' | 'graphite', { base: string; _dark: string }> = {
  blue: { base: '#1958cf', _dark: '#91b1ff' },
  purple: { base: '#6a45c2', _dark: '#b9a3ff' },
  graphite: { base: '#4a4d56', _dark: '#b9bac4' },
};

const onPaper = (tone: string) => [
  `:is(.chapter-layout, .volume-map-shell, .volume-part-shell)[data-reader-tone${tone}]`,
  `.series-page:has(.series-footer[data-reader-tone${tone}])`,
];
const roles = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).map(([role, value]) => ['--colors-' + role, value]));
// The footer keeps to a paper tone the reader has chosen.
const toneRoles = (tone: Roles) => roles({ ...tone, 'bg-footer': tone['bg-subtle'] });
const accentRoles = (value: string) => roles({ 'accent-default': value, 'fg-link': value });
const dark = (selector: string) => '[data-theme="dark"] ' + selector;

// What stands on white panels: the home page, the shelf, the practice page, the end of a topic's page, and the search window over any page.
const panelPages = ':is(.landing-page, .home-page, .shelf-page, .practice-index, .topic-after, .search-dialog)';

export const readerPaletteCss = {
  // Reader and series pages share one paper palette, including cross-tab changes.
  [onPaper('').join(', ')]: { background: 'token(colors.bg.canvas)' },
  [onPaper('')[1]]: { color: 'token(colors.fg.default)' },
  ...Object.fromEntries(Object.entries(paperTones).flatMap(([name, tone]) => [
    [onPaper(`="${name}"`).join(', '), toneRoles(tone.base)],
    [onPaper(`="${name}"`).map(dark).join(', '), toneRoles(tone._dark)],
  ])),
  ...Object.fromEntries(Object.entries(readerAccents).flatMap(([name, accent]) => {
    const selector = `.chapter-layout[data-reader-accent="${name}"]`;
    return [[selector, accentRoles(accent.base)], [dark(selector), accentRoles(accent._dark)]];
  })),
  // The place a reader is at: in the reader's own accent, or ink on the two papers where an accent on its tint falls below 4.5:1.
  ':where(.chapter-layout)': { '--colors-fg-current': 'token(colors.fg.link)' },
  [['paper', 'grey'].flatMap(name => onPaper(`="${name}"`)).join(', ')]: { '--colors-fg-current': 'token(colors.fg.default)' },
  // One class, so any chosen tone above outranks it.
  ...Object.fromEntries([[panelPages, roles(landingPalette.base)], [dark(panelPages), roles(landingPalette._dark)]]),
  ...Object.fromEntries([['.topic-work', roles({ ...workPanel, ...workGround.base })], [dark('.topic-work'), roles(workGround._dark)]]),
  // Before the theme starts, or without JavaScript, the server supplies the default blue.
  '@media (prefers-color-scheme: dark)': {
    ...Object.fromEntries([[':root:not([data-theme]) .topic-work', roles(workGround._dark)], [':root:not([data-theme]) ' + panelPages, roles(landingPalette._dark)]]),
    ':root:not([data-theme]) .chapter-layout[data-reader-accent="blue"]': accentRoles(readerAccents.blue._dark),
  },
};
