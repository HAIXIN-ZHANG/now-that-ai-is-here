import type { Page } from '@playwright/test';
import { practiceEditions, practiceList, practiceLists, practiceProject, practiceTopic } from '../../site/content/practice.ts';
import { at, expect, open, phone, store, test } from './reader.ts';

const first = '/zh/practice/course-signup/git-01-first-commit/', undo = '/zh/practice/git-and-github/git-04-undo/';
const strings = '/zh/practice/javascript/javascript-strings-and-template-literals/';
const resume = (page: Page) => page.locator('.resume-card');
const goal = (page: Page) => page.locator('.practice-goal-list input').first();
// Works in every browser: the page falls back to the older copy command, and the test reads what it copied.
const recordCopy = (page: Page) => page.addInitScript(() => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  document.addEventListener('copy', () => { document.documentElement.dataset.copied = (document.activeElement as HTMLTextAreaElement).value; });
});

test.use({ viewport: phone });

test('a reader finds a topic, copies its prompt, ticks a goal and finds it ticked later', { tag: ['@smoke', '@safari'] }, async ({ page }) => {
  await recordCopy(page);
  await open(page, '/zh/practice/');
  await page.getByRole('link', { name: /^Git 和 GitHub \d+ 个/ }).click();
  await page.getByRole('link', { name: /撤回还没提交的改动/ }).click();
  await expect(page).toHaveURL(at(undo));
  await page.getByRole('button', { name: '复制 prompt' }).click();
  await expect(page.getByRole('button', { name: '已复制，去贴给 AI' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.dataset.copied)).toBe(practiceTopic('git-04-undo')!.prompt);
  await page.locator('.practice-goal-list label').first().click();
  await page.reload();
  await expect(goal(page)).toBeChecked();
  await open(page, '/zh/practice/');
  await expect(resume(page)).toContainText('Git 和 GitHub · 第 6 个');
  await resume(page).click();
  await expect(goal(page)).toBeChecked();
});

test('a reader can go past the text to the work, and back', { tag: '@safari' }, async ({ page }) => {
  await recordCopy(page);
  await open(page, strings);
  await page.getByRole('link', { name: '直接动手' }).click();
  await expect(page.getByRole('heading', { name: '换你动手' })).toBeInViewport();
  // Where the work happens and what it costs come before the prompt.
  const [cost, copy] = await Promise.all([page.locator('.topic-facts').getByText('免费版也可以试'), page.getByRole('button', { name: '复制 prompt' })].map(async part => (await part.boundingBox())!.y));
  expect(cost).toBeLessThan(copy!);
  await page.getByRole('link', { name: '回到讲解' }).click();
  await expect(page.getByText('偶尔会收到这样一封邮件')).toBeInViewport();
  // Once the prompt is copied, the same place at the top leads to the help.
  await page.getByRole('button', { name: '看全文' }).click();
  await expect(page.locator('#prompt-text')).toBeVisible();
  await page.getByRole('button', { name: '复制 prompt' }).click();
  await expect(page.getByRole('link', { name: /^卡住了，回到这一页/ })).toBeVisible();
  await page.reload();
  await page.getByRole('link', { name: '卡住了，去拿一句话' }).click();
  await expect(page.getByRole('heading', { name: '卡住了' })).toBeInViewport();
});

test('the contents name what to do first, where the reader is and what is finished', async ({ page }) => {
  await open(page, strings);
  await store(page, { 'vctw.practice.v1': JSON.stringify({ last: null, known: ['javascript-strings-and-template-literals'], checked: [] }) });
  await page.reload();
  await page.locator('.topic-contents summary').click();
  const list = page.getByRole('navigation', { name: 'JavaScript目录' });
  await expect(list.getByText('圈起来的先做')).toBeVisible();
  const current = list.getByRole('link', { name: /字符串和模板字符串/ });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current).toHaveAccessibleName(/先做.*会了/);
  // Choosing a heading of this page closes the contents.
  await page.getByRole('navigation', { name: '这一页' }).getByRole('link', { name: '拼砸了，长什么样' }).click();
  await expect(list).toBeHidden();
  await expect(page.getByRole('heading', { name: '拼砸了，长什么样' })).toBeInViewport();
});

test('on a phone the contents open at the topic the reader is on, and the page stays where it is', { tag: '@safari' }, async ({ page }) => {
  await open(page, `/zh/practice/course-signup/${practiceProject.topics.at(-1)!.id}/`);
  await page.evaluate(() => window.scrollTo(0, 300));
  // Playwright's own click scrolls to a row that stays in place, so the page opens the list itself.
  await page.locator('.topic-contents summary').evaluate((summary: HTMLElement) => summary.click());
  await expect(page.locator('.topic-contents nav a[aria-current]')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(300);
});

test('the card at the door sells a seat that is not there, and its topic leads to the project', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/zh/practice/');
  const card = page.getByRole('group', { name: '一张报名卡片，可以按' }), enrol = card.getByRole('button', { name: '报名' }), again = card.getByRole('button', { name: '再来一次' });
  for (const left of [2, 1, 0, -1]) {
    await expect(again).toBeHidden();
    await enrol.click();
    await expect(card.getByRole('status')).toHaveText(`还剩 ${left} 个位子`);
  }
  await again.click();
  // The button that was pressed is gone, so the keyboard goes on from the one beside it.
  await expect(enrol).toBeFocused();
  await expect(card.getByRole('status')).toHaveText('还剩 3 个位子');
  await page.getByRole('link', { name: '修好它' }).click();
  await expect(page.locator('h1')).toHaveText('还剩 -1 个位子');
  await expect(card).toBeVisible();
  await expect(page.getByRole('button', { name: '复制这段代码' })).toBeVisible();
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(at(`/zh/practice/course-signup/${practiceProject.topics[0]!.id}/`));
});

test('the project starts at its first topic and goes on to the next', { tag: '@smoke' }, async ({ page }) => {
  await open(page, '/zh/practice/');
  await page.getByRole('link', { name: '打开这个项目' }).click();
  await page.getByRole('link', { name: '从第 1 个开始' }).click();
  for (const topic of practiceProject.topics.slice(0, 2)) {
    await expect(page.locator('h1')).toHaveText(topic.title);
    await page.locator('a[rel="next"]').click();
  }
  await expect(page.locator('h1')).toHaveText(practiceProject.topics[2]!.title);
  await open(page, `/zh/practice/course-signup/${practiceProject.topics.at(-1)!.id}/`);
  await expect(page.locator('a[rel="next"]')).toHaveCount(0);
});

test('what the reader already knows moves the suggested next topic everywhere', async ({ page }) => {
  await open(page, first);
  await page.getByText('这个主题我会了').click();
  for (const path of ['/zh/', '/zh/books/ai-wrote-it/']) {
    await open(page, path);
    await expect(page.locator('main')).toContainText('接下来 · 课程报名系统 · 第 6 个');
  }
  await open(page, '/zh/practice/course-signup/');
  await expect(page.getByRole('link', { name: '接着做第 6 个' })).toBeVisible();
  await expect(page.getByText('会了 1 个。')).toBeVisible();
  // The same topic counts in its own checklist.
  await open(page, '/zh/practice/git-and-github/');
  await expect(page.getByRole('checkbox', { name: '第一次提交，我会了' })).toBeChecked();
  // A tick moves the count, and the rows stay where they are.
  const progress = page.locator('.practice-progress'), rows = page.locator('.row-list').first(), top = (await rows.boundingBox())!.y;
  await expect(progress).toContainText('会了 1 个');
  await page.getByRole('checkbox', { checked: false }).first().check();
  await expect(progress).toContainText('会了 2 个');
  expect((await rows.boundingBox())!.y).toBe(top);
  await open(page, '/zh/practice/');
  await resume(page).click();
  await expect(page).toHaveURL(at('/zh/practice/course-signup/git-07-remote/'));
});

test('the front page shows one field of lists at a time, and Back returns to it', async ({ page }) => {
  await open(page, '/zh/practice/');
  const field = (name: string) => page.getByRole('tab', { name: new RegExp('^' + name) }), list = page.getByRole('link', { name: /^SQL 和 Postgres \d+ 个 问错了/ });
  await expect(field('通用基础')).toHaveAttribute('aria-selected', 'true');
  await expect(list).toBeHidden();
  await field('数据库').click();
  await expect(list).toBeVisible();
  await list.click();
  await expect(page).toHaveURL(at('/zh/practice/sql-and-postgres/'));
  await page.goBack();
  await expect(field('数据库')).toHaveAttribute('aria-selected', 'true');
  await expect(list).toBeVisible();
});

test('an English reader keeps the place and the ticks from version 1, and goes on to version 2', async ({ page }) => {
  const { topics, versions } = practiceEditions.en.project, end = versions[0]!.stages!.at(-1)!.end, ids = topics.map(({ id }) => id);
  await open(page, '/practice/');
  // Saved when the edition had version 1 only: halfway, then finished.
  await store(page, { 'vctw.practice.v1': JSON.stringify({ last: 'course-signup/' + ids[4], known: ids.slice(0, 4), checked: [] }) });
  await open(page, '/practice/course-signup/');
  await expect(page.getByRole('link', { name: 'Go on with topic 5', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: `Start with topic ${end + 1}`, exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(4);
  await store(page, { 'vctw.practice.v1': JSON.stringify({ last: 'course-signup/' + ids[end - 1], known: ids.slice(0, end), checked: [] }) });
  await open(page, '/practice/');
  await resume(page).click();
  await expect(page).toHaveURL(at(`/practice/course-signup/${ids[end]}/`));
});

test('looking around does not change the place in practice', async ({ page }) => {
  await open(page, first);
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(at('/zh/practice/course-signup/git-07-remote/'));
  await open(page, '/zh/practice/');
  await expect(resume(page)).toHaveCount(0);
  await open(page, first);
  await page.locator('.practice-goal-list label').first().click();
  await open(page, '/zh/practice/javascript/javascript-variables-and-basic-types/');
  await open(page, '/zh/practice/');
  await expect(resume(page)).toContainText('课程报名系统 · 第 5 个');
});

test('a finished list offers nothing to go on with', async ({ page }) => {
  await open(page, '/zh/practice/');
  const topics = practiceList('learning-with-ai').topics.map(topic => topic.id);
  await store(page, { 'vctw.practice.v1': JSON.stringify({ last: topics[0], known: topics, checked: [] }) });
  await page.reload();
  await expect(page.getByRole('link', { name: '修好它' })).toBeVisible();
  await expect(resume(page)).toHaveCount(0);
});

test('lists and topics that are not written say so and lead nowhere', async ({ page }) => {
  const isMissing = ({ id }: { id: string }) => !practiceTopic(id);
  const empty = practiceLists.find(list => list.topics.every(isMissing)), started = practiceLists.find(list => list.topics.some(isMissing) && list !== empty);
  test.skip(!empty && !started, 'Every topic is written.');
  if (empty) {
    await open(page, '/zh/practice/');
    await expect(page.locator('li', { hasText: empty.name }).last()).toHaveText(empty.name + '还没写');
    await expect(page.getByRole('link', { name: empty.name, exact: true })).toHaveCount(0);
  }
  if (started) {
    await open(page, `/zh/practice/${started.slug}/`);
    const missing = started.topics.find(isMissing)!;
    await expect(page.getByText(missing.title)).toHaveCount(1);
    await expect(page.getByRole('link', { name: missing.title })).toHaveCount(0);
  }
});

test('when copying is refused, the whole prompt is ready to copy by hand', { tag: '@safari' }, async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = () => false;
  });
  await open(page, undo);
  await page.getByRole('button', { name: '复制 prompt' }).click();
  const field = page.getByRole('textbox', { name: '手动复制这段文字' });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(practiceTopic('git-04-undo')!.prompt);
});

test('practice that costs money says so before the copy button', async ({ page }) => {
  for (const [path, text] of [['/zh/practice/aws/aws-01-account/', '练完一定要清理'], ['/zh/practice/calling-models/ai-api-01-first-call/', '月费分开收钱']]) {
    await open(page, path!);
    await expect(page.locator('.practice-cost')).toContainText(text!);
    expect(await page.locator('.practice-cost').evaluate(cost => {
      const copy = [...document.querySelectorAll('button')].find(button => button.textContent!.includes('复制 prompt'))!;
      return Boolean(cost.compareDocumentPosition(copy) & Node.DOCUMENT_POSITION_FOLLOWING);
    })).toBe(true);
  }
});

test('an English learner copies a prompt, resumes and switches language on the same topic', async ({ page }) => {
  const edition = practiceEditions.en;
  test.skip(!edition.open, 'The project is not available in English yet');
  const route = first.slice(3);
  await recordCopy(page);
  await open(page, route);
  await page.getByRole('button', { name: 'Copy the prompt', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.dataset.copied)).toBe(edition.topic('git-01-first-commit')!.prompt);
  await open(page, edition.root);
  await resume(page).click();
  await expect(page).toHaveURL(at(route));
  await page.locator('.v4-home-language').click();
  await expect(page).toHaveURL(at(first));
  // The Chinese prompt has not been copied yet, so its page still leads there.
  await expect(page.getByRole('link', { name: '直接动手' })).toBeVisible();
  await page.locator('.v4-home-language').click();
  await expect(page).toHaveURL(at(route));
  await expect(page.getByRole('link', { name: 'Stuck? Get a line to paste' })).toBeVisible();
});
