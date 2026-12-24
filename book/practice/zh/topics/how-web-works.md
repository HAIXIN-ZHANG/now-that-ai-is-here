---
name: 一个网页是怎么来的
line: 敲下回车，到页面出现，中间谁跟谁说了话？
need: 会写函数，会运行 Node.js
time: 约 3–4 小时
out: 一个自己写的小服务器，和一张请求过程图
checked: 2026-12-23
---
## 主题 · 一个网页是怎么来的

对方用 Node.js 自带的功能写一个几十行的小服务器，再用浏览器看清每一次请求。

### 开始前问

1. 会用 Node.js 运行文件、会写函数吗？
2. 你觉得敲下网址后会发生什么？先随便说，错了没关系。

### 跳过小题

1. 打开一个网页，为什么会有很多次请求？
2. 200、404、500 分别说明什么？
3. 浏览器里的代码和服务器上的代码，各能看到什么？

### 学完能做到

- 讲清从敲网址到看见页面的过程。
- 写一个小服务器，一个地址给网页，一个地址给 JSON 数据。
- 在浏览器的 Network 面板里找到一次请求，看它的方法、状态码和内容。

### 必讲

- （第 1 步）浏览器发请求（request），服务器给响应（response）。DNS 负责把域名换成地址。
- （第 1 步）一次请求有方法、地址、请求头；一次响应有状态码、响应头、内容。
- （第 6 步）4 开头多半是请求有问题，5 开头是服务器出了问题。
- （第 5 步）每次请求互相不认识，网站靠 cookie 之类的办法记住你。
- （第 7 步）发到浏览器的代码谁都看得见，所以密钥只能放在服务器上。
- （第 2 步）`localhost` 是自己这台电脑，朋友打不开你的 `localhost`。

### 不讲

React、Express、数据库、HTTPS 证书细节、部署。

### 依据

- MDN：[万维网是如何工作的](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)、[HTTP 概述](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Overview)
- Node.js：[HTTP](https://nodejs.org/api/http.html)
- Chrome：[Network 面板](https://developer.chrome.com/docs/devtools/network?hl=zh-cn)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开任意一个网站，在 Network 面板里刷新，点开第一条请求 | 说得出它的方法、状态码和内容类型 |
| 2 | 新建 `server.mjs`，用 `node:http` 的 `createServer` 在 3000 端口回一句话 | 浏览器打开 `http://localhost:3000` 看到这句话 |
| 3 | 首页改成一小段 HTML，写对 `Content-Type` | 标题显示成标题，中文不乱码 |
| 4 | 加 `/api/courses`，返回三门课的 JSON | 直接打开这个地址能看到数据 |
| 5 | 首页加一段脚本，用 `fetch` 取课程，显示成列表 | Network 里看到两次请求，说得出各是谁发的 |
| 6 | 其他地址都回 404。再停掉服务器刷新一次 | 说得出“404”和“连不上”有什么不同 |
| 7 | 画一张图：从敲网址到看见课程列表 | 图里有浏览器、服务器、两次请求和各自返回的东西 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：右键页面选“检查”，打开开发者工具，再选 Network。它记下浏览器发出的每次请求。
- 提示：① 先打开面板，再刷新，否则是空的。② 第一条通常就是网页本身。③ 点开后看 Headers 和 Response。
- 过关前问：一共有多少条请求？除了网页，还取了哪些东西？

**第 2 步**
- 先讲：服务器就是一个一直开着、等人来问的程序。`3000` 是端口，像一栋楼里的房间号。
- 提示：① `createServer((req, res) => { … })`，有人来问，就会运行一次里面的代码。② `res.end('你好')` 才算答完。③ 最后要 `.listen(3000)`。
- 过关前问：终端为什么没有回到可以敲命令的状态？怎么停掉它？（它还在等请求；按 Ctrl+C。）

**第 3 步**
- 先讲：`Content-Type` 告诉浏览器，这段内容该当网页看，还是当文字看。
- 提示：① `res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })`。② 改完要重启服务器。③ 中文乱码，就看有没有 `charset=utf-8`。
- 过关前问：把 `text/html` 换成 `text/plain`，会看到什么？先猜再试。

**第 4 步**
- 先讲：同一个服务器，看 `req.url` 决定回什么。给程序用的数据，常用 JSON。
- 提示：① 用 `if` 分开 `/` 和 `/api/courses`。② 数组要先用 `JSON.stringify` 变成文字。③ 类型写 `application/json; charset=utf-8`。
- 过关前问：这个地址是给人看的，还是给程序看的？

**第 5 步**
- 先讲：网页先到，里面的脚本再去取数据。所以会看到两次请求。
- 提示：① `const res = await fetch('/api/courses')`，再 `await res.json()`。脚本标签写成 `<script type="module">`，才能直接用 `await`。② 用 `document.createElement('li')` 建一行。③ 用 `textContent` 放课程名，再加到列表里。
- 过关前问：把接口地址写错一个字母，页面上看到什么？Network 里看到什么？用户该看到什么？

**第 6 步**
- 先讲：404 也是一次正常的回答，意思是“我在，但没有这个”。
- 提示：① 放在最后的 `else` 里。② 状态码写在 `writeHead` 的第一个位置。③ 先看 404，再按 Ctrl+C，刷新比较。
- 过关前问：两种情况里，服务器的终端各打印了什么？（可以在处理函数第一行加 `console.log(req.method, req.url)` 看。）

**第 7 步**
- 先讲：画得丑没关系，箭头要对。手画、打字都行。
- 对照：敲网址 → 找到服务器（练习里是自己的电脑，不用查外面的 DNS）→ 要首页 → 返回 HTML → 浏览器读到脚本 → 要 `/api/courses` → 返回 JSON → 脚本把列表放进页面。
- 过关前问：密钥应该放在图里的哪一边？

### 常见错误（只给 AI 看）

- 改了代码没重启服务器。
- `EADDRINUSE`：3000 端口已经有程序在用，多半是上一个没停。
- 忘了 `res.end()`，页面一直转圈。
- 直接双击打开 HTML 文件，地址是 `file://`，里面的 `fetch` 取不到数据。
- 浏览器可能自己多要一次 `/favicon.ico`，这是正常的。
- 把课程名直接拼进 `innerHTML`。请对方用 `textContent`，以后讲安全时再说原因。

### 讲清楚

1. 页面打开了，课程列表却是空的，你先看哪里？
2. 404 和连不上服务器，有什么不同？
3. 为什么不能把密钥写在网页的脚本里？
4. 英文试一句：What happens when you type a URL into the browser?

答案要点（只给 AI 看）：1. Network 里那次 `/api/courses`：发了没有、状态码、返回内容，再看 Console。2. 404 是服务器答了“没有”，连不上是没人答。3. 脚本会发到每个人的浏览器里，谁都能打开看。4. 说到 DNS、连接、请求、响应、浏览器再去取脚本和数据、画出页面。
