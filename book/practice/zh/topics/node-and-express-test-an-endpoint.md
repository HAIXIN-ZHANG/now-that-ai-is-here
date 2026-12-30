---
name: 测一个接口
line: 只剩一个位子，两个人都收到了“报上了”。
need: 用 Express 写过路由，会用 `fetch` 和 `await`
time: 约 45 分钟
out: 三条敲一句命令就能重跑的测试，满了的那种也看住了
where: signup-api
checked: 2026-12-27
---
## 讲解

搬进新家，天花板上有个烟雾报警器，绿灯一闪一闪，看着挺放心。

中间有个小按钮，写着“测试”。你搬了把椅子上去，按住。

它没响。

### 没响过的，不知道会不会响

那盏绿灯只说明有电。它到底管不管用，要有烟的时候才知道，可谁也不想等到那时候。所以才有那个按钮。

给接口写测试，就是给它安一个按钮。改完代码按一下，几秒钟，不用自己一条条去敲 `curl`。

做一个小报警器。先找一块空地：

```text
$ cd ~
$ mkdir smoke && cd smoke
$ pwd
/Users/lin/smoke
```

看到末尾是 `smoke`，就接着做。说 `File exists` 的，换个名字重来。

报警器，`alarm.mjs`。闻到多少烟，写在网址里，超过上限就响：

```js not-run
import http from 'node:http';

export function createAlarm(limit) {
  return http.createServer((req, res) => {
    const smoke = req.url.slice(1);
    res.end(smoke > limit ? '响' : '不响');
  });
}
```

它只管做一个报警器出来，不自己开门。谁要用，谁来开，测试就能每次拿一个全新的。

### 替它点一把火

`alarm.test.mjs`，两件事，着火了要响，煎个蛋别响：

```js not-run
import { equal } from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createAlarm } from './alarm.mjs';

async function smell(t, smoke) {
  const alarm = createAlarm('50');
  alarm.listen(0, '127.0.0.1');
  await once(alarm, 'listening');
  t.after(() => alarm.close());

  const { port } = alarm.address();
  const url = `http://127.0.0.1:${port}/${smoke}`;
  return (await fetch(url)).text();
}

test('真着火了，会响', async (t) => {
  equal(await smell(t, 80), '响');
});

test('煎个蛋，不响', async (t) => {
  equal(await smell(t, 9), '不响');
});
```

上限写成 `'50'`，带着引号，因为这种数字平常是从环境变量里来的，来的时候就是字。

`node:test` 是 Node.js 自带的，不用装。`listen(0)` 是请电脑挑个空的门牌，`t.after` 里写的，是这一条测完了，把报警器摘下来。

```text
$ node --test alarm.test.mjs
✔ 真着火了，会响 (11ms)
✖ 煎个蛋，不响 (4ms)
  '响' !== '不响'
```

中间还有一堆别的，先找这三行。左边是它真的说了什么，右边是你要它说什么。

### 一个煎蛋，查出一只虫

9 比 50 小，怎么响了？

网址里来的 `9` 是字，条子上来的 `50` 也是字。两个都是字，就照字典那样，一个一个字比，`9` 排在 `5` 后面，所以它“大”。

着火那条一直是对的，`80` 按字典比，也排在 `50` 后面。要是只写了那一条，绿勾打着，你会很放心，直到第一个早晨，全楼被一个煎蛋叫醒。

回到 `alarm.mjs`，把 `res.end` 那一行换成这两行，先转成数字再比：

```js not-run
    const loud = Number(smoke) > Number(limit);
    res.end(loud ? '响' : '不响');
```

再跑一次，两个都是绿的：

```text
$ node --test alarm.test.mjs
✔ 真着火了，会响 (11ms)
✔ 煎个蛋，不响 (4ms)
```

煎蛋那条，你亲眼看它红过，又看它绿了。它是个会响的按钮，这一点你现在有数了。一写出来就是绿的那条呢？你怎么知道它不是坏的？

### 该给谁安按钮

安不了那么多，先挑这几处：

- **平平常常的一次。** 它要是坏了，别的都不用看。
- **刚好在边上的。** 正好五十，一个不剩，头一个，最后一个。虫爱住在门槛底下。
- **该拒绝的。** 不该响的时候不响，跟该响的时候响，一样要紧。
- **上回坏过的。** 修之前先写一条，看它红。

### 按钮自己出毛病

| 看到的 | 多半是 |
|---|---|
| 全绿了，命令却不结束 | 有个服务器开着没人关。 |
| 单跑一条是绿的，一起跑就红 | 两条测试用了同一样东西，前一条动过了。 |
| 有时绿，有时红，代码没改 | 它在赌时间，或者赌运气。去找 `setTimeout` 和随机数。 |
| 为了让它变绿，把右边那个值改了 | 等于把报警器的喇叭剪了。先想清楚，谁说得对。 |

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

1. （第 2 步）测试里写死了 3000 端口，你正好开着网站，会怎样？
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

1. 端口被占了，测试开不起来。写 `listen(0)`，请电脑挑一个空着的。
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
