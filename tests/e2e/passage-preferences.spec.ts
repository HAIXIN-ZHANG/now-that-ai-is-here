import { test, expect } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { storageKey } from '../../site/theme/reading-size.ts';

const chapter = withBasePath('/zh/read/p8-good-answer/', process.env.NEXT_PUBLIC_BASE_PATH);
test.use({ viewport: { width: 390, height: 844 } });

test('reading-size changes keep the panel usable and survive reload independently of accent', { tag: '@smoke' }, async ({ page }) => {
  await page.goto(chapter);
  const opener = page.locator('.reader-dock').getByRole('button', { name: '阅读设置', exact: true });
  await opener.click();
  const panel = page.getByRole('dialog', { name: '阅读设置', exact: true });
  await panel.getByRole('radio', { name: '紫色', exact: true }).check();
  const scale = panel.getByRole('slider', { name: '字号' });
  await scale.focus();
  await scale.press('End');
  await expect(scale).toHaveAttribute('aria-valuetext', '145%');
  await expect(panel.locator('.reader-scale-label output')).toHaveText('145%');
  await expect(panel.locator('.reader-settings-example')).toHaveText('报名成功，名单上有你了。');
  await panel.getByRole('button', { name: /分别调整标题、代码和注释/ }).click();
  const headingSize = panel.getByLabel('小节标题');
  await headingSize.selectOption('small');
  const body = page.locator('article p[data-passage-section]').first();
  const title = page.locator('article h2').first();
  await expect(title).toHaveCSS('font-size', '20px');
  const largeBody = await body.evaluate(element => parseFloat(getComputedStyle(element).fontSize));
  expect(largeBody).toBeGreaterThan(24);
  await headingSize.press('Escape');
  await expect(opener).toBeFocused();
  await page.reload();
  await expect(title).toHaveCSS('font-size', '20px');
  await expect(body).toHaveCSS('font-size', largeBody + 'px');
  await opener.click();
  await panel.getByRole('button', { name: '恢复默认', exact: true }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-reader-body', '');
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'purple');
  expect(await body.evaluate(element => parseFloat(getComputedStyle(element).fontSize))).toBeLessThan(largeBody);
});

test('saved 145% size precedes hydration and restores an unanchored mid-chapter reload and Back', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.addInitScript(key => localStorage.setItem(key, JSON.stringify({ scale: 1.45 })), storageKey);
  const clientScripts = '**/_next/static/**/*.js';
  await page.route(clientScripts, route => route.abort());
  await page.goto(chapter);
  const url = page.url();
  expect(new URL(url).hash).toBe('');
  await expect(page.locator('html')).toHaveAttribute('data-reader-scale', '1.45');
  await expect(page.locator('.chapter-layout')).not.toHaveAttribute('data-enhanced', 'true');
  await page.unroute(clientScripts);
  await page.reload();

  const ready = async () => {
    await expect(page).toHaveURL(url);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
  };
  await ready();
  const paragraphs = page.locator('article p[id][data-passage-section]');
  const middle = paragraphs.nth(Math.floor(await paragraphs.count() / 2));
  await middle.evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const position = () => middle.evaluate(element => ({
    id: element.id, top: Math.round(element.getBoundingClientRect().top), y: scrollY,
  }));
  const saved = await position();
  expect(saved.y).toBeGreaterThan(690);
  const restored = async () => {
    await ready();
    await expect(page.locator('html')).toHaveAttribute('data-reader-scale', '1.45');
    await expect.poll(position).toEqual(saved);
    await expect(middle).toBeInViewport();
  };

  await page.reload();
  await restored();
  await page.goto(withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH));
  await page.goBack();
  await restored();
});

test('a wheel gesture before hydration wins over the previous chapter offset on reload', async ({ page }) => {
  await page.goto(chapter);
  const layout = page.locator('.chapter-layout');
  await expect(layout).toHaveAttribute('data-enhanced', 'true');
  let release!: () => void;
  const scripts = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/**/*.js', async route => {
    await scripts;
    await route.continue();
  });
  let chosen: number;
  try {
    await page.evaluate(() => window.scrollTo({ top: 5000, behavior: 'instant' }));
    await page.reload({ waitUntil: 'commit' });
    await expect(layout).toHaveAttribute('data-enhanced', 'false');
    // A browser may already have restored the old offset before scripts run.
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(156, 315);
    await page.mouse.wheel(0, 450);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(before + 450);
    chosen = await page.evaluate(() => scrollY);
  } finally { release(); }
  await expect(layout).toHaveAttribute('data-enhanced', 'true');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await page.evaluate(() => scrollY)).toBe(chosen);
});

test('a bookmarked paragraph lands at the saved large size before hydration and after reload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  const chapterTwo = withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH);
  await page.goto(chapterTwo);
  const paragraph = page.locator('article p[id][data-passage-section]').nth(12);
  const { id, section, version } = await paragraph.evaluate(element => ({
    id: element.id,
    section: element.getAttribute('data-passage-section')!,
    version: element.closest('article')!.getAttribute('data-source-sha256')!.slice(0, 12),
  }));
  const bookmarked = new URL(page.url());
  bookmarked.search = new URLSearchParams({ section, v: version }).toString();
  bookmarked.hash = id;
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ scale: 1.45 })), storageKey);
  const clientScripts = '**/_next/static/**/*.js';
  // The parser must know the saved size even when client hydration is delayed.
  await page.route(clientScripts, route => route.abort());
  await page.goto(bookmarked.href);
  await expect(page.locator('html')).toHaveAttribute('data-reader-scale', '1.45');
  await expect(page.locator('#' + id)).toBeInViewport({ ratio: 0.5 });

  await page.unroute(clientScripts);
  await page.reload();
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await expect(page.locator('#' + id)).toBeInViewport({ ratio: 0.5 });
});

test('passage bookmark, editable card and explicit excerpt inclusion recover from a stale link', async ({ page }) => {
  await page.goto(chapter);
  const actions = page.locator('article .section-actions').nth(1);
  await actions.locator(':scope > summary').press('Enter');
  await actions.locator('.passage-tools > summary').click();
  const target = actions.getByLabel('选择段落');
  await target.selectOption({ index: 1 });
  const paragraphId = await target.inputValue();
  await actions.getByRole('button', { name: '加书签' }).click();
  await actions.getByText('此设备上的书签').click();
  const link = new URL((await actions.locator('.passage-tools li a').first().getAttribute('href'))!, page.url());
  expect(link.hash).toBe('#' + paragraphId);
  await actions.getByRole('button', { name: '编辑 AI 上下文卡' }).click();
  const card = actions.getByLabel('可编辑的原文、问题与出处');
  await expect(card).toHaveValue(new RegExp(paragraphId));
  await card.fill('我自己的问题');
  await page.evaluate(() => {
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: undefined });
    document.execCommand = () => false;
  });
  await actions.getByRole('button', { name: '复制卡片' }).click();
  await expect(actions.getByLabel('手动复制')).toHaveValue('我自己的问题');
  await actions.getByRole('button', { name: '反馈这一处' }).click();
  const feedback = page.getByRole('dialog', { name: '报告问题', exact: true });
  const draft = feedback.getByRole('link');
  const excerpt = await feedback.locator('blockquote').textContent();
  expect(new URL((await draft.getAttribute('href'))!).searchParams.get('body')).not.toContain(excerpt);
  await feedback.getByRole('checkbox').check();
  expect(new URL((await draft.getAttribute('href'))!).searchParams.get('body')).toContain(excerpt);
  await feedback.getByRole('button', { name: '取消', exact: true }).click();
  await expect(actions.getByRole('button', { name: '反馈这一处' })).toBeFocused();
  await page.goto(link.href);
  await expect(page.locator('#' + paragraphId)).toBeInViewport();
  link.hash = 'passage-' + '0'.repeat(24);
  await page.goto(link.href);
  await expect.poll(() => page.evaluate(() => document.activeElement!.id)).toBe(link.searchParams.get('section'));
});

test('Back to a chapter with a fragment retains the departure and allows another jump', async ({ page }) => {
  await page.setViewportSize({ width: 1240, height: 820 });
  const path = withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH);
  const chapterTwo = page.locator('article[data-chapter-id="F01"]');
  for (const kind of ['passage', 'section']) {
    await page.goto(path);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    const passage = chapterTwo.locator('p[id][data-passage-section]').nth(10);
    const target = new URL(page.url());
    const section = (await passage.getAttribute('data-passage-section'))!;
    if (kind === 'passage') target.searchParams.set('section', section);
    target.hash = kind === 'passage' ? (await passage.getAttribute('id'))! : section;
    await page.goto(target.href);
    await expect(chapterTwo.locator(':target')).toBeFocused();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.mouse.move(580, 415);
    // Scroll to the end without leaving elastic overscroll in flight during Back.
    const remaining = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
    await page.mouse.wheel(0, remaining);
    const next = page.locator('.chapter-end-next');
    await expect(next).toBeInViewport();
    const end = await page.evaluate(() => scrollY);
    await next.click();
    await expect(page).toHaveURL(/\/p1-course-boundaries\/$/);
    await expect(chapterTwo).toHaveCount(0);
    await page.goBack();
    await expect(chapterTwo).toBeVisible();
    await expect(next).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(end);
    await page.goto(target.href);
    await expect(chapterTwo.locator(':target')).toBeInViewport();
  }
});

test('changing size keeps a new fragment clear of the header without reviving one left behind', { tag: '@local' }, async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true, reducedMotion: 'reduce' });
  await page.goto(withBasePath('/zh/read/browser-foundations/', process.env.NEXT_PUBLIC_BASE_PATH));
  const dock = page.locator('.reader-dock-action:visible');
  const panel = page.locator('dialog[open]');
  await dock.first().tap();
  const section = panel.locator('.reader-outline a').nth(6);
  const id = decodeURIComponent((await section.getAttribute('href'))!.slice(1));
  await section.tap();
  const heading = page.locator('article').locator('[id="' + id + '"]');
  await expect(heading).toBeFocused();
  const top = () => heading.evaluate(element => element.getBoundingClientRect().top);
  const landing = await top();
  expect(landing).toBeGreaterThanOrEqual(await page.locator('.reader-header').evaluate(header => header.getBoundingClientRect().bottom));
  async function resize(key: 'End' | 'Home') {
    const pill = page.locator('.reader-progress-pill:visible');
    if (await pill.count()) await pill.tap();
    await dock.nth(2).tap();
    await panel.locator('input[type=range]').first().press(key);
    await panel.getByRole('button', { name: '完成' }).tap();
    await expect(panel).toHaveCount(0);
  }
  await resize('End');
  await expect(page.locator('html')).toHaveAttribute('data-reader-scale', '1.45');
  expect(Math.abs(await top() - landing)).toBeLessThanOrEqual(1);
  await page.mouse.move(410, 590);
  await page.mouse.wheel(0, 1200);
  await expect(heading).not.toBeInViewport();
  await resize('Home');
  expect(await top()).toBeLessThan(0);
  await page.close();
});
