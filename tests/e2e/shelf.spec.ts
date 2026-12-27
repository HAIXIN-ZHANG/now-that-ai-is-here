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
