import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSearchPage, verifySearchPages } from '../scripts/search-information.ts';
import { imageSize } from '../scripts/share-pictures.ts';
import { homeText, readingMetadata } from '../site/config/page-metadata.ts';
import { shareImage, sharePictures, shareSize } from '../site/config/share-images.ts';
import { openingText, projectDescription, topicDescription } from '../site/content/page-descriptions.ts';
import { practiceLists, practiceTitle, practiceTopic } from '../site/content/practice.ts';
import { bookData, homeData, practiceTopicData, safeJson } from '../site/content/structured-data.ts';
import { parseMarkdown } from '../site/content/markdown.ts';

const root = 'https://haixin-zhang.github.io/now-that-ai-is-here/';
const english = root + 'books/ai-wrote-it/', chinese = root + 'zh/books/ai-wrote-it/';
const pair = `<link rel="alternate" hrefLang="en" href="${english}"/><link rel="alternate" hrefLang="zh-Hans" href="${chinese}"/><link rel="alternate" hrefLang="x-default" href="${english}"/>`;

function page(lang: string, address: string, name: string, links: string, data = trail(name, address)) {
  return `<html lang="${lang}"><head><title>${name}</title><meta name="description" content="About ${name}"/><link rel="canonical" href="${address}"/>${links}</head>` +
    `<body><h1>${name}</h1><script type="application/ld+json">${data}</script></body></html>`;
}
function trail(name: string, address: string, extra: object = {}) {
  return safeJson({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Book', name, url: address, ...extra },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: root }, { '@type': 'ListItem', position: 2, name, item: address }] },
  ] });
}
const files = () => new Map([
  ['index.html', page('en', root, 'Home page', '', trail('Home page', root).replace(/,\{"@type":"BreadcrumbList".*(?=\]\}$)/, ''))],
  ['books/ai-wrote-it/index.html', page('en', english, 'Volume I', pair)],
  ['zh/books/ai-wrote-it/index.html', page('zh-CN', chinese, '第一册', pair)],
]);
const verify = (pages: Map<string, string>) => verifySearchPages([...pages].map(([file, html]) => readSearchPage(file, html)));

test('the export check accepts matching pages and rejects mistakes search engines would believe', async t => {
  assert.deepEqual({ pages: verify(files()).pages, translated: verify(files()).translated }, { pages: 3, translated: 2 });
  const zh = 'zh/books/ai-wrote-it/index.html', en = 'books/ai-wrote-it/index.html';
  const cases: [string, string, (html: string) => string, RegExp][] = [
    ['two pages share a title', zh, html => html.replace('<title>第一册', '<title>Volume I'), /same title as/],
    ['no description', zh, html => html.replace('content="About 第一册"', 'content=""'), /missing title or description/],
    ['a link that is not returned', zh, html => html.replace(pair, ''), /does not link back/],
    ['one page names the wrong address for itself', zh, html => html.replace(`hrefLang="zh-Hans" href="${chinese}"`, `hrefLang="zh-Hans" href="${root}"`), /name itself|does not link back/],
    ['a translation that does not exist', en, html => html.replaceAll(chinese, root + 'zh/nowhere/'), /leads to no canonical page/],
    ['a default language of its own', en, html => html.replace(`x-default" href="${english}`, `x-default" href="${root}`), /default language/],
    ['no structured data', en, html => html.replace(/<script.*<\/script>/, ''), /unexpected amount/],
    ['data that could close its own script', en, html => html.replace('"name":"Volume I"', '"name":"Volume I","note":"<b>"'), /escaped for HTML/],
    ['a name the page does not show', en, html => html.replace('<h1>Volume I</h1>', ''), /is not on the page/],
    ['an invented rating', en, () => page('en', english, 'Volume I', pair, trail('Volume I', english, { aggregateRating: 5 })), /claims aggregateRating/],
    ['a claim to be a course', en, () => page('en', english, 'Volume I', pair, trail('Volume I', english, { '@type': 'Course' })), /unexpected type Course/],
    ['a page that is not published', en, () => page('en', english, 'Volume I', pair, trail('Volume I', english, { url: root + 'zh/writing/' })), /not published/],
    ['a trail that ends elsewhere', en, html => html.replace(`"name":"Volume I","item":"${english}"`, `"name":"Volume I","item":"${root}"`), /must end on this page/],
  ];
  for (const [name, file, change, expected] of cases) await t.test(name, () => {
    const pages = files(), before = pages.get(file)!, after = change(before);
    assert.notEqual(after, before);
    assert.throws(() => verify(pages.set(file, after)), expected);
  });
});

test('an archived page may not share a title with the current one, but a second address may', () => {
  const again = (file: string, address: string, head: string) =>
    verify(files().set(file, page('en', address, 'Volume I', head, trail('Volume I', address))));
  const hidden = '<meta name="robots" content="noindex"/>';
  assert.throws(() => again('read/original/index.html', root + 'read/original/', hidden), /same title as/);
  assert.doesNotThrow(() => again('books/index.html', english, ''));
});

test('both home pages use the agreed titles and descriptions', () => {
  assert.deepEqual(homeText, {
    zh: { title: '既然 AI 已经来了：慢慢读，动手做',
      description: '三本写 AI 和日子的书，一套从零开始的动手清单。慢慢读，或者挑个方向，让你的 AI 带着你做。网站免费，不用注册。' },
    en: { title: 'Now That AI Is Here: books on software, work and everyday life',
      description: 'What happens after AI writes the code, and where does the saved time go? Two books to read in English, free and without an account.' },
  });
  assert.equal(practiceTitle, '动手做：让 AI 带着你学编程');
});

test('structured data says which books are drafts and cannot end its script early', () => {
  const [site, ...books] = homeData('zh');
  assert.equal(site['@type'], 'WebSite');
  assert.deepEqual(books.map(book => [book['@type'], book.name, book.creativeWorkStatus]), [
    ['Book', 'AI 写完了，能跑，然后呢？', undefined], ['Book', '省下来的时间，去哪儿了？', '试读版'], ['Book', '活交给 AI，我去钓会儿鱼', undefined],
  ]);
  assert.equal(homeData('en').length, 3, 'the guide has no English edition to claim');
  assert.equal(bookData('guide', 'zh')[0].creativeWorkStatus, '中文 beta');
  assert.throws(() => bookData('guide', 'en'), /No en home for guide/);
  const text = '</script><!-- & \u2028\u2029';
  assert.doesNotMatch(safeJson({ text }), /[<>&\u2028\u2029]/);
  assert.deepEqual(JSON.parse(safeJson({ text })), { text });
});

test('a practice topic says what it is about, using its own data', () => {
  const list = practiceLists.find(item => item.slug === 'git-and-github')!;
  const topic = practiceTopic('git-04-undo')!;
  const text = topicDescription(list, topic);
  for (const part of [topic.line, list.name, topic.time, topic.out]) assert.ok(text.includes(part.replaceAll('`', '')), part);
  assert.equal(topicDescription(list, { ...topic, line: 'Git 和 GitHub 里的后悔药。' }).split('Git 和 GitHub').length, 2, 'never names the list twice');
  assert.equal(practiceTopicData(list, topic)[0].timeRequired, 'PT25M');
  assert.equal(practiceTopicData(list, { ...topic, time: '约 25 到 40 分钟' })[0].timeRequired, undefined, 'a range is not one duration');
});

test('the project describes the version that exists, not the ones still to be written', () => {
  assert.match(projectDescription(), /第 1 版，\d+ 个主题：终端/);
  assert.doesNotMatch(projectDescription(), /五版/);
});

test('a description opens like its chapter, without the byline or half a quotation', () => {
  const { tree } = parseMarkdown('# 标题\n\n作者：缸子太子与世界\n\n他说：“先别急。等一会儿。”于是我们都坐下，等着那盏灯亮起来，谁也没有再说话，只听见风扇在转。后面还有一句。');
  assert.equal(openingText(tree, 'zh'), '他说：“先别急。等一会儿。”于是我们都坐下，等着那盏灯亮起来，谁也没有再说话，只听见风扇在转。');
});

test('each section can have its own landscape picture, and shares its cover until then', () => {
  assert.deepEqual(shareImage('home', 'zh', {}), { file: '/covers/volume-one-zh.webp', alt: 'AI 写完了，能跑，然后呢？', width: 740, height: 1050, card: 'summary' });
  assert.equal(shareImage('life', 'en', {}).file, '/covers/volume-two-en.webp');
  const picture = { file: '/share/practice-zh.jpg', alt: '动手做' };
  assert.deepEqual(shareImage('practice', 'zh', { 'practice-zh': picture }), { ...picture, ...shareSize, card: 'summary_large_image' });
  const cover = readingMetadata('zh', 'series', { kind: 'shelf', route: '/zh/' }).openGraph?.images;
  assert.deepEqual(cover, sharePictures['home-zh'] ? undefined
    : [{ alt: 'AI 写完了，能跑，然后呢？', width: 740, height: 1050, url: root + 'covers/volume-one-zh.webp' }]);
});

test('a sharing picture is measured from its own bytes', () => {
  const png = Buffer.alloc(24);
  png.write('\x89PNG\r\n\x1a\n', 'latin1'); png.writeUInt32BE(1200, 16); png.writeUInt32BE(630, 20);
  assert.deepEqual(imageSize(png), shareSize);
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 2, 118, 4, 176, 3]);
  assert.deepEqual(imageSize(jpeg), shareSize);
  assert.throws(() => imageSize(Buffer.from('GIF89a')), /PNG or JPEG/);
});
