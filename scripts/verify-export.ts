import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { parseBasePath, withBasePath } from '../site/config/deployment.ts';
import { bookSelectionPath, getMessages, localePath, type Locale } from '../site/config/i18n.ts';
import { themeStorageKey } from '../site/theme/runtime.ts';
import { bookCatalog, bookRoot, bookScope, hasEdition, inCatalogue, openEdition } from '../site/config/books.ts';
import { seriesMetadataName } from '../site/config/page-metadata.ts';
import { site } from '../site/config/site.ts';
import { bookMapPath, volumeMapPath, volumePartPath, volumeParts } from '../site/config/volume-map-paths.ts';
import { englishAvailability, englishEditionCounts, englishIsComplete, englishOverviewLabel, englishReadingRange, hasEnglishEdition, hasOriginalEnglish, originalEnglishPath, revisedEnglish } from '../site/content/english-edition.ts';
import { getEnglishBook, getOriginalBook, getReaderEnglishBook, getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { chapterPath } from '../site/content/manifest.ts';
import { localEntries } from '../site/content/local-edition.ts';
import { loadEnglishPartOpeners, loadPartOpeners } from '../site/content/part-openers.ts';
import firstEditionFragments from '../site/content/first-edition-fragments.json' with { type: 'json' };
import { loadReadingFigures, type ReadingFigure } from '../site/content/reading-figures.ts';
import { hasEnglishClosingNavigation } from '../site/content/english-closing-navigation.ts';
import printEdition from '../book/print/volume-one/edition.json' with { type: 'json' };
import { verifySearchInformation } from './search-information.ts';
import { verifySharePictures } from './share-pictures.ts';
import { sharePictures } from '../site/config/share-images.ts';
import { verifyHeadingFont } from './heading-characters.ts';
import { volumeOnePdf, revisedVolumeOnePdf, volumeOneDownloadLinks, volumeTwoProofDownload, volumeTwoProofLabel, volumeTwoProofs } from '../site/content/downloads.ts';
import { readingParts } from '../site/content/reading-parts.ts';
import { walkMarkdown } from '../site/content/markdown.ts';
import { buildSearchIndex } from '../site/content/build-search-index.ts';
import { readSearchIndex } from '../site/content/search.ts';
import { buildExplanationIndex, buildSiteIndex } from '../site/content/build-site-index.ts';
import { readExplanationIndex, readSiteIndex } from '../site/content/site-index.ts';
import { explanationIndexFilename, siteIndexFilename } from '../site/components/search/search-source.ts';

import { allUpdates } from '../site/content/all-updates.ts';
import { practiceEditions, practicePair } from '../site/content/practice.ts';
import { listedRoutes, previewRoutes } from '../site/content/preview-routes.ts';
import { shelfOpen, revisedSincePrint as publishedSincePrint } from '../site/config/published.ts';
import { revisedSincePrint } from '../site/content/print-differences.ts';
import { editionChapters, readerEditions, shelfEdition, shelfEditions, shelfNotices } from '../site/content/shelf-books.ts';
import { shelfName, shelfPath } from '../site/config/shelf-section.ts';
import { namesShelf, shelfEntries } from './shelf-entries.ts';

const additional = previewRoutes();
const output = fileURLToPath(new URL('../site/out/', import.meta.url));
const basePath = parseBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
const pages: [string, string, string, string][] = [
  ['books/ai-wrote-it/index.html', 'en', 'AI Wrote It. It Runs. Then What?', '/zh/books/ai-wrote-it/'],
  ['zh/books/ai-wrote-it/index.html', 'zh-CN', 'AI 写完了，能跑，然后呢？', '/books/ai-wrote-it/'],
  ['read/index.html', 'en', 'Chapters | AI Wrote It. It Runs. Then What?', '/zh/read/'],
  ['zh/read/index.html', 'zh-CN', '章节目录 | AI 写完了，能跑，然后呢？', '/read/'],
  ['404.html', 'en', 'This page seems to have wandered off | Now That AI Is Here', '/zh/'],
];
assert.deepEqual(publishedSincePrint, revisedSincePrint(), 'The PDF links name other chapters than those that differ. Build again');

const [chapters, originals, translations, originalEnglish, proofs, partOpeners] = await Promise.all([
  getRevisedBook(), getOriginalBook(), getReaderEnglishBook(), getEnglishBook(), getReaderEnglishProofs(), loadPartOpeners(),
]);
assert.deepEqual(chapters.map(({ entry }) => entry.id), localEntries.map(entry => entry.id), 'Expected every listed chapter once');
assert.deepEqual(chapters.map(({ entry }) => [entry.id, entry.slug]), originals.map(({ entry }) => [entry.id, entry.slug]),
  'Revised Chinese and original archive inventories differ');
const english = chapters.filter(chapter => hasEnglishEdition(chapter.entry.id));
const availability = englishEditionCounts(chapters.map(chapter => chapter.entry));
assert.deepEqual(availability, { preface: 1, full: chapters.length - 2, closing: 1, overview: 0, unavailable: 0 },
  'Expected the whole book in English');
const englishParts = await loadEnglishPartOpeners(translations);
assert.deepEqual(proofs.map(({ body }) => body.entry.id), translations.map(({ entry }) => entry.id),
  'An English full entry is missing a verified pairing with the current Chinese source');
assert.equal(availability.full + availability.preface + availability.closing, translations.length, 'English counts must match the verified manuscripts');
assert.equal(availability.overview, english.length - translations.length, 'Overview counts must match the available routes');
type Chapter = typeof chapters[number];
type ChapterPage = {
  route: string;
  chapter: Chapter;
  body?: Chapter;
  alternate?: string;
  archived: boolean;
};
const chapterPages = new Map<string, ChapterPage>();
// A footer download shows its name, then the size and scope on a second line.
function footerDownload({ name, detail }: { name: string; detail: string }) {
  return `${escapeHtml(name)}<small>${escapeHtml(detail)}</small>`;
}

function addChapter(page: ChapterPage, language: 'en' | 'zh-CN', title: string, counterpart: string) {
  const file = page.route.slice(1) + 'index.html';
  chapterPages.set(file, page);
  pages.push([file, language, title + ' | ' + getMessages(language === 'en' ? 'en' : 'zh').title, counterpart]);
}
for (const chapter of english) {
  const { entry } = chapter;
  const body = translations.find(item => item.entry.id === entry.id);
  const zh = chapterPath(entry);
  addChapter({ route: chapterPath(entry, 'en'), chapter, body, alternate: zh, archived: false }, 'en',
    revisedEnglish(entry.id)?.title ?? getMessages('en').chapterLabels[entry.id], zh);
  if (revisedEnglish(entry.id) && hasOriginalEnglish(entry.id)) {
    const archive = originals.find(item => item.entry.id === entry.id);
    assert.ok(archive);
    const originalBody = originalEnglish.find(item => item.entry.id === entry.id);
    addChapter({ route: originalEnglishPath(entry.slug), chapter: archive, body: originalBody, archived: true },
      'en', getMessages('en').chapterLabels[entry.id] + ' · Original edition', chapterPath(archive.entry));
  }
}

for (const edition of [
  { ...volumeOnePdf, sha256: printEdition.approvedPdfSha256, bytes: undefined },
  revisedVolumeOnePdf,
  ...Object.values(volumeTwoProofs),
]) {
  const pdf = await readFile(path.join(output, edition.path.slice(1)));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', `${edition.path}: download must be a real PDF`);
  assert.equal(createHash('sha256').update(pdf).digest('hex'), edition.sha256, `${edition.path}: differs from the approved A5`);
  if (edition.bytes !== undefined) assert.equal(pdf.length, edition.bytes, `${edition.path}: incorrect file size`);
}
for (const chapter of [...chapters, ...originals]) {
  const { entry } = chapter;
  const archived = entry.archived === true;
  const alternate = !archived && hasEnglishEdition(entry.id) ? chapterPath(entry, 'en') : undefined;
  const counterpart = alternate ?? (archived && revisedEnglish(entry.id) && hasOriginalEnglish(entry.id)
    ? originalEnglishPath(entry.slug) : archived && hasOriginalEnglish(entry.id) ? chapterPath(entry, 'en') : '/read/');
  addChapter({ route: chapterPath(entry), chapter, body: chapter, alternate, archived }, 'zh-CN', chapter.title + (archived ? ' · 初版' : ''), counterpart);
}
for (const locale of ['zh', 'en'] as const) {
  const source = locale === 'en' ? englishParts : partOpeners;
  const language = getMessages(locale).lang;
  const other = locale === 'en' ? 'zh' : 'en';
  for (const part of source.sections) pages.push([
    volumePartPath(part.part, locale).slice(1) + 'index.html', language, part.title, volumePartPath(part.part, other),
  ]);
  const mapTitle = locale === 'en' ? 'A map of the book' : '全书地图';
  pages.push([bookMapPath(locale).slice(1) + 'index.html', language, mapTitle + ' | ' + getMessages(locale).title, bookMapPath(other)]);
}
for (const edition of Object.values(practiceEditions)) {
  const { locale } = edition;
  for (const { route, title } of edition.routes()) {
    const alternate = practicePair(locale, route) ?? (locale === 'zh' ? '/#practice' : '/zh/#practice');
    pages.push([route.slice(1) + 'index.html', getMessages(locale).lang, title + ' | ' + seriesMetadataName(locale), alternate]);
  }
}
const frameworkPages = ['404/index.html', '_not-found/index.html'];
// The four archived HTML pages now link to the published edition. Their 14
// assets retain the original digests. Neither set belongs in the search indexes.
const trialFiles: Readonly<Record<string, string>> = {
  'assets/reading.css': 'edbaa56520a27aec1cdc2765850b39e8fc003a845622009cd306aebe7eff07d9',
  'assets/reading.js': '048b6425e685fde13bd494a00acc7532e24ab704cee066e06daf62830d2b5fb4',
  'figures/a-page-and-a-system/browser-service-database-en.svg': '52a122fa4f37abdad14ab7d1440aab5630f421b7035a740c3186e376bbd0c981',
  'figures/a-page-and-a-system/browser-service-database.svg': '2b2d66dcf045b59b83768ee97983055f842dce3519bfa4a37b337aa4fc38e4c2',
  'figures/a-page-and-a-system/enrolment-page-states-en.svg': 'ea9ceb62b4bb790770fc3086c0b8fb7f78202f4b5318516f4b6c19850fbefbfa',
  'figures/a-page-and-a-system/enrolment-page-states.svg': '5a7e6e5c711c124fc633711cd330a9738c3859e01b461dfacb66d01e373abe49',
  'figures/a-page-and-a-system/enrolment-response-lost-en.svg': 'aa44e5d2c3d16c44b9869cab918a602b666b7ec9728d0a2050bbfe324276fba6',
  'figures/a-page-and-a-system/enrolment-response-lost.svg': '7401df4c9e32959fdc4a7a3f844d5a135b7729a1dfecc4122233975eed7e325a',
  'figures/browser-foundations/resource-execution-screen-en.svg': '951c2bfda174767578fdb07ccbacc6dbacd4c8314377893f28ffb2f5445b3589',
  'figures/browser-foundations/resource-execution-screen.svg': 'f638bd05098f0e4377910412920ae03dc9b516ce3ee25b99b34d28e85ad76aa3',
  'figures/browser-foundations/search-feedback-without-a-frame-en.svg': '384a796383d8039a40827e668195ddfee5a2a5ee5ecbd6c61048529c1d19fce6',
  'figures/browser-foundations/search-feedback-without-a-frame.svg': 'e1bec6293a6d6847237866041b284eb874d7e62d0f10ad6d4e194f86c256dfe8',
  'figures/browser-foundations/title-to-screen-en.svg': '62b83af1f01adcdf2a07456e6d615fa9a2973fc2d3ee89a484e4657061d7607b',
  'figures/browser-foundations/title-to-screen.svg': '677f963886556450dc6db1caae8b769300ee6b360077ce4d527ea6bde45aea46',
  'index.html': 'a02c83be2b564445533c0362217921e1fd638e001e34b93c1741a2a4f9893bb3',
  'read/proof/a-page-and-a-system/index.html': '71092ecee65e1e13af052984394c063498be698fb24c6daf4d2045076599df87',
  'read/proof/browser-foundations/index.html': 'b719f13e85fdf9baa6dd1018405d781013762165c684ac0d75f932448360e12e',
  'zh/read/preview-browser-foundations/index.html': '5a9a60e5fef2b41369983ab2124daae21a90df550de50dfca286da0bb3331cf8',
};
const trialPages = Object.keys(trialFiles).filter(file => file.endsWith('.html'));
const actualPages = (await readdir(output, { recursive: true })).filter(file => file.endsWith('.html'));
// Volume I's introduction is checked both as a page of the volume and as a release record.
assert.deepEqual(actualPages.sort(), [...new Set([...pages.map(([page]) => page), ...additional.map(item => item.route.slice(1) + 'index.html')]), ...frameworkPages, ...trialPages.map(page => 'beta/' + page)].sort(),
  'Unexpected public page inventory');
// A shelf book without a cover shares no picture, because another book's would mislead. Neither does a notice: its text is gone.
const pictureless = new Set(additional.filter(({ bookId, locale, kind }) => kind === 'notice' || bookId !== 'series' && !inCatalogue(bookId) &&
  !shelfEdition(bookId, locale)?.shelf.cover).map(item => item.route.slice(1) + 'index.html'));
// The trial has its own "Archived preview" label. Chapters also discuss
// document previews. Only private release markers are invalid on public pages.
for (const file of actualPages) {
  const html = await readFile(path.join(output, file), 'utf8');
  if (file !== '404.html' && !frameworkPages.includes(file) && !file.startsWith('beta/') && !pictureless.has(file)) {
    const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
    const image = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag))
      .find(meta => meta.property === 'og:image')?.content;
    assert.ok(image, file + ': missing og:image');
    const url = new URL(image);
    const prefix = site.publicBasePath + '/';
    assert.ok(url.origin === site.publicOrigin && url.pathname.startsWith(prefix), file + ': unexpected og:image URL');
    const asset = url.pathname.slice(prefix.length);
    assert.ok((await stat(path.join(output, asset))).isFile(), file + ': missing share image file');
  }
  // Chapter 33 uses this exact sentence in its access-control example and hydration data.
  const markup = file === 'read/p6-cost/index.html'
    ? html.replaceAll('A private preview for School A still has to go to the right people.', '')
    : html;
  const text = markup.replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160|#xA0);/gi, ' ');
  const privateMarker = /\bprivate[\s-]+(?:proof|preview)\b/i;
  assert.doesNotMatch(text, privateMarker, file + ': private release marker');
  assert.doesNotMatch(markup, privateMarker, file + ': private release marker in markup');
}
let checked = 0;

for (const [variant, width, height] of [['desktop', 410, 112], ['mobile', 304, 54]]) {
  const asset = await readFile(path.join(output, `illustrations/home-systems-${variant}.svg`), 'utf8');
  assert.ok(asset.startsWith('<svg') && asset.includes(`width="${width}"`) && asset.includes(`height="${height}"`),
    `Approved ${variant} enrolment SVG dimensions changed`);
}


function attributes(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name.toLowerCase(), value.replaceAll('&amp;', '&')]));
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

const archiveFragments: Readonly<Record<string, readonly string[]>> = firstEditionFragments;
const canonicalUrl = (route: string) => new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href;

// Every page that names a translation names itself too. Any other language gets the English page.
const languageLinks = (en: string, zh: string) =>
  [['en', canonicalUrl(en)], ['zh-Hans', canonicalUrl(zh)], ['x-default', canonicalUrl(en)]];

function verifyFeedLink(head: string, page: string, zh: boolean) {
  const links = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
  const feed = links.filter(link => link.type === 'application/rss+xml');
  assert.deepEqual(feed.map(link => [link.rel, link.href, link.hreflang]), [
    ['alternate', canonicalUrl(zh ? '/zh/updates/feed.xml' : '/updates/feed.xml'), undefined],
  ], page + ': incorrect RSS discovery');
}

type ChapterView = {
  html: string; page: string; record: ChapterPage; language: string;
  links: readonly Record<string, string>[];
};
type Manuscript = NonNullable<ChapterPage['body']>;

function verifyChapterHead(head: string, { page, record: { route, archived, alternate }, language }: ChapterView) {
  const zh = language === 'zh-CN';
  const meta = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
  const headLinks = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
  assert.deepEqual(headLinks.filter(link => link.rel === 'canonical').map(link => link.href),
    [canonicalUrl(route)], `${page}: wrong canonical`);
  assert.equal(meta.some(item => item.name === 'robots' && /\bnoindex\b/.test(item.content)), archived,
    `${page}: incorrect indexing status`);
  if (archived) assert.ok(meta.some(item => item.name === 'robots' &&
    item.content.split(/\s*,\s*/).includes('follow')), `${page}: original archive must retain link following`);
  const alternates = headLinks.filter(link => link.rel === 'alternate' && link.hreflang)
    .map(link => [link.hreflang, link.href]);
  assert.deepEqual(alternates, alternate ? languageLinks(zh ? alternate : route, zh ? route : alternate) : [],
    `${page}: incorrect reciprocal language metadata`);
}

function verifyManuscript(attrs: Record<string, string>, content: string, body: Manuscript, { html, page, links, language }: ChapterView) {
  const zh = language === 'zh-CN';
  assert.deepEqual([attrs['data-chapter-id'], attrs['data-source-sha256']], [body.entry.id, body.entry.sha256],
    `${page}: wrong reviewed source identity`);
  const articleTags = [...content.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => tag);
  assert.ok(!articleTags.some(tag => /^<(?:script|iframe)\b/i.test(tag) ||
    Object.keys(attributes(tag)).some(name => /^on[a-z]+$/i.test(name))), `${page}: executable manuscript HTML`);
  assert.doesNotMatch(content, /中文初稿 · 待 review|O1 打样|book\/(?:drafts|revisions|adaptations)\//,
    `${page}: internal authoring material exposed`);
  const ids = [...html.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag).id).filter(id => id !== undefined);
  const uniqueIds = new Set(ids);
  assert.equal(ids.length, uniqueIds.size, `${page}: duplicate DOM IDs`);
  for (const id of body.headingIds) assert.ok(uniqueIds.has(id), `${page}: missing source heading ${id}`);
  for (const { href } of links.filter(link => link.href?.startsWith('#'))) {
    assert.ok(uniqueIds.has(decodeURIComponent(href.slice(1))), `${page}: broken heading anchor ${href}`);
  }
  const counts = { table: 0, code: 0 };
  const bodyHrefs = new Set([...content.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
  const last = body.tree.children.at(-1);
  const consolidatedLinks = !zh && hasEnglishClosingNavigation(last, chapters.map(item => item.entry)) && last?.type === 'paragraph'
    ? new Set(last.children) : new Set();
  walkMarkdown(body.tree, node => {
    if (node.type === 'table' || node.type === 'code') counts[node.type]++;
    if (node.type === 'code') assert.ok(content.includes(escapeHtml(node.value)), `${page}: source code text changed`);
    if (node.type === 'link' && !consolidatedLinks.has(node)) {
      const href = node.url.startsWith('/') ? basePath + node.url : node.url;
      assert.ok(bodyHrefs.has(href), `${page}: authored link missing: ${href}`);
    }
  });
  assert.equal((content.match(/<table\b/g) || []).length, counts.table, `${page}: source tables missing`);
  assert.equal((content.match(/<pre\b/g) || []).length, counts.code, `${page}: source code/diagrams missing`);
}

function verifyReaderTools(body: Manuscript, articleStart: number, { html, page, language }: ChapterView) {
  const zh = language === 'zh-CN';
  const locale = zh ? 'zh' : 'en';
  const messages = getMessages(locale);
  const tools = html.slice(html.indexOf('class="reading-tools reader-dock-controls"'), articleStart);
  assert.ok(html.includes(`data-reader-locale="${locale}" data-enhanced="false"`) &&
    html.includes('class="site-header reader-header"') &&
    (tools.match(/<details[^>]*name="reader-tools"/g) || []).length === 1,
  `${page}: unified static reader navigation missing`);
  assert.ok(!html.includes('class="reading-attribution"'), `${page}: old sidebar attribution remains`);
  const bookPanel = tools.match(/class="reader-book-navigation"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(bookPanel, `${page}: missing static chapter navigation`);
  const bookNavigation = bookPanel.match(/<div\b[^>]*id="reader-book-navigation"[^>]*>([\s\S]*?)<\/div>/)?.[1];
  assert.ok(bookNavigation && !bookNavigation.includes(escapeHtml(messages.authorName)) && !bookNavigation.includes('class="book-info"'),
    `${page}: book information mixed into chapter navigation`);
  const bookInfos = [...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('book-info'));
  assert.equal(bookInfos.length, 1, `${page}: book information missing or duplicated`);
  assert.ok(bookPanel.includes('class="book-info"'), `${page}: chapter navigation does not expose book information`);
  for (const [, tag, info] of bookInfos) {
    assert.equal(attributes(tag)['aria-label'], messages.bookInformation, `${page}: book information label differs`);
    assert.ok(info.includes(`class="book-info-label">${escapeHtml(messages.authorCaption)}</span>`) &&
      info.includes(`class="book-info-name">${escapeHtml(messages.authorName)}</span>`), `${page}: book author missing`);
    assert.ok(info.includes(site.issues), `${page}: book information feedback missing`);
  }
  const outlineLabel = zh ? '本章目录' : 'On this page';
  const outline = tools.match(new RegExp(`<nav\\b(?=[^>]*aria-label="${outlineLabel}")[^>]*>([\\s\\S]*?)</nav>`))?.[1];
  assert.equal(outline !== undefined, body.headings.length > 0, `${page}: incorrect chapter outline presence`);
  for (const { id } of body.headings) {
    assert.ok(outline?.includes(`href="#${encodeURIComponent(id)}"`), `${page}: chapter outline omits ${id}`);
  }
}

function verifyChineseEdition(content: string, { html, page, record: { chapter, archived }, links }: ChapterView) {
  const messages = getMessages('zh');
  const articleIds = new Map([...content.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => attributes(tag))
    .filter(tag => tag.id).map(tag => [tag.id, tag]));
  const bodyHrefs = new Set([...content.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
  assert.ok(html.includes(messages.chineseEdition), `${page}: missing truthful edition context`);
  if (archived && chapter.entry.id === 'G01') {
    assert.ok(content.includes(`src="${basePath}/illustrations/home-systems-desktop.svg"`) &&
      content.includes(`srcSet="${basePath}/illustrations/home-systems-mobile.svg"`),
    `${page}: original responsive system illustration missing`);
  }
  for (const id of archiveFragments[chapter.entry.slug] ?? []) {
    const target = articleIds.get(id);
    assert.ok(target, `${page}: legacy fragment missing: ${id}`);
    if (target.class?.split(/\s+/).includes('first-edition-fragment')) {
      const original = chapterPath({ ...chapter.entry, archived: true });
      assert.ok(!archived && target.tabindex === '-1' && target['aria-label'] === '这一段来自初版' &&
        bodyHrefs.has(basePath + original + '#' + encodeURIComponent(id)), `${page}: broken archive landing for ${id}`);
    }
  }
  const comparison = chapterPath({ ...chapter.entry, archived: archived ? undefined : true });
  assert.ok(bodyHrefs.has(basePath + comparison), `${page}: missing paired Chinese edition link`);
  const order = archived ? originals : chapters;
  const position = order.indexOf(chapter);
  for (const [rel, adjacent] of [['prev', order[position - 1]], ['next', order[position + 1]]] as const) {
    const destinations = links.filter(link => link.rel === rel).map(link => link.href);
    assert.deepEqual(destinations, adjacent ? [basePath + chapterPath(adjacent.entry)] : [], `${page}: wrong ${rel} chapter`);
  }
  assert.equal(html.includes(messages.pagination.last), position === order.length - 1, `${page}: incorrect last-chapter state`);
}

function verifyChapterPage(head: string, view: ChapterView) {
  const { html, page, record: { chapter, body }, language } = view;
  verifyChapterHead(head, view);
  const article = html.match(/<article\b([^>]*)>([\s\S]*?)<\/article>/);
  assert.ok(article, `${page}: missing chapter article`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: expected one chapter H1`);
  const attrs = attributes(article[1]);
  if (!body) {
    assert.equal(attrs['data-chapter-overview'], chapter.entry.id, `${page}: missing approved overview`);
    assert.equal(attrs['data-source-sha256'], undefined, `${page}: overview represented as a full chapter`);
    return;
  }
  verifyManuscript(attrs, article[2], body, view);
  verifyReaderTools(body, article.index!, view);
  if (language === 'zh-CN') verifyChineseEdition(article[2], view);
}

async function verifyFigures(html: string, page: string, { body, archived }: ChapterPage) {
  if (!body) return;
  const proof = body.entry.locale === 'en' && !archived
    ? proofs.find(item => item.body.entry.id === body.entry.id) : undefined;
  const figures: ReadingFigure[] = proof ? [...proof.figures.values(), ...proof.overlays.values()]
    : [...Array.from(body.markdownFigures?.values() ?? [], item => item.figure), ...(await loadReadingFigures(body)).values()];
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
  const rendered = [...article.matchAll(/<figure\b([^>]*)>/g)].map(([, tag]) => attributes(tag)['data-chapter-figure']).filter(Boolean);
  assert.deepEqual(rendered.sort(), figures.map(figure => figure.number).sort(), `${page}: incorrect reviewed figure inventory`);
  for (const figure of figures) {
    assert.ok(article.includes(`href="${basePath}${figure.url}"`) &&
      article.includes(`aria-label="${escapeHtml(figure.alt)}"`) && article.includes(escapeHtml(figure.caption)),
    `${page}: figure ${figure.number} missing its original link, alt text or caption`);
    assert.deepEqual(await readFile(path.join(output, figure.url)), Buffer.from(figure.svg, 'utf8'),
      `${page}: exported SVG differs from the verified figure ${figure.number}`);
  }
}

for (const [page, language, title, alternatePath] of pages) {
  const html = await readFile(path.join(output, page), 'utf8');
  assert.ok(html.includes(`<html lang="${language}"`), `${page}: incorrect document language`);
  assert.ok(html.includes(`<title>${escapeHtml(title)}</title>`), `${page}: incorrect page title`);
  assert.match(html, /id="main"/, `${page}: missing skip-link target`);
  assert.match(html, /now-that-ai-is-here\/issues/, `${page}: outdated issue URL`);
  assert.ok(html.includes('class="search-dialog"') && html.includes('aria-haspopup="dialog"'), `${page}: missing search dialog or trigger`);
  const messages = getMessages(language === 'en' ? 'en' : 'zh');
  const footers = [...html.matchAll(/<footer\b([^>]*)>([\s\S]*?)<\/footer>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('site-footer'));
  assert.equal(footers.length, 1, `${page}: expected one site footer`);
  assert.ok(footers[0][2].includes(escapeHtml(messages.editionLabel)), `${page}: missing footer edition`);
  const bylines = [...footers[0][2].matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('footer-byline'));
  assert.equal(bylines.length, 1, `${page}: expected one footer author line`);
  assert.equal(bylines[0][2].replace(/<!--[\s\S]*?-->/g, ''), escapeHtml(messages.authorLabel + messages.authorName),
    `${page}: incorrect localized footer author`);

  // Verify the actual production-serialized head script, not only its source function.
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] || '';
  if (page !== '404.html') verifyFeedLink(head, page, language === 'zh-CN');
  const bootstrap = head.match(/<script\b[^>]*id="btf-theme-bootstrap"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(bootstrap, `${page}: missing pre-body theme bootstrap`);
  for (const [stored, dark, expected, preference] of [
    [null, true, 'dark', 'system'], ['invalid', true, 'dark', 'system'],
    ['light', true, 'light', 'light'], ['dark', false, 'dark', 'dark'],
  ]) {
    const dataset: Record<string, string> = {};
    const window = {
      localStorage: { getItem: (key: string) => { assert.equal(key, themeStorageKey); return stored; } },
      matchMedia: () => ({ matches: dark, addEventListener() {} }),
      addEventListener() {},
    };
    vm.runInNewContext(bootstrap, { window, document: { documentElement: { dataset } } }, { timeout: 1000 });
    assert.equal(dataset.theme, expected, `${page}: emitted script resolves the wrong appearance`);
    assert.equal(dataset.themePreference, preference, `${page}: emitted script confuses preference and appearance`);
  }

  const alternateLanguage = language === 'en' ? 'zh' : 'en';
  const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
  if (/^(?:zh\/)?(?:read|books\/ai-wrote-it)\/index\.html$/.test(page)) {
    const mainDownloads = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      .map(([, tag, text]) => ({ attrs: attributes(tag), label: text }))
      .filter(({ attrs }) => attrs['data-pdf-edition']);
    const expected = volumeOneDownloadLinks(language === 'en' ? 'en' : 'zh');
    assert.ok(mainDownloads.length >= expected.length && mainDownloads.length % expected.length === 0,
      `${page}: missing a complete pair of A5 downloads`);
    for (const [index, { attrs, label }] of mainDownloads.entries()) {
      const edition = expected[index % expected.length];
      assert.equal(attrs['data-pdf-edition'], edition.edition, `${page}: the revised PDF must come first`);
      assert.equal(attrs.href, basePath + edition.path, `${page}: incorrect edition path`);
      assert.ok([escapeHtml(edition.label), footerDownload(edition)].includes(label), `${page}: incorrect localized edition label`);
      assert.ok(Object.hasOwn(attrs, 'download'), `${page}: PDF link lost download behavior`);
    }
  }
  assert.ok(links.some(link => link.href === 'https://github.com/HAIXIN-ZHANG/now-that-ai-is-here'),
    `${page}: incorrect repository link`);
  assert.ok(links.some(link => link.href === 'https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/issues'),
    `${page}: incorrect feedback link`);
  assert.ok(!html.includes('/beyond-the-frontend') && !html.includes('Beyond the Frontend'),
    `${page}: former brand or deployment path remains in the exported page`);
  assert.ok(links.some(link => link.hreflang === alternateLanguage && link.href === `${basePath}${alternatePath}`),
    `${page}: incorrect language-switch destination`);

  if (page === '404.html') {
    assert.ok(html.includes('This page seems to have wandered off') && html.includes('这一页好像走丢了'), '404 must offer both languages');
    const metadata = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.ok(metadata.some(meta => meta.name === 'robots' && /\bnoindex\b/.test(meta.content || '')),
      '404 must be excluded from search-engine indexing');
  }

  const chapterPage = chapterPages.get(page);
  if (chapterPage) {
    verifyChapterPage(head, { html, page, record: chapterPage, language, links });
    await verifyFigures(html, page, chapterPage);
  }
  const mapLocale = language === 'en' ? 'en' : 'zh';
  const mapSource = mapLocale === 'en' ? englishParts : partOpeners;
  const book = mapLocale === 'en' ? translations : chapters;
  const part = mapSource.sections.find(item => page === volumePartPath(item.part, mapLocale).slice(1) + 'index.html');
  if (part || page === bookMapPath(mapLocale).slice(1) + 'index.html') {
    const metadata = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.ok(!metadata.some(meta => meta.name === 'robots' && /\bnoindex\b/.test(meta.content || '')),
      `${page}: a public map or part opener still carries a private-proof indexing restriction`);
  }
  if (part) {
    assert.ok(html.includes(escapeHtml(part.introduction)), `${page}: reviewed part opener missing`);
    const expected = book.filter(item => item.entry.part === part.part).map(item => basePath + chapterPath(item.entry));
    for (const href of expected) assert.ok(links.some(link => link.href === href), `${page}: part chapter missing: ${href}`);
  }
  if (page === bookMapPath(mapLocale).slice(1) + 'index.html') {
    assert.ok(html.includes(escapeHtml(mapSource.mapIntroduction)), 'Map: approved introduction missing');
    for (const layer of mapSource.layers) {
      assert.ok(html.includes(escapeHtml(layer.name)) && html.includes(escapeHtml(layer.description)), 'Map: approved layer missing');
    }
    for (const part of volumeParts) {
      assert.ok(html.includes(`id="part-${part}"`) && links.some(link => link.href === basePath + volumePartPath(part, mapLocale)),
        `Map: part ${part} is not reachable`);
    }
  }
  if (page === 'read/index.html' || page === 'zh/read/index.html') {
    const locale = language === 'en' ? 'en' : 'zh';
    const expected = locale === 'en' ? english : chapters;
    for (const part of readingParts(expected.map(chapter => chapter.entry), locale)) {
      const heading = html.match(new RegExp(`<h2 id="${part.id}">([\\s\\S]*?)</h2>`))?.[1];
      assert.ok(heading?.includes(escapeHtml(part.title)), `${page}: reading part absent`);
    }
    const chapterLists = [...html.matchAll(/<ol class="available-chapters[^"]*"[^>]*>([\s\S]*?)<\/ol>/g)];
    const destinations = chapterLists.flatMap(([, list]) =>
      [...list.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
    assert.deepEqual(destinations, expected.map(item => basePath + chapterPath(item.entry, locale)),
      `${page}: missing, duplicated or misplaced directory entry`);
    if (locale === 'zh') {
      const closing = chapters.at(-1);
      assert.ok(closing, 'Missing closing chapter');
      for (const heading of closing.headings.filter(item => item.level === 2)) assert.ok(links.some(link =>
        link.href === basePath + chapterPath(closing.entry) + '#' + encodeURIComponent(heading.id)), `${page}: closing section link missing`);
      assert.ok(links.some(link => link.href === basePath + volumeMapPath), 'Chinese directory: map missing');
      for (const part of volumeParts) assert.ok(links.some(link => link.href === basePath + volumePartPath(part)),
        `Chinese directory: part ${part} opener missing`);
    } else {
      const statuses = chapterLists.flatMap(([, list]) =>
        [...list.matchAll(/data-english-availability="([^"]+)"/g)].map(([, status]) => status));
      const complete = englishIsComplete(availability);
      assert.equal(html.includes('Available in English:'), !complete, 'English directory: range note does not match availability');
      assert.deepEqual(statuses, english.map(({ entry }) => englishAvailability(entry.id)), 'Incorrect English directory status');
      assert.equal(html.includes('Overviews link to the full chapters in Chinese.'), availability.overview > 0,
        'English overview explanation does not match availability');
      assert.ok(html.includes(escapeHtml(bookCatalog.work.editions.en.availability(chapters.length))),
        'English directory: incorrect edition coverage');
      assert.doesNotMatch(html, /selected chapters (?:are available )?in English/i, 'Full English directory has partial-edition copy');
      assert.ok(html.includes('Complete editions in English and Chinese'), 'English directory footer: complete edition missing');
      assert.ok(links.some(link => link.href === basePath + bookMapPath('en')), 'English directory: map missing');
      for (const part of volumeParts) assert.ok(links.some(link => link.href === basePath + volumePartPath(part, 'en')),
        `English directory: part ${part} opener missing`);
      for (const chapter of chapters.filter(({ entry }) => !hasEnglishEdition(entry.id))) {
        assert.ok(links.some(link => link.href === basePath + chapterPath(chapter.entry) && link.hreflang === 'zh'),
          `English directory: missing Chinese route for ${chapter.entry.id}`);
      }
    }
  }

  await verifyLocalLinks(html, links, page);
}

// Volume I's entrance: its cover, the first chapter, the contents and the other two books.
function verifyEntrance(html: string, page: string, locale: Locale) {
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: a book's page requires one real H1`);
  assert.ok(html.includes(escapeHtml(getMessages(locale).description)), `${page}: approved description changed`);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const cover = /<div class="tilting-cover"[\s\S]*?(<img\b[^>]*>)/.exec(main)?.[1];
  assert.ok(cover && main.includes('id="book-title"') && main.includes('id="reading-routes"'), `${page}: cover, title or reading routes missing`);
  assert.equal(attributes(cover).src, basePath + bookCatalog.work.editions[locale].readerCover, `${page}: wrong Volume I cover`);
  const others = main.match(/<nav class="other-books" id="books"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(others, `${page}: missing the other two books`);
  const companions = Object.values(bookCatalog).filter(book => book.id !== 'work');
  assert.deepEqual([...others.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attributes(tag)).map(image => [image['data-book'], image.src]),
    companions.map(book => [book.id, basePath + book.editions[locale].readerCover]), `${page}: incorrect covers of the other books`);
  const linked = (part: string) => [...part.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
  assert.ok(linked(others).every(link => !link['aria-current']), `${page}: another book marked as the current one`);
  assert.deepEqual(linked(others).map(link => link.href), [
    basePath + bookSelectionPath(locale),
    ...companions.filter(book => hasEdition(book.id, locale)).map(book => openEdition(book.id, locale))
      .flatMap(({ home, entry }) => [basePath + home, basePath + entry + 'opening/']),
  ], `${page}: incorrect links to the other books`);
  const entry = locale === 'en' ? chapterPath(translations[0].entry, 'en') : chapterPath(chapters[0].entry);
  const start = main.slice(main.indexOf('id="start-reading"'), main.indexOf('id="edition-title"'));
  assert.deepEqual(linked(start).map(link => link.href), [basePath + entry, basePath + bookCatalog.work.editions[locale].entry],
    `${page}: expected the first chapter and the contents of the same edition`);
  assert.match(linked(start)[0].class, /\bpg-button--variant_primary\b/, `${page}: the first chapter must be the strong action`);
  assert.deepEqual(linked(html.slice(0, html.indexOf('<main'))).concat(linked(main)).filter(link => link['aria-current']).map(link => [link.href, link['aria-current']]),
    [[basePath + localePath(locale) + '#read', 'true']], `${page}: the header must mark the books' section and nothing else`);
  assert.ok(!html.includes('figma.com/api/mcp/asset/'), `${page}: expiring design URL exposed`);
  const text = main.replace(/<!--[^]*?-->|<[^>]+>/g, '');
  assert.ok(text.includes(escapeHtml(bookCatalog.work.editions[locale].availability((locale === 'en' ? translations : chapters).length))), `${page}: the number of chapters is incorrect`);
  if (locale === 'en') {
    assert.equal(text.includes(`Available in English: ${englishReadingRange(availability)}.`), !englishIsComplete(availability),
      `${page}: English range note does not match availability`);
    assert.equal(text.includes(`Also available: ${englishOverviewLabel(availability.overview)}.`), availability.overview > 0,
      `${page}: English overview count is incorrect`);
  }
}

async function verifyLocalLinks(html: string, links: Record<string, string>[], page: string) {
  for (const { href } of links.filter(link => link.href?.startsWith('/') && link.href.includes('#'))) {
    const url = new URL(href, 'https://static.invalid');
    assert.ok(!basePath || url.pathname.startsWith(basePath + '/'), `${page}: fragment link escaped its base path`);
    const target = await readFile(path.join(output, url.pathname.slice(basePath.length), 'index.html'), 'utf8');
    assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${page}: broken cross-page fragment ${href}`);
    checked++;
  }

  // Validate emitted links and assets against the actual static export, not dev routing.
  for (const [, attribute] of html.matchAll(/\b(?:href|src)="([^"#]+)"/g)) {
    if (!attribute.startsWith('/')) continue;
    const url = new URL(attribute.replaceAll('&amp;', '&'), 'https://static.invalid');
    assert.equal(url.origin, 'https://static.invalid', `${page}: unexpected external asset`);
    assert.ok(!basePath || url.pathname.startsWith(`${basePath}/`), `${page}: missing base path: ${attribute}`);
    let relative = decodeURIComponent(url.pathname.slice(basePath.length));
    if (relative.endsWith('/')) relative += 'index.html';
    const target = path.resolve(output, `.${relative}`);
    assert.ok(target.startsWith(`${path.resolve(output)}${path.sep}`), `${page}: invalid asset path`);
    assert.ok((await stat(target)).isFile(), `${page}: missing asset ${attribute}`);
    checked += 1;
  }
}

const expectedRoutes = pages.filter(([page]) => page !== '404.html' && !chapterPages.get(page)?.archived)
  .map(([page]) => '/' + page.slice(0, -'index.html'.length));
// The project shows checklist topics in its own order. Each copy names the checklist page as canonical and stays out of the sitemap.
// Work this out from the exported files alone, so a mistake in the content module cannot approve itself.
const practicePages = expectedRoutes.filter(route => route.startsWith('/zh/practice/') || route.startsWith('/practice/'));
const borrowed = new Set<string>();
for (const route of practicePages) {
  const id = /^\/(?:zh\/)?practice\/course-signup\/([^/]+)\/$/.exec(route)?.[1];
  const originals = id ? practicePages.filter(other => other.startsWith('/zh/') === route.startsWith('/zh/') && other !== route && other.endsWith(`/${id}/`)) : [];
  assert.ok(originals.length < 2, `${route}: more than one checklist page`);
  const html = await readFile(path.join(output, route.slice(1) + 'index.html'), 'utf8');
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag)).filter(link => link.rel === 'canonical');
  assert.deepEqual(links.map(link => link.href), [canonicalUrl(originals[0] ?? route)], `${route}: wrong canonical`);
  if (originals.length) borrowed.add(route);
  // The footer's language link: the same page, the topic under another list, or the first practice page, which it then names.
  const zh = route.startsWith('/zh/'), root = zh ? '/practice/' : '/zh/practice/', there = practicePages.filter(other => other.startsWith(root));
  const same = zh ? route.slice(3) : '/zh' + route, topic = /practice\/[^/]+\/([^/]+)\/$/.exec(route)?.[1];
  const pairs = there.includes(same) ? [same] : topic ? there.filter(other => other.slice(root.length).split('/')[1] === topic) : [];
  const footer = /<footer class="series-footer"[^>]*>([\s\S]*?)<\/footer>/.exec(html)?.[1] ?? '';
  const [link, ...more] = [...footer.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map(([, tag, name]) => ({ ...attributes(tag), name }) as Record<string, string>).filter(({ hreflang }) => hreflang);
  assert.ok(link && !more.length, `${route}: the footer needs one language link`);
  const expected = pairs.length ? [pairs, zh ? 'English' : '中文'] as const : there.length ? [[root], zh ? '英文版动手做' : '中文版动手做'] as const : [['/'], '英文首页'] as const;
  assert.ok(expected[0].some(target => link.href === basePath + target), `${route}: the footer's language link goes to ${link.href}`);
  assert.equal(link.name, expected[1], `${route}: the footer's language link has the wrong name`);
}
assert.ok(borrowed.size >= 7, 'The project must keep its first seven borrowed topics');
const sitemap = await readFile(path.join(output, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(locations.sort(), [...new Set([...expectedRoutes.filter(route => !borrowed.has(route)), ...listedRoutes().map(item => item.route)])].map(canonicalUrl).sort(),
  'Sitemap must match every indexable page exactly once, excluding archives, old addresses, borrowed practice topics, 404s and reserved slots');

// A shelf book is checked against its own folder, so adding one changes nothing here.
assert.equal(shelfOpen, shelfEditions().length > 0, 'The browser must be told that the shelf is open exactly when it has a book');
const notices = new Map(shelfNotices().map(({ route, to }) => [route, to.route]));
const additionalRoutes = new Set(additional.filter(item => item.kind !== 'notice').map(item => item.route));
for (const { route, bookId, locale, title: expected, kind, sha256, canonical: target } of additional) {
  const shelf = kind !== 'notice' && bookId !== 'series' && !inCatalogue(bookId) ? shelfEdition(bookId, locale)?.shelf : undefined;
  const page = route.slice(1) + 'index.html';
  const html = await readFile(path.join(output, page), 'utf8');
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
  const metadata = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
  const meta = (key: string) => metadata.find(row => (row.property ?? row.name) === key)?.content;
  const refs = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
  const canonical = canonicalUrl(target ?? route);
  assert.ok(html.includes('<html lang="' + getMessages(locale).lang + '"'), page + ': wrong language');
  assert.ok(head.includes('<title>' + escapeHtml(expected) + '</title>'), page + ': wrong page title');
  assert.deepEqual(refs.filter(row => row.rel === 'canonical').map(row => row.href), [canonical], page);
  assert.equal(meta('og:url'), canonical, page);
  assert.equal(meta('og:site_name'), locale === 'zh' ? '既然 AI 已经来了' : 'Now That AI Is Here', page);
  assert.equal(meta('vctw:series'), 'now-that-ai-is-here', page);
  assert.equal(meta('vctw:book'), bookId, page);
  assert.equal(meta('vctw:edition'), locale, page);
  assert.equal(meta('vctw:surface'), kind, page);
  assert.equal(meta('robots')?.includes('noindex') ?? false, kind === 'notice', page);
  assert.ok(meta('description')?.trim(), page + ': missing description');
  for (const platform of ['og', 'twitter']) {
    assert.equal(meta(platform + ':title'), escapeHtml(expected).replaceAll('&amp;', '&'), page);
    assert.equal(meta(platform + ':description'), meta('description'), page);
    if (kind === 'notice') assert.equal(meta(platform + ':image'), undefined, page);
    else if (shelf) assert.equal(meta(platform + ':image'), shelf.cover ? canonicalUrl(shelf.cover) : undefined, page);
    else if (bookId !== 'series' && inCatalogue(bookId)) assert.equal(meta(platform + ':image'), canonicalUrl(bookCatalog[bookId].editions[locale].readerCover), page);
    else {
      const picture = sharePictures[route.startsWith('/zh/practice/') ? 'practice-zh' : locale === 'zh' ? 'home-zh' : 'home-en']!;
      assert.deepEqual(['image', 'image:width', 'image:height', 'image:alt'].map(key => meta(`${platform}:${key}`)), [canonicalUrl(picture.file), '1200', '630', picture.alt], page);
      assert.equal(meta('twitter:card'), 'summary_large_image', page);
    }
  }
  const [en, zh] = locale === 'en' ? [route, '/zh' + route] : [route.slice(3), route];
  verifyFeedLink(head, page, locale === 'zh');
  const languages = refs.filter(row => row.rel === 'alternate' && row.type !== 'application/rss+xml');
  assert.deepEqual(languages.map(row => [row.hreflang, row.href]), target || kind === 'notice' || kind === 'bookshelf' || bookId !== 'series' && !additionalRoutes.has(locale === 'en' ? zh : en) ? [] : languageLinks(en, zh),
    page + ': incorrect edition alternates');
  if (kind === 'chapter') {
    assert.equal(meta('vctw:chapter'), route.split('/').at(-2), page);
  }
  if (kind === 'chapter' || kind === 'companion') {
    assert.ok(sha256 && html.includes('data-source-sha256="' + sha256 + '"'), page + ': wrong source digest');
  }
  const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
  if (kind !== 'chapter') {
    const about = bookId === 'life' && route.endsWith('/about/');
    const downloads = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      .map(([, tag, label]) => ({ attrs: attributes(tag), label }))
      .filter(({ attrs }) => Object.hasOwn(attrs, 'data-volume-two-proof'));
    assert.equal(downloads.length, about ? 2 : 1, page + ': missing or duplicate Volume II proof');
    for (const [index, { attrs, label }] of downloads.entries()) {
      assert.equal(attrs['data-volume-two-proof'], locale, page);
      assert.equal(attrs.href, basePath + volumeTwoProofs[locale].path, page);
      // The About article names the file in one line. The footer, always last, adds a detail line.
      assert.equal(label, index === downloads.length - 1 ? footerDownload(volumeTwoProofDownload(locale)) : volumeTwoProofLabel(locale), page);
      assert.ok(Object.hasOwn(attrs, 'download'), page + ': missing proof download behavior');
    }
  }
  // A text in one language only must not lead to a page that is not there.
  if (kind === 'chapter' && !additionalRoutes.has(locale === 'en' ? zh : en)) {
    assert.ok(!links.some(link => link.href === basePath + (locale === 'en' ? zh : en)), page + ': link to a missing translation');
  }
  // An old address says where the reader can go, and holds no text of the book.
  if (kind === 'notice') assert.ok(links.some(link => link.href === basePath + notices.get(route)) && !html.includes('data-source-sha256'), page + ': a notice must only lead on');
  else if (shelf) {
    const other = locale === 'en' ? zh : en;
    // The books beside this one can be in the other language, so only a link to this book's own other edition counts.
    assert.equal(links.some(link => link.hreflang === (locale === 'en' ? 'zh' : 'en') && link.href === basePath + other), additionalRoutes.has(other), page + ': wrong language link');
    const chapterLinks = kind === 'chapter' ? [] : additional
      .filter(item => item.kind === 'chapter' && item.bookId === bookId && item.locale === locale).map(item => basePath + item.route);
    for (const href of chapterLinks) assert.ok(links.some(link => link.href === href), page + ': missing link to ' + href);
    if (kind !== 'chapter') assert.ok(html.includes('© <!-- -->' + escapeHtml(shelf.author)) && html.includes('>' + escapeHtml(shelf.licence.name) + '<'), page + ': wrong rights');
  } else if (kind === 'bookshelf') {
    // Without JavaScript too, every published book is one link away.
    for (const id of new Set(shelfEditions().map(item => item.bookId))) assert.ok(links.some(link =>
      link.href === basePath + bookRoot(id, 'zh') || link.href === basePath + bookRoot(id, 'en')), page + ': no link to ' + id);
  } else if (kind === 'updates') {
    // Without JavaScript too, every row leads somewhere.
    for (const { href } of allUpdates(locale)) assert.ok(links.some(link => link.href === basePath + href), page + ': no link to ' + href);
  } else if (kind === 'home' || kind === 'shelf') {
    assert.ok(html.includes('id="main"') && html.includes('btf-theme-bootstrap'), page + ': missing reader shell');
    const hrefs = new Set(links.map(link => link.href));
    if (kind === 'shelf') assert.equal(hrefs.has(basePath + shelfPath), shelfEditions().length > 0, page + ': the way to the shelf must be there exactly while it has a book');
    for (const book of Object.values(bookCatalog)) {
      const landing = book.id === 'work' ? book.editions[locale].home
        : additional.find(item => item.kind === 'home' && item.bookId === book.id && item.locale === locale)?.route;
      if (!landing) {
        assert.ok(!links.some(link => link.href?.includes('/' + book.path)), page + ': link to a book without an edition here: ' + book.id);
        assert.ok(html.includes(escapeHtml(bookScope(book.id, locale))), page + ': missing the line that says so: ' + book.id);
        continue;
      }
      const first = book.id === 'work' ? chapterPath(chapters[0].entry, locale)
        : additional.find(item => item.kind === 'chapter' && item.bookId === book.id && item.locale === locale)?.route;
      assert.ok(first, page + ': no first text for ' + book.id);
      assert.ok(hrefs.has(basePath + landing) && hrefs.has(basePath + first), page + ': missing home or first text for ' + book.id);
    }
    if (bookId === 'work') verifyEntrance(html, page, locale);
    if (kind === 'home') {
      assert.ok(hrefs.has(basePath + (bookId === 'work' ? bookCatalog.work.editions[locale].entry : route + 'read/')) && html.includes('class="search-dialog"'), page + ': missing contents or search');
    }
  }
  await verifyLocalLinks(html, links, page);
}

const trialRoot = path.join(output, 'beta');
const exportedTrial = await readdir(trialRoot, { recursive: true, withFileTypes: true });
const trialPaths = exportedTrial.filter(entry => !entry.isDirectory());
assert.ok(trialPaths.every(entry => entry.isFile()), 'The trial export must contain regular files only');
assert.deepEqual(trialPaths.map(entry => path.relative(trialRoot, path.join(entry.parentPath, entry.name))).sort(),
  Object.keys(trialFiles).sort(), 'Unexpected file in the public trial');
assert.equal(trialPages.length, 4, 'Expected four reviewed archived preview pages');
assert.equal(trialPaths.length - trialPages.length, 14, 'Expected the 14 original preview assets');
const trialHtml = new Map<string, string>();
for (const [file, hash] of Object.entries(trialFiles)) {
  const bytes = await readFile(path.join(trialRoot, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, `Trial file differs from the reviewed artifact: ${file}`);
  if (trialPages.includes(file)) trialHtml.set(file, bytes.toString('utf8'));
}

const trialOrigin = 'https://static.invalid';
const trialPrefix = basePath + '/beta/';
for (const [page, html] of trialHtml) {
  const edition = page.startsWith('read/proof/') ? '/read/' : '/zh/read/';
  const badge = edition === '/read/' ? 'Archived preview' : '历史试读';
  const number = page.includes('browser-foundations') ? 2 : 1;
  assert.ok(html.includes(`<p class="trial-edition"><span aria-hidden="true">${badge} · ${number} / 2</span>`),
    `Trial ${page}: missing archived preview label`);
  const onward = number === 2
    ? ['browser-foundations', 'p1-course-boundaries'] : ['a-page-and-a-system'];
  const url = new URL(trialPrefix + page.slice(0, -'index.html'.length), trialOrigin);
  for (const [, tagName, tag] of html.matchAll(/<(a|script|link)\b([^>]*)>/g)) {
    const attrs = attributes(tag);
    const reference = tagName === 'script' ? attrs.src : attrs.href;
    assert.ok(reference, `Trial ${page}: missing URL on ${tagName}`);
    if (tagName === 'a' && reference.startsWith('https://')) continue; // Authored public citations.
    assert.doesNotMatch(reference, /^(?:[a-z][a-z0-9+.-]*:|\/)/i, `Trial ${page}: expected a relative URL`);
    const target = new URL(reference, url);
    if (tagName === 'a' && attrs.class === 'trial-current') {
      const slug = onward.shift();
      assert.ok(slug, 'Unexpected extra edition exit');
      const route = edition + slug + '/';
      assert.equal(target.href, trialOrigin + basePath + route, 'Wrong edition or chapter in preview');
      const current = chapterPages.get(route.slice(1) + 'index.html');
      assert.ok(current?.body && !current.archived, 'Preview must lead to the current full chapter');
      continue;
    }
    assert.ok(target.origin === trialOrigin && target.pathname.startsWith(trialPrefix) && !target.search,
      `Trial ${page}: URL escaped the trial: ${reference}`);
    const destination = target.pathname.slice(trialPrefix.length) + (target.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(Object.hasOwn(trialFiles, destination), `Trial ${page}: missing destination ${reference}`);
    if (target.hash) assert.ok(trialHtml.get(destination)?.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),
      `Trial ${page}: missing fragment ${reference}`);
  }
  assert.equal(onward.length, 0, `Trial ${page}: missing current edition links`);
}
console.log(`Static trial verified: ${trialPages.length} pages, ${trialPaths.length} exact files, prefix=${trialPrefix}`);

const sectionCounts: Partial<Record<'en' | 'zh', number>> = {};
for (const locale of ['en', 'zh'] as const) {
  const index = readSearchIndex(JSON.parse(await readFile(path.join(output, `search-index/${locale}.json`), 'utf8')), locale);
  assert.deepEqual(index, buildSearchIndex(locale === 'en' ? translations : chapters, locale), `${locale}: exported index differs from approved source nodes`);
  sectionCounts[locale] = index.entries.length;
  for (const entry of index.entries) {
    const [route, fragment] = entry.href.split('#');
    const target = await readFile(path.join(output, route.slice(1), 'index.html'), 'utf8');
    assert.ok(target.includes(`id="${decodeURIComponent(fragment)}"`), `Search target missing: ${entry.href}`);
    for (const [passage] of entry.passages ?? []) assert.ok(target.includes(`id="${passage}"`), `Search target missing: ${entry.href} ${passage}`);
    assert.ok(!entry.href.startsWith(basePath + basePath + '/') || !basePath, 'Search prefix doubled');
  }
}

for (const edition of readerEditions()) {
  const { bookId, locale } = edition;
  const filename = bookId + '-' + locale + '.json';
  const index = readSearchIndex(JSON.parse(await readFile(path.join(output, 'search-index', filename), 'utf8')), locale, bookId);
  const source = editionChapters(edition);
  assert.deepEqual(index, buildSearchIndex(source, locale, bookId), filename);
  assert.equal(new Set(index.entries.map(entry => entry.chapterId)).size, source.length, filename);
  for (const entry of index.entries) {
    const [route, fragment] = entry.href.split('#');
    const target = await readFile(path.join(output, route.slice(1), 'index.html'), 'utf8');
    assert.ok(target.includes(`id="${decodeURIComponent(fragment)}"`), 'Search target missing: ' + entry.href);
    for (const [passage] of entry.passages ?? []) assert.ok(target.includes(`id="${passage}"`), `Search target missing: ${entry.href} ${passage}`);
  }
}

for (const locale of ['en', 'zh'] as const) {
  const filename = siteIndexFilename(locale);
  const index = readSiteIndex(JSON.parse(await readFile(path.join(output, 'search-index', filename), 'utf8')), locale);
  assert.deepEqual(index, buildSiteIndex(locale), filename);
  for (const { href } of index.entries) await stat(path.join(output, href.slice(1), 'index.html'));
  const texts = explanationIndexFilename(locale), explanations = readExplanationIndex(JSON.parse(await readFile(path.join(output, 'search-index', texts), 'utf8')), locale);
  assert.deepEqual(explanations, buildExplanationIndex(locale), texts);
  for (const { href, sections } of explanations.topics) {
    assert.ok(index.entries.some(entry => entry.href === href), 'Explanation without its topic: ' + href);
    const target = await readFile(path.join(output, href.slice(1), 'index.html'), 'utf8');
    for (const { id } of sections) assert.ok(target.includes(`id="${id}"`), `Search target missing: ${href}#${id}`);
  }
}

// A closed shelf has no way in: no link leads to it, and no link, button or other label carries its name.
// Prose is left out of the last rule only, because 随便写 is also an ordinary phrase.
const shelfAddress = new RegExp(`href="[^"]*(?:${shelfPath}|#shelf)`);
for (const file of actualPages) {
  const html = (await readFile(path.join(output, file), 'utf8')).replace(/<script\b[\s\S]*?<\/script>/g, '');
  const entries = shelfEntries(html, file, basePath);
  if (!shelfOpen) {
    assert.deepEqual(entries, [], `${file}: a way into the closed shelf`);
    assert.doesNotMatch(html, shelfAddress, `${file}: the address of the closed shelf`);
    const prose = /<article\b[\s\S]*?<\/article>|<div id="text" class="topic-text">[\s\S]*?(?=<section id="work")/g;
    assert.ok(!namesShelf(html.replace(prose, '')), `${file}: a page names the closed shelf`);
  } else if (file === 'index.html' || file === 'zh/index.html') {
    // Both home pages lead to an open shelf, which proves that the rules above still find a real entry.
    assert.ok(entries.some(entry => entry.leads && entry.named && entry.visible), `${file}: no visible way into the open shelf`);
  }
}

// Every public script counts, also one that no page loads.
if (!shelfOpen) for (const file of await readdir(path.join(output, '_next/static'), { recursive: true })) {
  if (!file.endsWith('.js')) continue;
  const script = await readFile(path.join(output, '_next/static', file), 'utf8');
  assert.ok(!Object.values(shelfName).some(name => script.includes(name)), file + ': a script names the closed shelf');
}

const headingFont = await verifyHeadingFont(output);
const search = await verifySearchInformation(output);
await verifySharePictures(output);

console.log(`Static export verified: ${actualPages.length - frameworkPages.length - trialPages.length} pages, ${checked} local links/assets, basePath=${basePath || '/'}`);
console.log(`Static search indexes verified: zh=${sectionCounts.zh} reviewed sections; en=${sectionCounts.en}; all heading targets exist.`);
console.log(`Heading font verified: it draws every heading on ${headingFont.pages} pages.`);
console.log(`Search information verified: ${search.pages} canonical pages with their own titles, ${search.translated} with a translation. ${search.lengths.join('; ')}.`);
