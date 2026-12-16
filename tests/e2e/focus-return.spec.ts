import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

test.use({ hasTouch: true, viewport: { width: 1024, height: 844 } });

test('touch dialogs return to their opener without overriding a later focus choice', async ({ page }) => {
  await page.goto(withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const heading = page.locator('article h2').first();
  const dialog = page.locator('dialog[open]');
  for (const trigger of [page.locator('.reader-dock .search-trigger'), page.locator('.chapter-end-meta .reader-report-trigger')]) {
    await trigger.tap();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await trigger.tap();
    await expect(dialog).toBeVisible();
    await dialog.evaluate(async element => {
      // close() restores native focus synchronously, then dispatches close in a later task.
      const closed = new Promise<void>(resolve => element.addEventListener('close', () => resolve(), { once: true }));
      (element as HTMLDialogElement).close();
      document.querySelector<HTMLElement>('article h2')!.focus({ preventScroll: true });
      await closed;
    });
    await expect(heading).toBeFocused();
  }
});
