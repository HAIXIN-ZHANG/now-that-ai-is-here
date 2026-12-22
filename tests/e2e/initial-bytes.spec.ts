import { expect, test } from '@playwright/test';
import { parseBasePath } from '../../site/config/deployment.ts';
import baseline from './initial-bytes.json' with { type: 'json' };

// Cold local HTML and resources fetched before scrolling, including any prefetch.
// Count uncompressed response bodies, excluding headers. CDN transfer sizes differ.
const prefix = parseBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
const deployment = prefix ? 'pages' : 'root';

test('report initial bytes against the reviewed static export', { tag: '@local' }, async ({ browser, baseURL }) => {
  for (const [path, previous] of Object.entries(baseline[deployment])) {
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
    try {
      const response = await page.goto(prefix + path);
      expect(response?.status(), path).toBe(200);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.waitForLoadState('networkidle');
      const current = await page.evaluate(() => {
        const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const html = navigation.decodedBodySize;
        return { html, total: resources.reduce((bytes, entry) => bytes + entry.decodedBodySize, html) };
      });
      expect(current.html, path).toBeGreaterThan(0);
      console.log('initial-bytes', deployment, path, current.html, current.total);
      for (const key of ['html', 'total'] as const) {
        const change = current[key] / previous[key] - 1;
        if (current[key] * 10 > previous[key] * 11) {
          console.warn(`[size report] ${deployment} ${path} ${key} ${previous[key]} → ${current[key]} bytes (+${(change * 100).toFixed(1)}%)`);
        }
      }
    } finally {
      await page.close();
    }
  }
});
