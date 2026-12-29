import type { Page } from '@playwright/test';
import { legacyHeadingAliases, chapterManifest, chapterPath } from '../../site/content/manifest.ts';
import { localEntries } from '../../site/content/local-edition.ts';
import { previewEditions } from '../../site/content/preview-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';
import { storageKey as textSizeKey } from '../../site/theme/reading-size.ts';
import liveStorage from './live-storage.json' with { type: 'json' };
import {
  at, byId, computer, expect, expectReadable, fragment, open, pathOf, phone, place, prefix, reading, readOn, ready, savedPlace, settled, store,
  stored, test,
} from './reader.ts';

// Losing a reader's place is the worst thing this site can do.
const work = '/zh/books/ai-wrote-it/', browser = '/zh/read/browser-foundations/', essay = '/zh/books/everyday-life/read/essay-05/';
const chapter = (id: string) => localEntries.find(entry => entry.id === id)!;
const essays = previewEditions().find(book => book.bookId === 'life' && book.locale === 'zh')!.entries;
const resume = (page: Page) => page.locator('.resume-card');
const starts = (path: string) => new RegExp('^' + RegExp.escape(at(path)) + '(?:#|$)');
const same = async (page: Page, paragraph: string) => {
  await expect.poll(() => reading(page), 'the paragraph being read').toBe(paragraph);
  await page.waitForTimeout(300);
  expect(await reading(page), 'the paragraph being read, a moment later').toBe(paragraph);
};
/** Scrolls into one paragraph, so its first line is above the reading line, and returns its label. */
async function stopAt(page: Page, index: number) {
  const paragraph = page.locator('article p[data-passage-section]').nth(index);
  await paragraph.evaluate(text => {
    const header = document.querySelector('.reader-header')!.getBoundingClientRect().bottom;
    window.scrollBy({ top: text.getBoundingClientRect().top - header, behavior: 'instant' });
  });
  await settled(page);
  expect(await reading(page)).toBe(await paragraph.getAttribute('id'));
  return (await reading(page))!;
}
async function chooseSection(page: Page, index: number) {
  await page.locator('.reader-dock .reader-contents .reader-dock-action').press('Enter');
  const link = page.locator('dialog[data-sheet="contents"] .reader-outline a').nth(index);
  const id = fragment((await link.getAttribute('href'))!);
  await link.click();
  await expectReadable(byId(page, id));
  return id;
}

test.describe('Continue reading', () => {
  test.use({ viewport: phone });

  test('returns to the section the reader chose, from every page that offers it', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
    await open(page, work);
    await expect(resume(page)).toHaveCount(0);
    await open(page, browser);
    const section = await chooseSection(page, 2);
    await expect.poll(async () => (await savedPlace(page))?.headingId).toBe(section);
    for (const path of ['/zh/', work, '/zh/read/']) {
      await open(page, path);
      await expect(resume(page), path).toHaveCount(1);
      await expect(resume(page), path).toContainText('页面出现之前');
      await resume(page).click();
      await ready(page);
      expect(pathOf(page.url())).toContain(at(browser));
      await expectReadable(byId(page, section));
    }
    await page.reload();
    await ready(page);
    await expectReadable(byId(page, section));
  });

  test('returns to the paragraph reached by scrolling', { tag: '@safari' }, async ({ page }) => {
    // Essays have no sections. In a chapter the paragraph is kept inside its section.
    for (const [root, contents] of [[browser, '/zh/read/'], [essay, '/zh/books/everyday-life/read/'], ['/books/everyday-life/read/essay-05/', '/books/everyday-life/read/']] as const) {
      await open(page, root);
      const paragraph = await readOn(page, 2500);
      await open(page, contents);
      await resume(page).click();
      await ready(page);
      await same(page, paragraph);
    }
  });

  test.describe('with a finger', () => {
    test.use({ hasTouch: true });
    test('returns to the paragraph where a swipe stopped gliding', async ({ page }) => {
      await open(page, essay);
      // Only Chromium's own protocol can send real touches.
      const touch = await page.context().newCDPSession(page);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 600 }] });
      for (const y of [560, 500, 440]) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y }] });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const lifted = await reading(page);
      await page.evaluate(async () => {
        // The browser's toolbars fold away as the page glides on.
        window.dispatchEvent(new Event('resize'));
        for (const start = performance.now(); performance.now() < start + 1500;) {
          window.scrollBy({ top: 20, behavior: 'instant' });
          await new Promise(requestAnimationFrame);
        }
      });
      await settled(page);
      const paragraph = (await reading(page))!;
      expect(paragraph).not.toBe(lifted);
      // Once it has stopped, a jump the reader did not make is not reading.
      await page.waitForTimeout(600);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await settled(page);
      await open(page, '/zh/');
      await resume(page).click();
      await ready(page);
      await same(page, paragraph);
    });
  });

  test('keeps a separate place for each book and language', async ({ page }) => {
    const books = [['work', 'zh', browser], ['work', 'en', '/read/a-page-and-a-system/'], ['life', 'zh', essay],
      ['life', 'en', '/books/everyday-life/read/essay-01/'], ['guide', 'zh', '/zh/books/production-guide/read/chapter-01/']] as const;
    for (const [, , path] of books) {
      await open(page, path);
      await readOn(page);
    }
    for (const [, locale, path] of books) {
      await open(page, path);
      await page.getByRole('button', { name: locale === 'zh' ? '书签' : 'Bookmarks', exact: true }).press('Enter');
      await expect(page.locator('dialog[open] .reader-bookmarks-continue a')).toHaveAttribute('href', starts(path));
    }
    // The home page offers the last book read, and each book its own place.
    await open(page, '/zh/');
    await expect(resume(page)).toHaveAttribute('href', starts('/zh/books/production-guide/read/chapter-01/'));
    for (const [book, , path] of books.filter(([, locale]) => locale === 'zh')) {
      await expect(page.locator(`#books [data-edition="${book}"] .landing-primary`)).toHaveAttribute('href', starts(path));
    }
  });

  test('opens a changed chapter at its start and says so', async ({ page }) => {
    const { id, sha256 } = chapter('F01');
    await open(page, '/zh/read/');
    for (const value of [place(id, 'a'.repeat(64)), place(id, sha256, 'removed-heading')]) {
      await store(page, { [readingKey('work', 'zh')]: value });
      await open(page, '/zh/read/');
      await expect(resume(page).or(page.locator('.continue-reading')).first()).toContainText('从本章开头读起');
      await page.locator('.continue-reading a').click();
      await ready(page);
      expect(page.url()).toMatch(new RegExp(RegExp.escape(at(browser)) + '$'));
      await expectReadable(page.locator('article h1'));
    }
  });

  test('ignores a damaged place', async ({ page }) => {
    const { sha256 } = chapter('F01');
    await open(page, '/zh/read/');
    for (const value of ['not JSON', place('no-such-chapter', sha256), JSON.stringify({ ...JSON.parse(place('F01', sha256)), href: 'https://elsewhere.example/' })]) {
      await store(page, { [readingKey('work', 'zh')]: value });
      await open(page, '/zh/read/');
      await expect(page.locator('.available-chapters a')).toHaveCount(localEntries.length);
      await expect(page.locator('.continue-reading')).toHaveCount(0);
    }
  });

  test('keeps the place while the reader only looks around, and moves it when they read', async ({ page }) => {
    const opening = chapter('opening');
    const saved = place('opening', opening.sha256, null);
    await open(page, '/zh/read/');
    await store(page, { [readingKey('work', 'zh')]: saved });
    // A shared link, search, settings and a turned phone are not reading.
    await open(page, browser);
    const section = await page.locator('article h2').nth(1).getAttribute('id');
    await open(page, browser + '#' + encodeURIComponent(section!));
    await page.getByRole('button', { name: '搜索全站', exact: true }).press('Enter');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '阅读设置', exact: true }).press('Enter');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: phone.height, height: phone.width });
    await page.setViewportSize(phone);
    await page.waitForTimeout(900);
    expect(await stored(page, readingKey('work', 'zh'))).toBe(saved);
    await readOn(page, 800);
    await expect.poll(async () => (await savedPlace(page))?.chapterId).toBe('F01');
  });

  test('offers the text really read last, not one that was only opened', async ({ page }) => {
    await open(page, essay);
    await readOn(page);
    await open(page, browser);
    await page.goBack();
    await ready(page);
    await open(page, browser);
    await open(page, '/zh/');
    await expect(resume(page)).toHaveAttribute('href', starts(essay));
  });

  test('shows a place saved in another tab', async ({ page, context }) => {
    const [first, second] = [chapter('G01'), chapter('F01')];
    await open(page, '/zh/read/');
    await store(page, { [readingKey('work', 'zh')]: place(first.id, first.sha256) });
    await page.reload();
    await expect(resume(page)).toContainText(first.title);
    const other = await context.newPage();
    await other.goto(at('/zh/practice/how-to-use/'));
    await store(other, { [readingKey('work', 'zh')]: place(second.id, second.sha256) });
    await expect(resume(page)).toContainText(second.title);
  });

  test('saves the place when Safari reports the scroll before the wheel', async ({ page }) => {
    // WebKit does this now and then under load, and the place was lost.
    await page.addInitScript(() => window.addEventListener('wheel', event => {
      event.preventDefault();
      window.scrollBy({ top: event.deltaY, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
    }, { capture: true, passive: false }));
    await open(page, browser);
    await readOn(page, 900);
    await readOn(page, 900);
    await expect.poll(async () => (await savedPlace(page))?.chapterId).toBe('F01');
  });
});

test('reading works without a place when the browser refuses storage', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Refused', 'SecurityError'); } }));
  for (const path of [browser, '/books/everyday-life/read/essay-05/']) {
    await open(page, path);
    await readOn(page);
    await page.locator('.chapter-pagination a[rel="next"]').click();
    await expect(page).not.toHaveURL(new RegExp(RegExp.escape(at(path))));
    await expect(page.locator('article h1')).toBeVisible();
  }
  await open(page, '/zh/');
  await expect(resume(page)).toHaveCount(0);
});

test.describe('Back and reload', () => {
  // On Back, Safari gives the page being left the history entry of the page being returned to.
  for (const [name, path, target, size] of [
    ['a chapter opened at its start, on a phone', browser, null, phone],
    ['a chapter opened at a section, on a computer', browser, 'article h2[id]', computer],
    ['an English essay opened at a paragraph', '/books/everyday-life/read/essay-05/', 'article p[data-passage-section]', computer],
  ] as const) {
    test('Back from the home page keeps the paragraph in ' + name, { tag: target ? '@safari' : ['@smoke', '@safari'] }, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page, path);
      if (target) {
        const id = await page.locator(target).nth(2).getAttribute('id');
        await page.goto('about:blank');
        await open(page, path + '#' + encodeURIComponent(id!));
        await expect(byId(page, id!)).toBeInViewport();
      }
      const paragraph = await readOn(page, 1700);
      await page.locator('.reader-header-books a').click();
      await expect(page.locator('#books')).toBeInViewport();
      // The home page saves its own place first, as it does for anyone who looks around.
      await page.waitForTimeout(400);
      await page.goBack();
      await ready(page);
      await same(page, paragraph);
    });
  }

  test('Back keeps the paragraph after the phone is turned and the text enlarged', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(phone);
    await open(page, browser);
    const paragraph = await stopAt(page, 40);
    await page.locator('.reader-header-books a').click();
    await expect(page.locator('#books')).toBeInViewport();
    await page.setViewportSize({ width: phone.height, height: phone.width });
    await store(page, { [textSizeKey]: JSON.stringify({ scale: 1.45 }) });
    await page.goBack();
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('data-reader-scale', '1.45');
    await same(page, paragraph);
  });

  test('Back opens the paragraph now in the place of one that was rewritten', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(phone);
    await open(page, browser);
    const paragraph = await stopAt(page, 40), rewritten = 'passage-' + '0'.repeat(24);
    await page.locator('.volume-map-link').first().evaluate(link => (link as HTMLAnchorElement).click());
    await expect(page.locator('article.chapter-prose')).toHaveCount(0);
    await page.route('**' + at(browser), async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replaceAll(paragraph, rewritten) });
    });
    await page.setViewportSize({ width: phone.height, height: phone.width });
    await page.goBack();
    await ready(page);
    await same(page, rewritten);
  });

  test('a reload and Back keep the paragraph at the largest text size', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(phone);
    await page.addInitScript(key => localStorage.setItem(key, JSON.stringify({ scale: 1.45 })), textSizeKey);
    await open(page, browser);
    const paragraph = await readOn(page, 6000);
    await page.reload();
    await ready(page);
    await same(page, paragraph);
    await open(page, '/zh/read/a-page-and-a-system/');
    await page.goBack();
    await ready(page);
    await same(page, paragraph);
  });

  test('Back from the next chapter returns to the end of this one', { tag: '@safari' }, async ({ page }) => {
    await open(page, browser);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await settled(page);
    const next = page.locator('.chapter-end-next');
    await next.click();
    await expect(page).toHaveURL(at('/zh/read/p1-course-boundaries/'));
    await expect(page.locator('article h1')).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(at(browser));
    await expectReadable(next);
  });

  test('scrolling before the page is ready wins over the old place', { tag: '@safari' }, async ({ page }) => {
    await open(page, browser);
    await readOn(page, 4000);
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/_next/static/**/*.js', async route => { await held; await route.continue(); });
    await page.reload({ waitUntil: 'commit' });
    await expect(page.locator('.chapter-pagination')).toBeAttached();
    const paragraph = await readOn(page, 900);
    release();
    await ready(page);
    await same(page, paragraph);
  });

  test('turning a tablet keeps the paragraph in view', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await open(page, browser);
    const paragraph = await readOn(page, 2500);
    for (const width of [375, 1194]) {
      await page.setViewportSize({ width, height: 834 });
      await expect(byId(page, paragraph)).toBeInViewport();
    }
  });

  test('a reload and Back keep the place on the home page, below the saved place that arrives late', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(phone);
    await open(page, '/zh/');
    await store(page, { [readingKey('work', 'zh')]: place('F01', chapter('F01').sha256) });
    await page.reload();
    await expect(resume(page)).toBeVisible();
    const guide = page.locator('#books [data-edition="guide"] h3');
    await guide.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await settled(page);
    for (const leave of [() => page.reload(), async () => { await open(page, browser); await page.goBack(); }]) {
      await leave();
      await expect(resume(page)).toBeAttached();
      await page.waitForTimeout(400);
      await expectReadable(guide);
    }
    // A reader who moves at once is not pulled back.
    await page.reload();
    await page.keyboard.press('Home');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('Back returns to the same row of the contents', { tag: '@safari' }, async ({ page }) => {
    await open(page, '/zh/read/');
    const row = page.locator('.available-chapters a').nth(30);
    await row.scrollIntoViewIfNeeded();
    await settled(page);
    await row.click();
    await expect(page.locator('article h1')).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(at('/zh/read/'));
    await expectReadable(row.locator('.directory-chapter-title'));
  });

  test('Back right after a scroll returns to the place just reached', { tag: '@safari' }, async ({ page }) => {
    await page.setViewportSize(phone);
    await open(page, work);
    await settled(page);
    // Scroll and follow a link inside the page. A round trip from the test would outlast the saving delay.
    await page.evaluate(async () => {
      document.querySelector('#books')!.scrollIntoView({ behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      document.querySelector<HTMLAnchorElement>('.v4-home-sections a[href$="/practice/"]')!.click();
    });
    await expect(page).toHaveURL(at('/zh/practice/'));
    await page.goBack();
    await expect(page).toHaveURL(at(work));
    await page.waitForTimeout(400);
    await expect(page.locator('#books h2, #books h3').first()).toBeInViewport();
  });
});

test.describe('saved links and earlier versions', () => {
  test('places, bookmarks, ticks and colours saved by the earlier version still work', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
    // live-storage.json was saved by the real pages of release 693489d0, built locally under the Pages address. A test reader
    // scrolled three texts, bookmarked each, ticked one exercise and chose dark and green.
    const recorded = '/now-that-ai-is-here';
    const storage = Object.fromEntries(Object.entries(liveStorage)
      .map(([key, value]) => [key.replace(recorded, prefix), value.replaceAll(recorded + '/', prefix + '/')]));
    await open(page, '/zh/practice/how-to-use/');
    await store(page, storage);
    for (const [home, target, marks] of [
      ['/zh/', essay, '书签'], [work, browser, '书签'], ['/', '/read/a-page-and-a-system/', 'Bookmarks'],
    ] as const) {
      await open(page, home);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('html')).toHaveAttribute('data-accent', 'green');
      await expect(resume(page)).toHaveAttribute('href', starts(target));
      expect(await page.evaluate(() => ({ ...localStorage })), 'looking changes nothing').toMatchObject(storage);
      await resume(page).click();
      await ready(page);
      await expect.poll(() => page.evaluate(() => window.scrollY), 'opens where the reader stopped').toBeGreaterThan(400);
      await page.getByRole('button', { name: marks, exact: true }).press('Enter');
      const list = page.locator('dialog[open] .reader-bookmarks-list a');
      await expect(list).toHaveCount(1);
      await expect(list).toHaveAttribute('href', new RegExp('^' + RegExp.escape(at(target))));
      await open(page, '/zh/practice/how-to-use/');
      await store(page, storage);
    }
    await open(page, '/zh/practice/');
    await resume(page).click();
    await expect(page).toHaveURL(at('/zh/practice/course-signup/git-01-first-commit/'));
    await expect(page.locator('.practice-goal-list input').first()).toBeChecked();
  });

  test('links to the earlier home pages land on what they named', { tag: '@safari' }, async ({ page }) => {
    for (const [saved, opens] of [
      ['/zh/#books', '/zh/#books'], ['/zh/books/#books', '/zh/books/#books'], ['/#books', '/#books'], ['/zh/#practice', '/zh/#practice'],
      ...['reading-routes', 'reading-routes-heading', 'book-title', 'v4-books-title'].flatMap(id =>
        [['/zh/#' + id, work + '#' + id], ['/#' + id, '/books/ai-wrote-it/#' + id]]),
      ['/#start-reading', '/books/ai-wrote-it/#start-reading'], ['/?from=friend#reading-routes', '/books/ai-wrote-it/?from=friend#reading-routes'],
    ]) {
      await page.goto('about:blank');
      await page.goto(at(saved));
      await expect(page, saved).toHaveURL(at(opens));
      await expect(page.locator('#' + opens.split('#')[1]), saved).toBeInViewport();
    }
    await page.setViewportSize(phone);
    await page.goto('about:blank');
    await page.goto(at('/zh/#start-reading'));
    await expect(page).toHaveURL(at(work + '#start-reading'));
    await expectReadable(page.locator('#start-reading').getByRole('link', { name: '开始阅读' }));
    // The home page passed the reader on, so Back leaves both pages.
    await page.goBack();
    await expect(page).toHaveURL('about:blank');
    // The same holds for an address edited in an open tab.
    await open(page, '/zh/');
    await page.evaluate(() => { location.hash = '#reading-routes'; });
    await expect(page).toHaveURL(at(work + '#reading-routes'));
  });

  test('links to renamed sections still open the right one', async ({ page }) => {
    await page.setViewportSize(phone);
    expect(legacyHeadingAliases.length).toBeGreaterThan(0);
    for (const { chapterId, legacyId, headingId } of legacyHeadingAliases) {
      const path = chapterPath(chapterManifest.find(entry => entry.id === chapterId)!);
      await open(page, path + '#' + encodeURIComponent(legacyId));
      await expectReadable(byId(page, headingId), legacyId);
    }
  });

  test('a link to a missing section opens the chapter start, and Back returns', { tag: '@safari' }, async ({ page }) => {
    for (const missing of ['no-such-heading', '%E0%A4%A']) {
      await open(page, browser);
      const paragraph = await readOn(page);
      const saved = await stored(page, readingKey('work', 'zh'));
      await page.evaluate(missing => {
        const link = document.createElement('a');
        link.href = '#' + missing;
        document.body.append(link);
        link.click();
      }, missing);
      await expect(page.locator('.reader-recovery-notice')).toBeVisible();
      await expectReadable(page.locator('article h1'));
      expect(await stored(page, readingKey('work', 'zh'))).toBe(saved);
      await page.goBack();
      await same(page, paragraph);
    }
  });

  test('a link to a rewritten paragraph opens its section and says so', async ({ page }) => {
    await open(page, browser);
    const section = await page.locator('article h2').nth(1).getAttribute('id');
    await page.goto('about:blank');
    await open(page, browser + '?section=' + encodeURIComponent(section!) + '#passage-' + '0'.repeat(24));
    await expect(page.locator('.passage-recovery')).toHaveText('这一段后来改过，已带你到所在小节');
    await expectReadable(byId(page, section!));
  });

  test('a link focused before the saved place arrives still does what it said', async ({ page }) => {
    const key = readingKey('life', 'zh');
    for (const [path, link] of [['/zh/', '#start-life'], ['/zh/books/everyday-life/', '.book-start']] as const) {
      await open(page, path);
      await store(page, { [key]: place('essay-05', essays.find(entry => entry.slug === 'essay-05')!.sha256!) });
      let release!: () => void;
      const held = new Promise<void>(resolve => { release = resolve; });
      await page.route('**/*.js', async route => { await held; await route.continue(); });
      await page.goto(at(path), { waitUntil: 'commit' });
      const start = page.locator(link);
      await start.focus();
      const opening = await start.getAttribute('href');
      release();
      await expect(page.locator('.resume-card')).toBeAttached();
      await expect(page.locator(':focus')).toHaveAttribute('href', opening!);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(at('/zh/books/everyday-life/read/opening/'));
      await page.unrouteAll({ behavior: 'wait' });
    }
  });
});

test('a returning reader on a phone sees both buttons whole: go on, and start again', { tag: '@safari' }, async ({ page }) => {
  // Safari once kept the first visit's row and squeezed the late button into it.
  await page.setViewportSize(phone);
  await open(page, '/books/everyday-life/read/essay-46/');
  await readOn(page);
  // Volume I's page lists the other books with both buttons. The home page offers one per book.
  await open(page, '/books/ai-wrote-it/');
  const row = page.locator('#books [data-edition="life"]');
  for (const name of [/^Continue/, /^Start again/]) await row.getByRole('link', { name }).scrollIntoViewIfNeeded();
  for (const name of [/^Continue/, /^Start again/]) await expectReadable(row.getByRole('link', { name }));
  await open(page, '/');
  await row.getByRole('link', { name: /^Continue/ }).scrollIntoViewIfNeeded();
  await expectReadable(row.getByRole('link', { name: /^Continue/ }));
});
