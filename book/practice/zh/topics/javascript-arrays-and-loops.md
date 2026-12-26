---
name: 数组和循环
line: 三门课，不想写三遍打印。
need: 会用 `if`
time: 约 25 分钟
out: 一段数得出几门满员的程序
where: js-practice
checked: 2026-12-24
---
## 主题 · 数组和循环

### 开始前问

1. 要存三门课的名字，你会用几个变量？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`list.mjs`：

```js
const names = ['陶艺', '水彩', '木工'];
console.log(names);
```

运行：`node list.mjs`

### 跳过小题

1. （第 1 步）第二项怎么取？取第十项会得到什么？
2. （第 2 步）`for…of` 每一圈拿到的是什么？
3. （第 3 步）边循环边数数，那个计数的变量放哪里？

### 学完能做到

- 用数组放一串东西，取得出其中一项。
- 用循环把同样的事做完每一项。

### 不讲

`while`、下标循环的写法、`map` 和 `filter`（后面讲）。

### 依据

[MDN：索引集合](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Indexed_collections)、[MDN：for...of](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/for...of)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打印第二门课、一共几门，再打印第十门 | 看到“水彩”、3 和 `undefined` |
| 2 | 用 `for…of` 把每门课单独打印一行；再加一门“插花”，程序其他地方不改 | 四门课各一行 |
| 3 | 剩余名额是 `[3, 0, 5, 0]`，数一数有几门满员 | 打印出 2；换成别的数字也对 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：数组（array）把几样东西排成一列，从 0 开始数。
- 必讲：取一个不存在的位置，不会报错，只会得到 `undefined`。
- 提示：① 第二门的下标是几？ ② `names.length` 是一共几项。 ③ `names[9]`。
- 过关前问：最后一门的下标，和长度差几？
- 参考答案：差 1。三门课，最后一门是 `names[2]`。

**第 2 步**
- 先讲：`for…of` 一次拿一项，直到拿完。
- 提示：① `for (const name of names) { }` ② 要做的事写在大括号里。 ③ 加一门用 `names.push('插花')`，写在循环之前。
- 过关前问：`names` 是 `const`，为什么还能 `push`？
- 参考答案：`const` 管的是这个名字不能指向别的，数组里面的东西还是能改。

**第 3 步**
- 先讲：这一步只说要求，要把上一个主题的 `if` 用进来。
- 必讲：计数的变量放在循环外面。
- 提示：① 先准备一个 `let full = 0;`。 ② 循环里，遇到 0 才加一。 ③ 循环结束以后再打印。
- 过关前问：把 `let full = 0` 挪进循环里，会得到什么？
- 参考答案：循环外面看不到它，会报 `full is not defined`。

### 跳过小题的答案（只给 AI 看）

1. `names[1]`，从 0 开始数。没有第十项，得到 `undefined`。
2. 数组里的一项。
3. 放在循环外面，放里面每圈都会重新变成 0。

### 常见错误（只给 AI 看）

- 写成了 `for…in`，拿到的是 `0`、`1` 这样的下标文字，不是课名。
- 打印写在循环里面，结果打了好几遍。

### 讲清楚

1. 英文试一句：How do you count the full courses in a list?

答案要点（只给 AI 看）：

1. I start a counter at zero, loop over the list, and add one each time a course has no seats left.

### 下一个主题

对象，和取不到值的时候。
