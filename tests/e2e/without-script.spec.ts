import { allUpdates } from '../../site/content/all-updates.ts';
import { at, byId, expect, expectReadable, fragment, phone, test } from './reader.ts';

test.use({ javaScriptEnabled: false, viewport: phone });

test('without JavaScript a reader still gets from the home page to a section of a chapter', { tag: '@smoke' }, async ({ page }) => {
  for (const [home, contents, title] of [['/zh/', '/zh/read/', '页面出现之前，浏览器在忙什么？'], ['/', '/read/', 'How the Browser Builds a Page']]) {
    await page.goto(at(home!));
    await page.locator('#books [data-edition="work"] :is(h2, h3) a').click();
    await page.locator(`main a[href="${at(contents!)}"]`).first().click();
    await page.locator('.available-chapters a').nth(2).click();
    await expect(page.locator('article h1')).toHaveText(title!);
    await page.locator('.reader-contents summary').click();
    const link = page.locator('.reader-outline a').nth(2);
    const id = fragment((await link.getAttribute('href'))!);
    await link.click();
    await expect(byId(page, id)).toBeInViewport();
    await page.locator('.chapter-pagination a[rel="next"]').click();
    await expect(page.locator('article h1')).toBeVisible();
    await page.locator('.chapter-language-native').click();
    await expect(page.locator('html')).toHaveAttribute('lang', home === '/' ? 'zh-CN' : 'en');
  }
});

test('without JavaScript every part of the home page and the figures are there', async ({ page }) => {
  await page.goto(at('/zh/'));
  for (const part of await page.locator('.landing-panel h2').all()) {
    await part.scrollIntoViewIfNeeded();
    await expectReadable(part);
  }
  await expect(page.locator('.landing-directions a')).toHaveCount(6);
  await page.goto(at('/zh/read/p5-opening-time/'));
  await expect(page.locator('.queue-figure')).toContainText('分别约需 5 秒和 27.5 秒');
  await expect(page.locator('.queue-try')).toBeHidden();
});

test('without JavaScript the whole prompt of a topic can be read', async ({ page }) => {
  await page.goto(at('/zh/practice/git-and-github/git-04-undo/'));
  await expect(page.getByRole('button', { name: '复制 prompt' })).toBeHidden();
  await expect(page.locator('#prompt-text')).toBeVisible();
  await expect(page.locator('#prompt-text')).toContainText('现在开始。先问我“开始前问”里的问题');
  await expect(page.locator('.practice-goal-list li').first()).toBeVisible();
});

test('without JavaScript the table of updates is whole and offers no choice that would do nothing', async ({ page }) => {
  await page.goto(at('/zh/updates/?section=practice'));
  await expect(page.locator('.updates-day a:visible')).toHaveCount(allUpdates('zh').length);
  await expect(page.getByRole('group', { name: '栏目' })).toBeHidden();
});
