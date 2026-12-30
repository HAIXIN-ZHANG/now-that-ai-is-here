---
name: 用 Google 登录：OAuth 和 OIDC 在做什么
line: 点一下，页面跳走又跳回来，中间闪过去的那几下，替你省了一个密码。
need: 做过会话和 cookie，知道 JWT 是什么
time: 约 60 分钟
out: 和一个假的 Google，把登录的每一步走通
where: signup-api
checked: 2026-12-30
---
## 讲解

点“用 Google 登录”，地址栏闪了几下。先是一个很长的地址，然后是一页“选择账号”，点一下，又是一个很长的地址，闪回原来的网站。右上角已经是你的头像了。

前后三秒。你没有在这个网站上输过密码，它却知道你是谁。

那几下闪的是什么？

### 从前，真的有人直接问你要密码

早些年，有的网站想帮你找朋友，会请你填邮箱的地址，再填邮箱的密码。它替你登录进去，把通讯录抄一份。

很多人填了。这等于把家门钥匙交给送快递的，请他自己进屋拿一下东西。他拿什么，拿几次，你都不知道。想收回来，只能换锁。

后来大家商量出一个办法：不给密码，让房主自己站到门口，说一声“这个人可以拿信箱里的信，别的不行”。这套办法叫 OAuth。

### 一个管能做什么，一个管是谁

这两个名字常常一起出现：

- **OAuth 2.0**：管授权。拿到的是一张通行证，access token，能去取你允许的那几样东西。
- **OpenID Connect（OIDC）**：在 OAuth 上面加了一层，管认证。多给一封信，id token，说明刚才站在门口的是谁。

“用 Google 登录”要的是后一种，因为你想知道的是他是谁。只想读他的日历，才是前一种。

拿 access token 当登录凭证，是个老毛病。通行证上写的是能进哪扇门，没有写是谁在用。

### 闪过去的那几下

拿一个订书的小店来说，一共四步：

| | 谁 | 做什么 |
|---|---|---|
| 1 | 小店 | 把你送去 Google，地址里写着：我是小店，想知道他是谁，完事请他回这里 |
| 2 | 你和 Google | 你在 Google 自己的页面上登录、点同意。小店看不见这一段 |
| 3 | Google | 把你送回小店，地址里带着一个 `code` |
| 4 | 小店的后端 | 拿 `code` 和自己的密钥，悄悄去跟 Google 换那封信 |

第三步为什么不直接把信给你带回来，还要多换一次？

因为地址栏是个敞亮地方。它会留在浏览记录里，会进日志，旁边的人也瞄得见。所以放在那里的，只是一张取件条，用一次就作废，光有它也换不到东西。真正的信，走后端和后端之间那条路。

### 出门前，先记三件小事

小店送你出门以前，要在自己这边记下三样随机的字。每一样防一件事：

- **`state`**：防别人把他的那趟塞给你。回来时地址里要带着一样的，对不上，就不是从我这儿出发的那一趟。
- **PKCE**：防取件条被人半路捡走。出门时交出一串字的哈希，换信时再拿出原来那串。捡到条子的人，拿不出来。
- **`nonce`**：防有人拿一封旧信来用。它会写进信里，收到时看看是不是这一趟的。

PKCE 里那一步，就是算一次 SHA-256：

```js
import { createHash } from 'node:crypto';

const verifier = 'a-long-random-string-kept-at-home';
const challenge = createHash('sha256').update(verifier).digest('base64url');
console.log(challenge);
```

打印出来：

```text
pXoNG73DZgC6DgQzi4rIv8cY0x9TbuJxaY-q8T1WEfY
```

`challenge` 可以给所有人看，谁也倒不回 `verifier`。真的用时，`verifier` 要每趟随机造一个。

### 信到了，要认

那封 id token 就是一封 JWT，照认章的规矩来：章对不对，是不是 Google 写的，是不是写给我这个小店的，过期没有，`nonce` 对不对。

里面写着一个 `sub`，是这个人在 Google 那边的编号。**认人要用它，别用邮箱。** 邮箱会换，公司的邮箱还会转给下一个员工。Google 的文档也是这么说的：`sub` 不会变，邮箱可能会变。

第一次来，建一个账号，记下“Google，这个编号”。第二次来，找得到，就还是他。

有个坑要留神：有人先用邮箱和密码注册过，后来点了 Google 登录，邮箱一样。要不要自动并成一个？并错了，等于把别人的账号送出去。先请他用老办法登录一次，再绑上，比较稳。

### 然后，就没 Google 的事了

认出来以后，小店给他开一个自己的会话，发一个自己的 cookie。从这儿往后，和用密码登录没有两样。

他在小店点“退出”，退的是小店，Google 那边还登录着。反过来也一样。

### 真的要做的时候

真的要去 Google 的控制台登记你的网站，拿一个 `client_id` 和一个密钥，再写清楚允许送回哪些地址。那个地址要一字不差，差一道斜线都不行，这一步卡住的人最多。

密钥放在环境变量里，只在后端用。

自己从头写，是为了看懂那几下在闪什么。真的产品，用一个大家都在用的库，或者现成的登录服务，把这些检查交给它。FastAPI 那边也是一样的四步，`OAuth2PasswordBearer` 只是名字里有 OAuth，它管的是另一种情形，不是这一套。

## 主题 · 用 Google 登录：OAuth 和 OIDC 在做什么

### 开始前问

1. 你平时用哪家的账号登录别的网站？点了以后，地址栏里先后出现过哪几个网站的名字？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express cookie-parser jose`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express cookie-parser jose
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

今天不碰真的 Google，也不用登记。下面有一个假的，几步和真的一样，在自己电脑上开。不要输入任何真的账号和密码。

用 VS Code 打开这个文件夹，再建一个小文件夹 `google`，已经有同名的，就换个名字。两个文件都放在里面。

`google/fake-google.js`，假的 Google，不用改：

```js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

// 一个假的 Google，只在自己电脑上用。走的几步和真的一样，名字和密钥都是编的。
const issuer = 'http://localhost:4000';
const client = { id: 'signup-practice', secret: 'not-a-real-secret', redirect: 'http://localhost:3000/callback' };
const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = { ...(await exportJWK(publicKey)), kid: 'fake-1', alg: 'RS256' };
const codes = new Map();

const app = express();
app.use(express.urlencoded());

app.get('/authorize', (req, res) => {
  const { client_id, redirect_uri, response_type, scope = '', state = '', nonce, code_challenge, code_challenge_method } = req.query;
  if (client_id !== client.id || redirect_uri !== client.redirect || response_type !== 'code' || !scope.split(' ').includes('openid')) {
    res.status(400).send('client_id、redirect_uri、response_type 或 scope 不对');
    return;
  }
  if (!code_challenge || code_challenge_method !== 'S256') {
    res.status(400).send('要带 code_challenge，code_challenge_method 是 S256');
    return;
  }
  const code = randomBytes(16).toString('hex');
  codes.set(code, { nonce, code_challenge, expiresAt: Date.now() + 60_000 });
  const back = new URL(redirect_uri);
  back.search = new URLSearchParams({ code, state });
  res.send(`<!doctype html><meta charset="utf-8"><title>假的 Google</title>
<h1>假的 Google</h1><p>“课程报名”想知道你是谁，还有你的邮箱。</p>
<p><a href="${back.href.replaceAll('&', '&amp;')}">用 小林（lin@example.com）继续</a></p>`);
});

app.post('/token', async (req, res) => {
  const { client_id, client_secret, code, code_verifier = '', redirect_uri, grant_type } = req.body ?? {};
  const saved = codes.get(code);
  codes.delete(code);
  const challenge = createHash('sha256').update(code_verifier).digest('base64url');
  if (client_id !== client.id || client_secret !== client.secret) {
    res.status(401).json({ error: 'invalid_client' });
    return;
  }
  if (grant_type !== 'authorization_code' || redirect_uri !== client.redirect || !saved || saved.expiresAt < Date.now() || saved.code_challenge !== challenge) {
    res.status(400).json({ error: 'invalid_grant' });
    return;
  }
  const id_token = await new SignJWT({ email: 'lin@example.com', email_verified: true, name: '小林', nonce: saved.nonce })
    .setProtectedHeader({ alg: 'RS256', kid: 'fake-1' })
    .setIssuer(issuer)
    .setAudience(client.id)
    .setSubject('108234567890')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(privateKey);
  res.json({ access_token: randomBytes(16).toString('hex'), token_type: 'Bearer', expires_in: 3600, id_token });
});

app.get('/keys', (req, res) => {
  res.json({ keys: [jwk] });
});

app.listen(4000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('假的 Google 开了：4000');
});
```

`google/signin.js`，你的网站：

```js
import express from 'express';
import cookieParser from 'cookie-parser';
import { createHash, randomBytes } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const provider = 'http://localhost:4000';
const client = { id: 'signup-practice', secret: 'not-a-real-secret', redirect: 'http://localhost:3000/callback' };
const random = () => randomBytes(32).toString('base64url');
const cookie = { httpOnly: true, sameSite: 'lax' };

const trips = new Map(); // 出门去登录、还没回来的人
const sessions = new Map(); // 已经登录的人
const accounts = []; // { id, provider, sub, email, name }

const app = express();
app.use(cookieParser());

app.get('/', (req, res) => {
  const account = sessions.get(req.cookies.lesson_google);
  if (account) {
    // 名字是别人写的，当纯文字给，不拼进网页里。
    res.type('text').send('你好，' + account.name + '，你是 ' + account.id + ' 号');
    return;
  }
  res.send('<!doctype html><meta charset="utf-8"><title>课程报名</title><p><a href="/login">用（假的）Google 登录</a></p>');
});

app.get('/login', (req, res) => {
  res.status(501).send('第 1 步写这里');
});

app.get('/callback', async (req, res) => {
  res.status(501).type('text').send('第 2、3 步写这里。地址里带回来的是：' + Object.keys(req.query).join('、'));
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('课程报名开了：http://localhost:3000');
});
```

两个终端都 `cd` 到 `google` 里，一个运行 `node fake-google.js`，一个运行 `node --watch signin.js`。看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。

cookie 不分端口，别的项目在 localhost 上放的，这里也看得见，还可能被盖掉。所以另开一个空的浏览器配置来练：Chrome 和 Edge 点右上角的头像，加一个，不用登录；Firefox 在地址栏打 `about:profiles`。今天的 cookie 都用 `lesson_` 开头，看和删都只管这个开头的，别的不动。用它打开 `http://localhost:3000`。

### 跳过小题

1. （第 1 步）OAuth 和 OIDC，哪个是用来知道“他是谁”的？
2. （第 2 步）为什么先带回来一个 `code`，不直接把信放在地址里？
3. （第 4 步）认人用 `sub` 还是用邮箱？

### 学完能做到

- 说得出跳来跳去的四步，每一步是谁对谁。
- 用 `state`、PKCE 和 `nonce`，说得出各防什么。
- 验过信以后，用 `sub` 找人，开自己的会话。

### 不讲

在 Google 控制台登记、读他的日历或邮件、refresh token、同一个人有两种登录怎么合并。

### 依据

[Google：OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)、[OpenID Connect 标准](https://openid.net/specs/openid-connect-core-1_0.html)、[OAuth 安全建议：RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)、[jose](https://github.com/panva/jose)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `/login`：造 `state`、`nonce`、`verifier`，记在 `trips` 里，用 cookie 记住是哪一趟；把人送去 `/authorize` | 点登录，看到“假的 Google”；地址里指得出是谁要问、问什么、完事回哪儿 |
| 2 | 点继续，回到 `/callback`；先对 `state`，再拿 `code` 去 `/token` 换信 | 终端里打印出换回来的东西有哪几项（只打印名字），里面有 `id_token` |
| 3 | 用 `/keys` 里的公钥验 `id_token`，看是谁写的、写给谁，再对 `nonce` | 终端里看到 `sub`、`email` 和 `name` |
| 4 | 用 `sub` 找账号，没有就建一个；开自己的会话，回首页 | 首页是“你好，小林，你是 1 号”；删掉 `lesson_google` 这个 cookie 再登录一次，还是 1 号 |
| 5 | 捣三次乱：换一个无痕窗口打开那个“继续”的地址；登录成功后，按后退再点一次继续；把地址里的 `code` 改几个字 | 三次都进不去，说得出各是被哪一样挡住的 |

### 每步怎么带（只给 AI 看）

全程只用这个假的。他想换成真的 Google，先做完，再照官方页面自己登记；密钥不要贴过来。

**第 1 步**
- 提示：① `const trip = { state: random(), nonce: random(), verifier: random(), expiresAt: Date.now() + 10 * 60 * 1000 };`，再造一个随机的 `id`，`trips.set(id, trip)`，`res.cookie('lesson_trip', id, { ...cookie, maxAge: 10 * 60 * 1000 })`。 ② 地址用 `new URL(provider + '/authorize')`，`url.search = new URLSearchParams({ … })`，省得自己处理冒号和斜线。 ③ 要带八样：`client_id`、`redirect_uri`、`response_type: 'code'`、`scope: 'openid email profile'`、`state`、`nonce`、`code_challenge`、`code_challenge_method: 'S256'`。
- `code_challenge` 是 `verifier` 的 SHA-256，用 `base64url`。
- 假的 Google 说哪样不对，就去看哪样。真的也会这样，最常见的是 `redirect_uri_mismatch`。
- 过关前问：`scope` 里没有 `openid`，会怎样？
- 参考答案：那就只是 OAuth，要到的是通行证，没有那封说明是谁的信。这个假的会直接回 400。

**第 2 步**
- 提示：① 用 cookie 里的 `lesson_trip` 找到那一趟，找到就从 `trips` 里删掉，一趟只能用一次。 ② 没有这一趟，或者过了 `expiresAt`，或者 `state` 不一样，回 400，`return`。cookie 上的 10 分钟是浏览器那边的，抄走的那份不会自己扔，这边也要看。 ③ 换信是 `fetch(provider + '/token', { method: 'POST', body: new URLSearchParams({ … }) })`，要六样：`grant_type: 'authorization_code'`、`code`、`redirect_uri`、`client_id`、`client_secret`、`code_verifier`。
- 打印用 `Object.keys(…)`。真的项目里，token 整个打进日志，就等于漏了。
- 必讲：这一步是后端对后端，浏览器看不到，密钥也不会经过它。
- 过关前问：别人在你的浏览记录里翻到了那个 `code`，能换到信吗？
- 参考答案：换不到。用过就作废；没用过，他也没有密钥和 `verifier`。

**第 3 步**
- 提示：① 文件上面写 `const keys = createRemoteJWKSet(new URL(provider + '/keys'));`。 ② `jwtVerify(id_token, keys, { algorithms: ['RS256'], issuer: provider, audience: client.id, requiredClaims: ['sub', 'iat', 'exp', 'nonce'] })`。 ③ 库只看这几样在不在，不看写了什么：`payload.sub` 要是不空的文字，`payload.nonce` 要和这一趟记下的一样。哪一样不对都回 400，不往下走，会话在这些都过了以后才开。
- 真的 Google，公钥的地址写在它的 discovery 文件里，`iss` 是 `https://accounts.google.com`。
- 过关前问：不看 `audience`，会出什么事？
- 参考答案：他在别的网站登录时得到的信，也能拿来进你的网站。那个网站要是坏人开的，就能装成他。

**第 4 步**
- 提示：① 找的时候看两样：`provider === 'google'` 和 `sub`。 ② 会话和上个主题一样：随机的 `sid`，`sessions.set(sid, account)`，发一个叫 `lesson_google` 的 cookie，`res.redirect('/')`。
- 要再登录一次，在开发者工具里删掉 `lesson_google`，刷新首页，再点登录。
- `signin.js` 一存盘，账号和会话都清空，都回到 1 号，那不算数；要在不存盘的情况下登录两次。
- 过关前问：小林换了邮箱，再登录，还是 1 号吗？
- 参考答案：是，认的是 `sub`。邮箱可以顺手更新一下，先看信里的 `email_verified` 是不是 `true`，不是的，只当是他自己填的。

**第 5 步**
- 第一次：无痕窗口里没有 `lesson_trip` 这个 cookie，找不到那一趟。在“继续”两个字上点右键，复制链接地址。要在正常窗口点之前复制。
- 第二次：那一趟用过就删了，`lesson_trip` 的 cookie 也清了。
- 第三次：`state` 是对的，拿着错的 `code` 去换，对方回 `invalid_grant`，换不到。
- 收尾：两个终端都停掉，在开发者工具里删掉 `lesson_google` 和 `lesson_trip`。
- 过关前问：第一次要是没挡住，坏处是什么？受害的人明明登录的是坏人的账号。
- 参考答案：他不知道，就把自己的地址、卡、文件存进了坏人的账号里。

### 跳过小题的答案（只给 AI 看）

1. OIDC。OAuth 管的是能拿什么。
2. 地址会留在记录和日志里。`code` 只能用一次，还要密钥和 `verifier` 才换得到。
3. `sub`。邮箱会换，还会转给别人。

### 常见错误（只给 AI 看）

- 拿 access token 当“他是谁”的证明。
- `id_token` 解开就用，没有验。
- 把 `client_secret` 写进前端。前端的代码谁都看得见。
- `redirect_uri` 允许随便填，等于请坏人把 `code` 收走。
- 看到一样的邮箱，就自动并成一个账号。
- 把这里的 cookie 照抄到线上。练习走的是 `http`，没有写 `secure`，线上要加上。

### 讲清楚

1. 产品问：“用户用 Google 登录，我们拿得到他的 Google 密码吗？”你怎么答？
2. 英文试一句：What happens when a user clicks "Sign in with Google"?

答案要点（只给 AI 看）：

1. 拿不到，他是在 Google 自己的页面上登录的。我们拿到的是一封信，写着他在 Google 的编号、邮箱和名字。
2. We send the user to Google. They sign in there, and Google sends them back with a one-time code. Our server exchanges the code for an ID token, checks it, finds the account by its subject ID, and starts our own session.

### 下一个主题

谁能改这条数据：登录了，也认得是谁了，可是他改的是别人的。
