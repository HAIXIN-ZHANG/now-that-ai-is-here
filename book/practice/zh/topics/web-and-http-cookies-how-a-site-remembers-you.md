---
name: Cookie：网站怎么记住你
line: 服务器每次都当第一次见你，是谁让它认出来的？
need: 看得懂请求头和响应头
time: 约 30 分钟
out: 一个认得出回头客的小服务器
checked: 2026-12-25
---
## 讲解

今天来的是代课老师，全班四十个人，他一个也不认识。

不要紧，每个孩子书包里都有一本联系本。他翻开一本：上周数学 58 分，坐第三排，看不清黑板。看完，他在后面添一行，合上，让孩子带回去。

明天换了另一位代课老师，孩子把本子递上来，他也认得。

### 服务器见谁都是头一回

HTTP 的每个请求都是单独的一趟。你刚说过自己是谁，下一次点击，服务器那边又是一张白纸，除非有人把本子递过去。

这个本子就是 Cookie。服务器写，浏览器收着，下次去同一个网站，浏览器自己递上。

下面的小服务器当老师。Node.js 里的 `fetch` 不替你收本子，正好，每一步都得亲手做，看得清楚。存成 `book.mjs`，敲 `node book.mjs`：

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const book = req.headers.cookie;
  if (!book) {
    res.setHeader('Set-Cookie', 'math=58');
  }
  res.end(book ? `本子上写着 ${book}` : '第一次来');
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
const { port } = server.address();
const url = `http://127.0.0.1:${port}`;

const first = await fetch(url);
console.log(await first.text());

const book = first.headers.get('set-cookie');
console.log(book);

const second = await fetch(url, {
  headers: { Cookie: book },
});
console.log(await second.text());
server.close();
```

打印出来：

```text
第一次来
math=58
本子上写着 math=58
```

一来一回，就两行头。服务器写的时候，放在响应头 `Set-Cookie` 里。带回来的时候，放在请求头 `Cookie` 里。中间“收好”和“递上”那两下，平常是浏览器替你做的，你一行代码也不用写。

### 写的时候，可以顺便交代几句

`Set-Cookie` 后面用分号隔开，能添几个词，说的都是这个本子该怎么保管：

| 写上 | 意思是 |
|---|---|
| `Max-Age=3600` | 留一个小时，过了就扔。不写的话，按规矩是关掉浏览器就没了，可有的浏览器会“恢复上次的页面”，连它一起恢复。 |
| `HttpOnly` | 页面里的 JavaScript 看不见它，只在请求里带。万一页面里混进一段坏代码，它抄不走。 |
| `Secure` | 只在 HTTPS 的路上带。 |
| `SameSite=Lax` | 从别的网站那边发过来的请求，大多不带。只有你点链接过来这种，才带。 |
| `Path=/math` | 只有去这个路径底下，才带。 |

这几句是服务器对浏览器的嘱咐。浏览器照办，也只是浏览器照办。

### 本子在孩子手里

联系本要在书包里过一夜。上面写着 58，用同一种颜色的笔，添上两道弯，就成了 88。家长签了字，还夸了两句。

Cookie 也归浏览器前面的人管。打开“检查”，切到 Application，左边找到 Cookies，双击那一格就能改，回车，刷新，服务器收到的就是你改过的。`HttpOnly` 也拦不住，它防的是页面里的代码，不防坐在电脑前的人。

所以凡是拿来做决定的事，不能只看本子上怎么说。常见的办法有两种：

- **本子上只写一个号。** 号很长，猜不着。这个号是谁、能做什么，记在服务器自己的柜子里。
- **写上内容，再盖个章。** 章是用只有服务器知道的钥匙算出来的，改一个字，章就对不上。

登录用的，多半是第一种。

### 每一趟都背着，所以要轻

浏览器带 Cookie，不看你这趟用不用得上。去要一张图，也带；要一个小图标，也带。

算一笔。本子里写了 3 KB，打开一页要跑 40 趟，要是趟趟都带着它，就得往外寄 120 KB，寄的全是同样的字。这是按没压缩算的，新一点的 HTTP 会把重复的头压小，真寄出去的可能少一些。家里的网，往外寄常常比往回收慢。再说一个 Cookie 大约只能放 4 KB，多了浏览器干脆不收。

主题颜色、上次看到哪儿，这种只有页面自己用得着的，放 `localStorage`，它不跟着出门。密码哪边都别放。

### 递不上去的几种情形

| 看到的 | 多半是 |
|---|---|
| 响应里有 `Set-Cookie`，下一次请求却没带 | 先看 Application 里存上了没有。没存上，常常是写了 `Secure`，却走的 `http`；存上了没带，看看 `Path` 和域名对不对。 |
| Console 里敲 `document.cookie`，是空的 | 可能本来就有 `HttpOnly`，去 Application 里看。 |
| 前端在 5173，接口在 8000，`fetch` 过去不带 Cookie | 跨了来源，默认不带。要写 `credentials: 'include'`，接口那边也得点头。 |
| 这个练习里，冒出了上一个练习的 Cookie | 都是 `localhost`。Cookie 认主机名，不认端口。 |
| 退出登录了，有人拿旧的那串号照样进得来 | 只让浏览器扔了本子，服务器柜子里那一页没撕。 |

## 主题 · Cookie：网站怎么记住你

### 开始前问

1. 登录过一次的网站，关掉再打开，为什么还登录着？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  if (request.url !== '/') {
    response.statusCode = 404;
    return response.end();
  }
  console.log('带来的 Cookie：', request.headers.cookie);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end('<h1>你好，第一次来吧</h1>');
});

server.listen(3000, '127.0.0.1', () => console.log('开了：http://localhost:3000'));
```

运行：`node server.mjs`，用浏览器打开 `http://localhost:3000`。改了代码要停掉再运行。

### 跳过小题

1. （第 1 步）Cookie 是谁发的，谁存着，谁再带回来？
2. （第 2 步）`HttpOnly` 防的是什么？
3. （第 3 步）能不能在 Cookie 里写 `role=teacher`，靠它决定谁是老师？

### 学完能做到

- 讲清 Cookie 的一来一回。
- 说得出 `HttpOnly`、`Secure`、`SameSite` 各管什么。
- 不把用户能改的东西当真。

### 不讲

做一整套登录、第三方 Cookie 和广告、各国关于 Cookie 的规定。

### 依据

[MDN：HTTP Cookie](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Cookies)、[MDN：Set-Cookie](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Headers/Set-Cookie)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 第一次来就发一个 Cookie，下次来认得出 | 第一次看到“第一次来吧”，刷新后是“又见面了”；在 Network 里找得到来回那两行头 |
| 2 | 加上 `HttpOnly`，看页面里的代码还读不读得到 | 加之前 Console 里读得到，加之后读不到，刷新照样认得 |
| 3 | 把 Cookie 换成 `role=student`，在浏览器里改成 `role=teacher`，看服务器信不信 | 看到自己成了“老师”，说得出真正的网站该在 Cookie 里放什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：HTTP 每次都像第一次见面。服务器在响应里塞一张小纸条，浏览器收着，下次去同一个网站就自动带上。这张纸条就是 Cookie。
- 必讲：发的时候是响应头 `Set-Cookie`，带回来时是请求头 `Cookie`。
- 提示：① 看有没有带来：`if (request.headers.cookie?.includes('seen=yes'))`。 ② 没有就发：`response.setHeader('Set-Cookie', 'seen=yes');`，要写在 `end` 前面。 ③ 带来了，就回“又见面了”。
- 过关前问：开一个无痕窗口再打开，会看到哪一句？先猜，再试。
- 参考答案：“第一次来吧”。无痕窗口用的是另一份 Cookie。

**第 2 步**
- 先讲：先在 Console 里敲 `document.cookie`，看得到那张纸条。页面里要是混进一段坏代码，它也看得到。
- 必讲：`HttpOnly` 让页面里的代码读不到，只在请求里带。`Secure` 是只在 HTTPS 上带。`SameSite` 管的是从别的网站发来的请求带不带。三样都写在 `Set-Cookie` 后面，用分号隔开。
- 提示：① `'seen=yes; HttpOnly; SameSite=Lax'`。 ② 浏览器里还存着旧的，先在“检查”的 Application 里找到 Cookies，删掉，再刷新。 ③ 在 Console 里再敲一次 `document.cookie`。
- 过关前问：加了 `HttpOnly`，用户自己还看得到、改得了吗？
- 参考答案：能。在“检查”里照样看得到。它防的是页面里的代码，不是用户本人。

**第 3 步**
- 先讲：这一步是故意做一个不安全的，亲眼看看它怎么被骗。
- 必讲：Cookie 在用户手里，能随便改。所以真正的网站放的是一串猜不出来的编号，编号对应谁、是什么身份，记在服务器自己这边；或者给内容加上签名，一改就看得出来。
- 提示：① 第一次来，发 `role=student; HttpOnly`；带来了 `role=teacher`，就回“老师好”，不然回“同学好”。 ② 在 Application 的 Cookies 里，双击 `student`，改成 `teacher`，刷新。 ③ 看完把它改回去，或者整个删掉。
- 过关前问：编号猜不出来，可是被别人抄走了，会怎样？
- 参考答案：他就能冒充你。所以要有 `HttpOnly`、`Secure`、过期时间，退出登录时服务器也要让它作废。

### 跳过小题的答案（只给 AI 看）

1. 服务器发，浏览器存，浏览器下次自动带回来。
2. 页面里的代码读走它。
3. 不能，用户自己就能改。

### 常见错误（只给 AI 看）

- 一直显示“第一次来吧”：`setHeader` 写在了 `end` 后面，或者名字没对上。
- 在 Console 里读不到，以为没存上。先看是不是有 `HttpOnly`。
- `localhost` 换了端口，Cookie 还在。它只认域名，不认端口，所以别的练习也可能看到它。
- 把密码写进 Cookie。

### 讲清楚

1. 从登录成功到下一次打开网页，Cookie 走了哪几步？
2. 英文试一句：How does a website remember that you are logged in?

答案要点（只给 AI 看）：

1. 登录对了，服务器发一串编号；浏览器存着；下次自动带上；服务器拿编号查出是谁。
2. After I log in, the server sends a cookie with a session ID. The browser sends it back with every request, and the server looks up who I am.

### 下一个主题

HTTPS 保护了什么。
