---
name: 用 React Developer Tools 查问题
line: 三门课都写着已满，数据里明明还有空位。
need: 会用 props 和 useState，用过浏览器的开发者工具
time: 约 30 分钟
out: 不加一句打印就找到的一个错，和一处拖慢页面的组件
where: react-signup
checked: 2026-12-25
---
## 主题 · 用 React Developer Tools 查问题

### 开始前问

1. 用的是 Chrome、Edge、Firefox 还是 Safari？
2. 这台电脑能自己装浏览器扩展吗？公司管着的，先问公司。

### 起始代码

这个主题要用 Chrome、Edge 或 Firefox 来做，Safari 没有这个扩展，请换一个。先从[官方页面](https://react.dev/learn/react-developer-tools)进扩展商店，装 React Developer Tools。不要在商店里搜名字，免得装到仿冒的。装好后重新打开页面，开发者工具里会多出 Components 和 Profiler 两栏。

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

刚做过 TypeScript 那个主题的，先看 `src/main.jsx`：引入的还是 `./App.tsx`，就改回 `./App.jsx`，不然页面不会变。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。里面有一个错，先别找：

```jsx
import { useState } from 'react';

const courses = [
  { id: 'c1', name: '陶艺', seats: 10, signed: 7 },
  { id: 'c2', name: '水彩', seats: 8, signed: 8 },
  { id: 'c3', name: '摄影', seats: 12, signed: 4 },
];

function Badge({ left }) {
  return <strong>{left > 0 ? `还剩 ${left} 位` : '已满'}</strong>;
}

function CourseCard({ course }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{course.name}</h2>
      <Badge left={course.seats - course.singed} />
      <button onClick={() => setOpen(!open)}>{open ? '收起' : '看介绍'}</button>
      {open && <p>周三晚上七点</p>}
    </section>
  );
}

function History() {
  const end = performance.now() + 150;
  while (performance.now() < end);
  return <p>去年有 120 人报过名</p>;
}

export default function App() {
  const [name, setName] = useState('');

  return (
    <main>
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="名字" />
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      <History />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）浏览器自带的 Elements 里，看得到 `Badge` 这个名字吗？
2. （第 2 步）不改代码，怎么试一个组件在别的状态下长什么样？
3. （第 3 步）怎么知道打一个字时，谁花的时间最多？

### 学完能做到

- 在 Components 里看一个组件收到了什么、记着什么。
- 用 Profiler 找出最慢的组件。

### 不讲

怎么让它变快，下一个主题讲；浏览器自带的性能面板。

### 依据

[React：React Developer Tools](https://react.dev/learn/react-developer-tools)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不看代码，在 Components 里点开一个 `Badge`，看它收到的 `left`；再往上找是谁算错的 | 看到 `left` 是 `NaN`；找到拼错的那个字，改好后显示 3 位、已满、8 位 |
| 2 | 选中一张 `CourseCard`，把它的 `open` 从 false 勾成 true | 没点按钮，介绍也出来了；说得出这改的是页面，不是代码 |
| 3 | 在 Profiler 里开始录，在名字里打三个英文字母，停下，看谁最慢 | 说得出是 `History`，也说得出它为什么会跟着算 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Elements 里只有最后的标签，Components 里是你写的组件，一层套一层。
- 必讲：点一个组件，右边看得到 props、状态和 Hook。显示不对，就从出错的组件往上看：是它收到的就错了，还是收到对的、自己画错了。
- 提示：① 点左上角的箭头，再去页面上点“已满”。 ② `NaN` 是算数时有一个不是数字。 ③ 往上一层看 `course`，里面叫什么名字？
- 过关前问：为什么 `NaN` 会显示成“已满”？
- 参考答案：`NaN > 0` 不成立，就走了另一边。

**第 2 步**
- 先讲：想看一种少见的样子，不用真的去凑数据。
- 必讲：右边的状态和 props 可以直接改，页面马上变。一刷新就没了，代码没动。
- 提示：① 选中一张 `CourseCard`。 ② 在 hooks 那一段找 State。 ③ 勾一下，看页面。
- 过关前问：这能用来试什么？举一个例子。
- 参考答案：名字特别长、名单是空的、出错时的提示，这些平时不容易遇到的样子。

**第 3 步**
- 先讲：先打几个字，感觉一下卡不卡。
- 必讲：Profiler 录下每次更新谁算了、花了多久。条越长、颜色越暖，越花时间。
- 提示：① 点圆点开始，打三个英文字母，再点一次停。 ② 每打一个字母是一次更新，挑一次来看。用拼音打汉字，每个字母也都算一次。 ③ 找最长的那一条。
- 过关前问：`History` 和名字没关系，为什么也算了？
- 参考答案：名字的状态在 `App` 里，`App` 一算，下面的都跟着算。
- 开发时比上线后慢，还会多算一遍，所以这里看谁比谁慢，不看准确的毫秒数。

### 跳过小题的答案（只给 AI 看）

1. 看不到，只有 `strong` 这样的标签。
2. 在 Components 里直接改状态或 props。
3. 用 Profiler 录一段。

### 常见错误（只给 AI 看）

- 没有那两栏：页面不是用 React 做的，或者装好后没重新打开页面。
- 在别人上线的网站上看，组件名字多是一两个字母，那是打包时压短的。
- 界面和这里说的不一样。以自己看到的为准，去官方页面查。

### 讲清楚

1. 同事说“这个数字不对”，你怎么一步步找？
2. 英文试一句：How do you debug a wrong value in a React component?

答案要点（只给 AI 看）：

1. 在 Components 里点到那个数字，看它收到的对不对。不对就往上一层看，直到找到第一个算错的。
2. I select the component in React Developer Tools and check its props and state. If the props are wrong, I move up to the parent until I find where it goes wrong.

### 下一个主题

重复渲染、memo 和 React Compiler。
