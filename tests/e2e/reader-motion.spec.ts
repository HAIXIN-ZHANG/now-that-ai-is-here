import { expect, test, type Locator } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const at = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH);
const reader = at('/zh/read/browser-foundations/');
const settle = (node: Locator) => node.evaluate(async element => {
  await Promise.allSettled(element.getAnimations().map(animation => animation.finished));
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  const reduced = reducedMotion === 'reduce';
  test(`cover, chapter tools and map still respond with motion ${reducedMotion}`, { tag: reduced ? [] : '@local' }, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(at('/zh/'));
    const cover = page.locator('.v4-home-cover');
    await expect(cover).toBeVisible();
    const plane = cover.locator('.v4-cover-plane');
    const rest = await plane.evaluate(node => getComputedStyle(node).transform);
    await cover.hover({ position: { x: 25, y: 40 } });
    if (!reduced) await expect(cover).toHaveAttribute('data-turning', 'true');
    await settle(plane);
    const turned = await plane.evaluate(node => getComputedStyle(node).transform);
    if (reduced) expect(turned).toBe(rest);
    else expect(turned).not.toBe(rest);
    await page.screenshot({ path: info.outputPath('cover.png') });
    await page.mouse.move(2, 2);
    await settle(plane);
    expect(await plane.evaluate(node => getComputedStyle(node).transform)).toBe(rest);
    await page.goto(reader);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const settings = page.locator('.reader-header .appearance-trigger');
    await settings.press('Enter');
    const panel = page.locator('.reader-text-popover');
    await expect(panel).toBeVisible();
    await settle(panel);
    await expect(panel).toHaveCSS('transform', 'none');
    await page.screenshot({ path: info.outputPath('settings.png') });
    const tones = panel.locator('.reader-tone-options input');
    const actual = await tones.evaluateAll((inputs: HTMLInputElement[]) => {
      const states = [];
      for (let i = 1; i <= 14; ++i) {
        inputs[i % inputs.length].click();
        states.push(document.querySelector('.chapter-layout')?.getAttribute('data-reader-tone'));
      }
      return states;
    });
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-reader-tone', await tones.nth(2).inputValue());
    expect(actual).toEqual(Array.from({ length: 14 }, (_, i) => ['paper', 'mist', 'grey', 'white'][i % 4]));
    console.log({ reducedMotion, actual });
    await page.keyboard.press('Escape');
    await expect(settings).toBeFocused();
    await expect(panel).toBeHidden();
    await settings.press('Enter');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();

    await page.goto(at('/zh/read/map/?part=2'));
    const layers = page.locator('.volume-map-layer');
    await expect(layers).toHaveCount(7);
    await expect(layers.first()).toHaveCSS('animation-name', reduced ? 'none' : 'volume-map-settle');
    await page.locator('#part-4').focus();
    await expect(page.locator('.volume-map-layer[data-chosen] #part-4')).toBeFocused();
    await page.locator('#part-5').focus();
    await expect(page.locator('.volume-map-layer[data-chosen] #part-5')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/parts\/5\//);
  });

  test(`phone sheet, title, dock and ribbon with motion ${reducedMotion}`, { tag: '@local' }, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion });
    await page.goto(reader);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.wheel(0, 720);
    const dock = page.locator('.reader-dock');
    await expect(dock).toHaveAttribute('data-collapsed', 'true');
    await settle(dock);
    await expect(dock).toHaveCSS('width', '112px');
    await expect(page.locator('.reader-current-title')).toHaveCSS('opacity', '1');
    await dock.locator('.reader-progress-pill').press('Enter');
    await settle(dock);
    const mark = page.locator('.reader-save-bookmark');
    await mark.press('Enter');
    const ribbon = page.locator('.reader-bookmark-ribbon');
    await expect(ribbon).toHaveCSS('animation-name', reduced ? 'none' : 'reader-ribbon');
    await mark.press('Enter');
    await expect(ribbon).toHaveCount(0);
    const trigger = page.locator('.reader-contents .reader-dock-action');
    await trigger.press('Enter');
    const sheet = page.locator('dialog[data-sheet="contents"]');
    await settle(sheet);
    await expect(sheet).toBeVisible();
    const grip = sheet.locator('.reader-sheet-grab');
    const rect = await grip.boundingBox();
    await page.mouse.move(rect!.x + 120, rect!.y + 8);
    await page.mouse.down();
    await page.mouse.move(rect!.x + 120, rect!.y + 54);
    expect((await grip.boundingBox())!.y - rect!.y).toBeCloseTo(46, 0);
    await page.screenshot({ path: info.outputPath('drag.png') });
    await page.mouse.move(rect!.x + 120, rect!.y + 42);
    await page.mouse.up();
    await settle(sheet);
    await expect(sheet).toHaveCSS('transform', 'none');
    if (!reduced) {
      await page.keyboard.press('Escape');
      // Catch the native animation deterministically while the handle is moving.
      const caught = await sheet.evaluate(element => {
        const closing = element.getAnimations()[0];
        closing.pause();
        closing.currentTime = 70;
        const handle = element.querySelector('.reader-sheet-grab')!.getBoundingClientRect();
        return { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2, top: handle.top };
      });
      await page.mouse.move(caught.x, caught.y);
      await page.mouse.down();
      expect((await grip.boundingBox())!.y).toBeCloseTo(caught.top, 0);
      await page.mouse.move(caught.x, caught.y - 15);
      await page.mouse.up();
      await settle(sheet);
      await expect(sheet).toHaveCSS('transform', 'none');
    }
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('English map keeps the two browser choices and full-width descriptions beside the moving tint', { tag: '@local' }, async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(at('/read/map/'));
    const layers = page.locator('.volume-map-layer');
    await expect(layers.first().locator('.volume-layer-options a')).toHaveCount(2);
    await expect(layers.first().locator('a')).toHaveCount(2);
    const links = page.locator('.volume-map-layer > a');
    await expect(links).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    for (const link of await links.all()) {
      await expect(link).toHaveCSS('display', 'grid');
      const layout = await link.evaluate(element => {
        const row = element.getBoundingClientRect();
        const label = element.querySelector('.volume-layer-label')!.getBoundingClientRect();
        const description = element.querySelector('.volume-layer-description')!.getBoundingClientRect();
        return { full: Math.abs(row.width - description.width) < 1, below: description.top >= label.bottom };
      });
      expect(layout).toEqual({ full: true, below: true });
    }
    // A stable gutter can narrow the layout even when clientWidth still includes it.
    const viewport = await page.evaluate(() => {
      const root = document.documentElement;
      return { inner: innerWidth, client: root.clientWidth, layout: root.getBoundingClientRect().width, scroll: root.scrollWidth };
    });
    expect(viewport.inner).toBe(width);
    expect(viewport.layout).toBeLessThanOrEqual(width);
    expect(viewport.scroll).toBeLessThanOrEqual(viewport.client);
    expect(viewport.scroll).toBe(viewport.layout);
    await page.screenshot({ path: info.outputPath('map-en-' + width + '.png'), fullPage: true });
  }
});
