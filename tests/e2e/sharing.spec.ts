import type { Locator, Page } from '@playwright/test';
import { at, byId, expect, open, phone, prefix, reading, readOn, ready, store, stored, test } from './reader.ts';

const browser = '/zh/read/browser-foundations/', bookmarks = 'vctw.reader-bookmarks.v1' + prefix;
const save = (page: Page) => page.getByRole('button', { name: '保存当前书签' });
const list = (page: Page) => page.locator('dialog[open] .reader-bookmarks-list a');
const openList = (page: Page, name = '书签') => page.getByRole('button', { name, exact: true }).press('Enter');
// Some browsers refuse the newer copy command, and some refuse both.
const refuseCopy = (page: Page, both: boolean) => page.addInitScript(both => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  if (both) document.execCommand = () => false;
  document.addEventListener('copy', () => {
    const field = document.activeElement;
    if (field instanceof HTMLTextAreaElement) document.documentElement.dataset.copied = field.value;
  });
}, both);
const copied = (page: Page) => page.evaluate(() => document.documentElement.dataset.copied ?? '');

test.describe('bookmarks on a phone', () => {
  test.use({ viewport: phone });

  test('a bookmark returns to the paragraph, and can be undone', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
    await open(page, browser);
    const paragraph = await readOn(page);
    // The tools fold away while reading.
    await page.getByRole('button', { name: /展开阅读工具/ }).click();
    await save(page).click();
    await expect(page.getByRole('status').filter({ hasText: '书签已保存' })).toBeVisible();
    await open(page, '/zh/read/a-page-and-a-system/');
    await openList(page);
    await expect(list(page)).toHaveCount(1);
    await list(page).click();
    await ready(page);
    await expect(byId(page, paragraph)).toBeInViewport();
    await open(page, browser);
    await save(page).click();
    await openList(page);
    await expect(list(page)).toHaveCount(2);
    await page.getByRole('button', { name: '撤销上一次书签操作' }).click();
    await expect(list(page)).toHaveCount(1);
  });

  test('a bookmark that cannot be saved is not shown as saved', async ({ page }) => {
    await page.addInitScript(key => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException('Refused', 'QuotaExceededError');
        return setItem.call(this, name, value);
      };
    }, bookmarks);
    await open(page, browser);
    await save(page).click();
    await expect(page.getByRole('status').filter({ hasText: '无法保存书签' })).toBeVisible();
    await expect(save(page)).toHaveAttribute('aria-pressed', 'false');
  });
});

test('old bookmarks appear under their own book and language, once each', async ({ page }) => {
  const old = JSON.stringify([
    { title: '第二章', label: '早先版本', href: at(browser) + '?v=abcdef012345' }, { title: '第二章', label: '同一位置', href: at(browser) },
    { title: '初版', label: '初版链接', href: at('/zh/read/original-browser-foundations/') },
    { title: 'Chapter 2', label: 'English bookmark', href: at('/read/browser-foundations/') },
  ]);
  await open(page, '/zh/');
  await store(page, { [bookmarks]: old });
  for (const [path, name, labels] of [
    [browser, '书签', ['早先版本', '初版链接']], ['/read/browser-foundations/', 'Bookmarks', ['English bookmark']],
    ['/zh/books/everyday-life/read/essay-01/', '书签', []],
  ] as const) {
    await open(page, path);
    await openList(page, name);
    await expect(page.locator('dialog[open]')).toBeVisible();
    await expect(list(page)).toHaveCount(labels.length);
    for (const [i, label] of labels.entries()) await expect(list(page).nth(i)).toContainText(label);
    expect(await stored(page, bookmarks)).toBe(old);
  }
  await open(page, browser);
  await openList(page);
  await list(page).last().click();
  await expect(page).toHaveURL(at('/zh/read/original-browser-foundations/'));
});

test('the link copied from a paragraph opens that paragraph', { tag: '@safari' }, async ({ page }) => {
  await refuseCopy(page, false);
  await open(page, browser);
  const text = page.locator('article p[data-passage-section]').nth(12);
  const id = (await text.getAttribute('id'))!;
  await text.getByRole('button', { name: '复制这一段的链接' }).press('Enter');
  await expect(page.locator('.passage-copied')).toHaveText('已复制');
  const link = await copied(page);
  await page.goto('about:blank');
  await page.goto(link);
  await ready(page);
  await expect(byId(page, id)).toBeInViewport();
  expect(await reading(page)).toBe(id);
});

test('selected text offers a link to it', async ({ page }) => {
  await refuseCopy(page, false);
  await open(page, browser);
  const text = page.locator('article p[data-passage-section]').nth(5);
  await text.evaluate(element => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    getSelection()!.selectAllChildren(element);
  });
  await page.locator('.passage-menu').getByRole('button', { name: '复制这一段的链接' }).click();
  await expect(page.locator('.passage-copied')).toHaveText('已复制');
  expect(await copied(page)).toContain('#' + await text.getAttribute('id'));
});

test('when copying is refused, the link is ready to copy by hand', { tag: '@safari' }, async ({ page }) => {
  await refuseCopy(page, true);
  await page.setViewportSize(phone);
  await open(page, browser);
  const button = page.locator('article p[data-passage-section] button').first();
  await button.press('Enter');
  const dialog = page.getByRole('dialog', { name: '复制这一段的链接', exact: true }), field = dialog.getByRole('textbox');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(new RegExp(RegExp.escape(at(browser)) + '.*#passage-'));
  expect(await field.evaluate((area: HTMLTextAreaElement) => area.selectionEnd - area.selectionStart === area.value.length)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('a code example copies exactly', async ({ page }) => {
  await refuseCopy(page, false);
  await open(page, browser);
  const example = page.locator('article figure.reading-code__root').first();
  await example.getByRole('button', { name: '复制文本', exact: true }).click();
  await expect(example.getByRole('status')).toHaveText('已复制');
  expect(await copied(page)).toBe(await example.locator('pre code').textContent());
});

test('reporting a problem sends nothing and includes the reader’s text only when asked', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('data:')) sent.push(request.url()); });
  await open(page, browser);
  const section = page.locator('article .section-actions').nth(1);
  await section.locator(':scope > summary').press('Enter');
  await section.locator('.passage-tools > summary').click();
  await section.getByLabel('选择段落').selectOption({ index: 1 });
  await section.getByRole('button', { name: '反馈这一处' }).click();
  const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
  const excerpt = (await dialog.locator('blockquote').textContent())!;
  const draft = async () => new URL((await dialog.getByRole('link').getAttribute('href'))!);
  expect((await draft()).href).toMatch(/^https:\/\/github\.com\/HAIXIN-ZHANG\/now-that-ai-is-here\/issues\/new/);
  expect((await draft()).searchParams.get('body')).toContain('/now-that-ai-is-here' + browser);
  expect((await draft()).searchParams.get('body')).not.toContain(excerpt);
  await dialog.getByRole('checkbox').check();
  expect((await draft()).searchParams.get('body')).toContain(excerpt);
  await dialog.getByRole('button', { name: '取消', exact: true }).click();
  // Volume II takes no public reports yet.
  await open(page, '/zh/books/everyday-life/read/essay-01/');
  await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
  await expect(page.locator('dialog[open]')).toContainText('反馈预览。以下内容不会发送。');
  await expect(page.locator('dialog[open] a[href*="github.com"]')).toHaveCount(0);
  expect(sent).toEqual([]);
});

/** Opens the report about a selected text, or about the chapter as a whole, and says where the focus goes back to. */
const reports: [what: string, start: (page: Page) => Promise<Locator>][] = [
  ['a selected text', async page => {
    const text = page.locator('article p[data-passage-section]').nth(5);
    await text.evaluate(element => {
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
      getSelection()!.selectAllChildren(element);
    });
    await page.locator('.passage-menu').getByRole('button', { name: '反馈选中文字' }).click();
    return text;
  }],
  ['the chapter', async page => {
    const trigger = page.locator('.chapter-end-meta .reader-report-trigger');
    await trigger.press('Enter');
    return trigger;
  }],
];
for (const [what, start] of reports) {
  // The window comes from below on a narrow screen and stands in the middle of a wide one.
  test(`a report about ${what} stays as it is when the screen gets wider or narrower`, { tag: '@safari' }, async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
    const cancel = dialog.getByRole('button', { name: '取消', exact: true }), include = dialog.getByRole('checkbox');
    const details = dialog.locator('details'), post = dialog.getByRole('link', { name: /GitHub/ });
    for (const [width, other] of [[599, 600], [600, 599]]) {
      await page.setViewportSize({ width, height: 844 });
      await open(page, browser);
      const before = await start(page);
      // A key pressed too early must not decide what becomes public.
      await expect(cancel).toBeFocused();
      await expect(include).toHaveCount(what === 'a selected text' ? 1 : 0);
      if (await include.count()) {
        await expect(include).not.toBeChecked();
        await include.check();
      }
      await details.locator('summary').click();
      await post.focus();
      const draft = (await post.getAttribute('href'))!;
      for (const next of [other, width]) {
        await page.setViewportSize({ width: next, height: 844 });
        // The page has had the time to answer to the new width.
        await page.evaluate(() => new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
        await expect(details).toHaveAttribute('open');
        await expect(post).toBeFocused();
        await expect(post).toHaveAttribute('href', draft);
        if (await include.count()) await expect(include).toBeChecked();
      }
      if (width === 599) await page.keyboard.press('Escape');
      else await cancel.click();
      await expect(dialog).toHaveCount(0);
      await expect(before).toBeFocused();
    }
  });
}
