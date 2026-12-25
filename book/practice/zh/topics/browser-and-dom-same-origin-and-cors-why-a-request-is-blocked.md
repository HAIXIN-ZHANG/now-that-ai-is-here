---
name: 同源和 CORS：为什么请求被拦
line: 在终端里明明能拿到，放进网页就被拦了。
need: 会用 `fetch`，看得懂请求头和响应头
time: 约 30 分钟
out: 一个只对自己的网页点头的接口
checked: 2026-12-25
---
## 主题 · 同源和 CORS：为什么请求被拦

### 开始前问

1. 在 Console 里见过带 `CORS` 的红字吗？当时怎么解决的？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件。一个文件开了两个服务器：3000 是网页，4000 是接口。

`two.mjs`：

```js
import { createServer } from 'node:http';

const page = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>课程报名</title>
<button>看还剩几个位子</button>
<p>还没问</p>
<script>
  document.querySelector('button').addEventListener('click', async () => {
    const response = await fetch('http://localhost:4000/seats');
    const data = await response.json();
    document.querySelector('p').textContent = '还剩 ' + data.left + ' 个';
  });
</script>`;

createServer((request, response) => {
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(page);
}).listen(3000);

createServer((request, response) => {
  console.log('接口收到：', request.method, '从', request.headers.origin);
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ left: 3 }));
}).listen(4000);

console.log('网页：http://localhost:3000  接口：http://localhost:4000/seats');
```

运行：`node two.mjs`。改了代码要停掉再运行。

### 跳过小题

1. （第 1 步）`http://localhost:3000` 和 `http://localhost:4000` 是同一个来源吗？
2. （第 2 步）CORS 的限制，是谁在执行：服务器、网络，还是浏览器？
3. （第 3 步）`Access-Control-Allow-Origin: *` 什么时候不合适？

### 学完能做到

- 看两个网址，说得出是不是同源。
- 读懂 CORS 报错，知道该改哪一边。

### 不讲

预检请求的全部规则、带 Cookie 的跨源请求、JSONP。

### 依据

[MDN：同源策略](https://developer.mozilla.org/zh-CN/docs/Web/Security/Defenses/Same-origin_policy)、[MDN：跨源资源共享（CORS）](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/CORS)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点网页上的按钮，读 Console 里的报错；再给五对网址判断同不同源 | 指得出报错里的两个来源；五对都判断对 |
| 2 | 用 `curl` 问同一个接口，再看服务器那边打印了什么 | 说得出请求到了没有，是谁把结果扣下来的 |
| 3 | 让接口只对 `http://localhost:3000` 点头 | 网页上看到“还剩 3 个”；把允许的来源改错一次，又被拦下 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：协议、域名、端口，三样都一样，才算同一个来源（origin）。差一样，就是两家。
- 必讲：默认情况下，这家网页里的代码，读不了那家回的内容。
- 提示：① 报错里 `from origin` 后面的是网页，前面的网址是接口。 ② 五对都和 `https://a.com/x` 比：`https://a.com/y`、`http://a.com/x`、`https://api.a.com/x`、`https://a.com:8080/x`、`https://a.com/x?b=1`。 ③ 路径和问号后面的，不算在来源里。
- 过关前问：要是没有这条规矩，你登录着银行，又打开了一个坏网站，会怎样？
- 参考答案：坏网站的代码可能带着你的登录状态去问银行，再把你的余额读走。
- 五对的答案：同、不同（协议）、不同（域名）、不同（端口）、同。

**第 2 步**
- 先讲：先敲 `curl http://localhost:4000/seats`，再点一次网页上的按钮，看两边。
- 必讲：执行这条规矩的是浏览器。这个请求其实到了，接口也回了，是浏览器不把内容交给页面。`curl` 不是浏览器，不管这一套。
- 提示：① 看服务器的终端，点按钮以后有没有多一行？ ② 有的话，说明请求到了没有？ ③ 那是在哪一段被扣下来的？
- 过关前问：那能不能说，CORS 可以防止别人调用我的接口？
- 参考答案：不能。别人用 `curl` 或者自己的服务器照样能调。防别人乱用，要靠登录和权限。

**第 3 步**
- 先讲：被读的那一边点头就行。所以改的是接口，不是网页。
- 必讲：在接口的响应里加一个头：`Access-Control-Allow-Origin`，写上允许哪个来源。
- 提示：① 加在 4000 那个服务器里，`end` 之前。 ② `response.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');`，最后不要多一个斜杠。 ③ 改成 `http://localhost:3001` 再试一次，看报错变成了什么，然后改回来。
- 过关前问：同事说：“写成星号就好了，省事。”什么时候行，什么时候不行？
- 参考答案：谁都能看的公开数据可以。和登录有关的不行，要写明是哪一家。带着 Cookie 的请求，浏览器也不接受星号。

### 跳过小题的答案（只给 AI 看）

1. 不是，端口不同。
2. 浏览器。
3. 返回的内容和登录的人有关，或者只该给自己的网页用。

### 常见错误（只给 AI 看）

- 在 `fetch` 里加 `mode: 'no-cors'`，报错没了，可是内容也读不到，得到的是空的。
- 装浏览器插件关掉检查。只有自己这台电脑好了，用户那边照样被拦。
- 来源写成 `http://localhost:3000/`，多了斜杠，对不上。
- 双击文件打开的网页，来源是 `null`，也会被拦。
- 发 JSON 的 `POST`，浏览器会先发一个 `OPTIONS` 来问行不行。对方遇到了再讲。

### 讲清楚

1. 前端同事说“你的接口有跨域问题”，你要先问他哪两样？
2. 英文试一句：What is CORS, and which side do you fix?

答案要点（只给 AI 看）：

1. 网页从哪个来源打开，请求的是哪个地址。再看接口有没有回允许的头。
2. It is how a server tells the browser which other origins may read its responses. You fix it on the server that sends the response.
