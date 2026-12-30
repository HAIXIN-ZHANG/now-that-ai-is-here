---
name: 请求和响应长什么样
line: 浏览器和服务器说的话，你也能读出来。
need: 会用 `node` 运行一个文件，会写函数
time: 约 25 分钟
out: 一来一回，每一行都看得懂
checked: 2026-12-25
---
## 讲解

公交车上有人打电话。

“对。”“不是那个。”“三个。”“明天？行吧。”

你坐在他后面，听了四站路，也不知道他究竟要买什么。

网页不听话的时候，我们听到的也只有半边：页面上冷冰冰一句“出错了”。另外半边，浏览器说了什么，服务器怎么答的，其实都是明明白白的字，只是没有放给你听。

### 亲手打一通

不用浏览器，也不用 `fetch`，就把字一行一行写过去，看那边回什么。存成 `call.mjs`，运行 `node call.mjs`：

```js
import http from 'node:http';
import net from 'node:net';

const server = http.createServer((req, res) => {
  res.sendDate = false;
  res.setHeader('Content-Type', 'text/plain');
  res.end('3 lemons left');
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});

const { port } = server.address();
const line = net.connect(port, '127.0.0.1');
line.setEncoding('utf8');
line.write('GET /lemons HTTP/1.1\r\n');
line.write('Host: localhost\r\n');
line.write('Connection: close\r\n');
line.write('\r\n');

let heard = '';
for await (const part of line) heard += part;
console.log(heard.replaceAll('\r', ''));
server.close();
```

打印出来：

```text
HTTP/1.1 200 OK
Content-Type: text/plain
Connection: close
Content-Length: 13

3 lemons left
```

上半段开了一家只会报柠檬数的店。下半段的四个 `write`，就是打过去的全部内容。`\r\n` 是换行，HTTP 规定行尾要这么写；打印的时候去掉 `\r`，免得终端里乱跳。

没有什么暗号。一头写了几行字，另一头也写了几行字，HTTP 就是说好了这几行怎么写。

### 问的那半边

- **第一行**：`GET /lemons HTTP/1.1`。想做什么，要哪一份，说的是哪一版的话。前两样叫方法和路径，几乎所有问题都先看它俩。
- **下面几行是请求头**：一行一个，冒号前面是名字，后面是值。`Host` 说找的是哪一家，因为一台机器上可能住着好几家网站。`Connection: close` 是说，答完就挂。
- **空一行**。
- **有时还有内容**。交表单、发数据的时候才有，像这样：

```text
POST /orders HTTP/1.1
Host: localhost
Content-Type: application/json
Content-Length: 12

{"lemons":3}
```

### 答的那半边

也是这个架子，只有第一行换了说法：`HTTP/1.1 200 OK`。`200` 是状态码，成没成，看这三个数字。`OK` 是给人看的，程序不理它。

下面是响应头。回头看代码，自己写的只有 `Content-Type` 一行，内容有多长，是 Node.js 替你数好填上的。它平时还会写上几点几分，上面那句 `sendDate = false` 把它省了，不然你每次跑出来都和这里不一样。

然后空一行，再是内容。

### 那个空行，是“我说完了”

头有几行，事先谁也不知道。空一行，就是告诉对方：头说完了，后面是正事。

把代码里单独的那句 `line.write('\r\n')` 删掉再跑，程序就停在那儿，什么也不打印。没有坏。店里的人还举着听筒，等你往下说呢。真陪它等下去，大约过一分半钟，那边会回一句 `408 Request Timeout`，挂了。不想等就按 Ctrl + C，把那一行补回去。

`Content-Length` 也是干这个的。内容有多长先讲好，收够了十三个字节，就知道没有了。英文正好一个字母一个字节，空格也算；汉字用 UTF-8 写，通常一个占三个。

### 新一点的版本，换了件衣服

现在的网站大多走 HTTP/2 或 HTTP/3。路上传的已经不是这样一行行的字，压得很紧，拿眼睛读不了。里面装的还是这几样：方法，路径，状态码，头，内容。浏览器的 Network 面板和 `curl -v` 会替你摊开成看得懂的样子，所以照着这个架子去读就好。

### 只听到一半的时候

把两边都放出来听，最省事的是 `curl -v 网址`。大于号开头的是你说的，小于号开头的是对面答的。要是连小于号都没等到，看它最后那句：

| `curl` 说 | 是哪一边的事 |
|---|---|
| `Could not resolve host` | 还没打出去，名字就没查到。 |
| `Failed to connect` | 打过去了，那个端口上没有人。看看服务器开了没有。 |
| `Empty reply from server` | 接了，一个字没说就挂了。多半是服务器那边半路出错，去看它的终端。 |
| 一直不动 | 接了，也听见了，就是没回话。代码里可能有一条路忘了写 `end`。 |

这四种都没有状态码。状态码写在回答的第一行里，没有回答，自然也就没有它。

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

server.listen(3000, '127.0.0.1', () => console.log('开了：http://localhost:3000'));
```

运行：`node server.mjs`。它会一直开着，停下来按 Ctrl + C。改了代码，要停掉再运行一次。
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
- 提示：① 函数第一行写 `console.log(request.method, request.url);`，停掉再运行。 ② 用 `if (request.url === '/courses')`，里面 `response.end('英语、数学、编程\n');`，再写 `return;`。 ③ 用浏览器打开一次，看服务器那边打印了几行。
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
