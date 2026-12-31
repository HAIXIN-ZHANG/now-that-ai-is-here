---
name: 请求头和 Content-Type
line: 同样一段字，有时是网页，有时是一堆尖括号。
need: 看得懂一次请求和响应
time: 约 25 分钟
out: 一个每种内容都说得清是什么的小服务器
checked: 2026-12-25
---
## 讲解

早上没睡醒，往咖啡里放了两勺盐。

灶台边并排两只玻璃罐，一样高，一样圆，里面都是白的。买回来那天，你觉得没必要贴字，自己家的东西，还能认错？

### 两只罐子，装着一样的东西

服务器回话的时候，也有这个问题。不管是网页、数据还是照片，走在路上都是一串数字，外表看不出来。所以得在外面贴一张标签，写明里面是什么。标签叫响应头（header），写内容种类的这一张，叫 `Content-Type`。

把这段存成 `salt.mjs`，运行 `node salt.mjs`：

```js not-run
import http from 'node:http';

http.createServer((req, res) => {
  const type = req.url === '/a'
    ? 'text/plain'
    : 'text/html';
  res.setHeader('Content-Type', type);
  res.end('<b>two spoons</b>');
}).listen(3000, '127.0.0.1');
```

报 `EADDRINUSE` 的话，是别的程序正用着 3000。别去关不认识的，自己换成 3001，下面的网址也跟着换。

用浏览器打开 `http://127.0.0.1:3000/a`，看到的是：

```text
<b>two spoons</b>
```

再打开 `http://127.0.0.1:3000/b`，尖括号没了，剩下加粗的 two spoons。

服务器送出来的字，两次一个也不差。`/a` 贴着“纯文字”，浏览器就照原样摆出来；`/b` 贴着“网页”，它才去认里面的标签。看完按 Ctrl + C 停掉。

### 标签怎么写

斜杠前面是大类，后面是哪一种。常碰到的就这几个：

- **`text/html`**：网页。
- **`text/plain`**：纯文字，原样显示。
- **`application/json`**：JSON，给程序读的。
- **`image/png`、`image/jpeg`**：图片，各写各的格式。
- **`multipart/form-data`**：表单里带了文件，一格一格分开装。

要是罐子上什么也没贴呢？浏览器会凑近闻一闻，看看开头几个字，猜一个。这件事的正式名字就叫嗅探（sniffing）。它常常猜得对，麻烦也在这儿：在你的电脑上好好的，换个浏览器就不一定了。

### 字没有坏，是字典拿错了

文字类的标签后面，还可以多写半句：`text/html; charset=utf-8`。它说的是，这串数字该用哪本字典翻回成字。

拿一个“糖”字试试，先变成数字，再用两本字典各翻一次。这一段和后面那段，都存成 `.mjs` 用 `node` 跑，跑完自己会停：

```js
const bytes = new TextEncoder().encode('糖');
console.log(bytes);

const right = new TextDecoder('utf-8');
const wrong = new TextDecoder('windows-1252');
console.log(right.decode(bytes));
console.log(wrong.decode(bytes));
```

打印出来：

```text
Uint8Array(3) [ 231, 179, 150 ]
糖
ç³–
```

三个数字没变过。用 UTF-8 那本翻，三个数合起来是一个字；用旧时候西欧常用的那本翻，一个数翻一个，成了三个怪符号。

所以网页上冒出一串 `ç³–`，先别急着改文章，原文多半好好的。去看标签上有没有写 `charset=utf-8`。这一点 JSON 省事，它说好了就用 UTF-8，不用另外写。

### 你寄出去的，也得贴

请求也能带内容，也有自己的头。下面开一个小服务器，谁来都把对方贴的标签念一遍，然后用两种写法各寄一次：

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.end(req.headers['content-type']);
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
const { port } = server.address();
const url = `http://127.0.0.1:${port}`;

const body = JSON.stringify({ spoons: 2 });
const plain = await fetch(url, {
  method: 'POST',
  body,
});
console.log(await plain.text());

const json = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body,
});
console.log(await json.text());
server.close();
```

打印出来：

```text
text/plain;charset=UTF-8
application/json
```

两次寄的都是 `{"spoons":2}`。第一次没写标签，`fetch` 看它是一段字，就替你贴了“纯文字”。很多后端框架只拆贴着 JSON 的，别的放在一边，于是你明明寄了，那边却说什么也没收到。

代码里读的是 `content-type`，全是小写。头的名字不分大小写，Node.js 一律改成小写再给你。

### 别的标签

一次请求往往带着十来个头，大部分是浏览器自己加的，不用你管。认得几个，读起来就不慌：

| 头 | 在说什么 |
|---|---|
| `Host` | 我找的是哪个网站。 |
| `Accept` | 我想收哪几种内容。 |
| `User-Agent` | 我是什么浏览器，或者什么程序。 |
| `Authorization` | 这是我的凭证。截图之前记得遮住。 |
| `Content-Length` | 里面一共多长。 |

### 照着毛病找标签

| 看到的 | 先去看 |
|---|---|
| 整页都是尖括号 | 网页贴成了 `text/plain`。 |
| 中文变成 `ç³–` 这种样子 | 少了 `charset=utf-8`，或者文件本身存成了别的编码。 |
| 点开链接，没显示，直接下载了 | 贴的是浏览器不会显示的种类，例如 `application/octet-stream`。 |
| `Unexpected token '<', "<!doctype "... is not valid JSON` | 说好回 JSON，来的却是一张网页，多半是报错页或登录页。 |
| `Cannot set headers after they are sent to the client` | 内容已经寄走了，才想起来贴标签。`setHeader` 要写在 `end` 前面。 |

## 主题 · 请求头和 Content-Type

### 开始前问

1. 打开网页，见过中文变成一串怪字吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

const page = '<h1>课程报名</h1><p>还剩 3 个位子</p>';
const courses = [{ id: 1, name: '英语', seats: 3 }];

const server = createServer((request, response) => {
  if (request.url === '/courses') {
    response.end(JSON.stringify(courses));
    return;
  }
  response.setHeader('Content-Type', 'text/plain');
  response.end(page);
});

server.listen(3000, '127.0.0.1', () => console.log('开了：http://localhost:3000'));
```

运行：`node server.mjs`，让它开着。改了代码要停掉再运行。

### 跳过小题

1. （第 1 步）浏览器靠什么知道收到的是网页，不是纯文字？
2. （第 2 步）`charset=utf-8` 说的是什么？
3. （第 3 步）发 JSON 给服务器时，为什么也要写 `Content-Type`？

### 学完能做到

- 给网页和 JSON 写对 `Content-Type`。
- 看到乱码或者没排版的页面，知道先看哪一行。

### 不讲

缓存相关的头、压缩、上传文件的格式、安全相关的头。

### 依据

[MDN：Content-Type](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Headers/Content-Type)、[MDN：MIME 类型](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/MIME_types)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开首页，看它为什么没排版，改好 | “课程报名”是一行大标题，看不到尖括号 |
| 2 | 去掉、再加上文字编码的说明，看中文怎么变；给 `/courses` 也写对类型 | 首页中文不乱码；`/courses` 的响应头里看得到 `application/json` |
| 3 | 写一个收 JSON 的地址：类型不对就拒绝 | 带对类型的发过去，回“收到：小林”；不带的，回 415 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：头是贴在包裹外面的标签。`Content-Type` 写的是里面装着什么。浏览器照标签拆，不自己猜。
- 必讲：网页是 `text/html`，纯文字是 `text/plain`，JSON 是 `application/json`。
- 提示：① 打开“检查”的 Network，刷新，点第一条，看 Response Headers。 ② 现在写的是什么？它应该是什么？ ③ 改 `setHeader` 那一行。
- 过关前问：内容一个字没改，为什么样子全变了？
- 参考答案：浏览器照标签来处理。标签从“纯文字”变成“网页”，它才去读那些标签。

**第 2 步**
- 先讲：文字在路上是一串数字，要说好用哪本字典翻回来。现在大家都用 UTF-8。
- 必讲：写成 `text/html; charset=utf-8`。
- 提示：① 先不写 `charset`，看中文变成什么样；有的浏览器会猜对，猜对了就记“这次没乱码”。 ② 加上再看。 ③ JSON 约定就是 UTF-8，写 `application/json` 就够了。
- 过关前问：你的浏览器猜对了，就可以不写吗？
- 参考答案：不行。别的浏览器不一定猜得对，写清楚就不用猜。

**第 3 步**
- 先讲：请求也有内容，也要贴标签。服务器先看标签，再决定怎么拆。
- 必讲：对方发来的头，在 `request.headers` 里，名字全是小写。415 的意思是：这种格式我不收。
- 没写过读内容的人，先把这一段给他：
  ```js
  async function readBody(request) {
    let text = '';
    for await (const part of request) text += part;
    return text;
  }
  ```
  用的时候写 `const text = await readBody(request);`，外面的函数前面要加上 `async`。
- 提示：① 地址用 `/signup`，方法是 `POST`。 ② `const type = request.headers['content-type'] ?? '';`，再用 `type.startsWith('application/json')` 判断。 ③ 发一次：`curl -i -H 'Content-Type: application/json' -d '{"name":"小林"}' http://localhost:3000/signup`，再去掉 `-H` 那一段发一次。
- 过关前问：不写 `-H` 时，`curl` 替你贴了什么标签？
- 参考答案：`application/x-www-form-urlencoded`，那是表单默认的格式。用 `-v` 看得到。

### 跳过小题的答案（只给 AI 看）

1. 看响应头里的 `Content-Type`。
2. 文字用哪种编码，浏览器照它翻成字。
3. 服务器要靠它知道怎么读。不写，它可能当成别的格式，读出来是空的。

### 常见错误（只给 AI 看）

- 先 `response.end()`，再 `setHeader`，报 `ERR_HTTP_HEADERS_SENT`。头要先写。
- 地址写对了，忘了判断方法，浏览器直接打开 `/signup` 也走了进去。
- 发来的内容不是合格的 JSON，`JSON.parse` 报错，服务器停了。对方碰到了，就请他用 `try` 接住，回 400。

### 讲清楚

1. 接口明明返回了数据，前端却说“不是 JSON”，你先看哪？
2. 英文试一句：What is the Content-Type header for?

答案要点（只给 AI 看）：

1. 在 Network 里看响应的 `Content-Type` 和内容。常见的是出错时回了一张网页。
2. It tells the other side what kind of data the body is, so it knows how to read it.

### 下一个主题

用 Network 面板看请求。
