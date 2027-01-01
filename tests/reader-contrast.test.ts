import assert from 'node:assert/strict';
import test from 'node:test';
import { readerTones } from '../site/theme/use-reader-tone.ts';
import { contrast } from './contrast.ts';

// Panda has its own TS project. Read its runtime exports without importing
// the build tool's declarations into the strict tools project.
const panda = await import(new URL('../panda/tokens.ts', import.meta.url).href);
const { landingPalette, readerPaletteCss } = await import(new URL('../panda/reader-palettes.ts', import.meta.url).href);
const palette: Record<string, { value: string }> = panda.tokens.colors.palette;
type Role = { value: { base: string; _dark: string } };
const { fg, bg, border, onAccent }: {
  fg: Record<'default' | 'muted', Role>; bg: Record<'canvas' | 'surface' | 'subtle' | 'inset' | 'footer', Role>;
  border: Record<'field', Role>; onAccent: Role;
} = panda.semanticTokens.colors;

// Read the rules Panda receives, so a wrong selector fails here as well as a wrong colour.
function overrides(attribute: 'tone' | 'accent', name: string, dark: boolean) {
  const vars = new Map<string, string>();
  for (const [selector, declarations] of Object.entries<Record<string, string>>(readerPaletteCss)) {
    if (!selector.endsWith('[data-reader-' + attribute + '="' + name + '"]') && !selector.endsWith('[data-reader-' + attribute + '="' + name + '"])')) continue;
    if (selector.startsWith('[data-theme="dark"]') !== dark) continue;
    for (const [property, value] of Object.entries(declarations)) {
      if (property.startsWith('--colors-')) vars.set(property.slice('--colors-'.length), value);
    }
  }
  return (role: string) => {
    const value = vars.get(role);
    assert.ok(value, 'Missing ' + role + ' in ' + name);
    return value;
  };
}

function resolvePalette(reference: string) {
  const key = Object.keys(palette).find(name => reference === '{colors.palette.' + name + '}');
  assert.ok(key, 'Unknown palette reference ' + reference);
  return palette[key].value;
}

const channels = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const mix = (top: string, share: number, ground: string) => '#' + channels(top)
  .map((value, i) => Math.round(value * share + channels(ground)[i] * (1 - share)).toString(16).padStart(2, '0')).join('');
/** The ground of a current row: the accent over what the row stands on. */
const current = (accent: string, ground: string, mode: 'base' | '_dark') => mix(accent, Number.parseFloat(panda.semanticTokens.opacity.state.current.value[mode]) / 100, ground);

test('reader text and controls meet 4.5:1 across all 24 tone and accent combinations', () => {
  for (const mode of ['base', '_dark'] as const) {
    const dark = mode === '_dark';
    const white = {
      'fg-default': resolvePalette(fg.default.value[mode]),
      'fg-muted': resolvePalette(fg.muted.value[mode]),
      'bg-canvas': resolvePalette(bg.canvas.value[mode]),
      'bg-surface': resolvePalette(bg.surface.value[mode]),
      'bg-subtle': resolvePalette(bg.subtle.value[mode]),
    };
    const buttonText = resolvePalette(onAccent.value[mode]);
    for (const tone of readerTones) {
      const get = tone === 'white' ? (role: keyof typeof white) => white[role] : overrides('tone', tone, dark);
      for (const accent of ['blue', 'purple', 'graphite']) {
        const color = overrides('accent', accent, dark);
        const check = (label: string, text: string, background: string) => {
          const ratio = contrast(text, background);
          assert.ok(ratio >= 4.5, [mode, tone, accent, label, text, background, ratio].join(' '));
        };
        check('body', get('fg-default'), get('bg-canvas'));
        check('link', color('fg-link'), get('bg-canvas'));
        check('button', buttonText, color('accent-default'));
        check('placeholder', get('fg-muted'), get('bg-surface'));
        check('code', get('fg-default'), get('bg-subtle'));
        check('margin note', get('fg-muted'), get('bg-canvas'));
        check('glossary', get('fg-default'), get('bg-surface'));
        check('glossary link', color('fg-link'), get('bg-surface'));
        check('route label', get('fg-muted'), get('bg-subtle'));
        check('next stop', color('fg-link'), get('bg-subtle'));
        // A current row takes the accent for its words, but ink on the warm and the grey paper and on a soft ground.
        const words = tone === 'paper' || tone === 'grey' ? get('fg-default') : color('fg-link');
        check('current row', words, current(color('accent-default'), get('bg-canvas'), mode));
        check('current row on a soft ground', get('fg-default'), current(color('accent-default'), get('bg-subtle'), mode));
      }
    }
  }
});

test('the edge of a field meets 3:1 on every ground it stands on', () => {
  for (const mode of ['base', '_dark'] as const) {
    const colors: Record<string, string> = landingPalette[mode];
    for (const ground of [resolvePalette(bg.canvas.value[mode]), colors['bg-canvas'], colors['bg-surface'], bg.inset.value[mode]]) {
      const edge = border.field.value[mode], ratio = contrast(edge, ground);
      assert.ok(ratio >= 3, [mode, edge, ground, ratio].join(' '));
    }
  }
});

test('the Chinese landing page and its footer meet 4.5:1 with every accent, light and dark', () => {
  for (const mode of ['base', '_dark'] as const) {
    const colors: Record<string, string> = landingPalette[mode];
    const grounds = { ...Object.fromEntries(['bg-canvas', 'bg-surface', 'bg-subtle'].map(role => [role, colors[role]])),
      inset: bg.inset.value[mode], footer: bg.footer.value[mode] };
    for (const [ground, background] of Object.entries(grounds)) {
      const families: Record<string, { fg: { value: string }; fgDark: { value: string } }> = panda.tokens.colors.families;
      const texts = [colors['fg-default'], colors['fg-muted'],
        ...Object.values(families).map(accent => accent[mode === 'base' ? 'fg' : 'fgDark'].value)];
      for (const text of texts) {
        const ratio = contrast(text, background);
        assert.ok(ratio >= 4.5, [mode, ground, text, background, ratio].join(' '));
      }
    }
  }
});

test('the edge of a search field meets 3:1 on the field and around it, and a chosen result keeps its text at 4.5:1', () => {
  const field: Role = panda.semanticTokens.colors.border.field;
  for (const mode of ['base', '_dark'] as const) {
    const colors = landingPalette[mode], accent = panda.tokens.colors.families.blue[mode === 'base' ? 'fg' : 'fgDark'].value;
    for (const ground of ['bg-canvas', 'bg-surface']) assert.ok(contrast(field.value[mode], colors[ground]) >= 3, mode + ' ' + ground);
    for (const text of [colors['fg-default'], colors['fg-muted'], accent]) {
      const ratio = contrast(text, current(accent, colors['bg-surface'], mode));
      assert.ok(ratio >= 4.5, [mode, text, ratio].join(' '));
    }
  }
});

test('the words on a shelf bookmark meet 4.5:1, light and dark', () => {
  const { new: fresh, hot, ink }: Record<string, Role> = panda.semanticTokens.colors.shelf;
  for (const mode of ['base', '_dark'] as const) for (const ground of [fresh, hot]) {
    const ratio = contrast(ink.value[mode], ground.value[mode]);
    assert.ok(ratio >= 4.5, [mode, ground.value[mode], ratio].join(' '));
  }
});

test('the Chinese home page keeps its words readable on its own colours and on every paper, light and dark', () => {
  type Home = Record<string, Record<string, Role>>;
  const home: Home = panda.semanticTokens.colors.home;
  const banners = panda.semanticTokens.colors.home.banner as Record<string, { ground: Role; ink: Role }>;
  for (const mode of ['base', '_dark'] as const) {
    const colors: Record<string, string> = landingPalette[mode], of = (role: Role) => role.value[mode];
    const check = (label: string, text: string, ground: string, least = 4.5) => {
      const ratio = contrast(text, ground);
      assert.ok(ratio >= least, [mode, label, text, ground, ratio].join(' '));
    };
    for (const [name, { ground, ink }] of Object.entries(banners)) check('banner ' + name, of(ink), of(ground));
    for (const tone of readerTones) {
      const ground = tone === 'white' ? colors['bg-canvas'] : overrides('tone', tone, mode === '_dark')('bg-canvas');
      check('a name that is not chosen, ' + tone, of(home.text.tabRest), ground);
    }
    for (const text of [colors['fg-default'], of(home.read.muted)]) check('books', text, of(home.read.ground));
    const accents: Record<string, { fg: { value: string }; fgDark: { value: string } }> = panda.tokens.colors.families;
    for (const [name, accent] of Object.entries(accents)) check('book link, ' + name, accent[mode === 'base' ? 'fg' : 'fgDark'].value, of(home.read.ground));
    for (const role of ['muted', 'count', 'link']) check('practice ' + role, of(home.make[role]), of(home.make.ground));
    check('practice', of(home.text.onColour), of(home.make.ground));
  }
});
