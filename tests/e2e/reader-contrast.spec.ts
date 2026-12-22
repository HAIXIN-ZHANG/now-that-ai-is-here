import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { contrast, luminance } from '../contrast.ts';

const chapter = withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH ?? '');

for (const os of ['dark', 'light'] as const) {
  for (const mode of ['light', 'dark', 'system'] as const) {
    test('paper contrast with ' + os + ' OS and ' + mode + ' website', { tag: mode === os || (mode === 'system' && os === 'light') ? '@local' : [] }, async ({ page }) => {
      await page.emulateMedia({ colorScheme: os, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(value => {
        localStorage.setItem('btf.theme', value);
        localStorage.setItem('vctw.reader-tone.v1', 'paper');
      }, mode);
      await page.goto(chapter);
      const theme = mode === 'system' ? os : mode;
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const paper = page.locator('.chapter-layout[data-enhanced=true][data-reader-tone=paper]');
      const paragraph = paper.locator('.chapter-prose p[data-passage-section]').first();
      await expect(paragraph).toBeVisible();
      const [text, background] = await paragraph.evaluate(p => [
        getComputedStyle(p).color, getComputedStyle(p.closest('.chapter-layout')!).backgroundColor,
      ]);
      const pair = text + ' on ' + background;
      expect(contrast(text, background), pair).toBeGreaterThanOrEqual(4.5);
      expect(luminance(text) > luminance(background), pair).toBe(theme === 'dark');
    });
  }
}
