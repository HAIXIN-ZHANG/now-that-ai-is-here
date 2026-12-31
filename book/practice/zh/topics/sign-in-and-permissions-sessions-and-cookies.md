---
name: Session 和 cookie
line: 把 1 改成 2，他就成了老师。
need: 用 Express 写过 POST，知道密码为什么不原样存
time: 约 45 分钟
out: 登录、认人、退出，说停就停
where: signup-api
checked: 2026-12-30
---
## 讲解

游泳馆的前台，你把包递过去，换来一块橡皮手牌，上面印着 47。

47 是什么意思？没什么意思。它不写你是谁，也不写包里有什么。你戴着它下水，回来往台上一放，里面的人翻开本子，47，蓝色双肩包，递给你。

值钱的不是手牌，是柜台里那本账。

### 服务器记性不好

HTTP 有个脾气：每个请求都是新来的。你刚刚输对了密码，下一秒点“我的报名”，在服务器看来，这是另一个从没见过的人。

总不能每点一下都输一次密码。于是密码对上的那一刻，服务器发一块手牌，浏览器每次来都戴着，服务器看一眼，翻账。

这本账里的一行，就叫会话（session）。手牌放在 cookie 里。

### cookie 是浏览器替你带的

服务器在回答里加一行头：

```text
Set-Cookie: sid=q7Hk…; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

浏览器就存下来，以后每次去同一个网站，自动带上：

```text
Cookie: sid=q7Hk…
```

不用写一行前端代码。它带得太勤快，所以后面那几个词才要紧，等一下说。

### 手牌上不能写名字

头一次写，很容易这么写：登录成功，发一个 `user=47`，47 是用户的编号。

这不是手牌，是一张自己填的名片。cookie 存在用户的电脑上，他打开浏览器的开发者工具，改成 `user=48`，就成了下一个人。服务器一查，48 号，有这个人，请进。

所以手牌上的字，要长，要随机，要猜不着。编号写在账本里：

```js
import { randomBytes } from 'node:crypto';

const book = new Map();

function checkIn(memberId) {
  const tag = randomBytes(32).toString('base64url');
  book.set(tag, { memberId, until: Date.now() + 3600_000 });
  return tag;
}

function lookUp(tag) {
  const line = book.get(tag);
  return line && line.until > Date.now() ? line.memberId : null;
}

const tag = checkIn(47);
console.log(tag.length, lookUp(tag), lookUp('48'));
book.delete(tag);
console.log(lookUp(tag));
```

打印出来：

```text
43 47 null
null
```

随机的 32 个字节，写出来 43 个字，猜到太阳熄灭也猜不中。瞎写一个 48，账上没有，就是没有。

### 退出，是划掉账上那一行

点“退出”，很多人想到的是让浏览器把 cookie 扔掉。这只做了一半。

要是手牌早被人抄了一份呢？你这块扔了，他那块还能取包。得在账本上把这一行划掉，那么不管世上有几块写着 q7Hk 的手牌，都没有用了。

上面最后两行就是这个意思。`book.delete`，然后谁拿着都不认。

这是会话最大的好处：账在自己手里，说停就停。换了密码，把这个人所有的行都划掉；员工离职，当天就进不来。

### 那几个词是干什么的

- **`HttpOnly`**：页面里的 JavaScript 看不见它。哪天页面被人塞进了一段坏代码，它也偷不走这块手牌。
- **`Secure`**：只在 HTTPS 上带。没有加密的路上，谁都能瞄一眼。
- **`SameSite=Lax`**：从别人的网站发过来的请求，大多不带它。防的是别人家的页面替你点按钮，后面有一个主题专门讲。
- **`Max-Age`**：多少秒以后浏览器自己扔掉。账本上也要写时间，因为浏览器那边是客气，账本这边才算数。

登录用的 cookie，这四样都写上。在自己电脑上练习时，`http://localhost` 虽然没有 HTTPS，Chrome 和 Firefox 也认 `Secure`；Safari 不认，练的时候换个浏览器。

### 发新的，别用旧的

还有一处容易忘：登录成功的那一刻，一定发一块全新的手牌。

有的网站，没登录时就先给了一块，登录以后继续用，只在账上补个名字。那坏人可以先弄来一块，想办法让你戴上，等你登录了，他手里那块也跟着变成了你。

每次登录都换新的，这条路就断了。

### 账本放哪儿

上面的账本是一个 `Map`，在内存里。服务器一重开，账没了，所有人都得重新登录。要是开了两台服务器，这台发的手牌，那台不认识。

真的项目会把它放到大家都看得见的地方，数据库里一张表，或者 Redis。表里存手牌的哈希更稳妥，这样就算表漏了，也没人能拿着它来取包。

FastAPI 这边，道理和做法都一样：`response.set_cookie(…, httponly=True, secure=True, samesite="lax")`，账本自己选地方放。

还有一种不记账的办法，把名字写在手牌上，再盖一个别人刻不出的章，那叫 JWT。它省了账本，也就没了那支划线的笔。

## 主题 · Session 和 cookie

### 开始前问

1. 你有没有点过“退出所有设备”？你觉得它在服务器那边做了什么？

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

用 VS Code 打开这个文件夹，新建 `session.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';
import cookieParser from 'cookie-parser';

// 练习用的假账号。真的项目里存的是哈希，上一个主题讲过。
const accounts = [
  { id: 1, email: 'lin@example.com', password: 'three-red-umbrellas', name: '小林' },
  { id: 2, email: 'he@example.com', password: 'tea-before-class', name: '何老师' },
];

const app = express();
app.use(express.json());
app.use(cookieParser());

app.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const account = accounts.find((item) => item.email === email && item.password === password);
  if (!account) {
    res.status(401).json({ error: '邮箱或密码不对' });
    return;
  }
  res.cookie('lesson_account', String(account.id));
  res.json({ name: account.name });
});

app.get('/me', (req, res) => {
  const account = accounts.find((item) => item.id === Number(req.cookies.lesson_account));
  if (!account) {
    res.status(401).json({ error: '先登录' });
    return;
  }
  res.json({ id: account.id, name: account.name });
});

app.post('/logout', (req, res) => {
  res.clearCookie('lesson_account');
  res.status(204).end();
});

app.get('/', (req, res) => {
  res.send(`<!doctype html><meta charset="utf-8"><title>会话</title>
<button id="in">小林登录</button> <button id="me">我是谁</button> <button id="out">退出</button> <button id="peek">页面看得见的 cookie</button>
<pre id="log"></pre>
<script>
const log = (text) => { document.querySelector('#log').textContent += text + '\\n'; };
const ask = async (method, path, body) => {
  const res = await fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  log(method + ' ' + path + ' ' + res.status + ' ' + await res.text());
};
document.querySelector('#in').onclick = () => ask('POST', '/login', { email: 'lin@example.com', password: 'three-red-umbrellas' });
document.querySelector('#me').onclick = () => ask('GET', '/me');
document.querySelector('#out').onclick = () => ask('POST', '/logout');
document.querySelector('#peek').onclick = () => {
  const mine = document.cookie.split('; ').filter((one) => one.startsWith('lesson_'));
  log('页面看得见的：' + (mine.join('; ') || '（没有）'));
};
</script>`);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port);
});
```

运行 `node --watch session.js`，用 Chrome、Edge 或 Firefox 打开 `http://localhost:3000`，页面上有四个按钮。Safari 在没有 HTTPS 的 localhost 上不收 `Secure` 的 cookie，这次先不用它。

看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch session.js`，网址照“开了”后面那一句来。

cookie 不分端口，别的项目在 localhost 上放的，这里也看得见，还可能被盖掉。所以另开一个空的浏览器配置来练：Chrome 和 Edge 点右上角的头像，加一个，不用登录；Firefox 在地址栏打 `about:profiles`。今天的 cookie 都用 `lesson_` 开头，看和删都只管这个开头的，别的不动。

### 跳过小题

1. （第 1 步）cookie 里写着 `plan=free`，服务器照它决定给不给看付费的内容，行吗？
2. （第 3 步）`HttpOnly` 挡的是谁？
3. （第 4 步）电脑丢了，没来得及点退出，怎么让那台电脑不再是登录的？

### 学完能做到

- 登录时发一块随机的手牌，账记在服务器上。
- 给登录用的 cookie 写上 `HttpOnly`、`Secure`、`SameSite` 和时间。
- 退出和过期都在服务器上算数。

### 不讲

存进数据库或 Redis、“记住我”、防别人一直试密码、JWT（下一个主题）、CSRF 的细节。

### 依据

[MDN：使用 cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)、[MDN：Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)、[OWASP：管理会话](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)、[Express 5：response](https://expressjs.com/en/5x/api/response/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点“小林登录”“我是谁”“页面看得见的 cookie”；在开发者工具里把 cookie 的值从 1 改成 2，再点“我是谁” | 看到 `lesson_account=1`；改完以后，没有密码，成了何老师 |
| 2 | 登录时造一个随机的 `sid`，放进叫 `lesson_sid` 的 cookie，账号编号记在服务器的 `Map` 里；`/me` 拿它去查账 | 登录后是小林；把 `sid` 改成 2，或者改掉一个字，都是 401 |
| 3 | 给 `sid` 写上 `httpOnly`、`secure`、`sameSite: 'lax'`、一小时 | 点“页面看得见的 cookie”，说没有；“我是谁”还是小林；开发者工具里看得到那几项 |
| 4 | 先把 `sid` 的值抄下来，点退出，再用 `curl` 带着抄来的去问 `/me`；没划账就补上 | 改之前，退出了还能用；改之后是 401 |
| 5 | 账上记到几点，查账时看有没有过；把时间临时改成 5 秒试一次 | 5 秒以后“我是谁”是 401；改回一小时 |

### 每步怎么带（只给 AI 看）

只用代码里的假账号。抄 `sid` 时提醒他：这是练习的；真网站上的，谁要都别给，拿到它就等于登录了。

**第 1 步**
- 开发者工具：Chrome 在 Application 里的 Cookies，Firefox 在 Storage 里。双击那个值就能改。
- 必讲：cookie 存在用户手里，他想写什么都行。服务器不能信里面的编号。
- 过关前问：改成 `lesson_account=teacher-1` 这样难猜一点，行不行？
- 参考答案：不行。有规律就猜得出来，要随机的，而且要长。

**第 2 步**
- 提示：① `randomBytes(32).toString('base64url')`，从 `node:crypto` 来。 ② `const sessions = new Map();`，登录时 `sessions.set(sid, { accountId: account.id })`。 ③ `/me` 里先 `sessions.get(req.cookies.lesson_sid)`，再用里面的编号找人，没有就 401。
- 改完要重新登录一次，旧的 `lesson_account` 可以在开发者工具里删掉。
- 必讲：每次登录都发新的，不沿用旧的 `sid`。他要是带着一个旧的来登录，账上那一行也划掉，不然点两次登录，就有两块手牌能用。
- 过关前问：存盘以后再点“我是谁”，怎么变成 401 了？
- 参考答案：`Map` 在内存里，服务器重开就空了。真的项目放数据库或 Redis。

**第 3 步**
- 提示：第三个位置写 `{ httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }`。Express 的 `maxAge` 是毫秒，寄出去的 `Max-Age` 是秒，它会换。
- 必讲：`HttpOnly` 是不让页面里的脚本读，浏览器照样会带。所以“看不见”和“还认得我”可以同时成立。
- 过关前问：写了 `HttpOnly`，用户自己还看得见吗？
- 参考答案：看得见，开发者工具里就有。它挡的是页面里的脚本，不是电脑的主人。

**第 4 步**
- `curl` 这样问：`curl -i --cookie 'lesson_sid=抄来的' http://localhost:3000/me`。
- 提示：① 退出时先 `sessions.delete(req.cookies.lesson_sid)`，再 `clearCookie`。 ② `clearCookie('lesson_sid', …)` 的几项要和发的时候一样，除了时间，不然有的浏览器不删。
- 过关前问：“退出所有设备”怎么做？
- 参考答案：把账上这个账号的每一行都删掉。

**第 5 步**
- 提示：① 登录时多记一个 `expiresAt: Date.now() + 时间`。 ② 查账时到了那一刻就删掉，当没有，刚好到点的也算到了。 ③ 服务器和 cookie 用同一个数。
- 要看清是服务器在算，用 `curl` 带着抄来的 `sid` 等 6 秒再问，这时浏览器那边扔不扔都不相干。
- 过关前问：浏览器到时间会自己扔，服务器为什么还要记？
- 参考答案：抄走的那一份不会自己扔。服务器记着的才算数。
- 收尾：按 Ctrl + C 停掉服务器，在开发者工具里删掉 `lesson_sid` 和 `lesson_account`。

### 跳过小题的答案（只给 AI 看）

1. 不行。cookie 在用户手里，他想写什么都行。
2. 页面里的 JavaScript，尤其是被人塞进来的那种。
3. 在服务器上删掉那个会话。那边的 cookie 够不着，也不用够着。

### 常见错误（只给 AI 看）

- 把 `sid` 放进地址里。地址会进日志、进浏览记录，还会被人转发出去。
- 把 `sid` 存进 `localStorage`，页面里任何脚本都读得到。
- 前端用 `fetch` 去另一个域名时登录不上：没写 `credentials: 'include'`，或者 `SameSite` 不让带。
- 忘了 `await` 存会话就先回答了。这里用 `Map` 没事，换成数据库就会偶尔登录不上。

### 讲清楚

1. 产品问：“用户改了密码，别的手机上能不能马上登出？”你怎么答？
2. 英文试一句：How do sessions and cookies work together?

答案要点（只给 AI 看）：

1. 能。会话记在我们的服务器上，改密码时把他别的会话都删掉，那些手机下一次来就要重新登录。
2. After sign-in, the server saves a session and sends a long random ID in a cookie. The browser sends the cookie back with every request, and the server uses the ID to look up who it is.

### 下一个主题

JWT 是什么，什么时候用：不记账的那种手牌，省了什么，又丢了什么。
