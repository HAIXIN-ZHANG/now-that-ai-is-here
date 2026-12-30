import type { Page } from '@playwright/test';
import { computer, expect, open, phone, test } from './reader.ts';

const chapter = '/zh/read/p2-form-wait/', topic = '/zh/practice/design-systems/design-systems-use-ready-made-unstyled-components/';

/** Everything that can be pressed in the top layer, with the area that answers: a control's own box and the part that reaches past it. */
const pressable = (page: Page) => page.evaluate(() => {
  const root = [...document.querySelectorAll('dialog[open], :popover-open')].at(-1) ?? document;
  return [...root.querySelectorAll<HTMLElement>('a[href], button, summary, label:has(input:not([type=range])), [role=option]')]
    // Links and headings inside a text are lines of that text, and an address in it cannot be a button.
    .filter(control => control.checkVisibility({ visibilityProperty: true }) && !control.closest('p, h2:has(.heading-link), .skip-link, .text-link'))
    .map(control => {
      const box = control.getBoundingClientRect(), after = getComputedStyle(control, '::after');
      const past = (value: string) => after.content !== 'none' && after.position === 'absolute' ? Math.min(0, parseFloat(value) || 0) : 0;
      // A list that scrolls hides the rows outside its frame, so only what it shows can lie over something else.
      const frames = [];
      for (let up = control.parentElement; up; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up !== document.body && up !== document.documentElement) frames.push(up.getBoundingClientRect());
      return {
        shownTop: Math.max(...frames.map(({ top }) => top), box.top + past(after.top)), shownBottom: Math.min(...frames.map(({ bottom }) => bottom), box.bottom - past(after.bottom)),
        name: control.textContent.trim().slice(0, 30), left: box.left, right: box.right, top: box.top + past(after.top), bottom: box.bottom - past(after.bottom),
        // A title whose link covers the picture of its book is as tall as that picture.
        covers: after.content !== 'none' && after.aspectRatio !== 'auto', header: !!control.closest('header, .reader-dock'),
      };
    }).filter(({ left, right }) => right - left > 1);
});

test('on a phone everything that can be pressed is 44px tall, and no two of them share a place', { tag: '@safari' }, async ({ browser }) => {
  const context = await browser.newContext({ viewport: phone, hasTouch: true, isMobile: true, baseURL: test.info().project.use.baseURL });
  const page = await context.newPage();
  const check = async (where: string) => {
    const controls = await pressable(page);
    expect(controls.length, where).toBeGreaterThan(1);
    expect(controls.filter(({ covers, top, bottom }) => !covers && bottom - top < 43.5).map(({ name }) => name), where + ': too low').toEqual([]);
    // What stands still over the page is above its text on purpose.
    const placed = controls.filter(({ header, covers }) => !header && !covers);
    const shared = placed.flatMap((one, i) => placed.slice(i + 1)
      .filter(other => Math.min(one.shownBottom, other.shownBottom) - Math.max(one.shownTop, other.shownTop) > 1.5 && Math.min(one.right, other.right) - Math.max(one.left, other.left) > 1.5)
      .map(other => one.name + ' / ' + other.name));
    expect(shared, where + ': one over another').toEqual([]);
  };
  for (const path of ['/zh/', '/zh/read/', '/zh/books/ai-wrote-it/', '/zh/practice/', '/zh/practice/design-systems/', '/zh/updates/']) {
    await open(page, path);
    await check(path);
  }
  await page.locator('.search-trigger').tap();
  await expect(page.locator('.search-dialog')).toBeVisible();
  await check('search');

  await open(page, topic);
  await page.locator('.topic-contents summary').tap();
  // The list scrolls to this topic by itself, a moment after it opens.
  await expect.poll(() => page.locator('.topic-contents-list').evaluate(list => list.scrollTop)).toBeGreaterThan(0);
  await check('contents of a topic');

  await open(page, chapter);
  for (const name of ['目录', '阅读设置']) {
    await page.locator('.reader-dock').getByRole('button', { name }).tap();
    const sheet = page.locator('dialog[open]');
    await expect(sheet).toBeVisible();
    await expect(sheet).toHaveCSS('transform', 'none');
    await check(name);
    await sheet.getByRole('button', { name: '完成' }).tap();
    await expect(sheet).toHaveCount(0);
  }
  await context.close();
});

test('on a computer a row under the pointer never touches the chosen row beside it', { tag: '@safari' }, async ({ page }) => {
  await page.setViewportSize(computer);
  const lists: [string, string, (() => Promise<void>)?][] = [
    ['/zh/read/', '.contents-parts li a'],
    [topic, '.topic-contents nav:visible li a'],
    [chapter, '.reader-wide-contents-scroll nav section a', () => page.locator('[data-wide-contents-trigger]').click()],
    ['/zh/', '.search-dialog [role=option]', () => page.locator('.search-trigger').click()],
  ];
  for (const [path, rows, show] of lists) {
    await open(page, path);
    await show?.();
    await expect(page.locator(rows).nth(1), path).toBeVisible();
    const gaps = await page.locator(rows).evaluateAll(all => all.slice(1).map((row, i) => row.getBoundingClientRect().top - all[i].getBoundingClientRect().bottom));
    expect(Math.min(...gaps), path + ' ' + rows).toBeGreaterThanOrEqual(3.5);
  }
});
