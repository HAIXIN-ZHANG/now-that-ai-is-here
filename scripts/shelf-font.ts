// The heading font for shelf titles: only the characters that the site's own font file does not have.
// The source font stays outside the repository. Without it a new title is set whole in the reading font.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fontCharacters, headingFontFile, shelfFontFile } from '../site/content/heading-font.ts';
import { sourceSha256, subsetFont } from './font-subset.ts';
import { root, work } from './shelf-state.ts';

/** Its one place on the author's computer: git ignores this folder and every worktree shares it. */
export function sourceFont() {
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' }).trim();
  const file = path.join(path.dirname(common), '.local', 'fonts', 'SourceHanSerifCN-Bold.otf');
  return { file, found: existsSync(file) };
}

export const drawFont = (source: Buffer, characters: Iterable<string>) => subsetFont(source, characters, {
  family: 'Vibe Heading Serif', file: 'VibeHeadingSerif-Bold', version: '1.3',
  licence: readFileSync(path.join(root, path.dirname(headingFontFile), 'VibeHeadingSerif-LICENSE.txt'), 'utf8'),
});

/** The font builder that a shelf command uses, or nothing on a computer without the source. */
export function titleFont(source = sourceFont().file) {
  if (!existsSync(source)) return undefined;
  return (titles: readonly string[]) => {
    const site = fontCharacters(readFileSync(path.join(root, headingFontFile)));
    const characters = new Set([...titles.join('')].filter(character => !site.has(character)));
    if (!characters.size) return null;
    const bytes = drawFont(readFileSync(source), characters);
    // A title can need only characters that the source lacks.
    return fontCharacters(bytes, Infinity).size ? bytes : null;
  };
}

/** Titles that a font file of this shelf cannot set whole. */
export function titlesWithoutFont(titles: readonly string[], shelf: string) {
  const own = path.join(shelf, path.basename(shelfFontFile));
  const known = new Set([...fontCharacters(readFileSync(path.join(root, headingFontFile))), ...existsSync(own) ? fontCharacters(readFileSync(own), Infinity) : []]);
  return titles.filter(title => [...title].some(character => !known.has(character)));
}
export const withoutFont = (titles: readonly string[]) => titles.length ? [`Set in the reading font until npm run heading-font has the source font (SHA-256 ${sourceSha256}), or because it lacks a character: ${titles.join(' / ')}`] : [];

/** The private titles too, in a file that Git ignores and that goes when the preview stops. */
export function previewFont(titles: readonly string[]) {
  const bytes = titleFont()?.(titles);
  if (!bytes) return {};
  mkdirSync(work, { recursive: true });
  const file = path.join(work, 'preview-titles.woff2');
  writeFileSync(file, bytes);
  return { SHELF_PREVIEW_FONT: file };
}
