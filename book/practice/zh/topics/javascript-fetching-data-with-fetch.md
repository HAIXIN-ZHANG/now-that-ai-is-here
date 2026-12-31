---
name: 用 fetch 取数据
line: 服务器说“没有这一页”，程序却当成拿到了。
need: 会用 `await`，懂 JSON
time: 约 30 分钟
out: 一个取得到数据、也说得清失败的函数
checked: 2026-12-24
---
## 讲解

快递到了，盒子挺沉，封得也严实。你等这套茶杯等了一个礼拜。

拆开，里面是一张卡片，压在一块镇纸底下：很抱歉，您订的茶杯碎了，先送上小礼物一份。

快递公司那边，这一单写的是“已送达”。它也没说错。

### 先到的是盒子，不是茶杯

`fetch` 去跟一个网址要东西。下面自己开一家小店来要，前面几行是店，后面才是买东西的。存成 `cup.mjs`，敲 `node cup.mjs`：

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const found = req.url === '/cup';
  res.statusCode = found ? 200 : 404;
  const cup = { item: '茶杯', left: 4 };
  const card = { sorry: '碎了' };
  res.end(JSON.stringify(found ? cup : card));
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
server.unref();
const shop = `http://127.0.0.1:${server.address().port}`;

const box = await fetch(shop + '/cup');
console.log(box.status, box.ok);
const cup = await box.json();
console.log(cup.item, cup.left);
```

打印出来：

```text
200 true
茶杯 4
```

要等两次。头一次 `await`，等的是盒子（response）：送到了没有，外面贴着什么标签，状态码是几。这时候里面的东西可能还在路上。

第二次 `await`，等的是拆盒子。`box.json()` 把内容收完，再从 JSON 变成对象。内容不是 JSON，就用 `box.text()`，拿回原样的字。

盒子只能拆一次。拆完又想看一眼，会说 `Body has already been read`，所以拆出来的东西存进变量，别回头再去拆。

### 碎了，也算送到

接着上面，去要一样没有的：

```js continues
const second = await fetch(shop + '/pot');
const pot = await second.json();
console.log(pot.item);
```

打印出来：

```text
undefined
```

没有报错。服务器清清楚楚地说了 404，也附了一张道歉的卡片，`fetch` 照样当作一次成功的收货：我去了，那边答了，东西带回来了。至于带回来的是茶杯还是卡片，它不管。

于是程序拿着卡片找 `item`，找不到，接着往下走。页面上出现一行“undefined 还剩 undefined 件”。

所以拆之前，先看一眼 `ok`：

```js continues
const third = await fetch(shop + '/pot');
if (!third.ok) {
  console.log('没买到，店里说', third.status);
}
```

打印出来：

```text
没买到，店里说 404
```

状态码在 200 到 299 之间，`ok` 才是 `true`。在自己的函数里，这儿通常不打印，而是抛出一个错误，让叫它的人知道。

### 路断了，连盒子都没有

还有一种失败，快递员压根没到店门口：断网，网址写错，服务器没开。这时候 `fetch` 才会抛出错误：

```js
try {
  await fetch('http://127.0.0.1:59998');
  console.log('有回音');
} catch (error) {
  console.log(error.message);
  console.log(error.cause.code);
}
```

打印出来：

```text
fetch failed
ECONNREFUSED
```

59998 这个端口平常没人用。要是你那边打印出“有回音”，就是正好有程序占着它，换一个数再试，不用去关它。

`fetch failed` 等于什么也没说，真正的原因在 `cause` 里，`ECONNREFUSED` 是敲了门，没人开。浏览器更惜字如金，Chrome 只给一句 `Failed to fetch`，得去 Network 面板里看。

被 CORS 拦下来的，也走这条路，也是这一句。

### 三种结局，三句不同的话

| 出了什么事 | 代码里是什么样 | 该跟用户说 |
|---|---|---|
| 没连上 | `fetch` 抛出错误，没有 `response` | 连不上，看看网络，过会儿再试 |
| 连上了，对方说不行 | `ok` 是 `false`，`status` 说是哪一种 | 看状态码：没有这样东西，还是要先登录 |
| 对方说行，内容却读不了 | `json()` 抛出错误 | 是网站自己的问题，换个时间再来 |

三种混成一句“出错了”，用户只会一遍一遍地点。其实只有头一种，多点几下可能真的有用。

### 取回来的样子不对

| 看到的 | 多半是 |
|---|---|
| `Promise { <pending> }` | `json()` 前面少了 `await`。拆盒子也要等。 |
| `Unexpected token '<'` | 来的是一张网页，不是 JSON。先看状态码，再用 `text()` 看看写了什么。 |
| `Failed to parse URL from /cup` | 在 Node.js 里写了半截地址。浏览器会用当前网站补全，Node.js 没有“当前网站”，要写完整。 |
| 一直转，既不成也不败 | 那边不回话，你也没说等多久。写上 `fetch(url, { signal: AbortSignal.timeout(5000) })`，五秒没完就算失败。 |

## 主题 · 用 fetch 取数据

### 开始前问

1. 打开一个网页时，见过 404 吗？那是谁说的？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  const found = req.url === '/courses';
  res.writeHead(found ? 200 : 404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(found ? [{ name: '英语', left: 3 }] : { error: '没有这一页' }));
}).listen(4000, '127.0.0.1', () => console.log('http://127.0.0.1:4000'));
```

`get.mjs`：

```js
const response = await fetch('http://127.0.0.1:4000/courses');
console.log(response);
```

运行：`node server.mjs`

再开一个终端，运行：`node get.mjs`。`server.mjs` 是练习用的小服务器，先不用懂。做完按 Ctrl + C 关掉它。

### 跳过小题

1. （第 1 步）拿到 `response` 以后，怎么得到里面的数据？
2. （第 2 步）登录过期了，服务器回 401，外面的 `try…catch` 接得住吗？
3. （第 3 步）什么时候 `fetch` 会抛出错误？

### 学完能做到

- 取回数据，变成对象来用。
- 分得清“没连上”和“连上了，但对方说不行”。

### 不讲

发送数据、登录、跨域、取消请求。

### 依据

[MDN：使用 Fetch](https://developer.mozilla.org/zh-CN/docs/Web/API/Fetch_API/Using_Fetch)、[MDN：Response.ok](https://developer.mozilla.org/zh-CN/docs/Web/API/Response/ok)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打印状态码，再取出课程，打印第一门的名字 | 看到 200 和“英语” |
| 2 | 把地址改成 `/nothing`，先看会不会报错；再加上判断，不行就抛出错误 | 看到 404 时，抛出的说明里写着 404 |
| 3 | 写成函数 `loadCourses()`，再把服务器关掉运行一次，两种失败都说人话 | 三种都试过：取到了、404、服务器没开，每次的话都不一样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`fetch` 先拿到的是一个信封（response），里面的内容要另外打开。
- 必讲：信封要等，读内容也要等，所以有两个 `await`。
- 提示：① 状态码是 `response.status`。 ② `const courses = await response.json();` ③ 它是数组，取第一项。
- 过关前问：少写了第二个 `await`，会拿到什么？
- 参考答案：一个 Promise，还不是课程。

**第 2 步**
- 先讲：先猜：服务器说没有，`fetch` 会不会抛出错误？
- 必讲：404 和 500 都不会让 `fetch` 抛出错误，要自己看 `response.ok`。
- 提示：① `response.ok` 在 200 到 299 之间是真。 ② 先判断，再读内容。 ③ ``throw new Error(`服务器回了 ${response.status}`)``
- 过关前问：不判断就去取 `courses[0].name`，用户会看到什么？
- 参考答案：一句看不懂的 `TypeError`，跟真正的原因没关系。

**第 3 步**
- 先讲：这一步只说要求。
- 必讲：没连上时，`fetch` 自己会抛出错误，那时连 `response` 都没有。
- 提示：① 在服务器那个终端按 Ctrl + C。 ② 没开时，看看 `error.message` 是什么。 ③ `fetch` 那一行单独放进 `try`，接住了就说“连不上”。
- 过关前问：这两种失败，哪一种值得让用户再试一次？
- 参考答案：连不上可以再试；这里的 404 是地址不对，地址不改，再试也一样。

### 跳过小题的答案（只给 AI 看）

1. `await response.json()`，读内容也要等。
2. 接不住，`fetch` 没有抛出错误，要自己看 `response.ok`。
3. 根本没连上，例如断网，或服务器没开。

### 常见错误（只给 AI 看）

- 两个命令写在同一个终端里。服务器要一直开着，所以要再开一个。
- 端口被占了，会看到 `EADDRINUSE`。多半是上次的服务器没关。
- 同一个 `response` 读两次 `json()`，第二次会报错。

### 讲清楚

1. 服务器回了 404，算 `fetch` 成功还是失败？
2. 英文试一句：Does fetch throw an error on a 404?

答案要点（只给 AI 看）：

1. 连接成功了，但要的东西没有。`fetch` 不当它是错误，所以要自己判断。
2. No. It only rejects when the request fails, so I check response.ok myself.
