import { test, expect } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, prefix);
const chapter = at('/zh/read/browser-foundations/');
const key = 'vctw.reader-bookmarks.v1' + prefix;

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('phone Contents retains progress on scroll back and fits 100% after revealing tools', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const zh of [true, false]) {
    await page.goto(zh ? chapter : at('/read/browser-foundations/'));
    const dock = page.locator('.reader-dock');
    const contents = dock.locator('.reader-contents button[aria-haspopup="dialog"]');
    const label = zh ? '目录' : 'Contents';
    const name = (value: string) => zh ? `目录，已读 ${value}` : `Contents, ${value} read`;
    const percent = dock.locator('.reader-dock-percent');
    await expect(contents).toHaveAccessibleName(label);
    await expect(contents.locator('.reading-disclosure-icon')).toBeVisible();
    await expect(percent).toHaveCount(0);

    await page.mouse.wheel(0, 1800);
    await expect(dock.locator('.reader-progress-pill')).toBeVisible();
    await expect(percent).toBeVisible();
    await page.mouse.wheel(0, -420);
    await expect(contents).toBeVisible();
    await expect(percent).toHaveText(/^[1-9]\d?%$/);
    await expect(contents).toHaveAccessibleName(name(await percent.innerText()));
    await expect(percent).toHaveCSS('transition-duration', '0s');
    await contents.click();
    const dialog = page.getByRole('dialog', { name: label, exact: true });
    await expect(dialog).toBeVisible();
    // Native focus can return before the close handler restores it a second time.
    const pending = await dialog.evaluateHandle(element => ({
      closed: new Promise<void>(resolve => element.addEventListener('close', () => resolve(), { once: true })),
    }));
    await page.keyboard.press('Escape');
    await pending.evaluate(state => state.closed);
    await pending.dispose();
    await expect(contents).toBeFocused();

    await contents.blur();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await dock.locator('.reader-end-tools').click();
    await expect(contents).toHaveAccessibleName(name('100%'));
    await expect(percent).toHaveText('100%');
    const slot = await contents.boundingBox();
    const number = await percent.boundingBox();
    const caption = await contents.locator('span').last().boundingBox();
    expect(number!.x).toBeGreaterThanOrEqual(slot!.x);
    expect(number!.x + number!.width).toBeLessThanOrEqual(slot!.x + slot!.width);
    expect(number!.y + number!.height).toBeLessThanOrEqual(caption!.y);
  }
});

test('mobile reader reopens the progress dock and saves, lists and undoes its own bookmark', { tag: '@smoke' }, async ({ page }) => {
  await page.goto(chapter);
  const toolbar = page.getByRole('navigation', { name: '阅读工具' });
  const bookmark = page.getByRole('button', { name: '保存当前书签' });
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeVisible();
  await page.mouse.wheel(0, 850);
  await expect(page.getByRole('button', { name: /展开阅读工具/ })).toBeVisible();
  await page.getByRole('button', { name: /展开阅读工具/ }).press('Enter');
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeVisible();
  await bookmark.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: '书签已保存' })).toBeVisible();
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]').length, key)).toBe(1);
  await toolbar.getByRole('button', { name: '书签', exact: true }).press('Enter');
  const list = page.getByRole('dialog', { name: '书签', exact: true });
  await expect(list.getByRole('link').filter({ hasText: /页面出现之前/ })).toHaveCount(1);
  await list.getByRole('button', { name: '撤销上一次书签操作' }).press('Enter');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]').length, key)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(toolbar.getByRole('button', { name: '书签', exact: true })).toBeFocused();
});

test('a refused bookmark write shows honest status and leaves the Save action unpressed', async ({ page }) => {
  await page.addInitScript(key => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException('Denied in test', 'QuotaExceededError');
      return setItem.call(this, name, value);
    };
  }, key);
  await page.goto(chapter);
  const save = page.getByRole('button', { name: '保存当前书签' });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('status').filter({ hasText: '无法保存书签' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});

test('from a code example the bookmark reopens the actual section', async ({ page }) => {
  await page.goto(chapter);
  const code = page.locator('article pre').first();
  const heading = await code.evaluate(element => {
    const headings = [...document.querySelectorAll<HTMLElement>('article :is(h1,h2,h3,h4)[id]')];
    const active = headings.findLast(node => (node.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0)!;
    window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - 64);
    return active.id;
  });
  await expect(page.locator('.reader-header')).toBeInViewport();
  const save = page.getByRole('button', { name: '保存当前书签' });
  await save.press('Enter');
  const href = await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '[]')[0]?.href, key);
  expect(href).toBeTruthy();
  expect(decodeURIComponent(new URL(href, page.url()).hash.slice(1))).toBe(heading);
  await page.goto(href);
  const target = page.locator(`[id="${heading}"]`);
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
});

test('section link tools open on touch hold and keep the original heading position', async ({ page }) => {
  await page.goto(chapter);
  const heading = page.locator('article h2').first();
  await heading.scrollIntoViewIfNeeded();
  const section = heading.locator('..').locator('.section-actions');
  await expect(section).not.toHaveAttribute('open', '');
  const before = await page.evaluate(() => window.scrollY);
  await heading.dispatchEvent('pointerdown', { pointerId: 13, pointerType: 'touch', clientX: 40, clientY: 320 });
  await expect(section).toHaveAttribute('open', '');
  await heading.dispatchEvent('pointerup', { pointerId: 13, pointerType: 'touch', clientX: 40, clientY: 320 });
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(new URL(page.url()).hash).toBe('');
  await page.keyboard.press('Escape');
  await expect(section.locator(':scope > summary')).toBeFocused();
});

test('one legacy storage key keeps both languages while each bookmarks sheet shows only its own', async ({ page }) => {
  const en = { title: 'Keep English', label: 'Older English', href: at('/read/browser-foundations/') };
  const zh = { title: '保留中文', label: '初版链接', href: at('/zh/read/original-browser-foundations/') };
  await page.goto(chapter);
  await page.evaluate(({ key, marks }) => localStorage.setItem(key, JSON.stringify(marks)), { key, marks: [en, zh] });
  await page.reload();
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.getByRole('button', { name: '保存当前书签' }).press('Enter');
  await page.getByRole('button', { name: '书签', exact: true }).press('Enter');
  const list = page.locator('dialog[open] .reader-bookmarks-list');
  await expect(list.getByRole('link')).toHaveCount(2);
  await expect(list).not.toContainText(en.label);
  await page.getByRole('button', { name: '撤销上一次书签操作' }).press('Enter');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key)).toEqual([en, zh]);
  await list.getByRole('link').press('Enter');
  await expect(page).toHaveURL(zh.href);
  await expect(page.locator('article.chapter-prose')).toBeVisible();
  await page.goto(en.href);
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.getByRole('button', { name: 'Bookmarks', exact: true }).press('Enter');
  await expect(list.getByRole('link')).toHaveCount(1);
  await expect(list).toContainText(en.label);
  await expect(list).not.toContainText(zh.label);
});

test('revealing the tools never steals focus back from a subsequent bookmark action', async ({ page }) => {
  for (const end of [false, true]) {
    await page.goto(chapter);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.wheel(0, end ? 100_000 : 850);
    const reveal = page.locator(end ? '.reader-end-dock:not([inert]) .reader-end-tools' : '.reader-progress-pill');
    await expect(reveal).toBeVisible();
    const save = page.locator('.reader-save-bookmark');
    // Reproduce a second action immediately after the controls are interactive.
    await page.locator('.reader-dock-controls').evaluate(bar => {
      const observer = new MutationObserver(() => {
        if (bar.hasAttribute('inert')) return;
        observer.disconnect();
        document.querySelector<HTMLElement>('.reader-save-bookmark')!.focus();
      });
      observer.observe(bar, { attributes: true, attributeFilter: ['inert'] });
    });
    await reveal.press('Enter');
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await expect(save).toBeFocused();
  }
});

test.describe('phone panel focus', () => {
  test.use({ hasTouch: true });

  for (const panel of ['contents', 'search', 'text', 'bookmarks']) {
    test(`${panel} guards keyboard focus but allows touch scrolling to the next chapter button`, async ({ page }) => {
      await page.goto(chapter);
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      const dock = page.locator('.reader-dock');
      const opener = dock.locator(panel === 'search' ? '.search-trigger' : `[aria-controls]:has(+ dialog[data-sheet="${panel}"])`);
      const dialog = dock.locator('dialog[open]');
      const end = dock.locator('.reader-end-dock:not([inert]) .reader-end-go');
      const toEnd = () => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

      await opener.press('Enter');
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await toEnd();
      await expect(dock.locator('.reader-dock-percent')).toHaveText('100%');
      await expect(opener.and(page.locator(':focus-visible'))).toBeFocused();
      await expect(end).toHaveCount(0);

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(dock.locator('.reader-dock-percent')).toHaveCount(0);
      await opener.tap();
      await dialog.locator(panel === 'search' ? '.search-close' : '.reader-sheet-actions button:last-child').tap();
      await expect(dialog).toHaveCount(0);
      await toEnd();
      await expect(end).toBeVisible();
      await expect(dock.locator('.reader-dock-action:focus-visible')).toHaveCount(0);
    });
  }
});

test('a tap leaves no hover fill on the reading controls, while a mouse and the keyboard still get one', async ({ browser, baseURL }) => {
  const clear = 'rgba(0, 0, 0, 0)';
  const phone = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await phone.goto(chapter);
  await expect(phone.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const settings = phone.locator('.reader-dock [aria-controls]:has(+ dialog[data-sheet="text"])');
  const save = phone.locator('.reader-save-bookmark');
  await settings.tap();
  await expect(phone.locator('dialog[open]')).toHaveCount(1);
  // Close without another tap, which would move the leftover hover, and drop the focus fill.
  await phone.keyboard.press('Escape');
  await expect(phone.locator('dialog[open]')).toHaveCount(0);
  // Focus returns shortly after the dialog closes. Dropping it earlier would leave the keyboard fill.
  await expect(settings).toBeFocused();
  await settings.blur();
  await expect(settings).toHaveCSS('background-color', clear);
  await save.tap();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(save).toHaveCSS('background-color', clear);
  await phone.close();

  const desktop = await browser.newPage({ baseURL, viewport: { width: 1280, height: 900 } });
  await desktop.goto(chapter);
  await expect(desktop.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const trigger = desktop.locator('.reader-dock .appearance-trigger');
  await expect(trigger).toHaveCSS('background-color', clear);
  for (const control of [trigger, desktop.locator('.reader-save-bookmark')]) {
    await control.hover();
    await expect(control).not.toHaveCSS('background-color', clear);
  }
  await desktop.mouse.move(640, 600);
  await expect(trigger).toHaveCSS('background-color', clear);
  await desktop.keyboard.press('Tab');
  await trigger.focus();
  await expect(trigger).not.toHaveCSS('background-color', clear);
  await desktop.close();
});
