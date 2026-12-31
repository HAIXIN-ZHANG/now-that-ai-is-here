---
name: 谁能改这条数据
line: 地址最后是个 1。他改成 2，看到了另一个人的电话。
need: 知道认证和授权，用 Express 写过 PATCH
time: 约 40 分钟
out: 一条规矩，管住谁能看、谁能改、能改哪几样
where: signup-api
checked: 2026-12-30
---
## 讲解

点了外卖，收到一条短信，里面有个链接，点开看得见骑手到哪儿了。地址的最后，是一串数字：88213。

人有时候手很闲。把最后一位改成 4，回车。

是另一个人的晚饭。两份麻辣烫，少放辣，六楼，还有电话。

他没有破解什么，连密码都没试。他只是数了一个数。

### 登录了，不等于是他的

写这一页的人，未必没想到安全。说不定还检查了登录。可是登录只回答了“你是谁”，没有回答“这一单是不是你的”。

这种漏洞有个名字，叫 IDOR，或者叫对象级授权失效。OWASP 有一份接口的十大风险，2023 年那一版里，它排第一。排第一不是因为难，是因为太容易忘：少写一句，页面照样好好的，测试照样是绿的，谁也看不出来。

坏掉的代码，长得和好的几乎一样。

### 找的时候，就带上“谁的”

最稳的写法，是别把“找”和“查”分成两件事。找的那一刻，就把人带上：

```js
const orders = [
  { id: 88213, eater: 'mu', note: '不要香菜' },
  { id: 88214, eater: 'tao', note: '少放辣' },
];

const findAny = (id) => orders.find((item) => item.id === id);
const findMine = (id, person) => orders.find((item) => item.id === id && item.eater === person);

console.log(findAny(88214)?.note);
console.log(findMine(88214, 'mu')?.note);
console.log(findMine(88213, 'mu')?.note);
```

打印出来：

```text
少放辣
undefined
不要香菜
```

`mu` 去找 88214，得到的不是“不许看”，是“没有”。写成 SQL 也一样，条件里多一句：

```sql
select * from orders where id = $1 and eater_id = $2;
```

第二个值，要从会话里来，不能从请求里来。请求里写着“我是谁”，那是对方说的。

### 回 404，还是 403

别人的单子，该说“你不能看”，还是“没有这一单”？

说 403，等于告诉他：有这一单，只是不给你。他接着往下数，就知道你一天卖几单。说 404，他分不清是没有，还是不是他的。

所以碰到别人的东西，常用 404。那什么时候用 403？他本来就知道有这样东西，瞒着没意思的时候。比如同一个班的名单他看得见，但是改不了。

选哪种，全站要一样。

### 难猜的编号，不算锁

有人说，编号换成一长串随机的，数不出来，不就好了？

是难数了，值得做。可它会出现在链接里，截图里，转发的邮件里。前员工的电脑上，也留着一份。门牌号写得再复杂，也只是难找，门还是没锁。

两样一起用，锁不能省。

### 他能改，不等于什么都能改

还有一半更容易漏。自己的单子，当然可以改备注。于是代码写成了：把他寄来的，合并进去。

```js
const order = { id: 88213, eater: 'mu', note: '不要香菜', price: 42 };
const sent = { note: '多放葱', price: 1 };
console.log({ ...order, ...sent }.price);
```

打印出来：

```text
1
```

表单里只有备注那一格，可是请求谁都能自己写。他顺手多写了一个 `price`，四十二块的麻辣烫，一块钱。

这叫批量赋值（mass assignment）。办法是反过来想：不是“这几样不许改”，是“只有这一样能改”。单子上列着 `note`，别的一概不收。以后表里多一个字段，默认也是改不了的。

### 规矩一多，放在一处

真的系统，规矩不止一条。自己的能看能改；骑手看得到自己要送的，改不了备注；客服都能看，每看一次要记一笔。

要是每条接口里各写各的，三个月以后没人说得清到底是怎样。收成一个函数，问三件事：谁，想做什么，对哪一条。

```text
能不能(谁, 做什么, 哪一条) → 能 / 不能
```

所有接口都来问它。要改规矩，只改这一处；要查有没有漏，看谁没来问就行。

FastAPI 里，把“找到这一单，而且是我的”写成一个依赖，哪条接口要，参数里写上它，拿到手的就已经是查过的了。

然后给它写测试，专门写“不行”的那几条。大家都爱测自己看得见自己的，很少有人去测看不看得见别人的，漏的偏偏是后一种。

## 主题 · 谁能改这条数据

### 开始前问

1. 你用过的网站里，有没有地址最后是一串数字的？你想过改一个数会怎样吗？只想一想，别人的网站不要去试。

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

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`owner.js`：

```js
import express from 'express';

const people = [
  { id: 1, name: 'lin', role: 'student' },
  { id: 2, name: 'ya', role: 'student' },
  { id: 3, name: 'he', role: 'teacher' },
  { id: 4, name: 'qiao', role: 'teacher' },
];
const courses = [
  { id: 1, name: '英语', teacherId: 3 },
  { id: 2, name: '数学', teacherId: 4 },
];
const signups = [
  { id: 1, courseId: 1, studentId: 1, phone: '0400 000 001', paid: false },
  { id: 2, courseId: 1, studentId: 2, phone: '0400 000 002', paid: true },
  { id: 3, courseId: 2, studentId: 2, phone: '0400 000 002', paid: false },
];

const app = express();
app.use(express.json());

// 登录先用一张假名牌：请求头里写谁就是谁。只在这个练习里这样。
app.use((req, res, next) => {
  req.person = people.find((item) => item.name === req.get('X-User'));
  if (!req.person) {
    res.status(401).json({ error: '先登录' });
    return;
  }
  next();
});

app.get('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (!signup) {
    res.status(404).json({ error: '没有这条报名' });
    return;
  }
  res.json(signup);
});

app.patch('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (!signup) {
    res.status(404).json({ error: '没有这条报名' });
    return;
  }
  Object.assign(signup, req.body);
  res.json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了，端口 ' + port);
});
```

`as.js`，换着身份来问：

```js
// 用法：node as.js lin GET 1      node as.js lin PATCH 1 '{"phone":"0400 000 009"}'
const [who, method, id, body] = process.argv.slice(2);
const res = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/signups/' + id, {
  method,
  headers: { 'X-User': who, 'Content-Type': 'application/json' },
  body,
});
console.log(who, method, id, res.status, await res.text());
```

一个终端运行 `node --watch owner.js`，存盘会重开，数据也复原。看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口：两个终端都先敲 `export PORT=3005`。另一个终端敲 `node as.js lin GET 1`，意思是 lin 来看 1 号报名。Windows 上在 Git Bash 里敲，单引号才照着用。

四个人：`lin` 和 `ya` 是学生，`he` 教英语，`qiao` 教数学。1 号和 2 号报的是英语，3 号报的是数学；1 号是 lin 的，2 号、3 号是 ya 的。

### 跳过小题

1. （第 1 步）接口已经查了登录，为什么还是漏？
2. （第 2 步）打开别人的病历，接口回“你没有权限看 305 号”，漏了什么？
3. （第 3 步）合同的下载地址是一长串随机的字，有人把它转到了群里，点开就该给吗？

### 学完能做到

- 每次取一条数据，都查它和这个人有没有关系。
- 只收允许改的那几项。
- 把规矩写在一个地方，并且测“不行”的那几种。

### 不讲

登录怎么做、按角色分的权限（“认证和授权”讲过）、数据库自带的行级权限、分享给别人。

### 依据

[OWASP：对象级授权失效](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)、[OWASP：防止越权取数据](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)、[OWASP：批量赋值](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `lin` 看 2 号，再把 2 号的电话改掉；然后改自己的 1 号，交 `{"paid":true,"studentId":2}` | 三件不该成的事都成了：看到 ya 的电话，改了它，还把自己的变成“已付款”、归到了 ya 名下 |
| 2 | 先写规矩：学生只能看和改自己的；老师能看自己教的那门，不能改；写成一个函数 `may(person, action, signup)`，看和改两条接口都用它；不行的回 404 | `lin GET 2` 和 `lin GET 9` 一模一样，都是 404；`he GET 2` 是 200，`he GET 3` 是 404，`he PATCH 2` 是 404；`lin GET 1` 还是 200 |
| 3 | 改的时候只收 `phone`，多交别的就回 400，说清只能改什么 | `{"phone":"0400 000 009"}` 是 200；`{"paid":true}` 是 400；`{}`、`{"phone":""}` 和 `{"phone":"  "}` 也是 400；再看 1 号，还是没付款，电话也还在 |
| 4 | 写 `owner.test.js`，用 `node --test` 测 `may`：至少四条“不行”，两条“行”；再故意把 `may` 里的一个条件删掉 | 先全绿；删掉以后，至少一条变红；改回来又全绿 |

### 每步怎么带（只给 AI 看）

只在这个练习里试。提醒他：在别人的网站上改编号去看，哪怕只是好奇，也可能违法。

**第 1 步**
- 命令：`node as.js lin GET 2`；`node as.js lin PATCH 2 '{"phone":"0000"}'`；`node as.js lin PATCH 1 '{"paid":true,"studentId":2}'`。
- 必讲：没登录的人进不来，这一道是好的。漏的是“这一条是不是他的”。
- 过关前问：页面上根本没有 2 号的链接，他怎么找到的？
- 参考答案：编号是 1、2、3，数一下就到了。

**第 2 步**
- 提示：① 自己的：`signup.studentId === person.id`，而且 `action` 是 `'read'` 或 `'edit'`。 ② 老师的：先从 `courses` 里找到这门，看 `teacherId`，而且 `action === 'read'`。上面都没说行的，最后一句 `return false`。 ③ 再写一个 `findFor(person, action, id)`：找到了而且 `may` 说行，才交出来，不然就是没找到。两条接口都用它，404 那几行不用改。
- `may` 和 `findFor` 用到的 `req.person`，是服务器认出来的，不从 `req.body` 里拿。
- 必讲：一样的 404，他分不清是没有，还是不是他的。
- 过关前问：为什么不只写 `person.role === 'teacher'`？
- 参考答案：那样 qiao 老师也能看英语的名单。要看的是他和这一条的关系，不是他是什么人。

**第 3 步**
- 提示：① 单子写成 `['phone']`，用 `Object.keys(req.body ?? {})` 找出单子以外的。 ② `Object.assign(signup, req.body)` 换成 `signup.phone = req.body.phone`。 ③ `phone` 一定要有，是文字，`trim()` 以后不能是空的，不然也是 400。只查“有没有多交”，交一个 `{}` 就过了，电话被改成 `undefined`。
- 必讲：不写“不许改 `paid`”，写“只许改 `phone`”。以后多一个字段，忘了处理，也是改不了。
- 过关前问：多交的，悄悄丢掉，不回 400，行不行？
- 参考答案：也安全。只是前端写错了字段名，会以为改好了。

**第 4 步**
- 提示：① 把 `may` 和 `courses` 搬到 `rules.js`，用 `export`，`owner.js` 从那里 `import`。直接 `import` `owner.js`，会把服务器也开起来。 ② `import test from 'node:test'; import assert from 'node:assert/strict';`。 ③ 用几个普通对象当人和报名，不用开服务器。
- 四条“不行”，参考：lin 看 2 号，he 看 3 号，he 改 2 号，lin 对自己的 1 号做 `'delete'`，这件事规矩里还没写。两条“行”：lin 改 1 号，he 看 2 号。
- 删掉 `action === 'read' &&`，“he 改 2 号”应该变红。
- 过关前问：新加一条 `DELETE /signups/:id`，怎么保证不忘？
- 参考答案：也从 `findFor` 拿，不直接去 `signups` 里找。`may` 没听说过 `delete`，谁来都是不行，要开就在规矩里写明白。看代码时搜 `signups.find`，应该只有一处。

### 跳过小题的答案（只给 AI 看）

1. 登录只说明他是谁，没有查这一条是不是他的。
2. 等于告诉他真有 305 号。回 404，就分不清是没有，还是不是他的。
3. 不该，还要查来的人是谁、能不能看。难猜不等于锁上。

### 常见错误（只给 AI 看）

- 只在页面上藏掉别人的，接口还是给。
- 看的接口查了，改和删的忘了；单条的查了，导出和列表忘了。
- 相信请求里的 `studentId`，拿它当“我是谁”。
- 用“不许改”的单子，漏了新加的字段。

### 讲清楚

1. 同事说：“我们用的是 UUID，猜不到的，不用查。”你怎么回？
2. 英文试一句：How do you stop users from seeing each other's data?

答案要点（只给 AI 看）：

1. 难猜是好事，可链接会被转发、截图、留在日志里。拿到的人就进来了。服务器还是要看这一条是不是他的。
2. Every time I load a record, I check that it belongs to the signed-in user, or that they have a reason to see it. The user ID comes from the session, not from the request. If it isn't theirs, I return 404.

### 下一个主题

XSS、CSRF 和 SQL 注入：规矩都写对了，还有人从表单里塞东西进来。
