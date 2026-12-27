import { expect, test, type Page } from '@playwright/test';
import { bookCatalog } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { bookSelectionPath, getMessages, localePath } from '../../site/config/i18n.ts';
import { homeText } from '../../site/config/page-metadata.ts';
import { site } from '../../site/config/site.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { chapterPath } from '../../site/content/manifest.ts';
import liveStorage from './live-storage.json' with { type: 'json' };

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, prefix);
const work = { zh: '/zh/books/ai-wrote-it/', en: '/books/ai-wrote-it/' };
const front = { zh: '/zh/', en: '/' };
const other = { zh: 'en', en: 'zh' } as const;
const here = (page: Page) => { const { pathname, hash } = new URL(page.url()); return pathname + decodeURIComponent(hash); };
const volumeOne = (page: Page) => page.locator('#books [data-edition="work"] :is(h2, h3) a');

for (const locale of ['zh', 'en'] as const) {
  test(`the ${locale} project home opens at the main address, and Volume I at its own`, { tag: '@smoke' }, async ({ page }) => {
    const canonical = page.locator('link[rel="canonical"]');
    const publicFront = site.publicOrigin + withBasePath(front[locale], site.publicBasePath);
    for (const route of [front[locale], front[locale] + 'books/']) {
      await page.goto(at(route));
      await expect(page).toHaveTitle(homeText[locale].title);
      await expect(canonical).toHaveAttribute('href', publicFront);
      await expect(volumeOne(page)).toHaveAttribute('href', at(work[locale]));
      // Following the switch from either address never leads back to the old one.
      const change = page.locator('.v4-home-bar a[hreflang]');
      await expect(change).toHaveAttribute('href', at(front[other[locale]]));
      expect(here(page)).toBe(at(route));
    }
    await volumeOne(page).click();
    await expect(page).toHaveURL(at(work[locale]));
    await expect(page.locator('#book-title')).toHaveText(bookCatalog.work.editions[locale].title);
    await expect(page.locator('.v4-home-bar a[hreflang]')).toHaveAttribute('href', at(work[other[locale]]));
    await page.locator('.v4-home-brand').click();
    await expect(page).toHaveURL(at(front[locale]));
  });
}

test('links saved from the earlier home pages still land on what they named', async ({ page }) => {
  const links: [saved: string, opens: string][] = [
    ['/zh/#books', '/zh/#books'], ['/#books', '/#books'], ['/zh/books/#books', '/zh/books/#books'],
    ['/zh/#read', '/zh/#read'], ['/zh/#practice', '/zh/#practice'], ['/zh/books/#read', '/zh/books/#read'],
    ['/zh/books/#practice', '/zh/books/#practice'], ['/zh/#practice-title', '/zh/#practice-title'],
    ...['reading-routes', 'reading-routes-heading', 'book-title', 'v4-books-title']
      .flatMap(id => (['zh', 'en'] as const).map((locale): [string, string] => [front[locale] + '#' + id, work[locale] + '#' + id])),
    ['/#start-reading', '/books/ai-wrote-it/#start-reading'],
  ];
  const documents: string[] = [];
  page.on('request', request => { if (request.isNavigationRequest()) documents.push(request.url()); });
  for (const [saved, opens] of links) {
    await page.goto('about:blank');
    documents.length = 0;
    await page.goto(at(saved));
    await expect.poll(() => here(page), saved).toBe(at(opens));
    await expect(page.locator('#' + opens.split('#')[1]), saved).toBeInViewport();
    expect(documents.length, saved).toBe(saved === opens ? 1 : 2);
  }
  // The home page passed the reader on, so Back leaves both pages instead of returning to the same link.
  await page.goBack();
  await expect(page).toHaveURL('about:blank');
});

test('an address edited in an open tab, or carrying a query, still reaches the section it names', async ({ page }) => {
  for (const locale of ['zh', 'en'] as const) {
    await page.goto(at(front[locale]) + '?from=friend');
    await expect(page.locator('#books')).toBeVisible();
    await page.evaluate(() => { location.hash = '#books'; });
    await expect(page.locator('#books')).toBeInViewport();
    expect(page.url()).toContain(at(front[locale]) + '?from=friend#books');
    await page.evaluate(() => { location.hash = '#reading-routes'; });
    await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === at(work[locale]) + '?from=friend#reading-routes');
    await expect(page.locator('#reading-routes')).toBeInViewport();
  }
});

test('a page without a translation says that its language link opens a home page', async ({ page }) => {
  for (const [route, home, header, footer] of [
    ['/zh/practice/', '/', 'EN · 打开英文首页', 'English · 打开英文首页'],
    ['/zh/practice/course-signup/git-01-first-commit/', '/', 'EN · 打开英文首页', 'English · 打开英文首页'],
    ['/zh/nowhere/', '/', 'EN · 打开英文首页', 'English · 打开英文首页'],
    ['/books/nowhere/', '/zh/', '中文 · Open the Chinese home page', '中文 · Open the Chinese home page'],
  ] as const) {
    await page.goto(at(route));
    const control = page.locator('.v4-home-bar a[hreflang]');
    await expect(control, route).toHaveAccessibleName(header);
    await expect(control, route).toHaveAttribute('href', at(home));
    const link = page.locator('footer a[hreflang]');
    await expect(link, route).toHaveAttribute('aria-label', footer);
    await expect(link, route).toHaveAttribute('href', at(home));
  }
  // A page with a translation keeps the plain name.
  await page.goto(at('/zh/'));
  await expect(page.locator('.v4-home-bar a[hreflang]')).toHaveAccessibleName(getMessages('zh').switchLabel);
});

test('a direction says how many topics it has and how many can be opened, as the home page does', async ({ page }) => {
  await page.goto(at('/zh/'));
  const count = await page.locator('#practice a[href$="/practice/backend-node/"]').innerText();
  const open = /(\d+) 个基础主题/.exec(count)![1];
  await page.goto(at('/zh/practice/backend-node/'));
  await expect(page.locator('.practice-note').first()).toContainText(new RegExp(`\\d+ 个主题，写好了 ${open} 个。`));
  // A finished direction has nothing to add.
  await page.goto(at('/zh/practice/frontend/'));
  await expect(page.locator('.practice-note').first()).toContainText(/\d+ 个主题。/);
});

test('a missing page and practice lead back to the project home', async ({ page }) => {
  for (const [missing, locale] of [['/zh/nowhere/', 'zh'], ['/zh/books/nowhere/', 'zh'], ['/books/nowhere/', 'en'], ['/read/nowhere/', 'en']] as const) {
    expect((await page.goto(at(missing)))?.status(), missing).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', getMessages(locale).lang);
    await expect(page.locator('.reader-missing-home')).toHaveAttribute('href', at(front[locale]));
    await expect(page.locator('.v4-home-brand')).toHaveAttribute('href', at(front[locale]));
  }
  await page.locator('.reader-missing-home').click();
  await expect(page).toHaveURL(at('/'));
  await page.goto(at('/zh/practice/'));
  await expect(page.locator('.v4-home-brand')).toHaveAttribute('href', at('/zh/'));
  await expect(page.locator('.v4-home-bar a[hreflang]')).toHaveAttribute('href', at('/'));
});

// live-storage.json was saved by the real pages of release 693489d0, built locally under the Pages prefix.
// A test reader scrolled three texts, bookmarked each, ticked one exercise and chose dark and green.
const recordedPrefix = '/now-that-ai-is-here';
const storage = Object.fromEntries(Object.entries(liveStorage)
  .map(([key, value]) => [key.replace(recordedPrefix, prefix), value.replaceAll(recordedPrefix + '/', prefix + '/')]));
const placeIn = (key: 'vctw.reading.v1.last' | 'vctw.reading.v1.en.last', locale: 'zh' | 'en', id: string) => {
  const chapter = localEntries.find(entry => entry.id === id)!;
  const place = JSON.parse(liveStorage[key]) as { chapterId: string; headingId: string };
  expect(place.chapterId).toBe(id);
  return at(chapterPath(chapter, locale));
};

test('places, bookmarks, progress and appearance saved by the earlier version survive the move', { tag: '@smoke' }, async ({ page }) => {
  const read = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  await page.goto(at('/zh/practice/how-to-use/'));
  await page.evaluate(values => { for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value); }, storage);
  const chinese = placeIn('vctw.reading.v1.last', 'zh', 'F01'), english = placeIn('vctw.reading.v1.en.last', 'en', 'G01');
  const essay = at('/zh/books/everyday-life/read/essay-05/');
  const starts = (path: string) => new RegExp('^' + RegExp.escape(path) + '(?:#|$)');

  // The home pages and Volume I's introduction offer the same places as before.
  for (const [route, latest, edition, resumed] of [
    ['/zh/', essay, 'work', chinese], ['/zh/books/', essay, 'life', essay], [work.zh, chinese, 'life', essay],
    ['/', english, 'work', english], ['/books/', english, 'work', english], [work.en, english, 'work', english],
  ] as const) {
    await page.goto(at(route));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'green');
    await expect(page.locator('.resume-card'), route).toHaveAttribute('href', starts(latest));
    await expect(page.locator(`#books [data-edition="${edition}"] :is(.entry-actions a, .landing-primary)`).first(), route)
      .toHaveAttribute('href', starts(resumed));
  }
  await page.goto(at('/zh/practice/'));
  await expect(page.locator('.resume-card')).toHaveAttribute('href', at('/zh/practice/course-signup/git-01-first-commit/'));
  // Looking at these pages rewrites nothing.
  expect(await read()).toEqual(storage);

  // Each place opens where the reader stopped, and every bookmark is still listed.
  for (const [route, target, list, count] of [
    ['/zh/', essay, '书签', 1], [work.zh, chinese, '书签', 1], ['/', english, 'Bookmarks', 1],
  ] as const) {
    await page.goto(at(route));
    await page.locator('.resume-card').click();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    expect(here(page).split('#')[0]).toBe(target);
    await expect.poll(() => page.evaluate(() => window.scrollY), target).toBeGreaterThan(400);
    await page.getByRole('button', { name: list, exact: true }).press('Enter');
    const marks = page.locator('dialog[open] .reader-bookmarks-list a');
    await expect(marks).toHaveCount(count);
    expect((await marks.first().getAttribute('href'))!.split(/[?#]/)[0]).toBe(target);
  }
  await page.goto(at('/zh/practice/course-signup/git-01-first-commit/'));
  await expect(page.locator('.practice-goal-list input').first()).toBeChecked();
});

// On Back, WebKit gives the page being left the history entry of the page being returned to.
for (const [book, locale, heading] of [['work', 'zh', true], ['work', 'en', true], ['life', 'zh', false], ['life', 'en', false]] as const) {
  test(`Back from the ${locale} project home keeps the place in a ${book} chapter opened at a passage`, async ({ page }) => {
    const chapter = at(book === 'work' ? localePath(locale, 'read/browser-foundations/') : bookCatalog.life.editions[locale].home + 'read/essay-05/');
    await page.goto(chapter);
    const passage = await page.locator(heading ? 'article h2[id]' : 'article p[id^="passage-"]').nth(2).getAttribute('id');
    await page.goto('about:blank');
    await page.goto(chapter + '#' + encodeURIComponent(passage!));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator(`[id="${passage}"]`)).toBeInViewport();
    const read = () => page.evaluate(() => {
      const top = document.querySelector('.reader-header')!.getBoundingClientRect().bottom + 16;
      return [...document.querySelectorAll('article > p')].findIndex(element => element.getBoundingClientRect().bottom > top);
    });
    const landing = await read();
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 900);
    await expect.poll(read).toBeGreaterThan(landing + 1);
    await page.waitForTimeout(300);
    const paragraph = await read();
    await page.getByRole('link', { name: getMessages(locale).books, exact: true }).first().click();
    await expect.poll(() => here(page)).toBe(at(bookSelectionPath(locale)));
    // Let the home page save its own place first, as it does for anyone who looks around.
    await page.waitForTimeout(400);
    await page.goBack();
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.waitForTimeout(400);
    expect(await read()).toBe(paragraph);
  });
}
