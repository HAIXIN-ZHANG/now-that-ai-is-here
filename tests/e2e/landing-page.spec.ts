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
const landing = at('/zh/');
const practiceKey = 'vctw.practice.v1';
const life = previewEditions().find(book => book.bookId === 'life' && book.locale === 'zh')!;
const essay = life.entries.find(entry => entry.slug === 'essay-46')!;
const saved = JSON.stringify({ version: 1, chapterId: essay.slug, headingId: null, sourceHash: essay.sha256 });
const sheets = '-frames*.webp';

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
  }
});

for (const width of [390, 1440]) {
  test(`a link to a section stops just below the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const id of ['read', 'practice', 'updates']) {
      await page.goto('about:blank');
      await page.goto(landing + '#' + id);
      const gap = () => page.locator('#' + id).evaluate(section =>
        section.getBoundingClientRect().top - document.querySelector('.v4-home-bar')!.getBoundingClientRect().bottom);
      await expect.poll(gap, id).toBeLessThanOrEqual(20);
      expect(await gap(), id).toBeGreaterThanOrEqual(0);
    }
  });
}

test('a link to a section shows its title below the header with large text', async ({ page }) => {
  await page.goto(landing);
  // Every machine draws the site's name in its own font, so a much wider name is tried too.
  for (const spacing of ['normal', '.4em']) for (const width of [320, 390, 430, 768, 1440]) for (const size of [150, 175, 200]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(([size, spacing]) => {
      document.documentElement.style.setProperty('font-size', size + '%', 'important');
      document.querySelector<HTMLElement>('.v4-home-brand')!.style.letterSpacing = spacing;
    }, [size, spacing] as const);
    for (const id of ['read', 'practice', 'updates']) {
      const visible = await page.locator('#' + id).evaluate(section => {
        section.scrollIntoView({ behavior: 'instant' });
        const title = section.querySelector('h2')!.getBoundingClientRect();
        return title.top >= document.querySelector('.v4-home-bar')!.getBoundingClientRect().bottom && title.bottom <= window.innerHeight;
      });
      expect(visible, `${id} at ${width}px ${size}%, name spacing ${spacing}`).toBe(true);
    }
  }
});

test('the two words in the title are full-size targets on small phones', async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(landing);
    for (const word of await page.locator('h1 a').all()) expect((await word.boundingBox())!.height, String(width)).toBeGreaterThanOrEqual(44);
  }
});

test('every part arrives as the reader scrolls, and after a jump to the end', async ({ page }) => {
  const waiting = page.locator('[data-arrive="waiting"]');
  const arrived = async () => {
    await expect(waiting).toHaveCount(0);
    await expect.poll(() => page.locator('[data-arrive]').evaluateAll(parts => parts.every(part => getComputedStyle(part).opacity === '1'))).toBe(true);
  };
  await page.goto(landing);
  await expect(waiting).not.toHaveCount(0);
  for (let end = false; !end;) {
    end = await page.evaluate(() => {
      window.scrollBy({ top: window.innerHeight / 2, behavior: 'instant' });
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    });
    await page.waitForTimeout(50);
  }
  await arrived();
  await page.goto('about:blank');
  await page.goto(landing);
  await expect(waiting).not.toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await arrived();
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

// The saved place, as the link and the text beside it give it.
const [chapterFive, chapterNine] = [4, 8].map(i => life.entries[i]);
const [topicOne, topicTwo] = practiceList('git-and-github').topics.map(topic => allPlaces().find(place => place.id === topic.id)!);
const chapterPlace = ({ slug, sha256 }: typeof chapterFive) => JSON.stringify({ version: 1, chapterId: slug, headingId: null, sourceHash: sha256 });
const chapterHref = ({ slug }: { slug: string }) => at(readingRoot('life', 'zh') + slug + '/');
const topicPlace = (last: string) => JSON.stringify({ last, known: [], checked: [] });
const savedLinks = [
  {
    name: 'a book', key: readingKey('life', 'zh'), link: '#start-life', around: '#books [data-edition="life"] .landing-actions', start: '开始阅读', next: '继续阅读',
    startHref: chapterHref(life.entries[0]), first: chapterPlace(chapterFive), second: chapterPlace(chapterNine),
    hrefs: [chapterFive, chapterNine].map(chapterHref), names: [life, life].map(() => '继续阅读 · ' + bookCatalog.life.editions.zh.title), texts: null,
  },
  {
    name: 'practice', key: practiceKey, link: '#practice-next', around: '#practice .landing-place', start: '先看怎么用', next: '接着来',
    startHref: at(howToUsePath), first: topicPlace(topicOne.id), second: topicPlace(topicTwo.id),
    hrefs: [topicOne, topicTwo].map(place => at(place.href)), names: [topicOne, topicTwo].map(place => '接着来 · ' + place.title), texts: [topicOne.title, topicTwo.title],
  },
];

for (const { name, key, link, around, start, next, startHref, first, second, hrefs, names, texts } of savedLinks) {
  const agrees = async (page: Page, i: number) => {
    await expect(page.locator(link)).toHaveText(next);
    await expect(page.locator(link)).toHaveAccessibleName(names[i]);
    await expect(page.locator(link)).toHaveAttribute('href', hrefs[i]);
    if (texts) await expect(page.locator(around)).toContainText(texts[i]);
  };

  test(`${name}: a focused link follows the place saved in another tab`, async ({ page, context }) => {
    await page.goto(landing);
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, first]);
    await page.reload();
    await agrees(page, 0);
    await page.locator(link).focus();
    const other = await context.newPage();
    await other.goto(at('/zh/books/ai-wrote-it/'));
    await other.evaluate(([key, value]) => localStorage.setItem(key, value), [key, second]);
    await agrees(page, 1);
    await expect(page.locator(link)).toBeFocused();
  });

  test(`${name}: a link reached before the saved place arrives stays as it was read out`, async ({ page }) => {
    await page.goto(landing);
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, first]);
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/*.js', async route => { await held; await route.continue(); });
    await page.reload({ waitUntil: 'commit' });
    await page.locator(link).focus();
    release();
    // The parts below the window wait only once the page has its scripts.
    await expect(page.locator('[data-arrive="waiting"]')).not.toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(page.locator(link)).toBeFocused();
    await expect(page.locator(link)).toHaveText(start);
    await expect(page.locator(link)).toHaveAttribute('href', startHref);
    if (texts) await expect(page.locator(around)).toHaveCount(0);
    await page.locator(link).evaluate(element => (element as HTMLElement).blur());
    await agrees(page, 0);
    // The place has been shown once, so focus no longer holds anything back.
    await page.locator(link).focus();
    await agrees(page, 0);
  });
}

test('an outline opened with the pointer closes on Escape', async ({ page }) => {
  await page.goto(landing);
  const toggle = page.locator('#outline-work-button');
  await toggle.click();
  await expect(page.locator('#outline-work')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#outline-work')).toBeHidden();
  await expect(toggle).toBeFocused();
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`an outline that opens below a phone window comes into view, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(landing);
    const toggle = page.locator('#outline-work-button'), panel = page.locator('#outline-work');
    const place = (bottom: number) => toggle.evaluate((button, bottom) =>
      window.scrollBy({ top: button.getBoundingClientRect().bottom - window.innerHeight + bottom, behavior: 'instant' }), bottom);
    const scrolled = () => page.evaluate(() => window.scrollY);
    await place(4);
    const before = await scrolled();
    // Count the steps on the way: a gentle move has several, a reduced one has none.
    // The event of the move above can still be on its way, so leave out the starting place.
    await page.evaluate(before => {
      const tops = new Set<number>();
      Object.assign(window, { tops });
      addEventListener('scroll', () => { if (window.scrollY !== before) tops.add(window.scrollY); });
    }, before);
    await toggle.click();
    await expect.poll(() => panel.evaluate(element => element.getBoundingClientRect().bottom <= window.innerHeight + 1)).toBe(true);
    expect(await scrolled()).toBeGreaterThan(before);
    await expect(toggle).toBeInViewport();
    const steps = await page.evaluate(() => (window as unknown as { tops: Set<number> }).tops.size);
    if (reducedMotion === 'reduce') expect(steps).toBe(1); else expect(steps).toBeGreaterThan(2);
    // With its start already in view, nothing moves.
    await toggle.click();
    await place(300);
    const settled = await scrolled();
    await toggle.click();
    await expect(panel).toBeVisible();
    await page.waitForTimeout(300);
    expect(await scrolled()).toBe(settled);
  });
}

test('the day of an update stays on one line with large text', async ({ page }) => {
  await page.goto(landing);
  for (const width of [320, 390, 768, 1024, 1440]) for (const size of [100, 175, 200]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(size => document.documentElement.style.setProperty('font-size', size + '%', 'important'), size);
    const days = await page.locator('.landing-updates time').evaluateAll(times => times.map(time => {
      const day = time.querySelector('b')!, digits = document.createRange();
      digits.selectNodeContents(day);
      const text = time.parentElement!.querySelector('h3')!.getBoundingClientRect(), box = digits.getBoundingClientRect();
      return { lines: digits.getClientRects().length, fits: box.right <= text.left && box.left >= 0, title: Math.round(text.left) };
    }));
    expect(days.map(day => day.lines), `${width}px ${size}%`).toEqual([1, 1, 1]);
    expect(days.every(day => day.fits), `${width}px ${size}%`).toBe(true);
    expect(new Set(days.map(day => day.title)).size, `${width}px ${size}%`).toBe(1);
  }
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
    const sheet = requested(page, '-frames');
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
    // Focus moves on while the pointer stays: the model stays open.
    await link.hover();
    await page.keyboard.press(tabKey(page));
    await expect(link).not.toBeFocused();
    await page.waitForTimeout(700);
    expect(await opening()).toBeGreaterThan(1000);
    // Closed and at rest, the sharper still takes over.
    await page.mouse.move(2, 2);
    await expect(model(page)).not.toHaveAttribute('data-playing', '');
    expect(sheet.every(url => !url.includes('-phone'))).toBe(true);
  });

  test('a phone loads the small sheets and settles on the still', async ({ page }) => {
    const sheet = requested(page, '-frames');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(landing);
    await page.locator('#practice').scrollIntoViewIfNeeded();
    for (const link of await page.locator('.landing-directions a').all()) await link.scrollIntoViewIfNeeded();
    await expect.poll(() => sheet.length).toBe(practiceDirections().length);
    expect(sheet.every(url => url.endsWith('-frames-phone.webp'))).toBe(true);
    await expect(model(page)).not.toHaveAttribute('data-playing', '');
    await expect(model(page).locator('img')).toHaveCSS('opacity', '1');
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
      const sheet = requested(page, '-frames'), still = requested(page, 'practice-models/web-page.webp');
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
