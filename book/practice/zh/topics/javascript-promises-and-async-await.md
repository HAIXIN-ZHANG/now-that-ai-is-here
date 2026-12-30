---
name: Promise 和 async/await
line: 问服务器要名单，它还没回来，你就开始数了。
need: 会写函数，会接住错误
time: 约 30 分钟
out: 一段等得到结果、也接得住失败的程序
checked: 2026-12-24
---
## 讲解

在美食广场点了一份排骨饭。收银员递过来一个圆盘，说，好了它会震。

你端着圆盘找了个座位。没有人会拿起筷子去夹它。

程序会。

### 端回来的是圆盘，不是饭

下面的 `order` 假装是后厨，过 0.3 秒才出菜。存成 `lunch.mjs`，敲 `node lunch.mjs`：

```js
function order(dish) {
  return new Promise((done) => {
    setTimeout(() => done(dish), 300);
  });
}

const lunch = order('排骨饭');
console.log(lunch);
console.log('今天吃' + lunch);
```

打印出来：

```text
Promise { <pending> }
今天吃[object Promise]
```

问服务器、读文件、查数据库，都得等。JavaScript 不肯站在那儿干等，于是这类函数会马上交给你一样东西，叫 Promise，意思是“以后给你个准信”。

它有三种样子：还没好（pending），好了（fulfilled），做不了（rejected）。打印出来的 `<pending>`，说的就是还没震。`new Promise` 那几行是后厨自己的事，平时多半是别人写好的，你只管端圆盘。

### await，等它震了再动筷子

接着上一段，在最后添两行：

```js continues
const dinner = await order('牛肉面');
console.log('晚上吃' + dinner);
```

打印出来：

```text
晚上吃牛肉面
```

`await` 后面跟一个 Promise，它等到有了准信，把里面的东西拿出来给你。`dinner` 里是一段实实在在的文字，能拼，能数，能存。

少写一个 `await`，程序多半不会当场报错，它拿着圆盘接着往下走，走到很后面才露馅。所以看见 `Promise { <pending> }` 或者 `[object Promise]`，就往回找：是哪一步没等。

### 你在等，广场没有停

一个人等饭，别的人照样点单。`await` 停住的，只是它所在的那个函数：

```js
const cook = (ms) => new Promise((done) => {
  setTimeout(done, ms);
});

async function eat(who, ms) {
  console.log(who, '拿到圆盘');
  await cook(ms);
  console.log(who, '吃上了');
}

eat('小满', 200);
eat('阿禾', 100);
console.log('收银员：下一位');
```

打印出来：

```text
小满 拿到圆盘
阿禾 拿到圆盘
收银员：下一位
阿禾 吃上了
小满 吃上了
```

跟着走一遍。叫 `eat('小满', 200)`，函数当场就跑起来，印出第一行，碰到 `await`，停在这儿，把路让出来。外面接着叫阿禾，也停住。于是收银员说了话。过了 0.1 秒，阿禾的好了，从他停下的地方接着跑；又过了 0.1 秒，轮到小满。

函数里要用 `await`，前面就得写上 `async`。写了 `async` 的函数，不管里面 `return` 什么，外面拿到的都是一个圆盘。

网页上等数据的时候，按钮还能按，页面还能滚，靠的就是这个。

### 后厨说，排骨卖完了

圆盘震了，走过去，拿到的也可能是一句抱歉。这时候 `await` 会当场抛出一个错误，和别的错误一样，用 `try…catch` 接：

```js
async function order(dish) {
  if (dish === '排骨饭') {
    throw new Error('排骨卖完了');
  }
  return dish;
}

async function lunch(dish) {
  try {
    const meal = await order(dish);
    return meal;
  } catch (error) {
    return '白粥，因为' + error.message;
  }
}

console.log(await lunch('排骨饭'));
console.log(await lunch('牛肉面'));
```

打印出来：

```text
白粥，因为排骨卖完了
牛肉面
```

在 `async` 函数里 `throw`，外面拿到的就是一个“做不了”的 Promise。`await` 它，错误就冒出来。`try` 里那个 `await` 别省，省了会怎样，练习里试一次就忘不掉。

一直没有人接，Node.js 会把错误印出来，然后整个程序停下。浏览器里页面还在，Console 多一行 `Uncaught (in promise)`；页面上要是写着“加载中”，就一直加载下去，没有人去改那三个字。

### 没等到的几种样子

| 你看到的 | 多半是 |
|---|---|
| `Promise { <pending> }` | 少了 `await`，手里还是圆盘。 |
| `if (isFull())` 每次都成立 | `isFull` 是 `async` 的，没等。Promise 是个对象，对象在 `if` 里都算真，哪怕里面装的是 `false`。 |
| `SyntaxError: Unexpected reserved word` | 在普通函数里写了 `await`，前面补上 `async`。 |
| `forEach` 里明明写了 `await`，后面那行还是先跑了 | `forEach` 不等人。换成 `for…of`。 |
| `Cannot read properties of undefined`，偶尔才有 | 有一处没等，有时数据恰好先到，有时没有。 |

翻旧一点的代码，会看到 `.then(…)`、`.catch(…)` 一节一节挂在后面。那是同一个圆盘，另一种等法。新写的，用 `await` 就好。

## 主题 · Promise 和 async/await

### 开始前问

1. 点了按钮以后等一秒才出结果，这一秒里程序在做什么？先猜。

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`wait.mjs`：

```js
function loadCourses() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(['英语', '数学']), 1000);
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
| 1 | 先运行，看打印了什么；再加上 `await` | 见过 `Promise { <pending> }`，也见过 `[ '英语', '数学' ]` |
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
