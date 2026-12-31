---
name: Express：第一条路由
line: 服务器开着，名单也在，页面却一直转圈。
need: 会写函数，看得懂一次请求和响应
time: 约 35 分钟
out: 几条自己写的路由，和一个开不起来会直说的服务器
where: signup-api
checked: 2026-12-27
---
## 讲解

去朋友家，站在楼下，对着门禁上的一排按钮。按 302，302 的屋里响，别家听不见。

朋友在屋里喊了一声：“来啦！”

你在楼下，一个字也没听到。他忘了拿起话筒。

### 一排按钮，后面各住着一家

用自带的 `http` 写服务器，所有人按的是同一个铃，来了再一句句问：你找谁？是来送东西还是取东西？地址一多，`if` 就排成了长队。

Express 替你把那排按钮装好。你只管说，谁按了哪个，去叫谁：

```js not-run
app.get('/302', (req, res) => {
  res.send('来了');
});
```

这叫一条路由。三样东西：怎么按（`get`），按哪个（`/302`），响了以后谁来应（后面那个函数）。

### 拆开门禁看看

里面没有什么神奇的，就是一张名单，从头往下对。拿自带的东西搭一个小的，存成 `bell.mjs`：

```js
import http from 'node:http';

const bells = [];
function on(method, path, answer) {
  bells.push({ method, path, answer });
}

on('GET', '/302', (req, res) => res.end('来了'));
on('POST', '/302', (req, res) => res.end('放门口吧'));
on('GET', '/501', (req, res) => res.end('谁呀？'));

const door = http.createServer((req, res) => {
  const bell = bells.find(
    (b) => b.method === req.method && b.path === req.url,
  );
  if (bell) return bell.answer(req, res);
  res.statusCode = 404;
  res.end('没有这一户');
});
await new Promise((ok) => {
  door.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${door.address().port}`;
async function press(method, path) {
  const reply = await fetch(url + path, { method });
  console.log(method, path, reply.status, await reply.text());
}
await press('GET', '/302');
await press('POST', '/302');
await press('GET', '/303');
door.close();
```

打印出来：

```text
GET /302 200 来了
POST /302 200 放门口吧
GET /303 404 没有这一户
```

同一户，来做客的和来送东西的，应的话不一样。地址一样，方法不一样，算两条路由。

`/303` 谁也没登记过，名单对到底都没有，才轮到最后那句 404。用 Express 的时候，这句你不写，它也会替你答。

真的 Express 要周到得多，不过骨架就是这张单子。它有先有后，这一点先记着，练习里会绊你一下。

### 应门，要对着话筒

屋里那个函数拿到两样东西。`req` 是按铃的人说的，`res` 是话筒。

函数被叫到了，只说明铃响了。要对方听见，话得从 `res` 出去：`res.send('…')` 送一段文字，`res.json({ … })` 送一份 JSON，`res.status(404)` 先定个数字，再接着说。

不从话筒走的，你在屋里喊得再响，楼下也还在等。他不会知道你已经听见了。

一趟只能应一次。挂了话筒又拿起来说第二遍，会报错，说回答已经寄出去了。

### 站在楼下的三种遭遇

同样是没进去，情形不一样，该找的人也不一样：

| 在楼下碰到 | 在电脑上看到 | 去查 |
|---|---|---|
| 门禁是黑的，没通电 | `Connection refused` | 服务器开了没有，端口对不对。 |
| 按了，说没有这一户 | 404 | 地址拼对了吗，方法对吗，这条路由写了没有。 |
| 铃响了，没有人说话 | 一直转圈 | 门牌没错，屋里也有人。去看那个函数，话从哪儿出去的。 |

第三种最磨人。没有报错，终端安安静静，两边都以为自己没问题。

## 主题 · Express：第一条路由

### 开始前问

1. 打开一个网页，一直转圈，既不出来也不报错。你猜坏在哪？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建 `first-route.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const seats = { 周六上午: 3, 周日下午: 0 };

const app = express();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/seats', () => {
  return seats;
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', () => {
  console.log('开了：http://localhost:' + port + '/seats');
});
```

运行：`node first-route.js`，让它开着，再开一个终端敲 `curl`。`'127.0.0.1'` 是说只有这台电脑自己连得上，练习时都这样写。

### 跳过小题

1. （第 1 步）处理函数里写 `return seats`，对方收得到吗？
2. （第 3 步）同一个地址写了两条 `GET` 路由，两条都会把话寄出去。对方收到的是哪一条的？
3. （第 4 步）`app.listen` 的那个函数被叫到了，就一定开成了吗？

### 学完能做到

- 用 Express 写一条路由，说得出方法、地址和回答各在哪。
- 分得清“一直转圈”“404”和“根本没开起来”。

### 不讲

地址里带编号、读别人交来的内容、中间件、统一的错误返回，后面的主题讲。

### 依据

[Express：安装](https://expressjs.com/en/starter/installing.html)、[Express：第一个例子](https://expressjs.com/en/starter/hello-world.html)、[Express：路由](https://expressjs.com/en/guide/routing.html)、[Express：从 4 到 5 改了什么](https://expressjs.com/en/guide/migrating-5.html)、[Node.js 24：--watch](https://nodejs.org/docs/latest-v24.x/api/cli.html#--watch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `curl -i` 问 `/health` 和 `/abc`，再用 `curl -m 5` 问 `/seats` | 第一个有回答；第二个是 404；第三个等满 5 秒，什么也没收到；说得出它少做了哪件事 |
| 2 | 改用 `node --watch first-route.js` 运行；先让 `/seats` 答上来，再自己写一条 `/times`，只回时段的名字 | `/seats` 是两个时段和位子数；`/times` 是 `["周六上午","周日下午"]`；改完存盘，没有手动重启 |
| 3 | 在 `/seats` 下面再写一条 `/seats`，回 `{ message: '暂停报名' }`。先猜，再问；两条对调，再问；最后发一次 `DELETE /seats` | 说得出每次是谁答的、为什么；`DELETE` 是 404，写着 `Cannot DELETE /seats`；多的那条删掉了 |
| 4 | 先停掉 `--watch`，在两个终端里都运行 `node first-route.js`，看第二个说了什么；再改到它肯说实话 | 改之前，第二个说“开了”，却马上回到了等你敲命令的样子；改之后，它报 `EADDRINUSE`，不说“开了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`app.get('/health', …)` 是一条路由（route）：谁用 `GET` 来问 `/health`，就叫后面那个函数。`-m 5` 是最多等 5 秒。
- 必讲：回答要靠 `res`。`req` 是对方的请求，`res` 是要写回去的。`return` 只是把东西交给叫它的 Express，Express 不会替你寄出去，对方就一直等。
- 提示：① 三个里，哪一个是服务器没开，哪一个是没人答？ ② 比一比两条路由的函数，差在哪几个字？ ③ `/health` 里是哪一句把话说出去的？
- 过关前问：`/abc` 你没写过，那个 404 是谁答的？
- 参考答案：Express。所有路由都对不上，它就自己回一个 404，内容是一小张网页。想换成自己的样子，“统一的错误返回”那个主题会做。

**第 2 步**
- 先讲：`--watch` 会盯着文件，存盘就自动重新运行。
- 必讲：`res.json(…)` 一句做了三件事：写好 `Content-Type`，转成 JSON，寄出去。
- `/times` 只说要求，不给写法。
- 提示：① `/seats` 的函数先把 `req, res` 写上。 ② `/times` 照着 `/seats` 写一条新的。 ③ 从一个对象里只拿左边的名字，用 `Object.keys`。
- 过关前问：一次请求里写两句 `res.json`，会怎样？
- 参考答案：第二句报 `Cannot set headers after they are sent to the client`。一次请求只能答一次。

**第 3 步**
- 先讲：先猜，写下来，再试。
- 必讲：Express 从上往下找，方法和地址都对得上的第一条来答。它答完了，下面的就没机会了。
- 提示：① 两条 `/seats`，哪条在上面？ ② 对调以后再问一次。 ③ 只写了 `app.get`，来的是 `DELETE`，对得上吗？
- 做过“用自带的 http 写一个服务器”的，补一句：那次有地址、方法不对，你回的是 405。Express 不替你分，都当成没有这条路由，回 404。想说得更准，要自己加。
- 过关前问：你加了一条新路由，怎么问都是旧的回答。先看什么？
- 参考答案：上面是不是已经有一条接住了它。再看文件存了没有，`--watch` 重新运行了没有。
- 补一句：路由里抛出错误，Express 会接住，回 500，服务器不停。从 Express 5 起，`async` 的函数里出错也一样接得住，老教程里到处写的 `next(err)` 多半用不上了。

**第 4 步**
- 先讲：一个端口同时只能给一个程序用。先看第二个说了什么，再看它还在不在。
- 必讲：Express 5 里，没开成也会叫 `listen` 的那个函数，把错误当第一个参数交给它。不看这个参数，就会照样打印“开了”。
- 提示：① 第二个终端，现在能敲命令了吗？ ② 给那个函数加一个参数 `error`。 ③ 有 `error` 就 `throw error`，写在打印的前面。
- 过关前问：第二个说“开了”的时候，用 `curl` 问，也有回答。是谁答的？
- 参考答案：第一个。所以改了代码却“没变化”，也可能是旧的那个还开着。

### 跳过小题的答案（只给 AI 看）

1. 收不到，会一直等。要用 `res.json` 这样的写法寄出去。
2. 写在上面的那条。
3. 不一定。Express 5 没开成也会叫它，要看 `error`。

### 常见错误（只给 AI 看）

- `Cannot find package 'express'`：没装，或者不在 `signup-api` 里运行。
- `require is not defined in ES module scope`：混进了 `require`，换成 `import`。
- 照着 Express 4 的教程写 `app.get('*', …)`，一运行就报错。5 里星号要有名字，地址的写法也变了，以官方那页为准。

### 讲清楚

1. 用自带的 `http` 也写得出来，Express 替你省了哪几件事？
2. 英文试一句：A route never finishes loading. What would you check first?

答案要点（只给 AI 看）：

1. 按方法和地址找到该叫的函数；没有的地址回 404；转 JSON、写头；出错了回 500，服务器不停。
2. I'd check whether the handler actually sends a response, for example with res.json. If it only returns a value, the client keeps waiting.

### 下一个主题

Express：路径参数和查询参数。
