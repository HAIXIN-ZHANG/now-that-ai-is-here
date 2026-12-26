import { tabKey } from './support/keyboard-input.ts';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { readingRoot } from '../../site/config/books.ts';
import { withBasePath } from '../../site/config/deployment.ts';
import { bookmarkStorageKey } from '../../site/config/reader-scope.ts';
import { previewEditions, previewRoot } from '../../site/content/preview-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, prefix);
const editions = previewEditions();

// A stable scrollbar gutter can shrink the root box without shrinking the viewport or clientWidth.
function widthMismatch(page: Page, expected: number) {
  return page.evaluate(width => {
    const { clientWidth, offsetWidth, scrollWidth } = document.documentElement;
    const viewport = window.innerWidth;
    if (viewport === width && 0 < offsetWidth && offsetWidth <= clientWidth &&
      clientWidth <= viewport && scrollWidth === offsetWidth) return null;
    return { expected: width, viewport, clientWidth, offsetWidth, scrollWidth };
  }, expected);
}

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('the English guide has no routes or search index, including its last three slots', async ({ request }) => {
  for (const path of ['/books/production-guide/', '/books/production-guide/read/', '/search-index/guide-en.json',
    ...['incident', 'fishing', 'closing'].map(slug => '/books/production-guide/read/' + slug + '/')]) {
    expect((await request.get(at(path))).status(), path).toBe(404);
  }
});

test('guide shelf and directory label only the last three drafts', async ({ page }) => {
  const directory = at(readingRoot('guide', 'zh'));
  const drafts = ['incident', 'fishing', 'closing'].map(slug => directory + slug + '/');
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(at('/zh/books/'));
    const guide = page.locator('#books [data-edition="guide"]');
    await expect(guide.locator('small').first()).toHaveText('制作指南 · 序、19 章与尾声');
    await guide.locator('button[aria-controls]').click();
    const outline = guide.locator('.shelf-outline');
    await expect(outline).toBeVisible();
    await expect(outline.locator('small').first()).toHaveText('制作指南 · 序、19 章与尾声');
    for (const view of ['shelf', 'directory']) {
      if (view === 'directory') await page.goto(directory);
      const links = view === 'shelf' ? outline.locator('a') : page.locator('.available-chapters a');
      await expect(links).toHaveCount(21);
      const marked = links.filter({ has: page.getByText('初稿', { exact: true }) });
      expect(await marked.evaluateAll(rows => rows.map(row => row.getAttribute('href')))).toEqual(drafts);
      for (const label of await marked.getByText('初稿', { exact: true }).all()) {
        await label.scrollIntoViewIfNeeded();
        await expect(label).toBeInViewport();
      }
    }
  }
});

test('the English shelf keeps its own opening without practice', async ({ page }) => {
  await page.goto(at('/books/'));
  await expect(page.locator('h1')).toHaveText('On software, work, and everyday life.');
  await expect(page.locator('h1 + p')).toHaveCount(0);
  await expect(page.locator('.practice-panel, .landing-panel')).toHaveCount(0);
});

test.describe('edition isolation', () => {
  test('available reader editions keep real search, reading progress and bookmarks separate', { tag: '@smoke' }, async ({ page }) => {
    const scopes = [
      { bookId: 'work', locale: 'zh', slug: 'a-page-and-a-system' },
      { bookId: 'work', locale: 'en', slug: 'a-page-and-a-system' },
      ...editions.map(({ bookId, locale }) => ({ bookId, locale, slug: bookId === 'life' ? 'essay-01' : 'chapter-01' })),
    ] as const;
    for (const { bookId, locale, slug } of scopes) {
      const root = at(readingRoot(bookId, locale));
      await page.goto(root + slug + '/');
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await page.locator('.search-trigger.reader-dock-action').press('Enter');
      await page.getByRole('searchbox').fill('AI');
      const hits = page.locator('.search-results a');
      await expect(hits.first()).toBeVisible();
      for (const href of await hits.evaluateAll(links => links.map(link => link.getAttribute('href')))) {
        expect(href?.startsWith(root), href ?? 'Missing hit').toBe(true);
      }
      await page.getByRole('searchbox').press('Escape');
      await expect(page.locator('.search-trigger.reader-dock-action')).toBeFocused();
      await page.getByRole('button', { name: locale === 'zh' ? '保存当前书签' : 'Save current bookmark' }).press('Enter');
      const key = bookmarkStorageKey(bookId, locale, prefix);
      await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '[]').length, key))
        .toBe(bookId === 'work' && locale === 'en' ? 2 : 1);
      await page.mouse.move(178, 350);
      await page.mouse.wheel(0, 450);
      await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, readingKey(bookId, locale))).toBe(bookId === 'work' ? 'G01' : slug);
    }
    for (const { bookId, locale, slug } of scopes) {
      const route = at(readingRoot(bookId, locale) + slug + '/');
      await page.goto(route);
      await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
      await page.getByRole('button', { name: locale === 'zh' ? '书签' : 'Bookmarks', exact: true }).press('Enter');
      for (const target of ['.reader-bookmarks-continue a', '.reader-bookmarks-list a']) {
        const link = page.locator('dialog[open] ' + target);
        await expect(link).toHaveCount(1);
        expect((await link.getAttribute('href'))?.split(/[?#]/)[0]).toBe(route);
      }
    }
  });
});

for (const edition of editions) {
  const { bookId, locale, entries, title } = edition;
  const base = at(previewRoot(bookId, locale));
  const root = base + 'read/';
  test(bookId + ' / ' + locale + ' has complete navigation and keeps draft feedback local', async ({ page, request }) => {
    const active = entries.filter(row => row.source);
    await page.goto(root);
    await expect(page.locator('h1')).toHaveText(locale === 'en' ? 'Contents' : '目录');
    const links = page.locator('.available-chapters a');
    expect(await links.evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))).toEqual(active.map(row => root + row.slug + '/'));
    await expect(page.locator('.available-chapters [aria-disabled]')).toHaveCount(entries.length - active.length);
    for (const row of entries.filter(row => !row.source)) expect((await request.get(root + row.slug + '/')).status()).toBe(404);
    await links.nth(1).press('Enter');
    await expect(page.locator('article')).toHaveAttribute('data-source-sha256', active[1].sha256!);
    await expect(page.locator('article h1')).toContainText(active[1].title);
    await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
    const dialog = page.locator('dialog[open] .correction-preview');
    await expect(dialog).toContainText(title);
    await expect(dialog).toContainText(active[1].title);
    await expect(dialog).toContainText(locale === 'zh' ? '反馈预览。以下内容不会发送。' : 'This feedback preview stays on this device.');
    await expect(dialog).not.toContainText(/修订版|revised edition/i);
    await expect(dialog.locator('a[href*="github.com"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.chapter-end-meta .reader-report-trigger')).toBeFocused();
    await expect(page.locator('.reader-report')).toHaveCount(0);
    for (const slug of ['about', 'known-issues']) {
      const footer = page.locator(slug === 'about' ? '.v4-reader-footer' : '.series-footer');
      const destination = footer.locator('a[href$="/' + slug + '/"]');
      const group = footer.locator('nav > details').filter({ has: page.locator('a[href$="/' + slug + '/"]') });
      if (await group.count()) await group.locator(':scope > summary').press('Enter');
      await destination.press('Enter');
      await expect(page.locator('article h1')).toContainText(edition.about.find(row => row.slug === slug)!.title);
      await page.locator('.chapter-end-meta .reader-report-trigger').press('Enter');
      await expect(dialog).toContainText(title);
      await expect(dialog.locator('.report-location-details')).toContainText(base + slug + '/');
      await page.keyboard.press('Escape');
      await expect(page.locator('.chapter-end-meta .reader-report-trigger')).toBeFocused();
      await expect(page.locator('.reader-report')).toHaveCount(0);
    }
    if (bookId === 'guide') {
      await expect(page.locator('article')).toContainText('短序、19 章和尾声，目前都只有中文。');
      expect(active.slice(-3).map(row => row.slug)).toEqual(['incident', 'fishing', 'closing']);
      await page.goto(root + 'chapter-15/');
      for (const row of active.slice(16)) {
        await page.locator('a[rel=next]').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', row.slug);
        await expect(page.locator('a[rel=prev]')).toHaveAttribute('href', root + active[row.order - 1].slug + '/');
        const note = page.locator('article .reader-adaptation-note');
        if (row.order >= 18) await expect(note).toHaveText('初稿 · 作者修订中');
        else await expect(note).toHaveCount(0);
      }
      await expect(page.locator('a[rel=next]')).toHaveCount(0);
    }
    await page.goto(root + (bookId === 'guide' ? 'chapter-14/' : 'essay-35/'));
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      await expect.poll(() => widthMismatch(page, width)).toBeNull();
    }
  });
}

for (const edition of editions.filter(book => book.bookId === 'life')) {
  const { bookId, locale } = edition;
  test('life / ' + locale + ' returns near a saved passage only while its text is unchanged', async ({ page }) => {
    const directory = at(readingRoot(bookId, locale));
    const route = directory + 'essay-01/';
    const key = readingKey(bookId, locale);
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.move(190, 360);
    await page.mouse.wheel(0, locale === 'en' ? 5000 : 1900);
    const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}'), key);
    await expect.poll(async () => (await saved()).headingId).toMatch(/^passage-[a-f0-9]{24}/);
    const position = await saved();
    const target = page.locator('#' + position.headingId);
    const initial = await target.evaluate(p => p.getBoundingClientRect().top);
    expect(initial).toBeLessThan(160);
    expect(initial).toBeGreaterThan(-840);
    expect(await target.evaluate(p => p.nextElementSibling!.getBoundingClientRect().top)).toBeGreaterThan(80);
    await page.goto(directory);
    const go = page.locator('.continue-reading a').first();
    await expect(go).toContainText(locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off');
    await expect(go).toHaveAttribute('href', route + '#' + position.headingId);
    await go.press('Enter');
    await expect(target).toBeInViewport();
    // Continue restores the line within a long paragraph on the same viewport.
    await expect.poll(() => target.evaluate((p, top) => Math.abs(p.getBoundingClientRect().top - top), initial)).toBeLessThan(2);
    expect(await target.evaluate(p => p.nextElementSibling!.getBoundingClientRect().top)).toBeGreaterThan(80);
    // A direct shared fragment must still reveal the paragraph from its start.
    await page.goto(directory);
    await page.goto(route + '#' + position.headingId);
    await expect(target).toBeInViewport();
    await expect.poll(() => target.evaluate(p => p.getBoundingClientRect().top)).toBeGreaterThan(50);
    await expect.poll(() => target.evaluate(p => p.getBoundingClientRect().top)).toBeLessThan(220);
    await page.goto(route);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.getByRole('button', { name: locale === 'zh' ? '书签' : 'Bookmarks', exact: true }).press('Enter');
    await expect(page.locator('.reader-bookmarks-continue a')).toHaveAttribute('href', route + '#' + position.headingId);
    await page.keyboard.press('Escape');
    if (locale === 'zh') {
      await page.mouse.move(170, 360);
      await page.mouse.wheel(0, 5800);
      // The saved place follows the paragraph on the reading line, just below the header, down to the end of the page.
      await expect(page.locator('#reader-chapter-end')).toBeInViewport();
      const reading = () => page.locator('article p[data-passage-section]').evaluateAll(passages => {
        const line = document.querySelector('.reader-header')!.getBoundingClientRect().bottom + 32;
        return passages.find(p => p.getBoundingClientRect().top <= line && p.getBoundingClientRect().bottom > line)?.id;
      });
      await expect.poll(async () => (await saved()).headingId === await reading()).toBe(true);
      expect(await reading()).not.toBe(position.headingId);
    }
    const changed = { ...position, sourceHash: '0'.repeat(64) };
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(changed)]);
    await page.goto(directory);
    await expect(go).toHaveAttribute('href', route);
    expect(await saved()).toEqual(changed);
  });
}

for (const js of [true, false]) {
  test('keyboard jumps to the real end without changing the stored position, JavaScript ' + (js ? 'on' : 'off'),
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, javaScriptEnabled: js, viewport: { width: 390, height: 844 } });
      try {
        const routes = [
          '/zh/read/a-page-and-a-system/', '/read/a-page-and-a-system/',
          ...editions.map(({ bookId, locale }) => readingRoot(bookId, locale) + (bookId === 'life' ? 'essay-01/' : 'chapter-01/')),
        ];
        for (const route of routes) {
          await page.goto(at(route));
          if (js) await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
          const skip = page.locator('a[href="#reader-chapter-end"]');
          await expect(skip).not.toBeInViewport();
          await page.locator('#main').focus();
          await page.keyboard.press(tabKey(page));
          await expect(skip).toBeFocused();
          await expect(skip).toBeInViewport();
          await page.keyboard.press('Enter');
          const end = page.locator('#reader-chapter-end');
          await expect(end).toBeFocused();
          await expect(end).toBeInViewport();
          await page.keyboard.press(tabKey(page));
          await expect(end.locator('a[rel=next]')).toBeFocused();
        }
        expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('reading.v1')))).toEqual([]);
      } finally { await page.close(); }
    });
}

async function focusBeforeRestore(page: Page, url: string, opening: string, first: Locator) {
  const gate = Promise.withResolvers<void>();
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async route => {
    await gate.promise;
    await route.continue();
  });
  try {
    await page.goto(url, { waitUntil: 'commit' });
    await expect(first).toHaveAttribute('href', opening);
    await first.focus();
    await expect(first).toBeFocused();
  } finally {
    gate.resolve();
    await page.unrouteAll({ behavior: 'wait' });
  }
}

// Exercise a mixed shelf using the position just saved by an actual scroll.
async function checkSavedShelfRows(page: Page, card: Locator) {
  for (const width of [320, 768, 1024, 1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const box = await card.locator('.shelf-actions').evaluate(group => {
      const [resume, restart] = [...group.querySelectorAll('.entry-actions a')].map(link => link.getBoundingClientRect());
      const contents = group.querySelector('button[aria-controls]')!.getBoundingClientRect();
      const note = group.querySelector('small')!.getBoundingClientRect();
      const unread = document.querySelector('#books [data-edition="work"] .entry-actions a')!.getBoundingClientRect();
      return { resume: resume.y, bottom: resume.bottom, restart: restart.y, contents: contents.y, note: note.bottom, unread: unread.y };
    });
    expect(box.note, width + 'px progress above controls').toBeLessThanOrEqual(box.resume);
    expect(Math.abs(box.restart - box.contents), width + 'px secondary actions').toBeLessThan(2);
    if (width < 480) expect(box.restart).toBeGreaterThanOrEqual(box.bottom);
    else expect(Math.abs(box.resume - box.restart), width + 'px saved actions').toBeLessThan(2);
    if (width >= 1024) expect(Math.abs(box.resume - box.unread), width + 'px mixed shelf').toBeLessThan(2);
  }
}

// Safari kept the first visit's row when saved progress arrived after the page was already painted.
test('a returning reader on a phone gets the resume button on its own row', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 });
  const root = at(readingRoot('life', 'en'));
  await page.goto(root + 'essay-46/');
  await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
  await page.mouse.move(180, 400);
  await page.mouse.wheel(0, 1000);
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, readingKey('life', 'en'))).toBe('essay-46');
  const row = page.locator('#books [data-edition="life"] .shelf-actions');
  await focusBeforeRestore(page, at('/books/'), root + 'opening/', row.locator('.entry-actions a').first());
  const [resume, restart] = [/^Continue/, /^Start again/].map(name => row.getByRole('link', { name }));
  await expect(restart).toBeFocused();
  const [first, second, contents, all] = await Promise.all([resume, restart, row.getByRole('button', { name: 'Contents' }), row]
    .map(async part => (await part.boundingBox())!));
  expect(first.width).toBeCloseTo(all.width, 0);
  expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(Math.abs(second.y - contents.y)).toBeLessThan(2);
});

if (editions.length) {
  const guideEnabled = editions.some(book => book.bookId === 'guide');
  test('mixed shelf aligns saved and unread actions', { tag: '@local' }, async ({ page }) => {
    const book = editions.find(item => item.bookId === 'life' && item.locale === 'en')!;
    const target = book.entries[46];
    await page.goto(at(previewRoot(book.bookId, 'en') + 'read/' + target.slug + '/'));
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.mouse.move(180, 400);
    await page.mouse.wheel(0, 1000);
    const key = readingKey(book.bookId, 'en');
    await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, key)).toBe(target.slug);
    await page.locator('.reader-header-books a').press('Enter');
    const card = page.locator('li[data-edition="life"]');
    await expect(card.locator('.entry-actions a')).toHaveCount(2);
    await checkSavedShelfRows(page, card);
  });

  for (const locale of ['zh', 'en'] as const) {
    // The Chinese landing page has one main link per book. The English shelf keeps its separate Start again.
    const main = locale === 'zh' ? '.landing-primary' : '.entry-actions a', heading = locale === 'zh' ? 'h3 a' : 'h2 a';
    test(locale + ' shelf separates home, opening, saved location and language', async ({ page, request }) => {
      const shelf = at(locale === 'zh' ? '/zh/books/' : '/books/');
      const books = editions.filter(item => item.locale === locale);
      await page.goto(shelf);
      const rows = page.locator('#books li');
      await expect(rows).toHaveCount(3);
      const outlines = page.locator('.shelf-outline:visible');
      const toggles = rows.locator('button[aria-controls]');
      await toggles.first().press('Enter');
      await expect(outlines.locator('a')).toHaveCount(8);
      await toggles.nth(1).press('Enter');
      await expect(outlines).toHaveCount(1);
      await expect(outlines.locator('a')).toHaveCount(10);
      await outlines.locator('a').last().press('Escape');
      await expect(toggles.nth(1)).toBeFocused();
      await expect(outlines).toHaveCount(0);
      if (!guideEnabled || locale === 'en') {
        await expect(rows.nth(2).locator('a')).toHaveCount(0);
        await expect(rows.nth(2)).toContainText(locale === 'zh' ? '写作中' : 'No English edition');
        for (const path of ['production-guide/', 'production-guide/read/', 'production-guide/read/chapter-01/']) {
          expect((await request.get(shelf + path)).status()).toBe(404);
        }
      }
      for (const { bookId, entries, title } of books) {
        const card = page.locator('li[data-edition="' + bookId + '"]');
        const home = at(previewRoot(bookId, locale));
        const root = home + 'read/';
        await expect(card.locator(heading)).toHaveAttribute('href', home);
        await expect(card.locator(main)).toHaveAttribute('href', root + 'opening/');
        await expect(card.locator(main)).toHaveAccessibleName((locale === 'zh' ? '开始阅读 · ' : 'Start reading · ') + title);
        await card.locator(heading).press('Enter');
        await expect(page.locator('.entry-buttons a').first()).toHaveAttribute('href', root + 'opening/');
        await page.locator('.entry-buttons a').nth(1).press('Enter');
        await expect(page).toHaveURL(new URL(root, page.url()).href);
        const target = entries[bookId === 'life' ? 46 : 16];
        await page.locator('.available-chapters a').nth(target.order).press('Enter');
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
        await page.mouse.move(180, 400);
        await page.mouse.wheel(0, 1000);
        const key = readingKey(bookId, locale);
        await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}').chapterId, key)).toBe(target.slug);
        await page.locator('.reader-header-books a').press('Enter');
        await expect(page).toHaveURL(new URL(shelf, page.url()).href);
        const actions = card.locator(main);
        await expect(actions).toHaveCount(locale === 'zh' ? 1 : 2);
        await expect(actions.first()).toHaveAccessibleName((locale === 'zh' ? '继续阅读 · ' : 'Continue · ') + title);
        expect((await actions.first().getAttribute('href'))?.split('#')[0]).toBe(root + target.slug + '/');
        if (locale === 'en') {
          await expect(actions.last()).toHaveAccessibleName('Start again · ' + title);
          await expect(actions.last()).toHaveAttribute('href', root + 'opening/');
        }
        await card.locator(heading).press('Enter');
        await expect(page.locator('.entry-next .resume-card')).toContainText(target.title);
        if (bookId === 'life') await expect(page.locator('.entry-next .resume-card')).toContainText(locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off');
        await page.locator('.entry-next .resume-card').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', target.slug);
        // Restoring progress must not redirect a reader who focused Start reading before hydration.
        await focusBeforeRestore(page, home, root + 'opening/', page.locator('.entry-primary'));
        const opening = page.locator('.entry-buttons a').last();
        await expect(page.locator('.entry-buttons a')).toHaveCount(3);
        await expect(opening).toHaveAttribute('href', root + 'opening/');
        await expect(opening).toBeFocused();

        await focusBeforeRestore(page, shelf, root + 'opening/', actions.first());
        // The place has arrived once the card shows it. The focused link still opens the beginning.
        if (locale === 'zh') await expect(page.locator('.landing-opening .resume-card')).toBeVisible();
        else await expect(actions).toHaveCount(2);
        const start = card.getByRole('link', { name: (locale === 'zh' ? '开始阅读 · ' : 'Start again · ') + title, exact: true });
        await expect(start).toHaveAttribute('href', root + 'opening/');
        await expect(start).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new URL(root + 'opening/', page.url()).href);
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'opening');
        await page.goto(shelf);
      }
      await page.locator('.v4-home-language').press('Enter');
      await expect(page.locator(locale === 'en' ? '.landing-primary' : '.entry-actions a')).toHaveCount(locale === 'en' && guideEnabled ? 3 : 2);
    });

    test(locale + ' shelf and book home keep one focused action for a stale opening', async ({ page }) => {
      const zh = locale === 'zh';
      const shelf = at(zh ? '/zh/books/' : '/books/');
      const home = at(previewRoot('life', locale));
      const start = home + 'read/opening/';
      const restart = zh ? '从本章开头读起' : 'Open chapter start';
      const stale = JSON.stringify({ version: 1, chapterId: 'opening', headingId: null, sourceHash: '0'.repeat(64) });
      const keys = [readingKey('work', locale), readingKey('life', locale)];
      await page.goto(shelf);
      await page.evaluate(({ keys, stale }) => keys.forEach(key => localStorage.setItem(key, stale)), { keys, stale });

      const work = page.locator('[data-edition="work"] ' + main);
      const life = page.locator('[data-edition="life"] ' + main);
      await focusBeforeRestore(page, shelf, start, life.first());
      await expect(life).toHaveText([restart]);
      await expect(life).toBeFocused();
      await expect(work).toHaveText([restart]);
      await expect(work).toHaveAttribute('href', at(readingRoot('work', locale) + 'before-we-start/'));
      const primary = page.locator('.entry-primary');
      await focusBeforeRestore(page, home, start, primary);
      // The button becomes the card in place, so the focus made before hydration stays on it.
      const card = page.locator('.entry-buttons .resume-card');
      await expect(card).toHaveAccessibleName(new RegExp('^' + restart + ' · '));
      await expect(card).toHaveAttribute('href', start);
      await expect(card).toBeFocused();
      await expect(card).toHaveAccessibleName(zh ? /从章节开头/ : /top of the chapter/);
      await expect(page.locator('.entry-buttons a')).toHaveCount(2);
      await expect(page.locator('.entry-next')).toContainText(zh ? '试读版' : 'Beta');
      await expect(page.locator('.entry-more a[href="' + home + 'about/"]')).toContainText('PDF');
      await expect(page.locator('[data-edition="work"] .entry-actions a')).toHaveText([restart]);
      expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), keys)).toEqual([stale, stale]);
    });

    test(locale + ' long contents opens around the current essay without moving the reader', async ({ page }) => {
      const route = at(readingRoot('life', locale) + 'essay-46/');
      for (const width of [390, 768, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(route);
        await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
        const before = await page.evaluate(() => window.scrollY);
        const panel = page.locator(width === 390 ? '.reader-sheet-body' : width === 768 ? '.reading-disclosure-body' : '.reader-wide-contents-scroll')
          .filter({ has: page.locator('a[aria-current=page]') });
        if (!(await panel.isVisible())) await page.locator('.reader-contents .reader-dock-action').press('Enter');
        const current = panel.locator('a[aria-current=page]');
        await expect(current).toHaveAttribute('href', route);
        await expect(current).toContainText(locale === 'zh' ? '正在读' : 'Reading now');
        await expect(current).toBeInViewport();
        await expect.poll(() => panel.evaluate(el => {
          const box = el.getBoundingClientRect(), here = el.querySelector('a[aria-current=page]')!.getBoundingClientRect();
          return Math.abs((box.top + box.bottom - here.top - here.bottom) / 2);
        })).toBeLessThan(4);
        expect(await page.evaluate(() => window.scrollY)).toBe(before);
      }
    });
  }
  test('shelf and book homes work without script at narrow and large sizes', async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
    try {
      for (const { bookId, locale } of editions) {
        const route = at(previewRoot(bookId, locale));
        for (const url of [at(locale === 'zh' ? '/zh/books/' : '/books/'), route]) {
          await page.goto(url);
          await page.evaluate(() => document.documentElement.style.setProperty('font-size', '200%', 'important'));
          for (const width of [320, 390, 768, 1280]) {
            await page.setViewportSize({ width, height: 844 });
            expect(await widthMismatch(page, width)).toBeNull();
          }
        }
        await page.locator('.entry-primary').press('Enter');
        await expect(page.locator('article')).toHaveAttribute('data-chapter-id', 'opening');
      }
    } finally { await page.close(); }
  });
}
