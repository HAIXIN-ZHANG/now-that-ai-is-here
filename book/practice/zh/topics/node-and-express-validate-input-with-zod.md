---
name: 用 Zod 校验输入
line: 有人报了负三个人，名额反倒变多了。
need: 会读请求体，用 Express 写过 POST
time: 约 40 分钟
out: 一道门，不像样的报名在门口就退回去
where: signup-api
checked: 2026-12-27
---
## 主题 · 用 Zod 校验输入

### 开始前问

1. 网页上的人数框只能选 1 到 4。服务器还会收到 `-3` 吗？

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

用 VS Code 打开这个文件夹，新建三个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`good.json`：

```json
{ "courseId": 1, "name": "小林", "people": 2 }
```

`bad.json`：

```json
{ "courseId": 1, "people": "-3", "paid": true }
```

`validate.js`：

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

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  if (req.body.people > course.left) {
    res.status(409).json({ error: '位子不够' });
    return;
  }
  course.left -= req.body.people;
  signups.push({ id: signups.length + 1, ...req.body });
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/signups');
});
```

运行 `node --watch validate.js`，改完存盘，它会自己重新运行，名单和名额也回到开头。再开一个终端，进到同一个文件夹，用这一句报名，换文件名就换了内容：

`curl -i -H 'Content-Type: application/json' -d @bad.json http://localhost:3000/signups`

### 跳过小题

1. （第 1 步）网页上已经查过了，服务器为什么还要查？
2. （第 2 步）`parse` 和 `safeParse`，不对的时候各会怎样？
3. （第 4 步）多交了一个 `paid`，`z.object` 默认怎么处理？

### 学完能做到

- 把“什么样的报名才收”写成一份 schema，在进门处查一次。
- 告诉对方哪一项不对，之后只用查过的那一份。

### 不讲

Zod 的全部写法、把前后端的检查合成一份、统一的错误返回（下一个主题讲）。

### 依据

[Zod：基本用法](https://zod.dev/basics)、[Zod：各种写法](https://zod.dev/api)、[Zod：自己写错误提示](https://zod.dev/error-customization)、[Express 5：request](https://expressjs.com/en/5x/api/request/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先交 `bad.json`，再看 `/signups` | 回的是 201，英语课从 3 位变成了 6 位；名单里这一条，指得出三处不该有的样子 |
| 2 | 写一份 schema：课程编号是整数，名字去掉两头空格后不能是空的，人数是 1 到 4 的整数；用 `safeParse` 查，不对就回 400 | `bad.json` 是 400，名单还是空的；`good.json` 是 201，还剩 1 位 |
| 3 | 400 里说清哪一项不对、怎么改，用中文 | 交 `bad.json`，看到 `name` 和 `people` 各一句话 |
| 4 | 给 `good.json` 加上 `"paid": true` 再交，看名单；再改成只用查过的那一份 | 改之前名单里有 `paid`，改之后没有；代码里查完以后，不再出现 `req.body` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：谁都可以绕过网页，像你现在这样，用 `curl` 想交什么就交什么。
- 必讲：`3 - '-3'` 是 6，JavaScript 悄悄把文字转成了数字。没有报错，数据却已经坏了，这比报错更糟。
- 提示：① 三处：少了什么，哪一样带着引号，多了什么？ ② `'-3' > 3` 成立吗？ ③ 为什么“位子不够”没拦住？
- 过关前问：在代码里补一句“人数小于 1 就退回”，够不够？
- 参考答案：只挡住这一种。名字是空的、人数是 1.5、整个没交，每样都要再想一遍。不如把“什么样才对”写清楚，别的都不收。

**第 2 步**
- 先讲：Zod 让你写一份“样子”，叫 schema，再拿数据来比。
- 没用过的，先给他看另一个例子：

  ```js
  import * as z from 'zod';
  const Book = z.object({ title: z.string().min(1), pages: z.int().min(1) });
  const result = Book.safeParse(data);
  ```

- 必讲：`safeParse` 不抛错，`result.success` 说对不对。对的在 `result.data`，不对的在 `result.error`。`parse` 是不对就直接抛错。
- 提示：① 去掉空格用 `.trim()`，写在 `.min(1)` 的前面。 ② 检查放在路由的第一步，找课程之前。 ③ 不对就回 400，然后 `return`。
- 过关前问：什么都不交，连 `Content-Type` 也没有，现在会怎样？
- 参考答案：也是 400。`req.body` 是 `undefined`，不是一个对象，schema 一样不收。

**第 3 步**
- 先讲：只说“不对”，对方要猜。先打印 `result.error.issues`，看看里面有什么。
- 必讲：每一条 issue 有 `path`，说是哪一项，还有 `message`，说怎么不对。话可以自己写：`z.int('页数要是整数').min(1, '至少 1 页')`。
- 提示：① 用 `map`，每条只拿两样。 ② `path` 是数组，用 `join('.')` 连起来。 ③ `name` 根本没交，和交了空的，是两种不对，两处都要写话。
- 什么都没交，或者漏了 `Content-Type`，`req.body` 是 `undefined`：只有一条 issue，`path` 是空的，话还是英文 `Invalid input: expected object, received undefined`。他试到了，就告诉他，给整个对象的话写在 `z.object` 的第二个位置：`z.object({ … }, '请用 JSON 交一份报名')`。
- 过关前问：把 `issues` 原样寄出去，有什么不好？
- 参考答案：那是 Zod 自己的样子，前端会照着它写。哪天换了工具，两边都要改。

**第 4 步**
- 先讲：先看名单里多了什么，再想它是从哪一句进来的。
- 必讲：`z.object` 默认会把没写进去的项悄悄去掉，但只在 `result.data` 里去掉，`req.body` 还是原样。查完还用 `req.body`，等于白查。
- 提示：① 哪一句把整个 `req.body` 倒进了名单？ ② 查完后写 `const signup = result.data;`，下面都用它。 ③ 用编辑器搜一下 `req.body`，应该只剩一处。
- 过关前问：想让多交的也算不对，怎么办？
- 参考答案：用 `z.strictObject`。

### 跳过小题的答案（只给 AI 看）

1. 网页可以绕过，直接发请求就行。网页上查是为了方便人，服务器查才算数。
2. `parse` 会抛出错误，`safeParse` 给回一个结果，自己看。
3. 从查过的那一份里去掉，不报错。

### 常见错误（只给 AI 看）

- 把“位子够不够”也写进 schema。那要看现在还剩几位，是业务的规矩，查完样子再看。
- 见到文字就用 `z.coerce.number()` 转。JSON 里本来分得清数字和文字，交错了就该退回；地址里拿来的，才需要转。
- 照旧教程写 `z.string().email()`。Zod 4 里建议直接写 `z.email()`。

### 讲清楚

1. 前端用了一样的检查，后端能不能省掉？
2. 英文试一句：What do you do after safeParse succeeds?

答案要点（只给 AI 看）：

1. 不能。前端的检查谁都能绕过，而且两边不一定同时更新。
2. I use result.data, not the original body. It has only the fields in my schema, already checked and trimmed.

### 下一个主题

统一的错误返回。
