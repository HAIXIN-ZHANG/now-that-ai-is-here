import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { bookRoot } from '../../site/config/books.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { shelfEditions } from '../../site/content/shelf-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';
import {
  byId, computer, expect, expectNoSidewaysScroll, expectReadable, largeText, open, phone, place, readOn, ready, store, tabKey, test,
} from './reader.ts';

const chapter = '/zh/read/browser-foundations/';
const pageKinds = ['/zh/', '/', '/zh/books/ai-wrote-it/', '/zh/books/everyday-life/', '/zh/read/', '/zh/read/map/', chapter,
  '/zh/books/volume-one/updates/', '/zh/updates/', '/updates/',
  '/zh/practice/', '/zh/practice/course-signup/', '/zh/practice/how-to-use/', '/zh/practice/git-and-github/', '/zh/practice/calling-models/ai-api-01-first-call/',
  '/zh/practice/model-basics/model-basics-tokens-and-the-context-window/'];

// The shelf, and one book in each language, as soon as they exist.
const shelfPages = [...shelfEditions().length ? ['/zh/shelf/'] : [],
  ...(['zh', 'en'] as const).flatMap(language => shelfEditions().find(({ locale }) => locale === language) ?? []).map(({ bookId, locale }) => bookRoot(bookId, locale))];

async function scan(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter(({ impact }) => impact === 'critical' || impact === 'serious')
    .map(({ id, help, nodes }) => [name, id, help, nodes.map(node => node.target).join(' ')].join(' · '))).toEqual([]);
}

test.describe('the automatic scan finds no serious fault', () => {
  test.use({ viewport: phone, reducedMotion: 'reduce' });

  for (const [name, paths] of Object.entries({
    'home and book pages': pageKinds.slice(0, 4), 'contents, chapters and updates': [...pageKinds.slice(4, 10), '/zh/read/p5-opening-time/'],
    'practice pages': pageKinds.slice(10), 'the shelf': shelfPages,
  })) {
    test('in ' + name, async ({ page }) => {
      for (const path of paths) {
        await open(page, path);
        await scan(page, path);
      }
    });
  }

  test('in dark mode, with a saved place', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    const { id, sha256 } = localEntries.find(entry => entry.id === 'F01')!;
    await open(page, '/zh/');
    await store(page, { [readingKey('work', 'zh')]: place(id, sha256) });
    for (const path of ['/zh/', chapter, '/zh/practice/', '/zh/updates/', ...shelfPages]) {
      await open(page, path);
      await scan(page, path + ' in dark');
    }
  });

  test('in the panels of a chapter', async ({ page }) => {
    await open(page, chapter);
    for (const name of ['目录', '搜索全站', '阅读设置', '书签']) {
      await page.locator('.reader-dock').getByRole('button', { name, exact: true }).click();
      await expect(page.locator('dialog[open]')).toBeVisible();
      await scan(page, name);
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    }
  });

  test('in search and on a missing page, on a phone and a computer, light and dark', async ({ page, allowStatus }) => {
    allowStatus(404);
    for (const [size, colorScheme] of [[phone, 'light'], [computer, 'dark']] as const) {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await open(page, '/zh/practice/nowhere/');
      await scan(page, 'a missing page in ' + colorScheme);
      await page.locator('.search-trigger:visible').click();
      for (const words of ['', '报名', '潜水艇']) {
        await page.getByRole('combobox').fill(words);
        await expect(page.locator('dialog[open]').getByRole('status')).toHaveText(words === '报名' ? /^找到/ : words ? /^没有找到/ : '');
        await scan(page, `search for “${words}” in ${colorScheme}`);
      }
    }
  });
});

test('the first Tab offers a way past the header, and focus can be seen', { tag: '@safari' }, async ({ page }) => {
  for (const path of ['/zh/', '/zh/read/', '/zh/practice/', chapter]) {
    await open(page, path);
    await page.keyboard.press(tabKey(page));
    const focused = page.locator(':focus');
    await expect(focused, path).toHaveClass(/skip-link/);
    await expect(focused, path).toBeInViewport();
    expect(await focused.evaluate(link => getComputedStyle(link).outlineStyle), path).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main'), path).toBeFocused();
  }
  // A chapter also offers its end.
  await page.keyboard.press(tabKey(page));
  await expect(page.locator('a[href="#reader-chapter-end"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#reader-chapter-end')).toBeInViewport();
});

for (const size of [phone, computer]) {
  test(`every panel opens with Enter, closes with Escape and returns focus at ${size.width}px`, { tag: ['@smoke', '@safari'] }, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, chapter);
    const small = size === phone, dock = page.locator('.reader-dock');
    const panels = [
      [small ? dock.locator('.reader-contents .reader-dock-action') : page.locator('[data-wide-contents-trigger]'), page.getByRole('navigation', { name: '本章目录', exact: true })],
      [dock.locator('.search-trigger'), page.getByRole('combobox')],
      [dock.getByRole('button', { name: '阅读设置', exact: true }).filter({ visible: true }), page.getByRole('slider', { name: '字号' })],
      [dock.getByRole('button', { name: /^书签/ }), page.getByRole('dialog', { name: '书签', exact: true })],
      [page.locator('.chapter-language-trigger'), page.getByRole('dialog', { name: '阅读语言' })],
    ] as const;
    for (const [trigger, panel] of panels) {
      await trigger.press('Enter');
      await expect(panel.filter({ visible: true })).toBeInViewport();
      expect(await page.evaluate(() => document.activeElement !== document.body), 'focus is somewhere').toBe(true);
      await page.keyboard.press('Escape');
      await expect(panel.filter({ visible: true })).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
  });
}

const ring = (page: Page) => page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle !== 'none');

test.describe('by touch', () => {
  test.use({ hasTouch: true, viewport: phone });
  for (const [act, shown] of [['tap', false], ['click', false], ['press', true]] as const) {
    test(`Continue opened with a ${act} ${shown ? 'shows' : 'hides'} the ring on the paragraph`, { tag: '@safari' }, async ({ page }) => {
      await open(page, chapter);
      const paragraph = await readOn(page, 2500);
      await open(page, '/zh/');
      const card = page.locator('.resume-card');
      await (act === 'press' ? card.press('Enter') : card[act]());
      await ready(page);
      // Focus moves there each time, so a screen reader or the next Tab starts from the right place.
      await expect(byId(page, paragraph)).toBeFocused();
      expect(await ring(page)).toBe(shown);
    });
  }

  test('a panel shows no keyboard ring until the reader uses a key', { tag: '@safari' }, async ({ page }) => {
    await open(page, chapter);
    const close = page.locator('dialog[open]').getByRole('button', { name: /^(完成|关闭)$/ });
    for (const opener of [page.locator('.chapter-language-trigger'), page.locator('.reader-dock .reader-contents .reader-dock-action')]) {
      await opener.tap();
      // Focus still moves into the panel, for screen readers and keyboards.
      await expect(close).toBeFocused();
      expect(await ring(page)).toBe(false);
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      expect(await ring(page)).toBe(true);
      await close.tap();
      await expect(page.locator('dialog[open]')).toHaveCount(0);
      expect(await ring(page)).toBe(false);
    }
  });
});

test('with reduced motion nothing slides or fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const moving = () => page.evaluate(() => document.getAnimations().filter(animation => {
    const { duration, iterations } = animation.effect!.getComputedTiming();
    return animation.playState === 'running' && (iterations === Infinity || Number(duration) > 250);
  }).length);
  await open(page, '/zh/');
  await expect(page.locator('#updates h2')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-arrive="waiting"]')).toHaveCount(0);
  expect(await moving()).toBe(0);
  await page.setViewportSize(phone);
  await open(page, chapter);
  const figure = page.locator('#chapter-figure-2-1');
  await figure.locator('.chapter-figure-trigger').press('Enter');
  await expect(figure.locator('dialog')).toBeVisible();
  expect(await moving()).toBe(0);
  await page.keyboard.press('Escape');
  await expect(figure.locator('dialog')).toBeHidden();
  await page.locator('.reader-dock .reader-contents .reader-dock-action').press('Enter');
  expect(await moving()).toBe(0);
});

for (const [size, percent, tag] of [[phone, 100, '@smoke'], [phone, 200, '@safari'], [computer, 100, '@smoke'], [computer, 200, '@local']] as const) {
  test(`pages fit and nothing covers the text at ${size.width}px with ${percent}% text`, { tag }, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of pageKinds) {
      await open(page, path);
      await largeText(page, percent);
      await expectNoSidewaysScroll(page, path);
      await expectReadable(page.locator('h1'), path);
      // A sideways scroll inside the header would hide a name without a sign of it.
      expect(await page.locator('.v4-home-sections').evaluateAll(rows => rows.every(row => row.scrollWidth <= row.clientWidth)), path + ': the section names in the header').toBe(true);
    }
    // A section reached from a link stands clear of the header and the tools.
    await open(page, chapter);
    await largeText(page, percent);
    const section = page.locator('article h2[id]').nth(2);
    await section.evaluate(heading => { location.hash = heading.id; });
    await expectReadable(section);
  });
}

test('keyboard focus can be seen in high contrast', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page, chapter);
  const search = page.locator('.reader-dock .search-trigger');
  await search.focus();
  await page.keyboard.press(tabKey(page));
  expect(await page.locator(':focus').evaluate(control => getComputedStyle(control).outlineStyle)).not.toBe('none');
});
