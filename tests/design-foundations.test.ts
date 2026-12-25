import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

// Files that define values. Every other style file uses them by name.
const definitions = new Set(['tokens.ts', 'reader-palettes.ts', 'foundations.ts']);
const styles = readdirSync('panda').filter(name => name.endsWith('.ts') && !definitions.has(name));

// Every CSS named colour. transparent, currentColor and system colours are not fixed colours.
const named = `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
  cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen
  darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
  darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite
  forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory
  khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
  lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
  limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
  mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
  olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
  powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver
  skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`.split(/\s+/);
const rawColour = new RegExp(String.raw`#[0-9a-f]{3,8}(?![\w-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|` +
  String.raw`(?<![\w.-])(?:${named.join('|')})(?![\w(-])`, 'i');

// Text that can end up in a style value. Property names are left out: selectors there may say data-tone="white".
function valueTexts(source: string) {
  const file = ts.createSourceFile('recipe.ts', source, ts.ScriptTarget.Latest, true);
  const found: { line: number; text: string }[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isPropertyAssignment(node)) return visit(node.initializer);
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      found.push({ line: file.getLineAndCharacterOfPosition(node.getStart()).line + 1, text: node.text });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}
const rawColours = (source: string) => valueTexts(source).filter(({ text }) => rawColour.test(text));

function offending(pattern: RegExp) {
  return styles.flatMap(name => readFileSync('panda/' + name, 'utf8').split('\n').flatMap((line, index) =>
    pattern.test(line.replace(/\/\/.*$/, '')) ? [`panda/${name}:${index + 1} ${line.trim()}`] : []));
}

test('recipes take colours from tokens, palettes or foundations', () => {
  assert.ok(styles.includes('control-recipes.ts'), 'style files must be found');
  assert.deepEqual(styles.flatMap(name => rawColours(readFileSync('panda/' + name, 'utf8'))
    .map(({ line, text }) => `panda/${name}:${line} ${text}`)), []);
});

test('the colour check knows every way to write a fixed colour', () => {
  for (const value of ['#fff', '#12345678', 'red', 'Black', '1px solid navy', 'color-mix(in srgb, black 13%, transparent)',
    'rgb(0 0 0 / .1)', 'rgba(0,0,0,.1)', 'hsl(0 0% 0%)', 'hwb(0 0% 0%)', 'lab(50% 0 0)', 'lch(50% 0 0)', 'oklab(.5 0 0)',
    'oklch(.5 0 0)', 'color(display-p3 1 0 0)']) {
    assert.equal(rawColours(`const a = { color: '${value}' };`).length, 1, value);
    assert.equal(rawColours('const a = { color: `${b} ' + value + '` };').length, 1, 'template: ' + value);
  }
  for (const source of [`const a = { '&[data-tone="white"]': { color: 'token(colors.accent.blue)' } };`,
    `const a = { color: 'inherit', background: 'transparent', fill: 'currentColor', outlineColor: 'CanvasText' };`,
    `const a = { whiteSpace: 'nowrap', background: 'var(--swatch-blue)', width: 'calc(tan(45deg) * 1px)' };`]) {
    assert.deepEqual(rawColours(source), [], source);
  }
});

test('stacking order uses named layers', () => {
  assert.deepEqual(offending(/zIndex: *['"]?-?\d/), []);
});

test('shared borders, touch size and interface type are defined once', () => {
  assert.deepEqual(offending(/^(?:export )?const (?:touch|hairline|ui) =/), []);
});
