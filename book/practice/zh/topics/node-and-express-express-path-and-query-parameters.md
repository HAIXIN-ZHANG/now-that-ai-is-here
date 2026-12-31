---
name: Express：路径参数和查询参数
line: 明明有第 1 门课，去问它，回来的是一片空白。
need: 用 Express 写过一条路由，会用 `find` 和 `filter`
time: 约 35 分钟
out: 一份能按编号查、能筛出还有位子的课程接口
where: signup-api
checked: 2026-12-27
---
## 讲解

花店里一排铁皮桶，桶身上刷着号。

你说：“三号桶。”老板就走到三号那儿。你又说：“要白的，没开全的。”他弯下腰挑。

头一句说的是哪一桶，后一句说的是怎么挑。少了头一句，他不知道往哪儿走。少了后一句，他随手给你抽一把，也行。

### 问号前面，问号后面

网址里也分这么两截：

```text
/buckets/3?color=白&open=half
```

`/buckets/3` 叫路径，说的是要哪一个。问号后面叫查询参数，说的是怎么挑，一样一对“名字=内容”，中间用 `&` 隔开。

不靠 Express，先看看这张条子怎么拆。存成 `flowers.mjs`：

```js
const note = new URL(
  '/buckets/3?color=白&open=half',
  'http://127.0.0.1',
);

const [, , id] = note.pathname.split('/');
console.log('几号桶：', id);
console.log('颜色：', note.searchParams.get('color'));
console.log('要不要包：', note.searchParams.get('wrap'));
console.log('路上的样子：', note.search);
```

打印出来：

```text
几号桶： 3
颜色： 白
要不要包： null
路上的样子： ?color=%E7%99%BD&open=half
```

没提的那一样，拿到的是空的，不是报错。所以问号后面的东西，永远要想一想，人家没写怎么办。

最后一行里，“白”变成了一串百分号。网址在路上只走英文字母、数字和少数符号，别的先换成这个样子，到了再换回来。浏览器替你换，你在日志里看见，别以为是乱码。

### Express 替你留了个空位

一桶一条路由，写到二十号就疯了。Express 让你在地址里留个空：

```js not-run
app.get('/buckets/:id', (req, res) => {
  console.log(req.params.id, req.query.color);
  res.json({ ok: true });
});
```

冒号后面的 `id` 是给空位起的名字。来的人填了什么，就到 `req.params.id` 里去拿。问号后面的，Express 收在 `req.query` 里。

空位不挑人。`/buckets/3` 填得进去，`/buckets/abc` 也填得进去，它不会替你问一句“有这桶吗”。

### 条子上写的，都是字

桶上刷着 3，你脑子里想的是数目。可网址是一张纸条，写在上面的，全是字。

```js
const id = '3';
console.log(id + 1);
console.log(typeof id, typeof Number(id));
```

打印出来：

```text
31
string number
```

三号桶的下一桶，成了三十一号。

麻烦在于打印出来，字的 3 和数的 3，看着一模一样。拿它去跟你那份名单上的编号对，会碰到什么，练习一上来就是这个。

`true` 和 `false` 也一样，写在条子上，就是四个字母和五个字母。

### 往条子上写，也要当心

反过来，你的代码要拼一个网址去问别人，别拿加号直接接。颜色要是写着“红&白”，那个 `&` 会被当成隔断，后半截就丢了。

存成 `write-note.mjs`：

```js
const mix = '红&白';

const glued = new URL('http://127.0.0.1/?color=' + mix);
console.log(glued.searchParams.get('color'));

const safe = new URL('http://127.0.0.1/');
safe.searchParams.set('color', mix);
console.log(safe.searchParams.get('color'));
```

打印出来：

```text
红
红&白
```

用 `searchParams.set` 写进去，它会替你包好。

### 放前面还是放后面

| 拿不准的 | 问自己 |
|---|---|
| 编号放哪儿 | 少了它，还知道在问谁吗？不知道，放路径里。 |
| 排序、筛选、第几页 | 不写也答得出来，放问号后面。 |
| 密码、验证码 | 哪儿都别放。网址会留在浏览记录里，也会留在服务器的日志里。 |
| `curl` 一碰到 `&` 就怪怪的 | 终端拿 `&` 另有用处。整条网址用单引号包起来。 |

## 主题 · Express：路径参数和查询参数

### 开始前问

1. `/courses/1` 和 `/courses?open=true`，你觉得各在问什么？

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

用 VS Code 打开这个文件夹，新建 `params.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '物理', left: 1 },
];

const app = express();

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === req.params.id);
  res.json(course);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/courses');
});
```

运行 `node --watch params.js`，改完存盘，它会自己重新运行。再开一个终端敲 `curl -i`。地址里有问号的，整条用单引号包住。

### 跳过小题

1. （第 1 步）`req.params.id` 是数字还是文字？
2. （第 2 步）查不到这门课，该回什么？
3. （第 3 步）`?open=false`，直接写 `if (req.query.open)` 会怎样？
4. （第 4 步）`/courses/count` 会不会被 `/courses/:id` 接走？

### 学完能做到

- 从地址里拿出编号和条件，知道它们都是文字。
- 说得出什么放路径里，什么放问号后面。

### 不讲

分页和排序、检查更复杂的输入（用 Zod 的主题讲）、好几层的地址。

### 依据

[Express：路由](https://expressjs.com/en/guide/routing.html)、[Express 5：request](https://expressjs.com/en/5x/api/request/)、[Express：从 4 到 5 改了什么](https://expressjs.com/en/guide/migrating-5.html)、[MDN：Number](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Number)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 问 `/courses`，再问 `/courses/1`；在路由里打印 `req.params.id` 和它的 `typeof`，找出原因并改好 | 改之前是 200，内容却是空的；改之后回来的是英语课；说得出 `===` 两边各是什么 |
| 2 | 问 `/courses/9` 和 `/courses/abc`，改成查不到就直说 | 两个都是 404 和 `{"error":"没有这门课"}`；`/courses/1` 没变 |
| 3 | 让 `/courses?open=true` 只回还有位子的课；再试 `?open=false`，和什么都不写 | `true` 时是英语和物理；另外两种，三门课都在 |
| 4 | 加一条 `/courses/count`，回 `{ "count": 3 }`。先写在最下面，看会怎样 | 看到过“没有这门课”；改好以后是 3；说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`/courses/:id` 里，冒号后面是一个空位，来的人填什么，就到 `req.params.id` 里。
- 必讲：网址是一串文字，从里面拿出来的也都是文字。`1 === '1'` 不成立，所以 `find` 没找到，返回 `undefined`，Express 就寄出去一份空的。
- 提示：① 打印出来的 `typeof` 是什么？ ② 名单里的 `id` 有没有引号？ ③ 用 `Number(…)` 把一边变成另一边的样子。
- 过关前问：改成两个等号 `==` 也能找到，为什么不这样？
- 参考答案：它会悄悄替你转，转的规则很多，换个地方就想不到会怎样。自己转一次，看得见。

**第 2 步**
- 先讲：状态码是 200，内容却是空的，对方会以为一切正常。
- 必讲：找不到要自己说。先判断，回 404，然后 `return`。
- 提示：① `find` 没找到，返回什么？ ② `res.status(404)` 后面可以接着写 `.json(…)`。 ③ `Number('abc')` 是 `NaN`，它和谁都不相等，正好也找不到。
- 过关前问：漏了 `return` 会怎样？
- 参考答案：接着往下又回一次，报 `Cannot set headers after they are sent`。

**第 3 步**
- 先讲：问号后面的，在 `req.query` 里。
- 必讲：路径说的是“要哪一个”，少了就不知道在问谁；问号后面的是“怎么挑”，不写也能答。
- 只说要求，不给写法。
- 提示：① 先打印 `req.query` 看看。 ② `'false'` 这段文字，放进 `if` 里算真还是假？ ③ 直接和 `'true'` 比。
- 过关前问：有人写了 `?open=true&open=false`，`req.query.open` 会是什么？
- 参考答案：一个数组。所以不能当它一定是文字，拿来就用 `.trim()` 之类的，可能会出错。

**第 4 步**
- 先讲：先写在最下面，问一次，看是谁答的。
- 必讲：`:id` 这个空位什么都接，`count` 也算。Express 从上往下找，写死的地址要放在带空位的前面。
- 提示：① 那句“没有这门课”，是哪条路由说的？ ② 它把 `count` 当成了什么？ ③ 两条换个位置。
- 过关前问：以后有门课的编号就叫 `count`，怎么办？
- 参考答案：两个意思抢一个地址，只能改一个。编号用数字，或者把统计放到别的地址，就不会撞。

### 跳过小题的答案（只给 AI 看）

1. 文字，不管看着多像数字。
2. 404，加一句说明。
3. `'false'` 是一段有内容的文字，算真，正好做反了。
4. 会，如果它写在下面。

### 常见错误（只给 AI 看）

- `curl` 的地址里有 `&`，没用引号包住，后半截被终端当成了别的命令。
- 照 Express 4 的教程写 `/courses/:id?`，表示可有可无。5 里不认问号，要写成 `/courses{/:id}`。
- 把密码、邮箱放进地址里。地址会留在浏览器记录和服务器日志里。

### 讲清楚

1. “查周六上午、还有位子的英语课”，这个地址你会怎么写？为什么？
2. 英文试一句：When do you use a path parameter, and when a query parameter?

答案要点（只给 AI 看）：

1. 答案开放。比如 `/courses?name=…&time=…&open=true`：要的是一批课，后面都是挑的条件，所以放问号后面。
2. A path parameter says which thing I want, like /courses/1. A query parameter filters or adjusts the result, and it is usually optional.

### 下一个主题

读请求体。
