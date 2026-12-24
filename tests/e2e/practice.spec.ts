import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { practiceTopic } from '../../site/content/practice.ts';

const url = (path: string) => withBasePath('/zh/' + path, process.env.NEXT_PUBLIC_BASE_PATH ?? '');
const topic = 'practice/git-and-github/git-04-undo/';
test.use({ viewport: { width: 390, height: 844 } });

test('a reader finds a checklist, copies a prompt and returns from the home page', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Reading the clipboard back needs Chromium.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(url(''));
  await page.getByRole('link', { name: '挑一份清单' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '动手做' })).toBeVisible();
  await expect(page.locator('.v4-home-practice')).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Git 和 GitHub', exact: true }).click();
  await page.getByRole('link', { name: /撤回还没提交的改动/ }).click();
  await expect(page).toHaveURL(new RegExp(topic + '$'));

  await page.getByRole('button', { name: '复制 prompt' }).click();
  await expect(page.getByRole('button', { name: '已复制，去贴给 AI' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(practiceTopic('git-04-undo')!.prompt);

  await page.goto(url(''));
  const panel = page.locator('.practice-panel');
  await expect(panel).toContainText('上次做到 · Git 和 GitHub · 第 6 个');
  await panel.getByRole('link', { name: /接着来/ }).click();
  await expect(page).toHaveURL(new RegExp(topic + '$'));
});

test('marks stay on the device and move the suggested start', async ({ page }) => {
  await page.goto(url('practice/git-and-github/'));
  await page.getByRole('checkbox', { name: '第一次提交，我会了' }).check();
  await expect(page.getByText('会了 1 个。')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('checkbox', { name: '第一次提交，我会了' })).toBeChecked();
  await page.goto(url(topic));
  await page.getByText('这个我会了').click();
  await page.locator('.practice-contents summary').click();
  await expect(page.locator('.practice-contents .practice-known')).toHaveCount(2);

  await page.goto(url('practice/full-stack/'));
  const start = page.locator('section', { has: page.getByRole('heading', { name: '从这里开始' }) });
  await expect(start).toContainText('电脑环境和命令行');
  await page.goto(url('practice/command-line/'));
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  await page.goto(url('practice/full-stack/'));
  await expect(start).not.toContainText('电脑环境和命令行');
});

test('a blocked clipboard leaves the text ready to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = () => false;
  });
  await page.goto(url(topic));
  await page.getByRole('button', { name: '复制 prompt' }).click();
  const manual = page.getByRole('textbox', { name: '手动复制这段文字' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue(practiceTopic('git-04-undo')!.prompt);
  expect(await page.evaluate(() => localStorage.getItem('vctw.practice.v1'))).toBeNull();
});

test('paid practice states the cost before the copy button', async ({ page }) => {
  for (const [path, text] of [['practice/aws/aws-01-account/', '练完一定要清理'], ['practice/calling-models/ai-api-01-first-call/', '月费分开收钱']]) {
    await page.goto(url(path));
    const cost = page.locator('.practice-cost');
    await expect(cost).toContainText(text);
    expect((await cost.boundingBox())!.y).toBeLessThan((await page.getByRole('button', { name: '复制 prompt' }).boundingBox())!.y);
  }
});

test('pages fit narrow phones and keep contents beside a wide topic', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['', 'practice/', 'practice/full-stack/', 'practice/aws/', topic]) {
    await page.goto(url(path));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    await expect(page.locator('.v4-home-practice')).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('.practice-contents')).not.toHaveAttribute('open');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.practice-contents')).toHaveAttribute('open');
  const contents = (await page.locator('.practice-contents').boundingBox())!;
  expect(contents.x + contents.width).toBeLessThan((await page.locator('.practice-page > article').boundingBox())!.x);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the full prompt is still readable', async ({ page }) => {
    await page.goto(url(topic));
    await expect(page.getByRole('button', { name: '复制 prompt' })).toBeHidden();
    await page.getByText('看 prompt 全文（里面有答案）').click();
    await expect(page.locator('#prompt-text')).toContainText('现在开始。先问我“开始前问”里的问题');
  });
});
