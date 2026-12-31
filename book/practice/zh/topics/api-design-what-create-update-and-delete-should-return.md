---
name: 创建、修改和删除各返回什么
line: 报名成功，服务器说“好的”。报的是几号，它没提。
need: 用 Express 写过 POST，知道 200、201 和 404
time: 约 35 分钟
out: 加、改、删三种回答，页面不用再去问第二次
where: signup-api
checked: 2026-12-30
---
## 讲解

大衣送去干洗店，店员接过来，说一声“好的”，转身挂到后面去了。

你站着没动。几号来取？洗多少钱？凭什么说那件是你的？他说的“好的”没有错，只是你拿着这两个字，什么也做不了。

柜台后面少了一张票。

### “好的”不够用

很多接口的第一版，就是这个店员：

```json
{ "ok": true }
```

大衣收下了，编号是店里起的，状态是店里定的，名字前后的空格是店里顺手去掉的。这几样，送衣服的人都不知道。

网页拿到这句“好的”，只好再去要一遍整张单子，翻到最后一条，猜那就是自己的。平时猜得对。两个人同一秒送衣服，就可能拿错票。

所以一条接口干完活，要想一想：对方下一步要用到什么，而那是只有我知道的？

### 加：给一张票

新做出来一样东西，回 201，意思是“建好了”，比 200 多说了一点。再加上两样：

- **`Location` 头**：新东西住在哪儿，比如 `/coats/1`。
- **整件东西**：连同服务器添上的编号、状态，一起放在正文里。

用 Express 写出来是这样。存成 `coats.js`，装过 Express 的文件夹里就能跑：

```js not-run
import express from 'express';

const app = express();
app.use(express.json());
const coats = [];

app.post('/coats', (req, res) => {
  const coat = { id: coats.length + 1, owner: req.body.owner.trim(), status: '在洗' };
  coats.push(coat);
  res.status(201).location('/coats/' + coat.id).json(coat);
});

app.listen(3000, '127.0.0.1');
```

送一件过去，票就回来了：

```text
$ curl -i -H 'Content-Type: application/json' -d '{"owner":" 小满 "}' http://127.0.0.1:3000/coats
HTTP/1.1 201 Created
Location: /coats/1

{"id":1,"owner":"小满","status":"在洗"}
```

中间还有几行别的头，这里省掉了。名字前后的空格不见了，编号和状态多了出来。页面拿着它就能直接画，不用再问。

要紧的是，回的那一份，得是真正存下来的那一份。把对方寄来的原样寄回去，看着差不多，空格还在，状态没有，等于对他说了一句客气话。

### 改：把改完的样子给他看

改一件东西，回 200 和改好以后的整件。

也有人回 204，什么都不带，同样说得过去。只是改一处常常牵动别处：改了数量，总价跟着变；存一次盘，更新时间也动了。给一份完整的，页面照着换掉就行，不必自己再算一遍，算错了还不知道。

### 删：没有就是没有

删掉以后，没什么好给的了。204 的意思就是“办完了，没有正文”。

没有正文，是真的一个字都没有。在 Express 里写 `res.status(204).json({ ok: true })`，它不报错，那句 `ok` 也不会寄出去，悄悄没了。

前端也得知道这件事。照平时的习惯，拿到回答就 `res.json()`，碰到 204 会怎样？

```js
const res = new Response(null, { status: 204 });
try {
  await res.json();
} catch (error) {
  console.log(error.name);
}
```

打印出来：

```text
SyntaxError
```

衣服明明退掉了，页面却弹出“出错了”。看到 204，就别去拆那个空信封。

### 取过的大衣，再取一次

同一张票，来了两回。第二回该说什么？

有的店说“没有这件”，404。有的店说“已经不在这儿了，正合你意”，还是 204。两种都有人用，都讲得通。

选 404，手滑写错编号的人立刻知道。选 204，网断了重试的人不会被吓一跳。要紧的是选一种，每条接口都一样，再写进说明里。

不管怎么回，数据是一样的：删一次，和删十次，大衣都只少一件。这叫幂等（idempotent），说的是东西变成什么样，不是说每回的话要一个字不差。

`POST` 就不是了。同一个请求来两次，就是两件大衣。

### FastAPI 里怎么写

意思一样，换个地方写。`201` 和 `204` 写在装饰器上，`Location` 从 `Response` 里加：

```python
from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel

app = FastAPI()
coats = {}


class NewCoat(BaseModel):
    owner: str


@app.post("/coats", status_code=201)
def leave(new: NewCoat, response: Response):
    number = len(coats) + 1
    coats[number] = {"id": number, "owner": new.owner.strip(), "status": "在洗"}
    response.headers["Location"] = f"/coats/{number}"
    return coats[number]


@app.delete("/coats/{number}", status_code=204)
def collect(number: int):
    if number not in coats:
        raise HTTPException(status_code=404, detail="没有这张票")
    del coats[number]
```

删除那条没有 `return`，正好，204 本来就没有话要说。

干洗店后来把票印得很全：编号、件数、哪天取。只剩一个问题，票在大衣口袋里。

## 主题 · 创建、修改和删除各返回什么

### 开始前问

1. 你点过“提交”，页面只说“成功”，然后你去翻列表，找自己刚交的那一条吗？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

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

`returns.js`，报名系统的后端：

```js
import express from 'express';

let signups = [];
let nextId = 1;

const app = express();
app.use(express.json());

// ask.js 先来问这一句，认准了才往下问。
app.get('/', (req, res) => {
  res.send('returns.js');
});

app.post('/signups', (req, res) => {
  signups.push({
    id: nextId++,
    courseId: req.body.courseId,
    name: req.body.name.trim(),
    status: '待确认',
    createdAt: new Date().toISOString(),
  });
  res.json({ ok: true });
});

app.patch('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (signup && req.body.name) signup.name = req.body.name.trim();
  res.json({ ok: true });
});

app.delete('/signups/:id', (req, res) => {
  signups = signups.filter((item) => item.id !== Number(req.params.id));
  res.json({ ok: true });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了，端口 ' + port);
});
```

`ask.js`，装成前端来问五次：

```js
const base = 'http://127.0.0.1:' + (process.env.PORT ?? 3000);

// 后面会加、会改、会删，所以先看看对面是不是 returns.js。
const who = await fetch(base).then((res) => res.text()).catch(() => '没有人');
if (who !== 'returns.js') throw new Error(base + ' 上不是 returns.js，先不问');

async function ask(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  console.log(method, path, res.status, res.headers.get('location') ?? '');
  console.log('  ', text || '（没有正文）');
}

await ask('POST', '/signups', { courseId: 1, name: '  小林 ' });
await ask('PATCH', '/signups/1', { name: '林小小' });
await ask('PATCH', '/signups/9', { name: '谁' });
await ask('DELETE', '/signups/1');
await ask('DELETE', '/signups/1');
```

一个终端运行 `node --watch returns.js`，看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，换个端口开：`PORT=3005 node --watch returns.js`。

另一个终端进到同一个文件夹，运行 `node ask.js`。前面换了端口的，这里也写成 `PORT=3005 node ask.js`。它说“不是 returns.js”，就是两边的端口没对上，或者后端没开，这时它一个字也没改。

每次重新问之前，先在第一个终端里停掉服务器再开，或者随手存一次盘，让编号从 1 开始。

### 跳过小题

1. （第 1 步）加了一条，只回 `{ "ok": true }`，前端缺什么？
2. （第 2 步）201 和 200 差在哪？`Location` 放什么？
3. （第 4 步）改名字的接口也改成回 204，页面照旧用 `await res.json()` 换掉旧的那一条，会怎样？

### 学完能做到

- 给加、改、删各选好状态码，说得出正文里放什么。
- 回的是真正存下来的那一份。
- 前端碰到 204，知道不去读正文。

### 不讲

错误信息怎么写（后面有一个主题）、同一个请求重复提交怎么挡、一次改很多条、要做很久的活（202）。

### 依据

[MDN：201 Created](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201)、[MDN：204 No Content](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204)、[HTTP 标准：幂等的方法](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)、[Express 5：response](https://expressjs.com/en/5x/api/response/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `ask.js`，看五行回答；写下加完一条以后，页面还不知道哪几样；再找出两句“好的”，其实什么也没做 | 写得出三样：编号、状态、去掉空格的名字（报名时间算多赚一样）；指得出改 9 号和第二次删 |
| 2 | 加一条，改成回 201、`Location` 和存下来的那一条 | 第一行是 `201 /signups/1`，正文里的名字前后没有空格，状态是“待确认” |
| 3 | 改一条，回 200 和改完以后的整条；没有这一条，回 404 | 1 号的名字变成“林小小”，别的几样还在；9 号是 404 |
| 4 | 删一条，先写 `res.status(204).json({ ok: true })` 看看，再改成 `.end()`；第二次删回什么，自己选一种，写下理由 | 两种写法，看到的都是“没有正文”；第二次删的状态码和选的一样 |
| 5 | 在 `ask.js` 最下面加两行：加一条，用回来的编号去删；删完故意读一次 JSON，再改好 | 先看到 `Unexpected end of JSON input`，改完不再报错；代码里没有写死编号 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜：五个问题，会有几句“好的”？五句都是。
- 必讲：编号、状态、时间是服务器添的，名字是服务器改过的，对方不问第二遍就不知道。
- 过关前问：前端再要一遍名单，取最后一条，行不行？
- 参考答案：平时行。两个人差不多同时报名，最后一条可能是别人的。

**第 2 步**
- 提示：① 先把那一条放进一个变量 `signup`，再 `push`。 ② 可以连着写：`res.status(201).location(…).json(…)`。 ③ 寄回去的是 `signup`，不是 `req.body`。
- 过关前问：把 `req.body` 寄回去，这五行里哪儿看得出不对？
- 参考答案：名字前后还有空格，没有编号和状态。它说的是对方交了什么，不是存了什么。

**第 3 步**
- 提示：① 先找，找不到就 404，`return`。 ② 找到了就改，然后把整条寄回去。 ③ 名字是空的，原来的代码一声不响地跳过，也回“好的”。改成回 400，说清楚要填什么。
- 必讲：回 204 也不算错。给整条，页面不用自己猜别的字段变没变。
- 过关前问：9 号改之前也回“好的”，谁会吃亏？
- 参考答案：用户。页面说改好了，其实没有这一条，他过两天才发现。

**第 4 步**
- 先请他猜，`{ ok: true }` 会不会寄到。不会，Node.js 发 204 时不带正文，也不报错。
- 第二次删，两种都对。选 404，先找再删；选 204，直接删。理由说得通就过：前一种能发现编号写错，后一种重试时省心。
- 必讲：两种都是幂等的，删几次，数据都一样。幂等说的是数据，不是状态码。
- 过关前问：三个动作里，哪个原样再发一次，数据会多出来？
- 参考答案：`POST`，多一条报名。

**第 5 步**
- 提示：① `ask` 现在只打印，不交东西回来。另外写两行 `fetch` 更清楚。 ② 加一条：`const made = await (await fetch(…)).json();`，编号在 `made.id`。 ③ 删完先看 `res.status === 204`，是就不读正文。
- 过关前问：为什么不能写成“删除都不读正文”？
- 参考答案：删不成的时候，比如 404，正文里有错误信息，还是要读。

### 跳过小题的答案（只给 AI 看）

1. 编号、状态，还有服务器改过的内容。它要再问一次才知道。
2. 201 说新建了一样东西；`Location` 放新东西的地址。
3. 读到空的，抛出 `SyntaxError`，其实已经改好了。先看状态码，204 就不读。

### 常见错误（只给 AI 看）

- 不管成不成都回 200，再在正文里写 `ok: false`。前端、日志和监控都看状态码，会以为一切正常。
- 把整条数据原样寄出去，连不该给的也带上，比如内部备注、密码的哈希。挑着给。
- `res.status(204)` 后面什么都不写。要 `.end()`，不然对方一直等着。

### 讲清楚

1. 前端说：“你就回个 `ok` 吧，简单。”你怎么回？
2. 英文试一句：What does your API return after creating something?

答案要点（只给 AI 看）：

1. `ok` 没有告诉你编号和状态，你还得再问一次。我把存好的那一条直接给你，你少发一个请求，也不会拿错别人的。
2. It returns 201 with a Location header and the saved object, including the ID and any values the server added, so the page doesn't need a second request.

### 下一个主题

分页、筛选和排序：名单长到四万行，就不能一次全给了。
