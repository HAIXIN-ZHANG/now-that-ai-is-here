---
name: 用 Zod 校验输入
line: 有人报了负三个人，名额反倒变多了。
need: 会读请求体，用 Express 写过 POST
time: 约 40 分钟
out: 一道门，不像样的报名在门口就退回去
where: signup-api
checked: 2026-12-27
---
## 讲解

裁缝铺的桌上压着一叠单子，都是客人自己填的。

腰围那一栏，有人写 76，有人写“二尺三”，有人写“跟去年一样”。还有一位写了 7.6，大概是少看了一格。

剪刀下去，布就回不来了。

### 剪下去才知道

单子是别人写的，写成什么样，你做不了主。代码也不替你着急，拿到什么都往下算。

腰围要放两公分的松量：

```js
const slip = { waist: '76' };
console.log('剪', slip.waist + 2, '公分');
```

打印出来：

```text
剪 762 公分
```

单子上那个 76 带着引号，是两个字，不是数。没有报错，布已经剪了七米多。

网页上的输入框再怎么限制，也只管得住从那个网页来的人。给服务器递单子，不一定要走你的网页。

### 先写一张样子

裁缝后来学乖了，柜台上摆一张填好的样单，来一张，比一张，不像的当场退回去。

Zod 就是帮你写样单的。它要先装，练习里会装，这里先看它怎么说话：

```js not-run
import * as z from 'zod';

const Suit = z.object({
  waist: z.int().min(40).max(200),
  cuff: z.enum(['平脚', '翻边']),
});

const slips = [
  { waist: 76, cuff: '翻边' },
  { waist: '76', cuff: '翻边' },
  { waist: 7.6, cuff: '喇叭' },
];

for (const slip of slips) {
  const result = Suit.safeParse(slip);
  if (result.success) {
    console.log('收下', result.data);
    continue;
  }
  for (const issue of result.error.issues) {
    console.log('退回', issue.path.join('.'), issue.code);
  }
}
```

存成 `measure.mjs`，拿 Zod 4.6 跑出来是这样：

```text
收下 { waist: 76, cuff: '翻边' }
退回 waist invalid_type
退回 waist invalid_type
退回 cuff invalid_value
```

`Suit` 那一段叫 schema，就是样单。从上到下念一遍，像在说话：腰围是整数，四十到两百；裤脚只有两种。

第三张单子一次退回两处，不是改好一处，再告诉你还有一处。来改单子的人，少跑一趟。

### 样单上写的，全是对的样子

再看一眼 `Suit` 那几行，没有一句是“不要什么”。裁缝没有写“不要二尺三”，也没有写“不要跟去年一样”。

为什么不反过来，见着一种坏的，就加一句 `if`？那样好像更省事。先拿那叠单子想一想。

写成一张，还有个好处。这几行放在一个地方，新来的伙计念一遍，就知道这家店收什么样的单子。散在代码各处的 `if`，得跑遍全店去问。

### 查得过，也可能不对

| 碰到的 | 怎么想 |
|---|---|
| 腰围写成 176，也查得过 | 样单说四十到两百，它没错。是他手快多按了个 1。这种得给人看一眼，确认。 |
| 自己的库存里取出来的，要不要查 | 自己写进去的，进门时已经查过，一般不用。别人的系统给的，要查。 |
| 网址里拿来的数字，总说是 `string` | 网址里的都是字。先转再查，Zod 有 `z.coerce.number()`。 |
| 照旧教程写了 `z.string().email()`，编辑器给它画了删除线 | Zod 4 换了写法，直接写 `z.email()`。 |

### 站在门口查，查完用新的那张

查在哪儿也有讲究。放在最前面，剪刀、布、线都还没动。查过了，后面的人就不用一人再问一遍“这个 76 是数吗”。

还有个容易漏的地方。`safeParse` 查完，手上有两张单子，客人原来那张，和 `result.data` 里查过的那张。后面的活，照着哪一张干？

要是客人在单子底下，自己添了一行“已付款”呢？两张单子上都有这一行吗？练习里交一张试试。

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
2. `parse` 会抛出错误，`safeParse` 返回一个结果，自己看。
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
