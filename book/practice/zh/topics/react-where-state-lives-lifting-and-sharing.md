---
name: 状态放在哪：提升和共享
line: 两张卡片都报了名，上面还写着 0 门。
need: 会用 useState，会用 props，会更新数组
time: 约 35 分钟
out: 卡片和顶上的数字永远对得上的一页
where: react-signup
checked: 2026-12-25
---
## 主题 · 状态放在哪：提升和共享

### 开始前问

1. 两个组件都要知道同一件事，你会让谁来记？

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

const courses = [
  { id: 'c1', name: '陶艺', about: '捏一个杯子带回家' },
  { id: 'c2', name: '水彩', about: '画一张海边的明信片' },
];

function CourseCard({ course }) {
  const [signed, setSigned] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{course.name}</h2>
      {open && <p>{course.about}</p>}
      <button onClick={() => setOpen(!open)}>{open ? '收起' : '看介绍'}</button>
      <button onClick={() => setSigned(!signed)}>{signed ? '取消' : '报名'}</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <p>我报了 0 门课</p>
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`App` 能不能直接读到卡片里的 `signed`？
2. （第 2 步）状态搬到上面以后，卡片怎样请上面改它？
3. （第 3 步）“展开了没有”也要搬上去吗？

### 学完能做到

- 找到该放状态的那个组件。
- 数据往下传，要改就往上说一声。

### 不讲

Context 和状态管理库，后面讲。

### 依据

[React：在组件之间共用状态](https://react.dev/learn/sharing-state-between-components)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点两张卡片的“报名”，看顶上的数字；画一张小图，标出谁记着什么 | 说得出顶上为什么一直是 0；图上有 `App` 和两张卡片 |
| 2 | 把“报了哪些课”搬到 `App`，存成一个 `id` 的名单，卡片只负责显示和说一声 | 卡片里没有 `signed` 这个状态了，点了还能在“报名”和“取消”之间切换 |
| 3 | 顶上显示真正的门数；再决定“展开介绍”该不该搬，说出理由 | 报两门显示 2，取消一门显示 1；`open` 还留在卡片里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每张卡片的记忆只有自己知道。
- 必讲：上面的组件读不到下面的状态。两边都要用，就搬到它们共同的上一层，这叫状态提升（lifting state up）。
- 提示：① 谁需要知道报没报名？ ② 这几个共同的上一层是谁？ ③ 在图上把 `signed` 圈起来，画个箭头搬上去。
- 过关前问：不搬，让卡片点的时候也通知 `App` 记一份，行不行？
- 参考答案：能跑，但同一件事记了两份，早晚有一份忘了改。

**第 2 步**
- 先讲：搬家分三件事：上面记，往下传，下面说一声。
- 必讲：`App` 里 `useState([])` 存报了的 `id`。往下传两样：`signed` 是真假，`onToggle` 是一个函数。卡片点了就叫 `onToggle`，自己不改。
- 提示：① 先写 `toggle(id)`：名单里有就用 `filter` 去掉，没有就加上。 ② 传 `signed={signedIds.includes(course.id)}`。 ③ 传 `onToggle={() => toggle(course.id)}`。
- 过关前问：卡片为什么不直接收下 `setSignedIds`？
- 参考答案：能用，但卡片就得知道名单是怎么存的。只给它一个“切换”，以后换存法，卡片不用改。

**第 3 步**
- 先讲：顶上的数字先自己做。
- 必讲：门数就是名单的长度，不另外存。“展开”只有这张卡片关心，就留在这里。放得离用它的地方越近越好，有第二个人要用时再搬。
- 提示：① `signedIds.length`。 ② 问一句：别的组件需要知道它展开了吗？ ③ 要是改成“一次只能展开一个”呢？
- 过关前问：改成“一次只能展开一个”，`open` 要不要搬？
- 参考答案：要。每张都得知道现在展开的是谁，`App` 里存一个展开的 `id`。

### 跳过小题的答案（只给 AI 看）

1. 不能。
2. 上面传一个函数下来，卡片点的时候叫它。
3. 不用，只有自己关心。

### 常见错误（只给 AI 看）

- 把 props 又抄进自己的状态：`useState(props.signed)`，之后上面变了，它不跟着变。
- 一开始就把所有状态都放在最顶上，打一个字全页都要算。
- 传的时候写成 `onToggle={toggle(course.id)}`，画的时候就运行了。

### 讲清楚

1. 用家里的公用日历打比方，讲讲为什么要把状态搬到上面。
2. 英文试一句：What does lifting state up mean?

答案要点（只给 AI 看）：

1. 每人自己记一份，总有人忘了改。大家只看墙上那一份，要改就去改那一份。
2. When two components need the same data, you move the state to their closest common parent and pass it down as props.

### 下一个主题

少存一份状态：能算出来就别存。
