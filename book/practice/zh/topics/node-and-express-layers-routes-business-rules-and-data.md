---
name: 分层：路由、业务和数据
line: 同一条规矩抄了两份，改了一份，数学课就卖出了负一个位子。
need: 用 Express 写过路由，会把函数放进别的文件再引入
time: 约 45 分钟
out: 三个各管一件事的文件，名额的规矩只写一遍
where: signup-api
checked: 2026-12-27
---
## 讲解

小区的羽毛球场，一户一周只能订一次。

打电话找物业订，阿姨记得这条。后来又开了微信群，群里是她侄子在管，没人跟他说过。

周六早上，302 在场上连着打了四个小时。

### 规矩抄两份，早晚不一样

阿姨没错，侄子也没错。错在规矩记在阿姨的脑子里，侄子那儿要另抄一份，抄漏了。

代码里常这样。网页上能订，后台也能订，两处各写一遍“订过没有”。哪天改成一周两次，改了一处，忘了另一处。

办法是把规矩拿出来，单放一个地方，谁来都问它。

### 三个人，各管一样

先找一块空地：

```text
$ cd ~
$ mkdir court && cd court
$ pwd
/Users/lin/court
```

看到末尾是 `court`，就接着做。说 `File exists` 的，换个名字重来。

管本子的，`book.mjs`。谁订了，记在哪儿，只有它知道：

```js not-run
const lines = [];
export const count = (home) =>
  lines.filter((line) => line === home).length;
export const write = (home) => lines.push(home);
```

管规矩的，`rules.mjs`。它不碰本子怎么记，只问“订过几次”：

```js not-run
import { count, write } from './book.mjs';

export function reserve(home) {
  if (count(home) >= 1) return { done: false, why: 'again' };
  write(home);
  return { done: true };
}
```

在门口接话的，`desk.mjs`。阿姨和侄子都在这儿，两个人说话不一样，问的是同一条规矩：

```js not-run
import { reserve } from './rules.mjs';

function phone(home) {
  const { done } = reserve(home);
  console.log(done ? '好的，给您记上了。' : '您家这周订过啦。');
}
function wechat(home) {
  const { done } = reserve(home);
  console.log(done ? '👌' : '下周再来～');
}

phone('302');
wechat('302');
wechat('501');
```

```text
$ node desk.mjs
好的，给您记上了。
下周再来～
👌
```

302 先打了电话，再去群里问，也订不着了。

### 谁认识谁

在写服务器的时候，这三个人有名字：

| 这里 | 常见的叫法 | 管什么 |
|---|---|---|
| `desk.mjs` | 路由 | 听懂来的人要什么，用他听得懂的话回他 |
| `rules.mjs` | 业务，service | 能不能、该不该 |
| `book.mjs` | 数据 | 东西存在哪儿，怎么存，怎么取 |

往里走，门口认识规矩，规矩认识本子。反过来不认识。

本子不知道世上有“一周一次”这回事。规矩也不知道来的人是打电话还是发微信，它只给一个结果，`{ done: false, why: 'again' }`，拿去说成什么话，是门口的事。

要是规矩自己开口说“您家这周订过啦”，侄子那边就没法用了。

名字各家叫得不一样，有的还分得更细。Express 不管你怎么分，它没有这方面的规定。

### 换一样，动一处

拿几件会发生的事试试它：

- 一周一次改成两次，只动 `rules.mjs`。
- 物业又装了一台自助机，在门口多加一个，规矩和本子都不用动。
- 本子写满了，要换成数据库。动哪个，你来说。

### 分得不对的样子

| 看到的 | 在说什么 |
|---|---|
| 规矩那个文件里，写着给人看的整句话 | 它在替门口说话。换一个入口，这句就用不上了。 |
| 同一句 `if` 在两个文件里各有一份 | 又抄了一遍。挑一个地方留下。 |
| 改一条规矩要动五个文件 | 分得太细，或者没沿着“谁管什么”来分。 |

## 主题 · 分层：路由、业务和数据

### 开始前问

1. “满了就不能报”这条规矩，网站上要用，前台帮人报名也要用。你会写几遍？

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

用 VS Code 打开这个文件夹，在里面新建一个文件夹 `layers`，已经有就换个名字，里面放两个文件。

`layers/full.json`，小林想报数学，编号是 2：

```json
{ "courseId": 2, "name": "小林" }
```

`layers/app.js`：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '物理', left: 1 },
];
const signups = [];

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

// 网站上自己报名
app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  if (course.left <= 0) {
    res.status(409).json({ error: '满了' });
    return;
  }
  course.left -= 1;
  signups.push({ courseId: course.id, name: req.body.name });
  res.status(201).json({ left: course.left });
});

// 前台帮打电话来的人报名
app.post('/desk/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  course.left -= 1;
  signups.push({ courseId: course.id, name: req.body.name });
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/courses');
});
```

在 `signup-api` 里运行 `node --watch layers/app.js`，改完存盘，它会自己重新运行，名额也回到开头。再开一个终端，进到 `signup-api`，用这一句报名，换地址就换了入口：

`curl -i -H 'Content-Type: application/json' -d @layers/full.json http://localhost:3000/signups`

### 跳过小题

1. （第 2 步）负责规矩的那个文件里，该不该出现 `req` 和 `res`？
2. （第 3 步）以后名单要改放数据库，最好只改哪个文件？
3. （第 4 步）不开服务器，能不能试“满了不能报”？

### 学完能做到

- 把一条规矩放在一个地方，几个入口都来用它。
- 说得出路由、业务、数据三层各管什么。

### 不讲

再多分几层、用类来写、连数据库，还有统一的错误返回（后面有一个主题专门讲）。

### 依据

[Express：路由](https://expressjs.com/en/guide/routing.html)、[MDN：JavaScript 模块](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Modules)、[MDN：409](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/409)

这样分三层是很常见的做法，不是 Express 的规定，名字各家也不一样。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给数学课报名，网站和前台的入口各一次，再看 `/courses` | 网站回 409，前台回 201 和 `-1`；指得出两段代码差在哪 |
| 2 | 新建 `layers/service.js`，把“能不能报、报上了怎么记”收成一个 `signUp`，两个入口都用它；课程和名单也先搬过去 | 两个入口都是 409，数学还是 0；`service.js` 里没有 `req` 和 `res` |
| 3 | 新建 `layers/data.js`，课程和名单搬到这里，别的文件只通过函数来拿和存 | 结果和上一步一样；`app.js` 和 `service.js` 里都看不到 `courses.find` 和 `signups.push` |
| 4 | 新建 `layers/try.js`，不开服务器，直接用 `signUp` 报物理两次，再报一门没有的课 | 打印出三种结果：报上了、满了、没有这门课 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这不是编出来的坏代码。第二段是先抄了第一段，后来有人在网站那边加了“满了”的检查，忘了这边。
- 必讲：同一条规矩抄两份，早晚会不一样。
- 提示：① 前台的地址是 `/desk/signups`。 ② 把两段左右对着看。 ③ 哪一段少了一个 `if`？
- 过关前问：把那个 `if` 补上，不就好了？
- 参考答案：今天好了。下次改成“留一个位子给上次没报上的人”，还是要记得改两处。

**第 2 步**
- 先讲：先分清每一行在操心什么：有的在收发，有的在守规矩。规矩抽出来，叫业务（service）。
- 必讲：`service.js` 不知道有网站这回事，只收下课程编号和名字，把结果说出来。几个状态码、什么句子，是路由的事。
- 没想好结果怎么说的，先给他看一种：成了返回 `{ left: 2 }`，不成返回 `{ problem: 'full' }`。
- 提示：① 先写 `export function signUp(courseId, name)`。 ② 里面三种结局，各返回什么？ ③ 路由看 `result.problem`，决定回 404、409 还是 201。
- 核对用的样子：两条路由如果长得一样了，可以共用一个处理函数，不强求。`/courses` 也要拿课程，先从 `service.js` 引入，下一步再搬。
- 过关前问：为什么不让 `signUp` 直接 `res.status(409)`？
- 参考答案：那样它就只能给网站用。写测试、半夜自动跑的程序，手里都没有 `res`。

**第 3 步**
- 先讲：剩下的是东西放在哪。现在是数组，以后是数据库。
- 必讲：别人只说“给我第 2 门课”“记一条报名”，不管里面怎么存。以后换成数据库，主要改这一个文件。
- 提示：① 要有哪几个函数？列一下别人用到了什么。 ② 比如 `listCourses`、`findCourse`、`addSignup`。 ③ 名额减一，跟着“记一条报名”一起做。
- 过关前问：“满了没有”这句判断，该留在业务，还是搬去数据？
- 参考答案：留在业务，那是规矩。等到真有数据库、两个人同时抢最后一位，数据库那边还要再守一道。

**第 4 步**
- 先讲：规矩单独站得住，就能单独试，不用开服务器，也不用 `curl`。
- 只说要求，不给写法。
- 提示：① 引入 `signUp`，叫三次，每次打印结果。 ② 物理是 3 号，只剩 1 位。 ③ 用 `node layers/try.js` 运行。
- 过关前问：一个只有一条路由的小服务器，也要分三层吗？
- 参考答案：不必。等同一条规矩有第二个地方要用，或者一个文件看不过来，再分。

### 跳过小题的答案（只给 AI 看）

1. 不该。
2. 数据那个文件。
3. 能，直接叫那个函数。

### 常见错误（只给 AI 看）

- 引入自己的文件时漏了 `./` 或 `.js`，报 `Cannot find module` 或 `Cannot find package`。
- 分成了三个文件，规矩却还是在路由里又写了一遍。
- 业务里返回“满了”这样的中文句子，路由再拿句子来判断。改一个字就对不上了，用固定的词。

### 讲清楚

1. “报名截止后不能报”，这条新规矩写在哪？要改几个地方？
2. 英文试一句：Why keep business rules out of the route handler?

答案要点（只给 AI 看）：

1. 写在 `signUp` 里，一处。路由只多认一种结果，回一个合适的状态码。
2. So every entry point uses the same rule, and I can test the rule without starting a server.

### 下一个主题

用 Zod 校验输入。
