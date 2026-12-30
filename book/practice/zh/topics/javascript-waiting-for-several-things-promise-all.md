---
name: 同时等几件事：Promise.all
line: 三件事各等一秒，一共要等三秒吗？
need: 会用 `await`
time: 约 25 分钟
out: 一段从三秒变成一秒的程序
checked: 2026-12-24
---
## 讲解

电影还有十分钟开场。三个人站在商场门口分工：一个去取票，一个去买爆米花，一个去停车。

没有人说，等他取完票回来，我再去买爆米花。

可是代码常常是这么写的。

### 一起出门

`go` 假装派一个人出去，过一会儿带回一样东西。存成 `cinema.mjs`，敲 `node cinema.mjs`：

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});

const start = Date.now();
const got = await Promise.all([
  go('票', 300),
  go('爆米花', 200),
  go('车位', 100),
]);
console.log(got);
console.log('半秒以内：', Date.now() - start < 500);
```

打印出来：

```text
[ '票', '爆米花', '车位' ]
半秒以内： true
```

三趟加起来要 600 毫秒，一共花的却是 300 出头，等最慢的那个回来就行。

`Promise.all` 收下一串 Promise，交回一个 Promise：全回来了，才算好。拿到的是一个数组，次序是你派出去的次序。停车的明明第一个回来，照样排在第三格，所以可以放心地按位置拿：

```js continues
const [ticket, corn] = got;
console.log(ticket, corn);
```

打印出来：

```text
票 爆米花
```

### 什么时候算出了门

人是在 `go(…)` 的那一刻出门的，不是在 `await` 的时候。`await` 只是站在门口等。

所以 `Promise.all` 并没有让谁跑得更快，它也不会派人。让三件事同时走的，是你先把三个都叫了出去，中间没有停下来等。写成这样，就又排起队来了：

```js continues
const again = Date.now();
await Promise.all([
  await go('票', 300),
  await go('爆米花', 200),
  await go('车位', 100),
]);
console.log('半秒以内：', Date.now() - again < 500);
```

打印出来：

```text
半秒以内： false
```

数组里每一个 `await` 都要等人回来，才肯叫下一个出门。等到 `Promise.all` 接手，三样东西早就在桌上了。

### 有的事，就是得排队

取票要取票码，码在朋友手机里，得先问来。这两件没法一起走，后一件要用前一件带回来的东西。

爆米花不用码。那它就不必陪着等：

```js continues
const getTicket = async () => {
  const code = await go('8817', 100);
  return go(`票 ${code}`, 100);
};
const pair = await Promise.all([
  getTicket(),
  go('爆米花', 200),
]);
console.log(pair);
```

打印出来：

```text
[ '票 8817', '爆米花' ]
```

把非得按次序做的几步，收进一个 `async` 函数里，它们自己排队；几个这样的函数，再一起走。看一段代码能不能快一点，就问每一个 `await`：它后面那件事，真的要用到它带回来的东西吗？

### 有一个空着手回来

票卖完了，这电影就看不成。爆米花和车位再好，也没有意思。`Promise.all` 就是这个脾气，一个失败，整个算失败：

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});
const ticket = async () => {
  throw new Error('票卖完了');
};
const park = async () => {
  await go('车位', 100);
  console.log('车停好了');
};

try {
  await Promise.all([ticket(), park()]);
} catch (error) {
  console.log(error.message);
}
```

打印出来：

```text
票卖完了
车停好了
```

留意第二行。`await` 一听说票没了，马上抛出错误，不再等别人。可是去停车的人不知道，他照样把车停好了。失败的时候，另外几件事并没有取消，要是其中有一件是扣款，钱还是会扣。

爆米花机坏了呢？电影照看。那就换 `Promise.allSettled`，它等所有人都回来，不管手里有没有东西，挨个告诉你：

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});
const popcorn = async () => {
  throw new Error('机器坏了');
};
const all = await Promise.allSettled([
  go('票', 50), popcorn(),
]);
for (const one of all) {
  const news = one.value ?? one.reason.message;
  console.log(one.status, news);
}
```

打印出来：

```text
fulfilled 票
rejected 机器坏了
```

它自己从不失败，所以外面的 `try…catch` 接不到什么，每一项的 `status` 要你自己看。忘了看，坏消息就这么过去了。

用哪一个，就看少了一样，剩下的还有没有用。

### 别一口气派出去一千个

名单上有一千个人，`Promise.all(people.map(send))`，一行就写完了，一千个请求也同时出了门。对面的服务器可能先回你一串 429，说来得太勤，再狠一点，直接不理你。

几件、十几件，一起走没关系。多了就分批，一批二十个，回来了再派下一批：

```js
const people = Array.from({ length: 45 }, (_, i) => i);
const send = async (person) => person;

for (let i = 0; i < people.length; i += 20) {
  const batch = people.slice(i, i + 20);
  const done = await Promise.all(batch.map(send));
  console.log('这一批', done.length);
}
```

打印出来：

```text
这一批 20
这一批 20
这一批 5
```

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
const course = await wait(1000, '英语');
const teacher = await wait(1000, '王老师');
const room = await wait(1000, '二楼');
console.log(course, teacher, room);
console.timeEnd('一共');
```

运行：`node together.mjs`

`wait` 假装去问服务器，过一会儿返回一个值。

### 跳过小题

1. （第 1 步）一个接一个地 `await` 三件一秒的事，要多久？
2. （第 2 步）`Promise.all` 返回什么？顺序按什么？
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
