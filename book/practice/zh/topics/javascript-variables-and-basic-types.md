---
name: 变量和基本类型
line: 名额写成 10，还是写成 “10”？差很多。
need: 会用 `node` 运行一个文件
time: 约 25 分钟
out: 一句会跟着名额变的话
where: js-practice
checked: 2026-12-24
---
## 主题 · 变量和基本类型

### 开始前问

1. 写过任何一种程序吗？
2. `node -v` 能打出版本号吗？打不出来，先去做“电脑环境和命令行”。

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。对方在跟着做报名页的，开始时就告诉他：这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`seats.mjs`：

```js
const name = '陶艺';
let seats = 10;
console.log(name, seats);
```

运行：`node seats.mjs`

### 跳过小题

1. （第 1 步）`const` 和 `let` 有什么不同？
2. （第 2 步）`'10' + 1` 得到什么？
3. （第 3 步）一个变量还没赋值，它是什么？

### 学完能做到

- 给一个值起名字，需要时再改它。
- 分得清文字、数字、真假，和“还没有”。

### 不讲

`var`、大整数、符号（symbol）。

### 依据

[MDN：语法与数据类型](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Grammar_and_types)、[MDN：typeof](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/typeof)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不动原来那几行，在下面把名额改成 9，再打印一次 | 打印出 10 和 9；再把 `let` 换成 `const` 试一次，见过那个报错，然后改回 `let` |
| 2 | 先算 `seats + 1`，再把名额写成 `'10'` 算一次 | 两次结果都见过，说得出为什么不一样 |
| 3 | 用 `typeof` 看四样东西：课名、名额、开没开放、还没定的老师 | 说得出四个结果各是什么意思 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：变量就是给一个值起名字，以后用名字找它。
- 必讲：先用 `const`，要重新赋值才用 `let`。
- 提示：① 改的时候不用再写 `let`。 ② `seats = 9;`，放在第一次打印的下面。 ③ 换成 `const` 后，找报错里的 `Assignment to constant variable`。
- 过关前问：课名不会变，该用哪个？
- 参考答案：`const`，别人一看就知道它不会再指向别的。

**第 2 步**
- 先讲：有引号的是文字（string），没引号的是数字（number）。先猜，再运行。
- 必讲：加号只要有一边是文字，就会把两边接起来，不是相加。
- 提示：① 写两行 `console.log`，各算一次。 ② 引号要用英文的。 ③ 想把文字变回数字，用 `Number('10')`。
- 过关前问：网页输入框拿到的 `'3'`，直接加 1 会怎样？
- 参考答案：得到 `'31'`。输入框给的都是文字，要先用 `Number` 转。

**第 3 步**
- 先讲：真假只有两个值：`true` 和 `false`，叫布尔值（boolean）。
- 必讲：还没赋值的变量是 `undefined`；`null` 是人自己写上去的“没有”。
- 提示：① `const open = true;` 不加引号。 ② `let teacher;` 后面什么都不写。 ③ `console.log(typeof teacher);`
- 过关前问：`'false'` 和 `false` 是一样的吗？
- 参考答案：不一样，加了引号就是一段文字。

### 跳过小题的答案（只给 AI 看）

1. `const` 不能重新赋值，`let` 可以。平时先用 `const`。
2. `'101'`，因为 `'10'` 是文字，加号把它们接在一起。
3. `undefined`。

### 常见错误（只给 AI 看）

- 一行写错了不要紧，先读报错的第一行。
- 用了中文引号，会看到 `Invalid or unexpected token`。
- `typeof null` 打出 `object`，这是很早留下来的老问题，不是对方写错了。

### 讲清楚

1. 为什么名额要存成数字，不存成文字？
2. 英文试一句：When do you use let instead of const?

答案要点（只给 AI 看）：

1. 要拿它加减、比大小，存成文字容易接成 `101`。
2. I use const by default, and let only when I need to assign a new value later.

### 下一个主题

条件判断，和 === 的坑。
