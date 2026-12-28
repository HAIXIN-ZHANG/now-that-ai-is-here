import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { englishAvailability, hasEnglishEdition } from '../site/content/english-edition.ts';
import { chapterPath, validateManifest, type ChapterEntry } from '../site/content/manifest.ts';
import { getOriginalBook, getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { localEntries } from '../site/content/local-edition.ts';
import { localEnglishPairs } from '../site/content/local-english-pairs.ts';
import { parseBasePath } from '../site/config/deployment.ts';
import firstPrint from '../book/print/volume-one/edition.json' with { type: 'json' };
import { inCatalogue } from '../site/config/books.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { revisedVolumeOnePdf, volumeOnePdf, volumeTwoProofs } from '../site/content/downloads.ts';
import { previewRoutes } from '../site/content/preview-routes.ts';
import { shelfFiles } from '../site/content/shelf-files.ts';
import { site } from '../site/config/site.ts';

export const pagesBasePath = site.publicBasePath;

// A5-R6 used the Volume I sources still live at aff7134. Pin both sides of
// each web-only revision so another edit to any chapter needs a fresh review.
const webOnly = new Map([
  ['p2-one-less-click', {
    web: 'c66280d9445936610244dd72558639c4c8fb78e37fe49f76c3e6bbc3b67cd9cf',
    print: '62e245a259a5f301c0c58be76ef4d8e7d6603788139d5cc10a2074581b6eee48',
  }],
  ['p8-reschedule', {
    web: '52363c6d6d42d11556f9134372fb8f53477af957156207476c250d3b2d13ff60',
    print: '25ceb44378d34c3ee4485a6c06f69edbda06190d740564fa2af052f2182753bc',
  }],
  ['p8-stream', {
    web: '0384f00d781dcac779dc3d4db9e149ecadc24dfdd871baf968900c0af32fb76c',
    print: '85f4ce7bd3de665ce922806f30ae358b73ddfed230804b1bb20d4e49d23e4389',
  }],
  ['p8-handout-answer', {
    web: 'e5b1321b37c76cfb507f833331e9ebc7661627da0e9b37b6c54d5c64a662be1a',
    print: '0e2d6448e5bcecb65531fdf5d41bba18216fc86e1d239671edfdfe8ce2d87816',
  }],
  ['p8-good-answer', {
    web: '7501dbc752944c427f8a2dce73c864de9d71a54686a0e74038d537350bb80723',
    print: '0a2e897e754a8c702674b424876c4656d7c25c74d36163ca1c7055d589a05c37',
  }],
  ['P810', {
    web: 'f2e6b280a3a45fd7e4b0a9da809b0a0ff9498611029be5b7f5ea61c6b52aa6db',
    print: '090b132b3140ef2ee3d3b3ff803ede0cf1d0413cd9f678d2d855a7d28ae144bc',
  }],
]);

export function checkVolumeOnePrintSources(entries: readonly ChapterEntry[]) {
  assert.equal(entries.length, 51, 'Expected the complete Volume I print inventory');
  const printSources = entries.map(({ id, sha256 }) => {
    const revision = webOnly.get(id);
    if (revision) assert.equal(sha256, revision.web, `Unreviewed web revision of ${id}`);
    return [id, revision?.print ?? sha256];
  });
  const digest = createHash('sha256').update(JSON.stringify(printSources)).digest('hex');
  assert.equal(digest, revisedVolumeOnePdf.sourceChaptersSha256, 'Revised PDF differs from release chapters');
}

// Match the ordered inventory used by the Volume II A5 print process, including the preface and afterword.
export function checkedVolumeTwoProofs() {
  for (const edition of previewEditions().filter(row => row.bookId === 'life')) {
    const sha256 = createHash('sha256').update(JSON.stringify(edition.entries)).digest('hex');
    assert.equal(sha256, volumeTwoProofs[edition.locale].sourceChaptersSha256,
      `Volume II ${edition.locale} PDF differs from the release chapters`);
  }
  return { lifeZh: volumeTwoProofs.zh, lifeEn: volumeTwoProofs.en };
}

export function createReleaseMetadata(commit: unknown, basePath: string | undefined, entries: readonly ChapterEntry[] = localEntries) {
  assert.ok(typeof commit === 'string' && commit.length === 40, 'A full lowercase commit SHA is required');
  assert.match(commit ?? '', /^[a-f0-9]{40}$/, 'A full lowercase commit SHA is required');
  const prefix = parseBasePath(basePath);
  assert.equal(prefix, pagesBasePath, 'Release prefix must match the Pages project');
  validateManifest(entries);
  checkVolumeOnePrintSources(entries);
  const additional = previewRoutes().map(({ bookId, locale, kind, route, sha256 }) =>
    ({ bookId, locale, kind, route, ...(sha256 ? { sha256 } : {}) }));
  // Publish only the approved identity/hash projection, never source or review paths.
  return {
    version: 1, commit, basePath: prefix,
    pdfs: {
      revised: {
        path: revisedVolumeOnePdf.path, editionCode: revisedVolumeOnePdf.editionCode,
        pages: revisedVolumeOnePdf.pages, bytes: revisedVolumeOnePdf.bytes,
        sha256: revisedVolumeOnePdf.sha256, sourceChaptersSha256: revisedVolumeOnePdf.sourceChaptersSha256,
      },
      first: {
        path: volumeOnePdf.path, pages: volumeOnePdf.pages,
        sha256: firstPrint.approvedPdfSha256, orderedSourceSha256: firstPrint.orderedSourceSha256,
      },
      ...checkedVolumeTwoProofs(),
    },
    english: entries.filter(entry => hasEnglishEdition(entry.id)).map(entry => {
      const identity = { id: entry.id, locale: 'en', route: chapterPath(entry, 'en'), chineseSha256: entry.sha256 };
      if (englishAvailability(entry.id) === 'overview') return { ...identity, kind: 'overview' as const };
      const pair = localEnglishPairs.find(item => item.id === entry.id);
      assert.ok(pair && pair.slug === entry.slug && pair.chineseSha256 === entry.sha256, `Unmatched release adaptation: ${entry.id}`);
      return { ...identity, kind: 'body' as const, sha256: pair.sha256 };
    }),
    chapters: entries.map(entry => ({ id: entry.id, locale: entry.locale, route: chapterPath(entry), sha256: entry.sha256 })),
    additional,
  };
}

export function verifyReleaseMetadata(value: unknown, commit: unknown, basePath: string = pagesBasePath) {
  assert.deepEqual(value, createReleaseMetadata(commit, basePath), 'Public release identity or approved chapter set differs');
}

export function verifyPdfBytes(pdf: { path: string; sha256: string; bytes?: number }, bytes: Uint8Array) {
  if (pdf.bytes !== undefined) assert.equal(bytes.length, pdf.bytes, `${pdf.path}: wrong PDF size`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), pdf.sha256, `${pdf.path}: wrong PDF digest`);
}

// The Pages uploader dereferences links. Refuse them and unexpected hidden content before upload.
export async function inspectReleaseOutput(directory: string) {
  const files: string[] = [];
  async function visit(current: string, relative = '') {
    const info = await lstat(current);
    assert.ok(!info.isSymbolicLink(), `Release output must not contain symlinks: ${relative || '.'}`);
    if (info.isDirectory()) {
      for (const name of await readdir(current)) {
        assert.ok(!name.startsWith('.') || (relative === '' && name === '.nojekyll'), `Unexpected hidden output: ${name}`);
        await visit(path.join(current, name), relative ? `${relative}/${name}` : name);
      }
    } else {
      assert.ok(info.isFile() && info.nlink === 1, `Release output must contain ordinary files only: ${relative}`);
      files.push(relative);
    }
  }
  await visit(directory);
  for (const name of ['index.html', '404.html']) assert.ok(files.includes(name), `Missing export: ${name}`);
  return files.sort();
}

export async function writeReleaseMetadata(directory: string, commit: unknown, basePath: string | undefined) {
  const metadata = createReleaseMetadata(commit, basePath);
  await Promise.all([getRevisedBook(), getOriginalBook(), getReaderEnglishProofs()]);
  const inventory = await inspectReleaseOutput(directory);
  // Do not stamp a private preview as a normal release if the caller lost its environment.
  const additionalPages = inventory.filter(file => /^(?:zh\/)?(?:books\/(?:.*\/)?|shelf\/)?index\.html$/.test(file));
  assert.deepEqual(additionalPages, metadata.additional.map(page => page.route.slice(1) + 'index.html').sort(),
    'Additional book pages differ from release scope');
  const indexes = inventory.filter(file => file.startsWith('search-index/') && file.endsWith('.json'));
  const directories = metadata.additional.filter(page => page.kind === 'directory');
  const indexesOf = (pages: typeof directories) => pages.map(page => 'search-index/' + page.bookId + '-' + page.locale + '.json');
  const catalogueIndexes = ['search-index/zh.json', 'search-index/en.json', ...indexesOf(directories.filter(page => page.bookId !== 'series' && inCatalogue(page.bookId)))];
  const sheetIndexes = [...catalogueIndexes, ...indexesOf(directories.filter(page => page.bookId !== 'series' && !inCatalogue(page.bookId)))];
  // The quick search across books does not open shelf books, so they have no index for it.
  const paletteIndexes = catalogueIndexes.map(file => file.replace('search-index/', 'search-index/palette-'));
  const suggestions = ['search-index/suggestions-en.json', 'search-index/suggestions-zh.json'];
  assert.deepEqual(indexes, [...sheetIndexes, ...paletteIndexes, ...suggestions].sort(),
    'Search indexes differ from release scope');
  const shelf = shelfFiles();
  assert.deepEqual(inventory.filter(file => file.startsWith('shelf-files')), shelf.map(({ file }) => 'shelf-files/' + file).sort(), 'Shelf files differ from release scope');
  for (const { file, read } of shelf) {
    assert.ok(read().equals(await readFile(path.join(directory, 'shelf-files', file))), `shelf-files/${file} is not the file of the present shelf`);
  }
  for (const pdf of Object.values(metadata.pdfs)) {
    verifyPdfBytes(pdf, await readFile(path.join(directory, pdf.path.slice(1))));
  }
  // A fresh build is required. Never follow or overwrite an existing release.json.
  await writeFile(path.join(directory, 'release.json'), `${JSON.stringify(metadata, null, 2)}\n`, { flag: 'wx' });
  const files = await inspectReleaseOutput(directory);
  return { metadata, files };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { metadata, files } = await writeReleaseMetadata(
    fileURLToPath(new URL('../site/out/', import.meta.url)), process.env.RELEASE_SHA, process.env.NEXT_PUBLIC_BASE_PATH,
  );
  console.log(`Release ${metadata.commit}: ${files.length} static files; ${metadata.chapters.length} approved chapters; prefix ${metadata.basePath}`);
}
