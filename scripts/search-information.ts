import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { withBasePath } from '../site/config/deployment.ts';
import { site } from '../site/config/site.ts';

// What search engines and chat apps read from the exported pages. This reads the HTML alone,
// so a mistake in the code that wrote a title, a language link or a fact cannot approve itself.
export type SearchPage = {
  file: string; lang: string; title: string; description: string; canonical: string; indexed: boolean;
  languages: [string, string][]; data: string[]; text: string;
};
type Fact = Record<string, unknown>;

const root = new URL(withBasePath('/', site.publicBasePath), site.publicOrigin).href;
const types = new Set(['WebSite', 'Person', 'Book', 'Chapter', 'BreadcrumbList', 'ListItem', 'CollectionPage', 'LearningResource']);
// The site states none of these, so a page must not claim them.
const invented = ['aggregateRating', 'review', 'offers', 'price', 'isbn', 'datePublished', 'dateModified', 'dateCreated', 'givenName', 'familyName'];

const plain = (html: string) => html.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"')
  .replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
const attributes = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
  .map(([, name, value]) => [name.toLowerCase(), plain(value)]));
const squash = (text: string) => text.replace(/\s+/g, '');

export function readSearchPage(file: string, html: string): SearchPage {
  const head = html.slice(0, html.indexOf('</head>'));
  const tags = (name: string) => [...head.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(([tag]) => attributes(tag));
  const links = tags('link'), meta = tags('meta');
  const canonical = links.filter(link => link.rel === 'canonical').map(link => link.href);
  assert.equal(canonical.length, 1, `${file}: expected one canonical address`);
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => json);
  const body = html.slice(html.indexOf('<body')).replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '');
  return {
    file, canonical: canonical[0], data, text: squash(plain(body)),
    lang: attributes(html.match(/<html\b[^>]*>/)?.[0] ?? '').lang ?? '',
    title: plain(head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    description: meta.find(item => item.name === 'description')?.content ?? '',
    indexed: !meta.some(item => item.name === 'robots' && /\bnoindex\b/.test(item.content)),
    languages: links.filter(link => link.rel === 'alternate' && link.hreflang).map(link => [link.hreflang, link.href]),
  };
}

export const addressOf = (file: string) => root + file.slice(0, -'index.html'.length);
export const isCanonical = (page: SearchPage) => page.indexed && page.canonical === addressOf(page.file);

function verifyLanguages(page: SearchPage, pages: ReadonlyMap<string, SearchPage>) {
  if (!page.languages.length) return;
  const { file, languages } = page;
  assert.ok(isCanonical(page), `${file}: only a canonical page may name translations`);
  const links = new Map(languages);
  assert.deepEqual([...links.keys()].sort(), ['en', 'x-default', 'zh-Hans'], `${file}: unexpected languages`);
  assert.equal(links.get('x-default'), links.get('en'), `${file}: the default language must be the English page`);
  assert.equal(links.get(page.lang === 'en' ? 'en' : 'zh-Hans'), page.canonical, `${file}: a page must name itself in its own language`);
  for (const [code, lang] of [['en', 'en'], ['zh-Hans', 'zh-CN']]) {
    const other = pages.get(links.get(code)!);
    assert.ok(other, `${file}: ${code} link leads to no canonical page`);
    assert.equal(other.lang, lang, `${file}: ${code} link leads to another language`);
    assert.deepEqual(other.languages, languages, `${file}: ${other.file} does not link back`);
  }
}

function* nodes(value: unknown): Generator<Fact> {
  if (Array.isArray(value)) for (const item of value) yield* nodes(item);
  else if (value && typeof value === 'object') {
    yield value as Fact;
    for (const item of Object.values(value)) yield* nodes(item);
  }
}

function verifyBreadcrumbs(file: string, canonical: string, fact: Fact) {
  const steps = fact.itemListElement as Fact[];
  assert.ok(Array.isArray(steps) && steps.length >= 2, `${file}: a trail needs at least two steps`);
  assert.deepEqual(steps.map(step => step.position), steps.map((_, index) => index + 1), `${file}: trail positions out of order`);
  assert.ok(steps.every(step => step['@type'] === 'ListItem' && step.name && step.item), `${file}: incomplete trail step`);
  assert.equal(steps.at(-1)!.item, canonical, `${file}: the trail must end on this page`);
}

export function verifyFacts(page: SearchPage, pages: ReadonlyMap<string, SearchPage>) {
  const { file, data, text } = page;
  assert.equal(data.length, page.indexed ? 1 : 0, `${file}: unexpected amount of structured data`);
  if (!data.length) return;
  assert.doesNotMatch(data[0], /[<>&\u2028\u2029]/, `${file}: structured data must be escaped for HTML`);
  const value = JSON.parse(data[0]) as { '@context'?: string; '@graph'?: unknown };
  assert.equal(value['@context'], 'https://schema.org', `${file}: wrong vocabulary`);
  assert.ok(Array.isArray(value['@graph']) && value['@graph'].length, `${file}: empty structured data`);
  for (const fact of nodes(value['@graph'])) {
    const type = fact['@type'];
    assert.ok(typeof type === 'string' && types.has(type), `${file}: unexpected type ${String(type)}`);
    for (const key of invented) assert.ok(!Object.hasOwn(fact, key), `${file}: ${type} claims ${key}`);
    for (const key of ['url', 'item', '@id']) {
      const address = fact[key];
      if (address === undefined) continue;
      assert.ok(pages.has(String(address).split('#')[0]), `${file}: ${type} names a page that is not published: ${String(address)}`);
    }
    if (type === 'BreadcrumbList') verifyBreadcrumbs(file, page.canonical, fact);
    if (type === 'Chapter') assert.ok(fact.isPartOf || file.endsWith('read/index.html'), `${file}: a chapter must name its book`);
    // A reader must be able to find each name and label on the page. A second address for
    // the same page repeats the canonical page's facts, so check them there.
    if (!isCanonical(page)) continue;
    const visible = [type === 'ListItem' || type === 'WebSite' ? undefined : fact.name, fact.creativeWorkStatus, ...(fact.teaches as string[] | undefined ?? [])];
    for (const claim of visible) if (claim !== undefined) assert.ok(text.includes(squash(String(claim))), `${file}: “${String(claim)}” is not on the page`);
  }
}

const range = (values: string[]) => {
  const lengths = values.map(value => value.length);
  return `${Math.min(...lengths)}–${Math.max(...lengths)}`;
};

export function verifySearchPages(all: readonly SearchPage[]) {
  const own = all.filter(isCanonical);
  const pages = new Map(own.map(page => [page.canonical, page]));
  const titles = new Map<string, string>();
  for (const { file, title, description } of own) assert.ok(title.trim() && description.trim(), `${file}: missing title or description`);
  // An archived first edition is not indexed, but its tab must not read like the current chapter's.
  // Only a page that names another address as the original may share that page's title.
  for (const { file, title } of all.filter(page => page.canonical === addressOf(page.file))) {
    assert.ok(!titles.has(title), `${file}: same title as ${titles.get(title)}: ${title}`);
    titles.set(title, file);
  }
  for (const page of all) {
    assert.ok(pages.has(page.canonical) || !page.indexed, `${page.file}: canonical address is not a canonical page`);
    verifyLanguages(page, pages);
    verifyFacts(page, pages);
  }
  return {
    pages: own.length, translated: own.filter(page => page.languages.length).length,
    lengths: (['zh', 'en'] as const).map(locale => {
      const group = own.filter(page => (page.lang === 'en') === (locale === 'en'));
      return `${locale}: titles ${range(group.map(page => page.title))}, descriptions ${range(group.map(page => page.description))} characters`;
    }),
  };
}

export async function verifySearchInformation(output: string) {
  const files = (await readdir(output, { recursive: true }))
    .filter(file => file.endsWith('index.html') && !/^(?:beta|404|_not-found)\//.test(file));
  return verifySearchPages(await Promise.all(files.map(async file => readSearchPage(file, await readFile(path.join(output, file), 'utf8')))));
}
