---
name: 组件要保持纯粹
line: 明明三个人，却显示第 2、4、6 位。
need: 会用 props，会渲染列表
time: 约 30 分钟
out: 两处藏着的错，和改好以后算几遍都一样的组件
where: react-signup
checked: 2026-12-25
---
## 讲解

浴室里的体重秤坏了。

站上去，62。没看清，下来，再站一次，63。第三次，64。你什么也没吃，只是上去了三回。

你决定今天就到这儿。

### 好秤和坏秤

写成代码，差别只有一点点。存成 `scale.mjs`，敲 `node scale.mjs`：

```js
let times = 0;

function badScale(kg) {
  times = times + 1;
  return kg + times - 1;
}

function goodScale(kg) {
  return kg;
}

console.log(badScale(62), badScale(62), badScale(62));
console.log(goodScale(62), goodScale(62), goodScale(62));
```

打印出来：

```text
62 63 64
62 62 62
```

坏的那台，每称一次，就偷偷在外面记一笔，下一次的结果受了上一次的影响。好的那台，给它同样的东西，它总说同样的话，也不动别人的东西。

后一种函数，叫纯粹的（pure）。React 要求组件也这样：同样的 props 和状态，画出同样的界面，画的过程里不改外面的东西。

### 为什么偏要这样

因为站上去几次，不由你说了算。

你的组件什么时候跑、跑几遍，是 React 定的。上面一层变了，它可能陪着再跑一遍。开发的时候，`StrictMode` 干脆每次多跑一遍，看两回说的是不是一样。

好秤不怕这个。坏秤在练习里等着你，它会给三个人排出很奇怪的号码。

### 看一眼钟，也不算纯粹

不改外面，只是读一样老在变的东西，也会出事：

```jsx
import { useState } from 'react';

function Lucky() {
  return <p>幸运数字：{Math.random()}</p>;
}

export default function Bathroom() {
  const [towels, setTowels] = useState(2);

  return (
    <main>
      <Lucky />
      <p>毛巾 {towels} 条</p>
      <button onClick={() => setTowels(towels + 1)}>
        挂一条毛巾
      </button>
    </main>
  );
}
```

挂毛巾和幸运数字没有关系，可每点一次，数字都换一个。`Bathroom` 重新跑，`Lucky` 也跟着跑，`Math.random()` 就又掷了一次。`new Date()`、`crypto.randomUUID()` 都是一样的脾气。

只想掷一次，就让 React 记住它。`Lucky` 改成这样，再点，它就不动了：

```jsx
function Lucky() {
  const [number] = useState(() => Math.random());
  return <p>幸运数字：{number}</p>;
}
```

`useState` 的括号里放一个函数，React 只在最开始叫它，后面用记下的那个。

这段存成 `react-signup` 里的 `src/Bathroom.jsx`，`main.jsx` 里把 `./App.jsx` 换成 `./Bathroom.jsx` 就能看，看完换回来。没有项目的，练习开头会建。

### 事情总要有地方做

发请求、存文件、弹提示、改标题，这些事都动了外面，总不能不做。只是别在画的时候做：

| 想做的事 | 放在哪里 |
|---|---|
| 从 props 和状态算出要显示的 | 画的时候，尽管算 |
| 用户点了，才该发生的 | 点击函数里 |
| 只要这个组件还在页面上，就得和外面对齐的 | Effect，后面有一篇专门讲 |

点击函数只在有人点的时候跑，跑一次算一次，没有人会替你多点一遍。

### 认出一台坏秤

- 刷新几次，每次显示的都不一样，数据却没变过。
- 点一个不相干的按钮，别处跟着跳。
- 同一个组件放两次，props 和状态都一样，显示的却不一样。

## 主题 · 组件要保持纯粹

### 开始前问

1. 一个函数，每次给它一样的东西，得到的却不一样，会有什么麻烦？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
const names = ['小林', '小周', '阿May'];
const courses = [
  { id: 'c1', name: '英语', left: 3 },
  { id: 'c2', name: '数学', left: 0 },
  { id: 'c3', name: '物理', left: 5 },
];

let count = 0;

function Person({ name }) {
  count = count + 1;
  return <li>第 {count} 位：{name}</li>;
}

function MostSeats({ courses }) {
  courses.sort((a, b) => b.left - a.left);
  return <p>名额最多：{courses[0].name}</p>;
}

function CourseList({ courses }) {
  return <p>按开课顺序：{courses.map((course) => course.name).join('、')}</p>;
}

export default function App() {
  return (
    <main>
      <ul>
        {names.map((name) => <Person key={name} name={name} />)}
      </ul>
      <MostSeats courses={courses} />
      <CourseList courses={courses} />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）React 会保证一个组件只算一次吗？
2. （第 2 步）画的时候，能改组件外面的变量吗？
3. （第 3 步）`courses.sort()` 会不会改动原来的数组？

### 学完能做到

- 说得出什么叫纯粹的组件，为什么 React 需要它。
- 找出“画的时候顺手改了别处”的错。

### 不讲

去取数据、改网页标题这类事放哪里，后面讲 `useEffect` 时再说。

### 依据

[React：组件要保持纯粹](https://react.dev/learn/keeping-components-pure)、[React：StrictMode](https://react.dev/reference/react/StrictMode)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不运行，猜第一个名单会显示什么，再看页面，说出原因 | 看到第 2、4、6 位；说得出是谁多算了一遍 |
| 2 | 改掉名单，让号码只由传进来的东西决定 | 显示第 1、2、3 位；代码里没有 `count` 了 |
| 3 | “按开课顺序”本来该是英语、数学、物理，找出是谁弄乱的，改好 | 开课顺序对了，“名额最多”还是物理 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写下猜的答案。多数人会猜 1、2、3。
- 必讲：开发时，`src/main.jsx` 里的 `StrictMode` 会故意让每个组件多算一遍，帮你找错。组件要是老实的，算两遍也一样；不老实的，马上露馅。以后在组件里写打印，每次也都会出现两遍，刚打开页面时是这样，点了按钮重新算也是这样。连着两句一样的算一次；Chrome 可能把它们并成一行，旁边标个 2。只有写在点击函数里的打印，点一次才只出现一遍。
- 提示：① `count` 写在组件的里面还是外面？ ② 每算一次，它加几？ ③ 每个人被算了几次？
- 过关前问：把 `StrictMode` 删掉，是不是就好了？
- 参考答案：只是看不见了。以后页面一更新，组件再算一次，号码还是会乱。

**第 2 步**
- 先讲：纯粹（pure）的意思是：给一样的 props，每次得到一样的界面，也不改别处的东西。
- 必讲：号码应该从外面传进来：`map` 的第二个参数就是序号，加一后传给 `Person`。
- 提示：① 谁知道自己是第几位？是名单，不是 `Person`。 ② 加一个 `number`。 ③ 删掉外面的 `count`。
- 过关前问：在组件里面新建一个数组，往里面 `push`，算不算不纯粹？
- 参考答案：不算。它是这次算的时候自己造的，别人看不到。改的是外面原有的才不行。

**第 3 步**
- 先讲：先说目标，让他自己找。
- 必讲：`sort` 会直接改动原来的数组。`MostSeats` 只想看一眼谁最多，却把大家共用的名单重排了。先抄一份再排：`[...courses].sort(...)`，或者用 `toSorted`。
- 提示：① 两个组件用的是同一个 `courses` 吗？ ② 谁先算？它对名单做了什么？ ③ 怎样排序又不碰原来的？
- 过关前问：把两个组件的位置对调，刚打开时看着就对了，这算修好了吗？
- 参考答案：不算。页面再更新一次，还是会乱。只是碰巧先画了没乱的那个。

### 跳过小题的答案（只给 AI 看）

1. 不会，它随时可能再算。
2. 不能。
3. 会。

### 常见错误（只给 AI 看）

- 在组件里直接写 `document.title = …` 或发请求。
- 画的时候用 `Math.random()` 或当前时间，每次都不同。
- 觉得算两遍是 React 坏了，去网上找办法关掉它。

### 讲清楚

1. 用菜谱打比方，讲讲什么叫纯粹的组件。
2. 英文试一句：What does it mean for a component to be pure?

答案要点（只给 AI 看）：

1. 同样的料，照菜谱做几次都是同一道菜，做菜的时候也不去动邻居的冰箱。
2. Given the same props and state, it always returns the same UI, and it doesn't change anything outside itself while rendering.

### 下一个主题

响应点击和输入。
