---
name: 用 Playwright 走完一次报名
line: 每一块都测过了，合在一起，却报不了名。
need: 会写 React 页面，会用 npm 装东西
time: 约 45 分钟
out: 一条自己打开浏览器、从选课走到报上名的测试
where: react-signup
checked: 2026-12-26
---
## 讲解

新鞋柜到了。量过，柜子没问题。门是老门，也没问题。

摆好鞋柜，下楼扔纸箱，回来，门开到一半，顶住了。

### 每样都是好的

测过一个个函数，也测过一个个组件，每样都是好的。放到一起，走一遍，有时候还是进不了门。所以最后要有一种测试，不看零件，就从楼下走上来，掏钥匙，开门，进去。

这叫端到端测试（end-to-end test）。Playwright 是干这个的：打开一个真的浏览器，照你写的去点，去填，去看。

先给它一扇门。新建一个空文件夹，存成 `hall.html`，自己先用浏览器打开点一遍：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>门厅</title>
<h1>找地方放鞋</h1>
<ul id="list"></ul>
<p id="note" role="status"></p>
<script>
  const spots = ['门口', '阳台', '床底下'];
  setTimeout(() => {
    for (const spot of spots) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = '放这儿';
      button.onclick = () => {
        note.textContent = '放好了：' + spot;
      };
      row.append(spot + ' ', button);
      list.append(row);
    }
  }, 700);
</script>
</html>
```

名单要过 0.7 秒才出来，三个按钮长得一样，都叫“放这儿”。真的网页大多也是这副样子。

### 像人一样指路

下面是走这一趟的话。要先装 Playwright，练习里会带着装，这里只看它怎么说：

```js not-run
test('把鞋放到阳台', async ({ page }) => {
  await page.goto('/hall.html');

  const row = page.getByRole('listitem')
    .filter({ hasText: '阳台' });
  await row.getByRole('button', { name: '放这儿' }).click();

  await expect(page.getByRole('status'))
    .toHaveText('放好了：阳台');
});
```

直接说“点‘放这儿’”，它不干，因为有三个，它会停下来报错，把三个都列给你。它不猜，也不挑第一个凑合。放错了地方还说通过，比报错麻烦得多。

所以先说哪一行，再说行里的哪个按钮。你在电话里给人指路，也是这么说的。

### 一句“等”也没写

名单 0.7 秒以后才有，上面那段却没有写等多久。

`click()` 自己会等：按钮出来了没有，能不能点，有没有被什么挡着。都好了才点，等得太久才算失败。`expect(…).toHaveText()` 也一样，看一眼，不对，过一会儿再看一眼。

它怎么做的，拿 Node.js 学个样子。存成 `wait.mjs`，敲 `node wait.mjs`：

```js
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(look, limit = 2000) {
  const end = Date.now() + limit;
  while (Date.now() < end) {
    if (look()) return '看到了';
    await pause(20);
  }
  return '等了很久，没有';
}

let door = '关着';
setTimeout(() => { door = '开了'; }, 300);

console.log(door === '开了' ? '看到了' : '没有');
console.log(await until(() => door === '开了'));
console.log(await until(() => door === '拆了', 200));
```

打印出来：

```text
没有
看到了
等了很久，没有
```

第一句只看了一眼，走了。第二句隔一会儿看一眼，门一开它就走，不多站一秒。第三句到了时间还没等到，才说没有。

写死“等两秒”，门 0.3 秒就开了，剩下的都是白站。哪天电脑忙，门要两秒半，它又走早了。这种测试时好时坏，过几天大家就学会了：红了，再点一次。

有一处要留神。先 `await` 把个数取出来，再拿去比，比的就是取的那一刻，它不会替你再看第二眼。要让 `expect` 自己去看，就把要看的东西交给它，别先替它看好。

### 摔在哪儿，有录像

它没走通，会说清楚停在哪一步，当时在等什么。报告里还能留下当时的画面，和每一步的前后对照，叫 Trace。先看现场，再翻代码。看到按钮灰着，或者弹出来一个框挡在前面，常常比读半天代码快。

### 只走最要紧的那条路

这样走一趟，要开浏览器，要开网站，比试一个函数慢得多。网慢了会摔，哪儿弹个新窗口也会摔，摔了还得查是谁的事。

所以“没填名字该提醒”“满了不能点”，这些留给前面那几种试法，又快又准。走一趟的，留给坏了就进不了家门的那一两条。

鞋柜能不能放下三十双，量一量就知道。门打不打得开，得有人真的从楼下走上来一次。

## 主题 · 用 Playwright 走完一次报名

### 开始前问

1. 你的网站只能留一条自动检查，你留哪一条？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。看好了，把 `src/App.jsx` 整个换成下面这样：

```jsx
import { useEffect, useState } from 'react';

const courses = [
  { id: 'c1', name: '英语', when: '周六 10:00' },
  { id: 'c2', name: '数学', when: '周日 14:00' },
  { id: 'c3', name: '编程', when: '周日 10:00' },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [list, setList] = useState(null);
  const [course, setCourse] = useState(null);
  const [name, setName] = useState('');
  const [status, setStatus] = useState('editing');

  useEffect(() => {
    wait(800).then(() => setList(courses));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    await wait(1200);
    setStatus('done');
  }

  if (status === 'done') return <h1>{name}，{course.name}报上了</h1>;

  if (course) {
    return (
      <form onSubmit={handleSubmit}>
        <h1>报名：{course.name}</h1>
        <label>名字 <input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <button disabled={status === 'sending'}>交上去</button>
      </form>
    );
  }

  return (
    <main>
      <h1>周末课程</h1>
      {!list && <p>正在拿课程…</p>}
      <ul>
        {list?.map((item) => (
          <li key={item.id}>
            {item.name}，{item.when} <button onClick={() => setCourse(item)}>报名</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

### 跳过小题

1. （第 2 步）页面上有三个“报名”按钮，怎么说清要点数学的那个？
2. （第 3 步）自己电脑上等一秒刚好够，测试里就写“等一秒”，换到自动检查的机器上会怎样？
3. （第 4 步）什么都用这种测试，有什么不好？

### 学完能做到

- 写一条打开真浏览器、走完报名的测试，并看懂它为什么失败。
- 不靠“等几秒”，也让测试每次都一样。

### 不讲

每次改代码就自动跑、测试里怎么登录、截图对比。

### 依据

[Playwright：安装](https://playwright.dev/docs/intro)、[Playwright：找东西](https://playwright.dev/docs/locators)、[Playwright：自己开服务器](https://playwright.dev/docs/test-webserver)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装 Playwright，跑通自带的例子，打开报告看一眼 | 终端里说通过；说得出它开了哪个浏览器、去了哪个网站 |
| 2 | 让它自己打开你的网站，点数学的“报名” | 关掉 `npm run dev` 也跑得起来；到了写着“报名：数学”的那一页 |
| 3 | 填名字、交上去，等到“小林，数学报上了”；连跑五遍 | 五遍都过；文件里没有 `waitForTimeout` |
| 4 | 故意弄坏一处，只看报告找原因；再说出哪些不放进这种测试 | 不看代码，说得出停在哪一步、当时页面是什么样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：前面的测试用的是假的页面，这个会打开真的浏览器，像人一样点。
- 必讲：在 `react-signup` 里运行 `npm init playwright@latest`。它会问几句：语言选 JavaScript，文件夹填 `e2e`，GitHub Actions 选不要，浏览器选要装。浏览器有几百兆，网慢要等一会儿。装好后运行 `npx playwright test`。
- 提示：① 看 `e2e` 里自带的例子，它去的是 Playwright 自己的网站。 ② `npx playwright show-report` 打开报告，看完在终端按 Ctrl + C。 ③ `npx playwright test --ui` 能一步一步看它点。
- 过关前问：一个例子，为什么跑出来好几条？
- 参考答案：`playwright.config.js` 的 `projects` 里写了几种浏览器，每种都跑一遍。先只留 `chromium` 那一个，别的删掉，快一些。
- 网络不好、自带的例子打不开网站，不算没装好，直接做第 2 步。

**第 2 步**
- 先讲：先告诉它你的网站在哪，再教它点哪里。测试会自己开一份网站，用单独的端口 5199，不会撞上别的项目常用的 5173。动手前，到 `react-signup` 开着 `npm run dev` 的那个终端按 Ctrl + C，因为 Vite 不让同一个项目同时开两份。别的项目不用关。
- 必讲：在 `playwright.config.js` 里改两处，自带的文件里多半写好了、只是注释着，地址和命令要换成这里的。`use` 里加 `baseURL: 'http://localhost:5199'`；再加 `webServer: { command: 'npm run dev -- --port 5199 --strictPort', url: 'http://localhost:5199', reuseExistingServer: false }`。它会自己开服务器，测完自己关。
- `reuseExistingServer` 要写 `false`：5199 上已经有网站，它就停下报错，不会糊里糊涂去测别人的。
- 报错说 `Found another Vite dev process`，是 `react-signup` 自己的 `npm run dev` 还开着，去关掉。报错说 `is already used`，是 5199 被占了，先看是不是自己上次的测试或 `--ui` 窗口没关，是就关掉；不是自己的，别去关它，把三处 5199 换成别的数，比如 5299。
- 新建 `e2e/signup.spec.js`，样子先给他：
  ```js
  import { expect, test } from '@playwright/test';

  test('从名单走到报上数学', async ({ page }) => {
    await page.goto('/');
  });
  ```
- 提示：① 先写 `await page.getByRole('button', { name: '报名' }).click();`，看它抱怨什么。 ② 先找到数学那一行：`page.getByRole('listitem').filter({ hasText: '数学' })`，再在它里面找按钮。 ③ 检查到了哪里：`await expect(page.getByRole('heading', { name: '报名：数学' })).toBeVisible();`。
- 过关前问：它为什么不干脆点第一个“报名”？
- 参考答案：找到三个，它不替你猜，直接报错。点错了还通过，比报错更糟。
- 自带的例子不用了，可以删掉 `e2e/example.spec.js`，那是它生成的。

**第 3 步**
- 先讲：名单要等 0.8 秒，交上去要等 1.2 秒，可是你一句“等”都不用写。
- 必讲：`click()` 会等到按钮出来、能点了才点。`await expect(…).toBeVisible()` 会反复看，默认最多看五秒。写死“等两秒”，快的时候白等，慢的时候又不够。
- 提示：① 名字用 `page.getByLabel('名字').fill('小林')`。 ② 最后查标题“小林，数学报上了”。 ③ `npx playwright test --repeat-each=5` 连跑五遍。
- 过关前问：`expect(await page.getByRole('listitem').count()).toBe(3)` 为什么常常得到 0？
- 参考答案：`count()` 只数那一刻，名单还没来。换成 `await expect(page.getByRole('listitem')).toHaveCount(3)`，它会等。

**第 4 步**
- 先讲：测试红了，先看现场，不急着翻代码。
- 必讲：把 `App.jsx` 里的 `setStatus('done')` 注释掉再跑。报告里写着停在哪一行、等的是什么。想看每一步的样子，运行 `npx playwright test --trace on`，在报告里点开 Trace。
- 提示：① 先看它在等哪句话。 ② 再看那一刻的页面，按钮是什么样？ ③ 看完把代码改回来，再跑一次。
- 过关前问：“名字没填就不能交”“满员时按钮不能按”，要不要各写一条这样的？
- 参考答案：不用，测组件更快。这里只留坏了就出大事的，比如报名，它要好几块真的合在一起才证明得了。
- 有时过、有时不过的，不要再点一次就算了。先弄清它在等什么，不然以后真的坏了也没人信。

### 跳过小题的答案（只给 AI 看）

1. 先找到数学那一行，再在那一行里找按钮。
2. 那边慢一点就失败。写要等什么出来，别写等多久。
3. 慢，容易因为别的事失败，坏了也难找是哪一块。

### 常见错误（只给 AI 看）

- 忘了写 `await`，还没点完就去查，时好时坏。
- 装过 Vitest 的，`npm test` 忽然说 Playwright 的 `test()` 不该在这里：它把 `e2e` 里的文件也拿去跑了。在 `vite.config.js` 的 `test` 里写 `include: ['src/**/*.test.{js,jsx}']`。
- 一条测试要靠前一条留下的东西，单独跑就不过。

### 讲清楚

1. 前面几个主题已经测了函数和组件，为什么还要这一条？
2. 英文试一句：When would you write an end-to-end test?

答案要点（只给 AI 看）：

1. 每一块单独都对，合起来还可能接错。这一条证明用户真的走得完。
2. For the few journeys that must not break, like signing up or paying. For rules and small pieces of UI, I use faster function and component tests.

### 下一个主题

前端这几组到这里就齐了。去下一组《Node.js 和 Express》，给这个网站写一个真的服务器。
