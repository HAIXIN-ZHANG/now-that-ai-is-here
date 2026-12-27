---
name: 读请求体
line: 小林的名字明明交过去了，服务器却说什么都没收到。
need: 用 Express 写过路由，知道 POST 和 `Content-Type`
time: 约 35 分钟
out: 一个收得下报名、收不懂时会说清楚的接口
where: signup-api
checked: 2026-12-27
---
## 主题 · 读请求体

### 开始前问

1. 报名时填的名字，和请求一起寄过去。你觉得它放在请求的哪一块？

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

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`lin.json`，小林要交的内容。写在文件里，不用在终端里和引号较劲，中文也不容易乱：

```json
{ "courseId": 1, "name": "小林" }
```

`body.js`：

```js
import express from 'express';

const signups = [];

const app = express();

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const { courseId, name } = req.body;
  const signup = { id: signups.length + 1, courseId, name };
  signups.push(signup);
  res.status(201).json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/signups');
});
```

运行 `node --watch body.js`，改完存盘，它会自己重新运行。名单只放在内存里，重新运行就空了。再开一个终端，进到同一个文件夹，用这一句报名：

`curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups`

`-d @lin.json` 是把这个文件的内容交过去，写了它就是 `POST`。

### 跳过小题

1. （第 1 步）Express 5 里，没有人读过的 `req.body` 是什么？
2. （第 2 步）`express.json()` 要写在路由的上面还是下面？
3. （第 3 步）内容是对的 JSON，却忘了写 `Content-Type`，会怎样？

### 学完能做到

- 让 Express 把交来的 JSON 变成对象。
- 看到 `undefined`、400、413，说得出各坏在哪。

### 不讲

检查内容对不对（用 Zod 的主题讲）、上传文件、网页表单直接交过来的格式。

### 依据

[Express 5：express.json](https://expressjs.com/en/5x/api/express/)、[Express 5：request](https://expressjs.com/en/5x/api/request/)、[Express：从 4 到 5 改了什么](https://expressjs.com/en/guide/migrating-5.html)、[curl 手册](https://curl.se/docs/manpage.html)、[MDN：413](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/413)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用上面那句报名，看回答和服务器的终端；在路由里先打印 `req.body` | 看到 500；说得出内容寄到了，为什么 `req.body` 却是 `undefined` |
| 2 | 加一句，让 Express 先把 JSON 读好；再报一次，用 `GET /signups` 看名单 | 报名回 201，带着编号和小林；名单里有这一条 |
| 3 | 故意交错三次：去掉 `-H` 那一段；把 `lin.json` 复制成 `broken.json`，在最后一个大括号前多打一个逗号；交一份 20 万字的 | 一张三行的表：各是几、在进你的路由之前还是之后坏的 |
| 4 | 收不懂的时候，自己回 400 和一句对方看得懂的话 | 去掉 `-H` 再交，是 400，不再是 500；正常报名没有变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：请求分三块：第一行、头、内容。内容那块就叫请求体（body），`-d` 交的就在那里。
- 必讲：请求体是一小段一小段到的，要有人接起来，再把文字变成对象。Express 不会自己动手，没人读过，`req.body` 就是 `undefined`。
- 提示：① 报错说在哪一行，想从谁身上拿 `courseId`？ ② 把 `console.log(req.body)` 写在那一行的前面。 ③ `curl` 那边寄的没有错，是这边没人拆。
- 过关前问：为什么是 500，不是 400？
- 参考答案：代码自己出了错，没人接住，Express 就当成服务器的毛病。

**第 2 步**
- 先讲：Express 自带一个拆 JSON 的，叫 `express.json()`，不用另外装包。
- 必讲：写成 `app.use(express.json());`，意思是每个请求先从它那里过一遍，再去找路由。所以要放在路由的上面。
- 提示：① 放在 `const app = express();` 的下一行。 ② 存盘以后看它有没有重新运行。 ③ 名单是空的？重新运行过，就要再报一次。
- 过关前问：编号为什么由服务器给，不让小林自己填？
- 参考答案：大家同时报名，只有服务器知道下一个号是几。自己填的，还可能撞上别人。
- 补一句：老教程会叫你另外装 `body-parser`，现在 Express 自带了。

**第 3 步**
- 先讲：一次只弄错一样，抄下状态码和一句关键的话。做 20 万字的文件，用这一句：`node -e "console.log(JSON.stringify({ name: 'x'.repeat(200000) }))" > big.json`。
- 必讲：没写 `Content-Type`，它认不出这是 JSON，就不拆，`req.body` 又是 `undefined`，路由照样会被叫到。JSON 写坏了是 400，太大是 413，这两种还没进你的路由，就被它挡下了。默认最多收 100 KB。
- 提示：① 三次里，哪几次服务器终端打印了 `req.body`？ ② 400 和 413 不是你写的，是谁回的？ ③ 去掉 `-H` 时，`curl -v` 看看它自己填了什么类型。
- 过关前问：为什么要有大小的上限？
- 参考答案：不然有人寄一份几个 GB 的过来，服务器的内存就满了，别人都用不了。

**第 4 步**
- 先讲：500 是说“我坏了”，可这次是对方没交对。说清楚，对方才知道怎么改。
- 只说要求，不给写法。
- 提示：① 在拿 `courseId` 之前，先看 `req.body` 有没有。 ② 没有就回 400，写一句怎样才对，再 `return`。 ③ 三种都再试一次，看有没有误伤正常的。
- 过关前问：交一个 `{}` 过来，现在会怎样？
- 参考答案：照样收下，名单里多一条没有名字的。读得懂，不等于内容对，那是用 Zod 的主题要管的。

### 跳过小题的答案（只给 AI 看）

1. `undefined`。Express 4 里是 `{}`，老教程会不一样。
2. 上面，先拆好，路由才用得上。
3. 不会被拆，`req.body` 是 `undefined`。

### 常见错误（只给 AI 看）

- `curl` 说打不开 `lin.json`：不在 `signup-api` 里敲的。
- 把三样错一起试，分不清是哪一样惹的。
- 在 `GET` 里放请求体。查东西的条件放地址里。

### 讲清楚

1. 前端说“我明明传了”，后端说“我没收到”。你先请两边各看什么？
2. 英文试一句：Why is req.body undefined?

答案要点（只给 AI 看）：

1. 前端看 Network 里这个请求的内容和 `Content-Type`；后端看有没有写 `express.json()`，是不是在路由上面。
2. Either express.json() isn't set up before the route, or the request didn't say its content type is application/json, so nothing parsed the body.

### 下一个主题

中间件是什么。
