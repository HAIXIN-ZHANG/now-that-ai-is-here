---
name: 请求和响应长什么样
line: 浏览器和服务器说的话，你也能读出来。
need: 会用 `node` 运行一个文件，会写函数
time: 约 25 分钟
out: 一来一回，每一行都看得懂
checked: 2026-12-25
---
## 主题 · 请求和响应长什么样

### 开始前问

1. 听过“请求”和“响应”吗？你觉得里面会写些什么？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end('还剩 3 个位子\n');
});

server.listen(3000, () => console.log('开了：http://localhost:3000'));
```

运行：`node server.mjs`。它会一直开着，停下来按 Ctrl 加 C。改了代码，要停掉再运行一次。
再开一个终端，敲命令用。

### 跳过小题

1. （第 1 步）请求的第一行写了哪两样要紧的？
2. （第 2 步）响应的第一行说的是什么？
3. （第 3 步）服务器怎么知道对方要的是哪一页？

### 学完能做到

- 在一次来回里，分清哪些是请求，哪些是响应。
- 指出方法、路径、状态码、头和内容。

### 不讲

每种方法和状态码的意思（下两个主题）、HTTP/2 和 HTTP/3 的格式。

### 依据

[MDN：HTTP 概述](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Overview)、[MDN：HTTP 消息](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Messages)、[curl 手册](https://curl.se/docs/manpage.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `curl -v` 问一次自己的服务器，圈出请求 | 指得出方法、路径和一个请求头 |
| 2 | 在同一段输出里圈出响应 | 指得出状态码、内容类型和内容，说得出头和内容之间隔着什么 |
| 3 | 让服务器把收到的方法和路径打印出来；`/courses` 回课程名，别的照旧 | 两个路径得到不同的内容；用浏览器打开时，看得出它多要了一样东西 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`curl` 是在终端里发请求的工具。`-v` 是把来往的话都打出来。大于号 `>` 开头的是发出去的，小于号 `<` 开头的是收到的，星号是它自己的旁白。
- 必讲：请求的第一行是“想做什么，要哪一份”，下面一行行是请求头，补充说明自己是谁、想要什么格式。
- 提示：① 服务器先开着，在另一个终端敲 `curl -v http://localhost:3000/courses`。 ② 只看 `>` 开头的几行。 ③ 第一行里 `GET` 是方法，后面是路径。
- 过关前问：`Host` 这一行，写的是什么？
- 参考答案：要找的那个网站。同一台机器上可能放着好几个网站，靠它分清。

**第 2 步**
- 先讲：响应也是三块：第一行说结果，下面是响应头，空一行，再是内容。
- 必讲：`200` 是状态码，意思是成了。`Content-Type` 告诉对方里面是什么。
- 提示：① 只看 `<` 开头的几行。 ② 单独一个 `<` 的那行，就是那个空行。 ③ 空行下面的，就是内容。
- 过关前问：哪些行是你在代码里写的，哪些是 Node.js 自己加的？
- 参考答案：自己写了内容类型和内容。状态码、日期、长度这些，是 Node.js 补上的。

**第 3 步**
- 先讲：函数里的 `request` 就是刚才读的那份请求，`response` 是你要写回去的。
- 必讲：方法在 `request.method`，路径在 `request.url`。每来一次请求，这个函数就跑一遍。
- 提示：① 函数第一行写 `console.log(request.method, request.url);`，停掉再运行。 ② 用 `if (request.url === '/courses')`，里面 `response.end('陶艺、水彩、木工\n');`，再写 `return;`。 ③ 用浏览器打开一次，看服务器那边打印了几行。
- 过关前问：浏览器只打开了一个网址，为什么可能多出一行 `/favicon.ico`？
- 参考答案：浏览器自己去要网站的小图标。没有人点它，也是一次请求。有的浏览器会先记着，不一定每次都要。

### 跳过小题的答案（只给 AI 看）

1. 方法和路径。
2. 状态码，说结果怎样。
3. 看请求里的路径。

### 常见错误（只给 AI 看）

- `Failed to connect`：服务器没开，或者敲命令的窗口就是开着服务器的那个。
- `EADDRINUSE`：3000 已经有人用了，多半是上一次没停掉。
- 改了代码没变化：没有停掉再运行。
- `if` 里忘了 `return`，后面又写了一次头，报 `Cannot set headers after they are sent`，服务器停了。

### 讲清楚

1. 把刚才那一来一回，用自己的话念一遍。
2. 英文试一句：What is in an HTTP request and an HTTP response?

答案要点（只给 AI 看）：

1. 请求说了方法、路径和头；响应说了状态码、头和内容。
2. A request has a method, a path, headers and sometimes a body. A response has a status code, headers and usually a body.

### 下一个主题

GET、POST、PUT、PATCH、DELETE。
