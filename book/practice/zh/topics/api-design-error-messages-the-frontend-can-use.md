---
name: 错误信息怎么写，前端才用得上
line: 填了四格，页面说“输入有误”。哪一格，它让你猜。
need: 用 Express 写过 POST，会一点 HTML 和浏览器里的 JavaScript
time: 约 50 分钟
out: 一张报名表，哪里不对，字就写在哪里
where: signup-api
checked: 2026-12-30
---
## 讲解

去窗口办事，材料递进去，里面说：“不齐。”

哪样不齐？“你自己看一下。”回家翻了半天，补一张照片，再排一次队。“这回照片有了，复印件呢？”

第三次去，你带上了家里所有的纸。

### 后端早就知道

窗口里的人其实看得很清楚，三样缺哪样，一眼的事。他只是没说。

很多接口也这样。小书店的订书单，收件人空着，本数写了 80，服务器一条一条都查过了，最后回的是：

```json
{ "error": "Invalid input" }
```

前端拿到这句话，能做的只有把它原样再说一遍，弹一个红框：“出错了”。用户看着六个格子，从第一个开始猜。

写页面的人于是把规矩在前端又抄了一份，好自己判断是哪一格。从这天起，同一条规矩有两个地方，早晚会有一处忘了改。

### 一句错误，三个人看

一条错误信息，要给三种读者用，各要各的：

- **用户**：一句看得懂的话，最好知道下一步怎么办。
- **页面**：哪一格，哪一种错，好决定把字写在哪儿、要不要换一个按钮。
- **半夜被叫起来的人**：一个编号，拿着它能在日志里找到那一次。

三样各放各的，就不用互相迁就：

```json
{
  "error": "有 2 处要改",
  "code": "INVALID_INPUT",
  "fields": [
    { "field": "receiver", "code": "REQUIRED", "message": "收件人还没填" },
    { "field": "copies", "code": "OUT_OF_RANGE", "message": "一次订 1 到 5 本" }
  ]
}
```

`field` 的名字和表单里那一格一样，页面照着找过去，把话写在旁边。两处不对，一次说完，不用排第二次队。

### 话会改，代号不改

`code` 是给程序认的词，像 `REQUIRED`、`OUT_OF_STOCK`。它有个好处：说定了就不动。

那句人话可不一样。今天是“一次订 1 到 5 本”，下个月有人觉得生硬，改成“最多带走 5 本哦”。要是页面拿这句话来判断：

```js
function advise(body) {
  if (body.error === '库存不够了') return '看看别的版本';
  return '再试一次';
}

console.log(advise({ code: 'OUT_OF_STOCK', error: '库存不够了' }));
console.log(advise({ code: 'OUT_OF_STOCK', error: '不好意思，刚卖完' }));
```

打印出来：

```text
看看别的版本
再试一次
```

只是话说得客气了一点，用户就从“看看别的”变成了“再试一次”，试一百次也还是没有。换成看 `code`，怎么改措辞都不要紧，翻成英文也不要紧。

所以代号要按“页面要做的事”来分。页面会给两种不同的反应，就该有两个代号；反应一样的，不用细分。

### 说到能动手为止

写给人的那句，拿一个问题去量它：看完以后，手该放在哪儿？

| 别这样 | 这样 |
|---|---|
| 参数错误 | 本数要写 1 到 5 |
| 邮箱格式不正确 | 邮箱里要有 @ |
| 操作失败 | 这本只剩 2 本了 |
| 非法请求 | 登录过期了，重新登录一下 |

“非法”两个字尤其吓人。他不过是昨天忘了关网页。

光说不行也不够，顺手把有用的数字带上。库存不够，那还剩几本？后端知道，就放一个 `"left": 2`，页面就能给一个“改成 2 本”的按钮，不用再问一次。

### 分清是谁的错

状态码先分大类，代号再说细处：

- **400**：填得不对，改了再来。也有很多团队用 422，FastAPI 默认就是它。
- **409**：填得都对，可是眼下的情况不允许，比如刚好卖完。
- **500**：是我们这边坏了，你改什么都没用。

第三种要小心，话说得越细越糟。数据库的地址、哪一行代码、哪一张表，用户看不懂，想使坏的人看得懂。对外只说“我们这边出了问题”，再给一个编号；真正的原因，连同这个编号，写进自己的日志。

用户截一张图发过来，编号在上面，你一搜就到。比问他“你当时点了什么”快多了。

有一种错，要故意说得含糊：登录。邮箱没注册，和密码打错了，都回“邮箱或密码不对”。说清楚了，等于帮别人试出来谁在这儿有账号。

### FastAPI 已经说了一半

FastAPI 会自己检查，本数写 8、书名空着，它回 422，正文大概是这个意思：

```text
{"detail":[
  {"type":"string_too_short","loc":["body","title"],"msg":"String should have at least 1 character", …},
  {"type":"less_than_equal","loc":["body","copies"],"msg":"Input should be less than or equal to 5", …}
]}
```

三样东西都在：`loc` 是哪一格，`type` 当代号，`msg` 是一句英文。英文的话可以不用，按 `type` 自己写。

只是它和你自己抛的 `HTTPException` 长得不一样，那种的 `detail` 是一句话，不是一个列表。前端要认两种样子，很容易漏一种。可以写一个处理函数，把两种改成同一个样子。

### 有没有标准的样子

有一份，叫 Problem Details，编号 RFC 9457。它定了几个名字：`type`、`title`、`status`、`detail`，别的可以自己加。

要给很多外面的人用，照着它走省口舌。只给自己家的页面用，自己定一个，从头到尾只有这一个，也很好。

## 主题 · 错误信息怎么写，前端才用得上

### 开始前问

1. 最近一次表单没交上，页面说了什么？你当时知道要改哪里吗？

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

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字，`form.js` 里那处 `form.html` 也跟着换。

`form.js`：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', left: 1 },
  { id: 2, name: '数学', left: 5 },
];

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(import.meta.dirname + '/form.html');
});

app.post('/signups', (req, res) => {
  const { courseId, name, email, people } = req.body ?? {};
  const course = courses.find((item) => item.id === courseId);
  if (!course || !name?.trim() || !email?.includes('@') || !Number.isInteger(people) || people < 1 || people > 4) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }
  if (people > course.left) {
    res.status(400).json({ error: 'Failed' });
    return;
  }
  course.left -= people;
  res.status(201).json({ course: course.name, people });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port);
});
```

`form.html`：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>报名</title>
<style>
  body { font: 16px/1.6 system-ui; max-width: 24rem; margin: 2rem auto; }
  label { display: block; margin-top: 1rem; }
  input, select { font: inherit; width: 100%; box-sizing: border-box; }
  .problem { color: #b3261e; margin: 0; min-height: 1.6em; }
</style>
<form novalidate>
  <label>课程 <select name="courseId"><option value="1">英语<option value="2">数学</select></label>
  <p class="problem" id="courseId-problem"></p>
  <label>名字 <input name="name" aria-describedby="name-problem"></label>
  <p class="problem" id="name-problem"></p>
  <label>邮箱 <input name="email" aria-describedby="email-problem"></label>
  <p class="problem" id="email-problem"></p>
  <label>几个人 <input name="people" value="1" aria-describedby="people-problem"></label>
  <p class="problem" id="people-problem"></p>
  <button>报名</button>
  <p id="result" role="status"></p>
</form>
<script type="module">
const form = document.querySelector('form');
const result = document.querySelector('#result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const line of document.querySelectorAll('.problem')) line.textContent = '';
  const data = Object.fromEntries(new FormData(form));
  const res = await fetch('/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, courseId: Number(data.courseId), people: Number(data.people) }),
  });
  const body = await res.json();
  if (res.ok) {
    result.textContent = '报上了：' + body.course + '，' + body.people + ' 位';
    return;
  }
  result.textContent = '出错了：' + body.error;
});
</script>
</html>
```

运行 `node --watch form.js`，用浏览器打开 `http://127.0.0.1:3000`。改了 `form.js` 存盘，服务器会自己重开，名额也复原；改了 `form.html`，刷新网页就行。

看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch form.js`。下面的地址，都照“开了”后面那一句来，别只记得 3000。

### 跳过小题

1. （第 2 步）三格都不对，为什么要一次说完？
2. （第 3 步）位子不够，用 400 还是 409？除了一句话，还能带上什么？
3. （第 4 步）页面为什么看 `code`，不看那句人话？

### 学完能做到

- 设计一种错误的样子：给人看的话、给程序认的代号、是哪一格。
- 让页面把话写在对的那一格旁边，还给出下一步。
- 自己这边出错时，对外少说，留一个查得到的编号。

### 不讲

用 Zod 写检查、统一错误处理的来龙去脉（Node.js 那一组讲过）、多语言、完整的无障碍表单。

### 依据

[RFC 9457：Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html)、[Google：错误](https://google.aip.dev/193)、[MDN：409 Conflict](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409)、[W3C：表单的提示](https://www.w3.org/WAI/tutorials/forms/notifications/)、[Express 5：错误处理](https://expressjs.com/en/guide/error-handling.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 名字空着，邮箱写 `abc`，人数写 9，点报名；再全部填对，给英语报 3 位。每次只看页面，写下你知道该改什么吗；再看 `form.js`，服务器知道什么 | 页面说的是 `Invalid input` 和 `Failed`；写得出服务器其实知道四格各自对不对，还知道英语剩 1 位 |
| 2 | 服务器逐格检查，一次全说：`{ error, code, fields }`，每格有 `field`、`code`、`message`；页面把话写到那一格下面 | 同样填错三格，三句话各在各的格子下面，下面一行是“有 3 处要改”；改对一格再交，那一句就没了 |
| 3 | 位子不够改成 409，代号 `NOT_ENOUGH_SEATS`，带上 `left`；页面看见这个代号，多给一个“改成 1 位”的按钮 | 英语报 3 位，看到还剩几位和按钮；点一下按钮，报上 1 位；再报，话是“剩 0 位”，没有按钮 |
| 4 | 把服务器那句“位子不够”换一种说法，页面不改；再故意让服务器出一次错，对外只说一句和一个编号 | 换了话，按钮还在；出错时页面上看不到代码的事，终端里用编号找得到真正的原因 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 请他当一回用户，先别看代码。
- 过关前问：前端自己再检查一遍，是不是就不用改后端了？
- 参考答案：可以更快提示，但同一条规矩有了两份，改一边忘一边；还剩几位，前端根本不知道。

**第 2 步**
- 提示（服务器）：① 建一个空数组 `fields`，一格一个 `if`，不对就 `push`，别急着 `return`。 ② 查完再看，数组不空就回 400。 ③ `field` 要和表单里的 `name` 一样。
- 提示（页面）：① 每格下面已经有一个 `<p id="名字-problem">`。 ② `for (const { field, message } of body.fields ?? [])`，把话放进 `#` 加 `field` 加 `-problem`。 ③ 用 `textContent`，不用 `innerHTML`。
- 必讲：输入框上的 `aria-describedby` 指着那一行，用读屏的人走到这一格，也听得见那句话。愿意的话，再把光标放到第一处不对的格子：`form.elements[…].focus()`。
- 四格的代号，参考：`NOT_FOUND`、`REQUIRED`、`EMAIL_FORMAT`、`OUT_OF_RANGE`。用别的词也行，要是固定的。
- 过关前问：回来的 `field` 要是页面上没有的，会怎样？
- 参考答案：`querySelector` 找不到，给 `null`，页面自己会出错。写的时候留一手，找不到就放到最下面那行。

**第 3 步**
- 提示：① 409 的正文：`{ error, code, left }`。 ② 按钮用 `document.createElement('button')`，点了把人数那格改成 `left`。它在表单里，点了自己就会再交一次。 ③ `left` 是 0 就不给按钮。
- 必讲：400 是填得不对，409 是填得都对，情况不允许。代号按“页面要做的事”来分：这里要多一个按钮，所以值得有自己的代号。
- 过关前问：看见还剩 1 位，点按钮的时候，一定报得上吗？
- 参考答案：不一定，中间可能被别人报走。那就再来一次 409，这次是 0 位。

**第 4 步**
- 换话：把“只剩 1 位了”改成“英语快满了，还有 1 个位子”。页面看的是 `code`，不受影响。
- 故意出错：在路由里临时加一行 `if (name === '炸') throw new Error('连不上数据库');`，名字填“炸”。先看没处理的时候页面怎样，再在所有路由下面加接错误的中间件，四个参数 `(error, req, res, next)`。
- 没处理时，Express 回的是一页 HTML，页面的 `res.json()` 会失败，最下面那行还停在上一次的话，用户什么也不知道。
- 提示：① `crypto.randomUUID()` 不用装东西。 ② `console.error(requestId, error)`，正文里只给 `error`、`code`、`requestId`。 ③ 页面上把编号写在话后面。
- 试完把那一行拿掉。
- 过关前问：把 `error.message` 也寄给前端，方便排查，好不好？
- 参考答案：不好。里面可能有数据库地址、表名、文件路径。有编号就能查。

### 跳过小题的答案（只给 AI 看）

1. 一次说一处，用户要交三次。服务器本来就都知道。
2. 409。还能带上剩几位，页面就能直接给一个办法。
3. 话会改，会翻译；代号说定了就不动。

### 常见错误（只给 AI 看）

- 出错也回 200，正文里写 `success: false`。`res.ok` 是真的，页面当成功处理。
- 每种错一个编号，`E1037`，还要查表。用看得懂的英文词。
- 前端直接把 `fields` 整个打印给用户看。
- 登录时说“没有这个邮箱”。那是帮别人试出谁有账号。

### 讲清楚

1. 后端说：“错误信息我写英文就行，前端自己翻译。”你要他至少再给你什么？
2. 英文试一句：What makes a good API error response?

答案要点（只给 AI 看）：

1. 一个不会变的代号，哪一格不对，还有能帮用户往下走的数字，比如还剩几位。有这些，话由我来写也行。
2. It has a clear message for people, a stable code for the program, and the name of the field that's wrong, so the page can show the message in the right place. Server errors only give a request ID, not the details.

### 下一个主题

用 OpenAPI 写接口说明：地址、回答和错误都定好了，写成一份人和程序都看得懂的单子。
