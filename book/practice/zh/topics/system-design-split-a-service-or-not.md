---
name: 拆成两个服务，还是不拆
line: 修车铺把喷漆搬到了后院，把螺丝留在了原地。
need: 会写 Node.js 的接口，知道事务是什么
time: 约 55 分钟
out: 一个真的拆出去、救了全站的服务，一个试过又放回来的，还有凭哪个数定的
where: design-lab
checked: 2026-12-31
---
## 讲解

镇口的修车铺，一间大屋子，什么都在里面做。

换轮胎的，敲钣金的，喷漆的。喷漆那位一喷，整间屋子的人都咳嗽。敲钣金那位一敲，灰飞起来，落在还没干的漆上，一辆红车喷出来像草莓。

老板蹲在车头看了一会儿，在后院搭了个棚，把喷漆搬了过去。

### 哪面墙是砌对了的

这面墙砌得对。喷漆要通风，别人怕吹。喷漆怕灰，别人一直有灰。它要的东西，和大家要的不一样，放在一起，互相害。

搬出去以后，棚子里就算着了火，前面还能换轮胎。

老板尝到了甜头。过了一个月，他把找螺丝和拧螺丝也分成了两间。

拧螺丝的走过去，说，要一个十二号的。走回来，拧上，发现还要一个垫片。又走过去。

一天下来，他走了四里路，修好了一辆车。

### 走过去，和伸手拿

程序放在一起的时候，一段叫另一段，就是伸手拿。快得不用算，也不会拿到一半，手没了。

拆成两个服务，叫一声要经过网。慢一点还是小事。麻烦的是，走过去这件事，会多出好几种结果：对面没有人；对面在，可是很慢；对面给了，回来的路上掉了，你不知道他到底给没给。

每一种都要写代码去想。没有拆的时候，它们不存在。

### 一个接一个，都要在

再算一样。每一个服务，一百天里有一天不舒服，听着很好了。可是一件事要依次经过它们，哪一个不在，都做不成：

```js
for (const services of [1, 3, 5, 10]) {
  const fine = 0.99 ** services * 100;
  console.log('要经过 ' + services + ' 个，一百天里有 ' + fine.toFixed(1) + ' 天是好的');
}
```

打印出来：

```text
要经过 1 个，一百天里有 99.0 天是好的
要经过 3 个，一百天里有 97.0 天是好的
要经过 5 个，一百天里有 95.1 天是好的
要经过 10 个，一百天里有 90.4 天是好的
```

这是假设它们各坏各的。真的会互相拖累，多半还要差一点。

所以拆了以后稳不稳，要看怎么走。喷漆的棚子关了，换轮胎的不用等它，这样拆，是更稳。螺丝间关了，谁也拧不成，这样拆，是更不稳。

### 先画线，再砌墙

那大屋子就一直乱着？也不是。

很多铺子的办法，是先在地上画线。这一块归钣金，那一块归轮胎，工具各放各的，要用别人的，开口借，不要自己去翻。墙一堵也没有砌，可是哪天真的要砌，照着线砌就行。

代码也能这样。还是一个程序，里面分几块，每一块只从说好的那几个门进出，别的块不许直接去翻它的表。英文叫 modular monolith。

不画线就砌墙，最后得到的是：墙砌好了，两边的人天天从窗户里爬来爬去。

### 看什么会一起动

线画在哪里？一个好用的看法是，翻一翻过去半年改过的地方，**哪些总是一起改**。总是一起改的，别分开。

找螺丝和拧螺丝，换一种车，两边都得跟着换，那就是一件事。喷漆换了新的枪，前面的人根本不知道。

人也算一样。十个人挤在一间屋里天天撞肩膀，砌墙是给人用的。一共就三个人，五间屋，那么总有两间没有人，灯还亮着。

后来老板把螺丝间那面墙推了。推的那天，大家才想起来喷漆的那位，说好久没看见他了。

他从后院进来，身上一股香蕉水味，问，有没有十二号的螺丝。

## 主题 · 拆成两个服务，还是不拆

### 开始前问

1. 你做过的项目，有没有哪一块一出事，全都跟着停？
2. 有没有两个地方，每次都要一起改？

### 今天的票

先原样给对方看：

```text
CAMP-41  礼拜六网站又整个没了，要不要拆

我们在山脚下租帐篷，网站就一个程序，租帐篷、管库存、收钱、会员、做相册，都在里面。
客人回去以后，可以点一下，把周末的照片拼成一本相册。
礼拜六有人点了一本四百张的，整个网站没了，下着雨，门口的人租不了帐篷。
小凌说，早就该拆微服务了，拆成五个：下单、库存、收钱、会员、相册。
我们一共三个人写代码。
拆不拆？拆哪几个？礼拜五开会要定。
—— 老郝
```

营地、人和数都是编的。

### 起始代码

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。不用装别的包，数据库用 Node.js 自带的 SQLite。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `split`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/split
```

```bash
cd design-lab/split
```

新建 `album.mjs`，拼相册，很占内存：

```js not-run
// 营地相册：把一个周末的照片全拿出来，拼成一本。照片都在内存里，所以很占地方
export function makeAlbum(photos = 400) {
  const pages = [];
  for (let i = 0; i < photos; i += 1) pages.push(Array.from({ length: 40_000 }, (_, at) => at * i));
  return '相册，' + pages.length + ' 页';
}
```

新建 `shop.mjs`，现在的网站，今天主要改它：

```js not-run
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { makeAlbum } from './album.mjs';

const db = new DatabaseSync('shop.db');
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY); CREATE TABLE IF NOT EXISTS stock (taken INTEGER NOT NULL)');
db.exec('INSERT INTO stock VALUES (0)');

// 租一顶帐篷：库存记一笔，单子记一笔
async function order() {
  if (process.env.STOCK) {
    // 库存搬到了另一个服务里，要走过去问
    const answer = await fetch('http://127.0.0.1:4202/take', { method: 'POST', signal: AbortSignal.timeout(1000) });
    if (!answer.ok) throw new Error('库存没有答应');
    db.exec('INSERT INTO orders DEFAULT VALUES');
    return;
  }
  // 两笔放在一个事务里，要么都有，要么都没有
  db.exec('BEGIN');
  try {
    db.exec('UPDATE stock SET taken = taken + 1');
    stumble();
    db.exec('INSERT INTO orders DEFAULT VALUES');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// 一百次里有一次，走到一半出事
let steps = 0;
function stumble() {
  steps += 1;
  if (steps % 100 === 0) throw new Error('走到一半，出事了');
}

async function album() {
  return makeAlbum();
}

http.createServer(async (req, res) => {
  try {
    if (req.url === '/order') { await order(); res.end('租好了'); }
    else if (req.url === '/album') res.end(await album());
    else { res.statusCode = 404; res.end(); }
  } catch (error) {
    res.statusCode = 503;
    res.end(error.message);
  }
}).listen(4200, '127.0.0.1');
```

新建 `stock.mjs`，小凌试着拆出来的库存：

```js not-run
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('stock.db');
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS stock (taken INTEGER NOT NULL)');
db.exec('INSERT INTO stock VALUES (0)');

let steps = 0;
http.createServer((req, res) => {
  db.exec('UPDATE stock SET taken = taken + 1');
  steps += 1;
  // 一百次里有一次，记好了，回话的路上断了线
  if (steps % 100 === 0) req.socket.destroy();
  else res.end('ok');
}).listen(4202, '127.0.0.1');
```

新建 `day.mjs`，它把网站开起来，装成一千个人来租帐篷，数一数，再关掉。每次开头会删掉这个文件夹里的 `shop.db` 和 `stock.db`，重新来过：

```js not-run
import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const others = process.argv.slice(2).filter((name) => name.includes('.mjs')); // 另外开的服务，冒号后面是给它多少 MB 内存
const withAlbum = process.argv.includes('album'); // 中间有没有人要相册
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

for (const name of ['shop.db', 'stock.db']) for (const tail of ['', '-wal', '-shm']) rmSync(name + tail, { force: true });
// 没有写的，每个程序最多用 100 MB 内存，像一台便宜的小机器
const open = (name, env = {}) => {
  const [file, megabytes = 100] = name.split(':');
  return spawn(process.execPath, ['--no-warnings', '--max-old-space-size=' + megabytes, file], { env: { ...process.env, ...env }, stdio: ['ignore', 'inherit', 'ignore'] });
};
const running = [...others.map((file) => open(file)), open('shop.mjs', others.includes('stock.mjs') ? { STOCK: '1' } : {})];
await wait(1000);

let good = 0;
let bad = 0;
let spent = 0;
let albumSaid = '没有人要';
const all = [];
for (let i = 0; i < 1000; i += 1) {
  if (withAlbum && i === 300) all.push(fetch('http://127.0.0.1:4200/album').then((res) => res.text(), () => '没有做成').then((text) => { albumSaid = text; }));
  const from = performance.now();
  all.push(fetch('http://127.0.0.1:4200/order', { method: 'POST', signal: AbortSignal.timeout(5000) }).then(
    (res) => { if (res.ok) { good += 1; spent += performance.now() - from; } else bad += 1; },
    () => { bad += 1; },
  ));
  await wait(10);
}
await Promise.all(all);
for (const child of running) child.kill();
await wait(300);

const count = (file, sql) => { const db = new DatabaseSync(file); const row = db.prepare(sql).get(); db.close(); return row.n; };
const orders = count('shop.db', 'SELECT count(*) AS n FROM orders');
const taken = count(existsSync('stock.db') ? 'stock.db' : 'shop.db', 'SELECT sum(taken) AS n FROM stock');
console.log({ 租成了: good, 没租成: bad, 平均几毫秒: Number((spent / good).toFixed(1)), 单子: orders, 库存扣了: taken, 对不上: taken - orders, 相册: albumSaid });
process.exit();
```

先跑一次 `node --no-warnings day.mjs`，十几秒，应该看到“租成了”990，“没租成”10。那 10 个是故意的，每一百次有一次走到一半出事，看它怎么收拾。说 4200 被占了，就把几个文件里的 4200 都换掉。

### 跳过小题

都换成一家牙科的网站：预约、病历、寄提醒短信，现在是一个程序。

1. （第 1 步）有人说“预约和病历是两张表，所以该是两个服务”。这个理由够不够？
2. （第 2 步）寄短信的那家公司慢，一慢，预约也打不开。拆哪一块？
3. （第 3 步）预约拆出去以后，医生那边扣掉了三点的空，预约那边没记上。没拆的时候，靠什么没有这个问题？
4. （第 4 步）现在不拆的那几块，写哪一句话，以后才知道该不该拆？

### 学完能做到

- 用量出来的数，分清哪一块拆出去更稳，哪一块拆出去更不稳。
- 真的拆一个出来，它倒了，前面照常。
- 不拆的几块，也说得出边界在哪里，什么时候再来谈。

### 不讲

容器怎么打包、服务之间怎么互相找到、登录怎么传过去、拆开以后怎么保证两边对得上。

### 依据

[Martin Fowler：拆开的好处和代价](https://martinfowler.com/articles/microservice-trade-offs.html)、[Martin Fowler：先从一整个开始](https://martinfowler.com/bliki/MonolithFirst.html)、[Node.js：SQLite](https://nodejs.org/api/sqlite.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 五块各写一行：它要的东西跟别人一不一样，它倒了别人怎么办，它跟谁总是一起改。先猜哪几块该拆 | 五行都写了，猜的写在旁边 |
| 2 | 看相册怎么拖倒全站，再把相册拆出去 | 有人要相册的时候，照样有 990 个人租得成 |
| 3 | 试小凌拆出来的库存，跟没拆的比 | 说得出“对不上”是几，多在哪一边，怎么来的 |
| 4 | 给老郝写答复，回小凌的评论 | 五块每一块都有一句拆或者不拆，后面跟着一个数，或者一件看得见的事 |

### 每步怎么带（只给 AI 看）

几个文件不要重打一遍，请对方从贴给你的这段话里直接复制。

**第 1 步**
- 先不跑。五行里最要紧的一问是：它倒了，客人还能不能租到帐篷？
- 他要是写“因为大公司都这样拆”，请他换成这个营地的一件事。
- 提示：① 哪一块吃内存？ ② 租一顶帐篷，要同时动哪两块？ ③ 三个人，五个服务，夜里谁看着哪几个？
- 过关前问：按数据库的表来拆，一张表一个服务，行不行？
- 参考答案：多半不行。一件事常常要动好几张表，拆成一表一个，每件事都要走好几趟。

**第 2 步**
- 先看它倒：

```bash
node --no-warnings day.mjs album
```

- 写这个主题的时候，在一台 Mac 上，租成了 297 个，没租成 703 个，相册也没有做成。第三百个人之后，网站就没有了。`day.mjs` 给每个程序最多 100 MB 内存，像一台便宜的小机器。
- 请他拆：新建 `album-service.mjs`，听 4201 这个端口，里面只有做相册；`shop.mjs` 里的 `album()`，改成去问它。改完跑：

```bash
node --no-warnings day.mjs album album-service.mjs
```

- 那台 Mac 上，租成了 990 个。相册还是没有做成，它自己倒了，这回只倒了它。
- 再给它多一点内存，冒号后面是多少 MB：

```bash
node --no-warnings day.mjs album album-service.mjs:600
```

- 相册做成了，租帐篷的还是 990。
- 必讲：拆开以后，两边可以各要各的。相册要大内存，就给它大的，前面那个还用小的。
- 提示：① `shop.mjs` 里还有没有 `import` 相册？ ② 对面一直不回话，前面要等多久？ ③ 相册没有做成，客人看到的是哪句话？
- 过关前问：不拆，只给网站加到 600 MB，行不行？
- 参考答案：四百张的过得去，下次来八百张，或者两个人一起点，又倒。也可以先用这个办法撑过这个礼拜六，把话说明白就行。

**第 3 步**
- 没有拆的：`node --no-warnings day.mjs`。拆出去的：

```bash
node --no-warnings day.mjs stock.mjs
```

- 两次都是 990 个租成，10 个没成。那台 Mac 上：

| 库存放在哪 | 单子 | 库存扣了 | 对不上 |
|---|---|---|---|
| 一个程序，一个事务 | 990 | 990 | 0 |
| 拆出去 | 990 | 1000 | 10 |

- 多扣的那 10 顶，帐篷明明在仓库里，网站说租完了。没有人看到报错，要等到盘点。
- 平均快慢也看一眼：几次跑下来，没拆的 0.3 到 1.2 毫秒，拆开的 1.2 到 2 毫秒。这个差别，租帐篷的人感觉不到。不能拿它当不拆的理由。
- 必讲：没拆的那 10 次，也是走到一半出了事，可是一回滚，两笔都没了。拆开以后，没有一个事务管得到两边。
- 他把 `shop.mjs` 改过，这里没有关系，库存那一段没有动。
- 提示：① 那 10 次，库存记了没有？ ② 回话掉在路上，前面以为怎样？ ③ 再问一次，会不会又扣一顶？
- 过关前问：真要拆，这 10 顶怎么办？
- 参考答案：每张单子先起一个号，扣的时候带着它，没有回音就拿同一个号再问，库存认得这个号，不扣第二次。再加上每天夜里对一遍账。都做得到，都要写，都要有人看着。

**第 4 步**
- 参考的结论：拆一个，相册。库存和下单留在一起。收钱本来就是别的公司在收，留在程序里那一小段。会员没有理由，不拆，在代码里把边界画清楚。
- 相册拆出去以后，最好也不要让客人等着，先说“收到，做好了告诉你”，再慢慢做。
- 你扮小凌，留一条：“拆一个也是拆，不如趁这次全拆了，以后人多了不用再来一遍。”
- 提示：① 他说的“人多了”，是客人多，还是写代码的人多？两种要的东西一样吗？ ② 五个服务，每个都要能单独上线、看日志、半夜叫人，一共几件事？ ③ 现在先做哪一点，以后真要拆的时候最省事？
- 过关前问：什么事情发生了，你会回来说，该拆会员了？
- 参考答案：例如另外请了两个人专门做会员，他们每次上线都要等大家；或者山那边的营地也要用同一套会员。

### 跳过小题的答案（只给 AI 看）

1. 不够。要看它们是不是一起动，谁倒了会拖累谁。
2. 寄短信。或者先不拆，把它放到后面慢慢寄，预约不等它。
3. 一个事务，两边要么都记上，要么都没有。
4. 写一件看得见的事，例如“病历要给另一家诊所用”，或者“改短信每次都得停预约”。不写“等以后大了”。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`album-service.mjs`：

```js not-run
import http from 'node:http';
import { makeAlbum } from './album.mjs';

http.createServer((req, res) => res.end(makeAlbum())).listen(4201, '127.0.0.1');
```

`shop.mjs` 拿掉 `import { makeAlbum }` 那一行，`album()` 换成：

```js not-run
async function album() {
  const answer = await fetch('http://127.0.0.1:4201/', { signal: AbortSignal.timeout(20_000) });
  return answer.text();
}
```

给老郝：

```text
拆一个，相册。这个礼拜就能做完。
相册：拆。它吃内存，一本四百张的，一千个来租的人里七百个跟着租不成。拆出去再试，它倒了，租帐篷的一个也没少。
库存：不拆，跟下单放一起。我试过拆，一千次里有十顶帐篷扣了又没有单子，要盘点才发现。
收钱：不拆，钱本来就是收款公司在收。
会员：不拆。代码里单独放一个文件夹，别的地方不许直接翻它的表。
哪天另外请人专门做会员，或者第二个营地也要用，再来谈。
```

回小凌：“相册听你的，拆，而且早该拆。库存我照你写的那一份试了，每一百次路上断一次，就多扣一顶，要补的话得加单号、加重试、加每天对账。三个人先把这些省下来。边界我先在代码里画好，真要拆的那天，照着线切。”

### 常见错误（只给 AI 看）

- 相册拆出去了，`shop.mjs` 里那行 `import` 还在，或者去问它的时候不设时限。
- 看到拆开以后慢了一毫秒，就拿它当理由。真的理由是对不上。
- 两个服务，还连着同一个数据库里的同一张表，墙砌了，窗户没有关。
- 答复里写“微服务太复杂”，没有一个数。
- 这次不拆，就连边界也不画。

### 讲清楚

1. 用一分钟讲给老郝听：为什么相册要拆，库存不要拆？
2. 英文试一句：When would you split a service out of a monolith?

答案要点（只给 AI 看）：

1. 相册一个人做得累趴下，会把全店的人都压倒，让它去后面单独一间，趴下也只有它。库存和下单是一笔账的两边，一个写了另一个就得写，分在两间屋里，喊一声没听见，账就对不上了。
2. When one part has different needs or fails in a way that takes everything else down, or when a separate team has to release it on its own. For example, I'd move a memory-hungry export job out so a crash can't stop orders. I'd keep things that must change together in one service, because a single transaction is much simpler than keeping two systems in step. Until then, I'd keep clear module boundaries inside one app.

### 下一个主题

问过，算过，量过，也拆过了。最后一样，四十分钟里，把它讲给一个没听过的人。
