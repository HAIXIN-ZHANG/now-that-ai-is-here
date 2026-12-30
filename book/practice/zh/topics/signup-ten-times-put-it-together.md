---
name: 合起来做：人多十倍
line: 大家都在排队等连接。那就多开几条？
need: 有第 2 版做完的报名接口，知道连接池是什么，看过 EXPLAIN
time: 约 75 分钟
out: 一份前后对得上的数字，和一页说得出放弃了什么的选择
where: signup-api
checked: 2026-12-30
---
## 讲解

宿舍楼底下有间热水房，四个龙头。每晚九点，队从门口排到楼梯上，有人带着书来排。

大家写了张条子贴在门上：请多装几个龙头。

学校答应得很痛快，装到八个。当天晚上，队果然短了一截。站到龙头跟前的人低头一看，水细得像在倒香油。

### 队排在哪儿，不一定慢在哪儿

龙头后面还有个锅炉，一分钟只烧得出十二升。把下面这段存成 `boiler.mjs`，用 `node boiler.mjs` 跑一下。六十个人，每人两升：

```js
const people = 60;
const each = 2; // 每人接几升
const tap = 3; // 一个龙头，一分钟最多出几升
const boiler = 12; // 锅炉一分钟烧几升

for (const taps of [2, 4, 8]) {
  const flow = Math.min(taps * tap, boiler);
  const standing = Math.round((each / (flow / taps)) * 60);
  console.log(taps + ' 个龙头：每人站 ' + standing + ' 秒，全楼接完要 ' + (people * each) / flow + ' 分钟');
}
```

打印出来：

```text
2 个龙头：每人站 40 秒，全楼接完要 20 分钟
4 个龙头：每人站 40 秒，全楼接完要 10 分钟
8 个龙头：每人站 80 秒，全楼接完要 10 分钟
```

从两个加到四个，真的快了一倍。从四个加到八个，队从门外挪到了龙头跟前，一分钟也没省下。

报名网站里，龙头是连接池，锅炉是数据库。人多的时候去看，满眼都是“在排队等连接”，这句话是真的。只是它说的是队在哪儿，没说为什么排。

### 十倍的人，一百倍的活

你的网站，每来一个人看一眼，就把名单从头到尾数一遍，好算出还剩几个位子。

名单两万行的时候，数一遍很快。人多了十倍，来看的人是十倍，名单也长了十倍。每个人数的那一遍，就费十倍的力气，十乘十。

所以“平时好好的”说明不了什么。它在平时，本来就只用了一点点力气。

### 按自己的钟点来

想知道十倍是什么样，得先装出十倍的人。写一个小程序，每秒放几百个人进来，有两件事容易写错。

一件是等前一个人走了，才放下一个。真的人不会这样，九点一到，管你里面忙不忙，都来了。得按钟点放人。

另一件是只看平均。九十五个人等了十毫秒，五个人等了十秒，平均半秒，听着还行，其实没有一个人等了半秒。看两个数：一半的人等多久，最慢的那二十分之一等多久。英文叫 p50 和 p95。

量出来的，是你这台电脑今天的数。它拿来比改之前和改之后，很公道。拿去跟人保证“我们撑得住每秒四百人”，就不行了。

### 先写下来，再去量

动手改之前，把你猜的那一处写在纸上。然后一次只改一样，量，不管用就改回去。

写下来，是为了防自己。人改了三样东西，快了，常常会记得自己一开始就是这么想的。

### 桶里的水，没那么烫

后来楼管搬来一个大保温桶，每隔一会儿，从锅炉那边灌满一次。洗脚的，从桶里接，不用排。泡面的，还是去龙头。

页面上的“还剩几个位子”，也可以这样。数一次，记两秒，这两秒里来的人，都看同一个答案。来四个人是数一次，来八百个人，也是数一次。

放弃的是新鲜。页面上写着还剩 1 个，也许一秒钟前刚被人报走。所以按下“报名”的那一刻，要当场重新数。看，可以看两秒前的；报，不行。

桶也有桶的麻烦。它刚好空了的那一下，要是有八十个人围着，八十个人都跑去灌，锅炉又被围住了。得说好，第一个去，别的人等他回来。

### 每个办法，都要付点什么

| 办法 | 得到 | 付出 |
|---|---|---|
| 换一种数法 | 数一遍省一些力气 | 你的一个下午 |
| 记两秒 | 来多少人看，都只数一次 | 页面会旧一会儿 |
| 每门课旁边存一个现成的数 | 不用数了 | 每次报名都要改它，还得防它和名单对不上 |
| 换大一点的机器 | 什么都不用改 | 每个月的钱 |

没有哪一行是白来的。第一行看着最像，可是它省到头，也就是那么多。

热水房的队不见了。带书来排的那位有点失落，说那本书他看到第二百页，后来就一直停在那儿。

## 主题 · 合起来做：人多十倍

### 开始前问

1. 现在的接口是第 2 版做完的，还是第 4 版改过的？两样都能用，只是有几行的位置不一样。
2. 要是报名的人一下多了十倍，你猜哪里先撑不住？写下来，先别告诉我理由。
3. 电脑上有没有别的重要程序在跑？今天它会很忙，几分钟一阵。

### 起始代码

接着用 `signup-api`，要有做完的 `desk.ts` 和 `desk.sql`。没有的，先去做“合起来做：报名接口”。第 4 版改过的，照样能用，后面写着哪几行不同。今天会反复改 `desk.ts`，**先存一份**，`desk.before.ts` 已经有了的，换个名字：

```bash
cp -n desk.ts desk.before.ts
```

照旧把数据库接进来：

```bash
source ../signup-db/pg.sh
```

走 Docker 那条路的，`PG` 开头的几个变量照第 2 版那样设一遍。下面的 `-f 文件.sql` 都写成 `< 文件.sql`。

今天要往名单里倒二十万行，**另建一个库 `desk_ten`，原来的不碰**。新建 `many.sql`，最前面几行是一道锁，连错了库，它不肯往下跑：

```sql
\set ON_ERROR_STOP on
DO $$
BEGIN
  IF current_database() <> 'desk_ten' THEN
    RAISE EXCEPTION '这里是 %，不是 desk_ten，什么都没动', current_database();
  END IF;
END $$;

SET search_path TO lesson_desk;
TRUNCATE desk_courses RESTART IDENTITY CASCADE;

INSERT INTO desk_courses (name, time, seats)
SELECT '第 ' || n || ' 门', '周日 10:00', 100000 FROM generate_series(1, 40) AS n;

INSERT INTO desk_signups (course_id, name)
SELECT 1 + n % 40, '同学' || n FROM generate_series(1, :people) AS n;

ANALYZE desk_courses;
ANALYZE desk_signups;
```

建库，先放平时的两万人。`&&` 不能少，前一句没成，后面的就不跑：

```bash
createdb desk_ten &&
psql -d desk_ten -c 'CREATE SCHEMA IF NOT EXISTS lesson_desk' &&
psql -d desk_ten -f desk.sql &&
psql -d desk_ten -v people=20000 -f many.sql
```

说 `already exists`，就是早有一个同名的。是上次练这个主题留下的，只跑最后一句；不是，先停下来弄清是谁的。

再新建 `crowd.ts`，它会装成很多人：

```ts
// 用法：node crowd.ts 40      每秒来 40 个人，来五秒。十个人里九个看，一个报
const rate = Number(process.argv[2] ?? 40);
const total = rate * 5;
const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;
const run = Date.now().toString(36); // 每次跑的名字都不一样，免得撞上“报过了”
const answers: Record<string, number> = {};
const waits: Record<string, number[]> = { 看: [], 报: [] };

function sign(i: number) {
  const body = JSON.stringify({ courseId: 1 + (i % 40), name: '来客' + run + '-' + i });
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body };
}

async function visit(i: number) {
  const signing = i % 10 === 9;
  const signal = AbortSignal.timeout(10_000); // 十秒还没回话，就当他走了
  const began = performance.now();
  let answer = '';
  try {
    const response = await fetch(api + (signing ? '/signups' : '/courses'), { ...(signing && sign(i)), signal });
    await response.arrayBuffer();
    answer = String(response.status);
  } catch (error) {
    answer = error instanceof Error && error.name === 'TimeoutError' ? '没等到' : '没接上';
  }
  answers[answer] = (answers[answer] ?? 0) + 1;
  waits[signing ? '报' : '看'].push(performance.now() - began);
}

function at(list: number[], share: number) {
  const sorted = list.toSorted((a, b) => a - b);
  return Math.round(sorted[Math.ceil(sorted.length * share) - 1]) + ' 毫秒';
}

// 到点就来，不管前面的人等到没有。
const visits: Promise<void>[] = [];
const began = performance.now();
while (visits.length < total) {
  const due = Math.min(total, 1 + Math.floor(((performance.now() - began) / 1000) * rate));
  while (visits.length < due) visits.push(visit(visits.length));
  await new Promise((ok) => setTimeout(ok, 5));
}
await Promise.all(visits);

console.log('每秒 ' + rate + ' 个人', answers);
for (const [what, list] of Object.entries(waits)) {
  console.log(what + '：一半的人 ' + at(list, 0.5) + '以内，最慢的二十分之一，' + at(list, 0.95) + '以上');
}
```

开服务器：`PGDATABASE=desk_ten node desk.ts`。**每次量之前，都停掉重开一次，** 上一回没做完的活会拖累下一回。看到“开了”，再到另一个终端跑 `node crowd.ts 40`。3000 上有别的程序，两边前面都加 `PORT=3005`。

`crowd.ts` 只对自己电脑上的服务器用，别对着公司的、线上的，或者别人的网站跑。

### 跳过小题

1. （第 1 步）为什么不等前一个人走了，再放下一个？
2. （第 2 步）看到很多人在等连接，能说明连接太少吗？
3. （第 4 步）页面记着两秒前的位子，会不会报超了？

### 学完能做到

- 自己造出十倍的人和十倍的名单，量出它撑不撑得住。
- 从“在排队”追到真正费力气的那一处，一次只改一样，用前后的数说话。
- 让页面记两秒，报名还是当场数，也说得出页面最多旧多久。
- 写下选了什么、放弃了什么、再大十倍先看哪里。

### 不讲

多开几台服务器、Redis 怎么装、线上怎么看指标、正经的压力测试工具、最后一个位子怎么抢（第 4 版做过）。

### 依据

[node-postgres：Pool 的各项](https://node-postgres.com/apis/pool)、[PostgreSQL：怎么读 EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)、[PostgreSQL：只看索引的扫描](https://www.postgresql.org/docs/current/indexes-index-only-scans.html)、[Node.js：量时间](https://nodejs.org/api/perf_hooks.html#performancenow)、[MDN：等多久就不等了](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 两万人的名单，每秒来 40 个；换成二十万人，每秒来 400 个；还撑得住就翻倍，直到撑不住 | 一张表，记着每次的人数、状态码和四个毫秒数；找到自己这台撑不住的那一档 |
| 2 | 纸上写下猜的那一处；让服务器每秒说一次有几条线在忙、几个人在排队；把池子开到 50 条，再量 | 看到了排队的人；池子变大以后的数也记进表里，说得出为什么没治好；改了回来 |
| 3 | 用 `EXPLAIN ANALYZE` 看拿课程的那一句；换一种数法，再量 | 找得到它看了二十多万行的那一步；数一遍的时间少了一截；同一档再量，数记进表里 |
| 4 | 拿课程的接口记两秒；再量；跑 `last.ts`，看只剩一个位子的时候会怎样 | 每两秒最多数一次；原来撑不住的那一档，人人都有回话；页面还写着 1，第二个人报名，得到的是“满了” |
| 5 | 再往上翻两次倍，看还剩多少余地；写一页 `choice.md` | 上面有前后的数、选了什么、放弃了什么、谁会发现、什么时候要重新选 |

### 清理

- 按 Ctrl 加 C 停掉服务器。
- `desk_ten` 是今天建的，不想留就删。它会先问，看清名字再敲 `y`：

  ```bash
  dropdb -i desk_ten
  ```

- `desk.ts` 留改好的，还是换回 `desk.before.ts`，随他。加的那几行，对原来的库一样管用。

### 每步怎么带（只给 AI 看）

他猜的那一处，先原样记下，别说对不对，到第 3 步再拿出来看。每台电脑的数差很多，一律拿他自己的前后比，下面的表只是参考。

**第 1 步**
- 两万人量完，停掉服务器，`psql -d desk_ten -v people=200000 -f many.sql`，重开，再量 40 和 400。
- 先请他猜：人是十倍，名单也是十倍，数据库的活是几倍？
- 撑不住长什么样：毫秒数从几十跳到几千，或者答案里有了“没等到”。400 还很轻松，就试 800、1600；40 就不行了，往下试 20。后面几步都用撑不住的那一档。
- 必讲：看“最慢的二十分之一”。一半的人都好好的，也可能有人等了十秒。
- 有 409 的，是哪一门真的满了，重跑一次 `many.sql`。
- 过关前问：看的人只要问一次数据库，报的人要问好几次。人多的时候，谁更倒霉？
- 参考答案：报的人。每问一次，都要重新排一次队。偏偏他才是真要办事的那个。

**第 2 步**
- `desk.ts` 里，建池子的那一行后面加上这几句：

  ```ts
  setInterval(() => {
    const busy = db.totalCount - db.idleCount;
    if (busy > 0) console.log('开着 ' + db.totalCount + ' 条线，在忙 ' + busy + '，排队 ' + db.waitingCount);
  }, 1000);
  ```

- 量的时候看这个终端，多半是“在忙 10，排队几百”。请他说，换了谁都会先改什么。
- 改：`new pg.Pool({ max: 50, options: … })`，重开，量同一档，再量翻一倍的那档。
- 他的电脑核多，刚好卡在边上那一档，池子变大可能真的好一点。那就看翻倍的那一档，一样会倒。别说成“一点用也没有”，照他的数讲。
- 必讲：线多了，是把更多的活同时压给数据库，活一点没少。看完改回来，不然后面分不清是谁的功劳。
- 过关前问：什么时候，池子变大是对的？
- 参考答案：每句都在等别的东西，数据库自己不忙的时候。锅炉还有富余，才轮得到加龙头。

**第 3 步**
- 新建 `look.sql`，走 Docker 的用 `<`，`psql -d desk_ten -f look.sql`：

  ```sql
  EXPLAIN ANALYZE
  SELECT c.id, c.name, c.time, c.seats - count(s.id)::int AS left
  FROM lesson_desk.desk_courses AS c
  LEFT JOIN lesson_desk.desk_signups AS s ON s.course_id = c.id
  GROUP BY c.id
  ORDER BY c.id;
  ```

- 提示：① 从最里面读起，哪一步的 `rows` 有二十多万？ ② 这二十多万行，先去和课程一一对上，再分堆数。能不能先分堆数好，只剩四十行，再去对？ ③ 括号里先写一个 `SELECT course_id, count(*) … GROUP BY course_id`，再拿它来 `JOIN`。
- 只改拿课程的那个接口，报名用的那句不动。对照“做完的样子”。
- 改完先对一对：两种数法，四十门课的数要一样。一门还没有人报的课，新写法要写 `coalesce`，不然是空的。
- 必讲：这一改没有放弃什么，所以先做它。可它还是每来一个人就数二十多万行，只是数得省力些。撑不住的那一档，可能好了，也可能只是倒得慢一点，两样都照实记。
- 现在拿出他一开始猜的那一处，和看到的比一比。猜错了很正常，把猜的和真的都留在表上。
- 过关前问：给 `course_id` 加个索引，会不会就好了？
- 参考答案：帮不了多少。索引是帮你少看几行的，这里每一行都要数。何况“同一门课不许重名”那条规矩，已经带着一个 `course_id` 开头的索引了。不信就加上，量一次，再删掉。

**第 4 步**
- 先请他自己写：记着上次的结果和时间，不到两秒，就直接给。写好了，在真的去数的那一行，打印“数了一次”。
- 多半会写成“数完了才记”。请他重开，跑撑不住的那一档，看“数了一次”是一个一个来，还是一来一串。一串，就是桶空了，大家一起去灌。
- 提示：① 记的不是答案，是“正在数”这件事，也就是那个 Promise。 ② 第一个人开始数的时候就记上，后面的人等同一个。 ③ 没数成的不能记着，不然这两秒里人人都看到出错。
- 报名的那句，一个字都不改。然后把下面的 `last.ts` 直接给他，先让第 1 门只剩一个位子，写进 `one-left.sql` 里跑：

  ```sql
  UPDATE lesson_desk.desk_courses
  SET seats = 1 + (SELECT count(*) FROM lesson_desk.desk_signups WHERE course_id = 1)
  WHERE id = 1;
  ```

  ```ts
  // 只剩一个位子时：看一眼，报两个人，再看一眼。两秒以后，再看一眼
  const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;

  async function look() {
    const courses: { left: number }[] = await (await fetch(api + '/courses')).json();
    console.log('页面说，第 1 门还剩 ' + courses[0].left);
  }

  async function sign(name: string) {
    const response = await fetch(api + '/signups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: 1, name }),
    });
    console.log(name + '：' + response.status + ' ' + (await response.text()));
  }

  await look();
  await sign('小林');
  await look();
  await sign('小北');
  await new Promise((ok) => setTimeout(ok, 2100));
  await look();
  ```

- 看到的是：还剩 1；小林 201，回话里写着还剩 0；页面还说 1；小北 409；两秒后是 0。要再跑一次，先重跑 `one-left.sql`，名字也换两个。
- 再给他一个选择：小林报完，页面自己会重新拿一次，看到的还是 1，会纳闷“我不是报上了吗”。可以在报上以后加一句 `board = undefined`，报一个，忘一次。付出的是数得更勤，有几个人报上，就多数几次。请他量一次再定，两种都对，要说得出为什么。
- 过关前问：以后开了两台服务器，“报上了就忘”还管用吗？
- 参考答案：只管自己那一台，另一台不知道，还会旧到两秒满。要两台一起忘，就得有个两边都看得到的地方，例如 Redis。

**第 5 步**
- 往上翻两次倍。参考的那台 Mac 上，每秒 3200 个也没倒。他的要是先倒了，打开电脑的活动监视器，看谁占得最多：数据库、开服务器的那个 `node`，还是放人的 `crowd.ts` 自己。
- 请他自己写 `choice.md`，一页以内：平时和十倍各是多少人；最早猜的是哪里，真的是哪里；改了哪两样，每样前后的数；放弃了什么，谁会发现；哪些事发生了，就要重新选。
- 必讲：不写“能撑每秒几百人”。写“在我的电脑上，同一档，从多少到多少”。换一台机器，要重新量。
- 过关前问：老板说，那就别记两秒了，直接租大一倍的机器，行不行？
- 参考答案：行，也是一种选法。活还是那么多，每个月多付钱；人再多一倍，又回到原地。换来的是页面永远是新的，代码也不用动。

### 跳过小题的答案（只给 AI 看）

1. 真的人不等。等前一个走了再放，服务器越慢，来的人就越少，数会好看得不像话。
2. 不能。只说明队在那儿。数据库自己忙不过来，每条线都占得久，也是这个样子。
3. 不会因为这两秒报超，报名的时候是当场数的。只是有人会看到 1，按下去才知道满了。两个人同一瞬间抢最后一个，是另一件事，第 4 版的“最后一个位子”管它。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`desk.ts` 里，原来的 `app.get('/api/courses', …)` 换成这些，别的不动，`coursesWithLeft` 留给报名用：

```ts
const allCourses = `
  SELECT c.id, c.name, c.time, c.seats - coalesce(s.taken, 0)::int AS left
  FROM desk_courses AS c
  LEFT JOIN (
    SELECT course_id, count(*) AS taken FROM desk_signups GROUP BY course_id
  ) AS s ON s.course_id = c.id
  ORDER BY c.id`;

const FRESH_MS = 2000;
let board: { at: number; rows: Promise<unknown[]> } | undefined;

function readBoard() {
  if (board && performance.now() - board.at < FRESH_MS) return board.rows;
  console.log('数了一次');
  const rows = db.query(allCourses).then((result) => result.rows);
  const mine = { at: performance.now(), rows };
  board = mine;
  rows.catch(() => {
    if (board === mine) board = undefined; // 没数成的不记，下一个人再试
  });
  return rows;
}

app.get('/api/courses', async (req, res) => {
  res.json(await readBoard());
});
```

第 3 步做完、还没记两秒的时候，接口里只有 `const { rows } = await db.query(allCourses); res.json(rows);`。

“报上了就忘”，第 2 版的代码，加在回 201 的那一句前面：`board = undefined;`。第 4 版的，加在 `COMMIT` 后面：`if (status === 201) board = undefined;`。要在真的记进名单以后才忘，忘早了，旧的又会被记上。

参考的数，2026 年 12 月 30 日，同一台 Mac，第 2 版的代码，名单二十万人，每次来五秒。中间那列把数据库限成两个 CPU，像一台小机器。右边两列是十二核全给它，格子里是“看的人里，一半等多久／最慢的二十分之一等多久”，单位毫秒：

| 改了什么 | 两个 CPU，每秒 400：2000 人里有回话的 | 十二核，每秒 400 | 十二核，每秒 800 |
|---|---|---|---|
| 什么都没改 | 691 | 41／487 | 3427／6769 |
| 只把池子开到 50 | 604 | 203／333 | 2637／5306 |
| 只换数法 | 930 | 11／17 | 1285／2428 |
| 换数法，再记两秒 | 2000 | 0／1 | 0／1 |
| 上一行，报上了就忘 | 2000 | 1／11 | 6／11 |

每跑一次都会差一些，尤其是刚好卡在边上的那一档。倒数第二行的每秒 800，跑过四次，有一次六个人没有回话，另外三次都有。同一台机器上，只给 `course_id` 加索引，每秒 800 照样倒。

### 常见错误（只给 AI 看）

- 两次之间没有重开服务器。人走了，他要的那些活还在排队，下一回的数就不准。
- 一次改了两样，快了，不知道谢谁。
- 报名也用了记着的数。两秒里来的人都看到还剩 1，全放进来了。
- 记在每个人自己的变量里，或者写进了路由里面，等于没记。
- 把记着的时间写成一分钟。数是好看了，页面上的位子也没人信了。
- 开着 `node --watch`，存一次文件就重开一次，正在量的那回就作废。量的时候用 `node desk.ts`。

### 讲清楚

1. 同事说：“日志里全是在等连接，把池子开大十倍就好了。”你请他先看哪两样？
2. 英文试一句：The page was slow under load. What did you change, and what did you give up?

答案要点（只给 AI 看）：

1. 先看数据库自己忙不忙，再看每一句要多久、看了多少行。数据库闲着，加线才有用；它已经满了，加线只会更挤。
2. Every page view counted the whole list, so I count it once and reuse the answer for two seconds. The page can be two seconds old, but signing up still checks the real number.

### 下一个主题

数有了，选也选了。最后一件，是把这些讲给拍板的人听。
