import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const at = (path: string) => withBasePath(path, base);
const editions = [
  ['work', 'zh', '05-enrolment-controls', '/zh/read/', '/zh/books/volume-one/'],
  ['work', 'en', '05-enrolment-controls', '/read/', '/books/volume-one/'],
  ['life', 'zh', 'essay-50', '/zh/books/everyday-life/read/', '/zh/books/everyday-life/'],
  ['life', 'en', 'essay-50', '/books/everyday-life/read/', '/books/everyday-life/'],
  ['guide', 'zh', 'chapter-01', '/zh/books/production-guide/read/', '/zh/books/production-guide/'],
] as const;

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test('route parameters and visit notices respect each book and language', async ({ page }) => {
  const keys = editions.map(([id, locale, chapter]) => ['vctw.chapter-visit.v1', base, id, locale, chapter].join(':'));
  const old = '1735689600000';
  await page.goto(at('/books/ai-wrote-it/'));
  await page.evaluate(({ keys, old }) => keys.forEach(key => localStorage.setItem(key, old)), { keys, old });

  for (const [index, [id, , chapter, root, book]] of editions.entries()) {
    await page.goto(at(root + chapter + '/') + '?route=frontend');
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator('.study-route-progress')).toHaveCount(id === 'work' ? 1 : 0);
    const notice = page.locator('.update-notice');
    if (id === 'guide') {
      await expect(notice).toHaveCount(0);
    } else {
      await expect(notice).toBeVisible();
      await expect(notice.locator('a')).toHaveAttribute('href', at(book + 'updates/'));
      await notice.getByRole('button').click();
      await expect(notice).toHaveCount(0);
      await expect.poll(() => page.evaluate(key => Number(localStorage.getItem(key)), keys[index])).toBeGreaterThan(Number(old));
    }
    const pending = keys.slice(index + 1);
    expect(await page.evaluate(list => list.map(key => localStorage.getItem(key)), pending)).toEqual(pending.map(() => old));
  }
});

test('denied storage still permits chapter navigation across all available editions', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('No storage', 'SecurityError'); },
    });
  });
  for (const [id, , chapter, root] of editions) {
    await page.goto(at(root + chapter + '/') + '?route=frontend');
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator('article h1')).toBeVisible();
    await expect(page.locator('.update-notice')).toHaveCount(0);
    const next = page.locator(id === 'work' ? '.study-route-next' : 'nav.chapter-pagination a[rel=next]');
    const destination = await next.evaluate((node: HTMLAnchorElement) => node.href);
    expect(new URL(destination).pathname.startsWith(at(root))).toBe(true);
    await next.click();
    await expect(page).toHaveURL(destination);
    await expect(page.locator('article h1')).toBeVisible();
    if (page.context().browser()?.browserType().name() === 'webkit') {
      // A client transition may inherit networkidle from the previous chapter.
      // Wait for this destination's reader before resetting to a different edition.
      const slug = new URL(destination).pathname.slice(at(root).length).replace(/\/$/, '');
      const reader = page.locator('.chapter-layout[data-enhanced="true"] article[data-chapter-id]');
      await expect(reader).toHaveAttribute('data-chapter-id', slug);
      await expect(reader.locator('h1')).toBeInViewport();
      await page.waitForLoadState('networkidle');
    }
  }
  expect(errors).toEqual([]);
});

test('opening old mixed bookmarks deduplicates revisions without rewriting the legacy key', async ({ page }) => {
  const key = 'vctw.reader-bookmarks.v1' + base;
  const path = at('/zh/read/browser-foundations/');
  const original = { href: path + '?v=abcdef012345', title: '第二章', label: '早先版本' };
  const saved = JSON.stringify([
    original, { ...original, href: path, label: '同一位置' },
    { title: 'Chapter 2', label: 'English bookmark', href: at('/read/browser-foundations/') },
  ]);
  await page.goto(at('/zh/books/ai-wrote-it/'));
  await page.evaluate(({ key, saved }) => localStorage.setItem(key, saved), { key, saved });
  for (const [url, button, label] of [
    [at('/zh/books/everyday-life/read/essay-01/'), '书签', null],
    [at('/zh/books/production-guide/read/chapter-01/'), '书签', null],
    [path, '书签', original.label],
    [at('/read/browser-foundations/'), 'Bookmarks', 'English bookmark'],
  ] as const) {
    await page.goto(url);
    await expect(page.locator('.chapter-layout')).toHaveAttribute('data-enhanced', 'true');
    await page.getByRole('button', { name: button, exact: true }).press('Enter');
    await expect(page.locator('dialog[open]')).toBeVisible();
    const links = page.locator('dialog[open] .reader-bookmarks-list a');
    await expect(links).toHaveCount(label ? 1 : 0);
    if (label) {
      await expect(links).toContainText(label);
      await links.press('Enter');
      await expect(page.locator('article h1')).toBeVisible();
      expect(new URL(page.url()).pathname).toBe(url);
    }
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(saved);
  }
});
