/** A5 R3 replay from the same reviewed inputs as the reader, without a running site. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Nodes } from 'mdast';
import { chromium } from 'playwright';
import { site } from '../../../site/config/site.ts';
import { nodeText, walkMarkdown } from '../../../site/content/markdown.ts';
import { printedDigest } from '../../../site/content/print-differences.ts';
import { previewChapters, previewEditions, type PreviewEdition } from '../../../site/content/preview-books.ts';

const proof = process.argv[2];
assert.match(proof, /^[a-z0-9][a-z0-9-]*$/, 'Supply a fresh lowercase proof name');
const dir = '.artifacts/print/volume-two/' + proof;
const layout = readFileSync(new URL('layout.html', import.meta.url), 'utf8');
const require = createRequire(import.meta.url);
const playwright = require('playwright/package.json').version;
assert.equal(playwright, require('../../../package-lock.json').packages['node_modules/playwright'].version);
const digest = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const number = (i: number) => i === 0 ? 'Ⅰ' : i === 53 ? 'Ⅱ' : String(i).padStart(2, '0');

function markup(n: Nodes): string {
  if (n.type === 'text') return escape(n.value);
  if (n.type === 'paragraph') return '<p>' + n.children.map(markup).join('') + '</p>';
  if (n.type === 'emphasis') return '<em>' + n.children.map(markup).join('') + '</em>';
  if (n.type === 'link') return '<a href="' + escape(n.url) + '">' + n.children.map(markup).join('') + '</a>';
  throw new Error('Unreviewed print element ' + n.type);
}

function prepare(edition: PreviewEdition) {
  const { title, locale, notice } = edition;
  const zh = locale === 'zh';
  // R3 was printed with the covers of d493b46. The website's covers have carried a newer pen name since.
  const cover = execFileSync('git', ['show', `d493b46:site/public/covers/volume-two-${locale}.webp`]);
  // The colophon and last-paragraph keeps below belong to this exact edition.
  assert.equal(printedDigest(edition.entries), zh
    ? 'cdf6effaa9f93db769c2b82d11f9a254571a15b6794c6968383dfa9a7af13394'
    : '65ccec8c6f1846e1d0689c653af5a38a9dc99025858545fbce972dad6344f62c');
  assert.equal(digest(cover), zh
    ? '617d5e4e7aa526ba2eb68dc3295761f2ed9752fed98c73da515d7710bd3fc2a0'
    : '2c131c7c9823e658791ce653b2a5239a1293db58fd3777f3943dcd24f018c1c7');
  const chapters = previewChapters(edition).map(({ tree, entry }, i) => {
    assert.equal(tree.children[0].type, 'heading');
    const blocks = tree.children.slice(1);
    const text = blocks.map(nodeText);
    const html = blocks.map(markup);
    const urls: string[] = [];
    walkMarkdown(tree, n => { if (n.type === 'link') urls.push(n.url); });
    if (!i && notice) {
      text.unshift(notice);
      html.unshift('<aside>' + escape(notice) + '</aside>');
    }
    const row = edition.entries[i];
    const part = row.partTitle ?? row.label;
    let keep = 1;
    if ((zh ? [15, 36, 38, 48] : [25, 26]).includes(i)) {
      while (keep < html.length - 1 && text.slice(-keep).join('').length < (zh ? 132 : 275)) keep++;
    }
    if (keep > 1) html.push('<div class="together">' + html.splice(-keep).join('') + '</div>');
    return { id: entry.slug, title: row.title, number: number(i), part, hash: entry.sha256, text, urls,
      body: html.join('') };
  });
  assert.equal(chapters.length, 54);
  const colophon = `<footer>Now That AI Is Here · ${zh ? '缸子太子与世界及署名贡献者' : 'Jar &amp; Prince Explore the World and named contributors'}<br>${zh ? '第二册 · A5 排印版 R3 · 版式调整，原文未改' : 'Volume II · A5 R3 · Layout adapted, text unchanged'} · d493b46<br>${zh ? '原创正文' : 'Original prose'} · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · ${zh ? '第三方权利保留' : 'Third-party rights reserved'}<br><a href="${site.repository}">${site.repository.replace('https://', '')}</a></footer>`;
  const contents = Array.from({ length: 5 }, (_, n) => {
    const rows = chapters.slice(n * 11, n * 11 + 11).map(c =>
      `<a href="#${c.id}"><b>${c.number}</b>${escape(c.title)}</a>`).join('');
    return `<nav id="contents${n}"><h2>${zh ? '目录' : 'Contents'}&#x3000;<small>0${n+1} / 05</small></h2>${rows}${n === 4 ? colophon : ''}</nav>`;
  }).join('');
  const sections = chapters.map((c, i) =>
    `<section id="${c.id}"><header><a href="#contents${Math.floor(i / 11)}"><b>${c.number}</b>&#x3000;${escape(c.part)}</a></header><h1>${escape(c.title)}</h1>${c.body}</section>`
  ).join('');
  const series = site.name[locale];
  const html = layout.replaceAll('{{lang}}', locale).replaceAll('{{title}}', title).replaceAll('{{series}}', series)
    .replace('{{contents}}', () => contents).replace('{{articles}}', () => sections).replace('{{cover}}', cover.toString('base64'));
  return { html, inputs: { title, series, locale, cover: digest(cover), layout: digest(layout),
    chapters: chapters.map(c => ({ ...c, body: undefined })) } };
}

const editions = previewEditions().filter(e => e.bookId === 'life').map(prepare);
assert.equal(editions.length, 2);
mkdirSync('.artifacts/print/volume-two', { recursive: true });
mkdirSync(dir);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const { html, inputs } of editions) {
    const page = await browser.newPage();
    await page.route('**/*', route => route.abort());
    await page.emulateMedia({ media: 'print' });
    await page.setContent(html);
    const quotes = await page.evaluate(async () => {
      const nodes: Text[] = [];
      if (document.documentElement.lang === 'zh') {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const text = walker.currentNode as Text;
          if (/[“”‘’]/.test(text.data)) nodes.push(text);
        }
        for (const text of nodes) text.replaceWith(...text.data.split(/([“”‘’])/).map((s, i) => {
          if (!(i % 2)) return s;
          const span = document.createElement('span');
          span.className = 'cnquote';
          span.textContent = s;
          return span;
        }));
      }
      await document.fonts.ready;
      await document.querySelector('img')!.decode();
      return document.querySelectorAll('.cnquote').length;
    });
    const raw = await page.pdf({ printBackground: true, preferCSSPageSize: true, outline: true, tagged: true });
    const stem = dir + '/' + inputs.locale;
    writeFileSync(stem + '-raw.pdf', raw, { flag: 'wx' });
    writeFileSync(stem + '-inputs.json', JSON.stringify({ ...inputs, raw: digest(raw), quotes,
      browser: browser.version(), playwright }, null, 2), { flag: 'wx' });
    console.log(stem, inputs.chapters.length, 'chapters checked, raw SHA256', digest(raw));
    await page.close();
  }
} finally {
  await browser.close();
}
