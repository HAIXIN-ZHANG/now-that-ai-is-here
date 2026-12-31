// The controls come from the UI library, paperglass. It keeps its colours in variables of its own, which begin with --pg-.
// Here each of them takes the value of ours, on the element itself and not on the page: a paper, a dark panel and the
// reader's accent change our variables for one part of a page, and a control in there has to follow.
const same = (group: 'colors' | 'shadows', names: readonly string[]) =>
  names.map(name => [`--pg-${group}-${name}`, `var(--${group}-${name})`]);
const tint = (role: string, share: string) => `color-mix(in srgb, token(${role}) token(${share}), transparent)`;
const accentTint = (share: string) => `color-mix(in srgb, token(colors.accent.default) ${share}, transparent)`;

export const libraryBridgeCss = {
  // No weight at all, so any recipe may still say something else.
  ':where([class*="pg-"])': {
    ...Object.fromEntries([
      ...same('colors', [
        'bg-canvas', 'bg-surface', 'bg-subtle', 'bg-disabled', 'fg-default', 'fg-muted', 'fg-link', 'accent-default', 'focus-ring',
        'border-default', 'border-control', 'border-field', 'state-hover', 'state-pressed',
      ]),
      ...same('shadows', ['button-main', 'button-quiet', 'card', 'window', 'sheet']),
    ]),
    '--pg-fonts-ui': 'token(fonts.ui)',
    '--pg-colors-fg-on-accent': 'token(colors.onAccent)',
    '--pg-colors-bg-raised': 'token(colors.panel.raised)',
    '--pg-colors-bg-groove': 'token(colors.panel.groove)',
    '--pg-colors-border-rim': 'token(colors.panel.rim)',
    '--pg-colors-state-current': accentTint('token(opacity.state.current)'),
    '--pg-colors-button-hover': tint('colors.button.hover', 'opacity.button.hover'),
    '--pg-colors-button-pressed': tint('colors.button.pressed', 'opacity.button.pressed'),
    // What we use of the coloured messages. Danger and success are not on this site.
    '--pg-colors-fg-info': 'token(colors.fg.link)',
    '--pg-colors-bg-info': accentTint('12%'),
    '--pg-colors-fg-warning': 'token(colors.notice.fg)',
    '--pg-colors-bg-warning': 'token(colors.notice.bg)',
  },
} as const;
