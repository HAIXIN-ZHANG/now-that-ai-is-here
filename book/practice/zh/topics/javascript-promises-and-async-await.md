---
name: Promise 和 async/await
line: 问服务器要名单，它还没回来，你就开始数了。
need: 会写函数，会接住错误
time: 约 30 分钟
out: 一段等得到结果、也接得住失败的程序
checked: 2026-12-24
---
## 主题 · Promise 和 async/await

### 开始前问

1. 点了按钮以后等一秒才出结果，这一秒里程序在做什么？先猜。

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`wait.mjs`：

```js
function loadCourses() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(['陶艺', '水彩']), 1000);
  });
}

const courses = loadCourses();
console.log(courses);
```

运行：`node wait.mjs`

`loadCourses` 假装去问服务器，一秒以后才有结果。里面的写法先不用懂。

### 跳过小题

1. （第 1 步）`Promise { <pending> }` 是什么意思？
2. （第 2 步）`await` 停住的是整个程序吗？
3. （第 3 步）等的东西失败了，怎么接住？

### 学完能做到

- 看到 `Promise { <pending> }`，知道少了什么。
- 用 `await` 等到结果，也接得住失败。

### 不讲

自己写 `new Promise`、`.then` 链、事件循环的细节。

### 依据

[MDN：使用 Promise](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Using_promises)、[MDN：await](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/await)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行，看打印了什么；再加上 `await` | 见过 `Promise { <pending> }`，也见过 `[ '陶艺', '水彩' ]` |
| 2 | 写一个 `async function show()`，里面等到课程再打印；调用它以后，紧接着打印“先看看别的” | “先看看别的”先出现，课程后出现，说得出为什么 |
| 3 | 加一个会失败的：`function loadBroken() { return Promise.reject(new Error('服务器没回应')); }`，等它，并接住 | 打印“没取到：服务器没回应”，后面的代码照样执行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：要等的事，会先给你一个 Promise，意思是“以后给你结果”。`await` 就是等到结果，再往下走。
- 提示：① 第一次先不改，直接运行。 ② `await` 写在 `loadCourses()` 前面。 ③ 数一数，这次等了多久才打印。
- 过关前问：不写 `await`，`courses.length` 会是什么？
- 参考答案：`undefined`，因为手里是 Promise，不是数组。

**第 2 步**
- 先讲：在函数里用 `await`，函数前面要写 `async`。
- 必讲：`await` 停住的是这个函数，不是整个程序。
- 提示：① 把等和打印搬进函数里。 ② 调用时先不写 `await`：`show();` ③ 调用的下一行就打印。
- 过关前问：想让它们按顺序出现，怎么改？
- 参考答案：写成 `await show();`。`async` 函数自己也会给回一个 Promise。

**第 3 步**
- 先讲：Promise 有两种结局：给你结果，或者告诉你失败了。
- 必讲：等的时候失败，`await` 会抛出错误，所以要放进 `try…catch`。
- 提示：① 先不接，看看程序怎么停下。 ② `try` 里写 `await loadBroken();`。 ③ `catch` 里用 `error.message`。
- 过关前问：`try` 里忘了写 `await`，接得住吗？
- 参考答案：接不住。函数已经往下走了，失败是后来才发生的。

### 跳过小题的答案（只给 AI 看）

1. 结果还没来，手里只有一张“以后给你”的凭条。
2. 不是，停的是当前这个 `async` 函数，别的事还能继续。
3. 把 `await` 放进 `try…catch`。

### 常见错误（只给 AI 看）

- 在普通函数里写了 `await`，会看到 `Unexpected reserved word`。
- 忘了 `await`，拿着 Promise 去数、去循环。

### 讲清楚

1. `await` 等的是什么？
2. 英文试一句：What happens if you forget await?

答案要点（只给 AI 看）：

1. 等 Promise 有结果，拿到里面的值；失败时会抛出错误。
2. I get a promise instead of the value, so the next line works with the wrong thing.
