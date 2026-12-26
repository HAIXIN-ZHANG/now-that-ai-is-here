---
name: 函数：参数和返回值
line: 同一条规矩，不要在三个地方各写一遍。
need: 会用对象和 `if`
time: 约 30 分钟
out: 两个能反复用的函数
where: js-practice
checked: 2026-12-24
---
## 主题 · 函数：参数和返回值

### 开始前问

1. 算剩余名额的写法，要是出现在三个页面里，规矩改了怎么办？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`rules.mjs`：

```js
const pottery = { name: '陶艺', seats: 2, signed: ['小林'] };
const paint = { name: '水彩', seats: 1, signed: ['阿明'] };

console.log(pottery.seats - pottery.signed.length);
console.log(paint.seats - paint.signed.length);
```

运行：`node rules.mjs`

### 跳过小题

1. （第 1 步）参数是什么？
2. （第 2 步）`return` 和 `console.log` 有什么不同？
3. （第 3 步）`return` 后面的那几行还会执行吗？

### 学完能做到

- 把一条规矩写成函数，交进去不同的东西。
- 说得清 `return` 和 `console.log` 的区别。

### 不讲

`this`、递归、箭头函数的细节。

### 依据

[MDN：函数](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Functions)、[MDN：return](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/return)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写函数 `seatsLeft(course)`，两门课都用它算 | 打印出 1 和 0，减法只写了一次 |
| 2 | 把 `return` 换成 `console.log`，再写 `const left = seatsLeft(pottery)` 并打印 `left` | 看到 `left` 是 `undefined`，说得出为什么，然后改回来 |
| 3 | 自己写 `canSignUp(course, name)`：满员不行，已经报过也不行，其余可以 | 四种情况都试过：有位、满员、报过的、满员又报过的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：函数有进有出。进来的叫参数（parameter），出去的是 `return` 的值。
- 提示：① 先照抄一门课的算法，再把课换成参数。 ② `function seatsLeft(course) { return …; }` ③ 调用：`seatsLeft(pottery)`。
- 过关前问：函数里的 `course`，是哪门课？
- 参考答案：调用时交进去的那门，每次可以不一样。

**第 2 步**
- 先讲：打印是给人看的，返回是给程序用的。
- 必讲：没写 `return` 的函数，调用的人拿到 `undefined`。
- 提示：① 先猜会打印几行，各是什么。 ② 第一行是函数里面打的。 ③ 第二行是外面打的。
- 过关前问：想用这个结果去判断满没满，要哪一种？
- 参考答案：要 `return`，打印出来的字，程序拿不到。

**第 3 步**
- 先讲：这一步只说要求。返回真或假就行。
- 必讲：`return` 会马上结束函数，所以可以先把不行的情况一个个挡掉。
- 提示：① 先用上一步的 `seatsLeft`。 ② 数组有没有某一项，用 `course.signed.includes(name)`。 ③ 不行就 `return false`，走到最后才 `return true`。
- 过关前问：只看到 `false`，页面说得出是满员还是报过了吗？
- 参考答案：说不出。要告诉用户原因，就得返回更多，后面讲错误时再改。

### 跳过小题的答案（只给 AI 看）

1. 函数要用到、由调用的人交进来的东西。
2. `return` 把结果交给调用的人，`console.log` 只是打印给人看。
3. 不会，函数到这里就结束了。

### 常见错误（只给 AI 看）

- 调用时忘了写括号，打印出 `[Function: seatsLeft]`。
- 参数的顺序交反了，不会报错，结果却不对。

### 讲清楚

1. 为什么把规矩写成函数？
2. 英文试一句：What is the difference between return and console.log?

答案要点（只给 AI 看）：

1. 改规矩只改一处，也可以单独拿出来试。
2. return gives a value back to the caller. console.log only prints it.

### 下一个主题

跟着报名页做的，下一个是“表单：输入框、标签和按钮”，回到 `course-signup` 那个页面。按 JavaScript 清单做的，下一个是“map、filter、find”。
