import { tabKey } from './support/keyboard-input.ts';
import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, base);

test('glossary keeps the passage intact, restores focus and avoids self-links in the sheet', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('vctw.reader-tone.v1', 'paper');
    localStorage.setItem('btf.accent', 'purple');
    localStorage.setItem('btf.theme', 'dark');
  });
  await page.goto(at('/zh/read/05-enrolment-controls/'));
  const layout = page.locator('.chapter-layout');
  await expect(layout).toHaveAttribute('data-enhanced', 'true');
  const passage = page.locator('#passage-8a143297c30fbfbbae7cfecf');
  const term = passage.getByRole('button', { name: '事务', exact: true });
  const original = await passage.textContent();
  await term.focus();
  const card = page.locator('.glossary-card');
  await expect(card).toHaveCSS('width', '360px');
  await expect(card).toHaveCSS('background-color', 'rgb(38, 34, 28)');
  expect(await passage.textContent()).toBe(original);
  const link = card.getByRole('link', { name: /第 21 章/ });
  await expect(link).toHaveAttribute('href', at('/zh/read/p4-roll-call/#passage-e13dc29e7e5e2260aa1aede3'));
  await expect(link).toHaveCSS('color', 'rgb(185, 163, 255)');
  await page.keyboard.press(tabKey(page));
  await expect(link).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(term).toBeFocused();
  await term.press('Enter');
  await expect(card).toBeVisible();
  await page.keyboard.press(tabKey(page, true));
  await expect(card).toHaveCount(0);
  await expect(term).not.toBeFocused();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(at('/read/browser-foundations/'));
  await expect(layout).toHaveAttribute('data-enhanced', 'true');
  const same = page.locator('.glossary-word').filter({ hasText: /^layout$/ });
  await same.click();
  await expect(card).toHaveAttribute('data-sheet', 'glossary');
  const before = page.url();
  await card.getByRole('button', { name: /Chapter 2/ }).click();
  await expect(card).toHaveCount(0);
  await expect(same).toBeFocused();
  expect(page.url()).toBe(before);
});

for (const input of ['mouse', 'touch'] as const) {
  test(`glossary popover follows the chapter link on ${input} activation`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, hasTouch: input === 'touch', viewport: { width: 1024, height: 844 } });
    try {
      await page.goto(at('/zh/read/05-enrolment-controls/'));
      const passage = page.locator('#passage-8a143297c30fbfbbae7cfecf');
      const term = passage.getByRole('button', { name: '事务', exact: true });
      await term.scrollIntoViewIfNeeded();
      if (input === 'touch') await term.tap();
      else await term.click();
      const link = page.locator('.glossary-popover').getByRole('link', { name: /第 21 章/ });
      if (input === 'touch') await link.tap();
      else await link.click();
      const id = 'passage-e13dc29e7e5e2260aa1aede3';
      await expect(page).toHaveURL(at('/zh/read/p4-roll-call/#' + id));
      await expect(page.locator('#' + id)).toBeInViewport();
    } finally {
      await page.close();
    }
  });
}

test('edition logs and shelf show the latest release and retain language-specific section links without JS', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  for (const [home, label, count] of [
    ['/zh/books/ai-wrote-it/', '更新记录', 23], ['/books/ai-wrote-it/', 'Updates', 18], ['/zh/books/everyday-life/', '更新记录', 2],
    ['/books/everyday-life/', 'Updates', 2], ['/zh/books/production-guide/', '更新记录', 1],
  ] as const) {
    await page.goto(at(home));
    const project = page.locator('.series-footer nav > details').filter({ has: page.locator('a[href$="/updates/"]') });
    await project.locator(':scope > summary').click();
    await project.getByRole('link', { name: label, exact: true }).click();
    const links = page.locator('.update-log h3 a');
    const dates = page.locator('.update-log time');
    await expect(links).toHaveCount(count);
    await expect(page.locator('.update-empty')).toHaveCount(0);
    if (home === '/zh/books/ai-wrote-it/' || home === '/books/ai-wrote-it/') {
      const zh = home === '/zh/books/ai-wrote-it/';
      const first = links.first();
      await expect(dates.first()).toHaveAttribute('datetime', '2026-12-23');
      await expect(first).toContainText(zh ? '第 5 章' : 'Chapter 5');
      await expect(first).toHaveAttribute('href', new RegExp('^' + at((zh ? '/zh' : '') + '/read/p2-one-less-click/#')));
      await first.click();
      await expect(page.locator(':target')).toBeInViewport();
    } else if (home.endsWith('/everyday-life/')) {
      const zh = home.startsWith('/zh/');
      const proof = zh ? '下载第二册 PDF（A5 · 校样版 · 258 页）' : 'Volume II PDF (A5 · Proof · 351 pages)';
      await expect(dates.first()).toHaveAttribute('datetime', '2026-12-21');
      await expect(links.first()).toHaveAttribute('href', at(home + 'about/'));
      await expect(page.locator('.update-log section').first()).toContainText(proof);
      await expect(dates.nth(1)).toHaveAttribute('datetime', '2026-12-16');
      const essay = links.nth(1);
      await expect(essay).toContainText(zh ? '第 50 篇' : 'Essay 50');
      const anchor = zh ? '那个下午先留给自己' : 'keep-that-afternoon-for-yourself';
      await expect(essay).toHaveAttribute('href', at(home + 'read/essay-50/#' + encodeURIComponent(anchor)));
      await essay.click();
      await expect(page.locator('article h1:target')).toBeInViewport();
    } else if (home.endsWith('/production-guide/')) {
      await expect(dates.first()).toHaveAttribute('datetime', '2026-12-21');
      await expect(links.first()).toContainText('第 18、19 章和尾声');
      await expect(links.first()).toHaveAttribute('href', at(home + 'read/incident/'));
      await expect(page.locator('.update-log section')).toContainText('初稿，作者正在修订');
      await links.first().click();
      await expect(page.locator('.reader-adaptation-note')).toContainText('初稿 · 作者修订中');
    }
  }
  // The Chinese landing page has its own test in landing-page.spec.ts.
  await page.goto(at('/'));
  const latest = page.locator('.shelf-latest');
  await expect(latest.locator('time')).toHaveAttribute('datetime', '2026-12-23');
  await expect(latest.locator('a').last()).toHaveAttribute('href', at('/books/volume-one/updates/'));
  await expect(latest.locator('a').first()).toHaveAttribute('href', new RegExp('^' + at('/read/p2-one-less-click/#')));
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

test('desktop palette previews one language, returns focus and lands on the selected passage', async ({ page }) => {
  const indexes: string[] = [];
  page.on('request', request => { if (request.url().includes('/palette-')) indexes.push(request.url()); });
  for (const [width, path, word] of [[1440, '/read/browser-foundations/', 'browser'], [1024, '/zh/read/browser-foundations/', '浏览器']] as const) {
    indexes.length = 0;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(at(path));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const origin = page.locator('article h2').first();
    await origin.focus();
    expect(indexes).toHaveLength(0);
    await page.keyboard.press('Control+k');
    const palette = page.locator('.desktop-palette');
    const box = palette.getByRole('combobox');
    await expect(box).toBeFocused();
    await box.fill(word);
    await expect(palette.locator('.palette-preview b').first()).toHaveText(new RegExp(word, 'i'));
    if (word === 'browser') {
      await expect(palette).toContainText('Chinese only');
      expect(indexes.length).toBe(2);
      expect(indexes.every(url => url.endsWith('en.json'))).toBeTruthy();
    } else {
      expect(indexes).toHaveLength(3);
      expect(indexes.every(url => url.endsWith('zh.json'))).toBeTruthy();
      await box.fill('幂等');
      await expect(palette.getByRole('group', { name: '第一册' }).getByRole('option').first()).toBeVisible();
      await expect(palette.locator('[role="group"]:not(:has([role="option"]))')).toHaveCount(0);
      await box.fill(word);
    }
    const initialIndexes = [...indexes];
    await box.press('ArrowDown');
    await box.press('ArrowDown');
    await expect(palette.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true');
    await box.press('ArrowUp');
    const list = palette.getByRole('listbox');
    for (let i = 0; i < 9; i++) await box.press('ArrowDown');
    expect(await list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await box.fill(word === 'browser' ? 'page' : '页面');
    const first = palette.getByRole('option').first();
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await expect(first).toBeInViewport({ ratio: 1 });
    expect(await list.evaluate(node => node.scrollTop)).toBe(0);
    expect(await palette.locator('.palette-preview').evaluate(node => node.scrollTop)).toBe(0);
    await box.press('Escape');
    await expect(origin).toBeFocused();
    await page.locator('.search-trigger:visible').click();
    await page.locator('.search-across:visible').click();
    await expect(box).toHaveValue('');
    await box.fill('zzzz-not-a-real-result');
    await expect(palette).toContainText(/No results|没有找到/);
    await box.fill(word);
    await expect(palette.getByRole('option').first()).toHaveAttribute('href', /#passage-/);
    expect(indexes).toEqual(initialIndexes);
    await box.press('Enter');
    const target = page.locator('article :target');
    await expect(target).toBeFocused();
    await expect(target).toHaveAttribute('data-passage-arrival', '');
    await expect(target).toBeInViewport();
    expect((await target.boundingBox())!.y).toBeGreaterThan(50);
  }
});

test('empty search offers a saved place, routes and revisions by keyboard', async ({ page }) => {
  for (const [prefix, labels, title] of [
    ['/zh', ['接着读', '不知道从哪儿开始', '最近改过'], '那个下午，先留给自己'],
    ['', ['Continue reading', 'Where to start', 'Recently revised'], 'Keep That Afternoon for Yourself'],
  ] as const) {
    const search = page.locator('.desktop-palette');
    const box = search.getByRole('combobox');
    const groups = search.getByRole('group');
    const options = search.getByRole('option');
    await page.goto(at(prefix + '/'));
    await page.locator('.search-trigger:visible').click();
    // Nothing is saved yet, so search starts with the routes.
    await expect(groups).toHaveCount(2);
    await expect(groups.first()).toHaveAccessibleName(labels[1]);
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await box.press('Escape');
    await expect(page.locator('.search-trigger:visible')).toBeFocused();

    const essay = at(prefix + '/books/everyday-life/read/essay-50/');
    await page.goto(essay);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 1400);
    const saved = 'vctw.reading.v1.life.' + (prefix ? 'zh' : 'en') + '.last.point';
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), saved)).toContain('"point"');
    const place = await page.evaluate(() => window.scrollY);
    await page.goto(at(prefix + '/'));
    await page.locator('.search-trigger:visible').click();
    await expect(groups).toHaveCount(3);
    for (const [i, label] of labels.entries()) await expect(groups.nth(i)).toHaveAccessibleName(label);
    await expect(options).toHaveCount(6);
    await expect(options.first()).toContainText(title);

    // Arrow keys cross the groups, and the field announces the current row.
    for (let i = 0; i < 5; i++) await box.press('ArrowDown');
    await expect(options.nth(4)).toHaveAttribute('aria-selected', 'true');
    await expect(box).toHaveAttribute('aria-activedescendant', (await options.nth(4).getAttribute('id'))!);
    await box.fill(prefix ? '浏览器' : 'browser');
    await expect(search.locator('.palette-preview b').first()).toBeVisible();
    await expect(groups.filter({ has: page.locator('[href*="route="]') })).toHaveCount(0);
    await box.fill('');
    await expect(options).toHaveCount(6);
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await box.press('Enter');
    await expect(page).toHaveURL(url => url.pathname === essay);
    // Enter keeps the exact place, like Continue on the shelf.
    await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - place)).toBeLessThan(80);
  }
});

test('phone search opens a suggested route by touch and keeps results working without suggestions', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 375, height: 667 } });
  await page.goto(at('/zh/'));
  await page.locator('.search-trigger:visible').tap();
  const search = page.locator('.desktop-palette');
  const route = search.getByRole('option').filter({ hasText: '后端路线' });
  await expect(route).toBeVisible();
  // Space reserved for a classic scrollbar can make the content narrower, never wider.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  for (const box of await search.getByRole('option').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height))) {
    expect(box).toBeGreaterThanOrEqual(52);
  }
  await expect(search.getByRole('button')).toHaveText('关闭', { useInnerText: true });
  await route.tap();
  await expect(page).toHaveURL(at('/zh/read/p3-request/?route=backend'));
  await page.route('**/suggestions-zh.json', route => route.abort());
  await page.goto(at('/zh/'));
  await page.locator('.search-trigger:visible').tap();
  await expect(search.locator('.palette-empty')).toHaveText('搜索已提供的章节');
  await search.getByRole('combobox').fill('浏览器');
  await expect(search.getByRole('option').first()).toBeVisible();
  await page.close();
});

test('tablet dock follows touch portrait, safe width, rotation and split view', { tag: '@local' }, async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' });
  await page.goto(at('/zh/read/browser-foundations/'));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const dock = page.locator('.reader-dock');
  const actions = page.locator('.reader-dock-action:visible');
  await expect(actions).toHaveCount(4);
  expect(await actions.evaluateAll(items => items.every(item => {
    const box = item.getBoundingClientRect();
    return box.width >= 44 && box.height >= 44;
  }))).toBeTruthy();
  for (const i of [0, 1, 2, 3]) {
    await actions.nth(i).tap();
    const sheet = page.locator('.reader-dock dialog[open]');
    await expect(sheet).toBeVisible();
    // Opening a sheet locks scrolling but leaves the stable gutter in place.
    const bounds = await sheet.evaluate(element => {
      const root = document.documentElement;
      const layout = root.getBoundingClientRect();
      const panel = element.getBoundingClientRect();
      return {
        inner: innerWidth, client: root.clientWidth, scroll: root.scrollWidth, layout: layout.width,
        width: panel.width, left: panel.left - layout.left, right: layout.right - panel.right,
      };
    });
    expect(bounds.inner).toBe(820);
    expect(bounds.layout).toBeLessThanOrEqual(bounds.inner);
    expect(bounds.scroll).toBeLessThanOrEqual(bounds.client);
    expect(bounds.width).toBeLessThanOrEqual(560);
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeGreaterThanOrEqual(0);
    expect(bounds.left).toBeCloseTo(bounds.right, 0);
    const controls = sheet.locator('.reader-sheet-heading button:visible, .search-toolbar :is(input,button):visible');
    expect(await controls.count()).toBeGreaterThan(0);
    expect(await controls.evaluateAll(items => items.every(item => {
      const box = item.getBoundingClientRect();
      return box.width >= 44 && box.height >= 44;
    }))).toBeTruthy();
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
  }
  // Escape above deliberately protects the focused tool. Return to touch input.
  await page.touchscreen.tap(400, 500);
  await page.mouse.move(400, 500);
  await page.mouse.wheel(0, 900);
  await expect(dock).toHaveAttribute('data-collapsed', 'true');
  const y = await page.evaluate(() => scrollY);
  await page.locator('.reader-progress-pill').tap();
  await expect(dock).toHaveAttribute('data-collapsed', 'false');
  expect(await page.evaluate(() => scrollY)).toBe(y);
  for (const [width, height, fixed] of [[1180, 820, false], [820, 744, false], [743, 1180, false],
    [744, 1180, true], [1023, 1180, true], [1024, 1180, false], [590, 1180, true]] as const) {
    await page.setViewportSize({ width, height });
    await expect(dock).toHaveCSS('position', fixed ? 'fixed' : 'relative');
  }
  await page.close();
  const mouse = await browser.newPage({ viewport: { width: 820, height: 1180 } });
  await mouse.goto(at('/read/browser-foundations/'));
  await expect(mouse.locator('.reader-dock')).toHaveCSS('position', 'relative');
  await mouse.close();
});

test('passage copy supports keyboard, manual fallback, selection and revised destinations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(at('/zh/read/browser-foundations/'));
  const passage = page.locator('article p[data-passage-section]').nth(5);
  const copy = passage.getByRole('button', { name: '复制这一段的链接' });
  await passage.hover();
  await expect(copy).toHaveCSS('opacity', '1');
  expect((await copy.boundingBox())!.width).toBe(44);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    document.execCommand = () => false;
  });
  const manual = page.locator('dialog.passage-manual textarea');
  await expect(manual).toHaveCount(0);
  await copy.press('Enter');
  await expect(manual).toBeFocused();
  const url = new URL(await manual.inputValue());
  expect(url.hash).toBe('#' + await passage.getAttribute('id'));
  expect(url.searchParams.get('section')).toBe(await passage.getAttribute('data-passage-section'));
  expect(url.searchParams.get('v')).toMatch(/^[a-f0-9]{12}$/);
  expect(await manual.evaluate((field: HTMLTextAreaElement) =>
    field.value.slice(field.selectionStart, field.selectionEnd))).toBe(url.href);
  await manual.press('Escape');
  await expect(copy).toBeFocused();
  await expect(manual).toHaveCount(0);
  await page.goto(url.href);
  await expect(passage).toHaveAttribute('data-passage-arrival', '');
  await expect(passage).toHaveCSS('animation-name', 'none');
  await expect(passage).not.toHaveAttribute('data-passage-arrival', '');
  url.hash = 'passage-' + '0'.repeat(24);
  await page.goto(url.href);
  const notice = page.locator('.passage-recovery');
  await expect(notice).toHaveText('这一段后来改过，已带你到所在小节');
  const heading = page.locator('article h2:focus,article h1:focus,article h3:focus');
  await expect(heading).toHaveAttribute('id', url.searchParams.get('section')!);
  expect((await heading.boundingBox())!.y).toBeGreaterThan((await notice.boundingBox())!.y + (await notice.boundingBox())!.height);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(at('/books/everyday-life/read/essay-01/'));
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true,
    value: { async writeText(url: string) { document.body.dataset.testCopy = url; } },
  }));
  const selected = page.locator('article p[data-passage-section]').first();
  const keyboard = selected.getByRole('button', { name: 'Copy link to this passage' });
  await page.keyboard.press('Tab');
  await keyboard.focus();
  await expect(keyboard).toBeFocused();
  expect((await keyboard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await keyboard.press('Enter');
  await expect(page.locator('.passage-copied')).toHaveText('Copied');
  await selected.focus();
  await selected.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await selected.evaluate(element => {
    const range = new Range();
    range.selectNodeContents(element);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  });
  const menu = page.locator('.passage-menu');
  await expect(menu).toBeVisible();
  const controls = (await menu.boundingBox())!;
  const selection = (await selected.boundingBox())!;
  expect(controls.x).toBeGreaterThanOrEqual(0);
  expect(controls.x + controls.width).toBeLessThanOrEqual(320);
  expect(controls.y + controls.height <= selection.y || controls.y >= selection.y + selection.height).toBeTruthy();
  await menu.getByRole('button', { name: 'Copy link to this passage' }).click();
  await expect(page.locator('.passage-copied')).toHaveText('Copied');
  const copied = new URL((await page.locator('body').getAttribute('data-test-copy'))!);
  expect(copied.pathname).toBe(at('/books/everyday-life/read/essay-01/'));
  expect(copied.hash).toBe('#' + await selected.getAttribute('id'));
});

test('passage copy stays clear of the pinned 300px rail at 1024', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(at('/zh/read/browser-foundations/'));
  await page.locator('.reader-contents .reader-dock-action').press('Enter');
  await page.locator('[data-contents-pin]:visible').click();
  await expect(page.locator('.reader-wide-contents')).toBeInViewport();
  await page.keyboard.press('Tab');
  const copy = page.locator('p .passage-copy').nth(6);
  await copy.focus();
  const bounds = (await copy.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(300);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  await expect(copy).toBeInViewport();
});

test('Chapter 24 uses its steady-flow example and keeps the independent latency sample separate', async ({ browser, page }) => {
  for (const [width, path] of [[390, '/zh/read/p5-opening-time/'], [1440, '/read/p5-opening-time/']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: width === 390 ? 'reduce' : 'no-preference' });
    await page.goto(at(path));
    const figure = page.locator('article .queue-figure');
    await expect(figure).toHaveCount(1);
    const anchor = width === 390 ? 'passage-4b1c89885d9c5dc4f86f5c5b' : 'passage-e4c9a5d8189695905a74143c';
    await expect(page.locator('#' + anchor + ' + .queue-figure')).toHaveCount(1);
    await expect(figure).toContainText(/5 (秒|seconds).*27.5 (秒|seconds)/);
    await expect(figure.locator('.queue-sample')).toContainText(/100.*90.*0.1.*10.*3.*0.39.*P95.*3/);
    await expect(figure.locator('.queue-row')).toHaveCount(2);
    const start = figure.locator('.queue-try');
    await start.press('Enter');
    const radios = figure.getByRole('radio');
    await expect(radios.first()).toBeFocused();
    await expect(radios.first()).toBeChecked();
    const status = figure.getByRole('status');
    await expect(status).toHaveAttribute('aria-atomic', 'true');
    await expect(status).toContainText(/8 ÷ 0.2 = 40.*600.*400.*200.*5/);
    await page.keyboard.press('ArrowRight');
    await expect(radios.last()).toBeChecked();
    await expect(status).toContainText(/8 ÷ 0.5 = 16.*600.*160.*440.*27.5/);
    if (width === 390) await expect(figure.locator('.queue-track > div')).toHaveCSS('transition-duration', '0s');
    await page.keyboard.press('ArrowLeft');
    await expect(radios.first()).toBeChecked();
    await figure.locator('.queue-return').press('Enter');
    await expect(start).toBeFocused();
  }
  const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  await plain.goto(at('/zh/read/p5-opening-time/'));
  await expect(plain.locator('.queue-figure')).toContainText('没办完的从 200 份增到 440 份，含正在办的');
  await expect(plain.locator('.queue-figure')).toContainText('分别约需 5 秒和 27.5 秒');
  await expect(plain.locator('.queue-try')).toBeHidden();
  await plain.goto(at('/read/p5-opening-time/'));
  await expect(plain.locator('.queue-figure')).toContainText('clearing the entire backlog takes about 5 seconds and 27.5 seconds');
  await expect(plain.locator('.queue-try')).toBeHidden();
  await plain.close();
});

test('system dark keeps explicit paper tones and solid accents legible, including without JS', { tag: '@local' }, async ({ browser, page }) => {
  const path = at('/zh/read/p5-opening-time/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 320, height: 844 });
  for (const mode of ['light', 'dark', 'system']) {
    await page.goto(path);
    await page.evaluate(mode => {
      localStorage.setItem('vctw.reader-tone.v1', 'paper');
      localStorage.setItem('btf.accent', 'purple');
      localStorage.setItem('btf.theme', mode);
    }, mode);
    await page.reload();
    const layout = page.locator('.chapter-layout');
    await expect(layout).toHaveAttribute('data-reader-accent', 'purple');
    await expect(layout).toHaveAttribute('data-reader-tone', 'paper');
    const light = mode === 'light';
    const background = light ? 'rgb(106, 69, 194)' : 'rgb(185, 163, 255)';
    const foreground = light ? 'rgb(255, 255, 255)' : 'rgb(23, 25, 31)';
    await expect(layout).toHaveCSS('background-color', light ? 'rgb(248, 244, 235)' : 'rgb(27, 24, 20)');
    await expect(page.locator('.queue-figure')).toHaveCSS('color', light ? 'rgb(42, 37, 29)' : 'rgb(236, 228, 214)');
    const button = page.locator('.queue-try');
    await expect(button).toHaveCSS('background-color', background);
    await expect(button).toHaveCSS('color', foreground);
    await button.click();
    await expect(page.locator('.queue-options input:checked + span')).toHaveCSS('color', foreground);
    await expect(page.locator('.reader-end-go')).toHaveCSS('color', foreground);
  }
  const plain = await browser.newPage({ javaScriptEnabled: false, colorScheme: 'dark' });
  await plain.goto(path);
  await expect(plain.locator('.queue-figure')).toHaveCSS('color', 'rgb(236, 238, 244)');
  await expect(plain.locator('.queue-track > div').first()).toHaveCSS('background-color', 'rgb(145, 177, 255)');
  await plain.close();
});
