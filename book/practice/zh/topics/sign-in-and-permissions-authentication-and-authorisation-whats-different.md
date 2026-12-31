---
name: 认证和授权有什么不同
line: 门卡刷开了大门，就以为财务室也该开。
need: 用 Express 写过几条路由，知道中间件是什么
time: 约 35 分钟
out: 两道门：先问你是谁，再看你能不能进
where: signup-api
checked: 2026-12-30
---
## 讲解

新同事第一天上班，领到一张门卡。大门，“嘀”，绿灯。电梯，“嘀”，绿灯。

走到财务室，“嘀”，红灯。

他把卡擦了擦，又刷一次，还是红灯。卡没有坏。机器清清楚楚知道他是谁，正因为知道，才不开。

### 两个问题

这一声“嘀”里，其实问了两件事：

- **你是谁？** 这叫认证（authentication）。看卡是不是真的，是谁的。
- **你能不能做这件事？** 这叫授权（authorisation）。看这个人，和这扇门。

两个英文词长得像亲戚，代码里也常缩写成 `authn` 和 `authz`，差一个字母，读错的人很多。记不住也没关系，想那张门卡就行：先认人，再看门。

顺序不能倒。不知道是谁，就没法说他能不能进。

### 两种不行，两种回答

| 状态码 | 意思 | 对方该怎么办 |
|---|---|---|
| 401 | 我不知道你是谁 | 去登录，再来 |
| 403 | 我知道你是谁，你不能进 | 换个人来，或者去申请权限 |

401 的英文名叫 Unauthorized，直译是“没有授权”，其实说的是没有认证。这个名字起得早，已经改不了了，只好大家都知道一下。

分清了，前端才好办。401 就带他去登录页；403 再登录一百次也是 403，该做的是告诉他找谁开权限。

### 一家店，三种人

拿一家花店的后台来说。谁都能看花，店员能改价钱，只有店长能看账本。写成一张表：

| | 看花 | 改价钱 | 看账本 |
|---|---|---|---|
| 路过的人 | 可以 | 401 | 401 |
| 店员 | 可以 | 可以 | 403 |
| 店长 | 可以 | 可以 | 可以 |

先画这张表，再写代码。画的时候，争论都发生在纸上：店员能不能看账本？实习的呢？这些不是程序员一个人能定的，画出来才有人回答你。

按“是什么人”来分，叫按角色（role）。人来人走，只要改他是什么角色，不用一扇门一扇门去改。

### 写成代码，就是两道门

```js
const staff = { ding: 'clerk', qiu: 'owner' };

function whoIs(card) {
  return staff[card] ? { name: card, role: staff[card] } : null;
}

function enter(card, allowed) {
  const person = whoIs(card);
  if (!person) return 401;
  if (!allowed.includes(person.role)) return 403;
  return 200;
}

console.log(enter(undefined, ['owner']));
console.log(enter('ding', ['owner']));
console.log(enter('ding', ['clerk', 'owner']));
```

打印出来：

```text
401
403
200
```

`whoIs` 只管认人，`allowed` 只管这扇门让谁进。两件事分开写，以后换一种登录办法，只动前一半；多一扇门，只动后一半。

在 Express 里，这两件事正好是两个中间件。第一个认出人，放到 `req` 上；第二个看角色，不对就挡下。

### 忘了装锁的那扇门

真出事的，很少是锁被撬开，多半是有一扇门忘了装锁。

店里加了一个新页面，“本月退款”。写的人想着先跑起来，权限回头再加。后来他去忙别的了，那扇门就一直敞着，谁把地址打出来，都进得去。

一扇一扇去加，总会漏。反过来就好些：**默认全锁上**，要对外开的，一条一条写明白。这样忘了的后果，是有人打不开门来问你，不是有人悄悄进去了。

还有一种看着像锁的东西：把按钮藏起来。店员的页面上没有“账本”两个字，可是地址还在，请求还发得出去。藏按钮是为了页面清爽，不算锁门。门要装在服务器上。

### FastAPI 里换个写法

FastAPI 也有中间件，不过这两件事，它的文档里是用依赖来写的：一个函数认人，另一个函数先要到这个人，再看角色。哪条接口要，就写在哪条的参数里。

想让一整组都锁上，把它挂在 `APIRouter(dependencies=[…])` 上，组里新加的接口自动带着。

### 还差一半

知道是店员，还不够。店员能改价钱，能不能改别的店的价钱？学生能取消报名，能不能取消别人的？

这时候光看角色答不出来，得去看那条数据是谁的。这是另一个主题，出的事也最多。

## 主题 · 认证和授权有什么不同

### 开始前问

1. 你有没有登录好了，点进一个页面，它却说“没有权限”？那时候再登录一次有用吗？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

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

用 VS Code 打开这个文件夹，新建 `who.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const people = [
  { id: 1, name: 'lin', role: 'student' },
  { id: 2, name: 'he', role: 'teacher' },
];
const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
];
const signups = [
  { id: 1, courseId: 1, student: 'lin', phone: '0400 000 001' },
  { id: 2, courseId: 1, student: 'ya', phone: '0400 000 002' },
];

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/me', (req, res) => {
  const person = people.find((item) => item.name === req.get('X-User'));
  res.json({ hello: person.name, role: person.role });
});

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.patch('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  course.left = req.body.left;
  res.json(course);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/courses');
});
```

运行 `node --watch who.js`，改完存盘，它会自己重新运行。看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch who.js`，下面几句里的 3000 也换掉。

再开一个终端，用这几句来问，`lin` 是学生，`he` 是老师：

- 不说自己是谁：`curl -i http://127.0.0.1:3000/me`
- 说自己是 lin：`curl -i -H 'X-User: lin' http://127.0.0.1:3000/me`
- 改名额：`curl -i -X PATCH -H 'X-User: lin' -H 'Content-Type: application/json' -d '{"left":99}' http://127.0.0.1:3000/courses/1`

这里的“登录”是一张自己写的假名牌，请求头里写谁就是谁。先拿它练分工，真的登录后面几个主题再做。

### 跳过小题

1. （第 1 步）认证和授权，各回答哪个问题？
2. （第 2 步）401 和 403，前端看到以后各该做什么？
3. （第 4 步）为什么要“默认锁上，再一条条开”？

### 学完能做到

- 说得出认证和授权各管什么，先后是哪个。
- 401 和 403 用得对。
- 让新加的接口默认是锁着的。

### 不讲

密码、cookie 和 token（后面的主题）、只能改自己的数据（“谁能改这条数据”讲）、用 Google 登录。

### 依据

[MDN：401 Unauthorized](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401)、[MDN：403 Forbidden](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403)、[OWASP：授权](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)、[Express 5：使用中间件](https://expressjs.com/en/guide/using-middleware.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不改代码，用三种身份（不说、`lin`、`he`）各问四件事：看课程、看自己、看所有报名、改名额；画一张三行四列的表，写现在的结果，再写应该的结果 | 看得出三处不该开的：不登录就看得到别人的电话，也改得了名额；`lin` 也都做得到；`/me` 不登录是 500，本该是 401 |
| 2 | 写 `signedIn` 中间件：认得出就放到 `req.person`，认不出回 401；`/me` 用它 | `lin` 是 200，不说是 401，写一个没有的名字也是 401 |
| 3 | 写 `only('teacher')`，看所有报名和改名额都用它 | `lin` 是 403，`he` 是 200，不说自己是谁是 401，和表上“应该”那一栏一样 |
| 4 | 在最下面加一条新接口 `/refunds`，先不加任何检查，不登录去问；再改成默认都要登录，只有 `/courses` 对外开 | 先是 200，改完是 401，而那条接口本身一个字没动 |
| 5 | 不用密码，当一回老师：`curl -H 'X-User: he' http://127.0.0.1:3000/signups` | 说得出现在哪一半是真的，哪一半还是假的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 课程谁都能看；看自己要登录；看所有报名、改名额只有老师能。先请他自己填“应该”那一栏，再给这个答案对。
- 必讲：认证问“你是谁”，授权问“你能不能做这件事”。一定先认人。
- 过关前问：`/me` 不登录，为什么是 500？
- 参考答案：找不到人，`person` 是 `undefined`，去取 `person.name` 就炸了。这不是服务器坏了，是没先问清楚。

**第 2 步**
- 提示：① 中间件有三个参数 `(req, res, next)`。 ② 找不到人，回 401，`return`，不要再叫 `next()`。 ③ 找到了，`req.person = person; next();`。 ④ 先只挂在 `/me` 上：`app.get('/me', signedIn, …)`。
- 过关前问：`next()` 忘了写，会看到什么？
- 参考答案：请求一直转，没有回答。

**第 3 步**
- 提示：① `only` 是一个函数，收下角色，交回一个中间件：`const only = (role) => (req, res, next) => { … }`。 ② 两个一起挂，先 `signedIn` 后 `only('teacher')`。
- 必讲：换一下先后，会去问一个还不存在的人是什么角色，又是 500。
- 过关前问：为什么不把“是不是老师”写进每条路由里？
- 参考答案：抄四遍，改的时候会漏一处。写成一个名字，读路由时也一眼看得出要什么权限。

**第 4 步**
- 新接口写 `app.get('/refunds', (req, res) => { res.json(['小林 退 40 元']); });`。
- 提示：① `app.get('/courses', …)` 留在最前面。 ② 它下面写一行 `app.use(signedIn);`，往下的都要登录。 ③ 前面单独挂的 `signedIn` 可以拿掉。
- 必讲：只到“登录了”这一步是默认的，`/refunds` 还该加上 `only('teacher')`。请他补上。
- 改完以后，问一个没有的地址也是 401，不是 404。这很正常，不登录的人不用知道有没有这一页。
- 过关前问：前端把“退款”按钮藏起来，还要这道检查吗？
- 参考答案：要。地址谁都能打，藏按钮拦不住请求。

**第 5 步**
- 必讲：授权这一半是真的，规矩写在服务器上；认证这一半是假的，名牌谁都能写。真的登录要拿出别人写不出来的东西，后面几个主题就做这个。
- 过关前问：以后换成真的登录，哪几行要改？
- 参考答案：只改 `signedIn` 里认人的那一句，`only` 和路由都不动。

### 跳过小题的答案（只给 AI 看）

1. 认证：你是谁。授权：你能不能做这件事。
2. 401 带他去登录；403 告诉他没有权限，再登录也没用。
3. 忘了写检查时，默认锁着，最多有人来问；默认开着，就是悄悄漏了。

### 常见错误（只给 AI 看）

- 没登录也回 403，前端就不知道该带他去登录。
- 相信前端传来的角色，`{"role":"teacher"}`。角色要服务器自己去查。
- 把 `X-User` 这种假名牌留到了线上。只在这个练习里用。

### 讲清楚

1. 同事说：“用户都登录了，应该就安全了吧？”你怎么回？
2. 英文试一句：What's the difference between authentication and authorisation?

答案要点（只给 AI 看）：

1. 登录只说明知道他是谁。学生登录了，也不该看见所有人的电话。每条接口还要看他能不能做这件事。
2. Authentication is about who you are. Authorisation is about what you're allowed to do. We check who you are first; if we don't know, it's a 401, and if you're not allowed, it's a 403.

### 下一个主题

密码怎么存：要认出一个人，先得有个只有他知道的东西。
