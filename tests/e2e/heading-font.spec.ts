import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
const family = 'Vibe Heading Serif';

const chapterBody = '.chapter-prose p[id^="passage-"]:not(.chapter-opening-passage)';
for (const [name, url, heading, prose] of [
  ['zh chapter', '/zh/read/browser-foundations/', '.chapter-opener h1', chapterBody],
  ['en chapter', '/read/browser-foundations/', '.chapter-opener h1', chapterBody],
  ['Chinese landing page', '/zh/books/', '.landing-opening h1', '.landing-panel-opening p'],
]) {
  test(`${name} headings swap without a disruptive layout shift`, { tag: '@local' }, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Capture the maximum CLS session window before any user interaction.
    await page.addInitScript(() => {
      if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return;
      let first = 0, last = 0, score = 0, peak = 0;
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
          if (shift.hadRecentInput) continue;
          const time = shift.startTime;
          if (!score || time - last >= 1000 || time - first >= 5000) {
            score = 0;
            first = time;
          }
          last = time;
          score += shift.value;
          peak = Math.max(peak, score);
        }
      });
      observer.observe({ type: 'layout-shift', buffered: true });
      Object.defineProperty(window, '__openingCLS', { get: () => peak });
    });

    // Hold only the font until the fallback has painted, even on a fast local server.
    const font = withBasePath('/fonts/VibeHeadingSerif-Bold.woff2', prefix);
    const pending = Promise.withResolvers<void>();
    await page.route('**' + font, async route => {
      await pending.promise;
      await route.continue();
    });
    const requested = page.waitForRequest(request => new URL(request.url()).pathname === font);
    const body = page.locator(prose).first();
    const position = () => body.evaluate(async element => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return element.getBoundingClientRect().top;
    });
    let before: number;
    try {
      await page.goto(withBasePath(url, prefix), { waitUntil: 'domcontentloaded' });
      await requested;
      before = await position();
    } finally {
      pending.resolve();
    }
    const loaded = await page.evaluate(async name => {
      const fonts = await document.fonts.ready;
      return [...fonts].some(face => face.family.includes(name) && face.status === 'loaded');
    }, family);
    expect(loaded).toBe(true);
    await expect(page.locator(heading)).toHaveCSS('font-family', new RegExp(family));
    await expect(body).not.toHaveCSS('font-family', new RegExp(family));
    const displacement = Math.abs(await position() - before);
    const cls = await page.evaluate(() => (window as Window & { __openingCLS?: number }).__openingCLS);
    console.log(name, 'opening CLS', cls ?? 'unavailable', 'body shift (px)', displacement);
    if (cls !== undefined) expect(cls).toBeLessThanOrEqual(0.1);
    expect(displacement).toBeLessThan(2);
  });
}
