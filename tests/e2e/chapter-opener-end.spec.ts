import { test, expect as assertions } from '@playwright/test';
import { revisedPdfReference } from '../../site/content/downloads.ts';
import { readingRoot } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';

const expect = assertions.configure({ timeout: 3000 });
const at = (route: string) => withBasePath(route, process.env.NEXT_PUBLIC_BASE_PATH);
const zhChapter = '/zh/read/browser-foundations/';
const enChapter = '/read/browser-foundations/';

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('opener and next chapter use the existing Chinese text, number and actual edition', async ({ page }) => {
  await page.goto(at(zhChapter));
  const opener = page.locator('.chapter-opener');
  await expect(opener.getByRole('heading', { level: 1 })).toHaveText('页面出现之前，浏览器在忙什么？');
  await expect(opener.locator('.chapter-number')).toHaveText('2');
  await expect(opener.locator('.chapter-reading-time')).toContainText(/约 \d+ 分钟/);
  await expect(opener.locator('.chapter-lead')).toHaveText('小林在搜索框里打了“摄影”。标题早就出来了，按钮也能按。');
  const next = page.locator('.chapter-end a[rel="next"]');
  await expect(next).toHaveAttribute('href', at('/zh/read/p1-course-boundaries/'));
  await expect(next.locator('.chapter-next-excerpt')).toHaveText('周末的课还没开始，王老师先发来一本讲义，希望报了名的人能提前读。');
  await page.locator('#edition-note summary').press('Enter');
  await expect(page.getByRole('link', { name: '查看本章初版' })).toHaveAttribute('href', at('/zh/read/original-browser-foundations/'));
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/zh/read/p1-course-boundaries/$'));

  await page.goto(at('/zh/read/original-browser-foundations/'));
  await expect(opener.locator('.chapter-lead')).toHaveText('上一章，我们从课程页面一路看到了服务和数据库。这一章先把镜头拉回来，看看浏览器怎样把收到的东西变成眼前的页面。');
  await expect(page.locator('aside[aria-label="版本说明"]')).toContainText('初版');
});

test('English next steps continue through Chapter 22, the former overview and the closing', async ({ page }) => {
  await page.goto(at('/read/a-page-and-a-system/'));
  const next = page.locator('a[rel="next"]');
  await expect(next.locator('.chapter-next-label')).toHaveText('Next in English · Chapter 2');
  await expect(page.locator('.chapter-end-next')).toHaveAttribute('href', at(enChapter));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Next chapter/);
  await expect(next.locator('.chapter-next-excerpt')).toHaveText('Lin types “photography” in the search box.');
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp(enChapter + '$'));
  await expect(page.locator('.chapter-opener .chapter-reading-time')).toContainText(/\d+ min read/);
  await expect(next).toHaveAttribute('href', at('/read/p1-course-boundaries/'));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Next chapter/);
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/read/p1-course-boundaries/$'));

  await page.goto(at('/read/p4-roll-call/'));
  await expect(next).toHaveAttribute('href', at('/read/p4-who-owns-the-row/'));
  await expect(next.locator('.chapter-next-label')).toHaveText('Next in English · Chapter 22');
  await expect(page.locator('.chapter-end')).not.toContainText('The full English text pauses here.');
  await expect(page.locator('.chapter-end a[href*="/zh/"]')).toHaveCount(0);
  await expect(page.locator('.chapter-end-next')).toHaveAttribute('href', at('/read/p4-who-owns-the-row/'));
  await expect(page.locator('.chapter-end-next')).toHaveAccessibleName(/^Next chapter/);
  await expect(next.locator('.chapter-next-excerpt')).toHaveText('School A renames “Weekend Photography” to “Weekend Photography: At the Beach”.');
  await expect(page.locator('.chapter-end .chapter-edition-line')).toHaveCount(0);
  await next.press('Enter');
  await expect(page).toHaveURL(new RegExp('/read/p4-who-owns-the-row/$'));
  await expect(page.locator('.chapter-end [rel="prev"]')).toHaveAttribute('href', at('/read/p4-roll-call/'));
  await page.goto(at('/read/after-ai-finishes/'));
  await expect(page.locator('article[data-chapter-id="P810"][data-source-sha256]')).toBeVisible();
  await expect(page.locator('article[data-chapter-overview]')).toHaveCount(0);
  await expect(page.locator('.chapter-end [rel="prev"]')).toHaveAttribute('href', at('/read/p8-release-decision/'));
  await expect(next).toHaveAttribute('href', at('/read/p8-return-to-reader/'));
  await next.press('Enter');
  await expect(next).toHaveAttribute('href', at('/read/closing/'));
  await next.press('Enter');
  await expect(page.locator('article[data-chapter-id="closing"]')).toBeVisible();
  await expect(page.locator('.chapter-end [rel="next"]')).toHaveCount(0);
  await expect(page.locator('.chapter-end .pagination-index')).toHaveAttribute('href', at('/read/'));
  await expect(page.locator('.chapter-language-native')).toHaveAttribute('href', at('/zh/read/closing/'));
});

test('chapter-end share falls back to the actual last section and reporting stays a preview', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async () => { throw new Error('Local clipboard refusal'); } },
    });
    document.execCommand = () => false;
  });
  await page.goto(at(zhChapter));
  const last = await page.locator('.chapter-prose :is(h2,h3,h4,h5,h6)[id]').last().getAttribute('id');
  const end = page.locator('.chapter-end');
  await end.getByRole('button', { name: '分享本节', exact: true }).press('Enter');
  const manual = end.getByRole('textbox', { name: '本节链接' });
  const link = new URL(await manual.inputValue());
  expect(link.pathname).toBe(at(zhChapter));
  expect(decodeURIComponent(link.hash.slice(1))).toBe(last);
  await end.getByRole('button', { name: '报告问题', exact: true }).press('Enter');
  const draft = new URL((await end.getByRole('link', { name: '前往 GitHub 提交公开反馈 ↗' }).getAttribute('href'))!);
  expect(draft.pathname.endsWith('/issues/new')).toBe(true);
  const publicLink = new URL('/now-that-ai-is-here' + zhChapter, 'https://haixin-zhang.github.io');
  publicLink.hash = link.hash;
  expect(draft.searchParams.get('body')).toContain(publicLink.href);
  expect(draft.searchParams.get('body')).toContain(revisedPdfReference);
  await end.locator('.report-location-details summary').click();
  await expect(end.locator('.report-location-details')).toContainText(revisedPdfReference);
  await end.getByRole('button', { name: /复制本章和小节信息/ }).click();
  await expect(end.getByRole('textbox', { name: '手动复制出处' })).toHaveValue(new RegExp(publicLink.pathname));
  expect(await end.getByRole('textbox', { name: '手动复制出处' }).inputValue()).toContain(revisedPdfReference);
  expect(draft.searchParams.get('body')).not.toContain(link.origin);
  await expect(page).toHaveURL(new RegExp(zhChapter + '$'));
});

test('an instant mobile jump past the end marker still shows the correct dock', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 280 });
  await page.goto(at(zhChapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const dock = page.locator('.reader-dock');
  const marker = page.locator('[data-reader-end-marker]');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const marker = document.querySelector('[data-reader-end-marker]')!;
    const dock = document.querySelector('.reader-dock')!;
    const top = dock.getBoundingClientRect().bottom - 58;
    window.scrollTo({ top: window.scrollY + marker.getBoundingClientRect().top - top - 24, behavior: 'instant' });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(dock).toHaveAttribute('data-next-mode', 'false');

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(async () => (await marker.boundingBox())?.y ?? Infinity).toBeLessThan(0);
  await expect(dock).toHaveAttribute('data-next-mode', 'true');
  await expect(page.locator('.reader-end-go')).toHaveAttribute('href', at('/zh/read/p1-course-boundaries/'));

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(dock).toHaveAttribute('data-next-mode', 'false');
});

test('the next-chapter button stays through an iPhone bounce until the reader returns to the text', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 700 });
  await page.goto(at(zhChapter));
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  const dock = page.locator('.reader-dock');
  const go = page.locator('.reader-end-go');
  const scroll = (offset: number) => page.evaluate(async offset => {
    const root = document.documentElement;
    window.scrollTo({ top: root.scrollHeight - window.innerHeight - offset, behavior: 'instant' });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }, offset);
  await page.evaluate(() => document.fonts.ready);
  await scroll(0);
  await expect(dock).toHaveAttribute('data-next-mode', 'true');

  // Desktop engines clamp scrollY, so report the positions iOS sends while the page springs back.
  const modes = await page.evaluate(async () => {
    const end = window.scrollY;
    const native = Object.getOwnPropertyDescriptor(window, 'scrollY')!;
    let y = end;
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y });
    const seen = [];
    for (const past of [40, 80, 48, 20, 0]) {
      y = end + past;
      window.dispatchEvent(new Event('scroll'));
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      seen.push(document.querySelector<HTMLElement>('.reader-dock')!.dataset.nextMode);
    }
    Object.defineProperty(window, 'scrollY', native);
    return seen;
  });
  expect(modes).toEqual(['true', 'true', 'true', 'true', 'true']);

  // Looking back at the next-chapter card is still part of the chapter end.
  await scroll(60);
  await expect(dock).toHaveAttribute('data-next-mode', 'true');
  await expect(go).toBeInViewport({ ratio: 1 });

  await page.getByRole('button', { name: '显示阅读工具' }).click();
  await expect(dock).toHaveAttribute('data-next-mode', 'false');

  const marker = page.locator('[data-reader-end-marker]');
  await marker.evaluate(element => window.scrollBy({ top: element.getBoundingClientRect().top - window.innerHeight - 40, behavior: 'instant' }));
  await expect(dock).toHaveAttribute('data-next-mode', 'false');
  await scroll(0);
  await expect(dock).toHaveAttribute('data-next-mode', 'true');
  await marker.evaluate(element => window.scrollBy({ top: element.getBoundingClientRect().top - window.innerHeight - 40, behavior: 'instant' }));
  await expect(dock).toHaveAttribute('data-next-mode', 'false');
  await scroll(0);
  await go.click();
  await expect(page).toHaveURL(new RegExp(at('/zh/read/p1-course-boundaries/') + '$'));
});

for (const locale of ['zh', 'en'] as const) {
  test(`${locale} reading routes need a choice and leave ordinary chapter order intact`, async ({ page }) => {
    const home = at(locale === 'zh' ? '/zh/books/ai-wrote-it/' : '/books/ai-wrote-it/');
    const read = at(readingRoot('work', locale));
    const six = read + '05-enrolment-controls/';
    const next = page.locator('.chapter-end a[rel="next"]');
    const progress = page.locator('.study-route-progress');
    await page.goto(home);
    const cards = page.locator('#reading-routes .study-route-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('details[open]')).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    const heights = await cards.evaluateAll(items => items.map(item => item.getBoundingClientRect().height));
    expect(new Set(heights).size).toBe(1);
    await page.setViewportSize({ width: 390, height: 844 });
    const front = cards.first();
    await expect(front.locator('.study-route-title a')).toHaveAttribute('href', read + 'browser-foundations/?route=frontend');
    await front.locator('summary').press('Enter');
    await expect(front.locator('li a')).toHaveCount(8);
    await front.locator('li a').nth(2).click();
    await expect(progress).toHaveText(locale === 'zh' ? '前端路线 · 第 3 站，共 8 站' : 'Front-end route · stop 3 of 8');
    await expect(page.locator('.chapter-end a[rel="prev"]')).toHaveAttribute('href', read + 'p2-course-card/?route=frontend');
    const eight = read + 'p2-component-state/?route=frontend';
    await expect(next).toHaveAttribute('href', eight);
    await expect(page.locator('.reader-end-go')).toHaveAttribute('href', eight);
    await next.click();
    await expect(progress).toContainText(locale === 'zh' ? '第 4 站' : 'stop 4');
    await page.goBack();
    await expect(progress).toContainText(locale === 'zh' ? '第 3 站' : 'stop 3');
    await page.locator('.study-route-status button').press('Enter');
    await expect(page.locator('.study-route-status')).toBeFocused();
    await expect.poll(() => new URL(page.url()).searchParams.has('route')).toBe(false);
    await expect(next).toHaveAttribute('href', read + '06-colour-token-intent/');
    await expect(next.locator('.chapter-next-label')).toHaveText(locale === 'zh' ? '下一章 · 第 7 章' : 'Next · Chapter 7');
    await page.goto(six + '?route=product');
    await expect(next).toHaveAttribute('href', read + 'p4-enrolment-events/?route=product');
    await page.goto(read + 'p7-slow-search/?route=frontend');
    await expect(page.locator('.study-route-next')).toHaveAttribute('href', home + '#reading-routes');
    await expect(page.locator('.reader-end-go, .chapter-end a[rel="next"]')).toHaveCount(0);
    await page.goto(six);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(progress).toHaveCount(0);
    await expect(next).toHaveAttribute('href', read + '06-colour-token-intent/');
  });
}

test('all three books end a chapter with one capsule and the same quiet row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const endings: [path: string, next: string, previous: string][] = [
    ['/zh/read/browser-foundations/', '继续阅读下一章', '上一章'],
    ['/zh/books/everyday-life/read/essay-01/', '继续阅读下一篇', '上一篇'],
    ['/zh/books/production-guide/read/chapter-01/', '继续阅读下一章', '上一章'],
    ['/zh/books/production-guide/read/fishing/', '继续阅读尾声', '上一章'],
    ['/read/browser-foundations/', 'Next chapter', 'Previous'],
    ['/books/everyday-life/read/essay-01/', 'Next essay', 'Previous'],
  ];
  for (const [path, label, previous] of endings) {
    await page.goto(at(path));
    const end = page.locator('.chapter-end');
    const next = end.locator('.chapter-end-next');
    await expect(next, path).toHaveCount(1);
    await expect(next, path).toHaveAccessibleName(new RegExp('^' + label + ' ·'));
    await expect(next, path).toHaveCSS('border-radius', '24px');
    const row = end.locator('.chapter-work-actions');
    await expect(row.getByRole('link', { name: previous }), path).toBeVisible();
    await expect(row.getByRole('button'), path).toHaveText(path.startsWith('/zh/')
      ? ['分享本节', '报告问题'] : ['Share this section', 'Report a problem']);
    await expect(row.locator('.chapter-end-next'), path).toHaveCount(0);
  }
});
