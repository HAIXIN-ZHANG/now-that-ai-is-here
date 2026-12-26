---
name: 错误边界
line: 一门课少了老师的名字，整页都白了。
need: 会写组件，会用 children 和 key
time: 约 30 分钟
out: 坏了一张卡片，别的还照常能用的一页
where: react-signup
checked: 2026-12-25
---
## 主题 · 错误边界

### 开始前问

1. 打开一个网站，整页是白的，你会等，还是走？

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
const courses = [
  { id: 'c1', name: '陶艺', teacher: { name: '阿May' } },
  { id: 'c2', name: '水彩', teacher: null },
  { id: 'c3', name: '摄影', teacher: { name: '小周' } },
];

function CourseCard({ course }) {
  function signUp() {
    throw new Error('报名的时候坏了');
  }

  return (
    <section>
      <h2>{course.name}</h2>
      <p>老师：{course.teacher.name}</p>
      <button onClick={signUp}>报名</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </main>
  );
}
```

再新建 `src/ErrorBoundary.jsx`，照抄，第 2 步才用。它是一个类组件，写法和平时不同，看得懂大概就行：

```jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.log('记下来：', error.message);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
```

### 跳过小题

1. （第 1 步）一个小组件在画的时候出错，没人接住，页面会怎样？
2. （第 2 步）边界包得大一点好，还是小一点好？
3. （第 3 步）点击函数里出的错，边界接得住吗？

### 学完能做到

- 用错误边界把坏掉的范围缩小。
- 说得出哪几种错它接不住，要自己接。

### 不讲

把错误送到监控服务、`Suspense`。

### 依据

[React：用错误边界接住错误](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开页面，从 Console 找出是哪个组件、哪一项坏了，先不修 | 说得出是 `CourseCard`，水彩的 `teacher` 是 `null` |
| 2 | 用 `ErrorBoundary` 包住每张卡片，坏了就显示“这门课暂时显示不了” | 陶艺和摄影照常，只有水彩那里是提示 |
| 3 | 点陶艺的“报名”，看边界有没有接住；自己接住它，在卡片里说一声 | 改之后页面上看得到“报名的时候坏了”，卡片还在 |
| 4 | 把水彩真正的问题修好：没有老师时显示“老师待定”，改好后刷新页面 | 三张卡片都正常，边界还留着 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：页面是空的，去看 Console。
- 必讲：画的时候出错，又没人接，React 会把整页拿掉。它觉得显示错的东西，比什么都不显示更糟，比如把钱转给了错的人。
- 提示：① 红字里说读谁的什么？ ② 下面还有一句说出了组件的名字。 ③ 三门课里，谁的老师不一样？
- 过关前问：为什么另外两张好的也没了？
- 参考答案：错误一路往上传，直到最顶上都没人接，就整个拿掉了。

**第 2 步**
- 先讲：错误边界像保险丝，坏的那一路断开，别的灯还亮着。
- 必讲：它接住下面的组件画的时候出的错，换成 `fallback` 显示。目前要写成类组件，也有人用现成的包 `react-error-boundary`。
- 提示：① 包在 `map` 里面，每张一个。 ② `key` 要写在最外面那层，也就是边界上。 ③ `fallback={<p>…</p>}`。
- 过关前问：只在最外面包一个，行不行？
- 参考答案：比没有好，不会全白，但坏一张还是全都看不到。通常最外面一个，重要的几块再各包一个。

**第 3 步**
- 先讲：先点，看页面和 Console。
- 必讲：边界只管画的时候。点击里的错、等一会儿才发生的错，它都接不住，页面还在，但人不知道没报上。要自己 `try … catch`，再用状态显示出来。
- 提示：① 页面有没有变？Console 有没有红字？ ② 在 `signUp` 里包一层。 ③ `catch` 里存下要说的话，在卡片里显示。
- 过关前问：为什么点击里出错，页面不用整个拿掉？
- 参考答案：页面早就画好了，点击出错，不影响已经画出来的东西。

**第 4 步**
- 先讲：边界是兜底，不是修好了。
- 必讲：没有老师是正常的情况，应该当成一种样子来写，不该靠出错来处理。
- 提示：① 先看有没有老师。 ② `course.teacher ? … : …`，或者 `course.teacher?.name ?? '老师待定'`。 ③ 边界不要删。
- 过关前问：修好以后，边界还有什么用？
- 参考答案：下次是另一个你没想到的错。

### 跳过小题的答案（只给 AI 看）

1. 整页都没了。
2. 看情况，最外面一个，重要的几块各一个。
3. 接不住。

### 常见错误（只给 AI 看）

- 接住了就当没事，不记下来，错一直在，没人知道。
- 提示里写一串英文的错误原文给用户看。
- 每个小组件都包一层，代码里全是边界。

### 讲清楚

1. 给不写代码的人讲：为什么一个小错会让整页变白，你做了什么？
2. 英文试一句：What doesn't an error boundary catch?

答案要点（只给 AI 看）：

1. 电路里一处短路，没有分开的保险丝，全屋都停电。我给每一块装了自己的保险丝。
2. Errors in event handlers, in async code like timers, and during server rendering. I handle those with try/catch and show a message.

### 下一个主题

用 TypeScript 写组件。
