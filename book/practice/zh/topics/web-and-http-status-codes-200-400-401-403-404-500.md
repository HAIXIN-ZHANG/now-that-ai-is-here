---
name: 状态码：200、400、401、403、404、500
line: 页面说“成功”，其实什么也没存上。
need: 会用 `curl` 发请求，会写 `if`
time: 约 30 分钟
out: 一个出错时说得清是谁的问题的小服务器
checked: 2026-12-25
---
## 主题 · 状态码：200、400、401、403、404、500

### 开始前问

1. 除了 404，你还见过哪些数字？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`server.mjs`：

```js
import { createServer } from 'node:http';

const courses = [
  { id: 1, name: '英语', teacher: { name: '王老师' } },
  { id: 2, name: '数学' },
];

function reply(response, status, message) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end(message + '\n');
}

const server = createServer((request, response) => {
  const user = request.headers['x-user'];
  const id = Number(request.url.split('/')[2]);
  const course = courses.find((item) => item.id === id);
  if (!course) {
    return reply(response, 200, '出错了');
  }
  reply(response, 200, course.name + '，' + course.teacher.name);
});

server.listen(3000, () => console.log('开了：http://localhost:3000/courses/1'));
```

运行：`node server.mjs`，让它开着，再开一个终端敲命令。改了代码要停掉再运行。

真正的网站用登录来认人。这里为了练习，请求头 `x-user` 里写了谁，就当是谁。

### 跳过小题

1. （第 1 步）4 开头和 5 开头，大概各是谁的问题？
2. （第 2 步）没登录，和登录了但不让看，各用哪个？
3. （第 3 步）代码自己出错时，该把报错原文发给用户吗？

### 学完能做到

- 按“谁的问题、下一步该怎么办”选出状态码。
- 出了错，不再回 200。

### 不讲

重定向（3 开头）、409 和 422 这些更细的、怎么做登录。

### 依据

[MDN：HTTP 响应状态码](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找出“出错了却回 200”的地方，改成对的：编号不是数字的回 400，没有这门课的回 404 | `/courses/1` 是 200，`/courses/abc` 是 400，`/courses/9` 是 404 |
| 2 | 加一条规矩：没说自己是谁的回 401，名字不是 `teacher` 的回 403 | 三种人各试一次，数字都对 |
| 3 | 让数学这门课也打得开；再把代码包起来，万一出错就回 500，不让服务器停掉 | 先见过服务器崩掉的样子；改完以后故意弄错一次，得到 500，服务器还开着 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：状态码是给程序看的。文字写着“出错了”，数字却是 200，前端就会当成功处理。
- 必讲：2 开头是成了；4 开头多半是来的请求有问题，原样再发也没用；5 开头是服务器自己出了问题。400 是看不懂你要什么，404 是看懂了，但没有这样东西。
- 没用过的先告诉他：`curl -i 网址` 会把状态码和响应头一起打出来。
- 提示：① 先看 `/courses/abc` 时，`id` 变成了什么？ ② 判断不是数字，用 `Number.isNaN(id)`。 ③ 先查 400，再查 404，用已经写好的 `reply(…)`。
- 过关前问：为什么要先查编号对不对，再去找课？
- 参考答案：编号都看不懂，就没必要去找。先挡掉最外面的问题，说得也更准。

**第 2 步**
- 先讲：401 是“我不知道你是谁”，403 是“我知道你是谁，但你不能看”。
- 必讲：两个的下一步不一样：401 请他登录，403 再登录一次也没用。英文名字容易搞混，401 叫 Unauthorized，其实说的是没认出你是谁。
- 提示：① 带上名字：`curl -i -H 'x-user: lin' http://localhost:3000/courses/1`。 ② 没带时，`user` 是 `undefined`。 ③ 这两条放在最前面，先认人，再看要什么。
- 过关前问：前端收到 401 和 403，页面上各该显示什么？
- 参考答案：401 带他去登录。403 说清没有权限，告诉他可以找谁。

**第 3 步**
- 先讲：用 `teacher` 的名字打开 `/courses/2`，看看服务器那边怎么了。
- 必讲：没接住的错会让整个服务器停掉，别人也用不了。接住以后，详细的报错记在服务器这边，给用户的只说“服务器出错了”，因为报错里可能带着文件位置和内部的事。
- 提示：① 数学课没有老师，用 `course.teacher?.name ?? '老师待定'`。 ② 把函数里的代码包进 `try { … } catch (error) { … }`。 ③ `catch` 里先 `console.error(error)`，再回 500。试的时候，在 `try` 里临时写一句 `throw new Error('试一下')`，试完删掉。
- 过关前问：数学课没有老师，该回 500 吗？
- 参考答案：不该。没有老师是正常情况，写“老师待定”就好。500 留给真的没想到的错。

### 跳过小题的答案（只给 AI 看）

1. 4 开头多半是来的请求有问题，5 开头是服务器自己出了问题。
2. 401 和 403。
3. 不该。记在自己这边，对外只说出错了。

### 常见错误（只给 AI 看）

- 回了 400，忘了 `return`，后面的代码又回一次，报 `ERR_HTTP_HEADERS_SENT`。
- 所有错都回 500，前端没法告诉用户怎么办。
- 把连不上服务器也当成一种状态码。连都没连上，就没有响应，也没有状态码。
- 真的项目里拿 `x-user` 这种谁都能填的头来认人。请他说出为什么不行。

### 讲清楚

1. 报名时课已经满了，你会回几开头的？为什么？
2. 英文试一句：What is the difference between 401 and 403?

答案要点（只给 AI 看）：

1. 4 开头。服务器没坏，是这个请求现在做不到。具体用哪个，团队会定一个。
2. 401 means the server does not know who you are. 403 means it knows, but you are not allowed.

### 下一个主题

请求头和 Content-Type。
