---
name: Redis 和缓存：存什么，什么时候过期
line: 页面快了一百倍，上面写的是昨天的名额。
need: 写过 Express，装了 Docker，知道环境变量
time: 约 50 分钟
out: 一条会记住答案、也知道什么时候该忘的接口
where: signup-api
checked: 2026-12-30
---
## 讲解

办公室里有个人记性特别好。会议室几点有人，打印机的纸在哪，问她，立刻就答，不用去翻本子。

后来会议室的时间改了，没有人告诉她。她还是立刻就答，很肯定。

那天有两拨人，站在同一间会议室门口。

### 先问记性好的，再去翻本子

有些答案，得来很费事：要查五张表，要算，要去问别家的接口。可是一分钟里有八百个人问同一句，答案都一样。

缓存就是把答案记下来，放在一个拿得快的地方。下一个人来，先看记着没有；记着，直接给；没有，再去问数据库，顺手记上。

这个“顺手记”的办法最常用，叫 cache-aside：

```js
const notes = new Map();
let trips = 0;
const lookUp = (room) => { trips += 1; return room + '：下午三点有人'; };

function ask(room) {
  if (notes.has(room)) return notes.get(room);
  const answer = lookUp(room);
  notes.set(room, answer);
  return answer;
}

ask('大会议室'); ask('大会议室'); ask('小会议室');
console.log('问了 3 次，翻了 ' + trips + ' 次本子');
```

打印出来：

```text
问了 3 次，翻了 2 次本子
```

### 为什么是 Redis

上面那个 `Map`，记在程序自己的脑子里。程序一重启，全忘了。后端开了四份，就是四个脑子，各记各的，改了一个，另外三个不知道。

Redis 是一个单独开着的程序，把东西放在内存里，四份后端都去问它。它主要做一件事：给一个名字，存一个值；再给这个名字，把值拿回来。快，因为在内存里，也因为它做的事简单。

它存的是文字，所以对象要先 `JSON.stringify`，拿出来再 `JSON.parse`。名字自己定，习惯用冒号隔开，比如 `room:12`，一看就知道是什么。

### 每样东西，都写上到什么时候

存的时候，带上一个期限：

```js not-run
await redis.set('room:12', JSON.stringify(room), { EX: 60 });
```

`EX: 60`，六十秒以后，它自己消失。这个期限叫 TTL。

多长合适？问一句就行：**这个答案旧了多久，还没有人会吃亏？**

| 是什么 | 旧一点会怎样 | 大概 |
|---|---|---|
| 城市的名单 | 没人发现 | 一天 |
| 首页的热门文章 | 没人在意 | 几分钟 |
| 课还剩几位 | 白高兴一场 | 几秒，或者一改就删 |
| 账户里还有多少钱 | 会吵起来 | 别缓存 |

不写期限，就是一直记着，直到有人来删，或者内存满了。

### 一改就删

光等它过期，中间那一段是旧的。所以改数据的时候，顺手把那一条删掉，下一个人来，自然会去问新的。

顺序是：先改数据库，再删缓存。反过来的话，刚删掉，有人来问，旧的答案又被记上了，然后你才改。

为什么是删，不是把新的写进去？两个人同时改，谁后写进缓存，和谁后改数据库，未必是同一个。删掉最省心。

就算这样，还是有很小的空当：有人恰好在你改之前读了旧的，在你删之后才记进去。还有一种，删的那一下 Redis 正好不通，没删成。所以两样都要：一改就删，再加一个期限兜底。最坏，也只错那么一会儿。

菲尔·卡尔顿（Phil Karlton）有句老话，说计算机里只有两件难事，一是让缓存失效，二是起名字。

### 它不在了，页面还得在

缓存是为了快，不是为了对。Redis 停了，页面应该变慢，不应该打不开。

所以读缓存的那一句要包起来：出错了，就当没记着，去问数据库。还要给它一个很短的时限，不能为了省四百毫秒，先等它十秒。

不过有件事要先想好。平时一百个人里九十五个问缓存，它一停，这九十五个一起拥向数据库。数据库撑不撑得住，得在它停之前就知道。

同样的事，小一点的天天有：一条很热门的，刚好过期，那一瞬间来了三百个人，都发现没有，都去问数据库。常见的办法是，期限加一点随机的零头，别让很多条同一秒到期；特别热的，只许一个人去问，别人等他。

### 哪些不该放

- **只此一份的**。Redis 可以往硬盘上存，可是要看怎么设，停电时常会丢掉最后那一点。真的数据在数据库里，缓存丢光了也能再算出来，这才叫缓存。
- **因人而异，名字里却没有人**。把“我的报名”记在 `my-signups` 这个名字下，第二个人打开，看到的是第一个人的。名字里要有是谁。
- **本来就很快的**。一毫秒的查询，去问一趟 Redis，也差不多一毫秒，还多了一份会旧的东西。

内存满了会怎样，也要设：给它一个上限，再告诉它满了先扔谁，比如最久没人用的。不设好，它可能不肯再收新的。

所以别一上来就加缓存。先看慢在哪儿，查询能改快的，改快；少一个索引的，加上。都做了，还是慢，再请记性好的那位来。

FastAPI 那边道理一样，包也叫 `redis`，在 `async` 的路由里要用它的 `redis.asyncio`。

办公室后来在会议室门口挂了块小屏幕。现在大家还是先问她。她说，等一下，我去看看屏幕。

## 主题 · Redis 和缓存：存什么，什么时候过期

### 开始前问

1. 你有没有碰到过，明明改了，页面上还是旧的，刷新几次才好？你猜那份旧的，存在哪儿？

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express redis`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express redis
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

再开一个 Redis，用 Docker。它要先下载一个几十 MB 的镜像，请 AI 在这之前先问你一句。版本以官网当时写的为准。

先敲 `docker ps -a --filter name=signup-redis`，看这个名字有没有人用。已经有一个，是自己上次练的，`docker start signup-redis` 接着用；不是，或者说不准，不去开它，也不删它，换个名字，后面的都跟着换。今天新建的，会打出一长串编号，记下来，收尾只删它：

```bash
docker run --name signup-redis -d -p 127.0.0.1:6379:6379 redis:8-alpine
```

`127.0.0.1` 不能省。练习用的没有设密码，有了它，就只有你自己这台电脑连得上。说端口被占了，是这台电脑上已经开着一个 Redis，不要拿它来练，里面也许有同名的东西。容器这时已经建好了，只是没开起来，先用 `docker rm -v` 加刚才的编号删掉它，再把左边的 6379 换成 6380 重来。

不管是新开的还是上次留下的，写代码之前都看两眼：

```bash
docker exec signup-redis redis-cli PING
docker port signup-redis
```

第一句答 `PONG`，是它醒着。第二句箭头右边的，是它接在哪个端口，代码里就连那一个，比如 `redis://127.0.0.1:6380`。

今天存进去的名字，都用 `signup-try:` 开头，只读、只删这个开头的。

新建 `cache.js`。已经有同名的，先看是不是要留的，要留就换个名字。里面的“数据库”是假的，每问一次等 400 毫秒：

```js
import express from 'express';

// 装成数据库：对的答案在这里，每问一次要 400 毫秒。
const courses = new Map([[1, { id: 1, name: '英语', left: 3 }], [2, { id: 2, name: '数学', left: 0 }]]);
let asked = 0;
async function readCourse(id) {
  asked++;
  await new Promise((resolve) => setTimeout(resolve, 400));
  return structuredClone(courses.get(id)) ?? null;
}

const app = express();

app.get('/courses/:id', async (req, res) => {
  const course = await readCourse(Number(req.params.id));
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  res.json(course);
});

app.post('/courses/:id/signups', async (req, res) => {
  const course = courses.get(Number(req.params.id));
  if (!course || course.left < 1) {
    res.status(409).json({ error: '报不了' });
    return;
  }
  course.left -= 1;
  res.status(201).json({ left: course.left });
});

app.get('/asked', (req, res) => {
  res.json({ asked });
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:3000/courses/1');
});
```

一个终端运行 `node cache.js`，改了代码要自己停掉重开。要看到“开了”那一句；说 `EADDRINUSE`，是 3000 上已经有别的程序，先弄清是谁的，或者把代码和下面地址里的 3000 都改成 3005。另一个终端这样看花了多久：

```bash
curl -s -w ' %{http_code} %{time_total}\n' http://127.0.0.1:3000/courses/1
```

代码是对着一个假的 Redis 跑过的，真的那一个还没有（2026 年 12 月 30 日）。和你看到的对不上，以官网为准。

### 跳过小题

1. （第 1 步）后端只开一份，重启忘了也不要紧，再算一次就有。先用一个 `Map`，行不行？
2. （第 3 步）改了一门课的价钱，删了 `course:1`。首页那张课程单子也记着价钱，会跟着变吗？
3. （第 4 步）Redis 停了三天，页面都能用，没有一个人知道。代码里少了什么？

### 学完能做到

- 给一条接口加上缓存，名字和期限都说得出理由。
- 数据一改，缓存跟着删；没删成，也只错一会儿。
- Redis 停了，页面只是变慢。

### 不讲

用 Redis 做队列、排行榜和锁、集群、浏览器和 CDN 的缓存、线上的密码和内存怎么设。

### 依据

[Redis：Node.js 怎么用](https://redis.io/docs/latest/develop/clients/nodejs/)、[Redis：SET](https://redis.io/docs/latest/commands/set/)、[Redis：TTL](https://redis.io/docs/latest/commands/ttl/)、[Redis：内存满了扔谁](https://redis.io/docs/latest/develop/reference/eviction/)、[Redis：存到硬盘](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 连着问两次 `/courses/1`；然后加上 Redis：先看记着没有，没有再问，记 30 秒；再问两次 | 改之前两次都是 0.4 秒多；改之后第二次只要几毫秒；`/asked` 只多了 1 |
| 2 | 用 `redis-cli` 看里面存了什么、还剩几秒；等它过期，再看一次；问一门没有的课 | 看得到那段 JSON 和一个越来越小的数，最后是 `-2`；没有的课还是 404，不是 200 |
| 3 | 先问一次，再报一个名，马上再问；然后改成报完就删 | 改之前，名额还是旧的，30 秒里都是；改之后马上就对，说得出为什么是先改数据再删 |
| 4 | 停掉 Redis，再问；改到 Redis 停着时也能用，也不用等很久 | 停着的时候，查和报都还行，查是 0.4 秒多，日志里有记录；再打开 Redis，不用重开后端，又快了 |
| 5 | 给这五样各写一个名字和期限，或者写“不缓存” | 五样都有理由；和人有关的，名字里有是谁 |

第 5 步的五样：学校的地址；课程列表，每天改一两次；某个人的报名；还剩几位；付款有没有成功。

### 每步怎么带（只给 AI 看）

下载镜像、开容器前，先说清楚名字和大小，等他说好。

**第 1 步**
- 提示：① `import { createClient } from 'redis'`，建一个，`on('error', …)` 要写，不然断线时整个程序会停，地址写 `docker port` 看到的那个，再 `await redis.connect()`。 ② 名字是 `signup-try:course:` 加编号。 ③ `await redis.set(key, JSON.stringify(course), { EX: 30 })`。
- 拿出来是文字，要 `JSON.parse`；没有是 `null`。
- 过关前问：后端开两份，用 `Map` 会怎样？
- 参考答案：各记各的。一份改了，另一份还是旧的。

**第 2 步**
- `docker exec signup-redis redis-cli GET signup-try:course:1`、`… TTL signup-try:course:1`。中文会显示成 `\xe8…`，加 `--raw` 就好。
- 刚问过，这里却是空的，多半是代码连到了别的 Redis，回去对端口。
- `TTL` 的 `-2` 是没有了，`-1` 是有，但没写期限。
- 没有的课，不要记成 `null` 就回 200。最简单是没有就不记。
- 过关前问：有人一直拿不存在的编号来问，会怎样？
- 参考答案：每次都问到数据库。可以把“没有”也短短记几秒，但要和“没记着”分得清。

**第 3 步**
- 提示：名额减完以后，`await redis.del('signup-try:course:' + course.id)`。
- 必讲：先删再改，中间有人来问，旧的又记上了。先改再删，空当小得多，再加上期限兜底。
- 过关前问：报名能不能成，可以看缓存里的 `left` 来定吗？
- 参考答案：不行。那是给人看的，成不成要数据库说了算。

**第 4 步**
- 停：`docker stop signup-redis`；开：`docker start signup-redis`。
- 默认时，断了线，命令会先排着队等它回来，页面就一直转。提示：① 读、写、删都用 `try` 包起来。 ② 建的时候加 `disableOfflineQueue: true`，断了就马上报错。 ③ 再加 `commandOptions: { timeout: 200 }`，慢也不等太久。 ④ 开头的 `connect()` 不要 `await` 到底，后面接 `.catch(() => {})`，这样 Redis 没开，后端也起得来。
- 三样都要试：Redis 先停再开后端；跑到一半停；再打开。
- 必讲：停着的时候报了名，没删成；要是 Redis 回来时旧的还在，就会给旧的，直到过期。这就是期限的用处。
- 过关前问：查变成 0.4 秒，就算没事了吗？
- 参考答案：一个人没事。所有人都这样，数据库可能顶不住，要先量过。

**第 5 步**
- 参考：地址，`school:info`，一天，改了就删；课程列表，`courses:list`，几分钟，改了就删；某人的报名，`user:17:signups`，很短，或者不缓存；还剩几位，几秒，报名时不看它；付款，不缓存。
- 过关前问：课程列表里也有“还剩几位”，报名时要删哪几个名字？
- 参考答案：`course:编号` 和 `courses:list` 都要。同一样东西进了越多份缓存，越容易漏，所以常把它拆出来单独给。
- 收尾：容器是今天新建的，`docker rm -f -v` 加记下的编号。复用上次的，只 `docker stop`。

### 跳过小题的答案（只给 AI 看）

1. 行。等到要开好几份，或者重启了也想留着，再请 Redis。
2. 不会，它是另一个名字。也要删，或者等它过期。
3. 少一行日志。绕过去的时候要记一笔，不然只觉得慢。

### 常见错误（只给 AI 看）

- 没有期限。
- 缓存的名字里漏了是谁，把别人的东西给了出去。
- 为了清几条，在线上跑 `KEYS *` 或 `FLUSHALL`。前一个会卡住它，后一个全清空，别的程序也在用。
- 查询本来可以加个索引，先加了缓存，慢的还是慢，只是难查了。

### 讲清楚

1. 产品说：“页面慢，加个 Redis 就好了吧？”你先问什么？
2. 英文试一句：How do you keep a cache from showing old data?

答案要点（只给 AI 看）：

1. 先问慢在哪儿，量一下是哪一句。能改快就先改快。真要缓存，再问：这个数旧多久没关系？
2. I delete the cached entry right after I update the database, and I always set an expiry in case the delete fails. For things that must be right, like payments, I don't use the cache at all.

### 下一个主题

这一组到这里。想把它们都装进容器里，去看 Docker 那一组的 Compose。
