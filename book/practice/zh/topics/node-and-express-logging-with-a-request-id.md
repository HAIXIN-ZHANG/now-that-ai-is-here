---
name: 写日志，带上请求编号
line: 两个人同时报名，有一个没成。日志里六句话，分不清哪句是谁的。
need: 写过 Express 中间件，会用 `await`
time: 约 40 分钟
out: 拿着一个编号，就能找出那一次请求的全部经过
where: signup-api
checked: 2026-12-27
---
## 讲解

体检，抽血窗口。护士抽完一管，撕一张条码贴上去，放进架子。

架子上已经插了四十管，颜色一模一样。

要是她抽完了才想起来贴呢？

### 四十管血，长得都一样

服务器同时招呼很多人，每个人的事都分好几步，步和步之间要等。于是打印出来的话，是大家穿插着说的。存成 `tubes.mjs`：

```js
import { setTimeout as wait } from 'node:timers/promises';

async function check(sugar, minutes) {
  console.log('抽好了');
  await wait(minutes);
  console.log('化验完了');
  if (sugar > 7) console.log('血糖偏高');
}

await Promise.all([check(5, 40), check(9, 10), check(6, 80)]);
```

打印出来：

```text
抽好了
抽好了
抽好了
化验完了
血糖偏高
化验完了
化验完了
```

有人血糖偏高。是谁？

看着像是头一个化验完的，可这只是碰巧挨着。中间再插进来一个人，就说不准了。你手上这几句，每一句都是真的，凑在一起却没有用。

### 进门先贴条码

一个人一进门，就给他一个号，后面不管走到哪一步，说话都先报这个号。存成 `tagged.mjs`：

```js
import { setTimeout as wait } from 'node:timers/promises';

let last = 0;
async function check(sugar, minutes) {
  last += 1;
  const tag = 'A' + last;
  const log = (words) => console.log(tag, words);

  log('抽好了');
  await wait(minutes);
  log('化验完了');
  if (sugar > 7) log('血糖偏高');
}

await Promise.all([check(5, 40), check(9, 10), check(6, 80)]);
```

打印出来：

```text
A1 抽好了
A2 抽好了
A3 抽好了
A2 化验完了
A2 血糖偏高
A1 化验完了
A3 化验完了
```

话还是穿插着的，这没法改，也不用改。拿着 A2 去挑，它的三句就齐了。

这里的 `log` 是每个人进门时现做的一个，号已经捏在里面，后面说话不用再想着报。每句都靠自己记得写号，忙起来准会漏。

写服务器的时候，这叫请求编号（request ID）。`A1`、`A2` 这样数下去，服务器一重启又从头来，会撞。真用的时候，让 Node.js 随机给一长串，几乎撞不上。

### 号贴在哪一步

条码是抽血的时候贴的，不是化验完再贴。

代码里该在哪一步发号，照这个想：有的人连门都没进来，单子就填坏了，被退了回去。他后来打电话问，你也得查得到。

号还要抄一份给他本人。他拿着，有什么用？

### 管子上写什么

条码底下，留了一小块地方写字。写多了，来来往往的人都看得见；写少了，出事的时候没得查。

| 写 | 别写 |
|---|---|
| 几点，走到哪一步 | 密码、密钥、cookie |
| 成没成，为什么没成 | 整份请求的内容，原样倒出来 |
| 花了多久 | 电话、住址、身份证号 |

拿不准的，想想这架管子要放半年，路过的人都能拿起来看。

要是日志多到得让程序帮你挑，就别写成一句顺口的话，写成一行一个 JSON，每样东西有自己的格子。`grep` 好用，别的工具也认。

### 翻架子的时候

| 看到的 | 先想 |
|---|---|
| 只有“失败了”三个字 | 有人把错误的原因吃掉了。去写这句话的地方，把原因也写上。 |
| 有开头，没有结尾 | 他走到一半停住了。看最后一句说到哪儿，下一步在等什么。 |
| 有的句子有号，有的没有 | 没号的那几句，没从那个捏着号的 `log` 走。 |
| 一天几百万句，找什么都慢 | 每一步都喊，等于没喊。留下要紧的。 |

## 主题 · 写日志，带上请求编号

### 开始前问

1. 有人说“我刚才报名没成”，你手上只有服务器打印过的几百行。你会找什么？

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

用 VS Code 打开这个文件夹，新建三个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`lin.json`，小林报英语：

```json
{ "courseId": 1, "name": "小林" }
```

`zhou.json`，小周报数学：

```json
{ "courseId": 2, "name": "小周" }
```

`logs.js`，数学课的确认信故意寄不出去：

```js
import express from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

const signups = [];

const app = express();
app.use(express.json());

async function sendMail(courseId) {
  await sleep(500);
  // 数学课的信，故意寄不出去
  if (courseId === 2) throw new Error('寄信的服务没有回应');
}

app.post('/signups', async (req, res) => {
  console.log('收到报名');
  await sleep(200);
  signups.push(req.body);
  console.log('记进名单');
  try {
    await sendMail(req.body.courseId);
    console.log('确认信寄了');
    res.status(201).json({ message: '报上了' });
  } catch (error) {
    console.log('确认信没寄出去', error.message);
    res.status(500).json({ error: '报名记下了，确认信没寄出去' });
  }
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/signups');
});
```

运行 `node logs.js`，改了要停掉再运行。再开一个终端，进到同一个文件夹，让两个人同时报名，整段一起贴：

```bash
curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups &
curl -i -H 'Content-Type: application/json' -d @zhou.json http://localhost:3000/signups &
wait
```

每句最后的 `&` 是“不等它做完，先去下一句”，`wait` 是等两个都做完。中间冒出来的几行编号和 `done`，是终端自己说的，不用管。

### 跳过小题

1. （第 1 步）两个请求的日志，为什么会混在一起？
2. （第 2 步）编号该在哪里发，一次请求发几个？
3. （第 3 步）名字、邮箱、密码，哪些能写进日志？

### 学完能做到

- 给每次请求一个编号，让它的每一句日志都带着。
- 写出找得到、又不泄露别人信息的日志。

### 不讲

专门写日志的包（像 pino）、把日志送到别处保存、好几个服务之间怎么传编号。

### 依据

[Node.js 24：randomUUID](https://nodejs.org/docs/latest-v24.x/api/crypto.html#cryptorandomuuidoptions)、[Node.js 24：回答写完时的 finish](https://nodejs.org/docs/latest-v24.x/api/http.html#event-finish)、[Express：写中间件](https://expressjs.com/en/guide/writing-middleware.html)、[OWASP：日志里该写和不该写的](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让两个人同时报名，把服务器打印的几句抄下来，每句后面写上是谁的 | 看得出有一个人的信没寄出去；说得出“记进名单”那两句，凭什么分不清是谁的 |
| 2 | 写一个中间件，给每次请求一个编号，用 `X-Request-Id` 告诉对方；后面每句日志都带上它 | 两个回答里各有一个不同的编号；拿小周的编号，在终端里找得齐他那几句 |
| 3 | 每句日志改成一行 JSON：时间、`level`、编号、说了什么；回答写完时再记一句方法、路径、状态码和用了多久 | 没寄成的那句 `level` 是 `error`；`/abc` 这种没有的地址，也有一句 404；哪一句里都没有名字 |
| 4 | 让日志同时存进 `signup.log`，再报一次；假装小周只给了你编号，用 `grep` 找 | 只出来他那一次的几句；照着说得出：名单记上了没有，信寄了没有 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先抄，再猜，猜不出来的写“不知道”。
- 必讲：碰到 `await`，服务器就先去接别人，所以两个人的事是穿插着做的。只有一个人用的时候看不出来，人一多就乱了。
- 提示：① 哪一句能确定是小周的？凭什么？ ② 两句“记进名单”有哪个字不一样吗？ ③ 要是同时有一百个人呢？
- 过关前问：在每句里都写上名字，不就分清了？
- 参考答案：同一个人可能点两次，还是分不清是哪一次。名字也是别人的信息，日志很多人看得到，存得又久。

**第 2 步**
- 先讲：像取号，进门先拿一张，后面每一步都报号。
- 必讲：编号用 `randomUUID()`，从 `node:crypto` 引入。发号的中间件放在最上面，连 `express.json()` 也排在它后面，这样内容读不懂的请求也有号。
- 提示：① 编号放在哪，后面的路由才拿得到？`req` 会一路传下去。 ② 告诉对方用 `res.set('X-Request-Id', …)`。 ③ 每句都要自己拼编号，太啰嗦，可以在 `req` 上放一个 `req.log`，它替你带上。
- 过关前问：为什么要把编号告诉对方？
- 参考答案：他来说“没成”时，把编号给你，你就直接找到那一次，不用问几点几分。

**第 3 步**
- 先讲：给人看的一句话，机器不好挑。改成一行一个 JSON，以后按哪一项找都行。
- 没用过的，先给他看写法：`res.on('finish', () => { … })`，回答写完的时候会叫它。
- 必讲：该写的：什么时候、哪一次、做到哪、成没成、为什么。不该写的：密码、密钥、cookie、整个 `req.body`。
- 提示：① 时间用 `new Date().toISOString()`。 ② 一进门先记下 `Date.now()`，写完时再减。 ③ 课程编号能写，名字不写。
- 过关前问：为什么要记“用了多久”？
- 参考答案：有人说慢，你翻得到是哪个地址、从什么时候开始慢的。

**第 4 步**
- 先讲：先敲 `ls`，已经有 `signup.log` 的换个名字，下面这句会把旧的盖掉。停掉服务器，改用 `node logs.js | tee signup.log` 运行：`tee` 是一边显示，一边存进文件。
- 没用过的，先给他看写法：`grep '要找的字' 文件名`，只留下有这几个字的行。
- 必讲：先看 `error` 那句说了什么，再顺着编号往前看，它之前做成了哪些。
- 提示：① 编号在回答的头里，`curl -i` 看得到。 ② 只复制编号，不带前后的空格。 ③ 名单记上了，信没寄，这时候该让他重新报一次吗？
- 过关前问：这份 `signup.log` 要不要提交到 Git？
- 参考答案：不要，写进 `.gitignore`。它一直变，也可能带着不该公开的东西。

### 跳过小题的答案（只给 AI 看）

1. 一个在等的时候，另一个在做，两边的话就穿插了。
2. 最上面的中间件里，一次请求一个。
3. 都不写。要分是哪一次，用请求编号；要分是谁，用不公开的用户编号。

### 常见错误（只给 AI 看）

- 编号写成文件最外面的一个变量，下一个请求一来就换掉了，全都带着别人的号。
- 用自己加一的数字当编号。重新运行又从 1 开始，和旧日志对不上。
- 日志里自己没写名字，名字还是进去了。JSON 写坏时，Express 默认会把整个错误打印出来，里面带着原来交的内容。“统一的错误返回”那种写法，不把它打出来，就没有这个问题。
- 出错只写 `error.message`，不写在做什么，看到也不知道从哪查起。

### 讲清楚

1. 小周发来一个编号，说“我没报上”。你怎么查，怎么回他？
2. 英文试一句：What is a request ID for?

答案要点（只给 AI 看）：

1. 拿编号找出那一次：名单已经记上了，只是确认信没寄。告诉他位子在，不用再报，信会补。
2. It ties together every log line from one request, so when a user reports a problem I can find exactly what happened.

### 下一个主题

测一个接口。
