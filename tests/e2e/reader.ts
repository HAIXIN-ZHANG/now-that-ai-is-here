import { expect, test as base, type Locator, type Page } from '@playwright/test';
import type { BookId } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import type { Locale } from '../../site/config/i18n.ts';
import { readingKey } from '../../site/reading-progress/store.ts';

export { expect };
export const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const at = (path: string) => withBasePath(path, prefix);
// One phone and one computer. A test uses another size only when the size is what it is about.
export const phone = { width: 390, height: 844 };
export const computer = { width: 1440, height: 900 };

export const isSafari = (page: Page) => page.context().browser()?.browserType().name() === 'webkit';
// Safari includes links in keyboard navigation with Option-Tab.
export const tabKey = (page: Page) => (isSafari(page) ? 'Alt+' : '') + 'Tab';

// WebKit reports this site's own link preloads as errors when leaving the page cancels them. Chromium does not.
const cancelledPreload = /\/127\.0\.0\.1:\d+\/\S* due to access control checks/;

// Every test fails on a script error or a missing file, unless it expects that HTTP status.
export const test = base.extend<{ allowStatus: (status: number) => void }>({
  allowStatus: [async ({ page }, use) => {
    const errors: string[] = [], allowed: number[] = [];
    const report = (text: string) => { if (!isSafari(page) || !cancelledPreload.test(text)) errors.push(text); };
    page.on('pageerror', error => report(error.message));
    page.on('console', message => { if (message.type() === 'error') report(message.text() + ' ' + message.location().url); });
    await use(status => { allowed.push(status); });
    expect(errors.filter(text => !allowed.some(status => text.includes(`status of ${status}`))), 'errors on the page').toEqual([]);
  }, { auto: true }],
});

/** Opens a page and waits until a chapter's controls work. */
export async function open(page: Page, path: string) {
  const response = await page.goto(at(path));
  if (await page.locator('.chapter-layout').count()) await ready(page);
  return response;
}
export async function ready(page: Page) {
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** The first paragraph below the header: the one being read. Each has its own label in the page. */
export const reading = (page: Page) => page.evaluate(() => {
  const top = document.querySelector('.reader-header')!.getBoundingClientRect().bottom + 16;
  return [...document.querySelectorAll('article p[data-passage-section]')].find(text => text.getBoundingClientRect().bottom > top)?.id;
});

/** Reads on with the wheel and returns the paragraph reached. */
export async function readOn(page: Page, distance = 1500) {
  const before = await reading(page);
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height / 2);
  await page.mouse.wheel(0, distance);
  await expect.poll(() => reading(page)).not.toBe(before);
  await settled(page);
  return (await reading(page))!;
}

/** Waits until scrolling has stopped and the page has had time to save the place. */
export async function settled(page: Page) {
  let last = -1;
  await expect.poll(async () => {
    const now = await page.evaluate(() => window.scrollY), still = now === last;
    last = now;
    return still;
  }).toBe(true);
  await page.waitForTimeout(400);
}

export const place = (chapterId: string, sourceHash: string, headingId: string | null = null) =>
  JSON.stringify({ version: 1, chapterId, headingId, sourceHash });
export const stored = (page: Page, key: string) => page.evaluate(key => localStorage.getItem(key), key);
export const store = (page: Page, values: Record<string, string>) => page.evaluate(values => {
  for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
}, values);
export const savedPlace = async (page: Page, book: BookId = 'work', locale: Locale = 'zh') =>
  JSON.parse(await stored(page, readingKey(book, locale)) ?? 'null') as { chapterId: string; headingId: string | null } | null;

/** Every line of the text is on the screen, with nothing on top of it. */
export async function expectReadable(text: Locator, message?: string) {
  await expect(text, message).toBeInViewport();
  await expect.poll(() => text.evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = [...range.getClientRects()].filter(line => line.width > 1 && line.height > 1);
    return lines.length > 0 && lines.every(line => {
      const seen = document.elementFromPoint(line.left + line.width / 2, line.top + line.height / 2);
      return seen !== null && (element.contains(seen) || seen.contains(element));
    });
  }), message ?? 'the text is on the screen and not covered').toBe(true);
}

export const expectNoSidewaysScroll = (page: Page, message?: string) => expect.poll(() =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), message).toBeLessThanOrEqual(0);

export const largeText = (page: Page, percent = 200) =>
  page.evaluate(size => document.documentElement.style.setProperty('font-size', size + '%', 'important'), percent);

export const byId = (page: Page, id: string) => page.locator(`[id="${id}"]`);
export const fragment = (href: string) => decodeURIComponent(href.split('#')[1] ?? '');
export const pathOf = (href: string | null) => href?.split(/[?#]/)[0];
