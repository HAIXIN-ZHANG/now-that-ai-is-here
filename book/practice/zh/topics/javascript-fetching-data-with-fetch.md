---
name: 用 fetch 取数据
line: 服务器说“没有这一页”，程序却当成拿到了。
need: 会用 `await`，懂 JSON
time: 约 30 分钟
out: 一个取得到数据、也说得清失败的函数
checked: 2026-12-24
---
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
  res.end(JSON.stringify(found ? [{ name: '陶艺', left: 3 }] : { error: '没有这一页' }));
}).listen(4000, '127.0.0.1', () => console.log('http://127.0.0.1:4000'));
```

`get.mjs`：

```js
const response = await fetch('http://127.0.0.1:4000/courses');
console.log(response);
```

运行：`node server.mjs`

再开一个终端，运行：`node get.mjs`。`server.mjs` 是练习用的小服务器，先不用懂。做完按 Ctrl+C 关掉它。

### 跳过小题

1. （第 1 步）拿到 `response` 以后，怎么得到里面的数据？
2. （第 2 步）服务器回 404 时，`fetch` 会抛出错误吗？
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
| 1 | 打印状态码，再取出课程，打印第一门的名字 | 看到 200 和“陶艺” |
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
- 提示：① `response.ok` 在 200 到 299 之间是真。 ② 先判断，再读内容。 ③ `throw new Error(`服务器回了 ${response.status}`)`
- 过关前问：不判断就去取 `courses[0].name`，用户会看到什么？
- 参考答案：一句看不懂的 `TypeError`，跟真正的原因没关系。

**第 3 步**
- 先讲：这一步只说要求。
- 必讲：没连上时，`fetch` 自己会抛出错误，那时连 `response` 都没有。
- 提示：① 在服务器那个终端按 Ctrl+C。 ② 没开时，看看 `error.message` 是什么。 ③ `fetch` 那一行单独放进 `try`，接住了就说“连不上”。
- 过关前问：这两种失败，哪一种值得让用户再试一次？
- 参考答案：连不上可以再试；这里的 404 是地址不对，地址不改，再试也一样。

### 跳过小题的答案（只给 AI 看）

1. `await response.json()`，读内容也要等。
2. 不会，要自己看 `response.ok`。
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
