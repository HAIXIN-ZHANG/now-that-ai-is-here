import type { Page } from '@playwright/test';
import { shelfOpen } from '../../site/config/published.ts';
import { hasEdition } from '../../site/config/books.ts';
import { homeUpdates } from '../../site/content/all-updates.ts';
import { makeBanners, readBanners, writeBanners } from '../../site/content/home-page.ts';
import { allPlaces } from '../../site/content/practice.ts';
import { practiceDirections } from '../../site/content/practice-directions.ts';
import { at, computer, expect, expectReadable, largeText, open, phone, readOn, store, test } from './reader.ts';

const book = (page: Page, id: string) => page.locator(`#books [data-edition="${id}"]`);

test('the Chinese home page leads to reading and to practice', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/zh/');
  await expect(page.locator('.landing-panel h2')).toHaveText(['慢慢读', '动手做', ...shelfOpen ? ['随便写'] : [], '刚写好的']);
  await page.locator('.v4-home-sections').getByRole('link', { name: '慢慢读' }).click();
  await expect(page).toHaveURL(at('/zh/#read'));
  await expectReadable(page.locator('#read h2'));
  for (const [id, name, path] of [['practice', '所有清单', '/zh/practice/'], ...shelfOpen ? [['shelf', '去书架看看', '/zh/shelf/']] as const : []] as const) {
    await open(page, '/zh/');
    await page.locator('#' + id).getByRole('link', { name }).click();
    await expect(page).toHaveURL(at(path));
  }
});

test('the headline chooses the banners, with a finger, a mouse or the arrow keys', { tag: '@safari' }, async ({ page }) => {
  const sections = [['慢慢读', 'read', readBanners()], ['动手做', 'practice', makeBanners()], ...shelfOpen ? [['随便写', 'shelf', writeBanners()] as const] : []] as const;
  const shown = page.locator('.home-banners:visible');
  for (const size of [phone, computer]) {
    await page.setViewportSize(size);
    await open(page, '/zh/');
    await expect(shown).toHaveAttribute('data-of', 'read');
    await expect(page.locator('.home-tabs label')).toHaveText(sections.map(([name]) => name));
    for (const [name, id, banners] of sections) {
      await page.locator('.home-tabs label').filter({ hasText: name }).click();
      await expect(shown).toHaveAttribute('data-of', id);
      await expect(shown.locator('a')).toHaveCount(banners.length);
      for (const [i, { href }] of banners.entries()) await expect(shown.locator('a').nth(i)).toHaveAttribute('href', at(href));
    }
    await page.getByRole('radio', { name: '慢慢读' }).press('ArrowRight');
    await expect(shown).toHaveAttribute('data-of', 'practice');
    await shown.locator('a').first().click();
    await expect(page).toHaveURL(at(makeBanners()[0]!.href));
  }
});

test('the arrows beside the banners have names and are there only where more follows', async ({ page }) => {
  await page.setViewportSize(computer);
  await open(page, '/zh/');
  const before = page.getByRole('button', { name: '往前翻' }), after = page.getByRole('button', { name: '往后翻' });
  for (const name of ['慢慢读', '动手做']) {
    await page.locator('.home-tabs label').filter({ hasText: name }).click();
    await expect(before).toHaveCount(0);
    await after.click();
    await expect(before).toHaveCount(1);
    while (await after.count()) await after.click({ timeout: 2000 }).catch(() => {});
    await before.click();
    await expect(after).toHaveCount(1);
  }
});

test('each book opens from the home page, and its cover page opens the first text and the contents', { tag: '@smoke' }, async ({ page }) => {
  for (const [home, id, first, contents] of [
    ['/zh/', 'work', '/zh/read/before-we-start/', '/zh/read/'], ['/', 'work', '/read/before-we-start/', '/read/'],
    ['/zh/', 'life', '/zh/books/everyday-life/read/opening/', '/zh/books/everyday-life/read/'],
    ['/', 'life', '/books/everyday-life/read/opening/', '/books/everyday-life/read/'],
    ['/zh/', 'guide', '/zh/books/production-guide/read/opening/', '/zh/books/production-guide/read/'],
    ...hasEdition('guide', 'en') ? [['/', 'guide', '/books/production-guide/read/opening/', '/books/production-guide/read/'] as const] : [],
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

test('a pressed cover travels to its book’s page and back', async ({ page }) => {
  await page.addInitScript(() => addEventListener('pagereveal', event => { document.documentElement.dataset.carried = String(!!event.viewTransition); }));
  for (const id of ['work', 'life', 'guide'] as const) {
    await open(page, '/zh/');
    await book(page, id).locator('h3 a').click();
    await expect(page.locator('.book-hero')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-carried', 'true');
    await page.locator('.page-back').click();
    await expect(page.locator('#books')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-carried', 'true');
  }
});

test('the way to the books ends with a reading button in view', async ({ page }) => {
  // On a phone the Chinese headline does the work of the names in the header, and its first banner leads to a book.
  for (const [home, name, size] of [['/zh/', '慢慢读', computer], ['/', 'Books', computer], ['/', 'Books', phone]] as const) {
    await page.setViewportSize(size);
    await open(page, home);
    await page.locator('.v4-home-sections').getByRole('link', { name }).click();
    await expect(page.locator('#books .landing-primary').first()).toBeInViewport({ ratio: 1 });
    await expectReadable(page.locator('#read h2'));
  }
});

test('a link to a part of the home page shows its title, also with large text', async ({ page }) => {
  // Every machine draws the site's name in its own font. A wide one once made the header cover the title.
  for (const [size, percent, spacing] of [[phone, 100, 'normal'], [phone, 200, 'normal'], [phone, 200, '.4em'], [computer, 100, 'normal']] as const) {
    await page.setViewportSize(size);
    for (const id of ['read', 'practice', ...shelfOpen ? ['shelf'] : [], 'updates']) {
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

test('the home page goes on from the checklist or the book used last', async ({ page }) => {
  const strip = page.locator('.landing-opening .resume-card');
  const [first, second] = allPlaces();
  // A record from before the time was kept.
  await open(page, '/zh/');
  await store(page, { 'vctw.practice.v1': JSON.stringify({ last: first.id, known: [], checked: [] }) });
  await open(page, '/zh/');
  await expect(strip).toContainText(first.title);
  await open(page, '/zh/books/everyday-life/read/opening/');
  await readOn(page);
  await open(page, '/zh/');
  await expect(strip).toContainText('第二册');
  await open(page, second.href);
  await page.locator('main input[type="checkbox"]').first().check();
  await open(page, '/zh/');
  await expect(strip).toHaveAttribute('href', at(second.href));
  await expect(strip).toContainText(second.title);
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
  await expect(page.locator('.practice-note').first()).toContainText(`${/\d+/.exec(count)![0]} 个`);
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

test('the home page shows the newest five changes, some from every section, and leads to all of them', { tag: '@safari' }, async ({ page }) => {
  for (const [home, locale, all] of [['/zh/', 'zh', '全部更新'], ['/', 'en', 'All updates']] as const) {
    await open(page, home);
    const rows = page.locator('.landing-updates a'), expected = homeUpdates(locale);
    await expect(rows.locator('h3')).toHaveText(expected.map(({ name }) => name));
    // A shelf book that is not among the five on the ledge has its small picture here too.
    if (locale === 'zh') await expect(page.locator('.landing-updates .home-update-picture:not(:empty)')).toHaveCount(expected.length);
    if (locale === 'zh') for (const name of ['慢慢读', '动手做', ...shelfOpen ? ['随便写'] : []]) await expect(rows.filter({ hasText: name }).first()).toBeVisible();
    await expect(page.locator('#updates .landing-actions a')).toHaveText(new RegExp('^' + all));
    await rows.last().click();
    await expect(page).toHaveURL(new RegExp(RegExp.escape(at(expected.at(-1)!.href)) + '$'));
    await page.goBack();
    await page.locator('#updates').getByRole('link', { name: all }).click();
    await expect(page.locator('h1')).toHaveText(all);
  }
});
