import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { figureWarnings } from '../scripts/content-warnings.ts';
import sources from '../site/content/figure-sources.json' with { type: 'json' };
import { loadBook } from '../site/content/load-book.ts';
import { loadReadingFigures } from '../site/content/reading-figures.ts';

test('reader annotations accept the six reviewed SVGs and refuse changed or redirected files', async () => {
  const chapters = await loadBook();
  const first = chapters.find(chapter => chapter.entry.id === 'G01')!;
  const second = chapters.find(chapter => chapter.entry.id === 'F01')!;
  const figures = [...(await loadReadingFigures(first)).values(), ...(await loadReadingFigures(second)).values()];
  assert.deepEqual(figures.map(figure => figure.number), ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3']);
  assert.deepEqual(await loadReadingFigures({ ...second, entry: { ...second.entry, locale: 'en' } }), new Map());
  await assert.rejects(loadReadingFigures({ ...second, entry: { ...second.entry, sha256: '0'.repeat(64) } }), /reviewed source: F01/);

  const root = await mkdtemp(path.join(tmpdir(), 'vctw-reading-figures-'));
  try {
    for (const figure of figures.slice(0, 3)) {
      const file = path.join(root, 'site/public', figure.url);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, await readFile(path.join('site/public', figure.url)));
    }
    const relative = figures[0].url;
    const candidate = path.join(root, 'site/public', relative);
    const original = await readFile(candidate);
    await writeFile(candidate, Buffer.concat([original, Buffer.from('\n')]));
    await assert.rejects(loadReadingFigures(first, root), /Reviewed SVG hash mismatch: browser-service-database\.svg/);
    const redirected = path.join(root, 'copy.svg');
    await writeFile(redirected, original);
    await rm(candidate);
    await symlink(redirected, candidate);
    await assert.rejects(loadReadingFigures(first, root), /Figure resolves outside its approved path: browser-service-database\.svg/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an edit to the paragraph a figure takes its numbers from names both, and an edit elsewhere names nothing', () => {
  const url = '/figures/p2-course-card/course-card-width-budget.svg', figures = [{ url, number: '4-1' }];
  const [[edited, words], ...others] = Object.entries(sources[url]);
  assert.deepEqual(figureWarnings(figures, new Set([edited, ...others.map(([passage]) => passage)])), []);
  const [warning, ...more] = figureWarnings(figures, new Set(others.map(([passage]) => passage)));
  assert.ok(warning.includes('figure 4-1') && warning.includes(words) && warning.includes(url));
  assert.deepEqual(more, []);
});
