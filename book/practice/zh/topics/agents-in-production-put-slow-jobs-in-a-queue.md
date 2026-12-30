---
name: 慢的事放后台：排队、领取和重来
line: 两个人抢着做同一件，还有一件谁也没做。
need: 会一点 SQL，会写循环
time: 约 60 分钟
out: 一个不抢活、断电能接、坏了会停的小队列
checked: 2026-12-25
---
## 讲解

照相馆还印照片的时候，你把胶卷交过去，拿到一张小票，说，明天下午来取。

没有人让你站在柜台前面，看着他们印。

### 先给小票

有的事，几秒钟做不完：读一份两百页的合同，给三千人各写一封信。让网页一直等着，等两分钟，浏览器先不耐烦，断了。他再点一次，又从头来一遍。

照相馆的办法是：**收下，记在单子上，马上给你一张小票。** 后面有人照着单子慢慢做，做完了，写上“好了”。你拿着小票来问，随时看得到到哪一步。

那张单子叫队列，后面做活的叫 worker。单子可以就是数据库里的一张表，每件活一行：是什么，做到哪一步了，试过几次。

### 两个人，别印同一卷

活多了，请两位师傅。甲看了一眼单子，第 5 卷没人做，转身去拿。就在这一转身，乙也看了一眼，第 5 卷没人做。

照片多印一份，就算了。别的事，未必。

毛病在“看”和“写上我的名字”，是两个动作。要让它变成一下。Postgres 里常见的写法是这样：

```sql
UPDATE prints
SET status = 'doing', tries = tries + 1, lease_until = now() + interval '5 minutes'
WHERE id = (
  SELECT id FROM prints
  WHERE status = 'waiting' OR (status = 'doing' AND lease_until < now())
  ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED
)
RETURNING id, file, tries;
```

里面挑一件，外面马上写上“在做了”，最后把领到的交回来。`SKIP LOCKED` 是说，别人正伸手拿的那件，跳过去，拿下一件，不用站着等。

我开了十位师傅，一起抢五十件，每一件都正好被领走一次。

### 师傅中途走了

领了活的人，停电了。单子上写着“在做”，谁也不碰它。一直写着。

所以领的时候，写上一个时间：到几点为止，归我。这叫租约，lease，就是上面那个 `lease_until`。过了点还没有做完，就当他走了，别人可以再领。

五分钟合不合适？写得太长，人真的走了，要等很久才有人接手。写得太短，也有麻烦，你可以先猜一猜。最稳的是量一量，这种活平时要做多久。

### 有一卷，怎么印都坏

失败了，放回单子，再试。可是有的活，本身就是坏的，文件打不开，谁来都一样。放回去，领走，坏了，又放回去，一整夜，就在做这一件。

所以记着试了几次。试到第三次还不行，挪到旁边，写上为什么，留给人看。

停电的那种也要算一次。有的活，会把 worker 一起带倒，每次都是做到一半就没声音了，它连“失败”两个字都来不及写。所以次数要在**领的时候**加，不是坏的时候加。

旁边那一堆，要有人去看。没人看，它只是一个安静的垃圾桶。

### 做两遍，也没关系

信寄出去了，正要写“好了”，停电了。租约过了，另一位接手，不知道已经寄过，又寄一遍。

这条缝，很难完全补上。队列一般能答应你的是：每件至少做一次。正好一次，别指望。

那就让做两遍，和做一遍，结果一样。英文叫 idempotent，幂等。办法多半是一个号码：这件事叫 5 号，寄出之前先记下“5 号寄过了”，同一个号码再来，就不寄。

把数目**改成** 10，做几遍都是 10。把数目**加** 10，做两遍就是 20。写的时候选前一种，能省很多事。

### 用表，还是用云上的

人不多，数据库里一张表，就很够了，少一样要照看的东西。活和别的数据在一起，还能放进同一个事务，要么一起成，要么一起不成。

量大了，或者好几个系统都要往里放，再去用专门的，比如 AWS 的 SQS。换过去，会看到不少熟面孔，名字不一样，还是那间照相馆。

## 主题 · 慢的事放后台：排队、领取和重来

### 开始前问

1. 点了“生成报告”，网页转圈两分钟。你觉得该怎么改？
2. 会写 `UPDATE` 吗？`node -v` 是多少？（要 24 或更新）

### 起始代码

请对方新建一个文件夹 `agent-queue`，已经有同名的就换个名字，用 VS Code 打开，建好三个文件。

`queue.mjs`：

```js
import { DatabaseSync } from 'node:sqlite'; // Node 自带的小数据库

export const db = new DatabaseSync('queue.db', { timeout: 5000 });
db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'waiting',
    tries INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS sent (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL, text TEXT NOT NULL);
`);
```

`add.mjs`：

```js
import { db } from './queue.mjs';

const add = db.prepare('INSERT INTO jobs (text) VALUES (?)');
for (const text of process.argv.slice(2)) add.run(text);
console.log(db.prepare('SELECT id, text, status, tries FROM jobs').all());
```

`worker.mjs`：

```js
import { setTimeout as wait } from 'node:timers/promises';
import { db } from './queue.mjs';

const me = process.argv[2] ?? '甲';
while (true) {
  const job = db.prepare("SELECT * FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1").get();
  if (!job) break;
  console.log(me, '在做', job.id, job.text);
  await wait(500);
  db.prepare('INSERT INTO sent (job_id, text) VALUES (?, ?)').run(job.id, job.text);
  db.prepare("UPDATE jobs SET status = 'done' WHERE id = ?").run(job.id);
}
console.log(me, '没有活了，已发出：', db.prepare('SELECT COUNT(*) AS n FROM sent').get().n);
```

先放四件：`node add.mjs 小结 周报 提醒 整理`。想重来，就停掉程序，删掉这个文件夹里的 `queue.db`。

### 跳过小题

1. （第 2 步）先查再改，两个人一起来会怎样？
2. （第 3 步）领了活的人断电了，这件活怎么回到队里？
3. （第 5 步）队列能保证每件事正好只做一次吗？

### 学完能做到

- 用数据库里的一张表做队列，两个人不会抢到同一件。
- 处理断电、一直失败和做了两遍这三种情况。

### 不讲

云上的队列怎么开、定时任务、排出先后等级。

### 依据

[SQLite：RETURNING](https://sqlite.org/lang_returning.html)、[Postgres：SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html)、[AWS：SQS 的可见时限](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 放四件活，开两个终端，几乎同时跑 `node worker.mjs 甲` 和 `node worker.mjs 乙` | 看到同一件被做了两次，发出的数目比 4 多 |
| 2 | 改成一句话领取：查和改放在同一条 `UPDATE` 里 | 再来一次，四件活分着做；后结束的那个终端，显示发出正好 4 |
| 3 | 加上租约：领走 3 秒内没做完，别人可以再领 | 做到一半按 Ctrl + C，3 秒后另一个人把它做完了 |
| 4 | 失败了放回去，最多 3 次，再不行就停在 `failed` | 名叫“写坏了”的那件试了 3 次就停，别的照常做完 |
| 5 | 让同一件活做两遍也只发出一次 | 故意再领一次已经发过的，`sent` 里还是一条 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：慢的事，网页先说“收到了”，写进一张单子，由后台的人慢慢做。这个人叫 worker。
- 必讲：先查后改，中间有一条缝。两个人同时查，看到的是同一件。
- 提示：① 两条命令先在两个终端里打好，再一起按回车。也可以写成一行：`node worker.mjs 甲 & node worker.mjs 乙`。 ② 看“在做 1”出现了几次。 ③ 发出了几条？
- 过关前问：要是这四件是给学员发退款，会怎样？
- 参考答案：同一个人收到两次钱。

**第 2 步**
- 先讲：把查和改变成一个动作，数据库会让它们一个一个来。
- 必讲：先把这句给他看，讲清三段：括号里挑一件，外面改状态，`RETURNING *` 把领到的交回来。`UPDATE jobs SET status = 'running' WHERE id = (SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1) RETURNING *`
- 提示：① 用 `.get()` 拿到领到的那一件，没有就是 `undefined`。 ② 换掉原来的 `SELECT`。 ③ 删掉 `queue.db`，重放四件，再两个人一起跑。
- 过关前问：在 Postgres 里，常在里面那句加 `FOR UPDATE SKIP LOCKED`。只写 `FOR UPDATE`，少了后面那两个词，很多 worker 一起抢，会怎样？
- 参考答案：不会抢到同一件，可是要一个等一个：前面那位放手了，后面的才拿得到下一件，人再多，领活也快不起来。加上 `SKIP LOCKED`，别人锁住的就跳过，马上去拿下一件。

**第 3 步**
- 先讲：领走了的人断电，单子上还写着“正在做”，就再也没人碰它了。
- 必讲：所以领的时候写上“到几点为止归我”，这叫租约（lease）。过了点还没做完，就当他不在了。
- 提示：① 领的时候加 `lease_until = ?`，填 `Date.now() + 3000`。 ② 里面的条件变成：在等的，或者正在做、可是过了点的。 ③ 做的那段时间先调成 2 秒，好按 Ctrl + C。
- 接的人要在 3 秒以后再启动，因为没活时它就结束了。
- 过关前问：有件活本来就要做 10 秒，租约只有 3 秒，会怎样？
- 参考答案：还在做就被别人领走，做了两遍。要么租约放长，要么边做边续。

**第 4 步**
- 先讲：有的活怎么做都会坏。一直放回去，它就一直占着人。
- 必讲：领的时候 `tries` 加 1。失败了没到 3 次就放回 `waiting`，到了就停在 `failed`，留给人看。
- 提示：① 做活的那段包进 `try...catch`，文字是“写坏了”就 `throw`。 ② 看 `job.tries`。 ③ 把 `error.message` 也存下来，多加一列要重建表，练习时删掉文件就行。
- 过关前问：三次之间，要不要隔一会儿？
- 参考答案：要。那边可能正忙，马上再试多半还是失败。可以让下一次能领的时间往后推。
- 断电的那种，每次也算一次。不然一件会让程序崩掉的活，会永远被领来领去。可是断电的时候，`catch` 来不及跑，没人把它改成 `failed`。所以领活的地方要补两句。
- 第一句，每次领之前先收拾：`UPDATE jobs SET status = 'failed' WHERE status = 'running' AND lease_until < ? AND tries >= 3`，`?` 填 `Date.now()`。少了它，试满 3 次的那件会一直写着“正在做”，没人知道该去看。
- 第二句，挑活的条件加上 `tries < 3`，原来的两种情况用括号包起来：`WHERE tries < 3 AND (status = 'waiting' OR (status = 'running' AND lease_until < ?))`。少了它，刚收拾完才过点的那件，会被多领一次。
- 想亲眼看：文字是“断电”的，就 `process.exit(1)`。放“断电”和“小结”两件，每次隔 3 秒多再跑。前三次都停在“断电”，第四次它成了 `failed`，“小结”才做完。`node add.mjs` 后面不写字，就只看单子。

**第 5 步**
- 先讲：发出去了，还没来得及写“做完了”就断电。再领的人不知道已经发过。
- 必讲：所以要让做两遍和做一遍结果一样，这叫幂等（idempotent）。办法是给每件事一个号，同一个号只收一次。
- 必讲：改了表的样子，要停掉程序，删掉 `queue.db`，再重放。`CREATE TABLE IF NOT EXISTS` 看到表已经在，就不会改它。
- 提示：① 给 `sent` 的 `job_id` 加上 `UNIQUE`，删掉 `queue.db`。 ② 插入时用 `INSERT OR IGNORE`。 ③ 把一件做完的改回 `waiting`，再跑一次。可以写一个 `reset.mjs`，先 `import { db } from './queue.mjs'`，再 `db.exec("UPDATE jobs SET status = 'waiting', tries = 0 WHERE id = 1")`。
- 过关前问：发的是真的邮件，不在自己的数据库里，怎么办？
- 参考答案：看对方的接口收不收一个“这次的编号”，有就带上；没有，就先记下要发，再发，出了岔子由人来看。

### 跳过小题的答案（只给 AI 看）

1. 都看到同一件，做两遍。
2. 租约过了点，别人就能再领。
3. 不能指望。多半是“至少一次”，要让做两遍也没事。

### 常见错误（只给 AI 看）

- 把状态改成了 `running`，却忘了把过期的也算进能领的。
- `catch` 里只打印，没有改状态，那件活就卡住了。
- 给表加了 `UNIQUE`，却没删旧的 `queue.db`，同一件还是有两条。
- 用户那边没有地方看结果，不知道做完了没有。

### 讲清楚

1. 云上的 SQS，和你这张表，哪些想法是一样的？
2. 英文试一句：What happens if a worker crashes in the middle of a job?

答案要点（只给 AI 看）：

1. 领走了先藏起来一阵，过了点没说做完就再放出来；试太多次的放到一边；做两遍要没事。
2. Its lease runs out and another worker picks up the job. The job is safe to run twice, so nothing gets sent again.

### 下一个主题

记忆：记什么，什么时候拿出来。
