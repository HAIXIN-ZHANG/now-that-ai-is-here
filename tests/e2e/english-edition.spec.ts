import { site } from '../../site/config/site.ts';
import { englishEditions, englishStatus, hasEnglishEdition, originalEnglishPath, revisedEnglish } from '../../site/content/english-edition.ts';
import { test, expect, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { bookSelectionPath, getMessages, localePath } from '../../site/config/i18n.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { chapterManifest, chapterNumber, chapterPath } from '../../site/content/manifest.ts';
import { englishReadingKey } from '../../site/reading-progress/store.ts';
import { readingStorageKey } from '../../site/reading-progress/model.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { localEnglishPairs } from '../../site/content/local-english-pairs.ts';
import { bookCatalog } from '../../site/config/books.ts';

declare global { interface Window { __shelfDocument: boolean } }

const at = (pathname: string) => withBasePath(pathname, process.env.NEXT_PUBLIC_BASE_PATH);
const english = getMessages('en');
const chinese = getMessages('zh');
const englishChapters = chapterManifest.filter(chapter => hasEnglishEdition(chapter.id));
const ai = localEntries.find(chapter => chapter.id === 'P810')!;
const browserChapter = chapterManifest.find(chapter => chapter.id === 'F01')!;
const section = '回到那句确认';
const savedPosition = JSON.stringify({ version: 1, chapterId: ai.id, headingId: section, sourceHash: ai.sha256 });
const getProgress = (page: Page) => page.evaluate(key => window.localStorage.getItem(key), readingStorageKey);
const setProgress = (page: Page, value: string|null) => page.evaluate(({ key, value }) => {
  if (value === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}, { key: readingStorageKey, value });
const aiSection = chapterPath(ai) + '#' + encodeURIComponent(section);

test('fresh English reading stays in the edition through every ordered chapter and the closing', async ({ page }, testInfo) => {
  expect(englishChapters.map(chapter => chapterNumber(chapter) ?? chapter.id))
    .toEqual(['opening', ...Array.from({ length: 49 }, (_, index) => index + 1), 'closing']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(at('/'));
  await page.locator('.v4-home-primary').click();
  for (const [index, chapter] of englishChapters.entries()) {
    const edition = localEnglishPairs.find(pair => pair.id === chapter.id);
    const revised = revisedEnglish(chapter.id);
    const title = revised?.title ?? english.chapterLabels[chapter.id];
    const original = page.locator('.chapter-language-native');
    const article = page.locator('main article');
    await expect(page).toHaveURL(new URL(at(chapterPath(chapter, 'en')), page.url()).href);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(`${title} | ${english.title}`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', `${(english.chapterBenefits[chapter.id] ?? revised?.title ?? chapter.title)} ${englishStatus(chapter.id)}.`);
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(title);
    expect(edition).toBeDefined();
    await expect(article).toHaveAttribute('data-chapter-id', chapter.id);
    await expect(article).toHaveAttribute('data-source-sha256', edition!.sha256);
    await expect(article).not.toHaveAttribute('data-chapter-overview');
    expect(localEntries.find(entry => entry.id === chapter.id)?.sha256).toBe(edition!.chineseSha256);
    await expect(original).toHaveAttribute('href', at(chapterPath(chapter)));
    await expect(original).toHaveAttribute('hreflang', 'zh');
    const adjacent = page.locator('nav.chapter-pagination');
    const previous = englishChapters[index - 1];
    if (previous) await expect(adjacent.locator('[rel="prev"]')).toHaveAttribute('href', at(chapterPath(previous, 'en')));
    else await expect(adjacent.locator('[rel="prev"]')).toHaveCount(0);
    const next = englishChapters[index + 1];
    if (next) {
      const forward = adjacent.locator('[rel="next"]');
      await expect(forward).toHaveAttribute('href', at(chapterPath(next, 'en')));
      await forward.click();
    } else {
      await expect(adjacent.locator('[rel="next"]')).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath('english-closing-390.png') });
      await adjacent.getByRole('link', { name: /Browse chapters/ }).click();
      await expect(page).toHaveURL(new URL(at('/read/'), page.url()).href);
    }
  }
  expect(await getProgress(page)).toBeNull();
  for (const chapter of [englishChapters[0], browserChapter]) {
    const originalEdition = englishEditions[chapter.id];
    const revised = localEnglishPairs.find(pair => pair.id === chapter.id)!;
    const route = originalEnglishPath(chapter.slug);
    await page.goto(at(route));
    const article = page.locator('main article');
    await expect(article).toHaveAttribute('data-source-sha256', originalEdition.sha256!);
    await expect(article).not.toHaveAttribute('data-source-sha256', revised.sha256);
    const comparison = page.getByRole('link', { name: 'Read the original Chinese', exact: true });
    const originalChinese = chapterPath({ ...chapter, archived: true });
    await expect(comparison).toHaveAttribute('href', at(originalChinese));
    await expect(comparison).toHaveAttribute('hreflang', 'zh');
    await comparison.click();
    await expect(page).toHaveURL(new URL(at(originalChinese), page.url()).href);
    await expect(page.locator('main article')).toHaveAttribute('data-source-sha256', chapter.sha256);
    expect(await getProgress(page)).toBeNull();
  }
});

test('counterpart and stale English resume start at the chapter top while retaining Chinese progress', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.goto(at(aiSection));
  await setProgress(page, savedPosition);
  await page.getByRole('button', { name: 'EN · 阅读语言', exact: true }).click();
  const toEnglish = page.getByRole('dialog', { name: '阅读语言' }).getByRole('link', { name: /英文全文/ });
  await expect(toEnglish).toHaveAttribute('href', at(chapterPath(ai, 'en')));
  await toEnglish.click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai, 'en')), page.url()).href);
  expect(await getProgress(page)).toBe(savedPosition);

  await page.locator('.chapter-language-trigger').click();
  const toChinese = page.getByRole('dialog').getByRole('link', { name: /Read the paired Chinese chapter/ });
  await expect(toChinese).toHaveAttribute('hreflang', 'zh');
  await expect(toChinese).toHaveAttribute('href', at(chapterPath(ai)));
  await toChinese.click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai)), page.url()).href);
  expect(await getProgress(page)).toBe(savedPosition);

  const stale = JSON.stringify({ version: 1, chapterId: ai.id, headingId: 'a-former-heading', sourceHash: 'a'.repeat(64) });
  await page.evaluate(({ key, value }) => window.localStorage.setItem(key, value), { key: englishReadingKey, value: stale });
  await page.goto(at('/read/'));
  const resume = page.locator('.continue-reading');
  await expect(resume).toContainText(revisedEnglish(ai.id)!.title);
  await expect(resume).toContainText(english.continueReading.fallback);
  expect(await resume.ariaSnapshot()).not.toMatch(/\p{Script=Han}/u);
  const restart = resume.getByRole('link', { name: new RegExp('^' + english.continueReading.restart + ' · Chapter \\d+ ' + RegExp.escape(revisedEnglish(ai.id)!.title + ' ' + english.continueReading.fallback) + '$') });
  await expect(restart).toHaveAttribute('href', at(chapterPath(ai, 'en')));
  await restart.click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai, 'en')), page.url()).href);
  await page.locator('.chapter-language-trigger').click();
  await page.getByRole('dialog').getByRole('link', { name: /Read the paired Chinese chapter/ }).click();
  await expect(page).toHaveURL(new URL(at(chapterPath(ai)), page.url()).href);
  expect(await getProgress(page)).toBe(savedPosition);
});

async function expectBookChoices(page: Page, locale: 'en' | 'zh') {
  await expect(page).toHaveURL(new URL(at(bookSelectionPath(locale)), page.url()).href);
  await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
  const shelf = page.locator('#books');
  const cards = shelf.getByRole('listitem');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toHaveAttribute('data-book-state', 'readable');
  const beta = locale === 'zh';
  await expect(cards.nth(1)).toHaveAttribute('data-book-state', 'readable');
  await expect(cards.nth(2)).toHaveAttribute('data-book-state', beta ? 'readable' : 'not-yet-readable');
  await expect(shelf.locator('h3 a')).toHaveCount(beta ? 3 : 2);
  await expect(shelf.locator('.entry-actions')).toHaveCount(beta ? 3 : 2);
  const work = cards.nth(0);
  const life = cards.nth(1);
  const guide = cards.nth(2);
  const scope = 'small:not(.entry-place)';
  await expect(work.locator('h3 a')).toHaveAttribute('aria-current', 'page');
  await expect(work.locator('h3 a')).toHaveAttribute('href', at(localePath(locale)));
  await expect(work.locator('h3')).toHaveText(bookCatalog.work.editions[locale].title);
  await expect(work.locator(scope)).toHaveText(locale === 'en' ? 'Volume I · 49 chapters' : '第一册 · 全本 49 章');
  await expect(life.locator('h3 a')).toHaveAttribute('href', at(localePath(locale, 'books/everyday-life/')));
  await expect(life.locator('h3')).toHaveText(bookCatalog.life.editions[locale].title);
  await expect(life.locator(scope)).toHaveText(locale === 'en' ? 'Volume II · 52 essays · Beta' : '第二册 · 试读版 52 篇');
  await expect(guide.locator('h3')).toHaveText(locale === 'en'
    ? 'Leave It to the Agents. I’m Going Fishing.' : '活交给 AI，我去钓会儿鱼');
  await expect(guide.locator(scope)).toHaveText(beta ? '制作指南 · 序、19 章与尾声' : 'Guide · No English edition yet');
  await expect(guide.getByRole('link')).toHaveCount(beta ? 2 : 0);
  for (const card of [work, life, guide]) {
    await expect(card).toBeInViewport({ ratio: 1 });
    await expect(card.locator('h3')).toBeInViewport({ ratio: 1 });
    await expect(card.locator(scope)).toBeInViewport({ ratio: 1 });
  }
  return { life };
}

for (const locale of ['en', 'zh'] as const) for (const width of [320, 390]) {
  test(`first Books click exposes all three titles and statuses at ${width}px in ${locale}, with and without progress`, { tag: width === 390 ? '@local' : [] }, async ({ page }, testInfo) => {
    const messages = getMessages(locale);
    const companion = at(localePath(locale, 'books/everyday-life/'));
    const chapter = at(locale === 'en' ? chapterPath(browserChapter, 'en') : aiSection);
    const books = () => page.getByRole('link', { name: messages.books, exact: true });
    await page.setViewportSize({ width, height: 760 });

    for (const progress of [null, savedPosition]) {
      await page.goto(at(bookSelectionPath(locale)));
      await setProgress(page, progress);
      const { life } = await expectBookChoices(page, locale);
      await life.locator('h3 a').click();
      await expect(page).toHaveURL(new URL(companion, page.url()).href);
      await expect(page.getByRole('link', { name: messages.switchLabel, exact: true })).toHaveAttribute('href',
        at(localePath(locale === 'en' ? 'zh' : 'en', 'books/everyday-life/')));
      const backToBooks = page.getByRole('link', { name: `${site.name[locale]} · ${messages.books}`, exact: true });
      await expect(backToBooks).toBeInViewport();
      const others = page.locator('#books');
      expect(await others.locator('li').evaluateAll(items => items.map(item => item.getAttribute('data-edition')))).toEqual(['work', 'guide']);
      await expect(others.locator('a[aria-current]')).toHaveCount(0);
      await backToBooks.click();
      await expect(page).toHaveURL(new URL(at(localePath(locale, 'books/')), page.url()).href);
      await expect(page.locator('#books > ul > li')).toHaveCount(3);
      await page.goBack();
      await expect(page).toHaveURL(new URL(companion, page.url()).href);
      expect(await getProgress(page)).toBe(progress);

      await page.goto(chapter);
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await expect(page.locator('dialog[data-sheet="contents"]')).not.toHaveAttribute('open', '');
      if (locale === 'zh') {
        await expect(page.locator(`[id="${section}"]`)).toBeInViewport();
      }
      await expect(books()).toHaveCount(1);
      await expect(books()).toBeInViewport();
      await books().click();
      await expectBookChoices(page, locale);
      const bounds = await page.locator('#books li').evaluateAll(elements => elements.map(element => {
        const box = element.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom };
      }));
      await writeFile(testInfo.outputPath(`books-${locale}-${width}-${progress ? 'saved' : 'fresh'}.json`), JSON.stringify(bounds));
      await page.screenshot({ path: testInfo.outputPath(`books-${locale}-${width}-${progress ? 'saved' : 'fresh'}.png`) });
      await page.goBack();
      await expect(page).toHaveURL(new URL(chapter, page.url()).href);
      if (locale === 'zh') await expect(page.locator(`[id="${section}"]`)).toBeInViewport();
      expect(await getProgress(page)).toBe(progress);
    }
  });
}

test('a returning reader who opens the shelf directly sees its title and first book', async ({ page }) => {
  await page.goto(at('/zh/'));
  await setProgress(page, savedPosition);
  for (const [width, height] of [[390, 760], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto('about:blank');
    await page.goto(at(bookSelectionPath('zh')));
    // Saved progress replaces the first-visit introduction with a shorter one after the page lands.
    await expect(page.locator('.v4-home-hero')).toHaveAttribute('data-returning', 'true');
    const shelf = page.locator('#books');
    await expect(shelf.getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
    await expect(shelf.getByRole('listitem').first()).toBeInViewport({ ratio: 1 });
    // A later change above the shelf must not pull back a reader who has moved on.
    await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.locator('.v4-home-hero').evaluate(element => { element.style.paddingBottom = '90px'; });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await page.evaluate(() => window.scrollY)).toBe(200);
  }
});

test('reload and Back return a reader of the shelf page to the same place', async ({ page }) => {
  await page.goto(at('/zh/'));
  await setProgress(page, savedPosition);
  await page.setViewportSize({ width: 390, height: 760 });
  const shelf = page.locator('#books');
  const fromTop = async () => Math.round((await shelf.boundingBox())!.y);
  const settled = async () => {
    await expect(page.locator('.v4-home-hero')).toHaveAttribute('data-returning', 'true');
    // Long enough to outlast the late restoration in WebKit and the saved-place delay.
    await page.waitForTimeout(300);
  };
  for (const move of [0, -300, 260]) {
    await page.goto('about:blank');
    await page.goto(at(bookSelectionPath('zh')));
    await settled();
    await page.evaluate(top => window.scrollBy({ top, behavior: 'instant' }), move);
    await page.waitForTimeout(300);
    const place = await fromTop();
    await page.reload();
    await settled();
    expect(Math.abs(await fromTop() - place), `reload after ${move}`).toBeLessThanOrEqual(2);
    await page.goto(at(aiSection));
    await page.goBack();
    await settled();
    expect(Math.abs(await fromTop() - place), `Back after ${move}`).toBeLessThanOrEqual(2);
  }
  // A reader who acts at once is not held in the old place.
  await page.reload();
  await expect(page.locator('.v4-home-hero')).toHaveAttribute('data-returning', 'true');
  await page.keyboard.press('Home');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.locator('.v4-home-hero').evaluate(element => { element.style.paddingBottom = '90px'; });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('Back returns a shelf reader who followed a link right after scrolling', async ({ page }) => {
  await page.goto(at('/zh/'));
  await setProgress(page, savedPosition);
  await page.setViewportSize({ width: 390, height: 760 });
  for (const move of [-300, 260]) {
    await page.goto('about:blank');
    await page.goto(at(bookSelectionPath('zh')));
    await expect(page.locator('.v4-home-hero')).toHaveAttribute('data-returning', 'true');
    // The landing itself has been saved by now, so only the last scroll is at stake.
    await page.waitForTimeout(300);
    // Scroll and click inside the page: a round trip from the test would outlast the saving delay.
    const place = await page.evaluate(async top => {
      window.__shelfDocument = true;
      window.scrollBy({ top, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const y = window.scrollY;
      document.querySelector<HTMLAnchorElement>('.v4-home-practice')!.click();
      return y;
    }, move);
    await expect(page).toHaveURL(at('/zh/practice/'));
    // Only a navigation within the same document skips pagehide.
    expect(await page.evaluate(() => window.__shelfDocument)).toBe(true);
    await page.goBack();
    await expect(page.locator('.v4-home-hero')).toHaveAttribute('data-returning', 'true');
    await page.waitForTimeout(300);
    expect(Math.abs(await page.evaluate(() => window.scrollY) - place), `Back after ${move}`).toBeLessThanOrEqual(2);
  }
});

test('desktop chapter headers offer one same-language Books action and Back returns to the chapter', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  for (const locale of ['en', 'zh'] as const) {
    const chapter = at(locale === 'en' ? chapterPath(browserChapter, 'en') : aiSection);
    await page.goto(chapter);
    const books = page.getByRole('link', { name: getMessages(locale).books, exact: true });
    await expect(books).toHaveCount(1);
    await expect(books).toBeInViewport();
    await books.click();
    await expectBookChoices(page, locale);
    await page.goBack();
    await expect(page).toHaveURL(new URL(chapter, page.url()).href);
  }
});

for (const [width, shared] of [[320, true], [1280, true], [320, false]] as const) {
  test(`Back restores the visible passage after scrolling at ${width}px ${shared ? 'from a shared heading' : 'without a fragment'}`, async ({ page }, testInfo) => {
    const headingId = '顺着一个名字往后走';
    const route = at(chapterPath(ai) + (shared ? '#' + encodeURIComponent(headingId) : ''));
    await page.setViewportSize({ width, height: 760 });
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator(shared ? `[id="${headingId}"]` : 'article h1')).toBeInViewport({ ratio: 1 });
    const passage = () => page.evaluate(() => {
      const readableTop = Math.max(0, ...[...document.querySelectorAll('.reader-header')]
        .filter(element => window.getComputedStyle(element).position === 'sticky').map(element => element.getBoundingClientRect().bottom));
      const paragraphs = [...document.querySelectorAll('article > p')];
      const index = paragraphs.findIndex(element => element.getBoundingClientRect().bottom > readableTop + 16);
      return { index, offset: index < 0 ? null : paragraphs[index].getBoundingClientRect().top - readableTop, y: window.scrollY };
    });
    const start = await passage();
    await page.mouse.move(width / 2, 500);
    await page.mouse.wheel(0, 1750);
    await expect.poll(async () => (await passage()).index).toBeGreaterThan(start.index + 2);
    await expect.poll(async () => JSON.parse((await getProgress(page))!)?.chapterId).toBe(ai.id);
    const before = await passage();
    const progress = await getProgress(page);
    const books = page.getByRole('link', { name: chinese.books, exact: true });
    await expect(books).toBeInViewport();
    await books.click();
    await expectBookChoices(page, 'zh');
    await page.goBack();
    await expect(page).toHaveURL(new URL(route, page.url()).href);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.evaluate(() => new Promise<number>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))));
    const after = await passage();
    const measurement = testInfo.outputPath('paragraph-before-and-after-back.json');
    await writeFile(measurement, JSON.stringify({ start, before, after }));
    await testInfo.attach('paragraph-before-and-after-back', { path: measurement, contentType: 'application/json' });
    expect(after.index).toBe(before.index);
    expect(Math.abs(after.offset! - before.offset!)).toBeLessThanOrEqual(1);
    expect(await getProgress(page)).toBe(progress);
  });
}

test('landing pages switch editions by direct document navigation without racing route prefetch', { tag: '@smoke' }, async ({ page }) => {
  const documents: string[] = [], speculative: string[] = [], errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const url = new URL(request.url());
    if (request.isNavigationRequest()) documents.push(url.pathname);
    if (url.searchParams.has('_rsc') || request.method() === 'HEAD') speculative.push(url.pathname);
  });

  for (const path of ['/', '/read/', '/books/everyday-life/']) {
    const chinese = at('/zh' + path), english = at(path);
    await page.goto(chinese);
    for (const [lang, target] of [['en', english], ['zh', chinese]] as const) {
      const link = page.locator(`.v4-home-bar a[hreflang="${lang}"]:visible`);
      await expect(link).toHaveAttribute('href', target);
      await link.click();
      await expect(page).toHaveURL(target);
      await expect(page.locator('html')).toHaveAttribute('lang', getMessages(lang).lang);
      await expect(page.locator('main h1').first()).toBeVisible();
    }
    expect(documents.splice(0)).toEqual([chinese, english, chinese]);
  }
  expect(speculative).toEqual([]);
  expect(errors).toEqual([]);
});
