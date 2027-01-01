import { spawn, type ChildProcess } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { bookRoot, type ShelfId } from '../../site/config/books.ts';
import { bookmarkStorageKey } from '../../site/config/reader-scope.ts';
import { shelfEdition, shelfList, shelfNotices } from '../../site/content/shelf-books.ts';
import { readingKey } from '../../site/reading-progress/store.ts';
import { at, computer, expect, open, phone, place, prefix, readOn, ready, savedPlace, store, stored, test } from './reader.ts';

// Runs on whatever the shelf holds: each test waits for a book with a withdrawn chapter.
const withdrawn = shelfNotices().find(({ chapter, to }) => chapter !== null && to.kind === 'book');
const passage = '#passage-' + '0'.repeat(24);
test.use({ viewport: phone });

test('a withdrawn chapter keeps the saved place and the bookmark, and never opens another text', { tag: '@safari' }, async ({ page }) => {
  test.skip(!withdrawn, 'No such chapter on the shelf');
  // On a phone the way to the next chapter stands over the tools as soon as a very short chapter opens.
  await page.setViewportSize(computer);
  const { bookId, locale, route } = withdrawn!, zh = locale === 'zh';
  const home = bookRoot(bookId, locale), directory = home + 'read/', old = route.split('/').at(-2)!;
  const saved = place(old, 'a'.repeat(64));
  const bookmark = JSON.stringify([{ href: at(route) + '?v=000000000000' + passage, title: 'Invented', label: 'Invented bookmark' }]);
  const placeKey = readingKey(bookId, locale), marks = bookmarkStorageKey(bookId, locale, prefix);
  await open(page, home);
  await store(page, { [placeKey]: saved, [marks]: bookmark });

  const note = page.locator('.withdrawn-place'), card = page.locator('.resume-card');
  for (const path of [home, directory]) {
    await open(page, path);
    await expect(note, path).toContainText(zh ? '已经撤下' : 'no longer available');
    await expect(card).toHaveCount(0);
  }
  await open(page, `${directory}${shelfEdition(bookId, locale)!.entries[0].slug}/`);
  expect(await stored(page, marks), 'opening another chapter keeps the bookmark').toBe(bookmark);
  await page.getByRole('button', { name: zh ? '书签' : 'Bookmarks', exact: true }).click();
  const link = page.locator('dialog[open] .reader-bookmarks-list a');
  await expect(link).toHaveAttribute('href', at(home));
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

test('the middle of every cover on the shelf opens its book', { tag: '@safari' }, async ({ page }) => {
  test.skip(!shelfList('zh').books.length, 'No book on the shelf');
  await open(page, '/zh/shelf/');
  const covers = page.locator('.shelf-panel .book-cover');
  await expect(covers).not.toHaveCount(0);
  for (const cover of await covers.all()) {
    await cover.scrollIntoViewIfNeeded();
    expect(await cover.evaluate(element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2)?.closest('a')?.dataset.book;
    })).toBeTruthy();
  }
});

test('the line of kinds sorts the shelf by address, and a bookmark is gone after 30 days', async ({ page }) => {
  const { books, categories } = shelfList('zh'), [kind, name] = Object.entries(categories).at(-1) ?? [];
  test.skip(Object.keys(categories).length < 2, 'One kind of book needs no line');
  const shown = page.locator('.shelf-panel .shelf-books a[data-book]'), kinds = page.getByRole('group', { name: '类别' });
  const of = books.filter(({ category }) => category === kind).length;
  await open(page, '/zh/shelf/');
  await kinds.getByRole('button', { name: `${name}${of}` }).click();
  await expect(page).toHaveURL(at(`/zh/shelf/?category=${kind}`));
  await expect(kinds.locator('[aria-pressed=true]')).toContainText(name!);
  await expect(shown).toHaveCount(of);
  await kinds.getByRole('button', { name: '全部' }).click();
  await expect(page).toHaveURL(at('/zh/shelf/'));

  const marks = page.locator('.shelf-mark[data-kind=new]'), last = Math.max(0, ...await marks.evaluateAll(all => all.map(mark => Number((mark as HTMLElement).dataset.until))));
  test.skip(!last, 'Every book here is hot');
  for (const [moment, count] of [[last - 1000, 1], [last + 1000, 0]] as const) {
    await page.clock.setFixedTime(moment);
    await page.reload();
    if (count) await expect(marks.filter({ visible: true })).not.toHaveCount(0);
    else await expect(marks.filter({ visible: true })).toHaveCount(0);
  }
});

// The shelf page needs books, so this journey opens the sample shelf on a server of its own.
test.describe('the sample shelf', { tag: '@local' }, () => {
  const port = 4402, origin = `http://127.0.0.1:${port}`, shelf = origin + at('/zh/shelf/');
  // The sample shelf also holds the published books.
  const all = `${60 + shelfList('zh').books.length} 本`;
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
    await expect(count).toHaveText(all);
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
    expect(filtered).not.toBe(all);

    // A search inside the filter that finds nothing offers a way back for each condition.
    await page.getByRole('searchbox').fill('不存在的书名');
    await expect(count).toHaveText('没找到“不存在的书名”');
    await expect(page).toHaveURL(/tag=science-fiction/);
    await page.getByRole('button', { name: '清空搜索' }).last().click();
    await expect(count).toHaveText(filtered);
    await page.getByRole('button', { name: /取消筛选.*科幻/ }).click();
    await expect(count).toHaveText(all);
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

  test('a reader finds a book from the front page, reads on where they stopped, and always gets back to the shelf', async ({ page }) => {
    const id = 'sample-007' as ShelfId, book = origin + at(bookRoot(id, 'zh'));
    await page.goto(origin + at('/zh/'));
    await expect(page.locator('#shelf li')).toHaveCount(5);
    await expect(page.locator('.series-credits')).toContainText('三本书：CC BY-SA 4.0');
    await page.getByRole('link', { name: '去书架看看' }).click();
    await page.waitForURL(shelf);

    // Its own rights, how far it is written, and the closest books first. No book is in two lists.
    await page.goto(book);
    await expect(page.locator('.series-credits')).toContainText('保留所有权利');
    await expect(page.locator('.shelf-state')).toHaveText('写到第 5 章');
    await expect(page.locator('.shelf-beside h2').first()).toHaveText('晚点的飞船');
    const beside = await page.locator('.shelf-beside [data-book]').evaluateAll(links => links.map(link => link.getAttribute('data-book')));
    expect(new Set([...beside, id]).size).toBe(beside.length + 1);

    await page.locator('.shelf-chapters a').nth(1).click();
    await page.waitForURL(/read\/02\/$/);
    await ready(page);
    await readOn(page);
    expect((await savedPlace(page, id))?.chapterId).toBe('02');
    // The way back leads to the book, and from there to the shelf.
    await page.locator('.reader-header').getByRole('link', { name: '飞船晚点四十一年', exact: true }).click();
    await page.waitForURL(book);
    await expect(page.locator('.book-actions .resume-card')).toContainText('第 2 章');
    await expect(page.locator('.shelf-state')).toHaveText('写到第 5 章 · 上次读到第 2 章');
    await expect(page.locator('.book-back a')).toHaveAttribute('href', at('/zh/shelf/'));

    // The shelf is Chinese. An English book says so on its way there, and names the source of a translation.
    await page.goto(origin + at('/books/sample-012/'));
    await expect(page.getByText('Translated from a sample book that does not exist')).toBeVisible();
    await expect(page.locator('.book-back a')).toHaveText([/Books/, /Fiction & Essays · 中文/]);
  });

  test('the home page goes on from the book read last, whichever section it is in', async ({ page }) => {
    const home = origin + at('/zh/'), strip = page.locator('.landing-opening .resume-card');
    const chapter = path.join(tmpdir(), `now-that-ai-is-here-samples-60-${port}`, 'sample-009', 'zh', '02.md');
    const read = async (address: string) => { await page.goto(origin + at(address)); await ready(page); await readOn(page); };
    await page.goto(home);
    await expect(strip).toHaveCount(0);
    await read('/zh/books/everyday-life/read/opening/');
    await read('/zh/books/sample-009/read/02/');
    // Looking at another book's own page is not reading it.
    await page.goto(origin + at('/zh/books/production-guide/'));
    await page.goto(home);
    await expect(strip).toContainText('末班地铁多了一站');
    await expect(strip).toHaveAttribute('href', new RegExp('^' + at('/zh/books/sample-009/read/02/')));

    const text = readFileSync(chapter, 'utf8');
    rmSync(chapter);
    await page.goto(home);
    await expect(strip, 'without that chapter, the place before it').toContainText('第二册');
    writeFileSync(chapter, text);
    await page.goto(home);
    await expect(strip).toContainText('末班地铁多了一站');

    await read('/zh/books/everyday-life/read/opening/');
    await page.goto(home);
    await expect(strip).toContainText('第二册');
  });
});
