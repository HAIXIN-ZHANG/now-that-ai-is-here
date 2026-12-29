import assert from 'node:assert/strict';
import test from 'node:test';
import { copyFile, mkdir, mkdtemp, writeFile, readFile, symlink, link, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { hasEdition, inCatalogue } from '../site/config/books.ts';
import { chapterManifest, chapterPath } from '../site/content/manifest.ts';
import { localEntries } from '../site/content/local-edition.ts';
import { localEnglishPairs } from '../site/content/local-english-pairs.ts';
import { shelfFiles } from '../site/content/shelf-files.ts';
import { checkVolumeOnePrintSources, createReleaseMetadata, verifyReleaseMetadata, writeReleaseMetadata, inspectReleaseOutput, pagesBasePath } from '../scripts/release-metadata.ts';

const commit = 'd390f53420f88deda0627328d140be058a91feac';

test('A5-R6 accepts only the reviewed web differences and original chapter order', () => {
  checkVolumeOnePrintSources(localEntries);
  for (const entry of localEntries) {
    const changed = localEntries.map(row => row === entry ? { ...row, sha256: '0'.repeat(64) } : row);
    assert.throws(() => checkVolumeOnePrintSources(changed), /Unreviewed web revision|Revised PDF differs/, entry.id);
  }
  assert.throws(() => checkVolumeOnePrintSources([...localEntries].reverse()), /Revised PDF differs/);
  assert.throws(() => checkVolumeOnePrintSources(localEntries.slice(1)), /complete Volume I/);
});

test('release metadata exposes only exact public identities, canonical routes and reviewed hashes', () => {
  const metadata = createReleaseMetadata(commit, pagesBasePath);
  const keys = ['version', 'commit', 'basePath', 'pdfs', 'english', 'chapters'];
  keys.push('additional');
  // The three books and the home pages have fixed counts. Shelf books come and go with their folders.
  const pages = metadata.additional.filter(page => page.kind !== 'bookshelf' && (page.bookId === 'series' || inCatalogue(page.bookId)));
  assert.equal(new Set(pages.map(page => page.route)).size, pages.length);
  // An English guide adds its home, contents, 21 texts, two notes and its log.
  const guideInEnglish = hasEdition('guide', 'en');
  assert.equal(pages.length, 156 + (guideInEnglish ? 26 : 0));
  assert.deepEqual(pages.filter(page => page.route.endsWith('/updates/')).map(page => page.route).sort(), [
    '/books/everyday-life/updates/', ...guideInEnglish ? ['/books/production-guide/updates/'] : [], '/books/volume-one/updates/', '/updates/', '/zh/books/everyday-life/updates/',
    '/zh/books/production-guide/updates/', '/zh/books/volume-one/updates/', '/zh/updates/',
  ]);
  assert.equal(pages.filter(page => page.kind === 'chapter').length, 129 + (guideInEnglish ? 21 : 0));
  assert.equal(pages.filter(page => page.kind === 'home').length, 5 + Number(guideInEnglish));
  assert.deepEqual(pages.filter(page => page.kind === 'shelf').map(page => page.route), ['/zh/', '/zh/books/', '/', '/books/']);
  assert.equal(pages.some(page => page.bookId === 'guide' && page.locale === 'en'), guideInEnglish);
  assert.deepEqual(pages.filter(page => page.bookId === 'guide' && page.locale === 'zh' && page.kind === 'chapter').slice(-3).map(page => page.route),
    ['incident', 'fishing', 'closing'].map(slug => '/zh/books/production-guide/read/' + slug + '/'));
  assert.ok(pages.some(page => page.bookId === 'guide' && page.route === '/zh/books/production-guide/read/chapter-16/'));
  assert.ok(!pages.some(page => 'source' in page || 'title' in page));
  assert.throws(() => verifyReleaseMetadata({ ...metadata, additional: metadata.additional.slice(1) }, commit));
  assert.deepEqual(Object.keys(metadata), keys);
  assert.equal(metadata.pdfs.revised.editionCode, 'A5-R6');
  assert.equal(metadata.pdfs.revised.pages, 293);
  assert.equal(metadata.pdfs.first.pages, 209);
  assert.deepEqual([metadata.pdfs.lifeZh.pages, metadata.pdfs.lifeEn.pages], [258, 351]);
  assert.equal(metadata.chapters.length, 51);
  assert.deepEqual(metadata.chapters, localEntries.map(chapter => ({
    id: chapter.id, locale: 'zh', route: chapterPath(chapter), sha256: chapter.sha256,
  })));
  assert.notEqual(metadata.chapters[0].sha256, chapterManifest[0].sha256);
  assert.equal(localEnglishPairs.length, 51);
  assert.deepEqual(localEnglishPairs.map(pair => pair.id), localEntries.map(entry => entry.id));
  assert.deepEqual(metadata.english, localEnglishPairs.map(pair => ({
    id: pair.id, locale: 'en', kind: 'body', route: `/read/${pair.slug}/`,
    chineseSha256: pair.chineseSha256, sha256: pair.sha256,
  })));
  for (const item of metadata.chapters) assert.deepEqual(Object.keys(item), ['id', 'locale', 'route', 'sha256']);
  verifyReleaseMetadata(JSON.parse(JSON.stringify(metadata)), commit);
  const changes: ((value: Omit<typeof metadata, 'basePath'> & { basePath: string; source?: string }) => void)[] = [
    value => { value.pdfs.revised.sha256 = 'a'.repeat(64); },
    value => { value.pdfs.revised.sourceChaptersSha256 = 'b'.repeat(64); },
    value => { value.pdfs.first.sha256 = 'c'.repeat(64); },
    value => { value.commit = 'a'.repeat(40); },
    value => { value.basePath = '/elsewhere'; },
    value => { value.chapters[0].sha256 = 'b'.repeat(64); },
    value => { value.chapters[0].id = 'unreviewed'; },
    value => { value.chapters[0].route = '/read/invented/'; },
    value => { value.chapters.pop(); },
    value => { value.english[0].kind = 'overview'; },
    value => { value.english[0].chineseSha256 = chapterManifest[0].sha256; },
    value => { value.english.reverse(); },
    value => { value.source = '/private/path'; },
  ];
  for (const change of changes) {
    const invalid = globalThis.structuredClone(metadata); change(invalid);
    assert.throws(() => verifyReleaseMetadata(invalid, commit));
  }
});

test('release metadata rejects ambiguous commit/prefix/manifest inputs', () => {
  for (const sha of [undefined, '', 'HEAD', commit.slice(0, 7), commit.toUpperCase(), 'g'.repeat(40), `${commit}\n`]) {
    assert.throws(() => createReleaseMetadata(sha, pagesBasePath));
  }
  for (const prefix of [undefined, '', '/', `${pagesBasePath}/`, '//example.com', '/wrong', `${pagesBasePath}/../elsewhere`]) {
    assert.throws(() => createReleaseMetadata(commit, prefix));
  }
  assert.throws(() => createReleaseMetadata(commit, pagesBasePath, []));
  assert.throws(() => createReleaseMetadata(commit, pagesBasePath, [chapterManifest[0], chapterManifest[0]]));
});

test('release writer requires a complete ordinary export and never overwrites existing metadata', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'vctw-release-'));
  try {
    await assert.rejects(inspectReleaseOutput(directory), /Missing export/);
    await writeFile(path.join(directory, 'index.html'), 'home');
    await writeFile(path.join(directory, '404.html'), 'missing');
    await mkdir(path.join(directory, 'downloads'));
    const extra = ['zh', 'en', 'site-zh', 'site-en', 'explanations-zh', 'explanations-en'].map(name => `search-index/${name}.json`);
    await mkdir(path.join(directory, 'search-index'));
    for (const { kind, bookId, locale } of createReleaseMetadata(commit, pagesBasePath).additional ?? []) {
      if (kind === 'directory') extra.push('search-index/' + bookId + '-' + locale + '.json');
    }
    for (const index of extra) await writeFile(path.join(directory, index), '{}');
    for (const { route } of createReleaseMetadata(commit, pagesBasePath).additional ?? []) {
      const file = route.slice(1) + 'index.html';
      await mkdir(path.dirname(path.join(directory, file)), { recursive: true });
      await writeFile(path.join(directory, file), 'fixture');
      extra.push(file);
    }
    const stray = path.join(directory, 'search-index/unlisted.json');
    await writeFile(stray, '{}');
    await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /Search indexes differ/);
    await rm(stray);
    // The covers and the font are the shelf's own, or only the placeholder of an empty one. Anything else came from an older build or by hand.
    await mkdir(path.join(directory, 'shelf-files'));
    const [first, ...others] = shelfFiles();
    for (const { file, read } of others) await writeFile(path.join(directory, 'shelf-files', file), read());
    await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /Shelf files differ/, 'one is missing');
    const own = path.join(directory, 'shelf-files', first.file);
    await writeFile(own, 'A private note.');
    await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /is not the file of the present shelf/);
    await writeFile(own, first.read());
    for (const name of ['old-zh.png', 'notes.txt']) {
      const left = path.join(directory, 'shelf-files', name);
      await writeFile(left, 'left over');
      await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /Shelf files differ/, name);
      await rm(left);
    }
    extra.push(...shelfFiles().map(({ file }) => 'shelf-files/' + file));
    const pdfs = Object.values(createReleaseMetadata(commit, pagesBasePath).pdfs);
    const revised = path.join(directory, pdfs[0].path);
    await writeFile(revised, '%PDF-stale');
    await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /wrong PDF size/);
    for (const pdf of pdfs) {
      await copyFile(new URL(`../site/public${pdf.path}`, import.meta.url), path.join(directory, pdf.path));
    }
    const written = await writeReleaseMetadata(directory, commit, pagesBasePath);
    assert.deepEqual(written.files, ['404.html', ...pdfs.map(pdf => pdf.path.slice(1)), 'release.json', ...extra].sort());
    verifyReleaseMetadata(JSON.parse(await readFile(path.join(directory, 'release.json'), 'utf8')), commit);
    await assert.rejects(writeReleaseMetadata(directory, commit, pagesBasePath), /EEXIST/);
    await symlink(path.join(directory, 'index.html'), path.join(directory, 'leak.html'));
    await assert.rejects(inspectReleaseOutput(directory), /symlinks/);
    await rm(path.join(directory, 'leak.html'));
    await link(path.join(directory, 'index.html'), path.join(directory, 'hard.html'));
    await assert.rejects(inspectReleaseOutput(directory), /ordinary files/);
    await rm(path.join(directory, 'hard.html'));
    await writeFile(path.join(directory, '.env'), 'must not upload');
    await assert.rejects(inspectReleaseOutput(directory), /hidden output/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
