---
name: 统一的错误返回
line: 同一个网站，出错时有四种说法，有一种还把自家的文件夹说了出去。
need: 用 Express 写过路由和中间件，知道 404 和 500
time: 约 45 分钟
out: 一处管所有错误，前端只要认一种样子
where: signup-api
checked: 2026-12-27
---
## 讲解

楼里三部电梯，三种坏法。

一部门上贴着手写的“坏了”。一部小屏幕上闪着 E-07。最后一部，师傅把检修单整张贴了出来，哪个箱子、锁的密码、他自己的手机号，都在上面。

你就想知道，要不要走楼梯。

### 三张纸条，三种念法

接口出错，也常常一处一个样。写的时候不觉得，用它的人要一种一种去认。存成 `three-notes.mjs`：

```js
const notes = [
  { message: '坏了' },
  { ok: false, reason: 'E-07' },
  '<h1>检修单</h1>',
];

for (const note of notes) {
  console.log(note.message ?? note.reason ?? '念不出来');
}
```

打印出来：

```text
坏了
E-07
念不出来
```

第四部电梯装好那天，又是第四种，这一行还得再接长一截。

### 一张印好的牌子

物业后来印了一种牌子，三部都用它：

```text
{ "error": "正在维修，请走楼梯", "code": "lift_repair" }
```

上面两样东西，是给两种读者看的。

`error` 给人看。今天写“请走楼梯”，明天嫌生硬，改成“劳驾走两步”，都行。

`code` 给程序看。前端见到 `lift_repair`，就画一个楼梯的图标。它不该去认那句中文，不然你改一个字，图标就没了。所以这个词定了，就别再动。

状态码还是要对。它是最粗的一层，404 是没有，409 是撞上了，500 是我这边坏了。`code` 在它下面，把话说细。

### 有的话不能贴在门上

第三部电梯，信息最全，也最糟。

代码出错的时候，错误对象里带着的，正是这种检修单：

```js
const lift = { floor: 3 };
try {
  lift.door.open();
} catch (error) {
  console.log(error.message);
  console.log(error.stack.split('\n').length > 1);
}
```

打印出来：

```text
Cannot read properties of undefined (reading 'open')
true
```

头一句说的是你代码里的事，乘客看了没有用。`stack` 更长，一行行写着文件放在哪个文件夹、第几行。对修电梯的是宝贝，对想撬锁的也是。

所以同一次坏，要写两份。门上那份只说该怎么办。检修单收好，写进自己的日志。

### 先分清是谁的事

往门上写什么，看这件事谁能解决：

| | 乘客自己能办 | 只有物业能办 |
|---|---|---|
| 例子 | 按了没有的楼层，超重了 | 钢缆断了，灯不亮 |
| 状态码 | 4 开头 | 5 开头 |
| 门上写 | 说清哪儿不对，怎么改 | “出了点问题，请稍后再试” |
| 检修单 | 不用惊动谁 | 写全，叫人来看 |

左边那种，话说得越明白越好。只写一句“超重了”，后上来的那位自己就退出去了。

右边那种，千万别装成左边的。灯不亮，不能怪乘客眼睛不好。

### 牌子由一个人挂

规矩有了，要是还让每条路由自己去挂，过两个月又是三种样子。

Express 里可以留一个地方，专门接出错的事。路由里只管喊一声“这里不对”，把错误抛出去。当场抛的，还有 `async` 路由里没接住的，Express 5 都送到那一处，由它写牌子。`setTimeout` 里过一会儿才出的事，它接不着，得在里面自己 `try`，接住了，再用 `next(error)` 递过去。怎么让 Express 认出这个地方，有个小机关，练习里你会数一数。

### 挂牌子的人也会糊涂

| 看到的 | 多半是 |
|---|---|
| 出错了，状态码却是 200 | 只写了牌子，忘了改数字。前端以为办成了。 |
| 所有的错都是 500 | 乘客的错和自己的错没有分开。 |
| 用户截图来问，日志里找不着 | 对外说得含糊是对的，对内也含糊就没救了。 |
| 牌子统一了，毛病还在 | 牌子只管把话说好。钢缆还得有人去修。 |

## 主题 · 统一的错误返回

### 开始前问

1. 接口出错时，前端最想从回答里知道哪两件事？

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

用 VS Code 打开这个文件夹，新建 `errors.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', teacher: { name: '林老师' } },
  { id: 2, name: '数学' },
];
const signups = [];

const app = express();
app.use(express.json());

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  if (!course) {
    res.status(404).json({ message: '没找到' });
    return;
  }
  res.json(course);
});

app.get('/courses/:id/teacher', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  res.json({ teacher: course.teacher.name });
});

app.post('/signups', (req, res) => {
  if (!req.body?.name) {
    res.status(400).json({ ok: false, reason: '名字不能空' });
    return;
  }
  signups.push({ name: req.body.name });
  res.status(201).json({ message: '报上了' });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/courses/1');
});
```

运行 `node --watch errors.js`，改完存盘，它会自己重新运行。再开一个终端敲 `curl -i`。

### 跳过小题

1. （第 2 步）Express 怎么认出一个中间件是专门接错误的？
2. （第 2 步）没有这个地址，会不会走到接错误的那里？
3. （第 4 步）没料到的错误，`error.message` 能不能直接回给对方？

### 学完能做到

- 让所有出错的回答长成一个样子，在一个地方写。
- 分得清“对方能改的错”和“自己的错”，后一种不往外说细节。

### 不讲

错误信息怎么写得好懂、把错误送到监控服务、写日志（后面的主题讲）。

### 依据

[Express：处理错误](https://expressjs.com/en/guide/error-handling.html)、[Express：从 4 到 5 改了什么](https://expressjs.com/en/guide/migrating-5.html)、[MDN：Error](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Error)、[MDN：状态码](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 惹出五种错：没有的地址 `/abc`、没有的课 `/courses/9`、报名不写名字、JSON 写坏、问数学课的老师 `/courses/2/teacher` | 一张五行的表：状态码、是 JSON 还是网页、那句话放在哪一项里；指得出哪几种露出了自己电脑上的文件夹 |
| 2 | 定一个统一的样子，在最下面加两段来用它：一段管没有的地址，一段是专门接错误的中间件。样子是 `{ "error": "给人看的话", "code": "给程序认的词" }` | `/abc` 是 404，`/courses/2/teacher` 是 500，两个都是这个样子，都不再是网页 |
| 3 | 写一个自己的错误 `HttpError`，带上状态码和 `code`；路由里不再自己拼回答，不对就 `throw` | 没有的课、没写名字，也成了同一个样子；路由里找不到 `res.status(4` |
| 4 | 把 JSON 写坏的那种认出来，回 400；没料到的，真正的错误只留在终端 | 五种再试一遍，状态码和第 1 步一样，样子只有一种；500 那句看不出代码的事，终端里看得到 `TypeError` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：一次惹一种，抄下来，先不改。JSON 写坏，可以这样交：`curl -i -H 'Content-Type: application/json' -d '{"name":"Lin",}' http://localhost:3000/signups`。不写名字，就把内容换成 `{}`。
- 必讲：没人接的错误，Express 会自己回一张网页，把出错的位置也写在上面。练习时方便，放到网上就等于告诉别人你的代码放在哪。设了 `NODE_ENV=production`，它才只说一句 `Internal Server Error`。
- 提示：① 看 `Content-Type` 那一行。 ② 说明的话，有的放在 `message`，还有的放在哪？ ③ 找一条很长的路径，里面有你的文件夹。
- 过关前问：前端要显示“出了什么错”，现在得写几种判断？
- 参考答案：四种：读 `message`、读 `reason`、碰到两种网页各想办法。每加一个接口，还可能再多一种。

**第 2 步**
- 先讲：`error` 是给人看的，以后可以改字；`code` 是给程序认的，定了就不改。
- 没用过的，先给他看写法：`app.use((error, req, res, next) => { … })`。
- 必讲：Express 看参数的个数。四个的，才是接错误的，少写一个 `next` 都不行。它和“没有的地址”那一段，都要放在所有路由的下面。
- 提示：① 没有的地址不算抛出了错误，所以要自己写一段 `app.use`，只有两个参数。 ② 接错误的那段放最后，先一律回 500。 ③ 还是网页？数一数参数。
- 过关前问：为什么放在最下面？
- 参考答案：从上往下，前面都没人认，才算没有这个地址；路由里抛出的错误，也是往下找人接。

**第 3 步**
- 先讲：路由只管说“这里不对”，怎么回答交给最下面那一处。
- 没写过的，先给他看另一个例子：

  ```js
  class BookError extends Error {
    constructor(page, message) {
      super(message);
      this.page = page;
    }
  }
  ```

- 提示：① 要带三样：状态码、`code` 和那句话。 ② 接错误的地方，用 `error instanceof HttpError` 认出来。 ③ 没有的地址那一段，也可以改成 `throw`。
- 过关前问：`throw` 后面，为什么不用写 `return` 了？
- 参考答案：抛出以后，这个函数就到此为止，下面的不会跑。
- 补一句：`async` 的路由里 `throw`，Express 5 也接得住；Express 4 接不住，老教程才会到处写 `next(error)`。

**第 4 步**
- 先讲：剩下两种都不是你抛的。一种是对方交坏了，一种是你的代码坏了。
- 必讲：`express.json()` 抛出的错误，自己带着 `status`，是 400 或 413 这种 4 开头的。别的都当作自己的错：终端里打印完整的，外面只说“服务器出错了，请稍后再试”。
- 提示：① 先打印 `error.status` 看看两种各是什么。 ② 三个分支：自己的 `HttpError`、4 开头的、剩下的。 ③ 打印时带上 `req.method` 和 `req.url`。
- 核对用的样子：开头最好先看 `res.headersSent`，已经开始回了，就交给 `next(error)`，不再回第二次。
- 过关前问：数学课没有老师，这次真正该修的是哪？
- 参考答案：路由那一行。统一的样子只是说得体面，错还在，要去处理“还没有老师”。

### 跳过小题的答案（只给 AI 看）

1. 看它有四个参数。
2. 不会，那不是错误，要自己写一段来回 404。
3. 不能，里面可能有代码、文件和数据库的事。

### 常见错误（只给 AI 看）

- 出错了也回 200，只在内容里写 `ok: false`。`fetch` 的 `response.ok` 就看不出来了。
- 每条路由都包一层 `try…catch`，接住又各回各的，等于没有统一。
- 前端拿中文句子来判断是哪种错。判断用 `code`。

### 讲清楚

1. 前端同事问：“以后出错，我看哪一项？”你怎么说？
2. 英文试一句：Why shouldn't you send error.stack to the client?

答案要点（只给 AI 看）：

1. 先看状态码是不是 4 或 5 开头；要显示就用 `error`，要分情况做事就看 `code`。
2. It can reveal file paths and how the code works. I log the full error on the server and send a short, general message.

### 下一个主题

用 TypeScript 写后端。
