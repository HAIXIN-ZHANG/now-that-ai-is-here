---
name: 同时等几件事：Promise.all
line: 三件事各等一秒，一共要等三秒吗？
need: 会用 `await`
time: 约 25 分钟
out: 一段从三秒变成一秒的程序
checked: 2026-12-24
---
## 主题 · 同时等几件事：Promise.all

### 开始前问

1. 同时烧水、煮饭、热汤，你会一件做完再做下一件吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`together.mjs`：

```js
const wait = (ms, value) => new Promise((resolve) => {
  setTimeout(() => resolve(value), ms);
});

console.time('一共');
const course = await wait(1000, '陶艺');
const teacher = await wait(1000, '王老师');
const room = await wait(1000, '二楼');
console.log(course, teacher, room);
console.timeEnd('一共');
```

运行：`node together.mjs`

`wait` 假装去问服务器，过一会儿给回一个值。

### 跳过小题

1. （第 1 步）一个接一个地 `await` 三件一秒的事，要多久？
2. （第 2 步）`Promise.all` 给回什么？顺序按什么？
3. （第 3 步）其中一件失败了，会怎样？

### 学完能做到

- 看出哪些事可以一起等。
- 说得出一件失败时会怎样。

### 不讲

限制同时的数量、取消、`race`。

### 依据

[MDN：Promise.all](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)、[MDN：Promise.allSettled](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行，看用了多久，再说出时间花在哪 | 看到大约 3 秒，说得出是一件等完才开始下一件 |
| 2 | 改成一起等 | 大约 1 秒，三样都打印得对 |
| 3 | 把老师那件换成失败的：`Promise.reject(new Error('查不到老师'))`。先接住它；再想办法让另外两样照样显示 | 两种都跑过：一种整个失败，一种显示课和教室，老师写“待定” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`console.time` 和 `console.timeEnd` 之间，就是花掉的时间。
- 提示：① 看最后一行的秒数。 ② 第二件是什么时候开始的？ ③ 它需要用到第一件的结果吗？
- 过关前问：这三件事，谁要等谁？
- 参考答案：谁都不用等谁，所以可以一起开始。

**第 2 步**
- 先讲：先让三件都开始，再一起等。
- 必讲：互不依赖的才一起等。后一件要用前一件的结果，就只能排队。
- 提示：① `Promise.all([ … ])`，里面放三个 `wait`，不写 `await`。 ② 前面写一个 `await`。 ③ `const [course, teacher, room] = await …`
- 过关前问：最慢的那件要 2 秒，一共要多久？
- 参考答案：大约 2 秒，等最慢的那个。

**第 3 步**
- 先讲：有时缺一样就不能用，有时少一样也行。先想清楚是哪种。
- 必讲：`Promise.all` 里一件失败，就拿不到其他的结果。
- 提示：① 先用 `try…catch` 接住，看还剩什么。 ② `Promise.allSettled` 会等全部结束，不管成败。 ③ 每一项有 `status`，成功是 `'fulfilled'`，值在 `value` 里。
- 过关前问：付款和查名额，能不能一件失败当没事？
- 参考答案：不能，这种要整个算失败，告诉用户。

### 跳过小题的答案（只给 AI 看）

1. 大约三秒。
2. 一个数组，按你放进去的顺序，不按谁先完成。
3. 整个就算失败，`await` 会抛出那个错误。

### 常见错误（只给 AI 看）

- 在数组里也写了 `await`，又变回一个一个等。
- 以为一件失败，其他的会自动停下。它们还在跑，只是结果你拿不到。

### 讲清楚

1. 英文试一句：When do you use Promise.all?

答案要点（只给 AI 看）：

1. When several tasks do not depend on each other, so I start them together and wait once.
