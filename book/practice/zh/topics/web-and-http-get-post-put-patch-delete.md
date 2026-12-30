---
name: GET、POST、PUT、PATCH、DELETE
line: 网不好，“报名”点了两下，名单上就有两个你。
need: 看得懂一次请求和响应
time: 约 30 分钟
out: 一张说得出“再发一次会怎样”的表
checked: 2026-12-25
---
## 讲解

屋里有点冷，你拿遥控器对着空调，按了一下“升一度”。没动静。又按一下，还是没动静。你走近两步，再按一下。

过了一会儿，空调“滴、滴、滴”，连响三声。

要是遥控器上有个键，直接写着“二十六度”，那按几下都是二十六度。

网不好的时候，浏览器和手机里的程序，也都会再按一下。

### 地址说找谁，方法说干什么

每个请求的第一行，开头都是一个大写的英文词，这就是方法。拿一份歌单来说：

| 想做的事 | 写成 |
|---|---|
| 看看有哪些歌 | `GET /songs` |
| 加一首 | `POST /songs` |
| 把 7 号这首的资料整份换掉 | `PUT /songs/7` |
| 只改 7 号的歌名 | `PATCH /songs/7` |
| 删掉 7 号 | `DELETE /songs/7` |

加的时候，地址里没有编号，因为这首歌还没有编号，等服务器给。另外三样说的都是已经有的那一首，所以要写清是哪首。

`POST` 的意思其实更宽一点：“这件事交给你办”。凡是不好归到另外几种里的，比如发一封邮件，也用它。

### 词是约定，活还是人写的

写了 `DELETE`，不会真有一只手伸出来删东西。服务器收到的只是这个词，删不删，怎么删，全看后端代码怎么写。你完全可以写一个服务器，收到 `GET` 就把歌删了，它照样跑得起来。

那为什么还要守规矩？因为听见这个词的，不只有你的服务器。浏览器、中间替人省流量的缓存、搜索引擎，全都照着约定行事。`GET` 说好了只看不动，它们就敢随便看，敢提前看，敢看了一份存着下次用。在 `GET` 里藏一件会改数据的事，迟早有谁好心替你多看一眼。

### 整份换，还是改几样

`PUT` 和 `PATCH` 都是改，差在没提到的那些怎么办。用两个小函数学一学它们，存成 `song.mjs`，敲 `node song.mjs`：

```js
const song = { title: '小夜曲', singer: '老周' };
const sent = { title: '小夜曲（慢）' };

const patch = (old, sent) => ({ ...old, ...sent });
const put = (old, sent) => ({ ...sent });

console.log(patch(song, sent));
console.log(put(song, sent));
```

打印出来：

```text
{ title: '小夜曲（慢）', singer: '老周' }
{ title: '小夜曲（慢）' }
```

交过去的东西一模一样，只写了歌名。`PATCH` 听成“歌名改成这个，别的照旧”。`PUT` 听成“这就是新的那一份，旧的扔了”，老周就这么没了。它不报错，你确实只交了这些。

### 再按一下，会怎样

回到那台空调：

```js
const room = { temp: 23 };
const up = () => { room.temp += 1; };
const setTo = (n) => { room.temp = n; };

up(); up(); up();
console.log('按了三下升一度', room.temp);

setTo(24); setTo(24); setTo(24);
console.log('按了三下 24 度', room.temp);
```

打印出来：

```text
按了三下升一度 26
按了三下 24 度 24
```

做一次和做很多次，最后的样子相同，这叫幂等（idempotent）。词有点生，记那个写着“二十六度”的键就行。

它要紧，是因为网断的时候，你分不清断在哪一头。可能请求压根没到，也可能到了，办好了，只是那句“好了”在回来的路上丢了。两种情形，你这边看着完全一样，都是转圈，然后超时。

再发一次安不安全，就看方法。照约定，`GET`、`PUT`、`DELETE` 都该是幂等的。看的是最后数据成了什么样，回的话可以不同：删第二次，服务器说“没有这首歌”，也还是幂等，因为歌确实只没了一次。

`PATCH` 两可。交过去的是“温度改成 24”，重发没事；要是写成“温度加一”，又回到那台滴滴响的空调了。

### 偏偏 POST 也断在半路

`POST` 不保证幂等，可它管的常常是最怕重复的事：下单、付款、发消息。

一个常见的办法，是给这一次操作带一个号码。按下按钮的时候生成一个，重发时带的还是同一个。服务器先翻一翻，这个号办过了，就不再办，把上次的回答原样给你。支付公司的接口多半有这么一格，叫幂等键（idempotency key）。

| 看到的 | 多半是 |
|---|---|
| 改了歌名，歌手没了 | 用 `PUT` 只交了一半。换 `PATCH`，或者交整份。 |
| 播放次数总比实际多 | “加一”被重发了。 |
| `404`，地址明明对 | 方法不对也会这样，这个地址只收 `POST`，你发的是 `GET`。讲究一点的服务器会回 `405`。 |
| 在地址栏里敲，怎么也试不出 `POST` | 地址栏只会发 `GET`。用 `curl -X POST`，或者写几行 `fetch`。 |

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

server.listen(3000, '127.0.0.1', () => console.log('开了：http://localhost:3000/courses'));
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
