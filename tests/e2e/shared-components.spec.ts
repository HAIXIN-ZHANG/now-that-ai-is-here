import { expect, test, type Locator, type Page } from '@playwright/test';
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
    ['/zh/read/', 'AI 写完了，能跑，然后呢？', '/zh/books/ai-wrote-it/'],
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

// A press on the dimmed page, clear of every dialog at both widths.
const outside = (page: Page) => page.mouse.click(6, 6);

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`at ${width}px a click outside closes the report, and one on its own edge does not`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(at(chapter));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const trigger = page.locator('.chapter-end-meta .reader-report-trigger');
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
    await expect(dialog.getByRole('button', { name: '取消' })).toBeFocused();
    const box = (await dialog.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 3);
    await expect(dialog).toBeVisible();
    await outside(page);
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test(`at ${width}px selecting text in the report and letting go outside keeps it open`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(at(chapter));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const trigger = page.locator('.chapter-end-meta .reader-report-trigger');
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
    const text = (await dialog.locator('p').first().boundingBox())!;
    const inside = [text.x + 60, text.y + 10] as const;

    await page.mouse.move(...inside);
    await page.mouse.down();
    await page.mouse.move(6, 6, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    await expect(dialog).toBeVisible();
    expect(await page.evaluate(() => getSelection()!.toString())).not.toBe('');

    await page.mouse.move(6, 6);
    await page.mouse.down();
    await page.mouse.move(...inside, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    await expect(dialog).toBeVisible();

    await outside(page);
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}

test('after a link is dragged out of the contents sheet, one click outside still closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.locator('.reader-dock button:has(+ dialog[data-sheet="contents"])').press('Enter');
  const sheet = page.locator('dialog[data-sheet="contents"]');
  await expect(sheet.getByRole('button', { name: '完成' })).toBeFocused();
  // The sheet slides in. Wait until its links stop moving.
  await sheet.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
  const link = (await sheet.locator('a[href]').first().boundingBox())!;
  await sheet.evaluate(element => element.addEventListener('dragstart', () => { element.dataset.testDragged = 'true'; }));
  // WebKit reports no press at all for the second drag.
  for (let i = 0; i < 2; i++) {
    await page.mouse.move(link.x + 40, link.y + link.height / 2);
    await page.mouse.down();
    await page.mouse.move(6, 6, { steps: 5 });
    await page.mouse.up();
  }
  await expect(sheet).toHaveAttribute('data-test-dragged', 'true');
  await expect(sheet).toBeVisible();
  await outside(page);
  await expect(sheet).toBeHidden();
});

test('desktop search closes from outside and returns focus', async ({ page }) => {
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const trigger = page.locator('.reader-dock .search-trigger');
  await trigger.press('Enter');
  const dialog = page.locator('.reader-dock dialog[data-reader-search]');
  await expect(dialog).toBeVisible();
  await outside(page);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the enlarged figure closes with Escape but ignores a click outside', async ({ page }) => {
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const figure = page.locator('[data-chapter-figure]').first();
  const trigger = figure.locator('.chapter-figure-trigger');
  await trigger.press('Enter');
  const dialog = figure.locator('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toHaveAttribute('data-figure-motion');
  await outside(page);
  await page.waitForTimeout(600);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a refused copy offers the link already selected and keeps it through an outside click', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    document.execCommand = () => false;
  });
  await page.goto(at(chapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.locator('article p[data-passage-section] button').first().press('Enter');
  const dialog = page.getByRole('dialog', { name: '复制这一段的链接', exact: true });
  const field = dialog.getByRole('textbox', { name: '手动复制' });
  await expect(field).toBeFocused();
  expect(await field.evaluate((element: HTMLTextAreaElement) => element.value.slice(element.selectionStart, element.selectionEnd))).toContain(chapter);
  await outside(page);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('the link to copy by hand keeps clear of the dialog edge at every width', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    document.execCommand = () => false;
  });
  for (const [path, width] of [[chapter, 390], [chapter, 320], [chapter, 800], ['/read/browser-foundations/', 320]] as const) {
    await page.setViewportSize({ width, height: 760 });
    await page.goto(at(path));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.locator('article p[data-passage-section] button').first().press('Enter');
    const dialog = page.locator('dialog.passage-manual');
    await expect(dialog.getByRole('textbox')).toBeFocused();
    // The label is the first thing in the rounded corner, so measure its letters rather than its box.
    const gaps = await dialog.evaluate(element => {
      const edge = element.getBoundingClientRect();
      const letters = document.createRange();
      letters.selectNodeContents(element.querySelector('label')!.firstChild!);
      const label = letters.getBoundingClientRect();
      const field = element.querySelector('textarea')!.getBoundingClientRect();
      const close = element.querySelector('button')!.getBoundingClientRect();
      return { label: label.left - edge.left, top: label.top - edge.top, left: field.left - edge.left, right: edge.right - field.right,
        bottom: edge.bottom - close.bottom, sideways: element.scrollWidth - element.clientWidth };
    });
    expect(gaps, `${path} at ${width}`).toMatchObject({ label: 18, left: 18, right: 18, sideways: 0 });
    expect(gaps.top).toBeGreaterThanOrEqual(14);
    expect(gaps.bottom).toBeGreaterThanOrEqual(15);
  }
});

test('plain buttons never show the browser’s grey box and keep their size and focus ring', async ({ page }) => {
  const greyBoxes = () => page.locator('button').evaluateAll(buttons => buttons
    .filter(button => getComputedStyle(button).borderTopStyle === 'outset').map(button => button.textContent));
  const usable = async (button: Locator) => {
    await expect(button).toBeVisible();
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await button.focus();
    await expect(button).toHaveCSS('outline-style', 'solid');
  };

  await page.goto(at('/zh/books/ai-wrote-it/'));
  await page.locator('.v4-home-bar .appearance-trigger').press('Enter');
  await usable(page.locator('.v4-home-bar').getByRole('button', { name: '恢复默认字号', exact: true }));
  expect(await greyBoxes()).toEqual([]);

  await page.goto(at('/zh/read/browser-foundations/'));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const section = page.locator('.section-actions').nth(1);
  await section.locator(':scope > summary').press('Enter');
  await section.locator('.passage-tools > summary').press('Enter');
  await expect(section.getByRole('button', { name: '复制定位链接', exact: true })).toBeVisible();
  const report = section.getByRole('button', { name: '查看纠错信息', exact: true });
  await usable(report);
  await report.press('Enter');
  await usable(page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }));
  expect(await greyBoxes()).toEqual([]);
});
