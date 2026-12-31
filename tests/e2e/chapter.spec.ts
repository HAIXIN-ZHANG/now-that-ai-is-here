import type { Page } from '@playwright/test';
import { previewEditions } from '../../site/content/preview-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';
import { at, byId, computer, expect, expectNoSidewaysScroll, expectReadable, fragment, isSafari, open, phone, place, ready, store, stored, tabKey, test } from './reader.ts';

const browser = '/zh/read/browser-foundations/', nextChapter = '/zh/read/p1-course-boundaries/';
const sheet = (page: Page, name: string) => page.locator(`dialog[data-sheet="${name}"]`);

test('contents on a phone go to a section and to another chapter', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, browser);
  const trigger = page.locator('.reader-dock .reader-contents .reader-dock-action');
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(sheet(page, 'contents')).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  const section = sheet(page, 'contents').locator('.reader-outline a').nth(3);
  const id = fragment((await section.getAttribute('href'))!);
  await section.click();
  await expect(sheet(page, 'contents')).toBeHidden();
  await expectReadable(byId(page, id));
  // Back at the top the tools show again. The same section opens a second time.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await trigger.click();
  await section.click();
  await expectReadable(byId(page, id));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await trigger.click();
  await page.getByRole('button', { name: '附近章节' }).click();
  const chapters = page.getByRole('navigation', { name: '全书导航', exact: true });
  await expect(chapters.locator('a[aria-current="page"]')).toBeInViewport();
  await chapters.locator(`a[href="${at(nextChapter)}"]`).click();
  await expect(page).toHaveURL(at(nextChapter));
  await expectReadable(page.locator('article h1'));
});

test('contents opened before the page is ready stay open', async ({ page }) => {
  await page.setViewportSize(phone);
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/**/*.js', async route => { await held; await route.continue(); });
  await page.goto(at(browser), { waitUntil: 'commit' });
  const menu = page.locator('.reader-contents details'), chapter = menu.getByRole('navigation', { name: '本章目录', exact: true });
  await menu.locator('summary').press('Enter');
  await expect(chapter).toBeVisible();
  release();
  await ready(page);
  await expect(chapter).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(chapter).toBeHidden();
  await expect(menu.locator('summary')).toBeFocused();
});

test('contents on a computer show the open chapter among the others and go to a section', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/zh/books/everyday-life/read/essay-46/');
  const trigger = page.locator('[data-wide-contents-trigger]'), panel = page.locator('.reader-wide-contents');
  await trigger.click();
  await expect(panel.locator('a[aria-current=page]')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(panel.locator('a[aria-current=page]')).not.toBeInViewport();
  await expect(trigger).toBeFocused();
  await open(page, browser);
  await trigger.click();
  const section = panel.locator('.reader-current-chapter-outline a').nth(3);
  const id = fragment((await section.getAttribute('href'))!);
  await section.click();
  await expectReadable(byId(page, id));
});

test('next and previous go through the chapters of each book', { tag: '@smoke' }, async ({ page }) => {
  for (const [first, second] of [
    ['/zh/read/before-we-start/', '/zh/read/a-page-and-a-system/'], ['/read/before-we-start/', '/read/a-page-and-a-system/'],
    ['/zh/books/everyday-life/read/opening/', '/zh/books/everyday-life/read/essay-01/'],
    ['/zh/books/production-guide/read/opening/', '/zh/books/production-guide/read/chapter-01/'],
  ]) {
    await open(page, first!);
    await page.locator('.chapter-pagination a[rel="next"]').click();
    await expect(page).toHaveURL(at(second!));
    await expectReadable(page.locator('article h1'));
    await page.locator('.chapter-pagination a[rel="prev"]').click();
    await expect(page).toHaveURL(at(first!));
    await expect(page.locator('.chapter-pagination a[rel="prev"]')).toHaveCount(0);
  }
  for (const [last, contents] of [['/zh/read/closing/', '/zh/read/'], ['/read/closing/', '/read/']]) {
    await open(page, last!);
    await expect(page.locator('.chapter-pagination a[rel="next"]')).toHaveCount(0);
    await page.locator('.pagination-index').click();
    await expect(page).toHaveURL(at(contents!));
  }
});

test('an essay without a number is read in its place and leads to its English page', async ({ page }) => {
  const root = '/zh/books/everyday-life/read/';
  for (const [before, slug, after] of [['essay-29', 'one-dish', 'essay-30'], ['essay-50', 'oven-clock', 'essay-51']]) {
    await open(page, root + before + '/');
    await page.locator('.chapter-pagination a[rel="next"]').click();
    await expect(page).toHaveURL(at(root + slug + '/'));
    await expectReadable(page.locator('article h1'));
    await expect(page.locator('.chapter-number')).toHaveCount(0);
    await expect(page.locator(`a[hreflang="en"][href$="/books/everyday-life/read/${slug}/"]`).first()).toBeAttached();
    await page.locator('.chapter-pagination a[rel="next"]').click();
    await expect(page).toHaveURL(at(root + after + '/'));
    await expect(page.locator('.chapter-number')).toHaveText(String(Number(after!.slice(-2))));
    await page.locator('.chapter-pagination a[rel="prev"]').click();
    await expect(page).toHaveURL(at(root + slug + '/'));
  }
  await open(page, root);
  await expect(page.locator('.available-chapters a[href$="/one-dish/"]')).toContainText('新添');
  // Its title is in line with the others, in the contents and in the list beside an essay.
  const edges = (list: string, title: string) => page.evaluate(([list, title]) => ['essay-29', 'one-dish', 'essay-30'].map(slug =>
    Math.round([...document.querySelectorAll(`${list} a[href$="/${slug}/"] ${title}`)].find(node => node.getClientRects().length)!.getBoundingClientRect().left)), [list, title]);
  expect(new Set(await edges('.available-chapters', '.directory-chapter-title')).size).toBe(1);
  await open(page, root + 'one-dish/');
  await page.locator('.reader-header').getByRole('button', { name: '目录' }).click();
  await expect(page.locator('.reader-contents-title').filter({ hasText: '一共一道菜', visible: true })).toBeVisible();
  expect(new Set(await edges('nav', '.reader-contents-title')).size).toBe(1);
  // The card that goes on reading must not count places, or every later number would be wrong.
  for (const [slug, label] of [['essay-29', '第 29 篇'], ['one-dish', '新添的一篇'], ['essay-30', '第 30 篇'], ['essay-52', '第 52 篇'], ['closing', '尾声']]) {
    const { sha256 } = previewEditions().find(book => book.bookId === 'life' && book.locale === 'zh')!.entries.find(row => row.slug === slug)!;
    await open(page, '/zh/books/everyday-life/');
    await store(page, { [readingKey('life', 'zh')]: place(slug!, sha256!) });
    await page.reload();
    await expect(page.locator('.resume-card')).toContainText(label!);
  }
});

test('the next-chapter button appears at the end on a phone and stays while the page bounces', { tag: '@safari' }, async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, browser);
  const next = page.locator('.reader-end-dock:not([inert]) .reader-end-go');
  await expect(next).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(next).toBeInViewport();
  // Desktop engines cannot scroll past the end, so report the positions an iPhone sends while it springs back.
  await page.evaluate(async () => {
    const end = window.scrollY, native = Object.getOwnPropertyDescriptor(window, 'scrollY')!;
    let y = end;
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y });
    for (const past of [40, 80, 20, 0]) {
      y = end + past;
      window.dispatchEvent(new Event('scroll'));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    Object.defineProperty(window, 'scrollY', native);
  });
  await expect(next).toBeInViewport();
  await next.click();
  await expect(page).toHaveURL(at(nextChapter));
});

test('a chapter switches language and keeps the place in each', { tag: '@smoke' }, async ({ page }) => {
  await open(page, browser);
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 1500);
  await expect.poll(() => stored(page, 'vctw.reading.v1.last')).toContain('F01');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(900);
  const saved = await stored(page, 'vctw.reading.v1.last');
  await page.locator('.chapter-language-trigger').click();
  await page.getByRole('dialog', { name: '阅读语言' }).getByRole('link', { name: /英文全文/ }).click();
  await expect(page).toHaveURL(at('/read/browser-foundations/'));
  await expect(page.locator('article h1')).toHaveText('How the Browser Builds a Page');
  await ready(page);
  await page.locator('.chapter-language-trigger').click();
  await page.getByRole('dialog').getByRole('link', { name: /Read the paired Chinese chapter/ }).click();
  await expect(page).toHaveURL(at(browser));
  expect(await stored(page, 'vctw.reading.v1.last')).toBe(saved);
});

test('an English title has narrow quotes, and a Chinese title keeps the wide ones', { tag: '@safari' }, async ({ page }) => {
  // The width of the last quote for each unit of the title's size. A Chinese character is one unit wide.
  const width = () => page.locator('article h1').evaluate(title => {
    const texts = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), quote = document.createRange();
    for (let text = texts.nextNode(); text; text = texts.nextNode()) for (const { index } of text.textContent!.matchAll(/[’”]/g)) {
      quote.setStart(text, index);
      quote.setEnd(text, index + 1);
    }
    return quote.getBoundingClientRect().width / parseFloat(getComputedStyle(title).fontSize);
  });
  for (const [path, narrow] of [['/books/everyday-life/read/essay-26/', true], ['/read/p8-ask/', true], ['/zh/read/p8-ask/', false]] as const) {
    await open(page, path);
    await page.evaluate(() => document.fonts.load('700 1em "Vibe Heading Serif"'));
    expect(await width() < .7, path).toBe(narrow);
  }
});

test('text size grows, survives a reload and goes back to normal', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, browser);
  const size = () => page.locator('article p[data-passage-section]').first().evaluate(text => parseFloat(getComputedStyle(text).fontSize));
  const normal = await size();
  const settings = page.locator('.reader-dock').getByRole('button', { name: '阅读设置', exact: true });
  await settings.click();
  const panel = page.getByRole('dialog', { name: '阅读设置', exact: true });
  await panel.getByRole('slider', { name: '字号' }).press('End');
  const large = await size();
  expect(large).toBeGreaterThan(normal);
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await page.reload();
  await ready(page);
  expect(await size()).toBe(large);
  await expectNoSidewaysScroll(page);
  await settings.click();
  await panel.getByRole('button', { name: '恢复默认', exact: true }).click();
  expect(await size()).toBe(normal);
});

test('dark mode follows the system until the reader chooses, and the choice is kept everywhere', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  const dark = () => page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.querySelector('.chapter-layout') ?? document.body).backgroundColor.match(/\d+/g)!.map(Number);
    return r! + g! + b! < 380;
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page, browser);
  await expect.poll(dark).toBe(true);
  const settings = page.locator('.reader-header .appearance-trigger');
  await settings.click();
  await page.getByRole('radio', { name: '浅色', exact: true }).check();
  await page.getByRole('radio', { name: '紫色', exact: true }).check();
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await expect.poll(dark).toBe(false);
  await page.reload();
  await expect.poll(dark).toBe(false);
  await open(page, '/zh/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'purple');
  await open(page, browser);
  await settings.click();
  await page.getByRole('radio', { name: '跟随系统', exact: true }).check();
  await expect.poll(dark).toBe(true);
});

test('settings work for the visit when the browser refuses storage', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Refused', 'SecurityError'); } }));
  await open(page, browser);
  await page.locator('.reader-header .appearance-trigger').click();
  await page.getByRole('radio', { name: '深色', exact: true }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('a reading route goes to its own next chapter until the reader leaves it', async ({ page }) => {
  await open(page, '/zh/books/ai-wrote-it/');
  const card = page.locator('#reading-routes .study-route-card').first();
  await card.locator('summary').click();
  await expect(card.locator('li a')).toHaveCount(8);
  await card.locator('li a').nth(2).click();
  await expect(page.locator('.study-route-progress')).toHaveText('前端路线 · 第 3 站，共 8 站');
  const next = page.locator('.chapter-end a[rel="next"]');
  await next.click();
  await expect(page).toHaveURL(at('/zh/read/p2-component-state/?route=frontend'));
  await page.goBack();
  await expect(page.locator('.study-route-progress')).toContainText('第 3 站');
  await page.locator('.study-route-status button').click();
  await expect(next).toHaveAttribute('href', at('/zh/read/06-colour-token-intent/'));
  await open(page, '/zh/read/p7-slow-search/?route=frontend');
  await page.locator('.study-route-next').click();
  await expect(page).toHaveURL(at('/zh/books/ai-wrote-it/#reading-routes'));
});

test('a glossary word explains itself and leads to its chapter, by pointer and by keyboard', { tag: '@safari' }, async ({ page }) => {
  await open(page, '/zh/read/05-enrolment-controls/');
  const word = page.locator('article').getByRole('button', { name: '事务', exact: true }).first(), card = page.locator('.glossary-card');
  await word.focus();
  await expect(card).toBeVisible();
  await page.keyboard.press(tabKey(page));
  await expect(card.getByRole('link', { name: /第 21 章/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(word).toBeFocused();
  await word.click();
  await card.getByRole('link', { name: /第 21 章/ }).click();
  await expect(page).toHaveURL(new RegExp(RegExp.escape(at('/zh/read/p4-roll-call/#passage-'))));
  await expect(page.locator('article :target')).toBeInViewport();
  await page.setViewportSize(phone);
  await open(page, '/zh/read/05-enrolment-controls/');
  await word.click();
  await expect(card).toBeInViewport({ ratio: 1 });
});

test('a figure opens large and closes back to the same place', { tag: '@smoke' }, async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, browser);
  const figure = page.locator('#chapter-figure-2-1'), trigger = figure.locator('.chapter-figure-trigger');
  await trigger.click();
  const large = figure.locator('dialog');
  await expect(large).toBeVisible();
  await large.getByRole('button', { name: '放大至 150%', exact: true }).click();
  await expect(large.getByRole('button', { name: '全图' })).toBeVisible();
  await large.getByRole('button', { name: '关闭大图' }).click();
  await expect(large).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toBeInViewport();
  await trigger.press('Enter');
  await expect(large).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(large).toBeHidden();
});

test('the queue example in Chapter 24 answers each choice', async ({ page }) => {
  for (const path of ['/zh/read/p5-opening-time/', '/read/p5-opening-time/']) {
    await open(page, path);
    const figure = page.locator('.queue-figure');
    await figure.locator('.queue-try').press('Enter');
    await expect(figure.getByRole('status')).toContainText(/8 ÷ 0.2 = 40.*600.*400.*200.*5/);
    await expect(figure.getByRole('radio').first()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(figure.getByRole('status')).toContainText(/8 ÷ 0.5 = 16.*600.*160.*440.*27.5/);
    await figure.locator('.queue-return').press('Enter');
    await expect(figure.locator('.queue-try')).toBeFocused();
  }
});

test('wide code and tables scroll by themselves on a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, '/zh/read/a-page-and-a-system/');
  for (const wide of [page.locator('article pre'), page.locator('article figure.reading-comparison__root [role="region"]')]) {
    const boxes = await wide.evaluateAll(items => items.map(item => ({ hidden: item.scrollWidth - item.clientWidth, right: item.getBoundingClientRect().right })));
    expect(boxes.length).toBeGreaterThan(0);
    expect(boxes.every(box => box.right <= phone.width + 1)).toBe(true);
    const index = boxes.findIndex(box => box.hidden > 20);
    if (index < 0) continue;
    await wide.nth(index).focus();
    await page.keyboard.press('ArrowRight', isSafari(page) ? { delay: 140 } : {});
    await expect.poll(() => wide.nth(index).evaluate(item => item.scrollLeft)).toBeGreaterThan(0);
  }
  await expectNoSidewaysScroll(page);
});

test('a chapter says it has changed since the last visit, once', async ({ page }) => {
  const visit = `vctw.chapter-visit.v1:${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}:work:zh:p7-restore`;
  await open(page, '/zh/read/p7-restore/');
  await expect.poll(() => stored(page, visit)).not.toBeNull();
  const notice = page.locator('.update-notice');
  await expect(notice).toHaveCount(0);
  await page.evaluate(key => localStorage.setItem(key, '1735689600000'), visit);
  await page.reload();
  await expect(notice.locator('a')).toHaveAttribute('href', at('/zh/books/volume-one/updates/'));
  await notice.getByRole('button').click();
  await page.reload();
  await ready(page);
  await expect(notice).toHaveCount(0);
});

test('the short reading in the preface and the case list lead to the right sections', async ({ page }) => {
  await open(page, '/zh/read/');
  await page.getByRole('link', { name: '短读：我就想搜一门课' }).click();
  const short = page.getByRole('region', { name: '短读：我就想搜一门课' });
  await expectReadable(short.getByRole('heading'));
  await short.getByRole('link', { name: /读正文/ }).click();
  await expectReadable(byId(page, '同样是慢等的可能不是一件事'));
  await page.getByRole('link', { name: '回到短读《我就想搜一门课》' }).click();
  await expectReadable(short.getByRole('heading'));
  await page.locator('.case-index summary').click();
  await expect(page.locator('.case-index a')).toHaveCount(5);
});

for (const size of [phone, computer]) {
  test(`a dialog closes from outside, but not when a drag ends there, at ${size.width}px`, { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, browser);
    const trigger = page.locator('.chapter-end-meta .reader-report-trigger');
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: '报告问题', exact: true });
    const text = (await dialog.locator('p').first().boundingBox())!;
    await page.mouse.move(text.x + 60, text.y + 10);
    await page.mouse.down();
    await page.mouse.move(6, 6, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    await expect(dialog).toBeVisible();
    await page.mouse.click(6, 6);
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
