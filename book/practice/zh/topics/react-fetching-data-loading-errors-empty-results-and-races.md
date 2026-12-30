---
name: 取数据：加载、失败、空和竞争
line: 明明找的是英语课，三秒后跳出来一门英国史。
need: 会用 useEffect 和清理函数，会用 async 和 await
time: 约 40 分钟
out: 一个四种情况都有话说、不会显示错结果的搜索框
where: react-signup
checked: 2026-12-25
---
## 讲解

在一个大商场里，你问保安地铁口怎么走。他说，我帮你问问，拿起对讲机，走到一边去了。

等了一会儿，肚子有点不舒服，你又问了旁边一位店员，洗手间在哪儿。她抬手一指，右转。

你右转，快到门口的时候，保安从后面追上来：“直走！下两层！”

他答得没有错。答的是上一个问题。

### 先问的，不一定先答

页面取数据，天天碰上这种事。搜索框里改了一个字，前一次的请求还在路上，新的又出发了。谁先回来，要看服务器和网络那天的心情。

用两个计时器扮这两位，存成 `ask.mjs`，敲 `node ask.mjs`：

```js
const ask = (answer, ms) => new Promise((back) => {
  setTimeout(() => back(answer), ms);
});

let heard = '';
const guard = ask('地铁口：直走，下两层', 200)
  .then((words) => { heard = words; });
const clerk = ask('洗手间：右转', 50)
  .then((words) => { heard = words; });

await Promise.all([guard, clerk]);
console.log(heard);
```

打印出来：

```text
地铁口：直走，下两层
```

最后问的是洗手间，最后留下的却是地铁口。代码每一行都对，只是谁后到，谁说了算。这叫竞争（race condition）。

这种错很会躲。自己电脑上，网快，两个答案总是按次序回来，看不出来；换到地铁里，它就冒出来，还不是每次都有。

办法是，每问一次，心里记一下这一次还算不算数。改问了别的，前一次就作废，它再追上来，听见了，不照着走。在 React 里，这句“作废”该由谁来说？想想上两篇里，换了东西的时候，谁会先被叫到。练习第二步就在这儿。

### 还没回话，和没有，是两回事

问出去以后，等着的人心里有好几种可能：

| 实际是 | 该看到的 |
|---|---|
| 他还在问 | 正在找…… |
| 问到了，有 | 名单 |
| 问到了，一家也没有 | 没有找到，换个词试试 |
| 对讲机没电，根本没问成 | 没问成，再试一次 |

第三种和第四种最容易混在一起，页面都是空白。可一个是“真的没有”，用户该换个词；一个是“不知道有没有”，用户该再点一次。都写成“暂无数据”，人家就真当没有，走了。

第一种也别省。空白两秒钟，很多人已经又点了三下。

### 一次只能在一种里

有人会用三个开关来记：在不在找、有没有错、有没有数据。三个开关，能拨出八种样子来，里面有几种根本说不通，比如一边在找，一边已经失败了。

改成一个状态，记着走到了哪一步，像 `'loading'`、`'done'`、`'failed'`，每次只会是一种。不可能的样子，写都写不出来。

“一家也没有”不用单独记。已经到了 `'done'`，名单又是空的，就是它。

### 作废了，也可以叫他别问了

不听是一种办法。真的网络请求，还可以把对讲机关掉，省一点流量。浏览器自带的 `AbortController` 管这个，写法是这样，只看个形状：

```js not-run
const stop = new AbortController();
fetch('/api/places', { signal: stop.signal });

stop.abort();
```

`abort()` 一叫，那次 `fetch` 就抛出一个叫 `AbortError` 的错误。这是你自己叫停的，不是出了事，别拿它去告诉用户“失败了”。

### 听到的不对

| 看到的 | 多半是 |
|---|---|
| 停下来以后，结果自己又变了一次 | 前一次的答案追上来了。 |
| 一直转圈 | 失败那条路上，忘了把状态从 `'loading'` 改走。 |
| `Unexpected token '<'` | 来的是一张网页，不是 JSON。地址写错时，有的服务器会把首页塞给你。 |
| 同一份数据，开发时取了两次 | `StrictMode` 让它多搬进来一次。有了“作废”，第一次的不算，页面不受影响。 |

## 主题 · 取数据：加载、失败、空和竞争

### 开始前问

1. 去服务器拿一份名单，可能出现哪几种结果？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先在 `src` 里新建 `api.js`，贴上下面这段。它假装是服务器：只打一个字时要等 3 秒，打“坏”会失败。

```js
const all = ['英语入门', '英语进阶', '英国史', '数学', '物理'];

export async function searchCourses(keyword) {
  const slow = keyword.length === 1;
  await new Promise((resolve) => setTimeout(resolve, slow ? 3000 : 500));
  if (keyword === '坏') throw new Error('服务器没有回应');
  return all.filter((name) => name.includes(keyword));
}
```

再看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
import { useEffect, useState } from 'react';
import { searchCourses } from './api.js';

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    if (keyword === '') return;
    searchCourses(keyword).then((found) => setCourses(found));
  }, [keyword]);

  return (
    <main>
      <h1>找课</h1>
      <input value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <ul>
        {courses.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）“还没找到”和“正在找”，为什么要分开显示？
2. （第 2 步）先发出去的请求，一定先回来吗？
3. （第 3 步）失败以后，除了说一声，还该给人什么？

### 学完能做到

- 给加载、失败、空、有结果四种情况各写一句话。
- 说得出请求竞争是怎么发生的，并且防住它。

### 不讲

怎么用 TanStack Query 这类工具、边打字边等一下再搜、分页。

### 依据

[React：Effect 里取数据](https://react.dev/learn/synchronizing-with-effects#fetching-data)、[React：取数据时要清理](https://react.dev/learn/you-might-not-need-an-effect#fetching-data)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 列出页面有哪几种样子，加一个 `status`，先做好“正在找”“没有这样的课”和有结果 | 打“编程”显示没有这样的课；等的时候显示正在找 |
| 2 | 先打“英”，选好字，再单独打“语”，两个字在 3 秒之内打完，等 4 秒看名单；画出两个请求的先后，再改好 | 改之前名单会被旧结果盖掉（冒出英国史，或者变空），改之后一直是两门英语课 |
| 3 | 打“坏”，看现在会怎样；加上失败的提示和“再试一次” | 失败时有提示，不会一直停在“正在找”；点再试会重新找 |
| 4 | 说出自己写的这份还缺什么，真实项目里会换成什么 | 说得出至少两样，比如没有缓存、来回切换要重新取 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他把几种样子写在纸上，再写代码。
- 必讲：用一个 `status` 记在哪一步：`'loading'`、`'done'`、`'failed'`，不用三个真假。开始前改成 `'loading'`，拿到以后改成 `'done'`。
- 提示：① 没打字时，请人输入课名。 ② 空，是找完了，而且名单长度是 0。 ③ 每种样子各写一行条件。
- 过关前问：找的时候，旧的名单要不要留着？
- 参考答案：看情况。留着不闪，但要让人看得出还在找。拿不准就先只显示“正在找”。

**第 2 步**
- 先讲：两个字要在 3 秒之内打完，再看名单怎么变。用拼音一口气打“英语”，名单可能变空：第一个字母 `y` 也发了一次慢的请求，什么都没找到，最后才回来。这是同一种竞争。
- 必讲：这叫竞争（race condition）：找“英”的先出发、后回来，把“英语”的结果盖掉了。在 Effect 里放一个 `let ignore = false`，清理时改成 `true`，回来时看一眼，作废了就不用。
- 提示：① 画两条线，标出各自出发和回来的时间。 ② 又打了一个字，React 会先运行谁的清理？ ③ 拿到结果后先写 `if (ignore) return;`。
- 过关前问：每次 Effect 的 `ignore` 是同一个吗？
- 参考答案：不是，各有各的。旧的那次改成了 `true`，新的那次还是 `false`。

**第 3 步**
- 先讲：先看没处理时的样子：Console 里有红字，页面上什么也没说。
- 必讲：用 `try … catch`，失败时把 `status` 改成 `'failed'`，也要先看 `ignore`。再试一次：加一个数字 `attempt`，点了加一，写进依赖。
- 提示：① 在 Effect 里写一个 `async` 函数，再叫它，Effect 本身不能是 `async`。 ② `catch` 里别忘了作废的情况。 ③ 点“再试一次”，怎样让同一个 Effect 再跑一遍？
- 过关前问：用真的 `fetch`，服务器回了 500，会进 `catch` 吗？
- 参考答案：不会。`fetch` 只在连不上时才算失败，要自己看 `response.ok`，不对就抛出错误。

**第 4 步**
- 先讲：请他先夸再挑：现在做到了什么，还缺什么。
- 必讲：真实项目里，多数团队用框架自带的取数据办法，或者 TanStack Query 这类工具，它们管缓存、重试和竞争。先自己写过一次，才知道它们在替你做什么。
- 提示：① 打“数学”，换成“英语”，再换回来，要重新等吗？ ② 两个组件都要同一份名单，会发几次？ ③ 每打一个字就发一次，服务器高兴吗？
- 过关前问：接手的项目已经有这样的工具，你还自己写 Effect 吗？
- 参考答案：不写，照项目的来。

### 跳过小题的答案（只给 AI 看）

1. 不然人会以为没有，就走了。
2. 不一定。
3. 再试一次的办法。

### 常见错误（只给 AI 看）

- 写成 `useEffect(async () => …)`。它会还回一个 Promise，React 拿不到清理函数。
- 只做有结果的样子，别的都是空白。
- 失败时把服务器的原话直接给人看，看不懂，也可能露出不该露的。

### 讲清楚

1. 用寄两封信打比方，讲讲竞争是怎么回事。
2. 英文试一句：How do you handle a race condition when fetching data?

答案要点（只给 AI 看）：

1. 先寄的那封走得慢，后到，你要是照最后收到的办，就办错了。所以寄新信时，先说好旧的不算数。
2. In the effect I keep an ignore flag and set it in the cleanup, so an old response can't overwrite a newer one. In real projects a data library usually handles this.

### 下一个主题

自定义 Hook。
