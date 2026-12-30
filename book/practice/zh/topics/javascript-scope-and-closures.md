---
name: 作用域和闭包
line: 函数已经跑完了，它怎么还记得那个数？
need: 会写函数
time: 约 30 分钟
out: 两个各记各的计数器
checked: 2026-12-24
---
## 讲解

有一种老式的存钱罐，陶的，顶上一道缝。钱塞得进去，看不见里面。想知道攒了多少，只好拿起来摇一摇，要么就得砸了它。

写程序的人很羡慕这种罐子。他们的数字常常放在桌面上，谁走过都能改一下。

### 大括号是一堵墙

存成 `jar.mjs`，敲 `node jar.mjs`，后面每段各跑各的，只有一段要接着前面：

```js
const rate = 2;
if (rate > 1) {
  const coin = 5;
  console.log(coin * rate);
}
try {
  console.log(coin);
} catch (error) {
  console.log(error.message);
}
```

打印出来：

```text
10
coin is not defined
```

用 `const` 和 `let` 建的变量，只在它所在的那对大括号里，还有更里面的地方能用。这块地方叫作用域（scope）。

里面看得见外面，所以墙里能用 `rate`。外面看不见里面，所以出了大括号，`coin` 就像从来没有过。

找一个名字的时候，程序先看自己这一层，没有，再往外走一层，一直走到文件最外面。最近的那个先用上。于是有一种错特别安静：

```js
let total = 0;
for (const coin of [5, 2]) {
  let total = 0;
  total = total + coin;
}
console.log(total);
```

打印出来：

```text
0
```

循环里顺手多写了一个 `let`，每一轮都新建了一个 `total`，记完就扔。外面那个等了半天，一分钱也没等到。把里面那行 `let total = 0;` 删掉，就是 7。

### 只留一道缝

现在来做罐子。`makeJar` 里面有个数，它交出来的不是这个数，是一个往里塞钱的函数：

```js
function makeJar(owner) {
  let total = 0;
  return (coin) => {
    total = total + coin;
    return `${owner}：${total} 元`;
  };
}

const mine = makeJar('我');
mine(5);
console.log(mine(2));
console.log(mine.total);
```

打印出来：

```text
我：7 元
undefined
```

按说 `makeJar` 一跑完，墙里的 `total` 就没用了，该收走。可它交出来的那个函数还要用，那就一直留着。

函数带着它写下时身边的那些变量，走到哪儿都用得着，这叫闭包（closure）。你手里的 `mine` 是一个函数，它随身背着一个 `owner` 和一个 `total`。

外面想直接看 `mine.total`，没有。唯一的路就是那道缝：塞一枚进去，它告诉你现在有多少。没有人能把它悄悄改成一百万。

再做一只给阿禾，塞一块钱进去。接在刚才那段后面，先别运行，猜猜它报几块：

```js continues
const his = makeJar('阿禾');
console.log(his(1));
```

打印出来：

```text
阿禾：1 元
```

不是 8 元。`makeJar` 叫了两次，就烧了两只罐子。各有各的 `total`，谁也不碍谁。

### 它背的是罐子，不是照片

闭包记住的是变量本身，不是那一刻的值。后来值变了，它看到的也是新的：

```js
let price = 10;
const tag = () => `今天 ${price} 元`;
price = 12;
console.log(tag());
```

打印出来：

```text
今天 12 元
```

`tag` 是在十块钱的时候写的，可它没有把 10 抄下来，只记得去哪儿看 `price`。叫它的时候才去看，看到的就是 12。

想留住当时的数，就在当时另存一个不会再改的：`const then = price;`，让函数用 `then`。

循环里用 `const` 或 `let`，每一轮都是新的一个，所以不会串：

```js
const bells = [];
for (const day of ['周一', '周二']) {
  bells.push(() => `${day}到了`);
}
console.log(bells[0](), bells[1]());
```

打印出来：

```text
周一到了 周二到了
```

循环早就转完了，两个函数还各记着自己那一天。写好先放着、以后才叫的函数，都靠这个：过三秒再执行的，等数据回来再接着做的。

### 罐子不好使的时候

| 看到的 | 多半是 |
|---|---|
| `coin is not defined` | 在墙外面用墙里面的东西。把它建到外面一层去。 |
| 加来加去，总是头一次的数 | 每次都新做了一只罐子：写成了 `makeJar('我')(5)`。罐子做一次，存进变量，以后只往里塞。 |
| 两个本该分开的数，一起变 | 那个 `let` 写在了函数外面，大家共用一只。 |
| 打印出 `[Function (anonymous)]` | 忘了括号，把函数自己印出来了。 |
| `Cannot access 'total' before initialization` | 这一层的后面有一行 `let total`，在它之前就用了。它已经挡住了外面的同名变量，自己又还没准备好。 |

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
