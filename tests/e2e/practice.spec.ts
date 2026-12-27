import { expect, test } from '@playwright/test';
import { withBasePath } from '../../site/config/deployment.ts';
import { listPlaces, listState, practiceList, practiceLists, practiceProject, practiceTopic, type PracticeList } from '../../site/content/practice.ts';

const url = (path: string) => withBasePath('/zh/' + path, process.env.NEXT_PUBLIC_BASE_PATH ?? '');
const topic = 'practice/git-and-github/git-04-undo/';
// The panel on Volume I's introduction. landing-page.spec.ts covers the project home.
const volumeOne = 'books/ai-wrote-it/';
test.use({ viewport: { width: 390, height: 844 } });

test('a reader finds a checklist, copies a prompt and returns from Volume I', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Reading the clipboard back needs Chromium.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(url(volumeOne));
  await page.getByRole('link', { name: '挑一份清单' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '动手做' })).toBeVisible();
  await expect(page.locator('.v4-home-practice')).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Git 和 GitHub', exact: true }).click();
  await page.getByRole('link', { name: /撤回还没提交的改动/ }).click();
  await expect(page).toHaveURL(new RegExp(topic + '$'));

  await page.getByRole('button', { name: '复制 prompt' }).click();
  await expect(page.getByRole('button', { name: '已复制，去贴给 AI' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(practiceTopic('git-04-undo')!.prompt);

  await page.goto(url(volumeOne));
  const panel = page.locator('.practice-panel');
  await expect(panel).toContainText('上次做到 · Git 和 GitHub · 第 6 个');
  await panel.getByRole('link', { name: /接着来/ }).click();
  await expect(page).toHaveURL(new RegExp(topic + '$'));
});

test('the project runs from its first topic to its last without leaving it', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Copying needs Chromium permissions.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(url('practice/'));
  await page.getByRole('link', { name: '从第 1 版开始' }).click();
  await page.getByRole('link', { name: '从第 1 个开始' }).click();
  const folder = page.locator('.practice-facts > div', { hasText: '在哪做' }).locator('dd');
  const titles = [];
  const total = practiceProject.topics.length;
  for (let position = 1; position <= total; position++) {
    await expect(page.locator('.practice-contents summary')).toContainText(`${position} / ${total}`);
    titles.push(await page.getByRole('heading', { level: 1 }).textContent());
    // The folder changes for the JavaScript topics and back again, so the page itself has to say so.
    if (position === 11) await expect(folder).toHaveText(/^js-practice 文件夹，/);
    if (position === 16) await expect(folder).toHaveText(/^course-signup 文件夹。/);
    if (position < total) await page.locator('a[rel="next"]').click();
  }
  expect(titles).toEqual(practiceProject.topics.map(item => item.title));
  await expect(page.locator('a[rel="next"]')).toHaveCount(0);

  await page.goto(url('practice/course-signup/git-github-pages/'));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /practice\/git-and-github\/git-github-pages\/$/);
  await expect(page.locator('a[rel="next"]')).toContainText('下一个 · 8');

  await page.getByRole('button', { name: '复制 prompt' }).click();
  await expect(page.getByRole('button', { name: '已复制，去贴给 AI' })).toBeVisible();
  await page.goto(url('practice/'));
  await expect(page.locator('.resume-card')).toContainText('课程报名系统 · 第 7 个');
  await expect(page.getByRole('link', { name: '从第 1 版开始' })).toHaveCount(0);
  await page.getByRole('link', { name: '打开这个项目' }).click();
  await expect(page.getByRole('link', { name: '接着做第 7 个' })).toBeVisible();
  await page.getByRole('checkbox', { name: '用 GitHub Pages 放上网，我会了' }).check();
  // Going on means the next topic, not back to the start.
  await expect(page.getByRole('link', { name: '接着做第 8 个' })).toBeVisible();
  await expect(page.getByText('会了 1 个。')).toBeVisible();
});

test('a tick or going on keeps the place, and looking around does not', async ({ page }) => {
  const resume = page.locator('.resume-card');
  await page.goto(url('practice/course-signup/git-01-first-commit/'));
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/course-signup\/git-07-remote\/$/);
  await page.goto(url('practice/'));
  await expect(page.getByRole('link', { name: '从第 1 版开始' })).toBeVisible();
  await expect(resume).toHaveCount(0);

  await page.goto(url('practice/course-signup/git-01-first-commit/'));
  await page.locator('.practice-goal-list label').first().click();
  await page.reload();
  await expect(page.locator('.practice-goal-list input').first()).toBeChecked();
  await page.goto(url('practice/'));
  await expect(resume).toContainText('课程报名系统 · 第 5 个');
  await resume.click();
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/course-signup\/git-07-remote\/$/);
  await page.goto(url('practice/javascript/javascript-variables-and-basic-types/'));
  await page.goto(url('practice/'));
  await expect(resume).toContainText('课程报名系统 · 第 6 个');
});

test('the project goes on from a topic reached through its checklist', async ({ page }) => {
  await page.goto(url('practice/git-and-github/git-01-first-commit/'));
  await page.locator('.practice-goal-list label').first().click();
  await page.goto(url('practice/'));
  await expect(page.locator('.resume-card')).toContainText('Git 和 GitHub · 第 1 个');
  await page.goto(url('practice/course-signup/'));
  await expect(page.getByRole('link', { name: '接着做第 5 个' })).toBeVisible();
  await page.goto(url('practice/git-and-github/git-01-first-commit/'));
  await page.getByText('这个我会了').click();
  await page.goto(url('practice/course-signup/'));
  await page.getByRole('link', { name: '接着做第 6 个' }).click();
  await expect(page).toHaveURL(/course-signup\/git-07-remote\/$/);
});

test('Volume I, the practice page and the project agree on where to go on', async ({ page }) => {
  await page.goto(url('practice/course-signup/git-01-first-commit/'));
  await page.locator('.practice-goal-list label').first().click();
  await page.goto(url(volumeOne));
  await expect(page.locator('.practice-panel')).toContainText('上次做到 · 课程报名系统 · 第 5 个');
  await page.goto(url('practice/course-signup/git-01-first-commit/'));
  await page.getByText('这个我会了').click();

  await page.goto(url(volumeOne));
  await expect(page.locator('.practice-panel')).toContainText('接下来 · 课程报名系统 · 第 6 个');
  await page.goto(url('practice/course-signup/'));
  await expect(page.getByRole('link', { name: '接着做第 6 个' })).toBeVisible();
  await page.goto(url('practice/'));
  await expect(page.locator('.resume-card')).toContainText('课程报名系统 · 第 6 个');
  await page.locator('.resume-card').click();
  await expect(page).toHaveURL(/course-signup\/git-07-remote\/$/);
});

test('a finished list offers nothing to go on with', async ({ page }) => {
  const finish = (list: PracticeList) => page.evaluate(([last, known]) =>
    localStorage.setItem('vctw.practice.v1', JSON.stringify({ last, known, checked: [] })),
  [listPlaces(list)[0].id, list.topics.map(item => item.id)] as const);
  await page.goto(url('practice/'));
  await finish(practiceList('learning-with-ai'));
  await page.reload();
  await expect(page.locator('.resume-card')).toHaveCount(0);
  await expect(page.getByRole('link', { name: '从第 1 版开始' })).toBeVisible();
  // This checklist shares topics with the project, so the project has begun.
  await finish(practiceList('git-and-github'));
  await page.reload();
  await expect(page.locator('.resume-card')).toHaveCount(0);
  const project = page.getByRole('link', { name: '打开这个项目' });
  const strong = (await project.getAttribute('class'))!;
  await project.click();
  await expect(page.getByRole('link', { name: /^接着做第/ })).toBeVisible();
  await page.goto(url('practice/'));
  await finish(practiceProject);
  await page.reload();
  await expect(page.locator('.resume-card')).toHaveCount(0);
  await expect(project).toBeVisible();
  // Nothing is left to do in it, so it no longer stands out.
  expect(await project.getAttribute('class')).not.toBe(strong);
  await page.goto(url(volumeOne));
  await expect(page.getByRole('link', { name: '挑一份清单' })).toBeVisible();
});

test('unwritten lists and topics say so and lead nowhere', async ({ page }) => {
  await page.goto(url('practice/'));
  const empty = practiceLists.find(list => listState(list) === 'empty')!;
  const group = page.locator('details', { hasText: empty.name + '（还没写）' });
  if (!await group.evaluate((details: HTMLDetailsElement) => details.open)) await group.locator('summary').click();
  await expect(page.getByText(empty.name + '（还没写）').first()).toBeVisible();
  await expect(page.getByRole('link', { name: empty.name, exact: true })).toHaveCount(0);
  const started = practiceLists.find(list => listState(list) === 'started' && practiceTopic(list.topics[0].id))!;
  const missing = started.topics.find(topic => !practiceTopic(topic.id))!;
  await page.goto(url(`practice/${started.slug}/`));
  await expect(page.getByText(missing.title)).toHaveCount(1);
  await expect(page.getByRole('link', { name: missing.title })).toHaveCount(0);
});

test('marks stay on the device and move the suggested start', async ({ page }) => {
  await page.goto(url('practice/git-and-github/'));
  await page.getByRole('checkbox', { name: '第一次提交，我会了' }).check();
  await expect(page.getByText('会了 1 个。')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('checkbox', { name: '第一次提交，我会了' })).toBeChecked();
  await page.goto(url(topic));
  await page.getByText('这个我会了').click();
  await page.locator('.practice-contents summary').click();
  await expect(page.locator('.practice-contents .practice-known')).toHaveCount(2);

  await page.goto(url('practice/full-stack/'));
  const start = page.locator('section', { has: page.getByRole('heading', { name: '从这里开始' }) });
  await expect(start).toContainText('终端是什么，怎么进出文件夹');
  await page.goto(url('practice/command-line/'));
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  await page.goto(url('practice/full-stack/'));
  await expect(start).toContainText('怎么把问题问清楚');
});

test('a blocked clipboard leaves the text ready to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = () => false;
  });
  await page.goto(url(topic));
  await page.getByRole('button', { name: '复制 prompt' }).click();
  const manual = page.getByRole('textbox', { name: '手动复制这段文字' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue(practiceTopic('git-04-undo')!.prompt);
  expect(await page.evaluate(() => localStorage.getItem('vctw.practice.v1'))).toBeNull();
  // Copying by hand counts too.
  await page.keyboard.press('ControlOrMeta+c');
  expect(await page.evaluate(() => localStorage.getItem('vctw.practice.v1'))).toContain('git-04-undo');
});

test('paid practice states the cost before the copy button', async ({ page }) => {
  for (const [path, text] of [['practice/aws/aws-01-account/', '练完一定要清理'], ['practice/calling-models/ai-api-01-first-call/', '月费分开收钱']]) {
    await page.goto(url(path));
    const cost = page.locator('.practice-cost');
    await expect(cost).toContainText(text);
    expect((await cost.boundingBox())!.y).toBeLessThan((await page.getByRole('button', { name: '复制 prompt' }).boundingBox())!.y);
  }
});

test('pages fit narrow phones and keep contents beside a wide topic', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['', 'practice/', 'practice/course-signup/', 'practice/how-to-use/', 'practice/full-stack/', 'practice/aws/', topic]) {
    await page.goto(url(path));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    await expect(page.locator('.v4-home-practice')).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('.practice-contents')).not.toHaveAttribute('open');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.practice-contents')).toHaveAttribute('open');
  const contents = (await page.locator('.practice-contents').boundingBox())!;
  expect(contents.x + contents.width).toBeLessThan((await page.locator('.practice-page > article').boundingBox())!.x);
});

test('contents numbers stay on one line and titles stay aligned', async ({ page }) => {
  const list = practiceList('git-and-github')!;
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const position of [6, 10, 11]) {
      await page.goto(url(`practice/${list.slug}/${list.topics[position - 1]!.id}/`));
      const contents = page.locator('.practice-contents');
      if (width === 390) await contents.locator('summary').click();
      await expect(contents).toHaveAttribute('open');
      await expect(contents.locator('a[aria-current]')).toHaveText(new RegExp('^' + position + '\\D'));
      for (const textSize of ['100%', '200%']) {
        await page.evaluate(size => { document.documentElement.style.fontSize = size; }, textSize);
        const rows = await contents.locator('li > :is(a, div)').evaluateAll(items => items.map(item => {
          const [number, title] = [...item.children].map(child => {
            const range = document.createRange();
            range.selectNodeContents(child);
            return [...range.getClientRects()];
          });
          return { lines: new Set(number!.map(rect => rect.top)).size, numberEnd: number![0]!.right, titleStart: title![0]!.left };
        }));
        const at = `topic ${position} at ${width}px, ${textSize} text`;
        expect.soft(rows.map(row => row.lines), at).toEqual(rows.map(() => 1));
        expect.soft(new Set(rows.map(row => Math.round(row.titleStart))).size, at).toBe(1);
        expect.soft(Math.min(...rows.map(row => row.titleStart - row.numberEnd)), at).toBeGreaterThanOrEqual(4);
      }
    }
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the full prompt is still readable', async ({ page }) => {
    await page.goto(url(topic));
    await expect(page.getByRole('button', { name: '复制 prompt' })).toBeHidden();
    await page.getByText('看 prompt 全文（里面有答案）').click();
    await expect(page.locator('#prompt-text')).toContainText('现在开始。先问我“开始前问”里的问题');
  });
});
