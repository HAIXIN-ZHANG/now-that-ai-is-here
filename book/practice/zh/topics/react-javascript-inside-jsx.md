---
name: 在 JSX 里写 JavaScript
line: 课名写死在页面里，换一门课就得改代码。
need: 知道 JSX 的规则，会用对象
time: 约 25 分钟
out: 一张内容全部来自数据的课程卡片
where: react-signup
checked: 2026-12-25
---
## 主题 · 在 JSX 里写 JavaScript

### 开始前问

1. 用过模板字符串 `${}` 吗？它做的是什么？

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
const course = {
  name: '陶艺',
  seats: 10,
  signed: 7,
  start: '2027-02-03T10:00:00+08:00',
};

export default function App() {
  return (
    <main>
      <h1>课程名</h1>
      <p>还剩几位</p>
      <p>哪天上课</p>
      <button>报名</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）大括号里可以写一个 `if` 吗？
2. （第 2 步）`disabled="false"`，按钮能点吗？
3. （第 3 步）把一个对象直接放进大括号，会怎样？

### 学完能做到

- 用大括号把数据放进文字和属性里。
- 看懂 `Objects are not valid as a React child`。

### 不讲

按条件显示、显示一个列表，后面有单独的主题。

### 依据

[React：大括号里的 JavaScript](https://react.dev/learn/javascript-in-jsx-with-curly-braces)、[MDN：Intl.DateTimeFormat](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用数据换掉课名和“还剩几位” | 显示“陶艺”和“还剩 3 位”；把 `signed` 改成 8，页面变成 2 |
| 2 | 日期用一个函数显示成“2月3日星期三”；没有名额时，按钮不能点 | 日期对了；把 `signed` 改成 10，按钮变灰 |
| 3 | 故意写 `{course}`，看报错；再试 `{true}`、`{null}`、`{0}` 各显示什么 | 看懂那句报错；说得出哪几个什么都不显示，哪个会显示 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：JSX 里的大括号是一扇窗，里面写 JavaScript，算出来的值放在那里。
- 必讲：能放的是“算得出一个值”的东西：变量、加减、函数调用。`if` 和 `for` 不是值，放不进去。
- 提示：① 课名是 `course.name`。 ② 还剩几位，可以先在 `return` 上面算好。 ③ 文字和大括号可以挨着写。
- 过关前问：在大括号里直接算，还是先在上面算好，哪个好？
- 参考答案：短的都行。长一点就先算好、起个名字，读的人省力。

**第 2 步**
- 先讲：属性也能用大括号，这时不要再加引号。
- 必讲：`disabled={left === 0}` 给的是真假。加了引号就是一串字，`"false"` 也是有内容的字，按钮照样不能点。
- 日期：自己写一个 `formatDay(text)`，用 `Intl.DateTimeFormat`。第一个参数写 `'zh-CN'`，不写就跟着浏览器的语言走。后面要 `month: 'long'`、`day: 'numeric'`、`weekday: 'long'`，还要写明 `timeZone: 'Australia/Perth'`。
- 提示：① 函数写在组件外面。 ② 先用 `new Date(...)` 把那串字变成日期。 ③ 在大括号里调用它。
- 过关前问：不写 `timeZone`，在悉尼打开，会有什么不同？
- 参考答案：会照看的人那台电脑的时区来算，时间会差几个小时，有时连日期都会变。

**第 3 步**
- 先讲：先猜，再试，一次试一个。
- 必讲：文字和数字会显示。`true`、`false`、`null`、`undefined` 什么都不显示。对象不行，会让整页空掉。
- 提示：① 看 Console 里的 `Objects are not valid`。 ② 它还列出了这个对象有哪些名字。 ③ 要显示的是对象里的哪一项？
- 过关前问：日期对象 `new Date()` 直接放进去，行不行？
- 参考答案：不行，它也是对象。要先变成文字。

### 跳过小题的答案（只给 AI 看）

1. 不行，`if` 算不出一个值。
2. 不能，`"false"` 是一串有内容的字。
3. 报错，整页空掉。

### 常见错误（只给 AI 看）

- 写成 `"{course.name}"`，页面上就真的出现大括号。
- 想看一眼对象，直接放进页面。用 `console.log`，或者 `JSON.stringify(course)`。
- 把很长的计算塞进大括号，谁也看不懂。

### 讲清楚

1. `{ }` 和 `{{ }}` 有什么不同？
2. 英文试一句：What can you put inside curly braces in JSX?

答案要点（只给 AI 看）：

1. 一层是“这里写 JavaScript”。两层是在里面又写了一个对象，常见于 `style`。
2. Any JavaScript expression, like a variable, a calculation or a function call. Not statements like if or for.

### 下一个主题

用 props 传数据。
