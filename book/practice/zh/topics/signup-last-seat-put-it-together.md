---
name: 合起来做：最后一个位子
line: 二十个人一起点了报名，两个位子，二十个都报上了。
need: 用事务锁过一行，会从连接池里借一条线，有第 2 版做完的报名接口和报名页
time: 约 90 分钟
out: 多少人一起抢都不会多收的报名，回话丢了再点一次，也还是一次
where: signup-api
checked: 2026-12-30
---
## 讲解

海边有家小旅馆，六间房。每间房一张卡片，放在柜台上的饼干盒里，谁来住，就写在那张卡片上。

周五晚上，看海的只剩一间。老板娘夹着电话，往盒子里瞄了一眼，空的，说有。她儿子对着柜台前的客人，也瞄了一眼，空的，说有。

两个人一起转过身，去找笔。

### 看一眼，再写上去

下面这段存成 `inn.mjs`，用 `node inn.mjs` 跑一下。`checkIn` 做三件事：看卡片，找笔，写名字。

```js
import { setTimeout as sleep } from 'node:timers/promises';

async function checkIn(card, guest) {
  const left = card.rooms - card.guests.length;
  await sleep(10); // 转身找笔
  if (left > 0) card.guests.push(guest);
}

const seaview = { rooms: 1, guests: [] };
await Promise.all([checkIn(seaview, '电话里那位'), checkIn(seaview, '柜台前那位')]);
console.log('各看各的：' + seaview.guests.join('、'));
```

打印出来：

```text
各看各的：电话里那位、柜台前那位
```

一间房，住进去两位。谁也没有看错，看的时候确实是空的。

有人出主意，用绳子把笔拴在盒子上，省得找。快是快了，两个人照样会同时看见一张空卡片，只是没那么容易撞上。平时试十遍都好好的，到了长假第一天，又撞上了。

老板娘本来还有一条规矩：同一张卡片上，同一个名字不写两遍。这条管用，管的是手抖写重了。来的是两位不同的客人，它一声不响。

### 把卡片拿在手里

后来改了规矩。要写哪间房，先把那张卡片从盒子里抽出来，看和写都拿在手里，写完再放回去。另一个人来找，盒子里没有，就站在旁边等。

等到了，要重新看。刚才瞄的那一眼不算数了。

接着写在 `inn.mjs` 后面，再跑一次：

```js continues
let free = Promise.resolve();
function holdCard(work) {
  const mine = free.then(work);
  free = mine;
  return mine;
}

const garden = { rooms: 1, guests: [] };
await Promise.all([
  holdCard(() => checkIn(garden, '电话里那位')),
  holdCard(() => checkIn(garden, '柜台前那位')),
]);
console.log('拿着卡片：' + garden.guests.join('、'));
```

多出来一行：

```text
拿着卡片：电话里那位
```

`checkIn` 一个字没有改，还是要转身找笔。变的是，他找笔的时候，卡片在他手里。

在 Postgres 里，抽出卡片是 `SELECT … FOR UPDATE`，锁的是课程表里那一行。放回去，是 `COMMIT`，或者 `ROLLBACK`。儿子要写的是朝花园那间，抽的是另一张，两个人谁也不用等谁。

这段代码里的 `free` 记在一个程序的脑子里，楼上要是再开一个柜台，两边就各有各的 `free` 了。锁在数据库那一行上，开几个柜台都是同一张。

不过它靠的是大家都守规矩。谁嫌麻烦，瞄一眼就写，名单照样会多一位。

### 他拿着卡片，去吃饭了

儿子抽了卡片，听见厨房喊开饭，顺手揣进兜里就走了。

老板娘翻遍盒子，找不到，电话那头的客人还在等。能等多久？总要有个数。等过了这个数，就老实说一句，这会儿看不了，请您再打一次。这比让人听十分钟的电流声强。

兜里那张也一样，手里拿着卡片，就别去做别的事。寄信、打电话、问别人家的电脑，都放到卡片放回去以后。

### 电话断在“好”字上

客人打来订房。老板娘写好了，说：“好。”就在这时候，电话断了。

客人只听见一阵嘟嘟声。他不知道订上没有，只好再打。

“您已经订过了。”老板娘说。

他愣了一下。是刚才那通订上的，还是有个同名的人先订走了？

所以这家旅馆现在请客人自己编一个号，开口先报号。电话断了，再打来，还报那个号。老板娘翻到这个号，知道是刚才那位，就把刚才那句话再说一遍：“好，看海的那间。”

号跟着“这一次订房”走，不跟着“拨号的那一下”走。他要是每拨一次就编一个新的，等于没编。

有了号，还能请人替他重拨。隔一会儿拨一次，越隔越久，拨三次不通就算了，回来告诉他。没有号的时候，这种忙谁也不敢帮。

## 主题 · 合起来做：最后一个位子

### 开始前问

1. 第 2 版的接口和页面还在吗？开起来，两边都看得到三门课吗？
2. 做过“事务：要么都成，要么都不成”和“连接池”吗？说说一条线借出来，什么时候还。
3. 猜一下：数学还剩 2 个位子，20 个人同一刻点报名，会报上几个？先记下来。

### 起始代码

接着用第 2 版的两个文件夹：`signup-api` 里有做完的 `desk.ts` 和 `desk.sql`，`react-signup` 里有做完的报名页。没有的，先去做“合起来做：报名接口”和“合起来做：换个浏览器，名单还在”。第 3 版做没做都行，做过的，那些文件照旧放着，今天不碰。

**先看它还开不开得起来。** 开一个终端，进到 `signup-api`，照那时候写的 `README.md` 把数据库接进来：运行 `source ../signup-db/pg.sh`，走 Docker 那条路的，再把那几个 `PG` 开头的变量设一遍。跑一次 `psql -f desk.sql`（Docker 是 `psql < desk.sql`），名单回到开头。再运行 `node --watch desk.ts`，用 `curl http://127.0.0.1:3000/api/courses` 看得到英语 10、数学 2、编程 0，再往下做。

另开一个终端，进到同一个文件夹，也这样接一次。以后每次说“名单回到开头”，就是在这里跑 `desk.sql`。里面的名字都是编的，真有人用的名单不能这么扔。

**再加两个文件。** 都在 `signup-api` 里新建。已经有同名的，先看是不是要留的，要留就换个名字。

`rush.ts`，装成很多人一起点报名：

```ts
// 用法：node rush.ts 2 20      20 个人同时报 2 号课
const [course = '2', people = '20'] = process.argv.slice(2);
const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;

async function left(): Promise<string> {
  const courses: { id: number; name: string; left: number }[] = await (await fetch(api + '/courses')).json();
  return courses.map((c) => c.name + ' ' + c.left).join('，');
}

console.log('报之前还剩：' + (await left()));
const count: Record<number, number> = {};
await Promise.all(
  Array.from({ length: Number(people) }, async (_, i) => {
    const response = await fetch(api + '/signups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: Number(course), name: '同学' + (i + 1) }),
    });
    count[response.status] = (count[response.status] ?? 0) + 1;
  }),
);
console.log(people + ' 个人一起报，状态码：', count);
console.log('报之后还剩：' + (await left()));
```

`flaky.ts`，装成一条不好的网，第 4 步才用：

```ts
// 装成一条不好的网：3001 收下，转给接口，再把前几句报名的回话弄丢。
// 用法：node flaky.ts 1      弄丢 1 句，后面的照常送到
import { createServer } from 'node:http';

const api = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
let toLose = Number(process.argv[2] ?? 1);

createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = req.method === 'POST' ? Buffer.concat(chunks) : undefined;
  const answer = await fetch(api + req.url, { method: req.method, headers: { 'Content-Type': 'application/json' }, body });
  const text = await answer.text();

  if (req.method === 'POST' && toLose > 0) {
    toLose -= 1;
    console.log('弄丢了：' + answer.status + ' ' + text);
    res.destroy();
    return;
  }
  if (req.method === 'POST') console.log('送到了：' + answer.status + ' ' + text);
  res.writeHead(answer.status, { 'Content-Type': 'application/json' }).end(text);
}).listen(3001, '127.0.0.1', () => console.log('不好的网开了：http://127.0.0.1:3001'));
```

接口换过端口的，两个文件都这样跑：`PORT=3005 node rush.ts 2 20`。只对着自己电脑上的接口跑，别对着别人的网站。

`tsconfig.json` 的 `include` 里，加上 `"rush.ts", "flaky.ts"`。

### 跳过小题

1. （第 1 步）表上有 `UNIQUE (course_id, name)`，为什么挡不住人多了？
2. （第 2 步）先查还剩几个，再写进去，外面包上 `BEGIN` 和 `COMMIT`，够不够？
3. （第 4 步）没收到回话，页面自己再试一次，要先有什么才放心？

### 学完能做到

- 自己抢出一次超收，再改到怎么抢都不超。
- 说得出锁的是哪一行，谁要等，最多等多久，等不到听见什么。
- 回话丢了再点一次，得到的是第一次那句话，名单上只有一行。

### 不讲

别的隔离级别、死锁怎么查、候补名单、登录、抢票网站那种几万人的排队。

### 依据

[PostgreSQL：行锁](https://www.postgresql.org/docs/current/explicit-locking.html)、[PostgreSQL：隔离级别](https://www.postgresql.org/docs/current/transaction-iso.html)、[PostgreSQL：lock_timeout](https://www.postgresql.org/docs/current/runtime-config-client.html)、[node-postgres：事务](https://node-postgres.com/features/transactions)、[node-postgres：连接池](https://node-postgres.com/apis/pool)、[MDN：randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 数学还剩 2 个，跑 `node rush.ts 2 20`，数一数名单 | 报上的不止 2 个，剩下的位子是负数；说得出表上那条规矩管了什么，没管什么 |
| 2 | 把“数”和“记”放进一个事务，再锁住那门课的一行；名单回到开头，再抢 | 只包事务的那次还是超；锁上以后，20 个人和 200 个人，都正好两个 201，剩下 0 |
| 3 | 用 `psql` 拿着数学那一行不放，另外报英语、报数学；再给等待加一个上限 | 英语马上 201；数学等约两秒，回 503 和一句人话；放手以后，数学又报得上 |
| 4 | 每次报名带一个号，同一个号再来，回第一次那句话；用 `flaky.ts` 把回话弄丢，试一次 | 第一次什么都没收到，第二次 201，名单上只有一行；换个号、同一个名字，还是 409 |
| 5 | 报名页自己编号，没有回话就自己再试，最多三次 | 弄丢两句，页面自己报上；弄丢三句，再点一次才报上；两回名单上都只有一行；两边 `npx tsc` 都什么也不说 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先猜，再跑。请他把开始前记的数拿出来。
- 必讲：表上那条 `UNIQUE` 比的是名字。20 个名字都不一样，它一个都不拦。人数那条规矩，现在只写在代码里，先数，再记，中间有空。
- 提示：① 名单有几行，用 `psql -Atc 'SELECT count(*) FROM lesson_desk.desk_signups WHERE course_id = 2'` 数。 ② 再跑一次 `rush.ts`，会看到一堆 409，那是同一批名字又来了，先让名单回到开头。
- 我们试的时候，20 个人全报上了，剩下 -18。他那边少几个也正常，超了就算看到。没有超，就再来几次，或者把 20 换成 50。
- 过关前问：平时自己点来点去，为什么从来没见过它超？
- 参考答案：一个人点，上一次早就记完了，后一次才数。要两次挤在数和记的中间，才看得见。

**第 2 步**
- 先讲：先只包事务，不加锁，跑一次给他看。然后问，没提交的东西，别人看得见吗？
- 必讲：只包 `BEGIN` 和 `COMMIT` 不够。每个人数的时候，别人记的那行还没提交，他看不见。要在数之前先锁住课程表里的那一行，后来的停在这里等，等到了再数，数到的才是新的。锁和数要分成两句。
- 提示：① 借一条线：`const client = await db.connect();`，`BEGIN`、锁、数、记、`COMMIT` 全用 `client`，一句都不用 `db`。 ② 锁：`SELECT name FROM desk_courses WHERE id = $1 FOR UPDATE`，一行都没有，就是没有这门课。 ③ `try` 里提交，`catch` 里 `ROLLBACK`，`finally` 里 `client.release()`。把数和记搬进一个函数 `signUp(client, …)`，交出状态码和要说的话，外面那层就好读了。
- 还要讲一句：`db.on('error', …)` 只管闲着的线。借出去的线断了，没人接那一声，整个服务器会停。在它下面加一行：`db.on('connect', (client) => client.on('error', () => {}));`。正在问的那一句会自己报错，走进 `catch`。
- 那一组里学过，能一句说完就先用一句，把“够不够”和“减一”写在一起。这里没有存“还剩几个”，是从名单里数的，写不成那一句，所以锁一行。
- 过关前问：把 `client.release()` 忘了，头几个人会发现吗？
- 参考答案：不会。池子里有 10 条线，前十次都好好的，第十一次开始，连看课程都一直转圈。

**第 3 步**
- 先讲：请他扮演拿着卡片去吃饭的人。
- 在第三个终端接好数据库，敲 `psql` 进去，一句句敲：`BEGIN;`，再 `SELECT id FROM lesson_desk.desk_courses WHERE id = 2 FOR UPDATE;`，然后放着不动。另一个终端里，把 `desk.json` 改成报英语，再改成报数学，名字用没报过的。还没加上限的时候，数学那次会一直等，等够了就在 `psql` 里敲 `ROLLBACK;`。
- 必讲：在 `BEGIN` 后面加一句 `SET LOCAL lock_timeout = '2s'`，只管这一个事务。到时间，Postgres 报错，编号 `55P03`，接住它，回 503。这一次肯定没有记上，可以放心说“没有记上，再点一次”。别的错照样往外抛。
- 提示：① `error instanceof pg.DatabaseError && error.code === '55P03'`。 ② 报错以后这个事务已经坏了，先 `ROLLBACK`，再回话。
- 说清楚边界：锁的是一门课，可是等的人手里都借着一条线。池子一共 10 条，十个人都在等数学，报英语的也得等有人还线。我们试过，多等了一秒多。所以上限要短。
- 看课程的页面不用等，普通的 `SELECT` 不碰这把锁，它看到的是上次提交的样子。
- 过关前问：报上以后要寄一封信。寄信那一句，能放在 `COMMIT` 前面吗？
- 参考答案：不能。寄信要等别人家的电脑，这段时间这门课谁也报不了。信怎么办，下一个合起来做的主题就讲它。

**第 4 步**
- 先讲：先不改接口。开一个终端跑 `node flaky.ts 1`，把报名的 `curl` 改成 3001 端口，报一次，再报一次，念一念第二次听到的话。
- 第一次 `curl` 说 `Empty reply from server`，第二次说“已经报过了”。请他站在小林那边想：这句话听着是好事，还是坏事？
- 必讲：没有收到回话，不等于没做。所以每次报名带一个号，和名单写在同一行，第一次的回话也存在那一行。同一个号、同一个人、同一门课再来，不再记，把存着的那句原样给他。
- 只说要求：`desk.sql` 的名单表多两列，`request_key uuid UNIQUE` 和 `reply json`；`Signup` 里多一个 `key`，可以不填，填了就得是 UUID。先锁课，再找号，然后才查报没报过、满没满。
- 提示：① 顺序要紧：最后一个位子是他报走的，再来的时候已经满了，先查满没满，就会对他说满了。 ② Zod：`z.uuid('报名的号不对').optional()`。 ③ 编一个号：`node -p 'crypto.randomUUID()'`，写进 `desk.json`，多一个 `"key"`。 ④ 同一个号，换了人或者换了课，是用错了，回 409，说这个号用过了。
- 改完 `desk.sql` 跑一次，再把 `flaky.ts` 停掉重开，它又会弄丢一句。
- 存下来的那句话里有“还剩几个”，是当时的数。页面本来就会再去拿一次课程，所以不要紧。
- 过关前问：两个小林，两个号，都报英语，第二个听到什么？
- 参考答案：还是“已经报过了”。号认得出是不是同一次，认不出是不是同一个人。那要靠登录。

**第 5 步**
- 先讲：换到 `react-signup`。先问他，哪几种回答可以再试一次，哪几种试一百次也一样。
- 必讲：没有回话和五百多的，才自己再试。400、404、409 是有准话了，再试没有意思。号在点报名的时候编，再试的时候带同一个；名字或者课换了，或者已经有了准话，才换新的。
- 提示：① 号不用显示，放在 `useRef` 里，和名字、课一起记着，看是不是同一次。 ② 再试写在 `desk-api.ts` 里：头一次不成，等大约半秒，再不成，等大约一秒半，还不成，就抛错。 ③ 等的时间乘上 `0.5 + Math.random()`，免得服务器刚醒过来，所有人又在同一刻一起来敲门。 ④ 一次最多等 6 秒：`AbortSignal.timeout(6000)`，比接口等锁的两秒长。
- 把 `vite.config.js` 里的 3000 先改成 3001，让页面走那条不好的网。跑 `node flaky.ts 2`，报一次；停掉，跑 `node flaky.ts 3`，换个名字再报一次。试完改回 3000。
- 点到第二次还没有回话的时候，页面上那句话也改一改：不知道记上没有，再点一次，还算这一次。
- 过关前问：接口要是没有那个号，页面自己再试，会出什么事？
- 参考答案：第一次其实记上了，再试听到“已经报过了”，明明报上了，页面却说没报上。换成付钱，就是付两次。

### 跳过小题的答案（只给 AI 看）

1. 它比的是名字，名字都不一样，就都让过去。人数要另外守。
2. 不够。各数各的，别人没提交的看不见。要先锁住那门课的一行，再数。
3. 每次报名有一个号，再试带的还是同一个，接口认得出来，不会记两回。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`desk.sql` 里名单那张表：

```sql
CREATE TABLE desk_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES desk_courses (id),
  name text NOT NULL,
  request_key uuid UNIQUE,
  reply json,
  UNIQUE (course_id, name)
);
```

`desk.ts`，`db.on('error', …)` 下面多两行：

```ts
// 上面那句只管闲着的线。借出去的线断了，没有人接这一声，整个服务器都会停。
db.on('connect', (client) => client.on('error', () => {}));
```

`Signup` 里，`name` 下面多一行：

```ts
  key: z.uuid('报名的号不对').optional(),
```

`app.post('/api/signups', …)` 整段换成：

```ts
// 数和记都在这里，前后用的是同一条线。交出去的是状态码和要说的话。
async function signUp(client: pg.PoolClient, { courseId, name, key }: z.infer<typeof Signup>) {
  const locked = await client.query('SELECT name FROM desk_courses WHERE id = $1 FOR UPDATE', [courseId]);
  if (locked.rows.length === 0) return { status: 404, body: { error: '没有这门课' } };

  if (key) {
    const before = await client.query('SELECT course_id, name, reply FROM desk_signups WHERE request_key = $1', [key]);
    const row = before.rows[0];
    if (row?.course_id === courseId && row.name === name) return { status: 201, body: row.reply };
    if (row) return { status: 409, body: { error: '这个号已经用在别的报名上了' } };
  }

  const { rows } = await client.query(coursesWithLeft + ' HAVING c.id = $1', [courseId]);
  const course = rows[0];
  const same = await client.query('SELECT id FROM desk_signups WHERE course_id = $1 AND name = $2', [courseId, name]);
  if (same.rows.length > 0) return { status: 409, body: { error: name + '已经报过' + course.name + '了' } };
  if (course.left <= 0) return { status: 409, body: { error: course.name + '满了，看看别的课' } };

  const body = { course: course.name, left: course.left - 1 };
  const added = await client.query(
    `INSERT INTO desk_signups (course_id, name, request_key, reply) VALUES ($1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING id`,
    [courseId, name, key, body],
  );
  if (added.rows.length === 0) return { status: 409, body: { error: '这个名字，或者这个号，刚刚被用掉了' } };
  return { status: 201, body };
}

app.post('/api/signups', async (req, res) => {
  const checked = Signup.safeParse(req.body);
  if (!checked.success) {
    res.status(400).json({ error: checked.error.issues[0].message });
    return;
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '2s'");
    const { status, body } = await signUp(client, checked.data);
    await client.query('COMMIT');
    res.status(status).json(body);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {}); // 线断了也撤不成，数据库那头会自己撤
    if (!(error instanceof pg.DatabaseError && error.code === '55P03')) throw error;
    res.status(503).json({ error: '这门课正有人在报，等了两秒还没轮到。没有记上，再点一次' });
  } finally {
    client.release();
  }
});
```

`react-signup` 里，`src/desk-api.ts` 的 `signUp` 换成：

```ts
// 报上了，还空的文字；没报上，还接口说的原因；没有回话，就抛错。
async function signUpOnce(courseId: number, name: string, key: string): Promise<string> {
  const response = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, name, key }),
    signal: AbortSignal.timeout(6000),
  });
  if (response.ok) return '';
  if (response.status >= 500) throw new Error('没有回话，状态码 ' + response.status);
  const answer: { error: string } = await response.json();
  return answer.error;
}

const waits = [500, 1500]; // 没有回话，大约等这么久再试，单位是毫秒

// 每一回带的都是同一个号，所以可以放心再试。
export async function signUp(courseId: number, name: string, key: string): Promise<string> {
  for (let turn = 0; ; turn += 1) {
    try {
      return await signUpOnce(courseId, name, key);
    } catch (error) {
      if (turn === waits.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, waits[turn] * (0.5 + Math.random())));
    }
  }
}
```

`src/SignupPage.tsx`，最上面从 `react` 里多拿一个 `useRef`，`message` 那行下面多一行：

```tsx
  const attempt = useRef({ what: '', key: '' }); // 这一次报名，和它的号
```

`handleSubmit` 里，`const problem = …` 那一行换成：

```tsx
      const what = courseId + ' ' + name.trim();
      if (attempt.current.what !== what) attempt.current = { what, key: crypto.randomUUID() };
      const problem = await signUp(courseId, name, attempt.current.key);
      attempt.current = { what: '', key: '' }; // 有了准话，这一次就办完了
```

没有回话的那一句换成：`没有收到回话，不知道记上没有。再点一次，还算这一次，不会记两回。`

### 常见错误（只给 AI 看）

- 锁上了还是超：先数了再锁，或者把锁和数写进了一句。锁要在前，另起一句。
- 一跑 `rush.ts` 就卡住不动，加了上限以后又是一堆 503：事务里混进了一句 `db.query`。十条线都借出去了，那一句借不到线，拿着锁的人自己也走不下去。全换成 `client`。
- 报过十来次以后，什么都转圈，重启又好了：有一条路没有 `release`。放进 `finally`。
- 说 `column "request_key" does not exist`：`desk.sql` 改了，没有再跑一次。
- 每次都说“已经报过了”，号没起作用：号是在再试的里面编的，每回都是新的。
- 放到网上以后，页面说 `crypto.randomUUID is not a function`：浏览器只在 `https` 的地址，和自己电脑上的 `localhost`、`127.0.0.1` 给这个函数。第 3 版那台机器用的是 `http`，要先有证书。
- 试完忘了把 `vite.config.js` 改回 3000，关掉 `flaky.ts` 以后，页面说没拿到课程。

### 讲清楚

1. 用一分钟说：两个人抢最后一个位子，从两个人同时点下去，到一个报上、一个听见“满了”，中间发生了什么？
2. 英文试一句：How do you stop two people from taking the last place, and what if the reply gets lost?

答案要点（只给 AI 看）：

1. 两个请求各借一条线，都去锁那门课的一行。先到的锁住，数到还剩 1，记上，提交。后到的一直等在锁那里，等到了才数，数到 0，回“满了”。说得出为什么要先锁再数。
2. I lock the course row, then count, then insert, all in one transaction, so the second person counts after the first has finished. Each attempt has its own key. If the reply gets lost, the page sends the same key again and gets the first answer back.

### 下一个主题

位子守住了。接下来，让报上的人收到一封信。信寄慢了，寄丢了，名单都不跟着乱。
