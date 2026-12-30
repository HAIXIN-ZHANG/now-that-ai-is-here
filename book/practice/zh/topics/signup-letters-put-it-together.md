---
name: 合起来做：报上了，信也寄得到
line: 名字写进名单的那一笔，也写好了一封信。
need: 会用事务，会做一个能领取和重来的队列，有第 4 版那个不会超收的报名接口
time: 约 80 分钟
out: 一个寄信的小程序：邮局关门会等，寄不出会留给人，寄到一半停了会有人接着寄
where: signup-api
checked: 2026-12-30
---
## 讲解

送水站的老板写单子，特别用力。

圆珠笔压下去，桌子都跟着响。有人问他，跟谁生气呢。他把本子掀开一页，底下垫着一张蓝纸。

### 一笔写两张

早几年没有那张蓝纸。电话来了，他先在账本上记一笔，再另写一张条子，给送水的人。中间要是又来一个电话，条子就忘了。账本上清清楚楚，三楼要一桶水。三楼的人在家里等到晚上。

现在上面那张留在账本里，底下那张撕下来，夹在门口的板上。没有哪一刻，是写了这张、没写那张。

报名也有两件事：名字进名单，再寄一封信，说报上了。先记名字再去寄，信可能寄不出去。先寄信再记名字，信到了，名字却可能没记上。

信是寄到外面去的，跟名单捆不到一起。能捆在一起的，是名单上的一行，和“要寄这封信”的一行。两行都在自己的数据库里，放进同一个事务，一笔写成。

### 他不骑车

老板不送水。他要是每接一个电话就骑车出去一趟，后面打来的，都得听着铃声等。

板上的单子，另外有人来取。取走一张，写上名字，别人就不拿同一张了。报名的人这时候早就挂了电话。

所以寄信的是另一个程序，自己开，自己停。它停了，照样报得上名，单子在板上越夹越厚。这也有一个坏处：没人看那块板，就没人知道送水的今天没来。

### 敲不开门

三楼没人。隔两分钟再敲，还是没人。晚一点再来，后来干脆吃过晚饭再来，这样比站在门口一直敲好。

也有的单子，写的是六楼，那栋楼只有五层。去几趟都一样。去过几趟还不行，就拿回来放在柜台上，让老板打个电话问问。

### 送到了，没人知道

水放下了，收了空桶，回来的路上车胎瘪了。店里的板上，那张单子还夹着，像是没人送过。

等到了点还不见人，另一个人就取下单子，又送一桶。

```js
const board = []; // 夹在板上的单子，等人来取
const taken = new Set(); // 这家收过的单号

function order(no, what) {
  board.push({ no, what });
  console.log(no + ' 号，' + what + '：记下了');
}

function knock({ no, what }) {
  if (taken.has(no)) return no + ' 号收过了，这桶带回去';
  taken.add(no);
  return no + ' 号，' + what + '，收下了';
}

function ride(tireFlat) {
  const slip = board[0];
  console.log(knock(slip));
  if (tireFlat) {
    console.log('车胎瘪了，没回店里，单子还夹着');
    return;
  }
  board.shift();
}

order(31, '一桶水');
ride(true);
ride(false);
console.log('还夹着 ' + board.length + ' 张');
```

存成 `water.mjs`，用 `node water.mjs` 跑一下：

```text
31 号，一桶水：记下了
31 号，一桶水，收下了
车胎瘪了，没回店里，单子还夹着
31 号收过了，这桶带回去
还夹着 0 张
```

送了两趟，水只多了一桶，因为单子上有号，那家人记得 31 号收过了。

程序也一样。寄信的那头和你的名单，不能同时写下“好了”，中间总有一小段路。所以只能答应：每封至少寄一次。能不能只收到一次，要看两趟带的是不是同一个号，也要看收的那边认不认号。

那天店里没人，三楼的水是老板自己送的。他伸手接空桶，手指上一块蓝的。

## 主题 · 合起来做：报上了，信也寄得到

### 开始前问

1. 做过“合起来做：最后一个位子”吗？报名那一段，是不是在 `BEGIN` 和 `COMMIT` 中间？
2. 做过“慢的事放后台”吗？说说领活的时候，为什么要写上“到几点为止归我”。
3. 报名成功以后，信没寄出去。这个名，算不算报上了？

### 起始代码

接着用 `signup-api`，里面要有做完“合起来做：最后一个位子”的 `desk.ts` 和 `desk.sql`。没有的，先去做那个主题。第 3 版的助手做没做过都行。

**这次不寄真的信。** 有个小文件扮演外面的邮局，信都落在 `signup-api/mailbox` 这个文件夹里。名字照旧用编的。

要开两个终端，都进到 `signup-api`，都照 `README.md` 把数据库接进来：运行 `source ../signup-db/pg.sh`，走 Docker 那条路的，再把那几个 `PG` 开头的变量设一遍。第一个开接口，第二个敲命令，后来也用它开寄信的程序。

先看有没有撞名的：`ls -d post.ts mailman.ts letters.sql mailbox`，四样都说 `No such file` 才好。已经有的，先看是不是要留的，要留就把新的换个名字。

**`post.ts`，扮演邮局。** 寄一封要 2 秒。`mailbox` 里有个叫 `closed` 的文件，就是关着门；信里有“查无此人”，就永远寄不到：

```ts
import { existsSync } from 'node:fs';
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const box = new URL('./mailbox/', import.meta.url);

// 扮演外面的邮局，不寄真的信。寄一封要 2 秒；同一个编号，只收第一封。
export async function send(id: string, text: string, signal?: AbortSignal) {
  await mkdir(box, { recursive: true });
  await sleep(2000, undefined, { signal });
  if (existsSync(new URL('closed', box))) throw new Error('邮局关着门');
  if (text.includes('查无此人')) throw new Error('查无此人');

  let note = '收下：' + text;
  try {
    // wx：已经有这个编号的文件，就写不进去
    await writeFile(new URL(id + '.txt', box), text + '\n', { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    note = '又来了，收过，不要';
  }
  await appendFile(new URL('log.txt', box), id.slice(0, 4) + ' ' + note + '\n');
}
```

**`mailman.ts`，寄信的人。** 现在它只会一封一封拿来寄，寄完就走：

```ts
import pg from 'pg';
import { send } from './post.ts';

const db = new pg.Pool({ options: '-c search_path=lesson_desk' });

while (true) {
  const { rows } = await db.query("SELECT id, text FROM desk_letters WHERE status = 'waiting' LIMIT 1");
  const letter = rows[0];
  if (!letter) break;
  await send(letter.id, letter.text);
  await db.query("UPDATE desk_letters SET status = 'sent' WHERE id = $1", [letter.id]);
  console.log(letter.id.slice(0, 4) + ' 寄到了');
}
await db.end();
```

**`desk.sql` 改两处。** `DROP TABLE IF EXISTS` 后面，最前头加上 `desk_letters,`。再把这张表放在 `INSERT INTO desk_courses` 前面：

```sql
CREATE TABLE desk_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signup_id integer NOT NULL UNIQUE REFERENCES desk_signups (id) ON DELETE CASCADE,
  text text NOT NULL,
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'sending', 'sent', 'stuck')),
  tries integer NOT NULL DEFAULT 0,
  free_at timestamptz NOT NULL DEFAULT now(),
  written_at timestamptz NOT NULL DEFAULT now(),
  problem text
);
```

`status` 有四种：等着、正在寄、寄到了、留给人看。`free_at` 是“到了这个点，才可以来领”。

**`letters.sql`，看一眼板上还有什么：**

```sql
SET search_path TO lesson_desk;

SELECT left(id::text, 4) AS "编号", status, tries, problem, text
FROM desk_letters ORDER BY written_at;

SELECT count(*) AS "没寄到的", date_trunc('second', now() - min(written_at)) AS "最老的等了"
FROM desk_letters WHERE status <> 'sent';
```

`tsconfig.json` 的 `include` 里加上 `"mailman.ts"`；`compilerOptions` 里没有 `"allowImportingTsExtensions": true` 的，也加上。

第二个终端里跑一次 `psql -f desk.sql`（Docker 是 `psql < desk.sql`，后面都一样），名单回到开头，信也清空。再贴这一小段，后面报名就敲 `sign 1 阿青`，1 是英语：

```bash
sign() {
  curl -s -w ' %{http_code} %{time_total} 秒\n' -H 'Content-Type: application/json' \
    -d "{\"courseId\":$1,\"name\":\"$2\"}" http://127.0.0.1:3000/api/signups
}
```

上个主题里那个报名的号，这里没有带，不带也报得上。

### 跳过小题

1. （第 2 步）名单上的那一行，和信的那一行，为什么要在同一个事务里？
2. （第 3 步）两个寄信的程序一起开，怎样不拿到同一封？
3. （第 5 步）信寄出去了，程序在写“寄到了”之前停了。接下来会怎样？

### 学完能做到

- 让“报上名”和“要寄信”一起成，或者一起不成，报名的人不用等信寄完。
- 写一个自己会等、会再试、会停手的寄信程序。
- 说得清楚为什么答应不了“正好寄一次”，以及怎样让多寄的那次没有坏处。

### 不讲

真的发邮件（账户、域名、退信、退订）、云上的队列、取消报名、登录。

### 依据

[Postgres：FOR UPDATE 和 SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)、[Postgres：生成 UUID](https://www.postgresql.org/docs/current/functions-uuid.html)、[AWS：和业务写在同一个事务里的待寄表](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)、[Node.js 24：信号](https://nodejs.org/docs/latest-v24.x/api/process.html#signal-events)、[一家寄信服务怎么认编号](https://resend.com/docs/dashboard/emails/idempotency-keys)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先照最容易想到的写：在报名的请求里直接寄。寄在提交后面，再寄在提交前面，各弄坏一次 | 三样都亲眼看到：名单上有他，他看到的却是 500；五个人同时报，位子还有，却有人被 503 挡回来；信到了，名单上没有他 |
| 2 | 不在请求里寄了，在同一个事务里写一行信；邮局关着门报名 | 报名是 201，很快就回；故意在提交前抛错，名单和信都没有多；同一个人再报一次，信还是一封 |
| 3 | `mailman.ts` 一次领一封，领和写名字是同一句；没信就歇一秒再看；按 Ctrl + C，手里的办完再走 | 开两个一起寄五封，`log.txt` 里五行“收下”，没有“又来了”；正寄着的时候按停，那封是 `sent`，不是 `sending` |
| 4 | 寄不成就隔一会儿再试，越隔越久，四次还不行就放下，留给人看 | 邮局开门以后，自己寄到了；“查无此人”停在 `stuck`，写着原因，没有耽误别人；改好以后，由人放回去，寄到了 |
| 5 | 寄出去了，还没写“寄到了”就停掉；让别人过了点能接手 | `log.txt` 里同一个编号，一行“收下”，一行“又来了”，`mailbox` 里只有一封；`README.md` 写好要开哪两个程序、怎么看板；`npx tsc` 什么也不说 |

### 清理

收尾的第一件事就是这个，先做完再关对话。

- 第 1、2、5 步临时加的抛错和 `CRASH` 那一行，都拿掉了。在 `signup-api` 里敲 `grep -nE "throw new Error|CRASH" desk.ts mailman.ts`，剩下的每一行都说得出为什么留着。
- 两个程序都按 Ctrl + C 停掉。寄信的那个，等它说完再关终端。
- `mailbox` 里有名字。用 Git 的，把 `mailbox/` 写进 `.gitignore`。里面都是这次编的，不想留，先 `ls mailbox` 看清楚，再把这个文件夹删掉。
- 走 Docker 那条路的，敲 `unset PGPASSWORD`，或者把终端关掉。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写最容易想到的那种，看它坏在哪里。
- 必讲：寄信是跟外面打交道，事务管不到外面。`ROLLBACK` 撤得回名单上的一行，撤不回已经寄出去的信。
- 提示：① `desk.ts` 最上面 `import { send } from './post.ts';`，寄的时候编号先用 `crypto.randomUUID()`。 ② 先放在 `COMMIT` 后面，回话前面；是 201 才寄。`mkdir -p mailbox && touch mailbox/closed` 是关门，`rm mailbox/closed` 是开门。关着门报一次，再用同一个名字报一次。500 那一页很长，只看最后一行。 ③ 挪到事务里面，写完名单就寄，开着门，五个人一起报：`for n in 甲 乙 丙 丁 戊; do sign 1 $n & done; wait`。 ④ 寄完信，马上加一句 `throw new Error('试一下')`，报一个新名字，看 `mailbox/log.txt`，再数名单。
- 数名单：`echo "SELECT name FROM lesson_desk.desk_signups WHERE course_id = 1" | psql`。
- 上个主题锁住了那一门课，等锁最多两秒。寄一封也要两秒，锁就一直在他手里，后面的人等不到，被挡回来。没有设过上限的，不会被挡，五个人排着队等，最慢的十来秒。锁着的时候，只做数据库里的事。
- 过关前问：信寄失败了，要不要把他的名字也划掉？
- 参考答案：不要。位子是他的，信只是告诉他一声。信可以晚一点到，所以两件事要分开。

**第 2 步**
- 先讲：把“寄信”换成“写一行：要寄这封信”。写这一行，和写名单一样快，也一样可以撤回。
- 必讲：要用正在做事务的那个 `client`，不能用 `db`。用了 `db`，就是另一个连接，不在这一捆里。
- 提示：① 去掉 `send` 和它的 `import`。 ② 报名那句 `INSERT` 要有 `RETURNING id`，信那一行要它。 ③ 在两句 `INSERT` 后面抛一次错，再数两张表：`echo "SELECT (SELECT count(*) FROM lesson_desk.desk_signups), (SELECT count(*) FROM lesson_desk.desk_letters)" | psql`，看完就拿掉。
- `signup_id` 上有 `UNIQUE`，一次报名最多一封信。上个主题里，带着同一个号再来的，接口把上次的回答还给他，没有新写名单，也就没有新的信。
- 编号用 `gen_random_uuid()`，不用 1、2、3。`desk.sql` 重跑一遍，或者从旧备份里找回来，1、2、3 会从头再发，收信的那边以为早就收过了。
- 过关前问：回给他的 201，能不能写“信已寄出”？
- 参考答案：不能，这时候还没寄。可以写“报上了”，最多加一句“稍后会有一封信”。

**第 3 步**
- 先讲：现在板上有单子了，还没有人来取。先开两个现成的 `mailman.ts` 试试：`node mailman.ts & node mailman.ts & wait`，看 `log.txt`。
- 必讲：先 `SELECT` 再 `UPDATE`，中间有一条缝，两个人拿到同一封。换成一句 `UPDATE`，里面用 `FOR UPDATE SKIP LOCKED` 挑一封，外面马上改成 `sending`。别人手里的跳过去，不站着等。
- 提示：① 写一个 `take()`，`RETURNING id, text, tries`，领的时候 `tries` 加 1。 ② 没领到，就 `await sleep(1000)` 再看，`sleep` 来自 `node:timers/promises`。 ③ `process.on('SIGINT', …)` 里只把 `stopping` 改成 `true`，循环每转一圈看一眼；出了循环再 `await db.end()`。 ④ 两个一起开，按一次 Ctrl + C 可能只停得了一个。各开一个终端最清楚，第三个终端也要先把数据库接进来。
- 领走以后马上就提交，不要抱着锁去寄。寄一封要 2 秒，那是外面的事，和第 1 步是同一个道理。
- `take()` 连不上数据库会抛错，整个程序就倒了。循环里包一层 `try`，歇 3 秒再来。
- 过关前问：寄信的程序一整天没开，报名的人会看到什么？你怎么知道？
- 参考答案：报名照样 201，他只是一直没收到信。要去看板：`letters.sql` 最后一行，“最老的等了”越来越长，就是没人在寄。

**第 4 步**
- 先讲：寄不成有两种。邮局关门，等一等就好；查无此人，等多久都一样。
- 必讲：失败了，改回 `waiting`，`free_at` 往后推，这里推 2、4、8 秒，`2 ** tries` 就是。领的时候只挑 `free_at <= now()` 的。时间都问数据库，不问自己的电脑，两台电脑的钟可能不一样。
- 提示：① `send` 的第三个参数传 `AbortSignal.timeout(5000)`，不等太久。 ② `catch` 里看 `tries` 到没到 4，到了就写 `stuck`，把原因存进 `problem`。 ③ 关上门，先报“查无此人”，再报“阿青”，开着 `mailman.ts`，过八九秒开门。
- 练习里推几秒，是为了看得见。真的寄信，常常是几分钟、几小时地推。对方明白说了地址不存在的，可以一次就停，不用试满。
- 由人放回去：先改信里的字，再写 `status = 'waiting'`、`tries = 0`、`free_at = now()`，条件里写清楚是哪一封，不要把所有 `stuck` 一起放回去。
- 过关前问：一直不停手，就这么试下去，会怎样？
- 参考答案：每一轮都有它，别的信跟着慢，对方那边也一直被敲门；最要紧的是，没有人会知道这封有问题。

**第 5 步**
- 先讲：最难的一种，信到了，写“寄到了”之前停电。板上还写着 `sending`，谁也不碰它。
- 必讲：领的时候把 `free_at` 推到 10 秒以后，意思是“这 10 秒归我”，这叫租约。领信的条件加上“`sending`，可是过了点的”。
- 必讲：重寄带的是同一个编号。扮演邮局的这一个认编号，所以只收一封。真的寄信服务有的认，有的不认，认的也有期限，例如只记 24 小时；用哪家，先去查它的说明。不认的，就得接受偶尔多一封，把信写成收到两次也不会误会的样子。
- 提示：① 寄完、写“寄到了”之前，临时加一句 `if (process.env.CRASH) process.exit(1);`，再 `CRASH=1 node mailman.ts`。 ② 看一眼 `letters.sql`，是 `sending`。 ③ 平常那样再开一次，等十秒左右，看 `log.txt`。
- 每次都倒在半路的，`catch` 来不及写。所以每次领之前先收拾：`sending`、过了点、又试满 4 次的，写成 `stuck`。它可能已经寄到过，先去问，再决定放不放回去。
- 写结果的那句，条件里带上 `tries = 自己领的那一次`。做得太慢、过了点的，信已经归了别人，回来不能把别人写的盖掉。
- 过关前问：租约改成 1 秒，会怎样？
- 参考答案：寄一封要 2 秒，还没寄完就被别人领走，一封信寄了又寄，试满 4 次，写成 `stuck`，其实第一次就收到了。租约要比最慢的一次还长：这里最多等 5 秒，所以给 10 秒。

### 跳过小题的答案（只给 AI 看）

1. 分开写，中间断了，就会有名字没有信，或者有信没有名字。
2. 领和写名字用同一句 `UPDATE`，里面加 `FOR UPDATE SKIP LOCKED`，别人锁着的就跳过。
3. 过了点，别人再领，再寄一次，编号一样。收的那边认编号，就只算一封。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`desk.ts` 只多这几行，放在 `signUp` 里，确定名单写进去了以后，`return { status: 201, body };` 前面。`added` 是写名单那句的结果，对方起的名字不一样，照对方的写：

```ts
  const text = `${name}，${course.name}（${course.time}）报上了。`;
  await client.query('INSERT INTO desk_letters (signup_id, text) VALUES ($1, $2)', [added.rows[0].id, text]);
```

`mailman.ts`：

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import pg from 'pg';
import { send } from './post.ts';

const db = new pg.Pool({ options: '-c search_path=lesson_desk' });
db.on('error', (error) => console.log('数据库那头断了：' + error.message));

type Letter = { id: string; text: string; tries: number };
const maxTries = 4;

let stopping = false;
process.on('SIGINT', () => {
  stopping = true;
  console.log('手里这封办完就走');
});

// 领一封：归我 10 秒。过了点还没写结果，别人可以再领。
async function take() {
  await db.query(
    `UPDATE desk_letters SET status = 'stuck', problem = '每次都寄到一半就没声音了'
     WHERE status = 'sending' AND free_at <= now() AND tries >= $1`,
    [maxTries],
  );
  const { rows } = await db.query<Letter>(
    `UPDATE desk_letters
     SET status = 'sending', tries = tries + 1, free_at = now() + interval '10 seconds'
     WHERE id = (
       SELECT id FROM desk_letters
       WHERE status IN ('waiting', 'sending') AND free_at <= now() AND tries < $1
       ORDER BY free_at, written_at LIMIT 1 FOR UPDATE SKIP LOCKED
     )
     RETURNING id, text, tries`,
    [maxTries],
  );
  return rows[0];
}

// 只改自己领的那一次。过了点、已经归了别人的，不去动它。
async function finish(letter: Letter, status: string, problem: string | null, waitSeconds: number) {
  const { rowCount } = await db.query(
    `UPDATE desk_letters SET status = $3, problem = $4, free_at = now() + $5 * interval '1 second'
     WHERE id = $1 AND tries = $2 AND status = 'sending'`,
    [letter.id, letter.tries, status, problem, waitSeconds],
  );
  return rowCount === 1;
}

async function deliver(letter: Letter) {
  const no = letter.id.slice(0, 4);
  try {
    await send(letter.id, letter.text, AbortSignal.timeout(5000));
  } catch (error) {
    const problem = error instanceof Error ? error.message : String(error);
    const last = letter.tries >= maxTries;
    const wait = 2 ** letter.tries;
    if (!(await finish(letter, last ? 'stuck' : 'waiting', problem, wait))) return;
    console.log(`${no} 第 ${letter.tries} 次没寄成：${problem}，${last ? '留给人看' : wait + ' 秒后再试'}`);
    return;
  }
  const mine = await finish(letter, 'sent', null, 0);
  console.log(no + (mine ? ' 寄到了' : ' 寄完已经过了点，不归我了，不改它'));
}

console.log('开始送信，按 Ctrl 加 C 停');
while (!stopping) {
  try {
    const letter = await take();
    if (letter) await deliver(letter);
    else await sleep(1000);
  } catch (error) {
    console.log(`数据库没有回话，歇 3 秒：${error}`);
    await sleep(3000);
  }
}
await db.end();
```

`README.md` 里要多三句：接口和 `mailman.ts` 是两个程序，都要开；`psql -f letters.sql` 看板，`stuck` 的要有人去看；这里的邮局是假的，没有一封真的信寄出去。

### 常见错误（只给 AI 看）

- 写信那一行用了 `db.query`，不是 `client.query`。平时看不出来，提交前抛一次错，名单里没有，信却在。
- 说 `cannot drop desired object(s) because other objects depend on them`：`desk.sql` 的 `DROP` 那行，忘了加 `desk_letters`。
- 说 `ECONNREFUSED`，可是接口好好的：第二个终端没有把数据库接进来。
- `mailman.ts` 开着，信一直是 `waiting`：看 `free_at` 是不是还没到点，再看 `mailbox/closed` 还在不在。
- 按了 Ctrl + C 还不走：手里那封还没寄完，最多等 5 秒。程序后面没有 `await db.end()` 的，会多等一会儿。
- 失败的次数在 `catch` 里才加。倒在半路的那种，一次也没记上，永远在试。

### 讲清楚

1. 朋友问：“你能保证每个人正好收到一封吗？”你怎么说？
2. 英文试一句：The email service was down for an hour. Did we lose any sign-ups?

答案要点（只给 AI 看）：

1. 不能，能保证的是每封至少寄一次，寄不出的有人看得到。偶尔会寄两次，带同一个编号，收的那边认编号，就只算一封。
2. No. The sign-up and the letter are saved together, and nobody waits for the letter. When the service came back, a separate program sent the ones still waiting. Any it gave up on are marked for a person to check.

### 下一个主题

信寄得到了，名单却只有一份。哪天有人手一滑，整张表没了，怎么找回来？
