import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, base);

test('edition logs contain only admitted, language-specific section links, also without JS', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  for (const [home, label, count] of [
    ['/zh/', '更新记录', 17], ['/', 'Updates', 12], ['/zh/books/everyday-life/', '更新记录', 0],
    ['/books/everyday-life/', 'Updates', 0], ['/zh/books/production-guide/', '更新记录', 0],
  ] as const) {
    await page.goto(at(home));
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page.locator('.update-log h3 a')).toHaveCount(count);
    if (count === 17) {
      const first = page.locator('.update-log h3 a').first();
      await expect(first).toContainText('第 40 章');
      await first.click();
      await expect(page.locator(':target')).toBeInViewport();
    } else if (!count) await expect(page.locator('.update-empty')).toBeVisible();
  }
  await page.close();
});

test('chapter notice requires a prior visit before the update and can be dismissed', async ({ page }) => {
  const key = 'vctw.chapter-visit.v1:' + base + ':work:zh:p7-restore';
  await page.goto(at('/zh/read/p7-restore/'));
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), key)).not.toBeNull();
  const notice = page.locator('.update-notice');
  await expect(notice).toHaveCount(0);
  await page.evaluate(key => localStorage.setItem(key, '1735689600000'), key);
  await page.reload();
  await expect(notice).toBeVisible();
  await expect(notice.locator('a')).toHaveAttribute('href', at('/zh/books/volume-one/updates/'));
  await notice.getByRole('button').click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await expect(notice).toHaveCount(0);
});
