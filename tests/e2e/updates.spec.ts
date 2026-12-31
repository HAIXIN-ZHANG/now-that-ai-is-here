import type { Page } from '@playwright/test';
import { shelfOpen } from '../../site/config/published.ts';
import { allUpdates, checklistChanges } from '../../site/content/all-updates.ts';
import { listPath, practiceLists } from '../../site/content/practice.ts';
import { at, computer, expect, expectReadable, open, pathOf, phone, tabKey, test } from './reader.ts';

const all = allUpdates('zh'), of = (id: string) => all.filter(({ section }) => section === id);
const rows = (page: Page) => page.locator('.updates-day a:visible');
const option = (page: Page, name: string) => page.getByRole('group', { name: '栏目' }).getByRole('button', { name, exact: true });

test('a reader chooses a section, opens a row, and comes back to the same choice', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, '/zh/updates/');
  await expect(page.getByRole('group', { name: '栏目' }).getByRole('button')).toHaveText(['全部', '慢慢读', '动手做', ...shelfOpen ? ['随便写'] : []]);
  await expect(rows(page)).toHaveCount(all.length);
  await option(page, '动手做').click();
  await expect(page).toHaveURL(at('/zh/updates/?section=practice'));
  await expect(option(page, '动手做')).toHaveAttribute('aria-pressed', 'true');
  await expect(option(page, '全部')).toHaveAttribute('aria-pressed', 'false');
  await expect(rows(page)).toHaveCount(of('practice').length);
  await expect(page.getByRole('status')).toHaveText(`动手做，${of('practice').length} 条`);
  // The choice above says it already.
  await expect(rows(page).first().getByText('动手做')).toBeHidden();
  await rows(page).first().click();
  await expect(page).toHaveURL(at(of('practice')[0].href));
  await page.goBack();
  await expect(rows(page)).toHaveCount(of('practice').length);
  await expect(option(page, '动手做')).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(rows(page)).toHaveCount(all.length);
  await expect(option(page, '全部')).toHaveAttribute('aria-pressed', 'true');
});

test('a shared link opens with its section, and a wrong one shows everything', async ({ page }) => {
  await open(page, '/zh/updates/?section=books');
  await expect(rows(page)).toHaveCount(of('books').length);
  await expect(option(page, '慢慢读')).toHaveAttribute('aria-pressed', 'true');
  await open(page, '/zh/updates/?section=nothing');
  await expect(rows(page)).toHaveCount(all.length);
  await expect(option(page, '全部')).toHaveAttribute('aria-pressed', 'true');
  await open(page, '/zh/practice/');
  await page.getByRole('link', { name: '动手做的全部更新' }).click();
  await expect(rows(page)).toHaveCount(of('practice').length);
});

test('the table works with the keyboard', async ({ page }) => {
  await open(page, '/zh/updates/');
  await option(page, '全部').focus();
  await page.keyboard.press(tabKey(page));
  await expect(option(page, '慢慢读')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(rows(page)).toHaveCount(of('books').length);
  await expect(option(page, '慢慢读')).toBeFocused();
  for (let i = shelfOpen ? 3 : 2; i--;) await page.keyboard.press(tabKey(page));
  await expect(rows(page).first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(RegExp.escape(pathOf(of('books')[0].href)!)));
});

test('on a computer the names of the columns and the day stay in view', async ({ page }) => {
  await page.setViewportSize(computer);
  await open(page, '/zh/updates/');
  // Each month has its own row of column names.
  const month = page.locator('.updates-month').filter({ has: page.locator('li:nth-child(20)') }).first();
  const day = month.locator('.updates-day').filter({ has: page.locator('li:nth-child(20)') }).first();
  await day.locator('li').nth(12).evaluate(row => row.scrollIntoView({ block: 'center' }));
  await expectReadable(day.locator('h3'));
  await expectReadable(month.locator('.updates-columns').getByText('改了什么'));
  // The first one names the month that is on screen, not just any month.
  const date = (await day.locator('time').getAttribute('datetime'))!;
  await expect(month.locator('h2')).toHaveText(`${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月`);
  await expect(month.locator('.updates-columns span').first()).toHaveText(`${Number(date.slice(5, 7))} 月`);
});

test('the English table has what can be read in English, and leads to the rest', async ({ page }) => {
  await open(page, '/updates/');
  await expect(rows(page)).toHaveCount(allUpdates('en').length);
  expect(await rows(page).evaluateAll(links => links.filter(link => link.getAttribute('href')!.includes('/zh/')).length)).toBe(0);
  await page.getByRole('link', { name: 'Open in Chinese' }).click();
  await expect(page.locator('h1')).toHaveText('全部更新');
});

test('a changed topic is marked for two weeks, by the clock of the reader', { tag: '@safari' }, async ({ page }) => {
  const list = practiceLists.find(item => checklistChanges(item).marks.size)!, [id, { kind, date }] = [...checklistChanges(list).marks][0];
  const topic = page.locator('li').filter({ has: page.locator(`a[href$="/${id}/"]`) }), day = 24 * 60 * 60 * 1000, start = Date.parse(date + 'T00:00:00+08:00');
  for (const [now, marked] of [[start + 14 * day - 60_000, true], [start + 14 * day + 60_000, false]] as const) {
    await page.clock.setFixedTime(now);
    await open(page, listPath(list.slug));
    await expect(topic.getByText(kind, { exact: true })).toBeVisible({ visible: marked });
    // A screen reader hears it as part of the link.
    if (marked) await expect(topic.getByRole('link')).toHaveAccessibleName(new RegExp(kind));
    // The same when the page opens without a reload.
    await open(page, '/zh/practice/');
    await page.locator(`a[href$="${listPath(list.slug)}"]`).first().click();
    await expect(page.locator('h1')).toHaveText(list.name);
    await expect(topic.getByText(kind, { exact: true })).toBeVisible({ visible: marked });
  }
  await expect(page.getByText('最近一次改动：')).toBeVisible();
});

test('a book’s own log and the footer lead to all updates', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, '/zh/books/volume-one/updates/');
  await page.locator('.update-log').getByRole('link', { name: '全部更新' }).click();
  await expect(page).toHaveURL(at('/zh/updates/'));
  for (const size of [phone, computer]) {
    await page.setViewportSize(size);
    await open(page, '/zh/practice/');
    await page.getByRole('contentinfo').getByRole('link', { name: '全部更新' }).click();
    await expect(page).toHaveURL(at('/zh/updates/'));
  }
});
