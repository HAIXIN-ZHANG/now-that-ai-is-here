---
name: 连续更新状态
line: 三个人一起报，名额只少了一个。
need: 知道状态是一张快照
time: 约 25 分钟
out: 一个怎么快点都不会少算的报名按钮
where: react-signup
checked: 2026-12-25
---
## 主题 · 连续更新状态

### 开始前问

1. 在同一个点击里写三遍 `setLeft(left - 1)`，你猜会少几个？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
import { useState } from 'react';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [left, setLeft] = useState(10);

  function signUpThree() {
    setLeft(left - 1);
    setLeft(left - 1);
    setLeft(left - 1);
  }

  async function signUpSlowly() {
    await wait(2000);
    setLeft(left - 1);
  }

  return (
    <main>
      <h1>陶艺，还剩 {left} 位</h1>
      <button onClick={signUpThree}>三个人一起报</button>
      <button onClick={signUpSlowly}>报名（两秒后才成）</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）三遍 `setLeft(left - 1)`，为什么只少一个？
2. （第 2 步）`setLeft((now) => now - 1)` 里的 `now` 是谁给的？
3. （第 3 步）什么时候必须写成函数？

### 学完能做到

- 看到新值要靠旧值算，就写成函数。
- 不运行，推得出几次更新排队以后的结果。

### 不讲

`flushSync`、让某些更新晚一点画。

### 依据

[React：把几次更新排成一队](https://react.dev/learn/queueing-a-series-of-state-updates)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点一次“三个人一起报”，看少了几个；把 `left` 换成照片上的数，念一遍那三行 | 从 10 变成 9；说得出那三行其实是同一句话 |
| 2 | 改成写函数的办法，刷新页面，再点一次 | 改好后刷新页面，点一次，从 10 变成 7 |
| 3 | 刷新，快快点两下“两秒后才成”，看少了几个，再改好 | 改之前两下只少 1 个，改之后少 2 个 |
| 4 | 不运行，推出下面第 4 步那三行的结果，再放进去，刷新页面，点一次 | 猜的和页面一样，或者说得出错在哪一行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先猜再点。
- 必讲：照片上的 `left` 是 10，三行都是 `setLeft(9)`。说三遍“改成 9”，还是 9。
- 提示：① 这三行用的是同一张照片吗？ ② 把 10 填进去。 ③ 三句话有没有不同？
- 过关前问：这次点击，页面重新画了几次？
- 参考答案：一次。React 等函数跑完，把几次更新一起处理，这叫批量更新（batching）。

**第 2 步**
- 先讲：“改成 9”换成“在现在的数上减 1”。
- 必讲：`setLeft((now) => now - 1)`。React 把这些函数排成一队，画下一次之前挨个运行，前一个的结果交给后一个。
- 提示：① 括号里放一个箭头函数。 ② 参数是排到这里时的数。 ③ 三行都要改。
- 过关前问：参数名一定要叫 `now` 吗？
- 参考答案：不用。常见的写法是 `prev`，或者状态名的第一个字母。

**第 3 步**
- 先讲：先试没改过的。两下要在两秒之内点完。
- 必讲：两下点的时候照片上都是同一个数，两秒后各自说“改成那个数减 1”，后一个盖掉了前一个。写成函数，就按那时真正的数来减。
- 提示：① 第一下点的时候是几？第二下呢？ ② 两秒后各自要改成几？ ③ 用第 2 步的办法。
- 过关前问：这样写，名额会不会减成负数？
- 参考答案：会。可以在函数里加一句：小于 1 就原样返回。真正的把关在服务器那边。

**第 4 步**
- 请对方看：`setLeft(left - 1); setLeft((now) => now - 1); setLeft(5);`，从 10 开始。
- 先讲：一行一行排队，写下每一步是几。
- 必讲：给一个数，就是“换成它”，不管前面是几。给一个函数，就是“在前面的结果上算”。
- 提示：① 第一行以后是 9。 ② 第二行接着算。 ③ 第三行不看前面。
- 过关前问：把第三行挪到最前面，结果是几？
- 参考答案：先换成 5，再换成 9，再减 1，得 8。第二句用的是照片上的 10，不是 5。想试的话，也要先刷新，从 10 开始。

### 跳过小题的答案（只给 AI 看）

1. 三遍都是“改成同一个数”。
2. React 给的，是排到这一个时的最新值。
3. 新值要靠旧值算，又可能连着改几次，或者要等一会儿才改时。

### 常见错误（只给 AI 看）

- 写成 `setLeft((now) => { now - 1 })`，用了大括号却没有 `return`，状态变成 `undefined`。
- 在这个函数里做别的事，比如发请求。它也要保持纯粹，开发时会多跑一遍。
- 到处都写成函数。跟旧值没关系的，直接给新值就好。

### 讲清楚

1. 给奶茶店留言打比方：“改成 9 杯”和“再减 1 杯”，差在哪？
2. 英文试一句：When do you pass a function to a state setter?

答案要点（只给 AI 看）：

1. 三个人都留“改成 9 杯”，店里就做 9 杯。都留“再减 1 杯”，才会一个个减下去。
2. When the next value depends on the previous one, especially with several updates in a row or after waiting for something.

### 下一个主题

更新对象和数组。
