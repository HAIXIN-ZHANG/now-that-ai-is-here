import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

for (const width of [820, 1024, 1180, 1440]) {
  test(`contents at ${width} keeps the selected section and paragraph in view`, { tag: width === 820 ? [] : '@local' }, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const id = await page.locator('article > p[data-passage-section]').evaluateAll(nodes =>
      nodes[Math.floor(nodes.length * .7)]?.id);
    expect(id).toBeTruthy();
    const block = page.locator('[id="' + id + '"]');
    await block.evaluate(p => p.scrollIntoView({ block: 'center' }));
    const measure = async () => {
      await page.locator('.reader-body').evaluate(async body => {
        await Promise.all(body.getAnimations().map(animation => animation.finished));
      });
      const box = await block.boundingBox();
      return { x: box!.x, y: box!.y, width: box!.width, scroll: await page.evaluate(() => scrollY) };
    };
    const trigger = page.locator('.reader-contents .reader-dock-action');
    const before = await measure();
    const records = [before];
    await trigger.press('Enter');
    const panel = page.locator(width < 1200 ? '.reader-contents .reading-disclosure-body' : '.reader-wide-contents');
    const selected = panel.locator('[aria-current="location"]');
    await expect(selected).toBeInViewport({ ratio: .95 });
    if (width < 1200) {
      const map = panel.locator('.volume-map-link');
      await expect(map).toBeInViewport();
      const label = panel.locator('nav section > p').first();
      const link = panel.locator('nav section ul a').first();
      expect(Math.abs((await label.boundingBox())!.x - (await link.boundingBox())!.x)).toBeLessThan(1);
      expect((await selected.boundingBox())!.y).toBeGreaterThan((await map.boundingBox())!.y);
      expect(await panel.locator('nav a[aria-current=page]').count()).toBe(1);
      expect(await panel.locator('nav ul > li > a').count()).toBeGreaterThanOrEqual(51);
      await page.screenshot({ path: info.outputPath('contents.png') });
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      expect(await measure()).toEqual(before);
      await trigger.press('Enter');
    }
    const pin = page.locator('[data-contents-pin]:visible');
    if (width >= 1024) {
      await pin.click();
      await expect(page.locator('.reader-wide-contents')).toBeInViewport({ ratio: .99 });
      await expect(pin).toHaveAttribute('aria-pressed', 'true');
      expect((await page.locator('.reader-wide-contents').boundingBox())!.width).toBe(300);
      records.push(await measure());
      await page.screenshot({ path: info.outputPath('pinned.png') });
      await pin.press('Enter');
      if (width >= 1200) await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      records.push(await measure());
      expect(records[1].x - before.x).toBeCloseTo(150, 0);
      for (const row of records) {
        expect(row.width).toBe(640);
        expect(Math.abs(row.y - before.y)).toBeLessThanOrEqual(8);
      }
    } else await expect(pin).toHaveCount(0);
    await info.attach('positions', { body: JSON.stringify(records), contentType: 'application/json' });
    console.log(width, records);
  });
}
