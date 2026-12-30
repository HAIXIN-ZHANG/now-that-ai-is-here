---
name: 日志写成搜得到的：别再写“出错了！！！”
line: 本子上记着，看到一只！！没写是什么，也没写在哪儿。
need: 会用 node 开一个小服务器，看得懂 async 函数和 JSON
time: 约 55 分钟
out: 一个请求只写一行的小网站，和三个用日志答得出来的问题
where: courts-logs
checked: 2026-12-31
---
## 讲解

河边观鸟的小屋里，挂着一本公用的本子，谁看到什么，自己写。

五月里有人来问，今年头一只燕子是哪天来的。

小秋往回翻。三月有一页写着，看到一只！！下面一行，跟昨天那只好像。再下面，不是，看错了。

写的人当时一定很高兴。

### 一件事，写一行

程序的日志也常常这样写。走到哪儿，喊一声：来了一个，查一下，写好了，出错了。一个人来的时候，从上往下念，是通顺的。两百个人一起来，喊声就混在一起，出错的是谁，对不上。

所以换一种写法。一件事从头到尾，只写一行，走完了再写，把路上碰到的都放进去。每样东西有自己的名字，名字不变：

```js
const morning = [
  { day: '03-02', bird: '麻雀', where: '芦苇', count: 12, by: '老冯' },
  { day: '03-09', bird: '燕子', where: '桥下', count: 1, by: '小秋' },
  { day: '03-09', bird: '麻雀', where: '桥下', count: 9, by: '老冯' },
  { day: '03-15', bird: '燕子', where: '桥下', count: 6, by: '老冯' },
];

const swallows = morning.filter((row) => row.bird === '燕子');
console.log('头一只', swallows[0].day, swallows[0].where, swallows[0].by);
console.log('都在哪儿', [...new Set(swallows.map((row) => row.where))].join('、'));
```

打印出来：

```text
头一只 03-09 桥下 小秋
都在哪儿 桥下
```

三月九号就来了，是小秋自己写的，她忘了。

存进文件的时候，一行就是一份 JSON。人看着没有一句话那么顺，机器一行一行读，想挑哪一样就挑哪一样。

### 名字起好了，别换

老冯写“桥下”，另一个人写“桥洞底下”，再一个写“老地方”。人知道是一处，机器当成三处。

会拿来挑、拿来数的，写成固定的几个词，`result` 就是 `ok`、`refused`、`failed` 三种，不写成一句话。想多说两句的，另外放一格。慢了多少，写数字，`ms: 142`，不写“有点慢”，没有人数得出一共有几个有点慢。

感叹号也别用来分轻重。老冯看到麻雀也画三个，翻到后来，三个感叹号就是一个句号。分两三种就好，照常的，要留意的，真坏了的，写成固定的词，哪一种算坏，大家先说定。客人来晚一步，场子被人订走，不算坏。

每一行还要一个编号。客人看到的那句“稍后再试”，后面带上它，他打电话来念给你听，就找得到那一行。

### 没写的，问不出来

有一年，下游来了一群谁也没见过的水鸟。来问的人不问几只，问那天刮什么风。

本子上没有风这一格。

出事的时候要问什么，事先不知道。所以一行里多放几样不费事的：从哪里来的，用的是哪一版，哪个场，哪一天，结果是什么，为什么，多久。放的是以后可能拿来分一分的东西，不是把经过再讲一遍。

也有不该放的。电话，名字，密码，客人写的留言，放进去，看日志的人就都看见了，它还会被抄到别的地方，存上很久。要认人，用会员号就够。要知道有没有留言，记几个字，不记写了什么。

### 有人在本子上多写了一行

有个小孩在“备注”那格里写，晒太阳，换了一行，又写：03-01 燕子 40 只。

照着抄下来，本子上就多了一行，跟真的一样：

```js
const note = '晒太阳\n03-01 燕子 40 只';
console.log('03-15 备注 ' + note);
console.log(JSON.stringify({ day: '03-15', note }));
```

打印出来：

```text
03-15 备注 晒太阳
03-01 燕子 40 只
{"day":"03-15","note":"晒太阳\n03-01 燕子 40 只"}
```

外面来的字，直接接在日志后面，就能替你写一行假的。交给 `JSON.stringify`，换行变成两个普通的字，老老实实待在自己那一格里。

### 数，和日志

一天来了多少只，用数的就好，数字小，存得久，能画成线。要问是哪一只、为什么，才翻日志。先看线在哪里拐了弯，再拿着那个时间，来翻本子。

小秋把新的本子画好了格，每一格上面写着名字，最右边多留了一格，写着：风。

头一个来写的是老冯。他在“鸟”那格里写，看到一只！！

## 主题 · 日志写成搜得到的：别再写“出错了！！！”

### 开始前问

1. 你写的程序出错的时候，留下来的是一句什么话？隔一个礼拜再看，看得懂吗？
2. JSON 里，换行会被写成什么样子？不知道的，等一下会看到。
3. 用的是 Mac 还是 Windows？

全在自己电脑上做，不装别的，不花钱。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
阿凯（前台）：会员 m417 打来，说试了三次，都写着“稍后再试”。
他每次都想订 5 号场。是 5 号场坏了吗？

小庄：日志里有二十几个“出错了”，看不出哪个是他的。

老唐：先把日志写清楚，再答他。要答得出三件：他那三次怎么了，
还有没有别人，是不是 5 号场的事。
```

先敲 `node -v`，要 22.18 以上。`cd` 到平时放练习的地方，新建文件夹 `courts-logs`，已经有同名的，先看看里面是什么，别覆盖。里面放三个文件。

`server.mjs`，网站，日志写进 `app.log`：

```js
import { appendFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

writeFileSync('app.log', ''); // 每次重开，日志从头写
const say = (text) => appendFileSync('app.log', text + '\n');

let number = 0;
async function book({ court, day }) {
  say('查一下 ' + court + ' 号场');
  await sleep(20 + (number * 37) % 180);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('日期看不懂');
  if ((number += 1) % 9 === 0) return { ok: false, say: '这个场刚被人订走' };
  say('写好了');
  return { ok: true, say: '订上了' };
}

createServer(async (req, res) => {
  let body = '';
  for await (const part of req) body += part;
  say('来了一个');
  let answer;
  try {
    const input = JSON.parse(body); // court, day, who, phone, note
    say('参数 ' + body);
    answer = await book(input);
  } catch (error) {
    say('!!!!!! 出错了 ' + error.message);
    answer = { ok: false, say: '稍后再试' };
  }
  say('完成');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(answer));
}).listen(3600, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3600'));
```

`visitors.mjs`，今天早上那两百个客人：

```js
import { setTimeout as sleep } from 'node:timers/promises';

// 今天早上的 200 个客人，15 秒跑完
const clients = ['web', 'app-2.2', 'web', 'app-2.3', 'web', 'app-2.2', 'web', 'web'];
const all = [];
let sad = 0;
for (let i = 0; i < 200; i += 1) {
  const client = clients[(i * 5 + Math.floor(i / 8)) % 8];
  const day = 6 + (i * 3) % 14;
  const who = [60, 100, 140].includes(i) ? 'm417' : 'm' + ((i * 53) % 280 + 100);
  const from = who === 'm417' ? 'app-2.3' : client;
  all.push(fetch('http://127.0.0.1:3600/book', {
    method: 'POST',
    headers: { 'x-client': from },
    body: JSON.stringify({
      court: (i * 7) % 8 + 1,
      day: from === 'app-2.3' ? '2027-1-' + day : '2027-01-' + String(day).padStart(2, '0'),
      who,
      phone: '04' + String(10000000 + i * 4391),
      note: i % 40 === 0 ? '谢谢\n完成' : '',
    }),
  }).then((r) => r.json()).then((a) => { if (a.say === '稍后再试') sad += 1; }));
  await sleep(75);
}
await Promise.all(all);
console.log('来了 200 个，看到“稍后再试”的 ' + sad + ' 个');
```

`ask.mjs`，拿来问日志的，第 2 步以后才用得上：

```js
import { readFileSync } from 'node:fs';

// node ask.mjs result=failed who=m417   挑出这几行
// node ask.mjs result=failed by=court   挑出来，再按 court 数一数
const wanted = process.argv.slice(2).map((word) => word.split('='));
const by = wanted.find(([key]) => key === 'by')?.[1];
const rows = [];
let broken = 0;
for (const line of readFileSync('app.log', 'utf8').split('\n').filter(Boolean)) {
  try { rows.push(JSON.parse(line)); } catch { broken += 1; }
}
const found = rows.filter((row) => wanted.every(([key, value]) => key === 'by' || String(row[key]) === value));
if (by) {
  const count = Object.groupBy(found, (row) => String(row[by]));
  for (const [name, list] of Object.entries(count).sort((a, b) => b[1].length - a[1].length)) console.log(String(list.length).padStart(5) + '  ' + by + '=' + name);
} else for (const row of found) console.log(JSON.stringify(row));
console.log('一共 ' + found.length + ' 行' + (broken ? '，另有 ' + broken + ' 行读不懂' : ''));
```

开两个终端，都在这个文件夹里，一个敲 `node server.mjs`，一个敲 `node visitors.mjs`，等十五秒。改过 `server.mjs`，要停下来重开，日志会从头写。说 3600 被占了，把两个文件里的 3600 一起换成别的。

### 跳过小题

1. （第 1 步）一个网站同时有五十个人在用。日志里“开始付款”下面一行是“付款失败”，能说这两行是同一个人吗？
2. （第 2 步）日志里写着“用户说太慢了”和“耗时有点长”。想知道今天有几次超过一秒，数得出来吗？
3. （第 4 步）为了好查，把客人的手机号也写进每一行。会有什么麻烦？

### 学完能做到

- 把一个请求写成一行 JSON，名字固定，编号、结果、原因、多久都在。
- 用日志答得出“谁、几次、是不是只有他、跟什么有关”。
- 说得出哪些不能写进去，为什么外面来的字不能直接接上去。

### 不讲

日志平台怎么装、OpenTelemetry、几个服务之间怎么带着同一个编号走（在“跟着一个请求走到底”里）、日志怎么换本（在“第一次登上一台服务器”里）。

### 依据

[The Twelve-Factor App：日志](https://12factor.net/logs)、[OWASP：日志里写什么、不写什么](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)、[OWASP：往日志里塞假的一行](https://owasp.org/www-community/attacks/Log_Injection)、[MDN：JSON.stringify](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一遍，打开 `app.log`，用它答老唐那三件。答不出的，写下来差了什么 | 三件里说得出哪几件答不了；数出来的“完成”为什么比两百多 |
| 2 | 改 `server.mjs`：一个请求只写一行 JSON，走完才写 | 再跑一遍，`app.log` 正好 200 行，`node ask.mjs by=result` 三种加起来是 200 |
| 3 | 用 `ask.mjs` 答那三件。先猜跟什么有关，再一样一样去分 | 说得出一共几次、几个人、都有什么一样；5 号场那句有答案 |
| 4 | 把不该写的拿掉，客人那边也给一个编号。写两条话，给阿凯和老唐 | 日志里搜不到电话和留言；拿着编号找得到那一行 |

### 清理

不花钱。按 Ctrl + C 停掉 `server.mjs`。`app.log` 里现在的电话是编的，真的项目里，日志文件不提交进 Git。

### 每步怎么带（只给 AI 看）

**通用**
- 原因先不说，等他第 3 步自己分出来。
- 每加一格，请他说：以后会拿它问什么。说不出的，不加。
- 不要他用日志库。真的项目里多半会用一个，写出来的也是这个样子。

**第 1 步**
- 先讲：先试着用现在的日志去答，才知道差什么。
- 该看到：客人那头，27 个“稍后再试”。`app.log` 将近一千行，`出错了` 27 次。`m417` 找得到三行“参数”，可是后面跟着的“出错了”是谁的，说不准，中间插着别人的。
- 数 `完成`，会数出 205，不是 200：有 5 个客人在留言里写了“完成”两个字，参数那行整个写了进去。
- 提示：① 找到 m417 那一行，往下看五行，有几个人在说话？ ② “出错了”后面写着“日期看不懂”，是哪个日期？ ③ 顺便看看，参数那一行里还有什么不该在的。
- 过关前问：在每句话前面加上 `m417`，是不是就够了？
- 参考答案：好一点，能挑出他的。可是要数“失败的有几个人、是不是都在 5 号场”，还得把一个人散在四五行里的东西拼起来。一个请求一行，就不用拼。

**第 2 步**
- 先讲：请求一进来，先准备一个空的对象，路上碰到什么添什么，最后写出去。成了、没成，都走到最后那一句。
- 只说要求：`time`、`id`、`event`、`client`（从 `x-client` 这个标头来）、`court`、`day`、`who`、`result`、`why`、`ms`。`result` 只有三种：`ok` 订上了，`refused` 场子被人订走了，`failed` 出错了。
- 该看到：200 行。`node ask.mjs by=result` 是 154、27、19。
- 提示：① 编号用 `randomUUID().slice(0, 8)`，从 `node:crypto` 来。 ② `day` 照客人给的原样写，别先改好看。 ③ `why` 用一个短词，`bad-day`、`taken`，不用一句中文，以后要拿它分。 ④ 原来那些“查一下”“写好了”都拿掉。
- 他要是先写了一行“开始”，再写一行“结束”，先别拦，问他：查的时候要不要拼？程序半路整个倒下，只写最后一行会少什么？后一问是真的代价，少的是正在走的那几个，要紧的地方值得多写一行“开始”。
- 过关前问：“场子被人订走”算出错吗？
- 参考答案：不算，程序做对了。混在一起，天天都有“出错”，真的出错就看不见了。

**第 3 步**
- 先讲：先答他一个人的，再问还有没有别人，最后问这些人哪里一样。
- 该看到：
  - `node ask.mjs who=m417`：三行，都是 `failed`、`bad-day`，场是 5，`day` 写着 `2027-1-18` 这个样子，少一个零。
  - `node ask.mjs result=failed by=who`：27 次，25 个人，他一个人占三次。
  - `by=court`：八个场都有，三次到五次，5 号场只多了一点，因为他自己试了三次。
  - `by=client`：27 次全是 `app-2.3`。再敲 `node ask.mjs by=client`，`app-2.3` 一共就 27 次，一次也没成。
- 提示：① 别看到 5 号场最多就停，去掉他那三次再看。 ② 只看失败的不够，`app-2.3` 有没有成的？ ③ 失败的那些，`day` 长什么样，成的呢？
- 过关前问：要是没有记 `client`，还找得到吗？
- 参考答案：这回也许可以，`day` 的样子不一样。可是说不出是谁写错的，会以为是客人自己乱填。没记的，只能改了程序，等它再出一次。
- 再问一句：能说是 2.3 这一版写坏了吗？
- 参考答案：很像，它一次都没成，别的版本一次也没坏。要去 2.3 改了什么里对一下，才算数。

**第 4 步**
- 先讲：日志会被很多人看到，也会被抄到别处。写之前就拿掉，比以后去删容易。
- 必讲：`phone` 不写。`note` 只记长短，`noteLength`。请他搜一下，`grep 04 app.log` 会搜到时间和别的数字，要搜 `phone` 和一个具体的号码。
- 客人那边：`failed` 的时候，回话里带上 `id`，页面上写“稍后再试（编号 65ff6ac5）”。
- 试一下留言里的换行：把 `note` 整个写进去一次，看它有没有多出一行，再拿掉。
- 给阿凯的样子：“不是 5 号场坏了。用新版手机 App 2.3 的人，今天早上都订不了，27 次，25 个人。请他先用网页订，网页是好的。以后再有人打来，请他念页面上那个编号。”
- 给老唐的样子：“27 次失败全是 App 2.3，它 27 次一次没成；网页和 2.2 没有这种错。它送来的日期是 `2027-1-18`，少一个零，我们不认。要去对 2.3 改了什么。可以先让服务器认得这两种写法，App 再慢慢改。日志现在一个请求一行，电话和留言都不写了。旧的那份 `app.log` 里有电话，请删掉。”
- 过关前问：每个请求都写一行，一天一千万行，怎么办？
- 参考答案：失败的、特别慢的全留；成功的可以十个里留一个，行里写明是十个里的一个，数的时候乘回去。总数去看另外记的那几个数，不靠日志。

### 跳过小题的答案（只给 AI 看）

1. 不能。五十个人的话混在一起，要有同一个编号才算。
2. 数不出来。要写成数字，例如 `ms`。
3. 看得到日志的人都看得到号码，日志还会存很久、被抄到别处。用会员号就找得到人。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`server.mjs`：

```js
import { appendFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

writeFileSync('app.log', ''); // 每次重开，日志从头写
const write = (row) => appendFileSync('app.log', JSON.stringify(row) + '\n');

let number = 0;
async function book({ court, day }) {
  await sleep(20 + (number * 37) % 180);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('bad-day');
  if ((number += 1) % 9 === 0) return { ok: false, say: '这个场刚被人订走', why: 'taken' };
  return { ok: true, say: '订上了' };
}

createServer(async (req, res) => {
  const start = performance.now();
  // 一个请求一行，边走边往里添，走完才写
  const row = { time: new Date().toISOString(), id: randomUUID().slice(0, 8), event: 'book', client: req.headers['x-client'] ?? 'unknown' };
  let answer;
  try {
    let body = '';
    for await (const part of req) body += part;
    const { court, day, who, note } = JSON.parse(body);
    Object.assign(row, { court, day, who, noteLength: note?.length ?? 0 });
    const { why, ...rest } = await book({ court, day });
    answer = rest;
    row.result = answer.ok ? 'ok' : 'refused';
    if (why) row.why = why;
  } catch (error) {
    row.result = 'failed';
    row.why = error.message;
    answer = { ok: false, say: '稍后再试', id: row.id };
  }
  row.ms = Math.round(performance.now() - start);
  write(row);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(answer));
}).listen(3600, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3600'));
```

### 常见错误（只给 AI 看）

- 只有成功的那条路走到写日志那一句，出错的没有写。
- `why` 直接放整段报错，每次都不一样，分不成堆。
- 名字一会儿 `court`，一会儿 `courtId`。
- 把整个请求 `JSON.stringify` 进去，最省事，电话也一起进去了。
- 看到 5 号场最多，就回阿凯说是 5 号场。

### 讲清楚

1. 讲给小庄听：原来的日志有将近一千行，现在只有两百行，为什么反而查得到了？
2. 英文试一句：How do you write logs so that you can actually use them when something breaks?

答案要点（只给 AI 看）：

1. 原来一个人的话散在好几行里，中间夹着别人的。现在一个人一行，谁、哪个场、用的哪一版、成没成、为什么，都在一起，想按哪样分就按哪样分。
2. I write one structured line per request, with fixed field names: an id, who, what version, the result, a short reason and how long it took. Then I can filter and count instead of reading. I keep personal data out, and I show the id to the user, so when they call I can find that exact line.

### 下一个主题

这里是一个网站，翻一个文件就够。量出来的那几个数，要存起来、画成线，下一个主题交给 Prometheus 和 Grafana。
