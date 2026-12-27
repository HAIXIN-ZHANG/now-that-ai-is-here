import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const chapter = '/zh/read/browser-foundations/';
const checks = [
  ['home', '/zh/books/ai-wrote-it/', '#reading-routes'],
  ['Chinese landing page', '/zh/', '#updates'],
  ['Chinese landing page in dark', '/zh/', '#updates'],
  ['English shelf', '/', 'main'],
  ['Volume II', '/zh/books/everyday-life/', '.entry-primary'],
  ['practice index', '/zh/practice/', '.practice-start'],
  ['practice project', '/zh/practice/course-signup/', '.practice-version'],
  ['practice how to use', '/zh/practice/how-to-use/', '.practice-chat'],
  ['practice list', '/zh/practice/git-and-github/', 'main h1'],
  ['practice topic', '/zh/practice/calling-models/ai-api-01-first-call/', '.practice-cost'],
  ['Chapter 2', chapter, 'article h1'],
  ['Chapter 24 queue', '/zh/read/p5-opening-time/', '.queue-figure'],
  ['search', chapter, 'dialog[open] .search-field input'],
  ['reading settings', chapter, 'dialog[open] .reader-text-settings'],
  ['portrait tablet toolbar', chapter, '.reader-dock'],
] as const;

for (const [name, path, landmark] of checks) {
  test.describe(name, () => {
    const tablet = name === 'portrait tablet toolbar';
    test.use({
      viewport: tablet ? { width: 820, height: 1180 } : { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
      colorScheme: name.endsWith('in dark') ? 'dark' : 'light',
    });

    test('has no serious or critical axe findings', async ({ page }, info) => {
      const response = await page.goto(withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH ?? ''));
      expect(response?.status()).toBe(200);
      if (path.includes('/read/')) {
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      }
      if (name === 'search') await page.locator('.search-trigger:visible').first().click();
      if (name === 'reading settings') {
        await page.getByRole('button', { name: '阅读设置', exact: true }).filter({ visible: true }).first().click();
      }
      if (tablet) await expect(page.locator('.reader-dock-action:visible')).toHaveCount(4);
      const surface = page.locator(landmark);
      await expect(surface).toBeVisible();
      if (name === 'Chapter 24 queue') await surface.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const findings = violations.map(({ id, impact, help, nodes }) => ({
        id, impact, help, targets: nodes.map(node => node.target),
      }));
      if (findings.length) {
        await info.attach('axe findings', { body: JSON.stringify(violations), contentType: 'application/json' });
        console.log(name, JSON.stringify(findings));
      }
      expect(findings.filter(v => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
    });
  });
}
