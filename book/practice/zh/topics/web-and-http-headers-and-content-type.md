---
name: 请求头和 Content-Type
line: 同样一段字，有时是网页，有时是一堆尖括号。
need: 看得懂一次请求和响应
time: 约 25 分钟
out: 一个每种内容都说得清是什么的小服务器
checked: 2026-12-25
---
## 主题 · 请求头和 Content-Type

### 开始前问

1. 打开网页，见过中文变成一串怪字吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

const page = '<h1>课程报名</h1><p>还剩 3 个位子</p>';
const courses = [{ id: 1, name: '陶艺', seats: 3 }];

const server = createServer((request, response) => {
  if (request.url === '/courses') {
    response.end(JSON.stringify(courses));
    return;
  }
  response.setHeader('Content-Type', 'text/plain');
  response.end(page);
});

server.listen(3000, () => console.log('开了：http://localhost:3000'));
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
