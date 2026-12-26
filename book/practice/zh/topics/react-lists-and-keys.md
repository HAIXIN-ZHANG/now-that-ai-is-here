---
name: 渲染列表和 key
line: 给陶艺写的备注，自己跑到木工那里去了。
need: 会用数组的 map，会用 props
time: 约 30 分钟
out: 一个加了新课也不会把备注弄乱的列表
where: react-signup
checked: 2026-12-25
---
## 主题 · 渲染列表和 key

### 开始前问

1. 数组的 `map` 做什么？给它三个，还你几个？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。`useState` 后面才讲，这次先当它是一个会让页面更新的名单，照抄就行：

```jsx
import { useState } from 'react';

const start = [
  { id: 'c1', name: '陶艺', left: 3 },
  { id: 'c2', name: '水彩', left: 0 },
  { id: 'c3', name: '摄影', left: 5 },
];

export default function App() {
  const [courses, setCourses] = useState(start);

  function addFirst() {
    setCourses([{ id: 'c4', name: '木工', left: 8 }, ...courses]);
  }

  return (
    <main>
      <button onClick={addFirst}>在最前面加一门木工</button>
      <ul>
        <li>陶艺，还剩 3 位</li>
      </ul>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）怎么把一个数组变成一排 `<li>`？
2. （第 2 步）`key` 用数组的序号，什么时候会出事？
3. （第 3 步）`key` 应该从哪里来？

### 学完能做到

- 用 `map` 把数据变成列表。
- 说得出 `key` 是给谁看的，为什么要稳定。

### 不讲

几千行的长列表、拖动排序。

### 依据

[React：渲染列表](https://react.dev/learn/rendering-lists)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `courses` 画出全部三门课，每行后面加一个 `<input placeholder="备注" />` | 三行都来自数据；看到 Console 里关于 `key` 的警告 |
| 2 | 用序号当 `key`，警告没了；给陶艺写上备注，再点“加一门木工” | 亲眼看到备注跑到了木工那一行，说得出为什么 |
| 3 | 换成课程自己的 `id`，刷新页面，写上备注，再加一次木工 | 备注还在陶艺那一行，Console 没有警告 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：给 React 一个装着 JSX 的数组，它就一个个画出来。`map` 正好把一门课变成一行。
- 必讲：写法是 `{courses.map((course) => (<li>…</li>))}`。用了圆括号就自动返回，用了大括号就要自己写 `return`。
- 提示：① 外面是 `<ul>`，里面是大括号。 ② 每一行里用 `course.name`。 ③ 列表是空的，先查有没有返回。
- 过关前问：只想显示有名额的课，在哪里加一步？
- 参考答案：`map` 之前先 `filter`。

**第 2 步**
- 先讲：请他先照网上常见的办法写：`map((course, index) => <li key={index}>`。
- 必讲：`key` 是给 React 认人用的名牌。名单变了，它靠名牌判断谁是谁。用序号，新来的木工拿到 0 号，React 就以为它是原来的陶艺，输入框和里面的字都留给了它。
- 提示：① 加之前，陶艺是几号？ ② 加之后，0 号是谁？ ③ React 只认号，不认名字。
- 过关前问：警告都没了，问题还在，说明什么？
- 参考答案：警告只查有没有 `key`，不查 `key` 对不对。

**第 3 步**
- 先讲：名牌要跟着人走，不跟着座位走。
- 必讲：用数据自带的 `id`。同一个列表里不能重复，也不能每次都变。
- 提示：① `key={course.id}`。 ② 写在 `map` 直接返回的那一层。 ③ 刷新页面，重做一遍，木工只加一次。加两次就有两个 `c4`，又会冒出新的警告。
- 过关前问：用 `key={Math.random()}` 行吗？
- 参考答案：不行。每次都是新名牌，React 会全部拆掉重做，写的字没了，也慢。

### 跳过小题的答案（只给 AI 看）

1. 用 `map`，每一项返回一个 `<li>`。
2. 名单会加在中间、删除或重新排序，而且每一行里有自己的东西时。
3. 数据自带的、不会变的编号。

### 常见错误（只给 AI 看）

- `key` 写在里面的元素上，外面那层没写。
- 在组件里想读 `props.key`，读不到。要用就另外传一个 `id`。
- 数据没有编号，就在画的时候现生成。应该在数据产生的时候就给它。

### 讲清楚

1. 用名牌或号码牌打比方，讲讲 `key`。
2. 英文试一句：Why is the array index a bad key?

答案要点（只给 AI 看）：

1. 按座位发号，有人插队，号就给错了人。按人发名牌，坐哪里都认得。
2. If items are added, removed or sorted, the index points to a different item. Then React mixes up their state.

### 下一个主题

组件要保持纯粹。
