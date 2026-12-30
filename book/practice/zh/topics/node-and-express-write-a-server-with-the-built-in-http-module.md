---
name: 用自带的 http 写一个服务器
line: 浏览器刚打开，服务器自己就停了。
need: 会写函数和对象，看得懂一次请求和响应
time: 约 40 分钟
out: 一个约 30 行的小后端，敲错地址也不会停
where: signup-api
checked: 2026-12-27
---
## 讲解

半夜一点，发烧，出门找药店。卷帘门全拉着，只在边上留了一个小窗，窗边一个按铃。

你按铃，说要什么。里面的人听完，去拿，或者说没有，把窗关上。

你不进去，也看不见架子。

### 一个小窗，几句话

服务器就是这么一个小窗。来的人递一句话进去，里面答一句出来，这一趟就完了。

Node.js 自带一个 `node:http`，不用装别的。存成 `window.mjs`：

```js
import http from 'node:http';

const shelf = {
  '/fever': '退烧药一盒',
  '/bandage': '创可贴十片',
};

const night = http.createServer((req, res) => {
  console.log('有人按铃：', req.method, req.url);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(shelf[req.url] ?? '没有这个');
});
await new Promise((ok) => {
  night.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${night.address().port}`;
for (const want of ['/fever', '/umbrella']) {
  const reply = await fetch(url + want);
  console.log(reply.status, await reply.text());
}
night.close();
```

打印出来：

```text
有人按铃： GET /fever
200 退烧药一盒
有人按铃： GET /umbrella
200 没有这个
```

平常窗里窗外是两台电脑，这里写在一个文件，省得开两个终端。

### 窗里的人手上有两样东西

每按一次铃，`createServer` 里的那个函数就被叫一次，手上多两样东西：

- **`req`**，是来的人说的话。`req.method` 是他要干什么，`GET` 就是来拿东西。`req.url` 是他要什么。
- **`res`**，是你递出去的手。`setHeader` 在袋子上写一行说明，`end` 把东西递出去，关窗。

`end` 不能忘。药拿在手里，人站在架子边发呆，外面那位就一直站着，也不知道该走还是该等。

`Content-Type` 那一行，是告诉对方这是普通文字，照 UTF-8 来念。少了它，浏览器有时候会猜错，中文变成一串怪字。

### 说“没有”，也要说得像没有

回头看那两个数字，都是 200。

200 的意思是，办成了。可伞并没有拿到，嘴上说着“没有”，手却比了个“好”。人听得懂那句中文，来的要是个程序，它只看数字，会高高兴兴地把“没有这个”四个字当成药收下。

这样改：

```js not-run
const found = shelf[req.url];
res.statusCode = found ? 200 : 404;
res.end(found ?? '没有这个');
```

再跑一次，第二行就成了 `404 没有这个`。数字是给程序看的，后面的话是给人看的，两样都得说对。

还有一种，东西是有的，来的人却说“我要退给你”。这也不是 404，练习里会碰到。

### 小窗要不要一直开着

例子里最后有一句 `night.close()`，所以程序跑完就结束了。

真的服务器没有这一句。运行以后，终端停在那里，不让你敲下一句，这是对的，它在等人按铃。收工按 Ctrl 加 C。

`listen` 的第一个数是门牌号，叫端口。写 0，是请电脑随便挑一个空的，自己试的时候方便。正经开张，得写死一个，像 3000，不然别人找不着。

第二个写 `127.0.0.1`，是说这扇窗开在屋里，只有这台电脑自己按得到铃。练习都这样写。

### 按铃没人应

| 看到的 | 多半是 |
|---|---|
| `ECONNREFUSED` | 那个门牌上没有窗。服务器没开，或者端口写错了。 |
| `EADDRINUSE` | 这个门牌有人占了。换个数字，别去关你不认识的程序。 |
| 一直转圈 | 窗开着，铃也响了，里面忘了 `end`。 |
| 改了代码，回答还是旧的 | 窗里还是原来那个人。停掉，重新运行。 |

## 主题 · 用自带的 http 写一个服务器

### 开始前问

1. 一个人在你的网站上敲错了地址，别人还应该打得开吗？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。已经有 `signup-api` 的，进到里面接着用。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

这一组的代码都用 `import`。最后一行的 `type=module` 说的就是这件事，它写在这个文件夹自己的 `package.json` 里，外面的文件夹怎么写都不影响。AI 或老教程给的是 `require`，请它换成 `import`，两种不要混着用。

用 VS Code 打开这个文件夹，新建 `server.js`。已经有同名的，先看是不是要留的，要留就换个名字，比如 `server-2.js`：

```js
import { createServer } from 'node:http';

const seats = { 周六上午: 3, 周日下午: 0 };

const pages = {
  '/health': () => ({ ok: true }),
  '/seats': () => seats,
};

const server = createServer((request, response) => {
  const answer = pages[request.url]();
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(answer) + '\n');
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('开了：http://localhost:' + port + '/seats'));
```

运行：`node server.js`，让它开着，再开一个终端敲 `curl`。停下来按 Ctrl 加 C。改了代码，要停掉再运行一次。

`/seats` 是查位子，`/health` 是问它“还活着吗”，给看管服务器的程序用的。

### 跳过小题

1. （第 1 步）处理一次请求时抛出了错误，没有人接，会怎样？
2. （第 2 步）监控每分钟来问 `/health`，程序里没写这个地址，也没写状态码，监控会以为怎样？
3. （第 3 步）`request.url` 里，有没有问号后面的部分？
4. （第 4 步）程序自己出了错，该告诉来的人多少？

### 学完能做到

- 用 Node.js 自带的东西，按方法和路径回答不同的内容。
- 让一次出错的请求，只坏它自己那一次。

### 不讲

读别人交来的内容、用 Express 写（下一个主题）、放到网上。

### 依据

[Node.js：一次 HTTP 来回的全过程](https://nodejs.org/learn/http/anatomy-of-an-http-transaction)、[Node.js 24：http](https://nodejs.org/docs/latest-v24.x/api/http.html)、[Node.js 24：没人接的错误](https://nodejs.org/docs/latest-v24.x/api/process.html#event-uncaughtexception)、[MDN：404](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/404)、[MDN：405](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/405)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用浏览器打开 `/seats`，回头看终端；停了就重新运行，用 `curl -i` 依次问 `/seats`、`/abc`、`/seats` | 前后两次 `/seats`，一次有位子，一次连不上；指得出是哪一行出的错，说得出为什么一个人敲错，别人也进不来 |
| 2 | 不认识的地址，回 404 和 `{"error":"没有这个地址"}` | 问过 `/abc`，看到 404；再问 `/seats`，还是 200 和两个时段 |
| 3 | 先不改，发一次 `DELETE /seats`，再问一次 `/seats?from=wechat`，记下各回了什么；再改成只认 `GET`，问号后面的不影响 | 改之前是 200 和 404；改之后，`DELETE` 是 405，头里有 `Allow: GET`，带问号的是 200，`/abc` 还是 404 |
| 4 | 把 `() => seats` 故意写成 `() => seat`，问一次；再加一道 `try…catch`，同样再问一次 | 加之前服务器停了；加之后 `/seats` 是 500，`/health` 还是 200，真正的错误只在终端里；最后把字母改回来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先打开看，再看终端。`pages` 是一张表，左边是地址，右边是怎么回答。
- 必讲：服务器是一个一直开着的程序，所有人的请求都由它一个接。处理时抛出的错误没人接，整个程序就结束，后来的人当然连不上。
- 用浏览器打开就停，是因为浏览器自己又去要了网站的小图标 `/favicon.ico`。有的浏览器不要，或者早就要过，没停也正常，`curl` 那几下一定看得到。
- 提示：① 终端里 `TypeError` 上面那一行，尖尖指着哪里？ ② `/abc` 在表里有没有？ ③ 从表里拿出来的是 `undefined`，后面还跟着一对括号。
- 过关前问：现在只有自己电脑上的人能连。是哪几个字决定的？
- 参考答案：`listen` 里的 `'127.0.0.1'`，意思是只听这台电脑自己。放到租来的机器上，要让别人连，才会去掉它，那时还要管好谁能进来。

**第 2 步**
- 先讲：先问表里有没有，有才去叫它。
- 必讲：不写 `statusCode`，就是 200，等于对人说“成了”。状态码和头要在 `end` 之前写。
- 提示：① 先不加括号：`const page = pages[request.url];`。 ② `page` 没有的时候，写 404，回一句话，然后 `return`。 ③ 写头、转成 JSON、结束，这三句写了两遍，可以收成一个 `send(response, status, data)`。
- 过关前问：漏了那个 `return`，会怎样？
- 参考答案：回完 404 接着往下走，又去叫一个没有的东西，服务器还是会停。

**第 3 步**
- 先讲：先不改代码，把两次的回答记下来。发 `DELETE` 是 `curl -i -X DELETE 地址`。
- 必讲：方法在 `request.method`。代码没看它，所以谁来都当成“看一眼”，`DELETE` 也说成了，其实什么都没删。`request.url` 是整条的，问号后面的也在里面。
- 提示：① 地址里有问号，`curl` 后面整条用单引号包住，不然有的终端会先把它当成别的意思。 ② 用 `split('?')` 切开，要前面那段。 ③ 先看有没有这个地址，没有是 404；有，可方法不是 `GET`，就写 405，再用 `setHeader` 写上 `Allow: GET`，告诉对方能用什么。
- 过关前问：`DELETE /seats` 回 200，坏处在哪？
- 参考答案：对方以为删掉了，不会再来看。没做的事，不能说做了。

**第 4 步**
- 先讲：地址都对，也会有写错的代码。这一步是给自己的错留一条后路。
- 必讲：接住以后做两件事：真正的错误用 `console.error` 留在终端，给自己看；回给外面的只有 500 和一句“服务器出错了”。
- 提示：① `try` 里只放叫 `page()` 和回答的那一句。 ② `catch` 里先打印，再用 `send` 回 500。 ③ 打印时带上 `request.method` 和 `request.url`，不然不知道是谁引起的。
- 过关前问：为什么不把 `error.message` 直接回给对方？
- 参考答案：里面可能有文件名、数据库的样子，帮不了用户，倒帮了想捣乱的人。
- 补一句：这样能不停，不等于没坏。终端里有错误，还是要去修。

### 跳过小题的答案（只给 AI 看）

1. 整个程序结束，所有人都连不上。
2. 以为一切正常，不写就是 200。不认识的地址要回 404。
3. 有，要自己切开。
4. 只说出错了，用 500。细节留在自己的日志里。

### 常见错误（只给 AI 看）

- `EADDRINUSE`：3000 已经有人用了，多半是上一个没停。停掉它，或者用 `PORT=3001 node server.js` 换一个。
- `require is not defined in ES module scope`：混进了 `require`，换成 `import`。
- 改了没变化：没有停掉再运行。
- 以后处理函数变成 `async`，这道 `try…catch` 要配上 `await` 才接得住。

### 讲清楚

1. 地址从两个变成二十个，这份代码先乱在哪里？
2. 英文试一句：Why did one bad request take the whole server down?

答案要点（只给 AI 看）：

1. 每个地址还要分方法，地址里还会带编号，比如“第 3 门课”，一张简单的表就不够用了。Express 这类工具就是来管这些的。
2. The handler threw an error and nothing caught it, so the Node.js process exited. Now I check the route first and return a 500 if something fails.

### 下一个主题

Express：第一条路由。
