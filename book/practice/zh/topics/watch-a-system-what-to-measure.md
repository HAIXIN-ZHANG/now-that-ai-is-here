---
name: 该量哪几个数：监控是绿的，客人订不上
line: 每分钟问它一次“你好吗”，它每次都说好。
need: 会用 node 开一个小服务器，看得懂 async 函数；知道数据库连接是什么
time: 约 60 分钟
out: 一个自己说得出忙不忙的小网站，和一页“出事先看这几个数”
where: courts-watch
checked: 2026-12-31
---
## 讲解

小叶每个礼拜给外公打电话，问，你好不好啊。

“好得很。”

去年冬天他在厨房滑了一跤，躺了两天。那两天小叶也打过，他也说，好得很。

### 他说好，是真的好吗

很多网站都有这么一个地址，常叫 `/health`。每分钟有人去问一声，你在吗？它回一句，在。连着几次没有回音，就喊人。

这一声该问。程序整个停了，就靠它知道。

可是它听得见、答得上，只说明它听得见、答得上。买东西的人付不了钱，订座的人转了半天圈，它照样说，在。它没有骗人，是我们问得太少了。

### 冰箱上的四格

放暑假，小叶住过去了。外公住五楼，没有电梯，每天早上下楼买一袋豆浆。她不再问他好不好，拿一张纸贴在冰箱上，画了四格。

**走了多久。** 平常一来一回十二分钟。

**下去了几趟。** 有个礼拜，纸上一条也没有。没有不舒服，没有走得慢，什么坏消息都没有。那才要去敲门。网站也是，一个错都没出，也许是一个人都没进来。

**买对了没有。** 有一天他高高兴兴回来，说买到了，拎的是一瓶醋。程序也会这样，状态码是 200，打开来，里面写着“稍后再试”。所以数错，要看他手里拎着什么，不能只听他说。

**还剩多少力气。** 以前一口气上五楼。后来到三楼要歇一歇，再后来二楼也歇。豆浆还是天天买得回来，前面三格都好好的，这一格先变了。

程序的力气，是那些有数的东西：数据库只给四条连接，占了几条，后面排着几个；磁盘一百 G，写到了多少。用满以前，客人什么也不觉得。用满那一刻，他们一起觉得。

Google 管网站的人把这四样叫作四个黄金信号：latency、traffic、errors、saturation。先有这四个，再想别的。

### 平均出来的那一趟

有十天，他走的分钟数是这样：

```js
const trips = [12, 11, 13, 12, 70, 12, 11, 65, 12, 13];
const average = trips.reduce((a, b) => a + b, 0) / trips.length;
const sorted = trips.toSorted((a, b) => a - b);

console.log('平均', average);
console.log('从快到慢，第五趟', sorted[4]);
console.log('从快到慢，第九趟', sorted[8]);
```

打印出来：

```text
平均 23.1
从快到慢，第五趟 12
从快到慢，第九趟 65
```

二十三分钟。可是十趟里，没有一趟是二十三分钟。八趟十二分钟上下，两趟一个多钟头，揉在一起，两边都看不见了。

所以量快慢，看的是排好队以后站在某个位置上的那一个。站在九成那里的，叫 p90，这里是 65：十趟里有九趟，不比它慢。打电话来抱怨的人，多半站在它后面。

### 像电表那样记

程序不用把每一趟都写下来，它学电表，只往上加。今天看是 8120，昨天是 8112，昨天到今天就是八度。看的人自己去减。程序重开，数又从零起，少了一大截，不是退回去了，是换了一只新表。

快慢也这么记，先摆好几个盒子：一刻钟以内的，半个钟头以内的，一个钟头以内的，每走一趟，往里添一个。省地方，几万趟也只有那几个数。代价是只知道落在哪个盒子里，不知道准确是几分钟，所以盒子的边要摆在你在意的地方。

每个数后面，还可以贴上是哪一页、结果怎么样。别贴是谁。来一万个人，就多出一万行，机器先受不了；再说，那是人家的事。

### 纸贴在他自己家里

有一格怎么也填不进去：哪天外公自己没有力气写了，纸上就停在前一天。

程序量自己，也有这个毛病。它倒下了，那些数一起没了。所以外面还得有一个，隔一会儿真的来走一趟，像客人那样，点进去，买一次，看看拎回来的是什么。只问你好不好，不算。

楼下豆浆店的老板娘答应了，十点还没见他下来，就往楼上打个电话。

那两趟一个多钟头的，小叶后来也弄明白了。都是礼拜三，豆浆店门口有人摆棋。

第二趟久一点，那天他输了。

## 主题 · 该量哪几个数：监控是绿的，客人订不上

### 开始前问

1. 你做的东西开着的时候，你怎么知道它好不好？
2. 知道数据库连接为什么有个上限吗？不知道的，先记住一句：一共就那几条，用完要还，都占着就得排队。
3. 用的是 Mac 还是 Windows？

全在自己电脑上做，不装别的，不花钱，也不用真的数据库。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
阿凯（前台）：今天下午三点多到四点，好几个人说订不了场，转半天，
最后写着“稍后再试”。四点以后又好了。

老唐：我看了监控，一整天都是绿的。它每分钟问一次 /health，一次都没坏。
是不是他们家里的网不好？

小庄：我想知道的是，下次先看哪几个数，才不会又说“都是绿的”。
```

先敲 `node -v`，要 22.18 以上。`cd` 到平时放练习的地方，新建 `make-watch.mjs`，把下面这段原样存进去：

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-watch';
mkdirSync(root); // 已经有同名的文件夹，就停在这里，不覆盖

writeFileSync(root + '/server.mjs', `import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// 数据库是假的。一共四条连接，都占着就排队，排两秒还没轮到，就算了
const size = 4;
let inUse = 0;
const line = [];
const take = () => {
  if (inUse < size) { inUse += 1; return; }
  return new Promise((ok, no) => {
    const one = { ok, timer: setTimeout(() => { line.splice(line.indexOf(one), 1); no(new Error('busy')); }, 2000) };
    line.push(one);
  });
};
const give = () => {
  const next = line.shift();
  if (next) { clearTimeout(next.timer); next.ok(); } else inUse -= 1;
};
async function askDatabase(ms) {
  await take();
  try { await sleep(ms); } finally { give(); }
}

let booked = 0;
const routes = {
  'GET /health': async () => ({ ok: true }),
  'GET /courts': async () => ({ courts: 8 }),
  'POST /book': async () => {
    await askDatabase(40);
    booked += 1;
    return booked % 10 === 0 ? { ok: false, say: '这个场刚被人订走' } : { ok: true };
  },
  'GET /report': async () => { await askDatabase(3000); return { booked }; },
};

createServer(async (req, res) => {
  const route = req.method + ' ' + req.url.split('?')[0];
  let body;
  try {
    body = routes[route] ? await routes[route]() : { ok: false, say: '没有这一页' };
  } catch {
    body = { ok: false, say: '稍后再试' };
  }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}).listen(3200, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3200'));
`);

writeFileSync(root + '/visitors.mjs', `import { setTimeout as sleep } from 'node:timers/promises';

// 把下午那一个钟头，缩成 24 秒再来一遍
const url = 'http://127.0.0.1:3200';
const ask = async (path, method = 'GET') => (await fetch(url + path, { method })).json();
const seen = { 订上了: 0, 场子刚被人订走: 0, '说稍后再试': 0 };
let slow = 0;
let green = 0;
const all = [];

async function visitor() {
  await ask('/courts');
  const start = performance.now();
  const answer = await ask('/book?who=m' + Math.floor(Math.random() * 900 + 100), 'POST');
  if (performance.now() - start > 1000) slow += 1;
  seen[answer.ok ? '订上了' : answer.say === '稍后再试' ? '说稍后再试' : '场子刚被人订走'] += 1;
}

for (let i = 0; i < 240; i += 1) {
  all.push(visitor());
  if (i % 10 === 0) all.push(ask('/health').then((a) => { if (a.ok) green += 1; }));
  if (i >= 80 && i < 160 && i % 5 === 0) all.push(ask('/report'));
  await sleep(100);
}
await Promise.all(all);
console.log('来了 240 个客人', seen);
console.log('等了一秒以上的：' + slow + ' 个');
console.log('监控问了 24 次 /health，绿的 ' + green + ' 次');
`);

writeFileSync(root + '/look.mjs', `// 每两秒看一次 /metrics：名字里有 _total、_count、_sum、_bucket 的，打出这两秒多了多少，别的打出现在是多少
const read = async () => new Map((await (await fetch('http://127.0.0.1:3200/metrics')).text())
  .split('\\n').filter((l) => l && !l.startsWith('#')).map((l) => [l.slice(0, l.lastIndexOf(' ')), Number(l.slice(l.lastIndexOf(' ') + 1))]));
const grows = /_(total|count|sum|bucket)(\\{|$)/;
let before = await read();
let seconds = 0;
setInterval(async () => {
  const now = await read();
  seconds += 2;
  console.log('\\n第 ' + seconds + ' 秒');
  for (const [name, value] of now) {
    const shown = grows.test(name) ? value - (before.get(name) ?? 0) : value;
    if (shown) console.log('  ' + name + '  ' + Number(shown.toFixed(2)));
  }
  before = now;
}, 2000);
`);
console.log('好了：cd ' + root);
```

运行 `node make-watch.mjs`，再 `cd courts-watch`。里面三个文件：`server.mjs` 是网站；`visitors.mjs` 把下午那一个钟头缩成 24 秒，再来一遍；`look.mjs` 第 3 步才用，每两秒去看一次你量的数。

开两个终端，都在这个文件夹里，一个敲 `node server.mjs`，一个敲 `node visitors.mjs`，等 24 秒。改过 `server.mjs`，要停下来重开。说 3200 被占了，把三个文件里的 3200 一起换成别的。

### 跳过小题

1. （第 1 步）一家网店，首页打得开，付款一直失败。只盯着首页的监控，会怎么说？
2. （第 2 步）接口出错的时候回的是 200，里面写着“系统忙”。按状态码去数，会数出几次错？
3. （第 3 步）平常这个钟头有三百人来，今天是零，也没有一个错。要不要去看？

### 学完能做到

- 说得出 `/health` 答的是什么，没有答什么。
- 给一个接口记下来了多少、成没成、多久，成没成看的是内容，不只是状态码。
- 找出一个会用完的东西，把它用了多少、几个在排队量出来。

### 不讲

Prometheus 和 Grafana 怎么装、告警发给谁、OpenTelemetry。这里打出来的样子照着 Prometheus 的文字格式写，没有真的接上去试过。

### 依据

[Google SRE：四个黄金信号](https://sre.google/sre-book/monitoring-distributed-systems/)、[Prometheus：文字格式](https://prometheus.io/docs/instrumenting/exposition_formats/)、[Prometheus：名字怎么起](https://prometheus.io/docs/practices/naming/)、[Prometheus：分盒子数快慢](https://prometheus.io/docs/practices/histograms/)、[Node.js：performance.now](https://nodejs.org/api/perf_hooks.html#performancenow)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 原样跑一遍，把客人那头和监控那头的话放在一起 | 说得出多少人没订上、多少人等了一秒以上、`/health` 绿了几次；说得出它为什么一直绿 |
| 2 | 写 `measure.mjs`，每个请求记下哪一页、结果怎样、多久；加一个 `GET /metrics` 把数打出来 | 再跑一遍，`POST /book` 三种结果加起来是 240，说“稍后再试”的，和客人那头一样多 |
| 3 | 把数据库的连接也量上：一共几条、占着几条、几个在排队。开着 `look.mjs` 再跑一遍 | 说得出第几秒开始排队、第几秒才有人失败，是谁占着不放 |
| 4 | 写一页 `WATCH.md`：四行，再加一行从外面看的。回老唐一句 | 每行都有：平常是多少、到多少算不对、不对了先去看哪里 |

### 每步怎么带（只给 AI 看）

**通用**
- 数每次跑都差几个，说“二十几个”就行，不用对到个位。
- 是谁占着连接，等他第 3 步自己看出来，先不说。
- `make-watch.mjs` 请他复制，不用读；`server.mjs` 要读，第 2 步之前请他讲一遍一个订场的请求走过哪几行。

**第 1 步**
- 先讲：先别猜是谁家的网。两头各说了什么，摆在一起。
- 该看到：240 个客人，一百九十个上下订上了，二十来个场子刚被人订走，二十几个“稍后再试”；等了一秒以上的七十多个；`/health` 24 次全绿。
- 必讲：`/health` 那一行直接回 `ok: true`，不碰数据库。数据库排成长队，它也不知道。
- “场子刚被人订走”不是出错，天天都有，和“稍后再试”要分开数。
- 提示：① 打开 `server.mjs`，看 `GET /health` 后面写了什么。 ② 没订上的二十几个，他们收到的状态码是几？ ③ 除了没订上的，还有谁也不高兴？
- 过关前问：让 `/health` 也去查一次数据库，是不是就行了？
- 参考答案：会早一点知道，可是有代价。它每分钟才问一次，中间的看不见；要是接了会自动重启的东西，数据库一慢，好好的网站也被一起重启，更糟。它留着答“在不在”，忙不忙另外量。

**第 2 步**
- 先讲：每个请求走到最后，留下三样：哪一页，结果怎样，多久。
- 只说要求：`record(route, result, seconds)` 往上加；`GET /metrics` 打成文字，一行一个，名字、大括号里的标签、数。像这样：

  ```text
  courts_requests_total{route="POST /book",result="ok"} 192
  courts_request_seconds_bucket{route="POST /book",le="0.5"} 156
  ```

- 必讲：
  - 结果分三种，`ok`、`taken`、`busy`，看的是回了什么话。这里不管成没成，状态码都是 200，按它数，错永远是零。
  - `le` 是“这么多秒以内”，一个比一个大，快的那些每个盒子都算进去，最后一个是 `+Inf`，等于全部。
  - `/metrics` 自己不要算进去。没有的页都记成 `other`，不然乱敲网址的人能造出一万行。
  - 标签里不放 `who`。
- 提示：① `performance.now()` 给的是毫秒，除一千。 ② 用一个 `Map`，名字连着标签当钥匙。 ③ 出错的那条路也要走到 `record`。
- 该看到：0.1 秒以内的一百五十来个，2 秒以内的二百一十来个。用 `_sum` 除以 `_count`，平均六七百毫秒。
- 过关前问：平均六百多毫秒，跟老唐说“平均不到一秒”，他会怎么想？
- 参考答案：会觉得没事。其实六成多的人不到 0.1 秒，三成等了一秒以上。看盒子：240 个里九成五在哪个盒子？落在 2 秒到 5 秒那个里。
- 再问一句：盒子的边为什么要有一个 2？
- 参考答案：排两秒就放弃，这是客人碰到的那条线。边摆在在意的地方，才分得开。

**第 3 步**
- 先讲：前面量的都是客人已经碰到的。有没有什么，在他们碰到以前就变了？
- 必讲：`courts_db_size`、`courts_db_in_use`、`courts_db_waiting`，这三个是此刻的样子，有上有下，不是只往上加的，来问的时候当场看。
- 先开 `node look.mjs`，马上再跑 `node visitors.mjs`。
- 该看到：前 8 秒，占着的是 0 或 1。第 10 秒，四条全占，排着三个上下，还没有一个人失败。第 12 秒排到十几个。第 14 秒才冒出头几个 `busy`。第 20 秒前后退下来。
- 是谁：第 12 秒前后冒出来的 `GET /report`，平常没有的。做完了才记一笔，它一次要三秒多，所以是第 8、第 9 秒就来了。隔一会儿来一个，四条连接全让它占着。请他从 `look.mjs` 打出来的字里找，再去 `server.mjs` 里对。
- 提示：① 哪一页是平常没有、那时候才有的？ ② 它一次多久？`_sum` 除以 `_count`。 ③ 两秒看一次，中间冒一下就没了的，会看漏。
- 过关前问：把连接从 4 条加到 40 条，是不是就好了？
- 参考答案：这里会好，因为数据库是假的。真的数据库自己也有力气用完的时候，加多了，换它倒下。先问报表为什么要三秒、为什么一直来，能不能给它单独一条，或者算好了存着。
- 他说出是报表以后，你扮老唐：“哦，新做的大屏，我三点多打开的，它自己会刷新。四点关了。”

**第 4 步**
- 先讲：量了不看，和没有量一样。所以只写五行，每行都说得出看到以后做什么。
- 样子，数字用他自己跑出来的：

  | 看什么 | 平常 | 不对 | 先去看 |
  |---|---|---|---|
  | 每分钟订场几次 | 跟上礼拜这个钟头差不多 | 少了一半，或者是零 | 首页打不打得开 |
  | 订场的 `busy` | 0 | 连着五分钟都有 | 连接占满了没有 |
  | 订场，九成五在几秒以内 | 0.1 秒 | 超过 1 秒 | 哪一页忽然变多、变慢 |
  | 排队等连接的 | 0 | 不是 0，过了一分钟还不退 | 谁占得最久 |
  | 从外面真的订一次再取消，五分钟一回 | 订得上 | 两回都订不上 | 上面四行 |

- 他写的数和这里不一样，没有关系，要说得出为什么定在那里。先定一个，看两个礼拜再改。
- 回老唐的样子：“不是他们的网。那 24 秒里 240 个人，有二十几个没订上，七十多个等了一秒以上，绿灯问的是‘在不在’，不是‘订不订得上’。大屏的报表一次占一条连接三秒，把四条占满了，订场的只好排队。先别开它，我们改好再说。以后看这五行。”
- 过关前问：这五行全好好的，就能说没有事吗？
- 参考答案：不能，只能说这几样没事。邮件没寄出去、价钱算错了，这里都看不见。每出一次没看见的事，就想一想要不要多一行，也想想哪一行可以去掉。
- 真的放到网上，`/metrics` 只给自己人看，外面打不开。

### 跳过小题的答案（只给 AI 看）

1. 会说一切正常。
2. 零次。
3. 要。没有人来，也许是进不来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`measure.mjs`：

```js
const counts = new Map(); // 只会往上加的
const steps = [0.1, 0.5, 1, 2, 5]; // 秒

const add = (name, labels, by = 1) => {
  const key = name + '{' + Object.entries(labels).map(([k, v]) => k + '="' + v + '"').join(',') + '}';
  counts.set(key, (counts.get(key) ?? 0) + by);
};

export function record(route, result, seconds) {
  add('courts_requests_total', { route, result });
  for (const le of steps) if (seconds <= le) add('courts_request_seconds_bucket', { route, le });
  add('courts_request_seconds_bucket', { route, le: '+Inf' });
  add('courts_request_seconds_sum', { route }, seconds);
  add('courts_request_seconds_count', { route });
}

// now 是此刻的样子，像 { courts_db_in_use: 3 }，来问的时候才看
export const show = (now) =>
  [...counts, ...Object.entries(now)].map(([name, value]) => name + ' ' + value).join('\n') + '\n';
```

`server.mjs` 上面多一行 `import { record, show } from './measure.mjs';`，最后那段改成：

```js
createServer(async (req, res) => {
  const route = req.method + ' ' + req.url.split('?')[0];
  if (route === 'GET /metrics') {
    res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    return res.end(show({ courts_db_size: size, courts_db_in_use: inUse, courts_db_waiting: line.length }));
  }
  const start = performance.now();
  let result = 'ok';
  let body;
  try {
    body = routes[route] ? await routes[route]() : { ok: false, say: '没有这一页' };
  } catch {
    body = { ok: false, say: '稍后再试' };
    result = 'busy';
  }
  if (body.say === '这个场刚被人订走') result = 'taken';
  record(routes[route] ? route : 'other', result, (performance.now() - start) / 1000);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}).listen(3200, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3200'));
```

### 常见错误（只给 AI 看）

- 把 `/metrics` 和 `/health` 也算进“来了多少人”，没有人来的那天也看不出来。
- 只记成功的那条路，失败的没走到 `record`。
- 计时从拿到连接以后才开始，排队的两秒就没了。
- 看总数，不看这两秒多了多少，越看越大，看不出变化。
- 一口气加了三十个数，没有一个说得出看到以后做什么。

### 讲清楚

1. 讲给老唐听：监控一直是绿的，怎么还会有人订不上？
2. 英文试一句：What would you monitor first on a web service, and why?

答案要点（只给 AI 看）：

1. 那盏灯每分钟只问一句“你在吗”，网站在，所以是绿的。没有人替客人问“订得上吗”。现在多看几样：来了多少，几个没订上，等了多久，连接够不够用。
2. I start with four things: how many requests come in, how many fail, how long they take, and how full the limited parts are, like database connections. I count failures by what the user actually got, not only by status code. I look at the slowest few percent instead of the average, and I also run a real booking from outside, because the service can't report that it's gone.

### 下一个主题

这几个数说得出哪里不对，说不出是谁、为什么。那要去翻日志，下一个主题讲怎么写，才搜得到。
