---
name: useEffect：和外面同步
line: 才过了一秒，它说你看了两秒。
need: 会用 useState，知道渲染和提交的先后
time: 约 40 分钟
out: 三个开了会关、不多不少的 Effect
where: react-signup
checked: 2026-12-25
---
## 主题 · useEffect：和外面同步

### 开始前问

1. 打开一个聊天室要连上，离开时要做什么？忘了会怎样？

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
import { useEffect, useState } from 'react';

function connect(courseName) {
  console.log('连上', courseName, '的名额通知');
  return () => console.log('断开', courseName, '的名额通知');
}

function Clock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    setInterval(() => setSeconds((now) => now + 1), 1000);
  }, []);

  return <p>你看了 {seconds} 秒</p>;
}

export default function App() {
  const [left, setLeft] = useState(3);
  const [course, setCourse] = useState('陶艺');

  return (
    <main>
      <h1>{course}，还剩 {left} 位</h1>
      <button onClick={() => setLeft(left - 1)}>报名</button>
      <button onClick={() => setCourse('陶艺')}>陶艺</button>
      <button onClick={() => setCourse('水彩')}>水彩</button>
      <Clock />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）哪一类事情，才需要写进 Effect？
2. （第 2 步）计时器为什么一秒走两下？
3. （第 3 步）从陶艺换到水彩，是先断开还是先连上？

### 学完能做到

- 说得出 Effect 什么时候运行，什么时候清理。
- 写一个会收尾的 Effect。

### 不讲

用 Effect 取数据，后面单独讲；`useLayoutEffect`、`useEffectEvent`。

### 依据

[React：用 Effect 同步](https://react.dev/learn/synchronizing-with-effects)、[React：Effect 的一生](https://react.dev/learn/lifecycle-of-reactive-effects)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让浏览器标签上的标题跟着变：“陶艺，还剩 3 位” | 点一次报名，标签上变成 2；换课也跟着变 |
| 2 | 看“你看了几秒”，找出它为什么走得快，改好，再刷新页面 | 改之前一秒走两下；改好、刷新页面以后，一秒一下；说得出清理函数做了什么 |
| 3 | 用 `connect(course)` 连上名额通知；刷新页面、清空 Console，先猜换到水彩会打印什么，再点 | 先断开陶艺，再连上水彩；点报名时一句都不多打印 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：标签上的标题不归 React 管。要让外面的东西跟着状态变，就用 Effect。
- 必讲：`useEffect(() => { … }, [用到的东西]);`。React 把页面改好以后才运行它。后面的名单叫依赖：里面有一样变了，就再运行一次。
- 提示：① 改标题是 `document.title = …`。 ② 里面用到了哪两样会变的？ ③ 两样都写进名单。
- 过关前问：不写名单，和写一个空的 `[]`，有什么不同？
- 参考答案：不写，每次画完都运行。空的，只在刚出现时运行一次。

**第 2 步**
- 先讲：请他先数，再找原因。
- 必讲：开发时，`StrictMode` 会故意让它多走一遍：运行、清理、再运行。没写清理，就留下了两个计时器。写法是在 Effect 里 `return` 一个函数，负责把刚才开的关掉。
- 提示：① 计时器开了几个，关了几个？ ② 记住编号：`const id = setInterval(…)`。 ③ `return () => clearInterval(id);` 改好了还是快，就刷新页面：之前没关掉的计时器，要到刷新才会停。
- 过关前问：把 `StrictMode` 去掉也会变正常，为什么不这么做？
- 参考答案：错还在。真实的页面里，离开再回来，又会多一个，只是你当时看不见。

**第 3 步**
- 先讲：先写下猜的几句，再点。
- 必讲：依赖变了，React 先用旧的值清理，再用新的值运行。`connect` 会还你一个断开的函数，清理时叫它。
- 提示：① 这个 Effect 用到了什么？只有 `course`。 ② 刚打开时会看到连上、断开、又连上，想想第 2 步。 ③ 把标题和连接写成两个 Effect。
- 过关前问：为什么不和改标题的写在一起？
- 参考答案：写在一起，每点一次报名，`left` 变了，就会断开重连一次。一个 Effect 只管一件事。

### 跳过小题的答案（只给 AI 看）

1. 要让 React 外面的东西跟着变的事。
2. 开发时多走了一遍，又没有清理，有两个计时器。
3. 先断开旧的，再连上新的。

### 常见错误（只给 AI 看）

- 依赖少写一样，它就一直用旧的值。`npm run lint` 会提醒，先弄清为什么，再改，不要直接关掉提醒。
- 把 Effect 当成“点了以后做的事”。点出来的事写在点击里。
- 在 Effect 里改状态，依赖里又有这个状态，转个不停。

### 讲清楚

1. 用住酒店的开灯关灯打比方，讲讲运行和清理。
2. 英文试一句：What is the cleanup function in useEffect for?

答案要点（只给 AI 看）：

1. 进门开灯，出门关灯。换房间时，先关旧房间的，再开新房间的。
2. It undoes what the effect did, like stopping a timer or closing a connection. React runs it before the effect runs again and when the component is removed.

### 下一个主题

什么时候不需要 useEffect。
