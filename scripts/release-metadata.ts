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
import { previewEditions } from '../site/content/preview-books.ts';
import { revisedVolumeOnePdf, volumeOnePdf, volumeTwoProofs } from '../site/content/downloads.ts';
import { previewRoutes } from '../site/content/preview-routes.ts';
import { site } from '../site/config/site.ts';

export const pagesBasePath = site.publicBasePath;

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
  const sourceDigest = createHash('sha256').update(JSON.stringify(entries.map(({ id, sha256 }) => [id, sha256]))).digest('hex');
  assert.equal(sourceDigest, revisedVolumeOnePdf.sourceChaptersSha256, 'Revised PDF differs from release chapters');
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
  const additionalPages = inventory.filter(file => /^(?:zh\/)?books\/(?:.*\/)?index\.html$/.test(file));
  assert.deepEqual(additionalPages, metadata.additional.map(page => page.route.slice(1) + 'index.html').sort(),
    'Additional book pages differ from release scope');
  const indexes = inventory.filter(file => file.startsWith('search-index/') && file.endsWith('.json'));
  const extraIndexes = metadata.additional.filter(page => page.kind === 'directory')
    .map(page => 'search-index/' + page.bookId + '-' + page.locale + '.json');
  const sheetIndexes = ['search-index/zh.json', 'search-index/en.json', ...extraIndexes];
  const paletteIndexes = sheetIndexes.map(file => file.replace('search-index/', 'search-index/palette-'));
  assert.deepEqual(indexes, [...sheetIndexes, ...paletteIndexes].sort(),
    'Search indexes differ from release scope');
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
