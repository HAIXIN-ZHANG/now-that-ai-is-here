import { shelfOpen } from '../../site/config/published.ts';
import { at, computer, expect, expectReadable, open, pathOf, phone, test } from './reader.ts';

const kinds = {
  'Chinese reading pages': [
    ['/zh/', `既然 AI 已经来了，慢慢读，动手做${shelfOpen ? '，随便写' : ''}。`], ['/zh/books/ai-wrote-it/', 'AI 写完了，能跑，然后呢？'],
    ['/zh/books/everyday-life/', '省下来的时间，去哪儿了？'], ['/zh/books/production-guide/', '活交给 AI，我去钓会儿鱼'],
    ['/zh/read/', '目录'], ['/zh/books/everyday-life/read/', '目录'], ['/zh/read/map/', '全书地图'], ['/zh/read/parts/1/', '一个页面连着什么'],
    ['/zh/read/browser-foundations/', '页面出现之前，浏览器在忙什么？'], ['/zh/read/original-browser-foundations/', '页面出现之前，浏览器在忙什么？'],
    ['/zh/books/everyday-life/read/essay-05/', '对方三分钟就回了，我怎么又等了两个星期？'],
    ['/zh/books/production-guide/read/chapter-01/', '改完以后，能不能顺手别把它弄坏？'],
    ['/zh/books/volume-one/updates/', '这一版改了什么'], ['/zh/books/volume-one/known-issues/', '已知问题'], ['/zh/books/everyday-life/about/', '关于这一版'],
    ...shelfOpen ? [['/zh/shelf/', '随便写']] : [],
  ],
  'practice pages': [
    ['/zh/practice/', '动手做'], ['/zh/practice/how-to-use/', '怎么用'], ['/zh/practice/course-signup/', '课程报名系统'], ['/zh/practice/frontend/', '前端'],
    ['/zh/practice/git-and-github/', 'Git 和 GitHub'], ['/zh/practice/git-and-github/git-04-undo/', '撤回还没提交的改动'],
  ],
  'English pages': [
    ['/', 'On software, work, and everyday life.'], ['/books/ai-wrote-it/', 'AI Wrote It. It Runs. Then What?'],
    ['/books/everyday-life/', 'Where Does the Saved Time Go?'], ['/read/', 'Contents'], ['/read/map/', 'A map of the book'],
    ['/read/parts/1/', 'What a page connects to'], ['/read/browser-foundations/', 'How the Browser Builds a Page'],
    ['/books/everyday-life/read/essay-05/', 'If They Replied in Three Minutes, How Come I Waited Another Fortnight?'],
    ['/books/volume-one/updates/', 'What changed in this edition'], ['/books/everyday-life/known-issues/', 'Known issues'],
  ],
};

for (const [name, pages] of Object.entries(kinds)) {
  test(`${name} open with their own heading`, { tag: '@smoke' }, async ({ page }) => {
    for (const [path, heading] of pages) {
      expect((await open(page, path!))?.status(), path).toBe(200);
      await expect(page.locator('html'), path).toHaveAttribute('lang', path!.startsWith('/zh/') ? 'zh-CN' : 'en');
      await expect(page.locator('h1'), path).toHaveText(heading!);
      await expectReadable(page.locator('h1'), path);
    }
  });
}

test('the old bookshelf addresses still show the home page', async ({ page }) => {
  for (const [path, home] of [['/zh/books/', '/zh/'], ['/books/', '/']]) {
    await open(page, path!);
    await expect(page.locator('#books li[data-edition]')).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp('now-that-ai-is-here' + home + '$'));
  }
});

test('a missing page says so in the right language and leads home', { tag: '@smoke' }, async ({ page, allowStatus }) => {
  allowStatus(404);
  for (const [path, heading, home] of [
    ['/zh/read/nowhere/', '这一页好像走丢了', '/zh/'], ['/zh/books/nowhere/', '这一页好像走丢了', '/zh/'],
    ['/read/nowhere/', 'This page seems to have wandered off', '/'],
  ]) {
    expect((await open(page, path!))?.status(), path).toBe(404);
    await expect(page.locator('.reader-missing h1'), path).toHaveText(heading!);
    await expect(page, path).toHaveTitle(new RegExp('^' + heading));
    await page.locator('.reader-missing-home').click();
    await expect(page).toHaveURL(at(home!));
  }
});

test('the guide is offered in Chinese only, and says which chapters are drafts', async ({ page, request }) => {
  for (const path of ['', 'read/', 'read/chapter-01/', 'read/incident/']) {
    expect((await request.get(at('/books/production-guide/' + path))).status(), path).toBe(404);
  }
  await open(page, '/');
  await expect(page.locator('#books [data-edition="guide"]')).toContainText('No English edition yet');
  await expect(page.locator('#books [data-edition="guide"] a')).toHaveCount(0);
  await open(page, '/zh/books/production-guide/read/');
  await expect(page.locator('.available-chapters a')).toHaveCount(21);
  await expect(page.locator('.available-chapters a', { has: page.getByText('初稿', { exact: true }) })).toHaveCount(3);
  await open(page, '/zh/books/production-guide/read/incident/');
  await expect(page.locator('.reader-adaptation-note')).toHaveText('初稿 · 作者修订中');
});

test('the link up one level names where it goes', async ({ page }) => {
  for (const [path, name, destination] of [
    ['/zh/read/', 'AI 写完了，能跑，然后呢？', '/zh/books/ai-wrote-it/'], ['/read/parts/1/', 'Back to contents', '/read/'],
    ['/zh/books/production-guide/known-issues/', '活交给 AI，我去钓会儿鱼', '/zh/books/production-guide/'],
    ['/zh/practice/git-and-github/', '动手做', '/zh/practice/'],
  ]) {
    await open(page, path!);
    await page.locator('.page-back').and(page.getByRole('link', { name, exact: true })).click();
    await expect(page, path).toHaveURL(at(destination!));
  }
});

test('the language link opens the same page in the other language', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  for (const path of ['/', '/books/ai-wrote-it/', '/read/', '/books/everyday-life/']) {
    await open(page, '/zh' + path);
    await page.locator('.v4-home-bar a[hreflang="en"]').click();
    await expect(page).toHaveURL(at(path));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('.v4-home-bar a[hreflang="zh"]').click();
    await expect(page).toHaveURL(at('/zh' + path));
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('a page without a translation says that its language link opens a home page', async ({ page, allowStatus }) => {
  allowStatus(404);
  for (const [path, home, name] of [
    ['/zh/practice/', '/', '英文首页'], ['/zh/practice/course-signup/git-01-first-commit/', '/', '英文首页'],
    ['/zh/books/production-guide/', '/', '英文首页'],
    ['/books/nowhere/', '/zh/', '中文首页'],
  ]) {
    await open(page, path!);
    await page.locator('.v4-home-bar').getByRole('link', { name, exact: true }).click();
    await expect(page, path).toHaveURL(at(home!));
  }
});

test('the footer leads to a book and to what changed in it, on a phone and a computer', async ({ page }) => {
  for (const size of [phone, computer]) {
    await page.setViewportSize(size);
    await open(page, '/zh/books/ai-wrote-it/');
    const footer = page.getByRole('contentinfo');
    const group = footer.locator('nav > *').filter({ has: page.locator('a[href$="/books/volume-one/updates/"]') }).filter({ visible: true });
    if (size === phone) await group.locator(':scope > summary').click();
    await group.getByRole('link', { name: '第一册更新', exact: true }).click();
    await expect(page.locator('h1')).toHaveText('这一版改了什么');
  }
  // Each entry opens the section it describes.
  const entry = page.locator('.update-log h3 a').first();
  const href = await entry.getAttribute('href');
  await entry.click();
  await expect(page).toHaveURL(new RegExp(RegExp.escape(pathOf(href)!)));
  await expectReadable(page.locator('article :target'));
});
