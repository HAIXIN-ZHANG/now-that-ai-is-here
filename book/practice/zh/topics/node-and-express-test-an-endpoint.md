---
name: 测一个接口
line: 只剩一个位子，两个人都收到了“报上了”。
need: 用 Express 写过路由，会用 `fetch` 和 `await`
time: 约 45 分钟
out: 三条敲一句命令就能重跑的测试，满了的那种也看住了
where: signup-api
checked: 2026-12-27
---
## 主题 · 测一个接口

### 开始前问

1. 改完一个接口，你平时怎么知道以前好好的那些没有被弄坏？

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

`seats.js`：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 3, name: '物理', left: 1 },
];

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (course.left < 0) {
    res.status(409).json({ error: '满了' });
    return;
  }
  course.left -= 1;
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/courses');
});
```

`seats.test.js`，一条已经写好的测试：

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import './seats.js';

test('看得到两门课', async () => {
  const response = await fetch('http://127.0.0.1:3000/courses');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 2);
});
```

运行接口是 `node seats.js`，跑测试是 `node --test seats.test.js`。不用装别的包，Node.js 自带。跑测试前，先把 `node seats.js` 停掉。

### 跳过小题

1. （第 2 步）`listen(0)` 里的 0 是什么意思？
2. （第 3 步）两条测试用同一份名额，会有什么麻烦？
3. （第 4 步）测试一写好就通过了，怎么知道它真的有用？

### 学完能做到

- 让测试自己开一个临时的服务器，用完就关。
- 给一条规矩写测试，先看它红，再改到绿。

### 不讲

页面上的测试（前端测试那一组讲）、连真数据库的测试、自动在 GitHub 上跑。

### 依据

[Node.js：自带的测试](https://nodejs.org/learn/test-runner/introduction)、[Node.js 24：node:test](https://nodejs.org/docs/latest-v24.x/api/test.html)、[Node.js 24：assert](https://nodejs.org/docs/latest-v24.x/api/assert.html)、[Node.js 24：listen](https://nodejs.org/docs/latest-v24.x/api/net.html#serverlistenport-host-backlog-callback)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开着 `node seats.js`，给物理（编号 3，只剩 1 位）报两次名；停掉，再跑一次那条现成的测试 | 两次都是 201，第二次剩 `-1`；测试打了勾，命令却一直不结束，按 Ctrl 加 C 才停 |
| 2 | 把 `seats.js` 改成只交出一个 `createApp`，不自己开门；开门的搬到新文件 `seats-start.js`；测试里自己开、自己关 | 测试通过，自己就结束了；`node seats-start.js` 照样打得开 |
| 3 | 加一条测试：英语课报一位，是 201，还剩 2；再把两条测试的先后对调 | 两条都绿，对调以后还是绿 |
| 4 | 加一条测试：最后一位报走以后，下一个人是 409，名额还是 0；先看它红，再改接口 | 改之前看到 `201 !== 409`；改之后三条全绿；说得出改了哪一个符号 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先当一回客人，再当一回测试的人。报名用这一句：`curl -i -H 'Content-Type: application/json' -d '{"courseId":3}' http://localhost:3000/signups`。
- 必讲：手动试，很容易只试“正常的”，漏掉“刚好满了”。写成测试，每次都会替你试一遍。那条测试不结束，是因为 `import './seats.js'` 顺手把服务器开了，没有人去关。
- 提示：① 第二次报名前，名额是几？ ② 测试那边打勾以后，终端回到等你敲命令的样子了吗？ ③ `seats.js` 的哪一段是在“开门”？
- 过关前问：AI 说加上 `--test-force-exit` 就会结束。要不要这样改？
- 参考答案：先不要。它只是强行关掉，没关的服务器还是没关，端口也还是写死的 3000，和开着的网站会撞。

**第 2 步**
- 先讲：把“这个网站是什么样”和“在哪个门口开张”分开。
- 必讲：`createApp()` 每叫一次，给一个新的，名额也是新的。测试里用 `listen(0)`，0 是请电脑挑一个空着的端口，开好以后从 `server.address().port` 看是几。
- 这一小段是新写法，给他看样子：

  ```js
  import { once } from 'node:events';

  async function open(t) {
    const server = createApp().listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => server.close());
    return 'http://127.0.0.1:' + server.address().port;
  }
  ```

  `once` 是等它开好；`t.after` 是这条测试完了，不管成没成都会做。测试那边写成 `async (t) => { const url = await open(t); … }`。
- 提示：① 课程名单要搬进 `createApp` 里面，不然还是大家共用一份。 ② 函数最后 `return app;`。 ③ `seats-start.js` 只有两件事：引入，`listen`。
- 过关前问：课程名单要是留在 `createApp` 外面，会怎样？
- 参考答案：前一条测试报走的位子，后一条也少了。先后一换，结果就变。

**第 3 步**
- 先讲：一条测试说一件事，名字写成一句话，红的时候一看就知道坏了什么。
- 只说要求，不给写法；`fetch` 的 `POST` 忘了怎么写，再给他看一个别的地址的例子。
- 提示：① `method`、`headers`、`body` 三样。 ② `body` 要先用 `JSON.stringify`。 ③ 比数字用 `assert.equal`，比对象用 `assert.deepEqual`。
- 过关前问：为什么除了看剩几位，还要看状态码？
- 参考答案：前端靠它判断成没成。内容对，状态码错，页面还是会说错话。

**第 4 步**
- 先讲：先写测试，先不改接口。它应该是红的，红了才说明它看得见这个毛病。
- 必讲：`201 !== 409`，左边是真的结果，右边是你要的。
- 提示：① 同一个 `url` 上报两次。 ② 第二次之后，再问一次 `/courses`，看名额。 ③ 改接口时，想一想剩 0 位的时候，那个 `if` 成立吗？
- 过关前问：三条都绿了，能说这个接口没有毛病吗？
- 参考答案：不能，只说明这三件事是对的。比如没有的课，现在会 500，还没有人看着。

### 跳过小题的答案（只给 AI 看）

1. 请电脑挑一个空着的端口。
2. 前一条改过的，会影响后一条，先后一换就可能变红。
3. 故意把接口改坏，或者在修之前先跑，看它会不会红。

### 常见错误（只给 AI 看）

- 忘了 `await`，还没等到结果，测试就结束了，看着像通过。
- 测试里抄一遍接口的算法来比，两边错成一样。直接写该是几。
- 报 `fetch failed`：服务器还没开好就去问，或者端口写死了。

### 讲清楚

1. 同事说：“我手动试过了，不用写测试。”你怎么说？
2. 英文试一句：Why should a test fail before you fix the bug?

答案要点（只给 AI 看）：

1. 今天试过，明天改了别的，还要再试一遍，人会漏。写下来，敲一句就全试了。
2. If it passes before the fix, it isn't really checking the bug. Seeing it fail first proves the test can catch it.

### 下一个主题

优雅地关掉服务器。
