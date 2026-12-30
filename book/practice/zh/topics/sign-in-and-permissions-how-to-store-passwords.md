---
name: 密码怎么存
line: 点了“忘记密码”，网站把你的老密码原样寄了回来。真贴心，也真吓人。
need: 会写函数和 async，用 Node.js 跑过文件
time: 约 45 分钟
out: 两个函数，一个存密码，一个对密码
where: signup-api
checked: 2026-12-30
---
## 讲解

点了“忘记密码”，过一会儿收到一封信：“您的密码是 xiaomao2019。”

是那个密码，一个字也没错。省事是省事，可是再想一想：它怎么会知道？

它寄得回来，就说明存着的那份变得回原来的样子：要么原样放着，要么锁了一层，钥匙也在它手里。哪天数据库连着钥匙一起被人拿走，拿走的人也看得见。而这个 `xiaomao2019`，你在另外六个网站上也用着。

### 网站不该知道你的密码

听着有点怪：你每次登录都把密码告诉它，它怎么能不知道？

办法是只留一个认得出、但倒不回去的样子。肉可以绞成肉馅，肉馅变不回那块肉。下次再来一块，也绞一遍，两份肉馅一模一样，就算是同一块。

这种绞法叫哈希（hash）。

```js
import crypto from 'node:crypto';

const grind = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 20);
console.log(grind('xiaomao2019'));
console.log(grind('xiaomao2020'));
console.log(grind('xiaomao2019'));
```

打印出来：

```text
886cad1606c79ddae949
0d0237a3c9c2e651243f
886cad1606c79ddae949
```

只差一个字，绞出来完全两样；同一个，每次都一样。这里只取了前 20 位，好看清楚。

顺便说，加密是另一回事。加密是锁进箱子，有钥匙就打得开。密码不该打得开，所以用哈希，不用加密。

### 可是它绞得太快了

SHA-256 是个好东西，用来核对文件最合适。拿来存密码，有两个毛病。

第一个，太快。它本来就是为快设计的，普通电脑一秒能算上百万次，专门的显卡还要快得多。偷到表的人不用倒回去，他只要拿一本常用密码的单子，一个一个绞过去，跟表里的比。`123456` 这种，眨眼就对上了。

第二个，一样的密码绞出来一样。表里有四十行长得一样，不用猜也知道，这四十个人用了同一个，多半还是很好猜的那种。

### 每人撒一把不同的盐

第二个毛病好治。绞之前，给每个人加一小段随机的字，叫盐（salt）：

```js continues
console.log(grind('salt-7f3a' + 'xiaomao2019'));
console.log(grind('salt-c01b' + 'xiaomao2019'));
```

打印出来：

```text
6efa2866e18c98ca1438
097cbc85b08a19260fc5
```

同一个密码，两个人存下来的不一样。偷表的人算好一份，只能对一个人，下一个人得从头再算。

盐不用保密，就写在哈希旁边，不然下次自己也没法对。它的用处不是藏，是让每个人都不一样。

### 故意慢一点

第一个毛病，要换一种绞法。有几种算法是专门为密码做的，故意很慢，有的还故意吃内存，让显卡也快不起来。常见的有三个名字：Argon2、scrypt、bcrypt。

Node.js 自带 scrypt，不用装东西：

```js
import { randomBytes, scryptSync } from 'node:crypto';

const salt = randomBytes(16);
const start = performance.now();
const key = scryptSync('xiaomao2019', salt, 32, { N: 16384, r: 8, p: 5 });
const spent = performance.now() - start;
console.log(key.length, spent > 5);
```

打印出来：

```text
32 true
```

在我的电脑上，这一次要一百毫秒上下。登录的人感觉不到，可是猜一百万个，就得一天多。原来是几秒的事。

`N`、`r`、`p` 三个数管多慢、吃多少内存。这一组是 OWASP 那一页列出来的几组之一（2026 年 12 月看的）。那一页最推荐的是 Argon2id，新一点的 Node.js 也自带了，练习里用 scrypt，是因为旧一点的版本也有。电脑一年比一年快，几年后再回去看看该用哪组。

### 存的时候，把做法一起存

表里只存一段哈希，过两年想调慢一点，就麻烦了：老用户的是老做法，你怎么知道哪个是哪个？

所以常见的存法，是把算法、三个数、盐、结果连成一串，像这样的样子：

```text
scrypt$16384$8$5$盐$结果
```

对密码时，从这一串里读出当时的做法，照着再算一遍，再比。

比的那一下也有讲究。用 `===` 比两段字，不一样就早早停下，停得早晚会透露一点消息。Node.js 有个 `timingSafeEqual`，不管哪里不同，花的时间都一样。

### 别的规矩，比想的少

很多网站要你大写、小写、数字、符号各来一个，三个月一换。结果是满世界的 `Xiaomao2019!`，下个季度变成 `Xiaomao2020!`。

美国的标准机构 NIST 现在的说法正好相反：不要规定必须有哪几种字符，也不要定期逼人换，除非真的漏了。要紧的是够长，以及不在那本常用密码的单子上。

也允许人粘贴。用密码管理器的人，密码又长又乱，你不让他粘贴，等于请他换一个短的。

### 用现成的，还是自己写

练习里自己写两个函数，是为了看懂它在做什么。真的产品，注册、登录、找回、防别人一直试，加起来是很大一块，交给用了很多年的库或登录服务，比较睡得着。

FastAPI 那边常用 `pwdlib`，`hash()` 存，`verify()` 对，盐和做法都写在那一串里，道理是一样的。

所以下次再点“忘记密码”，收到的是一个“设一个新的吧”，别嫌它麻烦。它是真的不知道。

## 主题 · 密码怎么存

### 开始前问

1. 你有几个网站用着同一个密码？不用告诉我是什么，只要一个大概的数。

### 起始代码

这个主题只用 Node.js 自带的东西，不用装包。放在 `signup-api` 文件夹里，没有这个文件夹的，到平时放练习的地方建一个：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

终端说 `File exists`，是这里已经有一个，后面的没跑，里面的东西没动，`cd signup-api` 进去接着用就行。先敲 `node -v`，要 22.18 以上。

用 VS Code 打开，新建 `leaked.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import { createHash } from 'node:crypto';

// 练习用的假账号。左边是人，右边是他设的密码。
const accounts = [
  ['lin@example.com', 'sunshine1'],
  ['ya@example.com', 'three-red-umbrellas'],
  ['he@example.com', 'sunshine1'],
  ['qiao@example.com', 'qwerty123'],
];

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const plain = accounts.map(([email, password]) => ({ email, stored: password }));
const hashed = accounts.map(([email, password]) => ({ email, stored: sha256(password) }));

console.log('第一种，原样存：');
console.table(plain);
console.log('第二种，存 SHA-256：');
console.table(hashed.map((row) => ({ ...row, stored: row.stored.slice(0, 16) + '…' })));

// 假装 hashed 这张表被人拿走了。这是大家最爱用的几个密码。
const common = ['123456', 'password', 'qwerty123', 'iloveyou', 'sunshine1', 'football'];
// 从这里往下，写你的“猜密码”。
```

运行 `node leaked.js`。这个练习里只用编出来的密码，自己真的密码一个也不要写进来。

### 跳过小题

1. （第 1 步）加密和哈希，差在哪？密码该用哪个？
2. （第 2 步）为什么不能只存 SHA-256？说两个原因。
3. （第 3 步）盐要不要保密？它是干什么用的？

### 学完能做到

- 说得出密码为什么不能原样存，也不能只存 SHA-256。
- 用自带的 scrypt 写两个函数：一个存，一个对。
- 每个人的盐不同，做法和结果存在一起。

### 不讲

登录接口和会话（下一个主题）、找回密码、两步验证、通行密钥（passkey）、限制别人一直试。

### 依据

[OWASP：存密码](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)、[Node.js：crypto](https://nodejs.org/api/crypto.html)、[NIST SP 800-63B：密码](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `leaked.js`，看两张表 | 第一张里读得出所有人的密码；第二张读不出，但指得出哪两个人用了同一个 |
| 2 | 在文件最下面写几行：把 `common` 里的每个词都算一遍 SHA-256，去第二张表里对 | 打印出三个人的密码：qiao、lin、he；只有 ya 没猜中 |
| 3 | 新建 `passwords.js`，写 `hashPassword(password)`：随机的盐，加上 scrypt，交回一串 `scrypt$16384$8$5$盐$结果`；同一个密码存两次 | 两串都是 `scrypt$16384$8$5$` 开头，后面完全不同 |
| 4 | 写 `checkPassword(password, stored)`，从那一串里读出盐和三个数，再算一遍去比 | 两串都对得上原来的密码；大小写错一个字母，就是 `false`；存着的那串是空的，或者最后一段没了，也是 `false` |
| 5 | 量一量：SHA-256 算 1000 次，`checkPassword` 对 10 次，各多少毫秒；用自己的数算一算，猜一百万个密码各要多久 | 写得出两个时间；差的是几千倍以上 |

### 每步怎么带（只给 AI 看）

提醒他全程只用编的密码。他要是贴了真的，请他去把那个密码换掉。

**第 1 步**
- 必讲：加密有密钥，能解开；哈希没有，倒不回去。网站只需要“对得上”，不需要“看得见”，所以用哈希。
- 过关前问：lin 和 he 的那两行一样，说明什么？
- 参考答案：密码一样。不用知道是什么，就已经漏了一点，而且猜中一个等于猜中两个。

**第 2 步**
- 只给要求。提示：① 两层循环，外面是词，里面是 `hashed`。 ② 比的是 `row.stored === sha256(word)`。
- 必讲：没有人倒回去，是一个一个试出来的。真的单子有几亿个词，SHA-256 快，所以扛不住。
- 过关前问：ya 的 `three-red-umbrellas` 为什么没猜中？
- 参考答案：不在单子上，又长。换一本更大的单子也可能猜中，所以还要让每次猜都很慢。

**第 3 步**
- 提示：① `import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';`，再用 `promisify(scrypt)` 换成能 `await` 的。 ② 盐是 `randomBytes(16)`，长度要 32：`await slow(password, salt, 32, { N: 16384, r: 8, p: 5 })`。 ③ 盐和结果用 `.toString('base64')`，再用 `join('$')` 连起来。base64 里没有 `$`，不会混。
- 必讲：讲解里那个 `scryptSync` 会让整个服务器停下来等它，写接口要用不带 `Sync` 的。
- `N` 改大时会报 `Invalid scrypt params … memory limit exceeded`，那是 Node.js 默认只许用 32 MB，要一起给 `maxmem`。这一组不会碰到。
- 过关前问：盐写在旁边，被一起偷走了，不就白加了？
- 参考答案：没白加。算好的一份只能对一个人，下一个人的盐不同，得从头再算。

**第 4 步**
- 提示：① `const [, N, r, p, salt, key] = stored.split('$');`，三个数要转成数字。 ② 盐和结果用 `Buffer.from(…, 'base64')` 变回来。 ③ `timingSafeEqual` 要两边一样长，所以再算时长度用 `expected.length`。
- 读出来先看一眼：要正好六段，`scrypt` 开头，三个数是自己用过的那一组，结果是 32 个字节。哪样不对就回 `false`，不去算。最后一段要是空的，拿空的比空的，什么密码都对得上。
- 必讲：三个数从那一串里读，不写死。以后调慢了，老用户的照样对得上，等他下次登录时再换成新的。
- 过关前问：用户忘了密码，能把原来的告诉他吗？
- 参考答案：不能，自己也不知道。只能让他设一个新的。

**第 5 步**
- 提示：`performance.now()`，前后减一减。
- 参考：在一台 Mac 上的容器里，SHA-256 算 1000 次约 1 毫秒，`checkPassword` 10 次约 1100 毫秒。照这个算，一百万个，前一种约 1 秒，后一种约 30 个小时。他的数不同没关系，差几个零就对。
- 过关前问：那就调到一次要 10 秒，更安全？
- 参考答案：登录的人要等，而且很多人同时来，服务器会忙不过来，有人可以故意这样拖垮你。OWASP 说一般少于 1 秒。

### 跳过小题的答案（只给 AI 看）

1. 加密能用密钥解开，哈希倒不回去。密码用哈希。
2. 算得太快，常用的密码一试就中；同样的密码结果一样，看得出谁和谁相同。
3. 不用保密，和结果存在一起。它让同样的密码存下来不同，算好的单子用不上。

### 常见错误（只给 AI 看）

- 所有人用同一个盐，写死在代码里。那就又成了一样的密码一样的结果。
- 盐用 `Math.random()`，或者拿邮箱当盐。用 `randomBytes`。
- 先 SHA-256 再存，就以为够了。
- 用 bcrypt 时不知道它只看前 72 个字节，后面的不算。
- 把密码打进日志，`console.log(req.body)`。哈希存得再好，日志里已经有一份了。

### 讲清楚

1. 同事说：“数据库有密码保护，里面原样存没事。”你怎么回？
2. 英文试一句：How would you store user passwords?

答案要点（只给 AI 看）：

1. 备份、日志、有权限的员工、一次注入，都可能让表漏出去。很多人到处用同一个密码，漏的不只是我们家的。存哈希，漏了也不等于密码漏了。
2. I'd never store the password itself. I'd use a slow password hash like Argon2id or scrypt, with a different random salt for each user, and save the settings with the hash so I can make it stronger later.

### 下一个主题

Session 和 cookie：密码对上了，下一个请求来的时候，怎么还认得他？
