import { englishPracticeOpen, shelfOpen } from '../../site/config/published.ts';
import { hasEdition } from '../../site/config/books.ts';
import { practiceEditions, practiceProject } from '../../site/content/practice.ts';
import { sectionAt } from '../../site/config/site-sections.ts';
import { at, computer, expect, expectReadable, open, pathOf, phone, test } from './reader.ts';

// The guide's English pages are expected from the day the register has that edition.
const guideInEnglish = hasEdition('guide', 'en');
// A topic of the project that waits for its English text. There is none once every version is in English.
const onlyInChinese = practiceProject.topics.find(({ id }) => !practiceEditions.en.topic(id));

const kinds = {
  'Chinese reading pages': [
    ['/zh/', `既然 AI 已经来了，慢慢读，动手做${shelfOpen ? '，随便写' : ''}。`], ['/zh/books/ai-wrote-it/', 'AI 写完了，能跑，然后呢？'],
    ['/zh/books/everyday-life/', '省下来的时间，去哪儿了？'], ['/zh/books/production-guide/', '活交给 AI，我去钓会儿鱼'],
    ['/zh/read/', '目录'], ['/zh/books/everyday-life/read/', '目录'], ['/zh/read/map/', '全书地图'], ['/zh/read/parts/1/', '一个页面连着什么'],
    ['/zh/read/browser-foundations/', '页面出现之前，浏览器在忙什么？'], ['/zh/read/original-browser-foundations/', '页面出现之前，浏览器在忙什么？'],
    ['/zh/books/everyday-life/read/essay-05/', '对方三分钟就回了，我怎么又等了两个星期？'],
    ['/zh/books/production-guide/read/chapter-01/', '改完以后，能不能顺手别把它弄坏？'],
    ['/zh/updates/', '全部更新'], ['/zh/books/volume-one/updates/', '这一版改了什么'], ['/zh/books/volume-one/known-issues/', '已知问题'], ['/zh/books/everyday-life/about/', '关于这一版'],
    ...shelfOpen ? [['/zh/shelf/', '随便写']] : [],
  ],
  'practice pages': [
    ['/zh/practice/', '动手做'], ['/zh/practice/how-to-use/', '怎么用'], ['/zh/practice/course-signup/', '课程报名系统'], ['/zh/practice/frontend/', '前端'],
    ['/zh/practice/git-and-github/', 'Git 和 GitHub'], ['/zh/practice/git-and-github/git-04-undo/', '撤回还没提交的改动'],
  ],
  'English pages': [
    ['/', 'Now That AI Is Here'], ['/books/ai-wrote-it/', 'AI Wrote It. It Runs. Then What?'],
    ['/books/everyday-life/', 'Where Does the Saved Time Go?'], ['/read/', 'Contents'], ['/read/map/', 'A map of the book'],
    ['/read/parts/1/', 'What a page connects to'], ['/read/browser-foundations/', 'How the Browser Builds a Page'],
    ['/books/everyday-life/read/essay-05/', 'If They Replied in Three Minutes, How Come I Waited Another Fortnight?'],
    ['/updates/', 'All updates'], ['/books/volume-one/updates/', 'What changed in this edition'], ['/books/everyday-life/known-issues/', 'Known issues'],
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

test('a missing page says so in the right language and leads to every section and home', { tag: '@smoke' }, async ({ page, allowStatus }) => {
  allowStatus(404);
  const missing = '这一页好像走丢了', contents = /^目录/, books = /^慢慢读/, practice = /^动手做/;
  // The shelf is a way out from its first published book on.
  const shelf = shelfOpen ? [/^随便写/] : [], shelfInChinese = shelfOpen ? [/^Fiction & Essays/] : [];
  for (const [path, heading, home, ways, first] of [
    // The contents of a book come first only on an address of that book.
    ['/zh/read/nowhere/', missing, '/zh/', [contents, books, practice, ...shelf], '/zh/read/'],
    ['/zh/books/everyday-life/read/nowhere/', missing, '/zh/', [contents, books, practice, ...shelf], '/zh/books/everyday-life/read/'],
    ['/zh/practice/nowhere/', missing, '/zh/', [practice, books, ...shelf], '/zh/practice/'],
    ['/zh/nowhere/', missing, '/zh/', [books, practice, ...shelf], '/zh/#books'],
    // Any other book's address is one of the shelf's.
    ['/zh/books/nowhere/', missing, '/zh/', [...shelf, books, practice], shelfOpen ? '/zh/shelf/' : '/zh/#books'],
    ['/read/nowhere/', 'This page seems to have wandered off', '/', [/^Contents/, /^Books/, englishPracticeOpen ? /^Practice\s*Small jobs/ : /^Practice\s*No English edition yet\s*Open in Chinese/, ...shelfInChinese], '/read/'],
    // Without an English edition of the guide there are no contents to offer.
    ['/books/production-guide/nowhere/', 'This page seems to have wandered off', '/', [...guideInEnglish ? [/^Contents/] : [], /^Books/, /^Practice/, ...shelfInChinese],
      guideInEnglish ? '/books/production-guide/read/' : '/#books'],
  ] as const) {
    expect((await open(page, path!))?.status(), path).toBe(404);
    await expect(page.locator('.reader-missing h1'), path).toHaveText(heading!);
    await expect(page, path).toHaveTitle(new RegExp('^' + heading));
    const links = page.locator('.reader-missing nav a');
    await expect(links, path).toHaveText([...ways]);
    await expect(links.first(), path).toHaveAttribute('href', at(first));
    // The header marks the section of the address, and none where there is none.
    await expect(page.locator('.v4-home-sections [aria-current]'), path).toHaveCount(sectionAt(path) && (shelfOpen || sectionAt(path) !== 'shelf') ? 1 : 0);
    await page.locator('.reader-missing-home').click();
    await expect(page).toHaveURL(at(home!));
  }
});

test('the guide is offered in the languages it has, and says which chapters are drafts', async ({ page, request }) => {
  for (const path of ['', 'read/', 'read/chapter-01/', 'read/incident/']) {
    expect((await request.get(at('/books/production-guide/' + path))).status(), path).toBe(guideInEnglish ? 200 : 404);
  }
  await open(page, '/');
  const guide = page.locator('#books [data-edition="guide"]'), missing = guide.getByText('No English edition yet');
  await expect(missing).toHaveCount(guideInEnglish ? 0 : 1);
  await expect(guide.locator('h3 a')).toHaveCount(guideInEnglish ? 1 : 0);
  if (!guideInEnglish) await expect(guide.locator('a')).toHaveCount(0);
  for (const [root, draft, notice] of [['/zh', '初稿', '初稿 · 作者修订中'], ...guideInEnglish ? [['', 'Draft', 'Draft · The author is still revising']] : []]) {
    await open(page, root + '/books/production-guide/read/');
    await expect(page.locator('.available-chapters a', { has: page.getByText(draft, { exact: true }) })).toHaveCount(3);
    await open(page, root + '/books/production-guide/read/incident/');
    await expect(page.locator('.reader-adaptation-note')).toHaveText(notice);
  }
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
  for (const path of ['/', '/books/ai-wrote-it/', '/read/', '/books/everyday-life/', ...guideInEnglish ? ['/books/production-guide/read/'] : []]) {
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
    ...onlyInChinese ? [[`/zh/practice/course-signup/${onlyInChinese.id}/`, '/#practice', '英文首页，English home']] : [],
    ...guideInEnglish ? [] : [['/zh/books/production-guide/', '/', '英文首页']],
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
