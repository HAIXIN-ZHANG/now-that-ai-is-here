---
name: 配置和环境变量
line: 服务器开得好好的，第一个人来报名，它才说少了一样东西。
need: 用 Express 写过路由，见过 `process.env`
time: 约 40 分钟
out: 一份开门前就查好的配置，少一样都不让启动
where: signup-api
checked: 2026-12-27
---
## 主题 · 配置和环境变量

### 开始前问

1. 同一份代码，在你电脑上和在网上跑，有哪些东西会不一样？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express zod`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`lin.json`：

```json
{ "courseId": 1, "name": "小林" }
```

`config-app.js`：

```js
import express from 'express';

const signups = [];

const app = express();
app.use(express.json());

app.get('/seats', (req, res) => {
  // 平时 3 位，临时可以加开几位
  res.json({ left: 3 + process.env.EXTRA_SEATS });
});

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  signups.push({ name: req.body.name });
  // 假装去寄确认信，只打印地址
  const mail = new URL('/send', process.env.MAIL_URL);
  console.log('确认信交给', mail.href);
  res.status(201).json({ message: '报上了' });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/seats');
});
```

运行 `node config-app.js`，改了要停掉再运行。它不会真的寄信。再开一个终端，进到同一个文件夹，看位子用 `curl http://localhost:3000/seats`，报名用这一句：

`curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups`

环境变量还没听过的，先花几句话讲：启动程序时交给它的一批“名字=内容”，程序里用 `process.env.名字` 读。更细的在“环境变量是什么”那个主题。

### 跳过小题

1. （第 1 步）没设过的环境变量，读出来是什么？设成 `1`，读出来是数字吗？
2. （第 2 步）少了一项必填的配置，该在什么时候说？
3. （第 3 步）`.env` 和 `.env.example`，哪个提交？

### 学完能做到

- 把所有配置收在一个文件里，启动时查一遍、转好类型。
- 给别人一份样子，让他知道要填什么，又看不到你的密钥。

### 不讲

云上放密钥的服务（AWS 那一组讲）、密钥怎么换、`dotenv` 这个包（Node.js 自带的够用了）。

### 依据

[Node.js：读环境变量](https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs)、[Node.js 24：--env-file](https://nodejs.org/docs/latest-v24.x/api/cli.html#--env-filefile)、[Zod：各种写法](https://zod.dev/api)、[Zod：自己写错误提示](https://zod.dev/error-customization)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 什么都不设就运行：看一次位子，报一次名，再看 `/signups`；停掉，前面加上 `EXTRA_SEATS=1 MAIL_URL=http://localhost:4000` 再运行，看位子 | 第一次位子是 `null`，报名是 500，名单里却有了小林；第二次位子是 `"31"`；三样各说得出原因 |
| 2 | 新建 `config.js`：只在这里读 `process.env`，查一遍、转好类型；不对就说清是哪一项，不启动 | 什么都不设，它不开门，说出少了 `MAIL_URL`；`EXTRA_SEATS=many` 也不开门；都对时，位子是数字 4 |
| 3 | 把设置写进 `.env`，用 `--env-file` 交进去；写一份 `.env.example` 给别人看；让 Git 不管 `.env` | `node --env-file=.env config-app.js` 开得起来；在前面再加 `PORT=3001`，听的是 3001；`.env.example` 里没有真的值 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先别急着设，看看什么都没有时，它会怎样。写在命令前面的，只交给这一次运行。
- 必讲：没设过，读出来是 `undefined`；设了，读出来永远是文字。`3 + undefined` 不是数，变成 JSON 就是 `null`；`3 + '1'` 是把两段接起来。
- 提示：① `null` 是从哪个加法来的？ ② 报名那条路，先做了什么，后做什么时才坏？ ③ `"31"` 有引号，说明它是什么？
- 过关前问：最麻烦的是三样里的哪一样？
- 参考答案：报名那一样。门开着，看着一切正常，等到真有人来才坏，还只做了一半：名单里有他，他看到的却是出错。

**第 2 步**
- 先讲：缺东西，最好在开门前就说。那时候还没有人受影响，改的人也正看着终端。
- 没用过的，先给他看另一个例子：

  ```js
  import * as z from 'zod';
  const Env = z.object({ TIMEOUT: z.coerce.number('要是数字').default(30), SHOP_URL: z.url('要是一个地址') });
  const result = Env.safeParse(process.env);
  ```

- 必讲：`z.coerce.number()` 先把文字转成数字再查，环境变量都是文字，正好用得上。有合理默认的给默认，比如端口；没有的就必填，不要悄悄编一个。查不过，用 `console.error` 一项一项说清楚，再 `process.exit(1)`，告诉启动它的人这次没成。
- 提示：① 三项各想一下：是数字还是地址？能不能有默认？ ② 每一条 issue 的 `path` 说的是哪一项。 ③ 查好的用 `export const config` 送出去，`config-app.js` 里就不再出现 `process.env`。
- `z.url()` 会放过 `localhost:4000`，因为它以为冒号前面是协议。想只收网址，写 `z.url({ protocol: /^https?$/ })`。
- 过关前问：报错时，把收到的值也打印出来，好不好？
- 参考答案：不好。这里以后会有数据库密码，日志很多人看得到。只说名字和怎么不对。

**第 3 步**
- 先讲：每次都在前面打一长串，太累，也容易漏。写进 `.env`，一行一个。这个文件夹里已经有 `.env` 的，不要覆盖，换个名字，比如 `.env.config`，命令和 `.gitignore` 里也跟着换。
- 必讲：真的值只在 `.env`，它不进 Git；`.env.example` 只写名字和假的样子，它要提交。`.gitignore` 要在第一次提交之前写好，提交过的，删掉文件历史里还有，那样的密钥要当成已经泄漏，换一个新的。
- 提示：① `=` 两边不留空格。 ② `--env-file=.env` 写在文件名的前面。 ③ 报 `.env: not found`，看看是不是在 `signup-api` 里。
- 两边都写了同一项，命令前面的那个算数，文件里的让位。
- 对方要贴 `.env` 给你看，不要收，请他只说有哪几个名字。
- 过关前问：前端项目里也有 `.env`，密码能放那里吗？
- 参考答案：不能。会用到页面上的，最后都会送进浏览器，谁都看得到。密码只放在服务器这边。

### 跳过小题的答案（只给 AI 看）

1. `undefined`；是文字 `'1'`。
2. 启动的时候，开门之前。
3. 提交 `.env.example`。

### 常见错误（只给 AI 看）

- 写 `process.env.DEBUG === true`。读出来的是文字 `'true'`，永远不相等。`'false'` 放进 `if` 里，又算真。
- 代码里到处写 `process.env.某某 ?? '默认'`，同一项在两处有两个默认。
- 改了 `.env` 没变化。它只在启动时读一次，要停掉再运行。

### 讲清楚

1. 新同事拉下代码，跑不起来。你希望他看到什么，才不用来问你？
2. 英文试一句：Why check configuration at startup?

答案要点（只给 AI 看）：

1. 一句清楚的话，说少了哪一项、该是什么样子；旁边有 `.env.example` 可以照着填。
2. So a missing or wrong value stops the app right away, before any user is affected, instead of failing halfway through a request.

### 下一个主题

写日志，带上请求编号。
