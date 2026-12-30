---
name: 缓存什么，缓存了会出什么错
line: 小熊猫醒了没有，牌子上写着：十点零五分看的。
need: 会用 Node.js 查 Postgres，电脑上有 Docker，知道缓存是什么
time: 约 60 分钟
out: 一页从答不上来变成马上就答，一页说得出为什么不缓存，数据库停了也有话可说
where: design-lab
checked: 2026-12-31
---
## 讲解

动物园的小熊猫馆，门口坐着一位姜师傅，管开门关门。

小熊猫一天要睡十几个钟头。来的人走到门口，先问他一句，醒了没有？

姜师傅站起来，绕到后面的小窗看一眼，走回来，说，没有。坐下。

下一位走过来，醒了没有？

### 值不值得写块牌子

第三天，他找了块小黑板，挂在门口：**睡着。十点零五分看的。**

每十分钟绕过去看一次，改一下。

是不是什么都该写牌子，算一下就知道。一个钟头里，多少人问同一句，跑一趟要多久，旧多久没有人会生气：

```js
const asks = [
  { what: '小熊猫醒了没有', perHour: 200, minutes: 3, oldFor: 10 },
  { what: '厕所在哪儿', perHour: 90, minutes: 0, oldFor: 600 },
  { what: '下午有没有喂食', perHour: 4, minutes: 3, oldFor: 60 },
];

for (const { what, perHour, minutes, oldFor } of asks) {
  const trips = Math.min(perHour, 60 / oldFor);
  console.log(`${what}：每次去看，要跑 ${perHour * minutes} 分钟；写牌子，${Math.ceil(trips) * minutes} 分钟`);
}
```

打印出来：

```text
小熊猫醒了没有：每次去看，要跑 600 分钟；写牌子，18 分钟
厕所在哪儿：每次去看，要跑 0 分钟；写牌子，0 分钟
下午有没有喂食：每次去看，要跑 12 分钟；写牌子，3 分钟
```

一个钟头只有六十分钟，跑六百分钟是跑不出来的。他前两天能应付，是后面的人看他忙，自己走了。

第二行，他坐着用手一指就行，牌子省不了什么。第三行省九分钟，多一块要记得改的牌子，值不值，两说。

缓存也这样选。先挑出最费劲的那一两样，别一上来就给每一页都挂。

### 几点看的

牌子上最有用的，是后面那半句。

有个小孩踮着脚读完，回头跟妈妈说，十点零五分是睡着的，现在十点十四，说不定醒了。

只写“睡着”，那就是一句保证。写上几点看的，看的人自己会掂量。页面上也一样，“更新于十点零五分”，几个字，少吵很多架。

### 挂错了门

隔壁水獭馆也学着写。有一天打扫，两块牌子拿下来擦，挂反了。

水獭馆门口写着，爱吃竹叶，怕热。

程序里，每一块牌子有个名字，照名字去拿。名字里少写了一样，就会拿错：少了语言，法文的游客看到中文；少了是谁，张三看到李四的地址。前一种难看，后一种要出大事。所以起名字的时候问一句：**答案会跟着什么变？** 会变的，都写进名字里。

反过来，写多了也不行。把“几点几分几秒来问的”也写进名字，每个人都是一块新牌子，等于没有写。

### 把“不知道”也写上去了

有一天小窗起雾，看不清。姜师傅照实写：**不知道。** 然后有人叫他去帮忙搬梯子，搬到中午。

一上午，来的人都看到“不知道”。其实雾十分钟就散了。

程序去问的那一下，正好碰上网断，拿回来一个错误，或者一份空的名单。要是也当成答案记下来，错一秒，就会错上一个钟头。出错的，不记，或者只记很短一会儿。

### 牌子拿去修的那天

最麻烦的一种，平时看不出来。

小黑板挂了两年，来的人越来越多，一个钟头八百个。后来木框散了，拿去修，姜师傅只好又站起来，绕过去看。

他发现自己跟不上了。两年前就跟不上，只是有块牌子替他挡着。

所以挂上去的那天就要想：哪天它不在，后面的撑不撑得住？撑不住，要有别的办法，哪怕是拦一拦，请后来的等一下。隔一阵子，挑个人少的早上，自己把牌子摘下来试一次。

木框修好了，换了块大的。有人用粉笔在最下面添了一行小字，字很圆：

我醒了，他没看见。

## 主题 · 缓存什么，缓存了会出什么错

### 开始前问

1. 你见过哪个页面，写着“更新于几点”？没写的时候，你信不信它？
2. 你自己用过缓存吗？是图快，还是因为后面撑不住了？

### 今天的票

先原样给对方看：

```text
POST-52  查件的页面，下午四点就打不开

网站上有两页。
一页是“各区多久送到”，写着东区平均几个钟头，西区几个钟头，谁看都一样。
一页是“我的那件在哪儿”，填单号，只看自己的。
下午四点大家下班前都来看，两页一起慢，有的打不开。
阿庆说加个缓存。加在哪儿？
- 各区多久送到，旧十分钟没关系，旧一个钟头也比打不开强，要写明几点的
- 我的那件，要是写着没送到，其实已经放在门口了，客人会打电话来骂
—— 老邬
```

快递站、人和数都是编的。

### 起始代码

先敲 `node -v`，要 22 以上；再敲 `docker version`，要看得到 Server 那一段。Windows 用 Git Bash，下面有几句 PowerShell 不认。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `cache`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/cache
```

```bash
cd design-lab/cache
```

装连 Postgres 的包，它要从网上下载，请 AI 先问你一句：

```bash
npm init -y && npm install pg
```

看看 `design-cache-pg` 这个名字有没有人用。只有一行表头，就是没有；已经有一个，不开它，也不删它，换个名字，后面的都跟着换：

```bash
docker ps -a --filter name=design-cache-pg
```

再开一个 Postgres，头一次要下载，几百 MB，也先问一句。密码现打，端口只对这台电脑开。说 5544 被占了，先用 `docker rm -v design-cache-pg` 删掉刚建好、没开起来的这个，把 5544 换成 5545 重来：

```bash
printf '定一个新密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
export PGHOST=127.0.0.1 PGPORT=5544 PGUSER=postgres PGDATABASE=postgres
POSTGRES_PASSWORD=$PGPASSWORD docker run --name design-cache-pg -e POSTGRES_PASSWORD -p 127.0.0.1:$PGPORT:5432 -d postgres:18-alpine
```

密码只留在这个终端里。`node` 开头的，都在这个终端里跑；换了新的终端，那几个 `export` 要再来一次。

新建 `parcels.sql`，造一百五十万件快递，占一百多 MB：

```sql
DROP TABLE IF EXISTS parcels;

CREATE TABLE parcels (
  id integer PRIMARY KEY,
  area text NOT NULL,
  taken timestamptz NOT NULL,
  delivered timestamptz
);

INSERT INTO parcels
SELECT n, (ARRAY['东区', '西区', '南区', '北区', '河边', '山上'])[1 + n % 6],
       now() - random() * interval '3 days',
       CASE WHEN n % 5 > 0 THEN now() - random() * interval '1 day' END
FROM generate_series(1, 1500000) AS n;

VACUUM ANALYZE parcels;
```

过几秒，运行它：

```bash
docker exec -i design-cache-pg psql -U postgres < parcels.sql
```

头一次会提醒一句 `parcels` 不存在，不是报错。

新建 `db.mjs`，去问数据库的都在这里：

```js not-run
import pg from 'pg';

const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 3000, query_timeout: 3000 });
export const asked = { areas: 0, parcel: 0 };

// 各区平均几个钟头送到：一百五十万件，从头数一遍
export async function areas() {
  asked.areas += 1;
  const { rows } = await pool.query(`SELECT area, round(avg(extract(epoch FROM delivered - taken)) / 3600, 1) AS hours
    FROM parcels WHERE delivered > taken GROUP BY area ORDER BY area`);
  return { at: Date.now(), rows };
}

// 我的那一件到哪儿了：有主键，直接翻到
export async function parcel(id) {
  asked.parcel += 1;
  const { rows } = await pool.query('SELECT area, delivered FROM parcels WHERE id = $1', [id]);
  return { at: Date.now(), rows };
}
```

新建 `cache.mjs`，今天要改的只有它：

```js not-run
// 现在什么也不记，每次都去问。load 是去问数据库的那个函数
export async function remember(key, seconds, load) {
  return load();
}
```

新建 `knock.mjs`，它装成下午四点的客人，两页各来六十个一秒，来十二秒：

```js not-run
import { areas, asked, parcel } from './db.mjs';
import { remember } from './cache.mjs';

const rate = Number(process.argv[2] ?? 60); // 每一页，一秒来几个
const seconds = 12;
const pages = {
  areas: () => remember('areas', 3, areas),
  parcel: () => {
    const id = 1 + Math.floor(Math.random() * 1500000);
    return remember('parcel:' + id, 3, () => parcel(id));
  },
};
const came = { areas: [], parcel: [] };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const start = performance.now();
const all = [];

for (let i = 0; i < rate * seconds; i += 1) {
  await wait(Math.max(0, start + (i * 1000) / rate - performance.now()));
  for (const page of ['areas', 'parcel']) {
    const from = performance.now();
    all.push(pages[page]().then(
      (answer) => came[page].push({ ms: performance.now() - from, old: Date.now() - answer.at }),
      () => came[page].push({ failed: true }),
    ));
  }
}
await Promise.all(all);


for (const [page, list] of Object.entries(came)) {
  const good = list.filter((one) => !one.failed);
  const ms = good.map((one) => one.ms).sort((a, b) => a - b);
  const at = (part) => Math.round(ms[Math.floor(ms.length * part)] ?? NaN);
  console.log({ 页: page, 来了: list.length, 问数据库: asked[page], 一半人等: at(0.5), 最慢那二十分之一: at(0.95), 最旧几秒: Math.round(Math.max(...good.map((one) => one.old)) / 100) / 10, 没答上: list.length - good.length });
}
process.exit();
```

这里只记三秒，是为了在十二秒里多看见几次过期。票上说的是十分钟，真的用就写 600。

### 跳过小题

都换成一家电影院的网站：

1. （第 1 步）“正在上映”这一页很慢，“我的票”那一页也跟着慢。一定是“我的票”自己有毛病吗？
2. （第 2 步）给每张座位图都加上缓存，名字里写了场次，还写了是谁在看。会怎样？
3. （第 3 步）“正在上映”记一分钟。刚好过期的那一秒，来了两百个人，会发生什么？
4. （第 4 步）数据库停了十分钟。“正在上映”和“还剩几个座”，哪一页可以先给旧的？

### 学完能做到

- 凭量出来的数，挑出该缓存的那一页，也说得出另一页为什么不用。
- 过期的那一下，只有一个人去问。
- 后面停了，能给的给旧的，写明几点；不能给的，老实说。

### 不讲

Redis 怎么装、浏览器和 CDN 的缓存、一改就删。前面的“Redis 和缓存”讲过怎么记、怎么过期、改了怎么删，今天只做设计上的取舍。

### 依据

[AWS：缓存的难处和办法](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies)、[RFC 5861：先给旧的](https://www.rfc-editor.org/rfc/rfc5861)、[Google SRE：一个接一个倒下](https://sre.google/sre-book/addressing-cascading-failures/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 什么也不改，跑一遍 `knock.mjs` | 说得出哪一页本身慢，哪一页是被带慢的，凭哪个数 |
| 2 | 改 `cache.mjs`，把答案记三秒，再跑一遍 | 两页各问了数据库几次写下来；决定“我的那件”留不留在缓存里 |
| 3 | 看“各区”问了几次，跟该问的次数比，改到一样 | 十二秒里只问四五次 |
| 4 | 一边跑，一边把数据库停一下；再改 `cache.mjs`，最后回小禹的评论，收尾 | “各区”没答上的是 0，说得出最旧几秒；“我的那件”给一句老实话 |

### 每步怎么带（只给 AI 看）

几个文件不要重打一遍，请对方从贴给你的这段话里直接复制。改的只有 `cache.mjs`，每一版先存一份，叫 `cache-2.mjs`、`cache-3.mjs`，好对照。

**第 1 步**
- 运行：

```bash
node knock.mjs
```

- 最多等三秒，三秒还没有回话，算没答上，这是 `db.mjs` 里定的。“一半人等”和“最慢那二十分之一”是毫秒，只算答上了的。
- 写这个主题的时候，在一台 Mac 上量了两遍，差得很远：

| 哪一遍 | 页 | 问数据库 | 一半人等 | 最慢那二十分之一 | 没答上 |
|---|---|---|---|---|---|
| 第一遍 | 各区 | 720 | 3127 | 3373 | 153 |
| 第一遍 | 我的那件 | 720 | 2294 | 3005 | 323 |
| 第二遍 | 各区 | 720 | 338 | 663 | 0 |
| 第二遍 | 我的那件 | 720 | 185 | 514 | 0 |

- 必讲：刚好在撑不撑得住的边上，差一点点，就差十倍。他的电脑要是一点也不慢，把每秒来的人加上去，例如 `node knock.mjs 120`，后面几步都用同一个数。
- 请他单独量一次“我的那件”：在 `knock.mjs` 里，把 `['areas', 'parcel']` 暂时改成 `['parcel']`，跑完改回来。它自己只要一两毫秒。
- 提示：① 两页共用什么？去 `db.mjs` 里找一个数。 ② 哪一句 SQL 要从头数一遍？ ③ 十个窗口都在办慢的，办快的人站在哪里？
- 过关前问：把连接从 10 加到 100，能不能好？
- 参考答案：多半不能。慢的那些要的是数据库去算，一起挤进去，算得更慢。

**第 2 步**
- 先讲：`remember` 先看记着没有、过期没有；有，就直接给；没有，去问，再记上。
- 改完再跑。那台 Mac 上，“各区”问了 26 次，“我的那件”还是 720 次，两页的客人，一半都只等一两毫秒，也没有人没答上。
- 请他自己说：为什么一个从 720 掉到 26，另一个一次也没少，却也快了？
- 参考答案：“我的那件”一百五十万个单号，三秒里几乎没有两个人问同一个，记了也没人来拿。它快了，是因为“各区”不再占着窗口。
- 所以“我的那件”不进缓存。记着它，一样快不了，倒多出两样坏处：送到了还写着没送到；`Map` 里的单号只进不出，内存一直涨。把 `knock.mjs` 里那一页改成 `return parcel(id);`。
- 提示：① 记的时候，要一起记下什么，后来才知道过期没有？ ② 两页问数据库的次数，差多少？ ③ 去查一遍主键，要多久？
- 过关前问：每个单号都记一个钟头，命中会多起来，那就该记了吗？
- 参考答案：还是不该。多省的是一毫秒的查询，换来的是一个钟头里都可能说错。

**第 3 步**
- 先算：十二秒，三秒过期一次，该问 4 次。为什么是 26？
- 提示：① 第一个人去问了，还没回来，这几十毫秒里又来了几个？ ② 后来的人，看见“记着的”没有，看不看得见“有人已经去问了”？ ③ `await` 一个别人已经开始的 Promise，行不行？
- 改好以后，那台 Mac 上问了 4 次。
- 必讲：这只管得住一个进程。开了四份，就是四个人去问，也够少了，多半不用再管。
- 过关前问：那一个去问的人，问失败了，跟着他等的人呢？
- 参考答案：一起失败。所以失败了要把“正在去问”那一条拿掉，下一个来的才会再去问。请他看看自己写的有没有拿掉。

**第 4 步**
- 两个终端。这边跑 `node knock.mjs`，数五秒，到另一个终端：

```bash
docker pause design-cache-pg
```

- 跑完了，马上让它回来：

```bash
docker unpause design-cache-pg
```

- 那台 Mac 上，第 3 步的写法，“各区”有 349 个没答上。过期了，去问，等三秒，没有回音，三秒里的人一起落空。
- 请他改：过期了，先把旧的给人，再叫一个人去问。太旧的，例如超过六十秒，才让人等。真的用，照票上写的，十分钟去问一次，最旧一个钟头。
- 改好再停一次：没答上的是 0，最旧 8.8 秒。“我的那件”还有 420 个没答上，这是对的，没有旧的可以给。
- 必讲：给旧的，就要写几点的。`answer.at` 一直带着，页面上写“各区时效，四点零三分算的”。“我的那件”写“现在查不到，请过几分钟再来，急的话打站里电话”，不要写“没有这个单号”。
- 你扮小禹，留一条：“查件那一页也缓存十分钟吧，数据库就轻松多了。”
- 提示：① 旧的给出去了，去问的那一趟失败了，谁来接住这个错？ ② 他说轻松多了，轻松几次？你手上有数。 ③ 送到了，还写着没送到，谁会打电话来？
- 过关前问：上线以后，哪一个数能告诉你缓存忽然不管用了？
- 参考答案：问数据库的次数，或者命中的比例。页面可能还没有变慢，它先动。
- 收尾：今天新建的 `design-cache-pg` 才删，连里面的数据一起删，没有后悔药。名字换过的，写自己的：

```bash
docker rm -f -v design-cache-pg
```

```bash
unset PGPASSWORD
```

### 跳过小题的答案（只给 AI 看）

1. 不一定。可能共用着数据库的连接，被慢的那一页占满了。单独量一次就知道。
2. 每个人都是自己的一份，几乎没有人能用到别人记下的，等于没有加，还多占内存。
3. 都发现过期，一起去问数据库。只让一个去，别人等他，或者先看旧的。
4. “正在上映”可以，写上几点的。还剩几个座，给旧的会让人白高兴，要么说明，要么买的那一下重新查。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。第 3 步的 `cache.mjs`：

```js not-run
const notes = new Map();
const going = new Map(); // 正在去问的，后来的人等同一趟

export async function remember(key, seconds, load) {
  const note = notes.get(key);
  if (note && note.until > Date.now()) return note.answer;
  if (!going.has(key)) {
    going.set(key, load().then((answer) => {
      notes.set(key, { answer, until: Date.now() + seconds * 1000 });
      return answer;
    }).finally(() => going.delete(key)));
  }
  return going.get(key);
}
```

第 4 步的：

```js not-run
const notes = new Map();
const going = new Map(); // 正在去问的，后来的人等同一趟

export async function remember(key, seconds, load, oldest = 60) {
  const note = notes.get(key);
  const age = note ? (Date.now() - note.answer.at) / 1000 : Infinity;
  if (age < seconds) return note.answer;
  if (!going.has(key)) {
    going.set(key, load().then((answer) => {
      notes.set(key, { answer });
      return answer;
    }).finally(() => going.delete(key)));
  }
  if (age < oldest) {
    going.get(key).catch(() => {}); // 没问到，先用旧的
    return note.answer;
  }
  return going.get(key);
}
```

回小禹：“我量过，一秒六十个人查件，十二秒里问了七百二十次，加了缓存还是七百二十次，因为每个人的单号都不一样。它本来就只要一两毫秒，慢是被‘各区’那一页拖的，那一页现在十分钟问一次。查件留着现查，送到了马上就写送到。”

### 常见错误（只给 AI 看）

- 看到两页都慢，就两页都加，加完都快了，以为两个都有用。
- 去问失败了，把空的名单当成答案记了三秒。
- “正在去问”那一条没有拿掉，失败一次，后来的人永远在等同一个失败。
- 给了旧的，没有写几点，客人以为是现在的。
- 忘了 `docker unpause`，以为自己改坏了。

### 讲清楚

1. 用一分钟讲给老邬听：为什么只给一页加缓存，两页都快了？
2. 英文试一句：What can go wrong when you add a cache?

答案要点（只给 AI 看）：

1. 数据库前面有十个窗口。“各区”那一页每来一个人都要把一百五十万件数一遍，十个窗口全被它占着，查件的只要一秒都不到，也得站在后面。现在数一遍大家一起看，窗口空出来了，查件自然就快了。
2. Readers can see old data, so I decide how old is acceptable and show the time. When a popular entry expires, many requests can hit the database at once, so I let one refresh it and the others wait or get the old value. A wrong key can show one person's data to another. And if the cache goes away, the database may not cope with the full load, so I test that before it happens.

### 下一个主题

有的事记不下来，每个人都要做一份新的，还都要在同一个钟头里。那就只好排队。
