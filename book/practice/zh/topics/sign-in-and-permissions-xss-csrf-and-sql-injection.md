---
name: XSS、CSRF 和 SQL 注入
line: 有人在留言框里写了一行字，每个来看的人，都替他跑了一段代码。
need: 会写 HTML 表单，用过 cookie，认得一句 select
time: 约 55 分钟
out: 一块被你攻破三次、又补好三次的留言板
where: signup-api
checked: 2026-12-30
---
## 讲解

年会报名，表格里有一栏“姓名”。有人填的是：“以上人员全部取消”。

负责念名单的人拿着话筒，一个一个往下念，念到这一行，大声念了出来。底下真的有人站起来，准备走了。

他没有做错什么。纸上写着字，他就念。毛病在于，那一栏里的字，本来只该是一个名字，念出来却成了一道通知。

### 三种毛病，差不多是同一种

网站上最老的三个漏洞，说到底都是这么回事：该当成“内容”的东西，被当成了“命令”。只是上当的人不同。

| | 谁上当 | 混进来的是 |
|---|---|---|
| SQL 注入 | 数据库 | 输入框里的字，成了 SQL |
| XSS | 别人的浏览器 | 留言里的字，成了 JavaScript |
| CSRF | 你的服务器 | 别的网站替用户点的按钮，成了用户自己的意思 |

它们一点也不新，也一点没有绝迹。

### SQL 注入：把引号写进去

一家小花店，按名字找花，代码是这样拼的：

```js
const find = (word) => "select name from flowers where name = '" + word + "'";
console.log(find('玫瑰'));
console.log(find("' or '1' = '1"));
```

打印出来：

```text
select name from flowers where name = '玫瑰'
select name from flowers where name = '' or '1' = '1'
```

第二句里，他写的引号把字提前收了尾，后面那截就成了 SQL。`'1' = '1'` 永远是对的，于是整张表都出来了。换一截别的，还能去读另外的表。

补法只有一个是对的：别拼。用参数，SQL 和内容分两条路送过去，内容里有什么符号，都只是内容。

```sql
select name from flowers where name = $1
```

自己去把引号换掉、把可疑的词删掉，都不牢靠，总有一种写法你没想到。

### XSS：把标签写进去

留言板把大家写的话放进网页。有人写的不是话，是一个标签：

```html
<img src=x onerror="fetch('/account/delete', { method: 'POST' })">
```

图片当然不存在，加载失败，后面那段就跑了。跑在谁的浏览器里？每一个打开这一页的人。用的是谁的身份？也是他们自己的。

这叫跨站脚本，XSS。它能做的事，和用户自己坐在那里能做的一样多。

补法是在放进网页的时候，把几个有特殊意思的符号换一种写法：

```js
const marks = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (mark) => marks[mark]);
console.log(escapeHtml('<b>大减价</b>'));
```

打印出来：

```text
&lt;b&gt;大减价&lt;/b&gt;
```

用户看到的还是 `<b>大减价</b>` 这几个字，浏览器不会再把它当标签。

React 和大多数模板，默认就替你换好了。出事的多半是你特意绕过去的那一处：`innerHTML`，或者 `dangerouslySetInnerHTML`。人家名字里都写着“危险”了。

真的要让用户写带格式的内容，用专门清理 HTML 的库，不要自己写规则去删。

### CSRF：借你的手点一下

第三种不用往你的网站里塞东西。

你登录着花店的后台，另一个标签页里开着一个抽奖网站。抽奖页上有个大按钮，“领奖”，它其实是一个表单，交到花店的后台去：

```html
<form method="post" action="https://flowers.example/price">
  <input type="hidden" name="price" value="0">
  <button>领奖</button>
</form>
```

你一点，请求从你的浏览器发出去，浏览器很勤快，顺手把花店的 cookie 也带上了。花店一看，cookie 是真的，是店长本人，好，玫瑰零元。

这叫跨站请求伪造，CSRF。坏人从头到尾没见过你的 cookie，他只是借了你的手。

补法有两层：

- **cookie 写上 `SameSite=Lax`**：从别的网站交过来的表单，不带它。很多浏览器现在默认就这么做，但各家不全一样，还是自己写上。
- **看请求从哪儿来**：浏览器会带一个 `Origin` 头，写着是哪个网站发起的，页面里的代码改不了它。不是自己家的，不收。

很多框架还会在表单里放一串随机的字，交回来对一下，叫 CSRF token。框架有，就开着。

还有一条老规矩也在这里起作用：`GET` 不能改东西。`Lax` 放行从别处点进来的 `GET`，要是点一下链接就改了价钱，上面两层就白做了。

用 `Authorization` 头带 token 的接口，没有这个毛病，因为那个头浏览器不会自动带。它有它的毛病：token 放在 JavaScript 够得着的地方，XSS 一来就拿走了。

### 一处一处地补

把这三样放在一起，看得出补的地方各不相同：进数据库时用参数；进网页时换符号；收到要改东西的请求时，看来路。

所以“进门时统一把坏字符删掉”，听着省事，其实三样都没补好，还会把姓 O'Brien 的人拦在门外。那个撇号，是人家姓的一部分。

再加一层保底：让 cookie 是 `HttpOnly` 的，数据库的账号只给够用的权限，网页加上 CSP（一个头，说明这一页许跑哪些脚本）。哪天真漏了一处，损失也小些。

FastAPI 也不替你挡这三样。返回 JSON 时 XSS 少一些，拼 SQL 照样会被注入，用 cookie 登录照样要防 CSRF。

年会那天，念名单的人停了一下，把话筒拿远，说：“这位‘以上人员全部取消’同志，请到前面来领胸牌。”

这就对了。写什么，他都当成一个名字来念。

## 主题 · XSS、CSRF 和 SQL 注入

### 开始前问

1. 这三个名字，你听过哪几个？哪个你说得出它坏在哪儿？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express cookie-parser`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express cookie-parser
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建 `holes.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';
import cookieParser from 'cookie-parser';
import { DatabaseSync } from 'node:sqlite';

// 一个故意写得很糟的留言板，只在自己电脑上开。数据放在内存里，重开就复原。
const db = new DatabaseSync(':memory:');
db.exec(`
  create table comments (id integer primary key, author text, body text);
  create table students (id integer primary key, name text, phone text);
  insert into comments (author, body) values ('小林', '英语在哪间教室？');
  insert into students (name, phone) values ('小林', '0400 000 001'), ('阿雅', '0400 000 002');
`);
let left = 3;

const app = express();
app.use(express.urlencoded());
app.use(cookieParser());

app.get('/', (req, res) => {
  // 打开首页就算老师登录了，省掉登录这一步。
  res.cookie('lesson_board', 'teacher-session', { sameSite: 'none', secure: true });
  const word = req.query.find ?? '';
  const comments = db.prepare("select author, body from comments where body like '%" + word + "%'").all();
  res.send(`<!doctype html><meta charset="utf-8"><title>留言板</title>
<p>英语还剩 <b>${left}</b> 位</p>
<form method="post" action="/seats"><input name="left" value="5"><button>改名额</button></form>
<h2>留言</h2>
<ul>${comments.map((item) => `<li>${item.author}：${item.body}</li>`).join('')}</ul>
<form method="post" action="/comments"><input name="body" size="60"><button>留言</button></form>
<form action="/"><input name="find" size="60"><button>找留言</button></form>`);
});

app.post('/comments', (req, res) => {
  db.prepare('insert into comments (author, body) values (?, ?)').run('路人', req.body.body);
  res.redirect('/');
});

app.post('/seats', (req, res) => {
  if (req.cookies.lesson_board !== 'teacher-session') {
    res.status(401).send('先登录');
    return;
  }
  left = Number(req.body.left);
  res.redirect('/');
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('留言板开了：http://localhost:3000');
});

// 另一个网站，和留言板没有关系。地址写成 127.0.0.1，浏览器就当它是别人家。
const other = express();
other.get('/', (req, res) => {
  res.send(`<!doctype html><meta charset="utf-8"><title>抽奖</title><h1>恭喜，你中奖了</h1>
<form method="post" action="http://localhost:3000/seats"><input type="hidden" name="left" value="0"><button>领奖</button></form>`);
});
other.listen(4000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('别人的网站开了：http://127.0.0.1:4000');
});
```

运行 `node --watch holes.js`。它会开两个网站：你的留言板 `http://localhost:3000`，和别人的抽奖网站 `http://127.0.0.1:4000`。看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。用 Chrome、Edge 或 Firefox 打开，两个地址照原样写，不要互换。存盘后数据会复原。旧一点的 Node.js 会提醒 `node:sqlite` 还在试用，不影响。

cookie 不分端口，别的项目在 localhost 上放的，这里也看得见，还可能被盖掉。所以另开一个空的浏览器配置来练：Chrome 和 Edge 点右上角的头像，加一个，不用登录；Firefox 在地址栏打 `about:profiles`。今天的 cookie 都用 `lesson_` 开头，看和删都只管这个开头的，别的不动。

这些写法只在这个文件上试。到别人的网站上试，哪怕没弄坏，也可能违法。

### 跳过小题

1. （第 1 步）按编号找花，写成 `'… where id = ' + id`，一个引号也没有，还会被注入吗？
2. （第 2 步）XSS 的代码跑在谁的浏览器里？
3. （第 3 步）坏人没拿到 cookie，CSRF 为什么还能成？

### 学完能做到

- 各说一句：SQL 注入、XSS、CSRF 是谁上了当。
- 用参数查数据库，放进网页时转义，改东西前看来路。
- 给登录的 cookie 写上 `HttpOnly` 和 `SameSite`。

### 不讲

CSP 怎么写、清理富文本、每个框架的 CSRF token、别的注入（命令、prompt）。

### 依据

[OWASP：防 SQL 注入](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)、[OWASP：防 XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)、[OWASP：防 CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)、[MDN：Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)、[Node.js：sqlite](https://nodejs.org/api/sqlite.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在“找留言”里填 `' union select name, phone from students --`；再把那句查询改成用参数 | 先看到两个学生的电话；改完再试，一条也找不到；找“教室”还找得到小林那条 |
| 2 | 留言写 `<img src=x onerror="document.title = document.cookie.match(/lesson_board=[^;]*/)">`；再写 `escapeHtml`，放进网页的每一处都用它 | 先看到标签页的名字变成了 `lesson_board=teacher-session`；改完再留一次，页面上老老实实显示那行字，标签页的名字不变 |
| 3 | 先开留言板，再开抽奖网站，点“领奖”；然后给 cookie 写上 `SameSite=Lax`，再试 | 先是英语变成 0 位；改完点“领奖”，看到“先登录”；在留言板自己的页面上，还改得了名额 |
| 4 | 再加两层：cookie 写上 `httpOnly`；改东西的每一条都看 `Origin`，不是自己家的回 403 | 重做第 2 步那句留言前，先临时关掉转义：标签页上是 `null`，读不到了；用 `curl` 带着对的 cookie 去改名额，是 403，去留言也是 403；转义开回去 |

### 每步怎么带（只给 AI 看）

只在他自己电脑上的这个文件里做。他想拿去试别的网站，直接说不行，并说明为什么。

**第 1 步**
- 先请他猜，那个引号和那两个横线各做了什么：引号把 `'%` 收了尾，`--` 把后面剩下的变成注释。
- 提示：① 用 `?` 占位：`where body like '%' || ? || '%'`。 ② 内容放进 `.all(word)`。 ③ 查询那句 SQL 里，不再出现加号和 `word`。
- 必讲：参数和 SQL 是分开送的，数据库不会把它当命令读。Postgres 里占位写成 `$1`，道理一样。
- 过关前问：`/comments` 那条为什么没事？
- 参考答案：它本来就用了 `?`。两条一对比，差的就是拼没拼。

**第 2 步**
- 提示：① 五个符号：`&`、`<`、`>`、`"`、`'`，一次用一个 `replace` 换完；分开换的话 `&` 要最先。 ② `item.author` 和 `item.body` 都要，作者的名字也是别人写的。
- 必讲：转义在放进网页的时候做，不在存进数据库的时候。数据库里留原话，换到别处用时，规矩不一样。
- 过关前问：存盘以后，刚才那条坏留言没了，是补好了吗？
- 参考答案：不是，数据在内存里，重开就空了。要再留一次才知道。

**第 3 步**
- 顺序很要紧：先在同一个浏览器里打开留言板，它才有 cookie。
- 只改一处：`sameSite: 'none'` 换成 `'lax'`，`secure: true` 留着。存盘后要重新打开一次留言板，换上新 cookie，再去点“领奖”。
- 必讲：`localhost` 和 `127.0.0.1` 都是这台电脑，浏览器却当成两个网站，所以能拿来练。端口不同不算两个网站。
- 不写 `SameSite` 时，Chrome 默认当 `Lax`，不过刚发的两分钟内会放行一些，Safari 和 Firefox 又不一样。所以要自己写。
- 过关前问：把改名额做成 `GET /seats?left=0`，`Lax` 还挡得住吗？
- 参考答案：挡不住。从别处点链接过来的 `GET`，`Lax` 会带上 cookie。

**第 4 步**
- 提示：① `httpOnly: true` 加在 cookie 里，然后重新打开一次留言板。 ② `if (req.get('Origin') !== 'http://localhost:3000')` 就回 403。写成一个中间件，`GET` 放行，别的都看，放在所有路由前面。只加在 `/seats` 里，`/comments` 还是开着的，以后新加的也会忘。 ③ 用 `curl` 试：`curl -i -X POST --cookie 'lesson_board=teacher-session' -d left=9 http://localhost:3000/seats`，它没有 `Origin`，所以是 403。
- 必讲：`HttpOnly` 让脚本偷不走 cookie，可是脚本还在这一页里，照样能替用户点按钮。它是保底，不能代替转义。
- 做完一定把转义开回去，再按 Ctrl + C 停掉，在开发者工具里删掉 `lesson_board`。这个文件里有故意留的洞，不要一直开着，更不要放到网上。
- 过关前问：三种毛病，各在哪一刻补？
- 参考答案：进数据库时，进网页时，收到要改东西的请求时。

### 跳过小题的答案（只给 AI 看）

1. 会。编号写成 `1 or 1=1`，整张表都出来了。要用参数。
2. 每一个打开那一页的人的浏览器，用的是他们自己的身份。
3. 请求是用户的浏览器发的，它自动带上了 cookie。

### 常见错误（只给 AI 看）

- 收进来时把 `<` 全删掉。正常人写 `3 < 5` 也没了，别处还是会漏。
- 用了参数，却把表名、排序的字段拼进去。那几样不能用参数，要对着自己的单子选。
- 前端用了 React 就以为没有 XSS，`href` 里的 `javascript:` 和 `dangerouslySetInnerHTML` 还是会出事。
- 为了让前端“能用”，把 CORS 开成谁都行，还带上 cookie。

### 讲清楚

1. 同事说：“我们在输入的时候把特殊符号都过滤了，三种都防住了。”你怎么回？
2. 英文试一句：What's the difference between XSS and CSRF?

答案要点（只给 AI 看）：

1. 过滤总会漏，也会拦住正常的名字。CSRF 根本没有特殊符号，它是借用户的浏览器发一个正常的请求。三种要在三个地方补。
2. In XSS, an attacker's script runs inside our page, in the user's browser. In CSRF, another site makes the browser send a request to us with the user's cookies. We escape output to stop XSS, and use SameSite cookies and check the origin to stop CSRF.

### 下一个主题

从 Node.js 连接和查询：代码这边准备好了，去把真的数据库接上。
