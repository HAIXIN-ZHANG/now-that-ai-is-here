import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createReleaseMetadata, pagesBasePath } from '../scripts/release-metadata.ts';
import { smokePublicRelease, validatePublicTarget } from '../scripts/public-smoke.ts';
import { listeningPort } from '../scripts/static-preview.ts';
import { volumeTwoProofDownload, volumeTwoProofLabel, volumeTwoProofs } from '../site/content/downloads.ts';
import { getMessages, localePath } from '../site/config/i18n.ts';
import { practiceRoutes, practiceTopic } from '../site/content/practice.ts';
import { site } from '../site/config/site.ts';

const commit = 'd390f53420f88deda0627328d140be058a91feac';
const english = getMessages('en');
const availability = '51 pieces in each language.';
const chapter48 = '/read/after-ai-finishes/';
const workHome = { en: '/books/ai-wrote-it/', zh: '/zh/books/ai-wrote-it/' };
const companionPath = 'books/everyday-life/';
const guidePath = '/zh/books/production-guide/';
const guide = pagesBasePath + guidePath;
const companionTitles = { en: 'Where Does the Saved Time Go?', zh: '省下来的时间，去哪儿了？' };

type FixtureResponse = { body: string; binary?: Buffer; type: string; status: number };
type FixtureDocuments = Map<string, FixtureResponse>;
type AlterFixture = (documents: FixtureDocuments) => unknown;

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, mark =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[mark]!);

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
      ${landing ? `<a class="v4-home-primary" href="${pagesBasePath}${opening}">Start reading</a>` : ''}
      ${chapter ? `<article data-chapter-id="${chapter.id}" data-source-sha256="${chapter.sha256}"><h2 id="heading">中文</h2></article>${issues('/zh/books/volume-one/')}` : ''}</html>`);
  }
  const directoryLink = ({ route }: { route: string }) => `<a aria-describedby="directory-availability" href="${pagesBasePath}${route}">Chapter</a>`;
  documents.get(`${pagesBasePath}/read/`)!.body += `<p id="directory-availability">${availability}</p>${metadata.english.map(directoryLink).join('')}`;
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
    const books = [home, life, ...(locale === 'zh' ? [guidePath] : [])];
    const header = `<header class="v4-home-bar"><a aria-label="${series} · ${messages.home}" class="v4-home-brand" href="${pagesBasePath}${front}"><svg class="v4-home-mark" aria-hidden="true"><path d="M0 0"></path></svg>${series}</a></header>`;
    function cards(current?: string) {
      return books.filter(book => book !== current || book === home).map(book => {
        const card = link(book, book === current ? ' aria-current="page"' : '') +
          link(book === home ? first : book + 'read/opening/');
        if (current) return card;
        const directory = book === home ? localePath(locale, 'read/') : book + 'read/';
        const outline = book === home ? Array.from({ length: 8 }, (_, i) => directory + 'parts/' + (i + 1) + '/')
          : book === life ? [1, 6, 11, 16, 21, 26, 31, 36, 41, 48].map(i => directory + 'essay-' + String(i).padStart(2, '0') + '/')
          : additional.filter(row => row.kind === 'chapter' && row.route.startsWith(directory)).map(row => row.route);
        return card + '<noscript>' + link(directory) + '</noscript>' + outline.map(route => link(route)).join('');
      }).join('');
    }
    const landing = documents.get(pagesBasePath + home)!;
    landing.body = landing.body.replace('</html>', `
      <header class="site-header"><a class="books-link" href="${pagesBasePath}${front}#books">${messages.books}</a></header>
      ${header}<nav id="books" class="v4-home-shelf">${link(front + '#books')}${cards(home)}</nav></html>`);
    for (const route of [front, front + 'books/']) set(route, `<html lang="${messages.lang}">${header}<nav id="books" class="${locale === 'zh' ? 'landing-books' : 'entry-list'}">${cards()}</nav></html>`);
    for (const route of books.slice(1)) {
      const isLife = route === life;
      const title = isLife ? companionTitles[locale] : '活交给 AI，我去钓会儿鱼';
      const directory = route + 'read/';
      const chapters = additional.filter(row => row.kind === 'chapter' && row.route.startsWith(directory));
      set(route, `<html lang="${messages.lang}"><head><title>${title}</title></head><body>
        ${header}
        <main><h1>${title}</h1>${link(directory + 'opening/', ' class="entry-primary"')}${link(directory)}
          <nav id="books" class="v4-home-shelf">${link(front + '#books')}${cards(route)}</nav>${link(route + 'about/')}${link(route + 'known-issues/')}</main>
        </body></html>`);
      set(directory, `<html lang="${messages.lang}">${chapters.map(row => link(row.route)).join('')}</html>`);
      const entries = chapters.map((chapter, i) => {
        const slug = chapter.route.split('/').at(-2)!;
        const previous = i ? link(chapters[i - 1].route, ' rel="prev"') : '';
        const next = chapters[i + 1] ? link(chapters[i + 1].route, ' rel="next"') : '';
        const pair = locale === 'en' ? 'zh' : 'en';
        const sibling = isLife ? link(localePath(pair, companionPath + 'read/' + slug + '/'), ' hrefLang="' + pair + '"') : '';
        const note = !isLife && ['incident', 'fishing', 'closing'].includes(slug)
          ? '<aside class="reader-adaptation-note">初稿 · 作者修订中</aside>' : '';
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
  for (const { route, title, canonical } of practiceRoutes()) {
    const topic = route.split('/').length === 6 ? practiceTopic(route.split('/')[4]) : null;
    set(route, `<html lang="zh-CN"><head><title>${title} | 既然 AI 已经来了</title><link rel="canonical" href="${site.publicOrigin}${pagesBasePath}${canonical}"/></head>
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
    const { chapters, english } = createReleaseMetadata(commit, pagesBasePath);
    const routes = 2 + chapters.length + english.length + 154 + practiceRoutes().length;
    assert.equal(result.commit, commit); assert.equal(result.routes, routes); assert.equal(result.assets, 2);
    // Metadata + four PDFs + reading routes + two assets + five indexes + actual 404.
    assert.equal(result.requests, routes + 13);
    await assert.rejects(smokePublicRelease({ url, commit: 'a'.repeat(40) }), /identity/);
  });
});

test('public smoke rejects incorrect release routes, assets, identities and search', async t => {
  const cases: [string, AlterFixture, RegExp][] = [
    ['changed PDF with unchanged byte count', docs => {
      const pdf = createReleaseMetadata(commit, pagesBasePath).pdfs.revised;
      docs.get(pagesBasePath + pdf.path)!.binary![100] ^= 1;
    }, /wrong PDF digest/],
    ['missing JavaScript', docs => docs.delete(`${pagesBasePath}/app.js`), /unexpected HTTP status/],
    ['asset outside Pages prefix', docs => {
      const doc = docs.get(pagesBasePath + workHome.en)!;
      doc.body = doc.body.replace(`${pagesBasePath}/style.css`, '/style.css');
    }, /Asset escaped Pages prefix/],
    ['soft 404', docs => { docs.get(`${pagesBasePath}/__release-smoke-missing__/`)!.status = 200; }, /unexpected HTTP status/],
    ['wrong Chinese search source hash', docs => {
      const doc = docs.get(`${pagesBasePath}/search-index/zh.json`)!;
      const json = JSON.parse(doc.body);
      json.entries[0].sourceHash = 'a'.repeat(64);
      doc.body = JSON.stringify(json);
    }, /Search contains unapproved identity\/hash\/route/],
    ['fabricated English search entry', docs => {
      docs.get(`${pagesBasePath}/search-index/en.json`)!.body = JSON.stringify({ version: 1, locale: 'en', entries: [{}] });
    }, /Invalid search entry/],
    ['missing English availability', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace(availability, 'Ready');
    }, /English translation status must be explicit/],
    ['invented English route', docs => {
      docs.get(`${pagesBasePath}/read/`)!.body += `<a href="${pagesBasePath}/read/invented/">invented</a>`;
    }, /Unexpected English chapter route/],
    ['missing part opener', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace('/read/parts/8/', '/read/parts/7/');
    }, /Missing English map or part opener/],
    ['unexpected second manuscript in chapter 48', docs => {
      docs.get(`${pagesBasePath}${chapter48}`)!.body += '<article data-source-sha256="unexpected">Body</article>';
    }, /wrong reviewed source identity or hash/],
    ['stale overview instead of full chapter 48', docs => {
      const doc = docs.get(`${pagesBasePath}${chapter48}`)!;
      doc.body = doc.body.replace(/<article.*?<[/]article>/, '<article data-chapter-overview="P810">Overview</article>');
    }, /wrong reviewed source identity or hash/],
    ['Chinese home starts in English', docs => {
      const doc = docs.get(pagesBasePath + workHome.zh)!;
      doc.body = doc.body.replace('/zh/read/before-we-start/', '/read/before-we-start/');
    }, /incorrect first reading destination/],
    ['English directory out of order', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace(/(href="[^"]+")(>Chapter<\/a><a aria-describedby="directory-availability" )(href="[^"]+")/, '$3$2$1');
    }, /chapter directory identities or order differ/],
    ['English body loses the paired Chinese link', docs => {
      const doc = docs.get(`${pagesBasePath}/read/a-page-and-a-system/`)!;
      doc.body = doc.body.replace('hrefLang="zh"', 'hrefLang="en"');
    }, /missing paired Chinese route/],
    ['Chinese source hash belongs to a different identity', docs => {
      const doc = docs.get(`${pagesBasePath}/zh/read/a-page-and-a-system/`)!;
      doc.body = doc.body.replace('data-chapter-id="G01"', 'data-chapter-id="opening"');
    }, /wrong reviewed source identity or hash/],
    ['English search targets a missing heading', docs => {
      const doc = docs.get(`${pagesBasePath}/search-index/en.json`)!;
      const json = JSON.parse(doc.body);
      json.entries[0].headingId = 'unknown';
      json.entries[0].href = json.entries[0].href.replace('#heading', '#unknown');
      doc.body = JSON.stringify(json);
    }, /search heading is missing/],
  ];
  for (const [name, change, expected] of cases) await t.test(name, async () => {
    await fixture(change, async url => assert.rejects(smokePublicRelease({ url, commit }), expected));
  });
});

test('public smoke rejects missing, swapped and outdated practice pages', async t => {
  const pages = practiceRoutes();
  const borrowed = pages.find(page => page.canonical !== page.route)!;
  const index = pagesBasePath + '/zh/practice/';
  const list = pagesBasePath + '/zh/practice/git-and-github/';
  const topic = pagesBasePath + borrowed.canonical;
  const cases: [string, AlterFixture, RegExp][] = [
    ['missing index', docs => docs.delete(index), /practice\/: unexpected HTTP status/],
    ['missing topic', docs => docs.delete(topic), /unexpected HTTP status/],
    ['list serves the index', docs => { docs.get(list)!.body = docs.get(index)!.body; }, /wrong practice page title/],
    ['wrong language', docs => {
      const doc = docs.get(list)!;
      doc.body = doc.body.replace('lang="zh-CN"', 'lang="en"');
    }, /wrong document language/],
    ['borrowed topic claims its own address', docs => {
      const doc = docs.get(pagesBasePath + borrowed.route)!;
      doc.body = doc.body.replace(borrowed.canonical, borrowed.route);
    }, /wrong canonical address/],
    ['outdated prompt', docs => {
      const doc = docs.get(topic)!;
      doc.body = doc.body.replace('版本：', '旧版本：');
    }, /prompt differs from its source/],
    ['topic without a prompt', docs => {
      const doc = docs.get(topic)!;
      doc.body = doc.body.replace('id="prompt-text"', '');
    }, /prompt differs from its source/],
  ];
  for (const [name, change, expected] of cases) await t.test(name, async () => {
    await fixture(change, async url => assert.rejects(smokePublicRelease({ url, commit }), expected));
  });
});

test('public smoke rejects misleading Volume II responses and broken book selection', async t => {
  const enRoute = pagesBasePath + localePath('en', companionPath);
  const zhRoute = pagesBasePath + localePath('zh', companionPath);
  const enHome = pagesBasePath + workHome.en;
  const zhHome = pagesBasePath + workHome.zh;
  const enChoice = pagesBasePath + '/';
  const zhChoice = pagesBasePath + '/zh/';
  const cases: [string, AlterFixture, RegExp][] = [
    ['missing route', docs => docs.delete(zhRoute), /unexpected HTTP status/],
    ['HTTP 200 serving the same-language Work book', docs => {
      docs.get(enRoute)!.body = docs.get(enHome)!.body;
    }, /wrong companion title or content/],
    ['Volume II has a stale page title', docs => {
      docs.get(enRoute)!.body = docs.get(enRoute)!.body.replace(companionTitles.en, 'Home | ' + companionTitles.en);
    }, /wrong companion title or content/],
    ['HTTP 200 with the wrong document language', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace('<html lang="zh-CN">', '<html lang="en">').replace('<main>', '<main lang="zh-CN">');
    }, /wrong document language/],
    ['Volume I marked current', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace('class="v4-home-shelf"><a ', 'class="v4-home-shelf"><a aria-current="page" ');
    }, /incorrect current volume/],
    ['home link targets the other edition', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace(`class="v4-home-brand" href="${zhChoice}"`, `class="v4-home-brand" href="${enChoice}"`);
    }, /missing usable same-edition home link/],
    ['Volume I header still points to itself', docs => {
      const doc = docs.get(enHome)!;
      doc.body = doc.body.replace(`class="v4-home-brand" href="${enChoice}"`, `class="v4-home-brand" href="${enHome}"`);
    }, /missing usable same-edition home link/],
    ['companion home link still uses the old name', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace('aria-label="既然 AI 已经来了 · 首页"', 'aria-label="缸子太子与世界 · 首页"');
    }, /missing usable same-edition home link/],
    ['companion home link hides its visible series name', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace('</svg>Now That AI Is Here</a>', '</svg><span hidden>Now That AI Is Here</span></a>');
    }, /missing usable same-edition home link/],
    ['companion home link double escapes the accessible name', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace('Here · Home', 'Here &amp;middot; Home');
    }, /missing usable same-edition home link/],
    ['home link is hidden', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace('class="v4-home-brand"', 'class="v4-home-brand" hidden');
    }, /missing usable same-edition home link/],
    ['books target exists only in a script', docs => {
      const doc = docs.get(zhHome)!;
      doc.body = doc.body.replace('id="books"', 'id="elsewhere"').replace('</html>', '<script>const sample = \'<nav id="books" class="v4-home-shelf"></nav>\';</script></html>');
    }, /missing usable book selection anchor/],
    ['landing choice points to another edition', docs => {
      const doc = docs.get(enHome)!;
      doc.body = doc.body.replace(enRoute, zhRoute);
    }, /incorrect book selection destinations/],
    ['project home starts in a different language', docs => {
      const doc = docs.get(zhChoice)!;
      doc.body = doc.body.replace(zhRoute + 'read/opening/', enRoute + 'read/opening/');
    }, /incorrect book selection destinations/],
    ['old bookshelf address is gone', docs => docs.delete(zhChoice + 'books/'), /unexpected HTTP status/],
    ['old bookshelf address opens Volume I', docs => {
      docs.get(enChoice + 'books/')!.body = docs.get(enHome)!.body;
    }, /missing usable book selection anchor/],
    ['shelf loses the no-script directory fallback', docs => {
      const doc = docs.get(enChoice)!;
      doc.body = doc.body.replace('<noscript>', '').replace('</noscript>', '');
    }, /incorrect no-script directories/],
    ['shelf links to the wrong opening essay of a part', docs => {
      const doc = docs.get(enChoice)!;
      doc.body = doc.body.replace('essay-48/', 'essay-47/');
    }, /incorrect book selection destinations/],
    ['unavailable English guide links to another language', docs => {
      docs.get(enChoice)!.body += `<a href="${guide}">Guide</a>`;
    }, /unexpected guide link/],
    ['missing essay in the English directory', docs => {
      const doc = docs.get(enRoute + 'read/')!;
      doc.body = doc.body.replace('essay-25', 'essay-26');
    }, /chapter directory identities/],
    ['wrong essay digest', docs => {
      const doc = docs.get(zhRoute + 'read/essay-40/')!;
      doc.body = doc.body.replace('data-source-sha256="', 'data-source-sha256="x');
    }, /wrong reviewed source identity/],
    ['essay paired with the wrong English source', docs => {
      const doc = docs.get(zhRoute + 'read/essay-38/')!;
      doc.body = doc.body.replace(enRoute + 'read/essay-38/', enRoute + 'read/essay-37/');
    }, /missing paired essay/],
    ['English proof URL points to Chinese proof', docs => {
      const doc = docs.get(pagesBasePath + '/' + companionPath + 'about/')!;
      doc.body = doc.body.replace(volumeTwoProofs.en.path, volumeTwoProofs.zh.path);
    }, /wrong Volume II proof link/],
    ['guide skips chapter 16', docs => {
      const doc = docs.get(guide + 'read/chapter-15/')!;
      doc.body = doc.body.replace('chapter-16', 'chapter-17');
    }, /wrong next chapter/],
    ['missing guide draft disclosure', docs => {
      const doc = docs.get(guide + 'read/incident/')!;
      doc.body = doc.body.replace('初稿 · 作者修订中', '');
    }, /missing draft notice/],
    ['unknown guide chapter becomes clickable', docs => {
      docs.get(guide + 'read/')!.body += `<a href="${guide}read/unknown/">Draft</a>`;
    }, /chapter directory identities/],
    ['wrong known issues link on a Chinese chapter', docs => {
      const doc = docs.get(zhRoute + 'read/essay-20/')!;
      doc.body = doc.body.replace(zhRoute + 'known-issues/', guide + 'known-issues/');
    }, /missing this edition’s known issues link/],
    ['Volume I known issues missing', docs => docs.delete(zhChoice + 'books/volume-one/known-issues/'), /unexpected HTTP status/],
    ['guide serves another book’s known issues', docs => {
      docs.get(guide + 'known-issues/')!.body = docs.get(zhRoute + 'known-issues/')!.body;
    }, /wrong reviewed source identity/],
    ['guide receives Chinese life index', docs => {
      docs.get(pagesBasePath + '/search-index/guide-zh.json')!.body = docs.get(pagesBasePath + '/search-index/life-zh.json')!.body;
    }, /Invalid search index/],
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
