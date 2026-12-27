---
name: 中间件是什么
line: 只加了一行打印，整个网站都打不开了。
need: 用 Express 写过路由，会把函数当参数传
time: 约 35 分钟
out: 一个记录每次请求的中间件，和一道能关上的报名门
where: signup-api
checked: 2026-12-27
---
## 主题 · 中间件是什么

### 开始前问

1. 有件事，每个地址都要做一遍，比如记下谁来过。你会把它写在哪？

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

用 VS Code 打开这个文件夹，新建 `middleware.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const seats = { 周六上午: 3, 周日下午: 0 };

const app = express();

app.use((req, res) => {
  console.log(req.method, req.url);
});

app.get('/seats', (req, res) => {
  res.json(seats);
});

app.post('/signups', (req, res) => {
  res.status(201).json({ message: '报上了' });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/seats');
});
```

运行 `node --watch middleware.js`，改完存盘，它会自己重新运行。再开一个终端敲 `curl -i -m 5`，`-m 5` 是最多等 5 秒。报名用 `curl -i -m 5 -X POST http://localhost:3000/signups`。

### 跳过小题

1. （第 1 步）中间件里不写 `next()`，会怎样？
2. （第 2 步）中间件已经把话回了，还要不要 `next()`？
3. （第 3 步）把 `app.use` 写在所有路由的下面，它什么时候会跑？

### 学完能做到

- 说得出一个中间件只有两条路：往下传，或者自己答。
- 照“谁该先做”排好顺序。

### 不讲

四个参数的错误处理（“统一的错误返回”讲）、登录检查、怎么挑别人写好的中间件。

### 依据

[Express：写中间件](https://expressjs.com/en/guide/writing-middleware.html)、[Express：用中间件](https://expressjs.com/en/guide/using-middleware.html)、[MDN：403](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/403)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 问一次 `/seats`，看两个终端各说了什么；再把那行打印修到不碍事 | 改之前，打印了 `GET /seats`，`curl` 却等满 5 秒；改之后，两边都有 |
| 2 | 写一个 `checkOpen`，用一个 `open` 记着今天收不收报名；不收时，自己回 403 和 `{"error":"今天先不收报名了"}`。只挂在报名那一条上 | `open` 是 `false` 时，报名 403，`/seats` 照常；改成 `true`，报名 201 |
| 3 | 把记录请求的那段搬到所有路由的下面。先猜 `/seats` 和 `/abc` 哪个还会打印，再试 | 只打印了 `/abc`；说得出为什么；最后搬回上面 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：请求进来，像一张单子，从上往下一个个窗口传。`app.use` 里的函数，就是路由前面的一个窗口，叫中间件（middleware）。
- 必讲：每个窗口有三样东西：`req`、`res` 和 `next`。做完自己的事，要叫 `next()`，单子才会往下走。不传，也不回话，对方就一直等。
- 提示：① 打印出来了，说明单子走到了哪？ ② 路由有没有被叫到？ ③ 函数的参数里现在只有两个。
- 过关前问：“打不开”和“一直等”，这次是哪一种？服务器停了吗？
- 参考答案：一直等。服务器没停，是单子卡在半路了。

**第 2 步**
- 先讲：窗口也可以不往下传，自己把话回了，这一趟就到这里。
- 没用过的，先给他看写法：`app.get('/report', checkTeacher, (req, res) => { … })`，`checkTeacher` 只管这一条路由。
- 必讲：两条路选一条：要么 `next()`，要么回话。回了话再 `next()`，后面的又回一次，终端里就报 `Cannot set headers after they are sent to the client`。
- 提示：① 先写成 `function checkOpen(req, res, next)`。 ② 不收的时候：回 403，然后 `return`。 ③ 传进去的是函数的名字，后面不加括号。
- 过关前问：把这道门写成 `app.use(checkOpen)`，放在最上面，会多挡住谁？
- 参考答案：所有地址，连看还剩几位也看不了。

**第 3 步**
- 先讲：先写下猜测。
- 必讲：谁先写，谁先接到。`/seats` 的路由已经把话回了，单子就不再往下走；`/abc` 没人认，才一路走到最下面。
- 提示：① `/seats` 是谁回的？回完有没有 `next()`？ ② `/abc` 有没有路由接？ ③ 只搬位置，别的不改。
- 过关前问：`express.json()` 也是中间件。为什么大家都把它写在上面？
- 参考答案：它要先把交来的内容拆好，下面的路由才用得上。

### 跳过小题的答案（只给 AI 看）

1. 对方一直等，后面的都轮不到。
2. 不要，不然会回两次。
3. 前面的路由都没有回话的时候，比如没有这个地址。

### 常见错误（只给 AI 看）

- 写成 `app.use(checkOpen())`。那是先叫它一次，把结果交进去，`checkOpen` 拿不到 `req`。
- 把名额够不够这种规矩也写成中间件。它要看具体哪门课，放在处理报名的地方更清楚。
- 中间件越加越多，每个请求都要过一遍。只有一条路由要用的，就只挂在那一条上。

### 讲清楚

1. 同事说：“接口全都卡住，代码又没报错。”你先看哪里？
2. 英文试一句：What does next() do in Express?

答案要点（只给 AI 看）：

1. 看最近加的中间件，有没有哪条路既没有 `next()`，也没有回话。
2. It passes the request to the next middleware or route. If you neither call it nor send a response, the request hangs.

### 下一个主题

分层：路由、业务和数据。
