---
name: map、filter、find
line: 从一串课里，挑出你要的那几门。
need: 会写函数，会用数组和对象
time: 约 30 分钟
out: 三行就能说清的“挑课”
checked: 2026-12-24
---
## 主题 · map、filter、find

### 开始前问

1. 从三门课里挑出还有名额的，你现在会怎么写？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`pick.mjs`：

```js
const courses = [
  { id: 1, name: '陶艺', left: 3 },
  { id: 2, name: '水彩', left: 0 },
  { id: 3, name: '木工', left: 5 },
];
```

运行：`node pick.mjs`

### 跳过小题

1. （第 1 步）`map` 给回来的数组，有几项？
2. （第 2 步）`filter` 里的函数要返回什么？
3. （第 3 步）`find` 找不到时给什么？

### 学完能做到

- 看到要求，选得出用哪一个。
- `find` 找不到时，程序不崩。

### 不讲

`reduce`、`sort`、链式写很长。

### 依据

[MDN：map](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/map)、[MDN：filter](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)、[MDN：find](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/find)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `map` 得到一串课名 | 打印 `['陶艺', '水彩', '木工']` |
| 2 | 用 `filter` 留下还有名额的课，再得到它们的名字 | 打印 `['陶艺', '木工']`，原来的 `courses` 还是三门 |
| 3 | 写 `findCourse(id)`：找到就说课名，找不到就说“找不到这门课” | 试过 2 和 99，都不报错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`map` 把每一项交给你的函数，把返回的东西排成新的一列。箭头函数 `(course) => course.name`，就是把 `course` 变成它的名字。
- 必讲：这三个方法都给回新的结果，不改原来的数组。
- 提示：① 先说一句话：每门课，变成什么？ ② `courses.map((course) => …)` ③ 前面用 `const names =` 接住。
- 过关前问：箭头后面加了大括号，却没写 `return`，会得到什么？
- 参考答案：三个 `undefined`。有大括号，就要自己写 `return`。

**第 2 步**
- 先讲：`filter` 问每一项一个问题，回答真的留下。
- 提示：① 问题是什么？写成会得到真或假的一句。 ② `course.left > 0` ③ 留下以后，再接上一步的 `map`。
- 过关前问：一门都没有时，`filter` 给回什么？
- 参考答案：一个空数组，不是 `undefined`，所以还能接着循环。

**第 3 步**
- 先讲：`find` 只给第一项符合的，给的是那一项，不是数组。
- 必讲：`find` 找不到给 `undefined`，用之前先判断。
- 提示：① `courses.find((course) => course.id === id)` ② 先不判断，直接取 `.name`，看看 99 会怎样。 ③ 再加 `if (!course)`。
- 过关前问：网址里的编号是文字 `'2'`，直接拿来找，找得到吗？
- 参考答案：找不到，`===` 不换类型。要先用 `Number` 转。

### 跳过小题的答案（只给 AI 看）

1. 和原来一样多，每一项都换成了新的样子。
2. 真或假，真的留下。
3. `undefined`，用之前要判断。

### 常见错误（只给 AI 看）

- 要一门课，却用了 `filter`，拿到的是只有一项的数组。
- 箭头函数写了大括号，忘了 `return`。

### 讲清楚

1. “把每门课变成一张卡片”，用哪个？“满员的有哪些”呢？
2. 英文试一句：What does find return when nothing matches?

答案要点（只给 AI 看）：

1. `map`；`filter`。
2. It returns undefined, so I check for that before I use the result.
