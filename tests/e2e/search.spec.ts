import type { Page } from '@playwright/test';
import { at, byId, expect, expectNoSidewaysScroll, expectReadable, fragment, open, phone, readOn, reading, ready, test } from './reader.ts';

const chapterOne = '/zh/read/a-page-and-a-system/', browser = '/zh/read/browser-foundations/';
const trigger = (page: Page) => page.locator('.search-trigger:visible');
const field = (page: Page) => page.getByRole('searchbox');
const results = (page: Page) => page.locator('dialog[open] .search-results a');
const palette = (page: Page) => page.locator('.desktop-palette');
async function search(page: Page, words: string) {
  await trigger(page).click();
  await field(page).fill(words);
}

test('search in a book finds a section and opens it there', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await open(page, '/zh/read/');
  await search(page, '状态');
  await expect(results(page).first()).toBeVisible();
  await expect(results(page).first().locator('mark').first()).toHaveText('状态');
  const href = (await results(page).first().getAttribute('href'))!;
  await field(page).press('Enter');
  await expect(page).toHaveURL(new URL(href, page.url()).href);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expectReadable(byId(page, fragment(href)));
  // Escape gives the page back, and the words stay for another look.
  await search(page, '报名');
  await field(page).press('Escape');
  await expect(trigger(page)).toBeFocused();
  await trigger(page).click();
  await expect(field(page)).toHaveValue('报名');
});

test('a chapter’s own title finds the chapter, by arrow keys too', async ({ page }) => {
  await open(page, chapterOne);
  await search(page, '页面出现之前，浏览器在忙什么？');
  const chapter = page.locator('[data-search-kind="chapter"] a');
  await expect(chapter).toHaveAttribute('href', at(browser));
  await field(page).press('ArrowDown');
  await expect(chapter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(at(browser));
  await expectReadable(page.locator('article h1'));
});

test('search counts every match and shows the rest when asked', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, '/zh/read/');
  await search(page, '报名');
  await expect(results(page)).toHaveCount(10);
  const total = Number(/^(\d+) 条匹配/.exec(await page.locator('dialog[open]').getByRole('status').innerText())![1]);
  expect(total).toBeGreaterThan(10);
  await page.locator('.search-show-more').click();
  await expect(results(page)).toHaveCount(total);
  await results(page).last().click();
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('English search stays in English and is honest about finding nothing', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/read/');
  await search(page, 'browser');
  await expect(results(page).first()).toBeVisible();
  for (const href of await results(page).evaluateAll(links => links.map(link => link.getAttribute('href')))) expect(href).toMatch(new RegExp('^' + at('/read/')));
  await field(page).fill('unfindable-zzzz');
  await expect(page.locator('dialog[open]')).toContainText('No results for “unfindable-zzzz” in English');
  await expect(results(page)).toHaveCount(0);
});

test('search inside a book stays inside that book', async ({ page }) => {
  for (const root of ['/zh/books/everyday-life/read/', '/zh/books/production-guide/read/', '/books/everyday-life/read/']) {
    await open(page, root + (root.includes('guide') ? 'chapter-01/' : 'essay-01/'));
    await search(page, 'AI');
    await expect(results(page).first()).toBeVisible();
    for (const href of await results(page).evaluateAll(links => links.map(link => link.getAttribute('href')))) expect(href).toMatch(new RegExp('^' + at(root)));
  }
});

test('when search cannot load it says so, keeps the words and tries again', async ({ page, allowStatus }) => {
  allowStatus(503);
  let calls = 0;
  await page.route('**/search-index/zh.json', route => ++calls === 1 ? route.fulfill({ status: 503, body: '' }) : route.continue());
  await open(page, '/zh/read/');
  await search(page, '状态');
  await expect(page.locator('dialog[open]').getByRole('status')).toHaveText('搜索暂时不可用');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(results(page).first()).toBeVisible();
  await expect(field(page)).toHaveValue('状态');
});

test('the page behind search stays where it was', { tag: '@safari' }, async ({ page }) => {
  await open(page, chapterOne);
  const paragraph = await readOn(page, 1200);
  for (const close of ['Escape', 'button']) {
    await search(page, '报名');
    await expect(results(page).first()).toBeVisible();
    await page.mouse.move(4, 800);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(200);
    if (close === 'Escape') await page.keyboard.press('Escape');
    else await page.locator('dialog[open]').getByRole('button', { name: '关闭', exact: true }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    expect(await reading(page)).toBe(paragraph);
    await expect(trigger(page)).toBeFocused();
  }
  // The page scrolls again afterwards.
  await readOn(page, 600);
});

test('a slow chapter does not take the cursor from a new search', async ({ page }) => {
  let release!: () => void, held = 0;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/zh/read/browser-foundations/**', async route => { held++; await gate; await route.continue(); });
  await open(page, chapterOne);
  await search(page, '页面出现之前，浏览器在忙什么？');
  await page.locator('[data-search-kind="chapter"] a').click();
  await expect.poll(() => held).toBeGreaterThan(0);
  await trigger(page).click();
  await expect(field(page)).toBeFocused();
  release();
  await expect(page).toHaveURL(at(browser));
  await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'F01');
  await expect(field(page)).toBeFocused();
});

test('Ctrl+K searches every book by keyboard and opens the paragraph found', { tag: '@safari' }, async ({ page }) => {
  for (const [path, word, other] of [[browser, '浏览器', '页面'], ['/read/browser-foundations/', 'browser', 'page']]) {
    await open(page, path!);
    const heading = page.locator('article h2').first();
    await heading.focus();
    await page.keyboard.press('Control+k');
    const box = palette(page).getByRole('combobox'), options = palette(page).getByRole('option');
    await expect(box).toBeFocused();
    await box.press('Escape');
    await expect(palette(page)).toBeHidden();
    await expect(heading).toBeFocused();
    await page.keyboard.press('Control+k');
    await box.fill(word!);
    await expect(palette(page).locator('.palette-preview b').first()).toHaveText(new RegExp(word!, 'i'));
    // Every book has answered: the guide says that it has no English edition.
    await expect(palette(page).getByRole('group')).toHaveCount(3);
    await expect(palette(page).getByRole('group').nth(1).getByRole('option').first()).toBeAttached();
    // The first press only confirms the first result.
    for (let press = 0; press < 2; press++) await box.press('ArrowDown');
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
    // New words start from the first result again.
    await box.fill(other!);
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await expect(options.first()).toHaveAttribute('href', /#passage-/);
    const target = fragment((await options.first().getAttribute('href'))!);
    await box.press('Enter');
    await expect(palette(page)).toBeHidden();
    await expect(byId(page, target)).toBeFocused();
    await expect(byId(page, target)).toBeInViewport();
  }
});

test('an empty search offers the saved place, routes and recent changes', async ({ page }) => {
  for (const [home, path, labels] of [
    ['/zh/', '/zh/books/everyday-life/read/essay-05/', ['接着读', '不知道从哪儿开始', '最近改过']],
    ['/', '/books/everyday-life/read/essay-05/', ['Continue reading', 'Where to start', 'Recently revised']],
  ] as const) {
    const groups = palette(page).getByRole('group'), box = palette(page).getByRole('combobox');
    await open(page, home);
    await trigger(page).click();
    await expect(groups).toHaveCount(2);
    await open(page, path);
    const paragraph = await readOn(page);
    await open(page, home);
    await trigger(page).click();
    await expect(groups).toHaveCount(3);
    for (const [i, label] of labels.entries()) await expect(groups.nth(i)).toHaveAccessibleName(label);
    await box.press('Enter');
    await ready(page);
    await expect.poll(() => reading(page)).toBe(paragraph);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: phone, hasTouch: true });
  test('search opens a suggested route by touch, and works when suggestions are missing', { tag: '@safari' }, async ({ page }) => {
    await open(page, '/zh/');
    await trigger(page).tap();
    await expectNoSidewaysScroll(page);
    await palette(page).getByRole('option').filter({ hasText: '后端路线' }).tap();
    await expect(page).toHaveURL(at('/zh/read/p3-request/?route=backend'));
    await page.route('**/suggestions-zh.json', route => route.fulfill({ json: null }));
    await open(page, '/zh/');
    await trigger(page).tap();
    await palette(page).getByRole('combobox').fill('浏览器');
    await palette(page).getByRole('option').first().tap();
    await expect(page.locator('article')).toBeVisible();
  });
});
