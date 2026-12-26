---
name: 状态是一张快照
line: 刚改完就打印，怎么还是旧的？
need: 会用 useState
time: 约 25 分钟
out: 一次猜对了的打印结果，和一句说得清的原因
where: react-signup
checked: 2026-12-25
---
## 主题 · 状态是一张快照

### 开始前问

1. 有没有遇到过：刚 `setSomething`，下一行打印出来还是老样子？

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

export default function App() {
  const [left, setLeft] = useState(3);

  function signUp() {
    setLeft(left - 1);
    console.log('点完马上看，还剩', left);
  }

  function remindLater() {
    setTimeout(() => {
      console.log('五秒后提醒，还剩', left);
    }, 5000);
  }

  return (
    <main>
      <h1>陶艺，还剩 {left} 位</h1>
      <button onClick={signUp}>报名</button>
      <button onClick={remindLater}>五秒后提醒我</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`setLeft(left - 1)` 的下一行，`left` 是几？
2. （第 2 步）过了五秒才运行的函数，看到的是哪一刻的值？
3. （第 3 步）想在改完以后马上用新的数，怎么写？

### 学完能做到

- 猜得准点一次以后会打印什么。
- 用照片打比方，讲清为什么改完还是旧的。

### 不讲

一次点击里连着改几次，下一个主题讲。

### 依据

[React：状态是一张快照](https://react.dev/learn/state-as-a-snapshot)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先写下猜的：点一次“报名”，打印几，页面显示几；再点 | 打印 3，页面 2；说得出打印的是哪一次画的 `left` |
| 2 | 刷新页面，先点“五秒后提醒我”，马上点两次“报名”，猜五秒后打印几 | 页面是 1，提醒却说 3；说得出原因 |
| 3 | 把 `signUp` 里那句打印改对，让它说出报完以后还剩几位，刷新页面再点 | 改好后刷新页面，点一次，打印 2，页面也是 2 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：一定先请他写下猜的，再点。
- 必讲：每次画页面，React 都给组件一张当时的照片，`left` 就是照片上的数。这张照片不会变。`setLeft` 不是改照片，是请 React 再拍一张。
- 提示：① 点的那一刻，页面上写的是几？ ② 这个函数是哪一次画的时候造出来的？ ③ 把 `left` 换成照片上的数字，念一遍那两行。
- 过关前问：在 `setLeft` 后面等一秒再打印，会变成新的吗？
- 参考答案：不会。函数手里还是那张旧照片，等多久都一样。

**第 2 步**
- 先讲：先猜，再试，时间要抓紧。
- 必讲：那个五秒后才运行的函数，是在还剩 3 位时造出来的，它带着当时的照片走。
- 提示：① 点“五秒后提醒我”时，页面上是几？ ② 后来画出的新页面，会改动已经交出去的函数吗？ ③ 再点一次“五秒后提醒我”，这次带走的是几？
- 过关前问：这样好还是不好？举一个正好需要这样的例子。
- 参考答案：常常是好的。比如发留言时选的是小林，发送途中又换成了小周，这一条还是该发给小林。

**第 3 步**
- 先讲：只说要求，让他先想。
- 必讲：新的数，自己先算好放进一个变量，再拿它去 `setLeft`，也拿它去打印。
- 提示：① 新的数是怎么算出来的？ ② 给它起个名字，比如 `next`。 ③ 两处都用 `next`。
- 过关前问：为什么 React 不干脆让 `left` 马上变？
- 参考答案：那样一个函数跑到一半，前后看到的数就不一样了，页面也可能一半新、一半旧。

### 跳过小题的答案（只给 AI 看）

1. 还是旧的。
2. 造出这个函数那一刻的值。
3. 先算好放进变量，用这个变量。

### 常见错误（只给 AI 看）

- 以为 `setLeft` 慢，就加 `setTimeout` 去等。
- 给 `setLeft` 前面加 `await`，它没有东西可以等。
- 为了读到新的数，把它搬到组件外面去记。

### 讲清楚

1. 同事说：“`setState` 是异步的，所以读到旧的。”这句话漏了什么？
2. 英文试一句：Why does console.log show the old state?

答案要点（只给 AI 看）：

1. 不只是晚一点的问题。这个函数手里的值，永远是它那次画的时候的值，等多久都不会变。
2. State is fixed for each render. Setting it asks React for a new render, but the running function still has the old value.

### 下一个主题

连续更新状态。
