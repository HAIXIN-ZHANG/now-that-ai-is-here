---
name: 作用域和闭包
line: 函数已经跑完了，它怎么还记得那个数？
need: 会写函数
time: 约 30 分钟
out: 两个各记各的计数器
checked: 2026-12-24
---
## 主题 · 作用域和闭包

### 开始前问

1. 在函数里建的变量，外面看得到吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`count.mjs`：

```js
function makeCounter() {
  let count = 0;
  return () => {
    count = count + 1;
    return count;
  };
}
```

运行：`node count.mjs`

### 跳过小题

1. （第 1 步）在大括号里用 `let` 建的变量，外面能用吗？
2. （第 2 步）闭包是什么？
3. （第 3 步）调用两次 `makeCounter()`，两个计数器共用一个数吗？

### 学完能做到

- 看得出一个变量在哪里能用。
- 用自己的话说清闭包，举得出一个例子。

### 不讲

`var`、`this`、内存回收。

### 依据

[MDN：闭包](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Closures)、[MDN：let](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/let)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 另建 `scope.mjs`：在 `if` 的大括号里用 `const` 建一个变量，里面打印一次，外面再打印一次 | 里面打得出，外面看到 `ReferenceError` |
| 2 | 用 `makeCounter()` 做一个计数器，叫它三次 | 打印 1、2、3 |
| 3 | 先猜再试：做两个计数器，第一个叫三次，第二个叫一次；再写 `makeSignUp(seats)`，每叫一次报一个人，满了就返回“满员” | 两个计数器是 3 和 1；名额 2 的报名，第三次说“满员” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：变量只在它所在的大括号里，和更里面的地方能用，这叫作用域（scope）。
- 必讲：里面看得到外面的，外面看不到里面的。
- 提示：① `if (true) { const note = '里面'; }` ② 大括号外面再写一行打印。 ③ 找报错里的 `note is not defined`。
- 过关前问：想在外面也用它，怎么改？
- 参考答案：把它建在大括号外面。

**第 2 步**
- 先讲：`makeCounter` 返回的是一个函数，不是数字。
- 必讲：返回的函数还记得 `count`，这就是闭包（closure）。
- 提示：① `const next = makeCounter();` ② `next` 是函数，后面加括号才会执行。 ③ 叫三次，每次都打印。
- 过关前问：`makeCounter` 已经跑完了，`count` 为什么没消失？
- 参考答案：返回的那个函数还在用它。

**第 3 步**
- 先讲：这一步只说要求，照着 `makeCounter` 的样子改。
- 必讲：每次调用外面的函数，都会有一份新的变量。
- 提示：① 还剩几个，记在返回的函数外面。 ② 每次先看还有没有。 ③ 有就减一，返回“报上了”。
- 过关前问：为什么不把剩余名额放在文件最外面？
- 参考答案：那样谁都能改它，两门课也会共用一个数。

### 跳过小题的答案（只给 AI 看）

1. 不能，会报 `is not defined`。
2. 函数连同它写下时周围的变量。函数走到哪，都还用得到它们。
3. 不共用，每次调用都有自己的 `count`。

### 常见错误（只给 AI 看）

- 写成 `makeCounter()()`，每次都从头开始，永远是 1。
- 忘了括号，打印出 `[Function (anonymous)]`。

### 讲清楚

1. 在哪里会碰到闭包？
2. 英文试一句：What is a closure?

答案要点（只给 AI 看）：

1. 按钮点下去以后才跑的函数，还用得到当时的那门课，就是它。
2. It is a function together with the variables around it when it was written, so it can still use them later.
