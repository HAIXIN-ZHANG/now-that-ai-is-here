import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

// Files that define values. Every other style file uses them by name.
const definitions = new Set(['tokens.ts', 'reader-palettes.ts', 'foundations.ts']);
const styles = readdirSync('panda').filter(name => name.endsWith('.ts') && !definitions.has(name));

function offending(pattern: RegExp) {
  return styles.flatMap(name => readFileSync('panda/' + name, 'utf8').split('\n').flatMap((line, index) =>
    pattern.test(line.replace(/\/\/.*$/, '')) ? [`panda/${name}:${index + 1} ${line.trim()}`] : []));
}

test('recipes take colours from tokens, palettes or foundations', () => {
  assert.ok(styles.includes('control-recipes.ts'), 'style files must be found');
  assert.deepEqual(offending(/#[0-9a-f]{3,8}(?![\w-])|\b(?:rgb|hsl)a?\(/i), []);
});

test('stacking order uses named layers', () => {
  assert.deepEqual(offending(/zIndex: *['"]?-?\d/), []);
});

test('shared borders, touch size and interface type are defined once', () => {
  assert.deepEqual(offending(/^(?:export )?const (?:touch|hairline|ui) =/), []);
});
