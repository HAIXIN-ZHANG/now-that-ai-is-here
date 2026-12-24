import { expect, test, type Page } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const at = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH);
const chapter = '/zh/read/browser-foundations/';

// Refuse the Clipboard API only, and record what the older command really had selected.
async function openWithoutClipboardApi(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    document.addEventListener('copy', () => {
      const field = document.activeElement;
      document.documentElement.dataset.testCopied = field instanceof HTMLTextAreaElement
        ? field.value.slice(field.selectionStart, field.selectionEnd) : '';
    });
  });
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
}
const copied = (page: Page) => page.evaluate(() => document.documentElement.dataset.testCopied);

test('without the Clipboard API a chapter still copies code and keeps focus on the button', async ({ page }) => {
  await openWithoutClipboardApi(page);
  const well = page.locator('article figure.reading-code__root').first();
  const button = well.getByRole('button', { name: '复制文本', exact: true });
  await button.press('Enter');
  await expect(well.getByRole('status')).toHaveText('已复制');
  expect(await copied(page)).toBe(await well.locator('pre code').textContent());
  await expect(button).toBeFocused();
  await expect(well.getByRole('textbox')).toHaveCount(0);
  await expect(page.locator('body > textarea')).toHaveCount(0);
});

test('the older copy works inside an open dialog and leaves the dialog as it was', async ({ page }) => {
  await openWithoutClipboardApi(page);
  await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
  const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
  const button = dialog.getByRole('button', { name: /复制本章和小节信息/ });
  await button.press('Enter');
  await expect(dialog.getByRole('status')).toHaveText('已复制出处');
  expect(await copied(page)).toContain(chapter);
  await expect(button).toBeFocused();
  await expect(dialog.locator('textarea')).toHaveCount(0);
});

test('the older copy keeps the selected passage and its menu', async ({ page }) => {
  await openWithoutClipboardApi(page);
  const passage = page.locator('article p[data-passage-section]').nth(5);
  await passage.evaluate(element => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    const range = new Range();
    range.selectNodeContents(element);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  });
  const text = await page.evaluate(() => getSelection()!.toString());
  const menu = page.locator('.passage-menu');
  await menu.getByRole('button', { name: '复制这一段的链接' }).click();
  await expect(page.locator('.passage-copied')).toHaveText('已复制');
  expect(await copied(page)).toContain('#' + await passage.getAttribute('id'));
  expect(await page.evaluate(() => getSelection()!.toString())).toBe(text);
  await expect(menu).toBeVisible();
});

test('every back link names its destination and goes up one level', async ({ page }) => {
  const links: [path: string, name: string, destination: string][] = [
    ['/zh/read/', 'AI 写完了，能跑，然后呢？', '/zh/'],
    ['/books/everyday-life/read/', 'Where Does the Saved Time Go?', '/books/everyday-life/'],
    ['/zh/books/production-guide/known-issues/', '活交给 AI，我去钓会儿鱼', '/zh/books/production-guide/'],
    ['/read/parts/1/', 'Back to contents', '/read/'],
    ['/zh/read/map/', '返回目录', '/zh/read/'],
    ['/zh/practice/git-and-github/', '动手做', '/zh/practice/'],
  ];
  for (const [path, name, destination] of links) {
    await page.goto(at(path));
    const back = page.locator('.page-back');
    await expect(back, path).toHaveCount(1);
    await expect(back, path).toHaveAccessibleName(name);
    await expect(back.locator('span[aria-hidden="true"]'), path).toHaveText('‹');
    await back.click();
    await expect(page, path).toHaveURL(url => url.pathname === at(destination));
  }
});
