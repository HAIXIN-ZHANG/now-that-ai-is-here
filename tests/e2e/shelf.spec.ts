import { spawn, type ChildProcess } from 'node:child_process';
import { bookRoot } from '../../site/config/books.ts';
import { bookmarkStorageKey } from '../../site/config/reader-scope.ts';
import { editionChapters, shelfEdition, shelfNotices } from '../../site/content/shelf-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';
import { at, expect, open, phone, place, prefix, store, stored, test } from './reader.ts';

// Runs on whatever the shelf holds: each test waits for a book with a chapter that moved or was withdrawn.
const chapters = shelfNotices().filter(({ chapter, to }) => chapter !== null && (to.kind === 'chapter' || to.kind === 'book'));
const passage = '#passage-' + '0'.repeat(24);
test.use({ viewport: phone });

for (const [kind, name] of [['book', 'a withdrawn'], ['chapter', 'a renumbered']] as const) {
  test(name + ' chapter keeps the saved place and the bookmark, and never opens another text', { tag: '@safari' }, async ({ page }) => {
    const notice = chapters.find(({ to }) => to.kind === kind);
    test.skip(!notice, 'No such chapter on the shelf');
    const { bookId, locale, route, to } = notice!, zh = locale === 'zh';
    const home = bookRoot(bookId, locale), directory = home + 'read/', old = route.split('/').at(-2)!;
    const now = editionChapters(shelfEdition(bookId, locale)!).find(({ entry }) => to.route.endsWith(`/${entry.slug}/`));
    const saved = place(old, now?.entry.sha256 ?? 'a'.repeat(64));
    const bookmark = JSON.stringify([{ href: at(route) + '?v=000000000000' + passage, title: 'Invented', label: 'Invented bookmark' }]);
    const placeKey = readingKey(bookId, locale), marks = bookmarkStorageKey(bookId, locale, prefix);
    await open(page, home);
    await store(page, { [placeKey]: saved, [marks]: bookmark });

    const note = page.locator('.withdrawn-place'), card = page.locator('.resume-card');
    for (const path of [home, directory]) {
      await open(page, path);
      if (now) {
        await expect(card, path).toHaveAttribute('href', at(to.route));
        await expect(card).toContainText(now.title);
      } else {
        await expect(note, path).toContainText(zh ? '已经撤下' : 'no longer available');
        await expect(card).toHaveCount(0);
      }
    }
    await open(page, `${directory}${shelfEdition(bookId, locale)!.entries[0].slug}/`);
    expect(await stored(page, marks), 'opening another chapter keeps the bookmark').toBe(bookmark);
    await page.getByRole('button', { name: zh ? '书签' : 'Bookmarks', exact: true }).click();
    const link = page.locator('dialog[open] .reader-bookmarks-list a');
    await expect(link).toHaveAttribute('href', now ? at(to.route) + '?v=000000000000' + passage : at(home));
    if (now) return;
    await expect(link).toContainText(zh ? '本章已撤下' : 'No longer available');
    await link.click();
    await page.waitForURL('**' + home);

    // A link that someone shared opens a notice, without a word of the text.
    await page.goto(at(route));
    await expect(page.locator('h1')).toContainText(zh ? '已撤下' : 'no longer available');
    await page.locator('article a').click();
    await page.waitForURL('**' + home);
    await page.goto(at(directory));
    await expect(page.locator(`a[href="${at(route)}"]`), 'no list offers it').toHaveCount(0);
  });
}

// The shelf page needs books, so this journey opens the sample shelf on a server of its own.
test.describe('the sample shelf', { tag: '@local' }, () => {
  const port = 4402, shelf = `http://127.0.0.1:${port}${prefix}/zh/shelf/`;
  let samples: ChildProcess;
  test.beforeAll(async () => {
    samples = spawn(process.execPath, ['scripts/shelf-samples.ts', '60', String(port)], { stdio: 'ignore' });
    await expect.poll(() => fetch(shelf).then(({ status }) => status, () => 0), { timeout: 25_000 }).toBe(200);
  });
  test.afterAll(async () => {
    const closed = new Promise(done => samples.once('exit', done));
    samples.kill('SIGTERM');
    await closed;
  });

  test('a search, a filter and more books are kept in the address, and Back returns to each', async ({ page }) => {
    const count = page.locator('.shelf-count'), books = page.locator('.shelf-panel .shelf-books [data-book]');
    const sheet = page.getByRole('dialog', { name: '筛选' }), topic = sheet.getByRole('button', { name: '科幻' });
    await page.goto(shelf);
    await expect(count).toHaveText('60 本');
    await expect(books).toHaveCount(24);

    // Closing the sheet drops the choice. Only its own button applies it.
    await page.getByRole('button', { name: '筛选', exact: true }).click();
    await topic.click();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(shelf);
    await page.getByRole('button', { name: '筛选', exact: true }).click();
    await expect(topic).toHaveAttribute('aria-pressed', 'false');
    await topic.click();
    await sheet.getByRole('button', { name: /^看 \d+ 本$/ }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(shelf + '?tag=science-fiction');
    const filtered = await count.innerText();
    expect(filtered).not.toBe('60 本');

    // A search inside the filter that finds nothing offers a way back for each condition.
    await page.getByRole('searchbox').fill('不存在的书名');
    await expect(count).toHaveText('没找到“不存在的书名”');
    await expect(page).toHaveURL(/tag=science-fiction/);
    await page.getByRole('button', { name: '清空搜索' }).last().click();
    await expect(count).toHaveText(filtered);
    await page.getByRole('button', { name: /取消筛选.*科幻/ }).click();
    await expect(count).toHaveText('60 本');
    await page.goBack();
    await expect(count).toHaveText(filtered);

    await page.goto(shelf);
    await page.getByRole('button', { name: '再看 24 本' }).click();
    await expect(books).toHaveCount(48);
    await expect(books.nth(24)).toBeFocused();
    const last = books.nth(40);
    await last.scrollIntoViewIfNeeded();
    const place = await page.evaluate(() => scrollY);
    await last.click();
    await page.waitForURL(/\/books\/sample-/);
    await page.goBack();
    await expect(books).toHaveCount(48);
    await expect(books.nth(40)).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(place - 200);
  });
});
