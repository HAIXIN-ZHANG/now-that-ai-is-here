---
name: 少存一份状态：能算出来就别存
line: 名额已经少了，页面上的两个数字一个都没动。
need: 知道状态该放在哪个组件，会用数组的 find
time: 约 30 分钟
out: 一个从四份数据减到两份、再也不会对不上的页面
where: react-signup
checked: 2026-12-25
---
## 主题 · 少存一份状态：能算出来就别存

### 开始前问

1. 同一个数字记在两个地方，后来对不上了，这种事碰到过吗？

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
  const [courses, setCourses] = useState([
    { id: 'c1', name: '陶艺', seats: 10, signed: 7 },
    { id: 'c2', name: '水彩', seats: 8, signed: 8 },
  ]);
  const [totalSigned, setTotalSigned] = useState(15);
  const [selected, setSelected] = useState(courses[0]);

  function signUp(id) {
    setCourses(courses.map((course) => (
      course.id === id ? { ...course, signed: course.signed + 1 } : course
    )));
  }

  return (
    <main>
      <p>一共报了 {totalSigned} 人</p>
      {courses.map((course) => (
        <button key={course.id} onClick={() => setSelected(course)}>{course.name}</button>
      ))}
      <h2>{selected.name}</h2>
      <p>还剩 {selected.seats - selected.signed} 位</p>
      <button onClick={() => signUp(selected.id)}>报名</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）点了报名，哪一份数据变了，哪些没变？
2. （第 2 步）总人数要不要存成状态？
3. （第 3 步）选中的课，该存整门课，还是存它的 `id`？

### 学完能做到

- 找出多存的状态，换成现算。
- 说得出为什么存 `id` 比存一整份好。

### 不讲

算得很慢时怎么办、把数据存进浏览器。

### 依据

[React：怎样安排状态](https://react.dev/learn/choosing-the-state-structure)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点一次“报名”，看两个数字；再点一次“陶艺”，看“还剩” | 说得出报名其实成功了，是哪两份数据没跟上 |
| 2 | 删掉 `totalSigned` 这个状态，改成现算 | 点一次报名，15 变成 16；代码里没有 `setTotalSigned` 了 |
| 3 | 不存整门课，只存 `id`，再用它去名单里找 | 点一次报名，“还剩”马上从 3 变成 2 |
| 4 | 名额满了，按钮不能点；说出现在只剩哪两份状态 | 水彩的按钮是灰的；没有为它新加状态 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他点，再说看到了什么。
- 必讲：`signUp` 只改了 `courses`。`totalSigned` 是另外记的一份；`selected` 是当初抄下来的那门课，也没人去改它。
- 提示：① 点一次报名，再点“陶艺”，“还剩”变了吗？ ② 这说明名单里改了没有？ ③ 哪几个数，其实都能从 `courses` 得到？
- 过关前问：在 `signUp` 里再加两句，把另外两份也改了，不就好了？
- 参考答案：今天好了。明天加一个“取消”，又得记着改三处，漏一处就又对不上。

**第 2 步**
- 先讲：组件每次都会从头跑，正好趁这时候算。
- 必讲：能从 props 或别的状态算出来的，就不存。在 `return` 上面写一行就行，每次画都是最新的。
- 提示：① 用 `reduce` 把每门的 `signed` 加起来。 ② 不会 `reduce`，用循环也行。 ③ 删掉那个 `useState`，看哪里报错。
- 过关前问：每次都重新算，不浪费吗？
- 参考答案：几十几百项，快得感觉不到。真的慢了，量过再说。

**第 3 步**
- 先讲：先说目标，让他自己想存什么。
- 必讲：存 `selectedId`，用的时候 `courses.find((course) => course.id === selectedId)`。数据只有一份，`id` 只是指向它的纸条。
- 提示：① 开始值是 `'c1'`。 ② 点课名时存 `course.id`。 ③ `selected` 变成现找的，下面的代码不用改。
- 过关前问：选中的课被删掉了，`find` 会得到什么？
- 参考答案：`undefined`，页面会出错。要想好那时显示什么，比如“请先选一门课”。

**第 4 步**
- 先讲：请他先说，要不要加一个 `isFull` 状态。
- 必讲：不加，`selected.signed >= selected.seats` 就是答案。
- 提示：① 写在按钮的 `disabled` 上。 ② 点到水彩看看。 ③ 数一数还有几个 `useState`。
- 过关前问：怎样判断一样东西该不该放进状态？
- 参考答案：会不会变？是不是别人传来的？能不能算出来？会变、不是传来的、又算不出来，才放。

### 跳过小题的答案（只给 AI 看）

1. `courses` 变了，总人数和选中的那份没变。
2. 不用，能加出来。
3. 存 `id`。

### 常见错误（只给 AI 看）

- 用 `useEffect` 去更新另一个能算出来的状态。
- 同时存 `isSending` 和 `isDone`，出现两个都是真的。存一个 `status` 更稳。
- 把 props 抄进状态，以后就不跟着变了。

### 讲清楚

1. 同事的组件里有 `items`、`count`、`isEmpty` 三个状态，你在 review 里怎么说？
2. 英文试一句：How do you decide what belongs in state?

答案要点（只给 AI 看）：

1. `count` 和 `isEmpty` 都能从 `items` 算出来，留一个就够，免得哪天对不上。
2. Only things that change over time, don't come from props, and can't be calculated from other state or props.

### 下一个主题

保留和重置状态。
