---
name: 在 JSX 里写 JavaScript
line: 课名写死在页面里，换一门课就得改代码。
need: 知道 JSX 的规则，会用对象
time: 约 25 分钟
out: 一张内容全部来自数据的课程卡片
where: react-signup
checked: 2026-12-25
---
## 讲解

工地门口立着一块牌子：“本工地已安全生产 57 天”。

字是油漆刷的，刷一次管几年。只有中间那个数是两块能翻的小铁牌，每天早上有人出来翻一下。没有人天天重刷一块牌子。

网页上的字也分这两种，刷上去的，和要翻的。

### 大括号，就是挂铁牌的地方

```jsx
const site = { gate: '东门', days: 57, limit: 3000 };

export default function Gate() {
  return (
    <main>
      <h1>{site.gate}工地</h1>
      <p>已安全生产 {site.days} 天</p>
      <p>每车限载 {site.limit / 1000} 吨</p>
      <progress value={site.days} max={100} />
    </main>
  );
}
```

页面上是“东门工地”“已安全生产 57 天”“每车限载 3 吨”，下面一条走了一多半的进度条。

想跟着跑，在 `react-signup` 的 `src` 里存成 `Site.jsx`，`main.jsx` 里的 `./App.jsx` 换成 `./Site.jsx`，看完换回来。项目还没建的，练习开头有。

大括号外面是刷上去的字，写什么就是什么。大括号里面是 JavaScript，先算，再把算出来的挂上去。`{site.limit / 1000}` 那里，页面上看不到除号，只看到 3。

把 `57` 改成 `58`，存盘，牌子上的数和进度条一起动。它们读的是同一个数，不会一个改了，另一个忘了。

### 挂得上去的，得是一样东西

什么能放进去？在心里把它写到等号右边试试：

```js
const site = { days: 57 };
const a = site.days + 1;
const b = site.days > 50 ? '不错' : '加油';
const c = String(site.days).padStart(4, '0');
console.log(a, b, c);
```

打印出来：

```text
58 不错 0057
```

加法、二选一、叫一个函数，都算得出一样东西，等号右边站得住，大括号里也就放得下。`const x = for (…)` 站不住，那 `for` 也就进不去。这种算得出一个值的写法，叫表达式（expression）。

要好几步才算得出来的，在 `return` 上面算好，起个名字，大括号里只放名字。牌子上挂的是数，不是算草稿的纸。

### 属性上也能挂

进度条那行，`value={site.days}` 没有引号。要么用引号，写死一段字；要么用大括号，算出来一个值，两样只能挑一样。

两样都写上，`title="{site.gate}"`，鼠标移过去，看到的就是 `{site.gate}` 这几个字，连括号带点。引号里面，大括号只是两个长得弯弯的字。

### 数组会一个个挂出来，不带逗号

```jsx
const crew = ['木工', '瓦工', '电工'];

export default function Roster() {
  return (
    <main>
      <p>今天在场：{crew}</p>
      <p>今天在场：{crew.join('、')}</p>
    </main>
  );
}
```

第一行是“木工瓦工电工”，挤在一起。React 把数组里的每一样挨个摆出来，中间什么也不加。第二行先用 `join` 接成一段字，才有顿号。这段可以存成 `Crew.jsx`，照上面的办法跑。

数组还算好说话。整个对象就不行了，练习里会请你故意放一个，看它怎么发火。

### 换行，不算空格

HTML 里，两个标签各占一行，中间会空一点。JSX 里，挨着换行的空白会被去掉：

```jsx
export default function Days() {
  return (
    <p>
      <b>57</b>
      <span>days</span>
    </p>
  );
}
```

页面上是 `57days`。要那个空格，就明明白白挂一个上去：在 `</b>` 后面写 `{' '}`。中文里少见，写英文界面时天天碰到。

### 牌子不对劲

| 看到的 | 多半是 |
|---|---|
| 页面上直接出现 `{site.days}` | 大括号写进了引号里。 |
| “已安全生产 天”，中间空着，不报错 | 名字拼错了，比如 `site.day`。拿到的是 `undefined`，它什么也不挂。 |
| `NaN` | 拿一个不是数的东西去算了。先看是不是上一条，拼错的名字又去乘除。 |
| `[object Object]` | 对象被接进了一段字里，比如 `'地点：' + site`。挑里面的一项。 |
| `site is not defined` | 数据写在了别的函数里面，这儿看不见。 |

## 主题 · 在 JSX 里写 JavaScript

### 开始前问

1. 用过模板字符串 `${}` 吗？它做的是什么？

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
const course = {
  name: '英语',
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
| 1 | 用数据换掉课名和“还剩几位” | 显示“英语”和“还剩 3 位”；把 `signed` 改成 8，页面变成 2 |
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
