import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createReleaseMetadata, pagesBasePath } from '../scripts/release-metadata.ts';
import { allowedPassingFaults, smokePublicRelease, validatePublicTarget } from '../scripts/public-smoke.ts';
import { listeningPort } from '../scripts/static-preview.ts';
import { volumeTwoProofDownload, volumeTwoProofLabel, volumeTwoProofs } from '../site/content/downloads.ts';
import { getMessages, localePath } from '../site/config/i18n.ts';
import { practiceRoutes, practiceEditions } from '../site/content/practice.ts';
import { site } from '../site/config/site.ts';
import { bookCatalog, bookRoot, hasEdition, inCatalogue } from '../site/config/books.ts';
import { shelfPath } from '../site/config/shelf-section.ts';
import { updatesPath } from '../site/config/updates-address.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { shelfEditions } from '../site/content/shelf-books.ts';

const commit = 'd390f53420f88deda0627328d140be058a91feac';
const english = getMessages('en');
const workHome = { en: '/books/ai-wrote-it/', zh: '/zh/books/ai-wrote-it/' };
const companionPath = 'books/everyday-life/';
const guidePath = 'books/production-guide/';
const guide = pagesBasePath + localePath('zh', guidePath);
const companionTitles = { en: 'Where Does the Saved Time Go?', zh: '省下来的时间，去哪儿了？' };

/** `failures` answers that many reads with HTTP 503 first. `reads` counts them all. */
type FixtureResponse = { body: string; binary?: Buffer; type: string; status: number; failures?: number; reads?: number };
type FixtureDocuments = Map<string, FixtureResponse>;
type AlterFixture = (documents: FixtureDocuments) => unknown;

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, mark =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[mark]!);

/** The first essay of each part. */
const partStarts = (locale: 'zh' | 'en') => previewEditions().find(row => row.bookId === 'life' && row.locale === locale)!.entries
  .filter(({ part }, i, rows) => part !== null && part !== rows[i - 1]?.part).map(row => row.slug);

async function fixture(change: AlterFixture, run: (url: string) => Promise<void>) {
  const metadata = createReleaseMetadata(commit, pagesBasePath);
  const documents = new Map<string, FixtureResponse>();
  function set(route: string, body: string, type = 'text/html', status = 200) { documents.set(`${pagesBasePath}${route}`, { body, type, status }); }
  const issues = (book: string) => `<a href="${pagesBasePath}${book}known-issues/">Issues</a>`;
  set('/release.json', JSON.stringify(metadata), 'application/json');
  for (const pdf of Object.values(metadata.pdfs)) {
    const binary = await readFile(new URL(`../site/public${pdf.path}`, import.meta.url));
    documents.set(pagesBasePath + pdf.path, { body: '', binary, type: 'application/pdf', status: 200 });
  }
  for (const route of [workHome.en, '/read/', workHome.zh, '/zh/read/', ...metadata.chapters.map(chapter => chapter.route)]) {
    const chapter = metadata.chapters.find(item => item.route === route);
    const lang = route.startsWith('/zh/') ? 'zh-CN' : 'en';
    const landing = Object.values(workHome).includes(route);
    const opening = route === workHome.en ? metadata.english[0].route : metadata.chapters[0].route;
    set(route, `<html lang="${lang}"><link rel="stylesheet" href="${pagesBasePath}/style.css"><script src="${pagesBasePath}/app.js"></script>
      ${landing ? `<a class="pg-button pg-button--variant_primary book-start" href="${pagesBasePath}${opening}">Start reading</a>` : ''}
      ${chapter ? `<article data-chapter-id="${chapter.id}" data-source-sha256="${chapter.sha256}"><h2 id="heading">中文</h2></article>${issues('/zh/books/volume-one/')}` : ''}</html>`);
  }
  const directoryLink = ({ route }: { route: string }) => `<a aria-describedby="directory-availability" href="${pagesBasePath}${route}">Chapter</a>`;
  documents.get(`${pagesBasePath}/read/`)!.body += `<p id="directory-availability">${metadata.english.length} pieces in each language.</p>${metadata.english.map(directoryLink).join('')}`;
  documents.get(`${pagesBasePath}/zh/read/`)!.body += metadata.chapters.map(directoryLink).join('');
  for (const guide of ['map', ...Array.from({ length: 8 }, (_, i) => 'parts/' + (i + 1))]) {
    documents.get(`${pagesBasePath}/read/`)!.body += `<a href="${pagesBasePath}/read/${guide}/">Guide</a>`;
  }
  for (const entry of metadata.english) {
    const chinese = metadata.chapters.find(chapter => chapter.id === entry.id)!;
    const original = `<a hrefLang="zh" href="${pagesBasePath}${chinese.route}">Original</a>`;
    const article = entry.kind === 'body'
      ? `<article data-chapter-id="${entry.id}" data-source-sha256="${entry.sha256}"><h2 id="heading">English</h2></article>${issues('/books/volume-one/')}`
      : `<article data-chapter-overview="${entry.id}"><p>${english.chapterAvailability}</p></article>`;
    set(entry.route, `<html lang="en">${article}${original}</html>`);
  }
  const additional = metadata.additional!;
  for (const locale of ['en', 'zh'] as const) {
    const messages = getMessages(locale);
    const series = locale === 'en' ? 'Now That AI Is Here' : '既然 AI 已经来了';
    const home = workHome[locale];
    const front = localePath(locale);
    const life = localePath(locale, companionPath);
    const first = (locale === 'en' ? metadata.english : metadata.chapters)[0].route;
    const link = (path: string, attrs = '') => `<a${attrs} href="${pagesBasePath}${path}">Read</a>`;
    const books = [home, life, ...(hasEdition('guide', locale) ? [localePath(locale, guidePath)] : [])];
    const header = `<header class="v4-home-bar"><a aria-label="${series} · ${messages.home}" class="v4-home-brand" href="${pagesBasePath}${front}"><svg class="v4-home-mark" aria-hidden="true"><path d="M0 0"></path></svg>${series}</a></header>`;
    function cards(current?: string) {
      return books.filter(book => book !== current).map(book => {
        const card = link(book) +
          link(book === home ? first : book + 'read/opening/');
        if (current) return card;
        const directory = book === home ? localePath(locale, 'read/') : book + 'read/';
        const outline = book === home ? Array.from({ length: 8 }, (_, i) => directory + 'parts/' + (i + 1) + '/')
          : book === life ? partStarts(locale).map(slug => directory + slug + '/')
          : additional.filter(row => row.kind === 'chapter' && row.route.startsWith(directory)).map(row => row.route);
        return card + '<noscript>' + link(directory) + '</noscript>' + outline.map(route => link(route)).join('');
      }).join('');
    }
    const landing = documents.get(pagesBasePath + home)!;
    landing.body = landing.body.replace('</html>', `
      <header class="site-header"><a class="books-link" href="${pagesBasePath}${front}#books">${messages.books}</a></header>
      ${header}<nav id="books" class="other-books">${link(front + '#books')}${cards(home)}</nav></html>`);
    for (const route of [front, front + 'books/']) set(route, `<html lang="${messages.lang}">${header}<nav id="books" class="landing-books">${cards()}</nav></html>`);
    set(updatesPath(locale), `<html lang="${messages.lang}">${link(front)}</html>`);
    for (const route of books.slice(1)) {
      const isLife = route === life;
      const title = isLife ? companionTitles[locale] : bookCatalog.guide.editions[locale].title;
      const directory = route + 'read/';
      const chapters = additional.filter(row => row.kind === 'chapter' && row.route.startsWith(directory));
      set(route, `<html lang="${messages.lang}"><head><title>${title}</title></head><body>
        ${header}
        <main><h1>${title}</h1>${link(directory + 'opening/', ' class="pg-button pg-button--variant_primary book-start"')}${link(directory)}
          <nav id="books" class="other-books">${link(front + '#books')}${cards(route)}</nav>${link(route + 'about/')}${link(route + 'known-issues/')}</main>
        </body></html>`);
      set(directory, `<html lang="${messages.lang}">${chapters.map(row => link(row.route)).join('')}</html>`);
      const entries = chapters.map((chapter, i) => {
        const slug = chapter.route.split('/').at(-2)!;
        const previous = i ? link(chapters[i - 1].route, ' rel="prev"') : '';
        const next = chapters[i + 1] ? link(chapters[i + 1].route, ' rel="next"') : '';
        const pair = locale === 'en' ? 'zh' : 'en';
        const translation = localePath(pair, (isLife ? companionPath : guidePath) + 'read/' + slug + '/');
        const sibling = additional.some(row => row.route === translation) ? link(translation, ' hrefLang="' + pair + '"') : '';
        const note = !isLife && ['incident', 'fishing', 'closing'].includes(slug)
          ? `<aside class="reader-adaptation-note">${messages.draftNotice}</aside>` : '';
        set(chapter.route, `<html lang="${messages.lang}"><article data-chapter-id="${slug}" data-source-sha256="${chapter.sha256}">
          <h1 id="heading">Title</h1>${note}</article>${previous}${next}${sibling}${issues(route)}</html>`);
        return { chapterId: slug, chapterTitle: 'Title', headingId: 'heading', headingTitle: 'Title',
          locale, sourceHash: chapter.sha256, href: chapter.route + '#heading', text: 'Text' };
      });
      const bookId = isLife ? 'life' : 'guide';
      set(`/search-index/${bookId}-${locale}.json`, JSON.stringify({ version: 1, bookId, locale, entries }), 'application/json');
    }
    for (const page of additional.filter(row => row.locale === locale && row.kind === 'companion')) {
      const { name, detail } = volumeTwoProofDownload(locale);
      const proof = (label: string) => page.route === life + 'about/'
        ? `<a data-volume-two-proof="${locale}" download href="${pagesBasePath}${volumeTwoProofs[locale].path}">${label}</a>`
        : '';
      set(page.route, `<html lang="${messages.lang}"><article data-source-sha256="${page.sha256}">Note${proof(volumeTwoProofLabel(locale))}</article>
        <footer class="series-footer">${proof(`${name}<small>${detail}</small>`)}</footer></html>`);
    }
  }
  // Whatever the shelf publishes today, in the plainest page that satisfies the check.
  for (const { bookId, locale, title, entries } of shelfEditions()) {
    const home = bookRoot(bookId, locale), html = `<html lang="${getMessages(locale).lang}">`;
    const routes = entries.map(row => home + 'read/' + row.slug + '/');
    const link = (route: string, attrs = '') => `<a${attrs} href="${pagesBasePath}${route}">Read</a>`;
    set(home, `${html}<title>${escapeHtml(title)}</title>${link(home + 'read/')}${routes.map(route => link(route)).join('')}</html>`);
    set(home + 'read/', html + routes.map(route => link(route)).join('') + '</html>');
    for (const [i, { slug, sha256 }] of entries.entries()) set(routes[i], `${html}<article data-chapter-id="${slug}" data-source-sha256="${sha256}">
      <h1 id="heading">Title</h1></article>${i ? link(routes[i - 1], ' rel="prev"') : ''}${routes[i + 1] ? link(routes[i + 1], ' rel="next"') : ''}</html>`);
    set(`/search-index/${bookId}-${locale}.json`, JSON.stringify({ version: 1, bookId, locale, entries: entries.map((row, i) => ({
      chapterId: row.slug, chapterTitle: 'Title', headingId: 'heading', headingTitle: 'Title', locale, sourceHash: row.sha256, href: routes[i] + '#heading', text: 'Text',
    })) }), 'application/json');
  }
  if (shelfEditions().length) set(shelfPath, `<html lang="zh-CN">${shelfEditions().map(({ bookId, locale }) => `<a href="${pagesBasePath}${bookRoot(bookId, locale)}">Read</a>`).join('')}</html>`);
  for (const { route, title, canonical } of Object.values(practiceEditions).flatMap(edition => edition.routes())) {
    const zh = route.startsWith('/zh/'), edition = practiceEditions[zh ? 'zh' : 'en'];
    const id = route.slice(edition.root.length).split('/')[1], topic = id ? edition.topic(id) : null;
    set(route, `<html lang="${zh ? 'zh-CN' : 'en'}"><head><title>${escapeHtml(title)} | ${zh ? '既然 AI 已经来了' : 'Now That AI Is Here'}</title><link rel="canonical" href="${site.publicOrigin}${pagesBasePath}${canonical}"/></head>
      <body>${topic ? `<pre id="prompt-text">${escapeHtml(topic.prompt)}</pre>` : ''}</body></html>`);
  }
  set('/style.css', 'body{color:black}', 'text/css');
  set('/app.js', 'console.log("public")', 'text/javascript');
  set('/search-index/en.json', JSON.stringify({ version: 1, locale: 'en', entries: metadata.english.filter(entry => entry.kind === 'body')
    .map(chapter => ({ chapterId: chapter.id, chapterTitle: 'English', headingId: 'heading', headingTitle: 'heading',
      locale: 'en', sourceHash: chapter.sha256, href: chapter.route + '#heading', text: 'Full chapter' })) }), 'application/json');
  set('/search-index/zh.json', JSON.stringify({ version: 1, locale: 'zh', entries: metadata.chapters.map(chapter => ({
    chapterId: chapter.id, chapterTitle: '中文', headingId: 'heading', headingTitle: 'heading',
    locale: 'zh', sourceHash: chapter.sha256, href: `${chapter.route}#heading`, text: '正文',
  })) }), 'application/json');
  set('/__release-smoke-missing__/', '<meta name="robots" content="noindex"><h1>This page seems to have wandered off</h1><p>这一页好像走丢了</p>', 'text/html', 404);
  change(documents);
  const server = createServer((request, response) => {
    const item = documents.get(new URL(request.url!, 'http://127.0.0.1').pathname);
    if (item) item.reads = (item.reads ?? 0) + 1;
    if (item?.failures && item.reads! <= item.failures) { response.writeHead(503).end('unavailable'); return; }
    response.writeHead(item?.status ?? 404, { 'Content-Type': item?.type ?? 'text/html' });
    response.end(item?.binary ?? item?.body ?? 'missing');
  });
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  try { await run(`http://127.0.0.1:${listeningPort(server)}${pagesBasePath}/`); }
  finally { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); }
}

test('public smoke defaults to loopback and rejects alternate origins, prefixes and credentials', () => {
  assert.equal(validatePublicTarget().hostname, '127.0.0.1');
  assert.equal(validatePublicTarget(`https://haixin-zhang.github.io${pagesBasePath}/`).protocol, 'https:');
  for (const url of [
    'https://example.com/now-that-ai-is-here/', 'http://haixin-zhang.github.io/now-that-ai-is-here/',
    'http://127.0.0.1:4179/', `http://user@127.0.0.1${pagesBasePath}/`,
    `http://127.0.0.1${pagesBasePath}/?secret=1`, `http://127.0.0.1${pagesBasePath}/#fragment`,
  ]) assert.throws(() => validatePublicTarget(url));
});

test('public smoke checks identity, actual routes/assets, approved search in both editions and real 404 over HTTP', async () => {
  await fixture(() => {}, async url => {
    const result = await smokePublicRelease({ url, commit });
    const { chapters, english, additional } = createReleaseMetadata(commit, pagesBasePath);
    // A shelf with books adds its own page. Each edition adds its home, its contents, and its first and last chapter.
    const shelf = shelfEditions();
    const books = additional.filter(page => page.kind !== 'bookshelf' && (page.bookId === 'series' || inCatalogue(page.bookId)));
    const sampled = shelf.reduce((sum, { entries }) => sum + 2 + Math.min(entries.length, 2), shelf.length ? 1 : 0);
    const routes = 2 + chapters.length + english.length + books.length + practiceRoutes().length + practiceEditions.en.routes().length + sampled;
    assert.equal(result.commit, commit); assert.equal(result.routes, routes); assert.equal(result.assets, 2);
    // Metadata + four PDFs + reading routes + two assets + an index for each edition + actual 404.
    assert.deepEqual(result.passingFaults, []);
    assert.equal(result.requests, routes + 13 + Number(hasEdition('guide', 'en')) + shelf.length);
    await assert.rejects(smokePublicRelease({ url, commit: 'a'.repeat(40) }), /identity/);
  });
});

test('public smoke rejects a release that is wrong, incomplete or out of date', async t => {
  const zhRoute = pagesBasePath + localePath('zh', companionPath), enRoute = pagesBasePath + localePath('en', companionPath);
  const enHome = pagesBasePath + workHome.en;
  const topic = pagesBasePath + practiceRoutes().find(page => page.canonical !== page.route)!.canonical;
  const cases: [string, AlterFixture, RegExp][] = [
    ['changed PDF with unchanged byte count', docs => {
      const pdf = createReleaseMetadata(commit, pagesBasePath).pdfs.revised;
      docs.get(pagesBasePath + pdf.path)!.binary![100] ^= 1;
    }, /wrong PDF digest/],
    ['missing JavaScript', docs => docs.delete(`${pagesBasePath}/app.js`), /unexpected HTTP status/],
    ['soft 404', docs => { docs.get(`${pagesBasePath}/__release-smoke-missing__/`)!.status = 200; }, /unexpected HTTP status/],
    ['fabricated English search entry', docs => {
      docs.get(`${pagesBasePath}/search-index/en.json`)!.body = JSON.stringify({ version: 1, locale: 'en', entries: [{}] });
    }, /Invalid search entry/],
    ['English directory out of order', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace(/(href="[^"]+")(>Chapter<\/a><a aria-describedby="directory-availability" )(href="[^"]+")/, '$3$2$1');
    }, /chapter directory identities or order differ/],
    ['missing topic', docs => docs.delete(topic), /unexpected HTTP status/],
    ['outdated prompt', docs => {
      const doc = docs.get(topic)!;
      doc.body = doc.body.replace('版本：', '旧版本：');
    }, /prompt differs from its source/],
    ['HTTP 200 serving the same-language Work book', docs => {
      docs.get(enRoute)!.body = docs.get(enHome)!.body;
    }, /wrong companion title or content/],
    ['HTTP 200 with the wrong document language', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace('<html lang="zh-CN">', '<html lang="en">').replace('<main>', '<main lang="zh-CN">');
    }, /wrong document language/],
    ['wrong essay digest', docs => {
      const doc = docs.get(zhRoute + 'read/essay-40/')!;
      doc.body = doc.body.replace('data-source-sha256="', 'data-source-sha256="x');
    }, /wrong reviewed source identity/],
    ['missing guide draft disclosure', docs => {
      const doc = docs.get(guide + 'read/incident/')!;
      doc.body = doc.body.replace('初稿 · 作者修订中', '');
    }, /missing draft notice/],
    ['a draft notice on a reviewed text', docs => {
      const doc = docs.get(guide + 'read/chapter-01/')!;
      doc.body = doc.body.replace('</article>', '<aside class="reader-adaptation-note">初稿 · 作者修订中</aside></article>');
    }, /unexpected draft notice/],
    ['English page leading to the Chinese guide', docs => { docs.get(enRoute + 'read/')!.body += `<a href="${guide}">Guide</a>`; }, /unexpected link to guide in zh/],
    ['no link to the translation of an essay added later', docs => {
      const doc = docs.get(zhRoute + 'read/one-dish/')!;
      doc.body = doc.body.replace(' hrefLang="en"', '');
    }, /one-dish\/: wrong link to the same text in the other language/],
    ...hasEdition('guide', 'en') ? [] : [['link to an edition that is not registered', docs => {
      docs.get(guide + 'updates/')!.body += `<a href="${pagesBasePath}/${guidePath}">English</a>`;
    }, /unexpected link to guide in en/] satisfies [string, AlterFixture, RegExp]],
    ['missing English afterword in search', docs => {
      const doc = docs.get(pagesBasePath + '/search-index/life-en.json')!;
      const index = JSON.parse(doc.body);
      index.entries.pop();
      doc.body = JSON.stringify(index);
    }, /Missing search chapter: closing/],
  ];
  for (const [name, change, expected] of cases) await t.test(name, async () => {
    await fixture(change, async url => assert.rejects(smokePublicRelease({ url, commit }), expected));
  });
});

test('a server error gets one second read, which must be right in every way', async t => {
  const route = '/zh/practice/', other = 'b'.repeat(40);
  async function report(change: (page: FixtureResponse, release: FixtureResponse) => void, status: RegExp, names = true) {
    let page: FixtureResponse, message = '';
    await fixture(docs => { change(page = docs.get(pagesBasePath + route)!, docs.get(pagesBasePath + '/release.json')!); }, async url => {
      await assert.rejects(smokePublicRelease({ url, commit, secondReadAfter: 5 }), (error: Error) => {
        message = error.message;
        return status.test(message);
      });
      if (names && page.failures) assert.ok(message.includes(`Address: ${new URL(url).origin}${pagesBasePath}${route}?release-check=${commit}`), message);
    });
    return { message, reads: page!.reads };
  }
  const recovering = (count: number): AlterFixture => docs => {
    for (const { route } of practiceRoutes().slice(0, count)) docs.get(pagesBasePath + route)!.failures = 1;
  };
  await t.test('a passing fault is let through and reported', async () => {
    await fixture(docs => { docs.get(pagesBasePath + route)!.failures = 1; }, async url => {
      const { passingFaults } = await smokePublicRelease({ url, commit, secondReadAfter: 5 });
      assert.equal(passingFaults.length, 1);
      assert.match(passingFaults[0], new RegExp(`practice/: unexpected HTTP status 503\n[^]*First read: HTTP 503, release ${commit}\n.*Second read, .*: HTTP 200, release ${commit}$`));
    });
  });
  await t.test(`${allowedPassingFaults} passing faults are let through, one more is not`, async () => {
    await fixture(recovering(allowedPassingFaults), async url => {
      assert.equal((await smokePublicRelease({ url, commit, secondReadAfter: 5 })).passingFaults.length, allowedPassingFaults);
    });
    await fixture(recovering(allowedPassingFaults + 1), async url => {
      await assert.rejects(smokePublicRelease({ url, commit, secondReadAfter: 5 }), new RegExp(`More than ${allowedPassingFaults} addresses gave a server error`));
    });
  });
  await t.test('a page that recovers with the wrong content', async () => {
    const { reads } = await report(page => { page.failures = 1; page.body = page.body.replace('lang="zh-CN"', 'lang="en"'); }, /practice\/: wrong document language/, false);
    assert.equal(reads, 2);
  });
  await t.test('a page that recovers as missing', async () => {
    const { reads } = await report(page => { page.failures = 1; page.status = 404; }, /practice\/: unexpected HTTP status 404/, false);
    assert.equal(reads, 2);
  });
  await t.test('a lasting fault', async () => {
    const { message, reads } = await report(page => { page.failures = Infinity; }, /practice\/: unexpected HTTP status 503/);
    assert.match(message, /Second read, .*: HTTP 503, release/);
    assert.equal(reads, 2);
  });
  await t.test('a server that changes release meanwhile', async () => {
    const { message } = await report((page, release) => {
      page.failures = 1;
      const { body } = release;
      // The first read is the identity check, the second belongs to the failure and the third to the second read.
      Object.defineProperty(release, 'body', { get: () => release.reads! < 3 ? body : body.replaceAll(commit, other) });
    }, /unexpected HTTP status 503/);
    assert.match(message, new RegExp(`release ${commit}\n.*release ${other}$`));
  });
  await t.test('a missing page is not read twice', async () => {
    const { message, reads } = await report(page => { page.status = 404; }, /practice\/: unexpected HTTP status 404/);
    assert.doesNotMatch(message, /Second read/);
    assert.equal(reads, 1);
  });
});
