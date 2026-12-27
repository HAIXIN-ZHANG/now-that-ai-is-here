import { tabKey } from './support/keyboard-input.ts';
import { expect, test, type Page } from '@playwright/test';
import { bookCatalog, readingRoot } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { allPlaces, howToUsePath, listPath, practiceList } from '../../site/content/practice.ts';
import { practiceDirections } from '../../site/content/practice-directions.ts';
import { previewEditions } from '../../site/content/preview-books.ts';
import { publishedLog } from '../../site/content/published-log.ts';
import { readingKey } from '../../site/reading-progress/store.ts';

const at = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH ?? '');
const landing = at('/zh/books/');
const practiceKey = 'vctw.practice.v1';
const life = previewEditions().find(book => book.bookId === 'life' && book.locale === 'zh')!;
const essay = life.entries.find(entry => entry.slug === 'essay-46')!;
const saved = JSON.stringify({ version: 1, chapterId: essay.slug, headingId: null, sourceHash: essay.sha256 });
const sheets = '-frames.webp';

const book = (page: Page, id: string) => page.locator(`#books [data-edition="${id}"]`);
async function openWith(page: Page, storage: Record<string, string>) {
  await page.addInitScript(entries => entries.forEach(([key, value]) => localStorage.setItem(key, value)), Object.entries(storage));
  await page.goto(landing);
}
function requested(page: Page, part: string) {
  const urls: string[] = [];
  page.on('request', request => { if (request.url().includes(part)) urls.push(request.url()); });
  return urls;
}

test('the opening leads to reading and practice, and stories stay unannounced', { tag: '@smoke' }, async ({ page }) => {
  await page.goto(landing);
  await expect(page.locator('h1')).toHaveText('既然 AI 已经来了，慢慢读，动手做。');
  await expect(page.locator('.landing-panel h2')).toHaveText(['慢慢读', '动手做', '最近更新']);
  expect(await page.content()).not.toContain('随便写');
  for (const [name, id] of [['慢慢读', 'read'], ['动手做', 'practice']]) {
    await page.locator('h1').getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    await expect(page.locator(`#${id} h2`)).toBeInViewport();
    // The sticky header leaves the heading in view.
    const [heading, header] = await Promise.all([page.locator(`#${id} h2`), page.locator('.v4-home-bar')].map(part => part.boundingBox()));
    expect(heading!.y).toBeGreaterThan(header!.y + header!.height);
  }
});

test('six directions show the counts of the build and link to their lists', async ({ page }) => {
  await page.goto(landing);
  const links = page.locator('.landing-directions a');
  const directions = practiceDirections();
  await expect(links).toHaveCount(directions.length);
  for (const [i, { name, note, count, href }] of directions.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', at(href));
    await expect(links.nth(i)).toHaveAccessibleName([name, note, count].join(' '));
  }
  const actions = page.locator('#practice .landing-actions a');
  await expect(actions).toHaveText(['先看怎么用', '所有清单 ›']);
  expect(await actions.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual([at(howToUsePath), at('/zh/practice/')]);
});

test('a returning reader gets the saved place on the card and on its book', async ({ page }) => {
  await openWith(page, { [readingKey('life', 'zh')]: saved });
  const card = page.locator('.landing-opening .resume-card');
  await expect(card).toContainText(essay.title);
  const main = book(page, 'life').locator('.landing-primary');
  await expect(main).toHaveText('继续阅读');
  expect((await main.getAttribute('href'))?.split('#')[0]).toBe(at(`${readingRoot('life', 'zh')}${essay.slug}/`));
  for (const id of ['work', 'guide']) await expect(book(page, id).locator('.landing-primary')).toHaveText('开始阅读');
  await expect(page.getByRole('link', { name: /^从头读/ })).toHaveCount(0);
  await main.click();
  await expect(page.locator('article')).toHaveAttribute('data-chapter-id', essay.slug);
});

test('a changed chapter says so beside its button', async ({ page }) => {
  await openWith(page, { [readingKey('life', 'zh')]: JSON.stringify({ ...JSON.parse(saved), sourceHash: '0'.repeat(64) }) });
  await expect(book(page, 'life').locator('.landing-primary')).toHaveText('从本章开头读起');
  await expect(book(page, 'life').locator('.landing-actions')).toContainText('章节或小节内容已更新');
});

test('a returning learner goes on with the next topic and can still see every list', async ({ page }) => {
  const [first, second] = practiceList('git-and-github').topics;
  const place = (id: string) => allPlaces().find(item => item.id === id)!;
  await openWith(page, { [practiceKey]: JSON.stringify({ last: first.id, known: [], checked: [] }) });
  const section = page.locator('#practice'), next = section.locator('.primary-action');
  await expect(section.locator('.landing-place small')).toHaveText('上次做到 · ' + place(first.id).place);
  await expect(section.locator('.landing-place strong')).toHaveText(first.title);
  await expect(next).toHaveText('接着来');
  await expect(next).toHaveAttribute('href', at(place(first.id).href));
  await expect(section.locator('.landing-more')).toHaveAttribute('href', at('/zh/practice/'));

  await page.addInitScript(([key, id]) => localStorage.setItem(key, JSON.stringify({ last: id, known: [id], checked: [] })), [practiceKey, first.id]);
  await page.reload();
  await expect(section.locator('.landing-place small')).toHaveText('接下来 · ' + place(second.id).place);
  await expect(next).toHaveAttribute('href', at(place(second.id).href));
  expect(place(second.id).href.startsWith(listPath('git-and-github'))).toBe(true);
});

for (const width of [390, 1440]) {
  test(`an outline opens in place by keyboard at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(landing);
    const work = book(page, 'work'), toggle = work.getByRole('button', { name: '目录' }), outline = work.locator('.shelf-outline');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(outline).toBeVisible();
    const box = async (part: ReturnType<Page['locator']>) => (await part.boundingBox())!;
    const [panel, own, guide, shelf] = await Promise.all([outline, work.locator('.landing-book'), book(page, 'guide').locator('.landing-book'), page.locator('#books')].map(box));
    expect(panel.y).toBeGreaterThanOrEqual(own.y + own.height);
    expect(panel.width).toBeCloseTo(shelf.width, 0);
    // Below the whole row on wide screens, directly below its own book on phones.
    if (width === 1440) expect(panel.y).toBeGreaterThanOrEqual(guide.y + guide.height);
    else expect(panel.y + panel.height).toBeLessThanOrEqual(guide.y);
    await outline.locator('a').first().focus();
    await page.keyboard.press('Escape');
    await expect(outline).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.press('Enter');
    await outline.getByRole('button', { name: '收起' }).press('Enter');
    await expect(outline).toBeHidden();
    await expect(toggle).toBeFocused();
  });
}

for (const [width, size] of [[320, 100], [390, 100], [390, 150], [390, 200], [1440, 100]]) {
  test(`a long outline shows part of its next row at ${width}px and ${size}% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(landing);
    await page.addStyleTag({ content: `html { font-size: ${size}% !important; }` });
    const names = new Set<string | null>();
    for (const id of ['work', 'life', 'guide'] as const) {
      const toggle = book(page, id).getByRole('button', { name: '目录 · ' + bookCatalog[id].editions.zh.title, exact: true });
      names.add(await toggle.getAttribute('aria-label'));
      await toggle.click();
      // The end of the box crosses the first line of a row, unless the whole outline fits.
      await expect.poll(() => book(page, id).locator('.shelf-outline > div:last-child').evaluate(list => {
        if (list.scrollHeight <= list.clientHeight) return true;
        const end = list.getBoundingClientRect().bottom;
        const row = [...list.children].find(child => child.getBoundingClientRect().bottom > end + .5)!;
        const text = document.createRange();
        text.selectNodeContents([...row.childNodes].find(node => node.nodeType === Node.TEXT_NODE)!);
        const line = text.getClientRects()[0];
        const seen = (end - line.top) / line.height;
        return seen > .25 && seen < .75;
      })).toBe(true);
    }
    expect(names.size).toBe(3);
  });
}

test('each book has one update row, newest first, and its own log', async ({ page }) => {
  await page.goto(landing);
  const logs = (['work', 'life', 'guide'] as const).map(bookId => publishedLog({ bookId, locale: 'zh' }));
  const newest = logs.map(({ days }) => ({ date: days[0].date, ...days[0].updates[0] }))
    .sort((a, b) => Date.parse(b.changedAt) - Date.parse(a.changedAt));
  const rows = page.locator('.landing-updates a');
  await expect(rows).toHaveCount(3);
  for (const [i, { bookId, date, href, title, sentence }] of newest.entries()) {
    const row = rows.nth(i);
    await expect(row).toHaveAttribute('href', at(href));
    await expect(row.locator('time')).toHaveAttribute('datetime', date);
    await expect(row.locator('img')).toHaveAttribute('data-book', bookId);
    await expect(row.locator('h3')).toHaveText(title);
    await expect(row.locator('p')).toHaveText(sentence);
  }
  const quiet = page.locator('[data-links="logs"] a');
  await expect(quiet).toHaveText(['第一册更新', '第二册更新', '制作指南更新']);
  expect(await quiet.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(logs.map(log => at(log.route)));
});

test.describe('models', () => {
  const model = (page: Page) => page.locator('.landing-model').nth(1);
  const picture = (page: Page) => model(page).evaluate(element => {
    const copy = document.createElement('canvas');
    Object.assign(copy, { width: 56, height: 50 });
    const pen = copy.getContext('2d')!;
    pen.drawImage(element.querySelector('canvas')!, 0, 0, 56, 50);
    return [...pen.getImageData(0, 0, 56, 50).data];
  });
  const difference = (a: number[], b: number[]) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0);
  // The settle starts 420 ms after arrival, so compare across a longer pause.
  const still = async (page: Page) => {
    const before = await picture(page);
    await page.waitForTimeout(700);
    return difference(before, await picture(page)) === 0;
  };

  test('sheets load near the section, settle closed, and open for mouse and keyboard', async ({ page }) => {
    const sheet = requested(page, sheets);
    await page.goto(landing);
    await page.waitForLoadState('networkidle');
    expect(sheet).toEqual([]);
    // Just below the window the sheet arrives, open. In view it settles closed.
    await model(page).evaluate(element => window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight - 100, behavior: 'instant' }));
    await expect(model(page)).toHaveAttribute('data-playing', '');
    const start = await picture(page);
    await model(page).scrollIntoViewIfNeeded();
    await expect.poll(() => still(page)).toBe(true);
    const closed = await picture(page), opening = async () => difference(await picture(page), closed);
    expect(difference(start, closed)).toBeGreaterThan(1000);
    const link = page.locator('.landing-directions a').nth(1);
    await link.hover();
    await expect.poll(() => opening()).toBeGreaterThan(1000);
    await page.mouse.move(2, 2);
    await expect.poll(() => opening()).toBe(0);
    await page.locator('.landing-directions a').first().focus();
    await page.keyboard.press(tabKey(page));
    await expect(link).toBeFocused();
    await expect.poll(() => opening()).toBeGreaterThan(1000);
  });

  test('a missing sheet leaves the still image', async ({ page }) => {
    await page.route('**/*' + sheets, route => route.abort());
    await page.goto(landing);
    await model(page).scrollIntoViewIfNeeded();
    await page.locator('.landing-directions a').nth(1).hover();
    await page.waitForTimeout(500);
    await expect(model(page)).not.toHaveAttribute('data-playing', '');
    await expect(model(page).locator('img')).toHaveCSS('opacity', '1');
  });

  for (const quiet of ['reduced motion', 'Save-Data']) {
    test(`${quiet} keeps the stills and never asks for a sheet`, async ({ page }) => {
      const sheet = requested(page, sheets), still = requested(page, 'practice-models/web-page.webp');
      if (quiet === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
      else await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
      await page.goto(landing);
      await model(page).scrollIntoViewIfNeeded();
      await page.locator('.landing-directions a').nth(1).hover();
      await expect.poll(() => still.length).toBeGreaterThan(0);
      await page.locator('#updates').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      expect(sheet).toEqual([]);
      if (quiet === 'reduced motion') await expect(page.locator('[data-arrive="waiting"]')).toHaveCount(0);
    });
  }
});

test('no width scrolls sideways, saved place or not, light or dark', async ({ page }) => {
  await openWith(page, { [readingKey('life', 'zh')]: saved });
  for (const colorScheme of ['light', 'dark'] as const) for (const width of [320, 390, 768, 1024, 1440]) {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 844 });
    const extra = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await extra(), `${width}px ${colorScheme}`).toBeLessThanOrEqual(0);
    await page.evaluate(() => document.documentElement.style.setProperty('font-size', '200%', 'important'));
    expect(await extra(), `${width}px ${colorScheme} at twice the text size`).toBeLessThanOrEqual(0);
    await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
  }
});

test('everything is there without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto(landing);
    for (const part of await page.locator('[data-arrive]').all()) await expect(part).toHaveCSS('opacity', '1');
    await expect(page.locator('.landing-primary')).toHaveText(['开始阅读', '开始阅读', '开始阅读']);
    await expect(book(page, 'work').getByRole('link', { name: '目录' })).toHaveAttribute('href', at('/zh/read/'));
    await expect(page.locator('.landing-directions img').first()).toBeVisible();
    await expect(book(page, 'guide').locator('h3 a')).toHaveAttribute('href', at(bookCatalog.guide.editions.zh.home));
  } finally { await page.close(); }
});
