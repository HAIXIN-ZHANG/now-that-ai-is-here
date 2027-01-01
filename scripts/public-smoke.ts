import assert from 'node:assert/strict';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { pagesBasePath, createReleaseMetadata, verifyReleaseMetadata, verifyPdfBytes } from './release-metadata.ts';
import { readSearchIndex } from '../site/content/search.ts';
import { volumeTwoProofDownload, volumeTwoProofLabel, volumeTwoProofs } from '../site/content/downloads.ts';
import { practiceRoutes, practiceEditions } from '../site/content/practice.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { shelfEditions } from '../site/content/shelf-books.ts';
import { bookSelectionPath, getMessages, localePath, type Locale } from '../site/config/i18n.ts';
import { bookCatalog, bookRoot, hasEdition, inCatalogue, readingRoot, type BookId } from '../site/config/books.ts';
import { shelfPath } from '../site/config/shelf-section.ts';
import { updatesPath } from '../site/config/updates-address.ts';
import { withBasePath } from '../site/config/deployment.ts';
import { seriesMetadataName } from '../site/config/page-metadata.ts';
import { bookMapPath, volumePartPath, volumeParts } from '../site/config/volume-map-paths.ts';
import { site } from '../site/config/site.ts';

type Release = ReturnType<typeof createReleaseMetadata>;
type ExtraPage = NonNullable<Release['additional']>[number];
type PracticePage = ReturnType<typeof practiceRoutes>[number];
// Published already, so each must still be there. The register adds any other edition.
const lasting = [['life', 'en'], ['life', 'zh'], ['guide', 'en'], ['guide', 'zh']] as const;

// Shelf books have no fixed list here: their folders say what is published. Every page was checked
// in the export already and release.json names each text's digest, so a sample of the live site is
// enough. Otherwise this check would grow with every chapter.
function shelfSample() {
  return shelfEditions().map(({ bookId, locale, title, entries }) => {
    const home = bookRoot(bookId, locale), directory = readingRoot(bookId, locale);
    const chapters = entries.map(({ slug, sha256 }) => ({ bookId, locale, kind: 'chapter' as const, id: slug, route: directory + slug + '/', sha256: sha256! }));
    const last = chapters.at(-1)!.route;
    return { bookId, locale, title, home, directory, chapters, outline: [], visited: [...new Set([home, directory, chapters[0].route, last])] };
  });
}
type Book = Pick<ReturnType<typeof checkedEditions>[number], 'home' | 'directory' | 'outline'> &
  { bookId: BookId; locale: Locale; chapters: { id: string; route: string; sha256?: string }[] };

function verifyShelfHome(document: string, links: Links, { title, home, chapters }: ReturnType<typeof shelfSample>[number]) {
  assert.ok(document.includes(`<title>${escapeHtml(title)}</title>`), home + ': wrong shelf book title');
  const available = links.filter(({ attrs }) => isAvailable(attrs)).map(({ attrs }) => attrs.href);
  for (const { route } of chapters) assert.ok(available.includes(pagesBasePath + route), home + ': missing ' + route);
}

// The shelf's own page leads to every book on it, in one language or the other.
function verifyShelfPage(links: Links) {
  const available = new Set(links.filter(({ attrs }) => isAvailable(attrs)).map(({ attrs }) => attrs.href));
  for (const { bookId } of shelfEditions()) {
    assert.ok((['zh', 'en'] as const).some(locale => available.has(pagesBasePath + bookRoot(bookId, locale))), shelfPath + ': no link to ' + bookId);
  }
}

// An accidentally empty release projection must not turn the new checks off.
function checkedEditions(additional: ExtraPage[]) {
  // The shelf's page is there exactly while the shelf has a book. The other pages have a fixed list.
  assert.deepEqual(additional.filter(row => row.kind === 'bookshelf').map(row => row.route), shelfEditions().length ? [shelfPath] : [], 'Wrong shelf page');
  const pages = additional.filter(row => row.kind !== 'bookshelf' && (row.bookId === 'series' || inCatalogue(row.bookId)));
  const inventory = previewEditions();
  for (const [bookId, locale] of lasting) {
    assert.ok(inventory.some(book => book.bookId === bookId && book.locale === locale), `${bookId}/${locale}: a published edition is gone`);
  }
  const books = inventory.map(({ bookId, locale, entries }) => {
    const directory = readingRoot(bookId, locale);
    const home = directory.slice(0, -'read/'.length);
    const chapters = pages.filter(row => row.bookId === bookId && row.locale === locale && row.kind === 'chapter')
      .map(row => ({ ...row, id: row.route.split('/').at(-2)! }));
    assert.equal(chapters.length, entries.length, directory + ': incomplete edition');
    assert.ok(chapters.every(row => row.sha256 && row.route === directory + row.id + '/'), directory + ': invalid chapter');
    let outline = chapters.map(row => row.route);
    if (bookId === 'life') {
      const starts = new Map<number, string>();
      for (const row of entries) {
        if (row.source && row.part !== null && !starts.has(row.part)) starts.set(row.part, directory + row.slug + '/');
      }
      assert.ok(starts.size, directory + ': no parts');
      outline = [...starts.values()];
    }
    return { bookId, locale, home, directory, chapters, outline };
  });
  const routes = books.flatMap(book => [book.home, book.directory, book.home + 'about/', book.home + 'known-issues/', book.home + 'updates/',
    ...book.chapters.map(row => row.route)]);
  for (const locale of ['en', 'zh'] as const) {
    routes.push(localePath(locale), localePath(locale, 'books/'), updatesPath(locale), bookCatalog.work.editions[locale].home, localePath(locale, 'books/volume-one/known-issues/'),
      localePath(locale, 'books/volume-one/updates/'));
  }
  assert.deepEqual(pages.map(row => row.route).sort(), routes.sort(), 'Incomplete or unapproved book routes');
  assert.equal(new Set(routes).size, routes.length, 'Duplicate edition route');
  return books;
}

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/\s([\w-]+)(?:="([^"]*)")?/g)]
    .map(([, name, value]) => [name.toLowerCase(), value ?? '']));
}

function isAvailable(attrs: Record<string, string>) {
  return !Object.hasOwn(attrs, 'hidden') && attrs['aria-hidden'] !== 'true' && attrs['aria-disabled'] !== 'true';
}

function linksIn(fragment: string) {
  return [...fragment.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .map(([, tag, text]) => ({ attrs: attributes(tag), text: text.trim() }));
}

function regionWithClass(html: string, tagName: 'nav' | 'header', className: string) {
  const pattern = tagName === 'nav' ? /<nav\b([^>]*)>([\s\S]*?)<\/nav>/g : /<header\b([^>]*)>([\s\S]*?)<\/header>/g;
  return [...html.matchAll(pattern)]
    .map(([, tag, body]) => ({ attrs: attributes(tag), body }))
    .find(({ attrs }) => attrs.class?.split(/\s+/).includes(className));
}

function verifyShelf(html: string, { route, kind }: ExtraPage, locale: Locale, first: string, books: ReturnType<typeof checkedEditions>) {
  const work = bookCatalog.work.editions[locale].home;
  const front = localePath(locale);
  const shelf = kind === 'shelf';
  const home = books.find(book => book.home === route);
  if (home) {
    const title = bookCatalog[home.bookId].editions[locale].title;
    const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '');
    assert.ok(html.includes(`<title>${title}</title>`) && heading === title,
      route + ': wrong companion title or content');
  }
  const choices = regionWithClass(html, 'nav', shelf ? 'landing-books' : 'other-books');
  assert.ok(choices?.attrs.id === 'books' && isAvailable(choices.attrs), route + ': missing usable book selection anchor');
  const links = linksIn(choices.body).filter(({ attrs }) => isAvailable(attrs));
  const destinations = shelf ? [] : [bookSelectionPath(locale)];
  // A book's entrance offers the other books, never itself.
  if (route !== work) destinations.push(work, first);
  const inLanguage = books.filter(book => book.locale === locale);
  if (shelf) {
    const fallbacks = [...choices.body.matchAll(/<noscript>([\s\S]*?)<\/noscript>/g)]
      .flatMap(([, body]) => linksIn(body).filter(({ attrs }) => isAvailable(attrs)).map(({ attrs }) => attrs.href));
    assert.deepEqual(fallbacks, [readingRoot('work', locale), ...inLanguage.map(book => book.directory)]
      .map(path => pagesBasePath + path), route + ': incorrect no-script directories');
    destinations.push(readingRoot('work', locale), ...volumeParts.map(part => volumePartPath(part, locale)));
  }
  for (const book of inLanguage.filter(book => book !== home)) {
    destinations.push(book.home, book.chapters[0].route);
    if (shelf) destinations.push(book.directory, ...book.outline);
  }
  assert.deepEqual(links.map(({ attrs }) => attrs.href), destinations.map(path => pagesBasePath + path),
    route + ': incorrect book selection destinations');

  // Volume I also emits a hidden legacy header. Only the visible series bar qualifies.
  const header = regionWithClass(html, 'header', 'v4-home-bar');
  const name = site.name[locale];
  const label = name + ' · ' + getMessages(locale).home;
  const brands = linksIn(header?.body ?? '').filter(({ attrs }) => attrs.class?.split(/\s+/).includes('v4-home-brand'));
  const brand = brands[0];
  assert.ok(header && isAvailable(header.attrs) && brands.length === 1 && isAvailable(brand.attrs) &&
    brand.attrs.href === pagesBasePath + front && brand.attrs['aria-label'] === label &&
    brand.text.replace(/^<svg\b[^>]*>[\s\S]*?<\/svg>/, '').trim() === name,
  route + ': missing usable same-edition home link');
  if (!home) return;

  const all = linksIn(html).filter(({ attrs }) => isAvailable(attrs));
  assert.deepEqual(all.filter(({ attrs }) => attrs.class?.split(/\s+/).includes('book-start')).map(({ attrs }) => attrs.href),
    [pagesBasePath + home.chapters[0].route], route + ': incorrect first reading destination');
  for (const path of [home.directory, route + 'about/', route + 'known-issues/']) {
    assert.ok(all.some(({ attrs }) => attrs.href === pagesBasePath + path), route + ': missing ' + path);
  }
}

function verifyReadingLinks(page: ExtraPage, links: ReturnType<typeof linksIn>, books: readonly Book[]) {
  const { route, locale, bookId } = page;
  const book = books.find(book => book.bookId === bookId && book.locale === locale);
  assert.ok(book, route + ': unknown edition');
  const available = links.filter(({ attrs }) => isAvailable(attrs));
  if (page.kind === 'directory') {
    const prefix = pagesBasePath + route;
    assert.deepEqual(available.map(({ attrs }) => attrs.href).filter(href => href?.startsWith(prefix) && href !== prefix),
      book.chapters.map(row => pagesBasePath + row.route), route + ': chapter directory identities or order differ');
    return;
  }
  const index = book.chapters.findIndex(chapter => chapter.route === route);
  for (const [rel, next] of [['prev', index - 1], ['next', index + 1]] as const) {
    const target = book.chapters[next] as Book['chapters'][number] | undefined;
    assert.deepEqual(available.filter(({ attrs }) => attrs.rel === rel).map(({ attrs }) => attrs.href),
      target ? [pagesBasePath + target.route] : [], route + ': wrong ' + rel + ' chapter');
  }
  const paired = locale === 'en' ? 'zh' : 'en';
  if (bookId !== 'series' && inCatalogue(bookId) && hasEdition(bookId, paired)) {
    const path = readingRoot(bookId, paired) + book.chapters[index].id + '/';
    // An essay can wait for its translation. Its page then must not lead to one.
    const translated = books.some(other => other.bookId === bookId && other.locale === paired && other.chapters.some(row => row.route === path));
    assert.equal(available.some(({ attrs }) => attrs.hreflang === paired && attrs.href === pagesBasePath + path), translated, route + ': wrong link to the same text in the other language');
  }
}

type Links = ReturnType<typeof linksIn>;

function verifyProofLinks(document: string, route: string, locale: Locale) {
  const proof = volumeTwoProofs[locale];
  const { name, detail } = volumeTwoProofDownload(locale);
  for (const [region, label] of [
    [document.match(/<article\b[^>]*>[\s\S]*?<\/article>/)?.[0], volumeTwoProofLabel(locale)],
    [document.match(/<footer class="series-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0], `${name}<small>${detail}</small>`],
  ]) {
    const downloads = linksIn(region ?? '').filter(({ attrs }) => attrs['data-volume-two-proof']);
    assert.equal(downloads.length, 1, route + ': expected one proof link in the article and one in the footer');
    const { attrs, text } = downloads[0];
    assert.ok(isAvailable(attrs) && Object.hasOwn(attrs, 'download') && attrs['data-volume-two-proof'] === locale &&
      attrs.href === pagesBasePath + proof.path && text === label, route + ': wrong Volume II proof link');
  }
}

function verifyWorkDirectory(document: string, route: string, locale: Locale, links: Links, expected: Release) {
  const entries = locale === 'en' ? expected.english : expected.chapters;
  if (locale === 'en') {
    const englishGuide = [bookMapPath('en'), ...volumeParts.map(part => volumePartPath(part, 'en'))];
    const translations = new Set(expected.english.map(edition => edition.route));
    assert.ok(document.includes(`${expected.english.length} pieces in each language.`) && !document.includes('Available in English:') &&
      !document.includes('Overviews link to the full chapters in Chinese.'), 'English translation status must be explicit');
    for (const path of englishGuide) assert.ok(links.some(({ attrs }) => attrs.href === pagesBasePath + path && isAvailable(attrs)),
      'Missing English map or part opener');
    assert.ok(links.every(({ attrs: { href } }) => !href?.startsWith(`${pagesBasePath}/read/`) ||
      href === `${pagesBasePath}/read/` || translations.has(href.slice(pagesBasePath.length)) ||
      englishGuide.includes(href.slice(pagesBasePath.length))), 'Unexpected English chapter route');
  }
  const directory = links.filter(({ attrs }) => attrs['aria-describedby'] === 'directory-availability' && isAvailable(attrs));
  assert.deepEqual(directory.map(({ attrs }) => attrs.href), entries.map(entry => pagesBasePath + entry.route),
    `${route}: chapter directory identities or order differ`);
}

/** No page may lead to an edition that is not published, or from an English page to another book in Chinese. */
function verifyEditionLinks(links: Links, route: string, locale: Locale, own: ExtraPage['bookId'] = 'work') {
  for (const { id } of Object.values(bookCatalog)) for (const edition of ['en', 'zh'] as const) {
    if (hasEdition(id, edition) && (edition === locale || locale === 'zh' || id === own)) continue;
    assert.ok(!links.some(({ attrs }) => attrs.href?.startsWith(pagesBasePath + bookRoot(id, edition))), `${route}: unexpected link to ${id} in ${edition}`);
  }
}

// Returns the heading IDs that search may point to, for pages the search index covers.
function verifySource({ document, route, locale, links, body, page, draft }: {
  document: string; route: string; locale: Locale; links: Links; body?: { id: string; sha256?: string }; page?: ExtraPage; draft: boolean;
}) {
  const id = body?.id ?? (page?.kind === 'chapter' ? route.split('/').at(-2) : undefined);
  const hash = body?.sha256 ?? page?.sha256;
  assert.ok(hash, route + ': missing expected source hash');
  const articles = [...document.matchAll(/<article\b([^>]*)>/g)].map(([, tag]) => attributes(tag));
  assert.deepEqual(articles.filter(tag => Object.hasOwn(tag, 'data-source-sha256')).map(tag => [tag['data-chapter-id'], tag['data-source-sha256']]),
    [[id, hash]], `${route}: wrong reviewed source identity or hash`);
  assert.equal(document.includes(`<aside class="reader-adaptation-note">${getMessages(locale).draftNotice}</aside>`), draft,
    route + (draft ? ': missing draft notice' : ': unexpected draft notice'));
  if (page?.kind === 'companion') return undefined;
  const headings = new Set([...document.matchAll(/<h[1-6]\b([^>]*)>/g)]
    .map(([, tag]) => attributes(tag).id).filter(Boolean));
  if (page && page.bookId !== 'series' && !inCatalogue(page.bookId)) return headings;
  const issues = body ? localePath(locale, 'books/volume-one/known-issues/') : route.split('/read/')[0] + '/known-issues/';
  assert.ok(links.some(({ attrs }) => isAvailable(attrs) && attrs.href === pagesBasePath + issues),
    route + ': missing this edition’s known issues link');
  return headings;
}

function verifyOverview(document: string, route: string, id: string) {
  assert.ok(document.includes(`data-chapter-overview="${id}"`) && document.includes(getMessages('en').chapterAvailability),
    `${route}: missing English overview or translation status`);
  assert.ok(!document.includes('data-source-sha256'), `${route}: overview contains an unexpected manuscript`);
}

function verifyHome(document: string, page: ExtraPage, locale: Locale, links: Links, expected: Release,
  books: ReturnType<typeof checkedEditions>) {
  const first = locale === 'en' ? expected.english[0] : expected.chapters[0];
  const { route } = page;
  if (page.bookId === 'work') {
    const starts = links.filter(({ attrs }) => attrs.class?.split(/\s+/).includes('book-start') && isAvailable(attrs));
    assert.deepEqual(starts.map(({ attrs }) => attrs.href), [pagesBasePath + first.route], `${route}: incorrect first reading destination`);
  }
  verifyShelf(document, page, locale, first.route, books);
}

function verifyPairedChinese(route: string, id: string, links: Links, expected: Release) {
  const chinese = expected.chapters.find(entry => entry.id === id);
  assert.ok(chinese && links.some(({ attrs }) => isAvailable(attrs) &&
    attrs.hreflang === 'zh' && attrs.href === pagesBasePath + chinese.route), `${route}: missing paired Chinese route`);
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

function verifyPractice(document: string, { route, title, canonical }: PracticePage) {
  const locale = route.startsWith('/zh/') ? 'zh' : 'en';
  assert.ok(document.includes(`<title>${escapeHtml(title + ' | ' + seriesMetadataName(locale))}</title>`), `${route}: wrong practice page title`);
  const address = new URL(withBasePath(canonical, site.publicBasePath), site.publicOrigin).href;
  assert.deepEqual([...document.matchAll(/<link\b([^>]*)>/g)].map(([, tag]) => attributes(tag))
    .filter(({ rel }) => rel === 'canonical').map(({ href }) => href), [address], `${route}: wrong canonical address`);
  // Topic pages sit one level below their list. The prompt is what readers copy, so compare all of it.
  const id = route.slice(practiceEditions[locale].root.length).split('/')[1];
  if (!id) return;
  const topic = practiceEditions[locale].topic(id);
  assert.ok(topic, `${route}: unknown topic`);
  const prompts = [...document.matchAll(/<pre\b([^>]*)>([\s\S]*?)<\/pre>/g)]
    .filter(([, tag]) => attributes(tag).id === 'prompt-text').map(([, , text]) => text);
  assert.ok(prompts.length === 1 && prompts[0] === escapeHtml(topic.prompt), `${route}: prompt differs from its source`);
}

function verifySearchIndex(index: ReturnType<typeof readSearchIndex>, allowed: readonly { id: string; route: string; sha256?: string }[],
  searchTargets: ReadonlyMap<string, ReadonlySet<string>>, sampled = false) {
  const byId = new Map(allowed.map(chapter => [chapter.id, chapter]));
  const covered = new Set<string>();
  for (const entry of index.entries) {
    const chapter = byId.get(entry.chapterId);
    assert.ok(chapter && entry.sourceHash === chapter.sha256 && entry.href.startsWith(`${chapter.route}#`),
      'Search contains unapproved identity/hash/route');
    const headings = searchTargets.get(chapter.route);
    assert.ok(sampled && !headings || headings?.has(entry.headingId), `${entry.href}: search heading is missing from the reviewed page`);
    covered.add(chapter.id);
  }
  for (const chapter of allowed) assert.ok(covered.has(chapter.id), `Missing search chapter: ${chapter.id}`);
}

// Styles, scripts and icons a page asks for, as paths under the Pages prefix.
function assetsIn(html: string, route: string, origin: string) {
  const assets: string[] = [];
  for (const match of html.matchAll(/<(script|link)\b[^>]*>/g)) {
    const tag = match[0];
    if (match[1] === 'link' && !/rel="(?:stylesheet|preload|modulepreload|icon)"/.test(tag)) continue;
    const reference = /(?:src|href)="([^"]+)"/.exec(tag)?.[1]?.replaceAll('&amp;', '&');
    if (!reference) continue;
    const asset = new URL(reference, new URL(`${pagesBasePath}${route}`, origin));
    assert.ok(asset.origin === origin && asset.pathname.startsWith(`${pagesBasePath}/`), `Asset escaped Pages prefix: ${reference}`);
    assets.push(asset.pathname.slice(pagesBasePath.length) + asset.search);
  }
  return assets;
}

export function validatePublicTarget(value: string | URL = `http://127.0.0.1:4179${pagesBasePath}/`) {
  const url = new URL(value);
  const publicOrigin = url.origin === site.publicOrigin;
  const loopback = url.protocol === 'http:' && url.hostname === '127.0.0.1';
  assert.ok(publicOrigin || loopback, 'Smoke target must be the official Pages origin or explicit IPv4 loopback');
  assert.ok(!url.username && !url.password && !url.search && !url.hash, 'Smoke target must not contain credentials/query/fragment');
  assert.equal(url.pathname, `${pagesBasePath}/`, 'Smoke target must use the exact Pages prefix');
  return url;
}

/** How many addresses in one check may recover from a server error. One more fails it. */
export const allowedPassingFaults = 3;

export async function smokePublicRelease({ url, commit, secondReadAfter = 4_000 }: { url?: string | URL; commit?: string; secondReadAfter?: number } = {}) {
  const target = validatePublicTarget(url);
  const expected = createReleaseMetadata(commit, pagesBasePath);
  const additional = new Map(expected.additional?.map(page => [page.route, page]));
  const books = checkedEditions(expected.additional ?? []);
  const drafts = new Set(previewEditions().flatMap(({ bookId, locale, entries }) => entries.filter(row => row.draft).map(row => readingRoot(bookId, locale) + row.slug + '/')));
  const shelf = shelfSample();
  const visited = new Set(shelf.flatMap(book => book.visited));
  const extra = [...additional.values()].filter(({ route, bookId }) => bookId === 'series' || inCatalogue(bookId) || visited.has(route)).map(page => page.route);
  const practice = new Map(Object.values(practiceEditions).flatMap(edition => edition.routes()).map(page => [page.route, page]));
  const requestBudget = 70 + expected.chapters.length + expected.english.length + extra.length + practice.size + 2 * shelf.length;
  // The whole run may take longer as the site grows. Each request still has its own ten seconds.
  const deadline = globalThis.AbortSignal.timeout(Math.max(90_000, requestBudget * 150));
  let requests = 0;
  const passingFaults: string[] = [];
  function addressOf(route: string) {
    const address = new URL(`${pagesBasePath}${route}`, target.origin);
    address.searchParams.set('release-check', expected.commit);
    return address;
  }
  const read = (address: URL) => globalThis.fetch(address, {
    redirect: 'error', cache: 'no-store', signal: globalThis.AbortSignal.any([deadline, globalThis.AbortSignal.timeout(10_000)]),
  });
  async function servedCommit() {
    try {
      const response = await read(addressOf('/release.json'));
      if (response.status !== 200) return `unknown, release.json gave HTTP ${response.status}`;
      const served: unknown = (await response.json()).commit;
      return typeof served === 'string' && /^[0-9a-f]{40}$/.test(served) ? served : 'unknown, release.json names no commit';
    } catch { return 'unknown, release.json could not be read'; }
  }
  // GitHub Pages sometimes answers one address with a passing 5xx. Such an address gets one second read, a few
  // seconds later. That read must name this release and then pass every check a first read would have to pass.
  async function secondRead(route: string, address: URL, status: number) {
    const first = await servedCommit();
    await wait(secondReadAfter);
    const response = await read(address).catch(() => null);
    const release = await servedCommit();
    const report = [`${route}: unexpected HTTP status ${status}`, `Address: ${address.href}`, `Expected release: ${expected.commit}`,
      `First read: HTTP ${status}, release ${first}`,
      `Second read, ${secondReadAfter / 1000} s later: ${response ? `HTTP ${response.status}` : 'no answer'}, release ${release}`].join('\n  ');
    if (!response || response.status >= 500 || release !== expected.commit) assert.fail(report);
    passingFaults.push(report);
    assert.ok(passingFaults.length <= allowedPassingFaults,
      `More than ${allowedPassingFaults} addresses gave a server error in one check:\n${passingFaults.join('\n')}`);
    return response;
  }
  async function request(route: string, status: number, type: RegExp) {
    assert.ok(++requests <= requestBudget, 'Public smoke request budget exceeded');
    const address = addressOf(route);
    let response = await read(address);
    if (response.status >= 500) {
      await response.body?.cancel();
      response = await secondRead(route, address, response.status);
    }
    assert.equal(response.status, status, `${route}: unexpected HTTP status ${response.status}`);
    assert.match(response.headers.get('content-type') || '', type, `${route}: unexpected content type`);
    return response;
  }
  async function get(route: string, status = 200, type = /text\/html/) {
    const response = await request(route, status, type);
    const text = await response.text();
    assert.ok(text.length > 0 && text.length < 5_000_000, `${route}: unexpected response size`);
    return text;
  }
  verifyReleaseMetadata(JSON.parse(await get('/release.json', 200, /application\/json/)), commit);
  for (const pdf of Object.values(expected.pdfs)) {
    const response = await request(pdf.path, 200, /^application\/pdf(?:;|$)/i);
    verifyPdfBytes(pdf, new Uint8Array(await response.arrayBuffer()));
  }
  const assets = new Set<string>();
  const translations = new Map(expected.english.map(edition => [edition.route, edition]));
  const routes = ['/read/', '/zh/read/', ...expected.chapters.map(chapter => chapter.route),
    ...translations.keys(), ...extra, ...practice.keys()];
  const searchTargets = new Map<string, Set<string>>();
  async function checkPage(route: string) {
    const html = await get(route);
    const document = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
    const translation = translations.get(route);
    const page = additional.get(route);
    const locale = route.startsWith('/zh/') ? 'zh' : 'en';
    if (page) assert.equal(page.locale, locale, route + ': wrong release language');
    const root = document.match(/<html\b[^>]*>/)?.[0] ?? '';
    assert.equal(attributes(root).lang, getMessages(locale).lang, `${route}: wrong document language`);
    const links = linksIn(document);
    if (page?.bookId === 'life' && route.endsWith('/about/')) verifyProofLinks(document, route, locale);
    const shelved = shelf.find(book => book.home === route);
    if (shelved) verifyShelfHome(document, links, shelved);
    else if (page?.kind === 'bookshelf') verifyShelfPage(links);
    else if (page?.kind === 'home' || page?.kind === 'shelf') {
      verifyHome(document, page, locale, links, expected, books);
    }
    if (page?.kind === 'directory' || page?.kind === 'chapter') verifyReadingLinks(page, links, [...books, ...shelf]);
    verifyEditionLinks(links, route, locale, page?.bookId);
    if (route === '/read/' || route === '/zh/read/') verifyWorkDirectory(document, route, locale, links, expected);
    const chapter = expected.chapters.find(item => item.route === route);
    const body = chapter ?? (translation?.kind === 'body' ? translation : undefined);
    if (body || page?.kind === 'chapter' || page?.kind === 'companion') {
      const headings = verifySource({ document, route, locale, links, body, page, draft: drafts.has(route) });
      if (headings) searchTargets.set(route, headings);
    } else if (translation) verifyOverview(document, route, translation.id);
    const practicePage = practice.get(route);
    if (practicePage) verifyPractice(document, practicePage);
    if (translation) verifyPairedChinese(route, translation.id, links, expected);
    for (const asset of assetsIn(html, route, target.origin)) assets.add(asset);
  }
  // One GET per page, in small batches, across all editions and practice pages.
  const batch = 8;
  for (let i = 0; i < routes.length; i += batch) {
    const results = await Promise.allSettled(routes.slice(i, i + batch).map(checkPage));
    for (const result of results) if (result.status === 'rejected') throw result.reason;
  }
  assert.ok(assets.size > 0 && assets.size <= 60 + shelf.length, 'Expected a bounded set of actual site assets');
  for (const asset of assets) {
    const extension = new URL(asset, target.origin).pathname.split('.').at(-1);
    const type = extension === 'css' ? /text\/css/ : extension === 'js' ? /(?:javascript|ecmascript)/ : /image\//;
    await get(asset, 200, type);
  }
  const indexes = [
    { locale: 'zh', bookId: 'work', chapters: expected.chapters },
    { locale: 'en', bookId: 'work', chapters: expected.english.filter(edition => edition.kind === 'body') },
    ...books, ...shelf,
  ] as const;
  for (const { bookId, locale, chapters: allowed } of indexes) {
    const name = bookId === 'work' ? locale : bookId + '-' + locale;
    const index = readSearchIndex(JSON.parse(await get(`/search-index/${name}.json`, 200, /application\/json/)), locale, bookId);
    verifySearchIndex(index, allowed, searchTargets, bookId !== 'work' && !inCatalogue(bookId));
  }
  const missing = await get('/__release-smoke-missing__/', 404);
  assert.ok(missing.includes('This page seems to have wandered off') && missing.includes('这一页好像走丢了') && /noindex/.test(missing), 'Expected actual bilingual noindex 404');
  return { commit: expected.commit, routes: routes.length, assets: assets.size, requests, passingFaults };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [url, commit] = process.argv.slice(2);
  const { passingFaults, ...result } = await smokePublicRelease({ url, commit });
  console.log(JSON.stringify({ ...result, passingFaults: passingFaults.length }));
  // A check that passes still shows them, so that a growing number is noticed.
  for (const fault of passingFaults) console.warn(`Passing server error. ${fault}`);
}
