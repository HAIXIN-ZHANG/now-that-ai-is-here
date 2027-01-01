import type { Page } from '@playwright/test';
import { englishPracticeOpen, shelfOpen } from '../../site/config/published.ts';
import { at, byId, expect, expectNoSidewaysScroll, expectReadable, fragment, open, phone, readOn, reading, test } from './reader.ts';

const chapterOne = '/zh/read/a-page-and-a-system/', browser = '/zh/read/browser-foundations/';
const trigger = (page: Page) => page.locator('.search-trigger:visible');
const field = (page: Page) => page.getByRole('combobox');
const options = (page: Page) => page.locator('dialog[open]').getByRole('option');
const group = (page: Page, name: string) => page.locator('dialog[open]').getByRole('group', { name, exact: true });
const said = (page: Page) => page.locator('dialog[open]').getByRole('status');
/** The parts of the site arrive one after another. Until all are in, the count and the first result still change. */
const allFound = (page: Page) => expect(said(page)).toHaveText(/^找到 \d+ 条$/);
/** The shelf is a section from its first published book on, and always the last one here. */
const sections = (...names: RegExp[]) => names.slice(0, shelfOpen ? 3 : 2);
async function search(page: Page, words: string) {
  await trigger(page).click();
  await field(page).fill(words);
}

test('one search finds a checklist and a chapter, with the reader’s own section first', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  for (const [path, first, second] of [['/zh/practice/', '动手做', '慢慢读'], [chapterOne, '慢慢读', '动手做'], ['/zh/', '慢慢读', '动手做']] as const) {
    await open(page, path);
    await trigger(page).click();
    await expect(page.locator('dialog[open]')).toContainText('仅搜中文');
    // Before anything is typed the window says what it covers. Enter does nothing yet.
    await expect(options(page)).toHaveText(sections(new RegExp('^' + first), new RegExp('^' + second), /^随便写/));
    await field(page).press('Enter');
    await field(page).fill('课程');
    await expect(group(page, second)).toBeVisible();
    await expect(page.locator('dialog[open]').getByRole('group').first()).toHaveAccessibleName(first);
    await field(page).fill('课程报名系统');
    await expect(group(page, '动手做').getByRole('option').first()).toHaveAttribute('href', at('/zh/practice/course-signup/'));
  }
  await open(page, '/zh/practice/');
  await search(page, '课程报名系统');
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
  await field(page).press('Enter');
  await expect(page).toHaveURL(at('/zh/practice/course-signup/'));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('a result in a book opens at its paragraph, and the words stay for another look', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await open(page, '/zh/read/');
  await search(page, '等到了章末，我们再试着只改一个');
  await expect(options(page).first()).toHaveAttribute('href', /#passage-/);
  await expect(page.locator('.search-preview mark').first()).toHaveText('等到了章末，我们再试着只改一个');
  const target = fragment((await options(page).first().getAttribute('href'))!);
  await field(page).press('Enter');
  await expectReadable(byId(page, target));
  await expect(byId(page, target)).toBeFocused();
  await search(page, '报名');
  await field(page).press('Escape');
  await expect(trigger(page)).toBeFocused();
  await trigger(page).click();
  await expect(field(page)).toHaveValue('报名');
});

test('a sentence of an explanation leads to its heading in the topic', { tag: '@safari' }, async ({ page }) => {
  await open(page, '/zh/practice/');
  await search(page, '借伞');
  const row = group(page, '动手做').getByRole('option').first();
  await expect(row).toContainText('合起来做：报名页');
  await expect(page.locator('.search-preview')).toContainText('程序手里的借伞名单');
  await row.click();
  await expect(page).toHaveURL(new RegExp(at('/zh/practice/course-signup/signup-page-put-it-together/') + '#'));
  await expect(page.getByRole('heading', { name: '问三个地方，得到三个答案' })).toBeInViewport();
});

test('a chapter’s own title finds the chapter first, by arrow keys too', async ({ page }) => {
  await open(page, chapterOne);
  await search(page, '页面出现之前，浏览器在忙什么？');
  await expect(options(page).first()).toHaveAttribute('href', at(browser));
  await field(page).press('ArrowDown');
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'false');
  await field(page).press('ArrowUp');
  await expect(field(page)).toHaveAttribute('aria-activedescendant', (await options(page).first().getAttribute('id'))!);
  await field(page).press('Enter');
  await expect(page).toHaveURL(at(browser));
  await expectReadable(page.locator('article h1'));
});

test('search says how many matches there are and shows the rest when asked', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, '/zh/read/');
  await search(page, '报名');
  await expect(said(page)).toHaveText(/^找到 \d+ 条$/);
  const total = Number(/\d+/.exec(await said(page).innerText())![0]), rows = page.locator('dialog[open] a[role=option]');
  expect(total).toBeGreaterThan(await rows.count());
  for (const more of await page.locator('.search-more').all()) expect(await more.innerText()).toMatch(/^再看 \d+ 条$/);
  while (await page.locator('.search-more').count()) await page.locator('.search-more').first().click();
  await expect(rows).toHaveCount(total);
  await expect(field(page)).toBeFocused();
  await rows.last().click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('English search stays in English and is honest about practice', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/read/');
  await trigger(page).click();
  const practice = options(page).filter({ hasText: 'Practice' });
  if (englishPracticeOpen) {
    await expect(practice).toHaveAttribute('href', at('/practice/'));
    await field(page).fill('Your first commit');
    await expect(options(page).filter({ hasText: 'Your first commit' }).first()).toHaveAttribute('href', /\/practice\/[a-z-]+\/git-01-first-commit\/$/);
  } else {
    await expect(practice).toContainText('No English edition yet');
    await expect(practice).toHaveAttribute('href', at('/zh/practice/'));
    await expect(practice).toHaveAttribute('hreflang', 'zh-CN');
  }
  await field(page).fill('browser');
  await expect(options(page).first()).toHaveAttribute('href', /passage-|\/read\//);
  for (const link of await page.locator('dialog[open] a[role=option]').all()) expect(await link.getAttribute('href')).not.toContain('/zh/');
  await field(page).fill('课程报名系统');
  await expect(page.locator('dialog[open] h3')).toHaveText('No results for “课程报名系统” in English');
  await expect(options(page)).toHaveText(sections(/^Books/, /^Practice/, /^Fiction & Essays/));
});

test('finding nothing leads to every section', async ({ page }) => {
  await open(page, '/zh/practice/');
  await search(page, '潜水艇');
  await expect(page.locator('dialog[open] h3')).toHaveText('没有找到“潜水艇”');
  await expect(said(page)).toHaveText('没有找到“潜水艇”');
  await expect(options(page)).toHaveText(sections(/^动手做/, /^慢慢读/, /^随便写/));
  await field(page).press('ArrowDown');
  await field(page).press('ArrowDown');
  await field(page).press('Enter');
  await expect(page).toHaveURL(new RegExp(at('/zh/') + '#'));
});

const retry = (page: Page) => page.locator('dialog[open]').getByRole('button', { name: '重试', exact: true });

test('one missing part leaves the others, is named, and never counts as nothing found', { tag: '@safari' }, async ({ page, allowStatus }) => {
  allowStatus(503);
  let broken = true;
  const calls: string[] = [];
  await page.route('**/search-index/*.json', route => {
    const file = route.request().url().split('/').at(-1)!;
    calls.push(file);
    return broken && file === 'life-zh.json' ? route.fulfill({ status: 503, body: '' }) : route.continue();
  });
  await open(page, '/zh/practice/');
  await trigger(page).click();
  await expect(options(page)).toHaveCount(shelfOpen ? 3 : 2);
  expect(calls, 'nothing is fetched before the reader types').toEqual([]);
  await field(page).fill('课程报名系统');
  await expect(options(page).first()).toHaveAttribute('href', at('/zh/practice/course-signup/'));
  await expect(page.locator('.search-rest')).toContainText('第二册暂时搜不了。');
  expect(calls[0], 'the section of the page comes first').toBe('site-zh.json');
  // Words that the other parts do not have are not reported as missing from all of them.
  await field(page).fill('潜水艇');
  await expect(said(page)).toHaveText('第二册暂时搜不了，其余部分没有“潜水艇”。');
  await expect(page.locator('dialog[open]')).not.toContainText('没有找到');
  await expect(options(page)).toHaveText(sections(/^动手做/, /^慢慢读/, /^随便写/));
  broken = false;
  await retry(page).click();
  await expect(said(page)).toHaveText('没有找到“潜水艇”');
  await expect(field(page)).toHaveValue('潜水艇');
  await expect(field(page)).toBeFocused();
  // Only the missing part was fetched again, and nothing is on another opening.
  await field(page).press('Escape');
  await search(page, '课程报名系统');
  await expect(options(page).first()).toBeVisible();
  expect(calls.toSorted()).toEqual(['explanations-zh.json', 'guide-zh.json', 'life-zh.json', 'life-zh.json', 'site-zh.json', 'zh.json']);
});

test('when nothing loads, a book leads to its own contents and every other page to the sections', async ({ page, allowStatus }) => {
  allowStatus(503);
  await page.route('**/search-index/*.json', route => route.fulfill({ status: 503, body: '' }));
  const contents = page.locator('dialog[open]').getByRole('link', { name: '打开目录' });
  await open(page, '/zh/books/everyday-life/');
  await search(page, '状态');
  await expect(said(page)).toHaveText('已保留搜索内容。请重试，或打开目录。');
  await expect(contents).toHaveAttribute('href', at('/zh/books/everyday-life/read/'));
  for (const [path, ...names] of [['/zh/practice/', /^动手做/, /^慢慢读/, /^随便写/], ['/zh/', /^慢慢读/, /^动手做/, /^随便写/]] as const) {
    await open(page, path);
    await search(page, '状态');
    await expect(said(page)).toHaveText('已保留搜索内容。请重试，或选一个栏目。');
    await expect(options(page)).toHaveText(sections(...names));
    await expect(contents).toHaveCount(0);
    await expect(retry(page)).toBeVisible();
  }
});

test('results that arrive later leave the chosen one where it is', { tag: '@safari' }, async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(/search-index\/(?!site-)/, async route => { await gate; await route.continue(); });
  await open(page, '/zh/');
  await search(page, '页面');
  await expect(options(page).nth(1)).toBeVisible();
  await expect(page.locator('.search-rest')).toHaveText('其他部分还在准备…');
  await field(page).press('ArrowDown');
  const chosen = page.locator('dialog[open] [role=option][aria-selected=true]');
  const href = (await chosen.getAttribute('href'))!, { y } = (await chosen.boundingBox())!;
  release();
  // The books stand above practice on this page, but join below what the reader has touched.
  await expect(group(page, '慢慢读')).toBeAttached();
  await expect(page.locator('.search-rest')).toHaveCount(0);
  await expect(chosen).toHaveAttribute('href', href);
  expect((await group(page, '慢慢读').boundingBox())!.y).toBeGreaterThan((await group(page, '动手做').boundingBox())!.y);
  expect(Math.abs((await chosen.boundingBox())!.y - y)).toBeLessThan(2);
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveAttribute('aria-activedescendant', (await chosen.getAttribute('id'))!);
  await field(page).press('Enter');
  await expect(page).toHaveURL(href);
});

test('a section above that grows does not push the chosen result', { tag: '@safari' }, async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(/search-index\/(?!site-|life-)/, async route => { await gate; await route.continue(); });
  await open(page, '/zh/books/everyday-life/');
  await search(page, '页面');
  const practice = group(page, '动手做').getByRole('option');
  await expect(practice.nth(1)).toBeVisible();
  await practice.nth(1).hover();
  const chosen = page.locator('dialog[open] [role=option][aria-selected=true]');
  const href = (await chosen.getAttribute('href'))!, { y } = (await chosen.boundingBox())!;
  release();
  await expect(page.locator('.search-rest')).toHaveCount(0);
  await expect(chosen).toHaveAttribute('href', href);
  expect(Math.abs((await chosen.boundingBox())!.y - y)).toBeLessThan(2);
});

test('a book searches its own text first', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(/search-index\/(?!life-)/, async route => { await gate; await route.continue(); });
  await open(page, '/zh/books/everyday-life/read/opening/');
  await search(page, '时间');
  await expect(options(page).first()).toHaveAttribute('href', new RegExp('^' + at('/zh/books/everyday-life/')));
  // What this book lacks may still be elsewhere.
  await field(page).fill('课程报名系统');
  await expect(said(page)).toHaveText('正在准备搜索…');
  release();
  await expect(group(page, '动手做').getByRole('option').first()).toHaveAttribute('href', at('/zh/practice/course-signup/'));
});

test('an input method keeps its own keys, and the results wait for its words', async ({ page }) => {
  await open(page, '/zh/practice/');
  await search(page, 'HTML');
  await expect(options(page).first()).toContainText('HTML');
  await allFound(page);
  const before = await said(page).innerText();
  const compose = (type: string, value: string) => field(page).evaluate((input: HTMLInputElement, { type, value }) => {
    if (type !== 'compositionend') {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
      input.dispatchEvent(new CompositionEvent(type, { bubbles: true, data: value }));
      input.dispatchEvent(new InputEvent('input', { bubbles: true, data: value, isComposing: true }));
      for (const key of ['Enter', 'Escape', 'ArrowDown']) input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, isComposing: true }));
    } else input.dispatchEvent(new CompositionEvent(type, { bubbles: true, data: value }));
  }, { type, value });
  await compose('compositionstart', 'dai');
  await compose('compositionupdate', "dai'ma");
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(said(page)).toHaveText(before);
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
  await field(page).evaluate((input: HTMLInputElement) => Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '代码审查'));
  await compose('compositionend', '代码审查');
  await expect(said(page)).not.toHaveText(before);
});

test('the page behind search stays where it was', { tag: '@safari' }, async ({ page }) => {
  await open(page, chapterOne);
  const paragraph = await readOn(page, 1200);
  for (const close of ['Escape', 'button']) {
    await search(page, '报名');
    await expect(options(page).first()).toBeVisible();
    await expect(said(page)).toHaveText(/^找到/);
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
  await options(page).first().click({ noWaitAfter: true });
  await expect.poll(() => held).toBeGreaterThan(0);
  // Playwright waits for a page on its way before it looks for a control. The keyboard does not wait.
  await page.keyboard.press('Control+k');
  await page.keyboard.type('Git');
  release();
  await expect(page).toHaveURL(at(browser));
  await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'F01');
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue('Git');
});

test('Ctrl+K opens the same window anywhere and gives the focus back', { tag: '@safari' }, async ({ page }) => {
  for (const [path, word, name] of [[browser, '浏览器', '搜索全站'], ['/read/browser-foundations/', 'browser', 'Search the whole site']] as const) {
    await open(page, path);
    const heading = page.locator('article h2').first();
    await heading.focus();
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name, exact: true })).toBeVisible();
    await expect(field(page)).toBeFocused();
    await field(page).press('Escape');
    await expect(heading).toBeFocused();
    await page.keyboard.press('Control+k');
    await field(page).fill(word);
    await expect(page.locator('.search-preview mark').first()).toHaveText(new RegExp(word, 'i'));
    await field(page).press('ArrowDown');
    await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    // New words start from the first result again.
    await field(page).fill(word + ' ');
    await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
    await field(page).press('Escape');
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: phone, hasTouch: true });
  test('search fills the screen and opens a result by touch', { tag: '@safari' }, async ({ page }) => {
    await open(page, '/zh/');
    await trigger(page).tap();
    const box = (await page.locator('dialog[open]').boundingBox())!;
    // As wide as the page: a browser with a classic scrollbar keeps a strip beside both.
    const { width } = (await page.locator('html').boundingBox())!;
    expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, width, phone.height]);
    await expectNoSidewaysScroll(page);
    await field(page).fill('浏览器');
    await allFound(page);
    await options(page).first().tap();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('article')).toBeVisible();
    await page.goBack();
    await trigger(page).tap();
    await page.locator('dialog[open]').getByRole('button', { name: '关闭', exact: true }).tap();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });

  test('the last result can be reached above the on-screen keyboard, and the way back keeps the search button', { tag: '@safari' }, async ({ page }) => {
    // The keyboard leaves the page as tall as it was and only shortens what can be seen.
    await page.addInitScript(() => {
      let shown = window.innerHeight;
      Object.defineProperty(window.visualViewport, 'height', { get: () => shown });
      Object.assign(window, { showKeyboard(height: number) { shown = height; window.visualViewport!.dispatchEvent(new Event('resize')); } });
    });
    await open(page, '/zh/practice/');
    await trigger(page).tap();
    await page.evaluate(() => (window as unknown as { showKeyboard(height: number): void }).showKeyboard(400));
    await field(page).fill('页面');
    await expect(said(page)).toHaveText(/^找到/);
    const last = page.locator('dialog[open] a[role=option]').last(), list = page.getByRole('listbox');
    await list.evaluate(box => { box.scrollTop = box.scrollHeight; });
    const box = (await last.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(400);
    await last.tap();
    await expect(page.locator('article')).toBeVisible();
    await page.goBack();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await search(page, '页面');
    await page.getByRole('button', { name: '清空搜索', exact: true }).tap();
    await expect(field(page)).toHaveValue('');
    await expect(field(page)).toBeFocused();
    await page.locator('dialog[open]').getByRole('button', { name: '关闭', exact: true }).tap();
    await expect(trigger(page)).toBeFocused();
  });
});
