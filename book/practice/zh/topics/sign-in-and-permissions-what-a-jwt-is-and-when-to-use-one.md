---
name: JWT 是什么，什么时候用
line: 登录服务停了十分钟，别的服务都跟着不认人了。
need: 做过登录和会话，会开两个终端
time: 约 50 分钟
out: 两个服务，一个发信，一个自己认章
where: signup-api
checked: 2026-12-30
---
## 讲解

从前出远门办事，怀里揣一封介绍信：兹有某某同志，前往贵处联系工作，请予接洽。落款，日期，一个红章。

到了地方，人家不用打电话回去问。看一眼章，是那个单位的，日期没过，就给你倒茶了。

那时候打一个长途电话，要排半天队。这封信省的，就是那个电话。

### 不想每次都打电话

网站小的时候，登录、报名、付款都在一个程序里。认人就翻自己的账本，会话就是这么做的，很好用。

后来拆成了几个：一个管登录，一个管报名，一个管发票。账本在登录那边。报名服务收到一个请求，想知道是谁，得去问登录服务；发票服务也去问；每个请求都问一次。

登录服务要是停了十分钟，谁也不认得谁，全都停了。

介绍信的办法是：登录的时候，把“是谁、到几点”写在信上，盖一个章。以后不管去哪个服务，人家自己认章就行。

这封信最常见的一种格式，叫 JWT（JSON Web Token）。

### 信封是透明的

它是一长串字，两个点隔成三段：信头、内容、章。前两段看着像密文，其实只是换了一种写法：

```js
const letter = 'eyJhbGciOiJFZERTQSJ9.eyJzdWIiOiIyMSIsImF1ZCI6Imludm9pY2VzIiwiZXhwIjoxNzk4NTk5NjAwfQ.c2lnbmF0dXJl';
const [head, body] = letter.split('.');
console.log(Buffer.from(head, 'base64url').toString());
console.log(Buffer.from(body, 'base64url').toString());
```

打印出来：

```text
{"alg":"EdDSA"}
{"sub":"21","aud":"invoices","exp":1798599600}
```

没有用到任何钥匙，谁都读得出来。所以信里别写不想给人看的东西。

那几个三个字母的词是约好的：

- `sub`：说的是谁；
- `iss`：谁写的信；
- `aud`：写给谁的；
- `exp`：到什么时候作废，从 1970 年算起的秒数。

### 章，一个人刻，大家认

内容谁都能读，也都能改。改了会怎样？章对不上了。

章不是真的印上去的，是拿前两段加上一把钥匙算出来的，叫签名。信上动一个字，签名就不对；没有钥匙，也算不出新的。

钥匙有两种用法：

- **同一把**：盖章和认章用同一把（比如 `HS256`）。简单，适合一个程序自己发、自己收。可是要分给三个服务，就有三个地方能漏，而且人人都能盖章。
- **一对**：私钥盖章，只有登录服务有；公钥认章，谁都可以拿去（比如 `EdDSA`、`RS256`）。报名服务只认得出，盖不了。

拆成几个服务以后，用的多半是第二种。公钥放在一个大家都能取的地址，认章的人取一次，记下来，之后登录服务停了，也不耽误他认人。

### 认章，要认三样

章是真的，还不够。

一封写给发票服务的信，拿去报名服务，章也是真的。所以要看 `aud`：是写给我的吗？再看 `iss`：是我信得过的那家写的吗？再看 `exp`：过了没有？信上要是根本没写日期，也别收，不少库见到没写的，会当它永远有效。

还有一样要自己写死：用哪种算法。信头里写着 `alg`，可不能它说什么就信什么，拿信的人什么都写得出来。

这些不要自己动手写。用一个大家都在用的库，把这几样都填给它，让它一起看。Node.js 里常用 `jose`，Python 里常用 `PyJWT`。

### 信寄出去，收不回来

代价也在这儿。

早上给丁师傅开了介绍信，写着“仓库管理员”，下午他不干了。信还在他怀里，章是真的，日期没过，仓库照样给他开门。没人打电话，也就没人知道。

会话那边，把账上那一行划掉就行。这边没有账。

常见的补救是写短一点：信只管五分钟、十分钟，到期了回登录服务换一封新的，换的时候再看他还在不在。那么最坏也就是十分钟。换信用的那张长一点的凭证，叫 refresh token，它是记账的。

所以多数做法，到头来还是有一本账，只是不用每次都翻。

### 该用哪个

| 你的情况 | 用 |
|---|---|
| 一个网站，一个后端 | 会话。简单，说停就停 |
| 好几个服务，不想每次都问 | JWT，写短一点 |
| 给别的公司的程序用 | JWT 常见，也要看对方要什么 |
| 用 Google 之类的登录 | 它给你的那封就是 JWT，认完以后，自己的网站还是可以用会话 |
| “听说 JWT 比较新” | 会话 |

FastAPI 的官方教程用的是 JWT，很多人就以为非它不可。教程选它，是因为几行就能讲完，不用先搭一本账。你的网站只有一个后端，照样可以用会话。

放在浏览器里的话，JWT 也该放进 `HttpOnly` 的 cookie。放进 `localStorage`，页面里随便哪段脚本都能把信抄走。

## 主题 · JWT 是什么，什么时候用

### 开始前问

1. 你用过的项目，登录以后靠什么认人？不知道也没关系，今天做完可以回去看一眼。

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express jose`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express jose
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，再建一个小文件夹 `jwt`，已经有同名的，就换个名字。钥匙和 token 都会写在里面，要一个空的。

第一个文件先建 `jwt/.gitignore`，写两行：`private-key.json` 和 `lesson-token.txt`。后面会造出这两个文件，先挡住，再造。`cd jwt` 进去，敲 `git check-ignore private-key.json lesson-token.txt`，两个名字都打印出来才算挡住，少一个就先别往下。说 `not a git repository`，是这里还没有归 Git 管，那两行留着就行。

下面四个文件也放在 `jwt` 里。

`jwt/login.js`，登录服务：

```js
import express from 'express';
import { randomUUID } from 'node:crypto';

// 登录服务，管着账号。练习用的假账号，真的项目里密码只存哈希。
const accounts = [
  { id: 1, email: 'lin@example.com', password: 'three-red-umbrellas', role: 'student' },
  { id: 2, email: 'he@example.com', password: 'tea-before-class', role: 'teacher' },
];
const tokens = new Map();

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const account = accounts.find((item) => item.email === email && item.password === password);
  if (!account) {
    res.status(401).json({ error: '邮箱或密码不对' });
    return;
  }
  const token = randomUUID();
  tokens.set(token, account.id);
  res.json({ token });
});

app.get('/whoami', (req, res) => {
  const token = req.get('Authorization')?.replace('Bearer ', '');
  const account = accounts.find((item) => item.id === tokens.get(token));
  if (!account) {
    res.status(401).json({ error: '不认得' });
    return;
  }
  res.json({ id: account.id, role: account.role });
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('登录服务开了：3000');
});
```

`jwt/seats.js`，名额服务，是另一个程序：

```js
import express from 'express';

// 名额服务，是另一个程序。它不管账号，要知道是谁，就去问登录服务。
const courses = [{ id: 1, name: '英语', left: 3 }];

async function whoIs(token) {
  const res = await fetch('http://127.0.0.1:3000/whoami', { headers: { Authorization: 'Bearer ' + token } });
  return res.ok ? res.json() : null;
}

const app = express();

app.post('/courses/1/seats', async (req, res) => {
  const token = req.get('Authorization')?.replace('Bearer ', '') ?? '';
  const person = await whoIs(token);
  if (!person) {
    res.status(401).json({ error: '先登录' });
    return;
  }
  if (person.role !== 'teacher') {
    res.status(403).json({ error: '只有老师能加名额' });
    return;
  }
  courses[0].left += 1;
  res.json({ left: courses[0].left });
});

app.listen(3001, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('名额服务开了：3001');
});
```

`jwt/try.js`，装成前端：

```js
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

// token 只放在这个文件旁边。能拿它进门，所以不打印出来。
const file = new URL('./lesson-token.txt', import.meta.url);
const [what, who = 'he'] = process.argv.slice(2);
const passwords = { lin: 'three-red-umbrellas', he: 'tea-before-class' };

if (what === 'login') {
  const res = await fetch('http://127.0.0.1:3000/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: who + '@example.com', password: passwords[who] }),
  });
  const { token } = await res.json();
  writeFileSync(file, token, { flag: 'wx', mode: 0o600 }); // 已经有一份就停，不盖掉
  console.log(res.status, '收好了，一共 ' + token.split('.').length + ' 段');
}
if (what === 'logout') {
  rmSync(file);
  console.log('扔掉了');
}
if (what === 'seats') {
  const token = readFileSync(file, 'utf8').trim();
  const res = await fetch('http://127.0.0.1:3001/courses/1/seats', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
  });
  console.log(res.status, (await res.text()).split('\n')[0]);
}
if (what === 'peek') {
  const [head, claims] = readFileSync(file, 'utf8').split('.');
  for (const part of [head, claims]) console.log(Buffer.from(part, 'base64url').toString());
}
if (what === 'forge') {
  const [head, claims, signature] = readFileSync(file, 'utf8').trim().split('.');
  const changed = { ...JSON.parse(Buffer.from(claims, 'base64url').toString()), role: 'teacher' };
  writeFileSync(file, [head, Buffer.from(JSON.stringify(changed)).toString('base64url'), signature].join('.'));
  console.log('改成 teacher 了，签名没动');
}
```

`jwt/make-key.js`，第 2 步造钥匙用：

```js
import { writeFileSync } from 'node:fs';
import { exportJWK, generateKeyPair } from 'jose';

const { privateKey } = await generateKeyPair('EdDSA', { extractable: true });
const jwk = { ...(await exportJWK(privateKey)), kid: 'key-1', alg: 'EdDSA' };
writeFileSync('private-key.json', JSON.stringify(jwk), { flag: 'wx', mode: 0o600 });
console.log('私钥写进 private-key.json 了，别给任何人看');
```

三个终端都 `cd` 到 `jwt` 里：

- 第一个运行 `node --watch login.js`，这是登录服务。
- 第二个运行 `node --watch seats.js`，这是名额服务。
- 第三个留着敲：`node try.js login` 是何老师登录，`node try.js seats` 是给英语加一个名额，`node try.js logout` 是扔掉手里的 token。手里还有一份就去登录，同一个人也会报 `EEXIST`。

两边都说“开了”再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。这次用 3000 和 3001 两个，写在好几个文件里，要换就一起换。

### 跳过小题

1. （第 2 步）拿到一封 JWT，没有钥匙，读得出内容吗？改得了吗？
2. （第 3 步）名额服务为什么只要公钥？
3. （第 5 步）只有一个网站、一个后端，用会话还是 JWT？

### 学完能做到

- 说得出 JWT 三段是什么，签名管什么、不管什么。
- 用私钥签、公钥验，验的时候看清是谁写的、写给谁、过没过期。
- 按情况在会话和 JWT 之间选一个，说得出代价。

### 不讲

refresh token 怎么做、换钥匙、放在浏览器哪里的细节、OAuth（下一个主题）。

### 依据

[JWT 标准：RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html)、[JWT 安全建议：RFC 8725](https://www.rfc-editor.org/rfc/rfc8725.html)、[jose](https://github.com/panva/jose)、[OWASP：管理会话](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 登录，加一个名额；停掉登录服务，再加一次；重新开着 | 第一次是 200；停了以后是 500，名额服务一个人也不认得 |
| 2 | 造一对钥匙；登录服务改成发 JWT：里面有 `sub`、`role`、`iss`、`aud`，10 分钟到期；`node try.js logout` 扔掉第 1 步那份，再登录，`node try.js peek` 看内容 | 登录时说一共 3 段；不用钥匙就读出了 `role` |
| 3 | 登录服务用 `/keys` 给出公钥；名额服务自己验，不再去问 `/whoami` | 加过一次名额后，停掉登录服务，还能再加；`/keys` 里没有 `d` 那一项 |
| 4 | 先把登录服务开回来。扔掉旧的，用 `node try.js login lin` 换成学生，再 `node try.js forge` 把自己改成老师；然后扔掉改过的，换何老师登录，先加一次，再把名额服务要的 `audience` 临时改成别的 | 学生是 403，改了是 401；何老师先是 200，换了 `audience` 是 401 |
| 5 | 把到期时间改成 40 秒；扔掉第 4 步那份，何老师再登录；马上在 `login.js` 里把何老师改成 `student`，看还能不能加名额；再填一张四行的选择表 | 40 秒之内还能加，之后是 401；四种情况各选了一种，说得出理由 |

第 5 步的四种情况：只有一个网站和一个后端的报名系统；登录、名额、发票三个分开的服务；一开除就必须马上进不来的后台；给合作学校的程序用的接口。

### 每步怎么带（只给 AI 看）

`private-key.json` 和 token 都不要请他贴过来。

**第 1 步**
- 必讲：现在每加一次名额，名额服务都要去问一次。登录服务是所有人的依靠，它停了，大家都停。
- 过关前问：不拆成两个服务，还有这个麻烦吗？
- 参考答案：没有。同一个程序翻自己的账本就行。这正是多数小网站不需要 JWT 的原因。

**第 2 步**
- 先运行 `node make-key.js` 造钥匙。再跑一次会报 `EEXIST`，那是故意的，不会盖掉旧的。
- 提示：① 读钥匙：`const jwk = JSON.parse(readFileSync('private-key.json', 'utf8')); const privateKey = await importJWK(jwk);`。 ② 签：`new SignJWT({ role: account.role }).setProtectedHeader({ alg: 'EdDSA', kid: 'key-1' }).setSubject(String(account.id)).setIssuer('http://127.0.0.1:3000').setAudience('seats').setIssuedAt().setExpirationTime('10m').sign(privateKey)`，前面要 `await`，所以路由要是 `async`。
- 必讲：签了名，没有加密。读得出，改不了。
- 这时名额服务还去问 `/whoami`，会是 401，下一步就换掉。
- 过关前问：为什么这里把 `role` 放进去？有什么坏处？
- 参考答案：名额服务不用再去查。坏处是角色改了，要等到这封信过期才算。

**第 3 步**
- 提示：① 公钥是从钥匙文件里挑出能公开的几样：`const { kty, crv, x, kid, alg } = jwk;`，`/keys` 回 `{ keys: [{ kty, crv, x, kid, alg }] }`。挑要的，不是删掉不要的：换成 RSA 的钥匙，私的不止 `d` 一样，只删 `d` 就全漏了。 ② 名额服务：`const keys = createRemoteJWKSet(new URL('http://127.0.0.1:3000/keys'));`，`await jwtVerify(token, keys, { algorithms: ['EdDSA'], issuer: 'http://127.0.0.1:3000', audience: 'seats', requiredClaims: ['sub', 'exp'] })`，要的在 `payload` 里。 ③ 放进 `try`，不对就 `return null`，在终端打印 `error.code`。
- 顺序很要紧：先加一次，它才取过公钥。没取过就停掉登录服务，当然取不到。`seats.js` 存盘重开后也要先加一次。
- 必讲：四样都要写：算法、谁写的、写给谁、一定要有到期时间。信上有 `exp`，库会自己看过没过；信上根本没写，它默认放行，那封信就永远有效，所以要写 `requiredClaims`。`d` 是私钥，漏出去，谁都能写信。
- 过关前问：要是用 `HS256`，两边同一把，名额服务能做什么它不该做的事？
- 参考答案：它也能自己签一封，说谁是老师就是老师。

**第 4 步**
- 终端里能看到原因：改过的是 `ERR_JWS_SIGNATURE_VERIFICATION_FAILED`，写给别人的是 `ERR_JWT_CLAIM_VALIDATION_FAILED`。
- 试 `audience` 一定要用没改过的信。拿那封改过的去试，先挡住它的是签名，看不出 `audience` 管没管用。
- 过关前问：为什么对外只回一句“先登录”，不说是哪一种？
- 参考答案：说细了是在帮改信的人。原因留在自己的日志里。
- 试完把 `audience` 改回 `seats`。

**第 5 步**
- 改 `login.js` 存盘，登录服务会重开，钥匙在文件里，没有变，所以旧信还认。
- 表的参考答案：第一种，会话；第二种，JWT，写短一点；第三种，会话，或者 JWT 加上每次查一下还在不在，那也就等于记账了；第四种，常用 JWT 或者 API key，看对方。说得出代价就过。
- 过关前问：把 JWT 写成 30 天到期，省得老登录，行不行？
- 参考答案：不好。漏了一封，30 天里收不回来。
- 试完把时间改回 `10m`，何老师改回 `teacher`。
- 收尾：三个终端都停掉。`node try.js logout` 扔掉 token。`private-key.json` 是这次在 `jwt` 里造的，以后不练了，删这一个。

### 跳过小题的答案（只给 AI 看）

1. 读得出，改不了，改了签名就对不上。
2. 公钥只能认，不能签。漏了也没人能拿它写信。
3. 会话。简单，还能随时停掉。

### 常见错误（只给 AI 看）

- 只 `decodeJwt` 不验，就拿里面的编号去用。解开不等于验过。
- 信里放手机号、地址。谁都读得出来。
- 不写 `algorithms`，或者不看 `aud`，或者没有 `exp` 的信也收。
- 说“JWT 不用存东西，所以更安全”。它省的是查账，安全上反而多了一件收不回来的事。

### 讲清楚

1. 同事说：“现在都用 JWT，会话过时了。”你怎么回？
2. 英文试一句：When would you use a JWT instead of a session?

答案要点（只给 AI 看）：

1. 看情况。只有一个后端，会话更简单，还能马上停掉。有好几个服务要各自认人，JWT 才省事，代价是发出去收不回来，要写短一点。
2. I'd use a JWT when several services need to check who the user is without calling the login service each time. For a single app I'd keep sessions, because I can end them at any moment.

### 下一个主题

用 Google 登录：OAuth 和 OIDC 在做什么：介绍信由别人来写。
