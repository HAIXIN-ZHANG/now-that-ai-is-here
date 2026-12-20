import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import postcss from 'postcss';
import { readerTones } from '../site/theme/use-reader-tone.ts';
import { contrast } from './contrast.ts';

const sheets = postcss.parse(readFileSync('site/styles/reader-sheets.css', 'utf8'));
const globalStyles = postcss.parse(readFileSync('site/styles/global.css', 'utf8'));
// Panda has its own TS project. Read its runtime exports without importing
// the build tool's declarations into the strict tools project.
const panda = await import(new URL('../panda/tokens.ts', import.meta.url).href);
const palette: Record<string, { value: string }> = panda.tokens.colors.palette;
type Role = { value: { base: string; _dark: string } };
const { fg, bg }: { fg: Record<'default' | 'muted', Role>; bg: Record<'canvas' | 'surface' | 'subtle', Role> } =
  panda.semanticTokens.colors;

// Shared paper tones and reader accent overrides live outside Panda.
function overrides(attribute: 'tone' | 'accent', name: string, dark: boolean) {
  const vars = new Map<string, string>();
  const source = attribute === 'tone' ? globalStyles : sheets;
  source.walkRules(rule => {
    if (rule.parent?.type !== 'root' || !rule.selectors.some(selector => selector.endsWith('[data-reader-' + attribute + '="' + name + '"]'))) return;
    if (rule.selector.startsWith('[data-theme="dark"]') !== dark) return;
    rule.walkDecls(/^--colors-/, d => { vars.set(d.prop.slice('--colors-'.length), d.value); });
  });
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

function buttonText(dark: boolean) {
  let value = '';
  globalStyles.walkRules(dark ? ':root[data-theme="dark"]' : ':root', rule => {
    if (rule.parent?.type !== 'root') return;
    rule.walkDecls('--colors-on-accent', d => { value = d.value; });
  });
  const name = /^var\(--colors-palette-([a-z]+)\)$/.exec(value)?.[1];
  return resolvePalette('{colors.palette.' + name + '}');
}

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
    const onAccent = buttonText(dark);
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
        check('button', onAccent, color('accent-default'));
        check('placeholder', get('fg-muted'), get('bg-surface'));
        check('code', get('fg-default'), get('bg-subtle'));
        check('margin note', get('fg-muted'), get('bg-canvas'));
        check('glossary', get('fg-default'), get('bg-surface'));
        check('glossary link', color('fg-link'), get('bg-surface'));
        check('route label', get('fg-muted'), get('bg-subtle'));
        check('next stop', color('fg-link'), get('bg-subtle'));
      }
    }
  }
});
