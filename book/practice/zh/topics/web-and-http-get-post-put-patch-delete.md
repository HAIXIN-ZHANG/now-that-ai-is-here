---
name: GET、POST、PUT、PATCH、DELETE
line: 网不好，“报名”点了两下，名单上就有两个你。
need: 看得懂一次请求和响应
time: 约 30 分钟
out: 一张说得出“再发一次会怎样”的表
checked: 2026-12-25
---
## 主题 · GET、POST、PUT、PATCH、DELETE

### 开始前问

1. 看课程、报名、取消，这三件事要是都用同一种请求，会有什么麻烦？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件。这个主题不改它，只用它来试：

`server.mjs`：

```js
import { createServer } from 'node:http';

const courses = [{ id: 1, name: '英语', seats: 10 }];
let nextId = 2;

async function readBody(request) {
  let text = '';
  for await (const part of request) text += part;
  return text ? JSON.parse(text) : {};
}

const server = createServer(async (request, response) => {
  const id = Number(request.url.split('/')[2]);
  const course = courses.find((item) => item.id === id);
  const body = await readBody(request);
  let result = courses;

  if (request.method === 'POST') {
    result = { id: nextId++, name: body.name, seats: body.seats };
    courses.push(result);
  } else if (request.method === 'PUT' && course) {
    course.name = body.name;
    course.seats = body.seats;
    result = course;
  } else if (request.method === 'PATCH' && course) {
    if (body.name !== undefined) course.name = body.name;
    if (body.seats !== undefined) course.seats = body.seats;
    result = course;
  } else if (request.method === 'DELETE') {
    if (course) courses.splice(courses.indexOf(course), 1);
    result = { left: courses.length };
  }
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(result) + '\n');
});

server.listen(3000, () => console.log('开了：http://localhost:3000/courses'));
```

运行：`node server.mjs`，让它开着，再开一个终端敲命令。数据只在内存里，停掉再运行就回到原样。

### 跳过小题

1. （第 1 步）哪种方法不该改动数据？
2. （第 2 步）`PUT` 和 `PATCH` 差在哪？
3. （第 3 步）同一个 `POST` 发两次，会怎样？`DELETE` 呢？

### 学完能做到

- 给看、加、改、删各选一个合适的方法。
- 说得出一个请求重发一次，会不会出事。

### 不讲

`HEAD`、`OPTIONS`、怎么设计一整套地址、出错时回什么（下一个主题）。

### 依据

[MDN：HTTP 请求方法](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Methods)、[curl 手册](https://curl.se/docs/manpage.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `GET` 看课程，再用 `POST` 加一门数学 | 再看一次，列表里有两门课，新的那门有自己的编号 |
| 2 | 用 `PATCH` 只改英语课的名额，再用 `PUT` 只交名额试一次 | `PATCH` 后课名还在；`PUT` 后课名没了，说得出为什么 |
| 3 | `GET`、`POST`、`PUT`、`DELETE` 各原样发两次，填一张表 | 表里写着每种发第二次以后，数据有没有再变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：方法说的是想做什么。`GET` 是看，`POST` 常用来新建。
- 必讲：`GET` 只看，不该改动任何东西。浏览器和搜索引擎会随便发 `GET`，要是点开一个链接就会删东西，就糟了。
- 没用过的先给他看写法：`curl -X POST -H 'Content-Type: application/json' -d '{"name":"历史","seats":5}' http://localhost:3000/courses`。`-X` 是方法，`-H` 是请求头，`-d` 是交过去的内容。
- 提示：① 看课程：`curl http://localhost:3000/courses`。 ② 加课，把上面例子里的名字和名额换掉。 ③ 单引号在外，双引号在里，都要用英文的。
- 过关前问：编号是你给的，还是服务器给的？为什么这样分？
- 参考答案：服务器给的。大家同时加课时，只有它知道下一个号是几。

**第 2 步**
- 先讲：`PATCH` 是改其中几样，`PUT` 是整份换成新的。
- 必讲：这里的地址带着编号：`/courses/1`，说清改哪一门。
- 提示：① 两次都只交 `{"seats":8}`。 ② 把方法换成 `PATCH`，看结果。 ③ 再换成 `PUT`，看课名去哪了。
- 过关前问：想用 `PUT` 只改名额，又不丢课名，该怎么交？
- 参考答案：把课名和名额一起交，因为它是整份换掉。

**第 3 步**
- 先讲：网不好时，你不知道刚才那次到底成了没有，常常会再发一次。所以要先知道，再发一次会不会出事。
- 必讲：发一次和发很多次，最后结果都一样，这叫幂等（idempotent）。`GET`、`PUT`、`DELETE` 按约定该是幂等的，`POST` 不保证。
- 提示：① 每种都先看一眼列表，发两次，再看一眼。 ② `PUT` 两次都交同样的内容。 ③ 看的是最后数据变成什么样，不是两次回的话一不一样。
- 过关前问：“报名”用 `POST`，手一抖点了两下，怎么办？说一个办法就行。
- 参考答案：答案开放：点过先让按钮不能再点；服务器检查这个人报过没有。只靠前面那种还不够。

### 跳过小题的答案（只给 AI 看）

1. `GET`。
2. `PUT` 整份换掉，`PATCH` 只改交来的那几样。
3. `POST` 两次可能多出两条。`DELETE` 第二次已经没东西可删，数据不再变。

### 常见错误（只给 AI 看）

- 把方法当成会自动做事的开关。真正做什么，由服务器的代码决定，方法只是大家的约定。
- `-d` 里用了中文引号，服务器报 JSON 错误，自己停了。改好引号，重新运行。
- 地址忘了写编号，`PATCH` 没有改到任何一门。

### 讲清楚

1. 为什么“取消报名”不该做成一个普通的链接？
2. 英文试一句：What does idempotent mean? Which methods should be idempotent?

答案要点（只给 AI 看）：

1. 链接发的是 `GET`，浏览器、预览工具可能自己去打开它，人还没点就取消了。
2. Sending the same request again leaves the data in the same state. GET, PUT and DELETE should be idempotent. POST usually is not.

### 下一个主题

状态码：200、400、401、403、404、500。
