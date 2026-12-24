---
name: Cookie：网站怎么记住你
line: 服务器每次都当第一次见你，是谁让它认出来的？
need: 看得懂请求头和响应头
time: 约 30 分钟
out: 一个认得出回头客的小服务器
checked: 2026-12-25
---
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

server.listen(3000, () => console.log('开了：http://localhost:3000'));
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
