import type { Page } from '@playwright/test';
import { shelfOpen } from '../../site/config/published.ts';
import { practiceDirections } from '../../site/content/practice-directions.ts';
import { at, computer, expect, expectReadable, largeText, open, phone, test } from './reader.ts';

const book = (page: Page, id: string) => page.locator(`#books [data-edition="${id}"]`);

test('the Chinese home page leads to reading and to practice', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/zh/');
  await expect(page.locator('.landing-panel h2')).toHaveText(['慢慢读', '动手做', ...shelfOpen ? ['随便写'] : [], '最近更新']);
  for (const [word, id] of [['慢慢读', 'read'], ['动手做', 'practice'], ...shelfOpen ? [['随便写', 'shelf']] : []]) {
    await page.locator('h1').getByRole('link', { name: word }).click();
    await expect(page).toHaveURL(at('/zh/#' + id));
    await expectReadable(page.locator(`#${id} h2`));
  }
  await page.locator('#practice').getByRole('link', { name: '所有清单' }).click();
  await expect(page).toHaveURL(at('/zh/practice/'));
});

test('each book opens from the home page, and its cover page opens the first text and the contents', { tag: '@smoke' }, async ({ page }) => {
  for (const [home, id, first, contents] of [
    ['/zh/', 'work', '/zh/read/before-we-start/', '/zh/read/'], ['/', 'work', '/read/before-we-start/', '/read/'],
    ['/zh/', 'life', '/zh/books/everyday-life/read/opening/', '/zh/books/everyday-life/read/'],
    ['/', 'life', '/books/everyday-life/read/opening/', '/books/everyday-life/read/'],
    ['/zh/', 'guide', '/zh/books/production-guide/read/opening/', '/zh/books/production-guide/read/'],
  ] as const) {
    await open(page, home);
    await expect(page.locator('#books li[data-edition]')).toHaveCount(3);
    const title = book(page, id).locator(':is(h2, h3) a');
    const name = (await title.textContent())!;
    await title.click();
    await expect(page.locator('h1')).toHaveText(name);
    for (const path of [first, contents]) {
      const cover = page.url();
      await page.locator(`main a[href="${at(path)}"]`).first().click();
      await expect(page).toHaveURL(at(path));
      await expect(page.locator('h1')).toBeVisible();
      await page.goto(cover);
    }
    await page.locator('.v4-home-brand').click();
    await expect(page).toHaveURL(at(home));
  }
});

test('a link to a part of the home page shows its title, also with large text', async ({ page }) => {
  // Every machine draws the site's name in its own font. A wide one once made the header cover the title.
  for (const [size, percent, spacing] of [[phone, 100, 'normal'], [phone, 200, 'normal'], [phone, 200, '.4em'], [computer, 100, 'normal']] as const) {
    await page.setViewportSize(size);
    for (const id of ['read', 'practice', 'updates']) {
      await page.goto('about:blank');
      await open(page, '/zh/');
      await largeText(page, percent);
      await page.locator('.v4-home-brand').evaluate((name: HTMLElement, spacing) => { name.style.letterSpacing = spacing; }, spacing);
      await page.evaluate(id => { location.hash = id; }, id);
      await expectReadable(page.locator(`#${id} h2`), `${id} at ${size.width}px and ${percent}%, name spacing ${spacing}`);
    }
  }
});

test('every part appears, even after a jump straight to the end', async ({ page }) => {
  await open(page, '/zh/');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('[data-arrive="waiting"]')).toHaveCount(0);
  await expect.poll(() => page.locator('[data-arrive]').evaluateAll(parts => parts.every(part => getComputedStyle(part).opacity === '1'))).toBe(true);
});

test('the practice directions open their lists and count what is written', async ({ page }) => {
  await open(page, '/zh/');
  const links = page.locator('.landing-directions a');
  const directions = practiceDirections();
  await expect(links).toHaveCount(directions.length);
  for (const [i, { name, note, count, href }] of directions.entries()) {
    await expect(links.nth(i)).toHaveAccessibleName([name, note, count].join(' '));
    await expect(links.nth(i)).toHaveAttribute('href', at(href));
  }
  const { count } = directions.find(item => item.name === '后端')!;
  await links.filter({ hasText: '后端' }).click();
  await expect(page.locator('.practice-note').first()).toContainText(`写好了 ${/\d+/.exec(count)![0]} 个`);
});

test('a book’s outline opens on the home page and closes again', { tag: '@safari' }, async ({ page }) => {
  for (const [home, size] of [['/zh/', phone], ['/zh/', computer], ['/', computer]] as const) {
    await page.setViewportSize(size);
    await open(page, home);
    const toggle = book(page, 'work').locator('button[aria-controls]'), outline = book(page, 'work').locator('.shelf-outline');
    await toggle.click();
    await expect(outline.locator('a').first()).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(outline).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.press('Enter');
    await outline.locator('a').nth(1).press('Enter');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page).not.toHaveURL(at(home));
  }
});

test('the latest change of each book links to what changed', async ({ page }) => {
  await open(page, '/zh/');
  const updates = page.locator('.landing-updates');
  await expect(updates.locator('time')).toHaveCount(3);
  await updates.locator('a').first().click();
  await expect(page.locator('article')).toBeVisible();
  await open(page, '/');
  await expect(page.locator('.shelf-latest time')).toHaveCount(1);
  await expect(page.locator('.shelf-latest a').last()).toHaveAttribute('href', at('/books/volume-one/updates/'));
});
