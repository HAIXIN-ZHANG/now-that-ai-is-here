---
name: 数据多抄几份，和读到旧的那一份
line: 指挥说，三十二小节改成很轻。定音鼓没有听见。
need: 会用 Node.js 查 Postgres，电脑上有 Docker
time: 约 65 分钟
out: 一主一副两个真的 Postgres，量过它晚多久、主库没了会丢几条，也写好了谁去哪一份读
where: design-lab
checked: 2026-12-31
---
## 讲解

乐团排练，指挥停下来，说，三十二小节，改成很轻。

谱务陶姐坐在旁边，在总谱上改了。然后她站起来，一个谱架一个谱架走过去，把每一份也改掉。

她走到大提琴，指挥已经抬手了，从二十八小节再来。

三十二小节，小提琴轻得像一口气。后面，定音鼓咚的一声。

### 为什么要抄这么多份

总谱只有一份，七十个人不能都围着看。抄出来，每个谱架一份，谁都不用等谁。

还有一回，咖啡洒在总谱上，第四乐章糊成一片。陶姐从各个谱架把分谱收回来，拼了一个晚上，拼好了。

数据库也这样抄。改动只在一份上做，叫主库；别的几份跟着它，它改什么，它们照着改一遍，叫副本，英文是 replica 或者 standby。图的也是这两样：看的人可以分开站，一份坏了，还有别的。

### 晚的那一小会儿

跟着改，就总是晚一点。平常只有几毫秒，陶姐走得很快。忙起来，或者中间的路堵了，就是几秒、几分钟。

三个谱架，各在第几分钟改好。第五分钟的时候，指挥抬手：

```js
const copied = { 小提琴: 2, 大提琴: 4, 定音鼓: 9 };
const minute = 5;

for (const [stand, at] of Object.entries(copied)) {
  console.log(stand + '：' + (at <= minute ? '很轻' : '还是很响'));
}
```

打印出来：

```text
小提琴：很轻
大提琴：很轻
定音鼓：还是很响
```

没有哪一份是坏的，纸是好的，字也清楚。只是问同一句话，答案跟着你问的是谁走。

### 时间往回走

更怪的一种，是同一个人问两次。

你打开网页，看见球赛三比二。刷新一下，二比二。再刷新，又是三比二。

进球没有取消。有两份副本，一份跟得快，一份跟得慢，你第一次碰上快的，第二次碰上慢的。对他来说，时间倒回去了一下。

所以“数据会晚一点”这句话，要接着往下问：晚了，**是谁看见，他会做什么？** 路过的人看见二比二，过几秒自己就好。正在按表付奖金的人看见二比二，就不好了。

常见的办法是，让同一个人固定去问同一份。它可能也晚，可是不会倒着走。

### 抄了，不等于存了

抄得勤，有一样坏处：错的也抄得勤。

有一次指挥说错了，说的是三十二，想的是五十二。等大家发现，七十个谱架上，三十二小节都已经改成很轻，擦都擦不出原来写的是什么。

有人在主库上敲错一句，删掉了一张表，几毫秒以后，所有副本上也都没有了。副本防的是机器坏，防不了人手快。人手快要靠备份，那是上个礼拜五复印好、锁在柜子里的那一本，谁改谱子都不会碰到它。

两样都要有，它们不能互相顶替。

### 谁来当总谱

要是总谱真的没了，得从谱架里挑一份出来，从今往后，照它的算。

挑的时候最怕两件事。一件是挑中的那份还没有抄完，指挥最后改的那两处，它上面没有，也没有人知道它没有。另一件是，有人从沙发底下找到了原来那本总谱，擦擦干净，又摆回台上，也开始改。台上有两本总谱，各改各的，到晚上演出，就没有人说得清哪个对了。

那天排练完，陶姐去问定音鼓，刚才怎么没跟上。

他说，跟上了呀，我看你走过来，以为你是来叫我轻一点的，我就想，趁还没说，先响最后一下。

## 主题 · 数据多抄几份，和读到旧的那一份

### 开始前问

1. 你有没有刚存好一样东西，一刷新，又变回原来的样子，过一会儿自己好了？
2. 你的数据库有备份吗？有没有另一台跟着它跑的？这两样，你说得出差别吗？

### 今天的票

先原样给对方看：

```text
PAWS-23  加了一份副本，志愿者说网站“反悔”

我们是流浪动物收容所。上个月数据库的机器坏了，修了三个钟头，领养日，院子里站满了人。
所以小铎加了第二个数据库，跟着第一个跑。他把所有读的都接到第二个上，说第一个就轻松了。
现在志愿者说：点了“有家了”，一刷新，又变回“等人领”，她们就再点一次。夜里算报表的时候最厉害。
- 志愿者自己刚改的，一定要马上看得到
- 外面的人看，晚几秒没关系
- 领养合同是在网站上签的，说了“存好了”，就不能没有
- 第一个再坏，十分钟里要能接上
—— 阿沅
```

收容所、人和数都是编的。

### 起始代码

先敲 `node -v`，要 22 以上；再敲 `docker version`，要看得到 Server 那一段。电脑上空出 3 GB。Windows 用 Git Bash。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `copies`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/copies
```

```bash
cd design-lab/copies
```

装连 Postgres 的包，它要从网上下载，请 AI 先问你一句：

```bash
npm init -y && npm install pg
```

今天要开两个 Postgres，`design-one` 是主库，`design-two` 是副本。先看名字有没有人用，两句都应该只有表头。已经有的，不开它，也不删它，换个名字，后面的都跟着换：

```bash
docker ps -a --filter name=design-one --filter name=design-two
```

```bash
docker network ls --filter name=design-copies
```

开主库。镜像头一次要下载，几百 MB，也先问一句。密码现打，端口只对这台电脑开，5551 和 5552 要是被占了，换两个，后面的代码也跟着换：

```bash
printf '定一个新密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD PGHOST=127.0.0.1 PGUSER=postgres PGDATABASE=postgres
docker network create design-copies
POSTGRES_PASSWORD=$PGPASSWORD docker run --name design-one --network design-copies -e POSTGRES_PASSWORD -p 127.0.0.1:5551:5432 -d postgres:18-alpine
```

过几秒，让它准许别人来抄：

```bash
docker exec design-one sh -c 'echo "host replication all all scram-sha-256" >> "$PGDATA/pg_hba.conf"'
docker exec design-one psql -U postgres -c 'SELECT pg_reload_conf()'
```

开副本。它先把主库整个抄一遍，再一直跟着：

```bash
docker run --name design-two --network design-copies --user postgres -e PGPASSWORD -p 127.0.0.1:5552:5432 -d postgres:18-alpine sh -c 'pg_basebackup -h design-one -U postgres -D "$PGDATA" -R -X stream && exec postgres'
```

再过几秒，问主库有谁跟着，看到一行 `streaming` 就好了：

```bash
docker exec design-one psql -U postgres -c 'SELECT state, sync_state FROM pg_stat_replication'
```

密码留在这个终端里，`node` 开头的都在这里跑。副本为了连主库，也会记一份在容器里，收尾的时候一起删掉。

新建 `pets.sql`：

```sql
DROP TABLE IF EXISTS pets, visits, notes;

CREATE TABLE pets (id integer PRIMARY KEY, name text NOT NULL, status text NOT NULL, changed integer NOT NULL DEFAULT 0);
INSERT INTO pets SELECT n, '第' || n || '号', '等人领' FROM generate_series(1, 200) AS n;

-- 每天夜里要重算一遍的大表，用来让两边都忙起来
CREATE TABLE visits (id integer PRIMARY KEY, pet integer NOT NULL, minutes integer NOT NULL);
INSERT INTO visits SELECT n, 1 + n % 200, n % 60 FROM generate_series(1, 400000) AS n;

-- 志愿者写的字条，第 4 步用
CREATE TABLE notes (n integer PRIMARY KEY);
```

只在主库上运行：

```bash
docker exec -i design-one psql -U postgres < pets.sql
```

新建 `read.mjs`，今天要改的只有它：

```js not-run
// 读一只的状态。one 是主库，two 是副本。现在一律去副本读
export async function read(one, two, who, id) {
  return two.query('SELECT status, changed FROM pets WHERE id = $1', [id]);
}

// 有人刚存过。现在什么也不记
export async function saved(one, who) {}
```

新建 `refresh.mjs`，它装成三百位志愿者，改完马上刷新：

```js not-run
import pg from 'pg';
import { read, saved } from './read.mjs';

const busy = process.argv[2] === 'busy';
const one = new pg.Pool({ port: 5551, max: 5 });
const two = new pg.Pool({ port: 5552, max: 5 });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
await Promise.all([one.query('SELECT 1'), two.query('SELECT 1')]);

let stop = false;
const night = (async () => {
  while (busy && !stop) await one.query('UPDATE visits SET minutes = (minutes + 1) % 60');
})();
if (busy) await wait(1000);

// 三百位志愿者，每位改一只，马上刷新；要是旧的，就一直刷新到看见为止
let old = 0;
let longest = 0;
for (let i = 1; i <= 300; i += 1) {
  const who = '志愿者' + i;
  const id = 1 + i % 200;
  const change = await one.query("UPDATE pets SET status = '有家了', changed = changed + 1 WHERE id = $1 RETURNING changed", [id]);
  await saved(one, who);
  const from = performance.now();
  let first = true;
  while ((await read(one, two, who, id)).rows[0].changed < change.rows[0].changed) {
    if (first) old += 1;
    first = false;
    await wait(1);
  }
  if (!first) longest = Math.max(longest, performance.now() - from);
  await wait(10);
}
stop = true;
await night;
console.log({ 改了: 300, 一刷新还是旧的: old, 最久几毫秒才看见: Math.round(longest) });
await Promise.all([one.end(), two.end()]);
```

新建 `write.mjs`，第 4 步用，它一直写字条，写到主库没了为止：

```js not-run
import pg from 'pg';

const one = new pg.Pool({ port: 5551, max: 10 });
one.on('error', () => {});
let n = 0;
let promised = 0; // 说过“存好了”的有几张
let slowest = 0;
const start = performance.now();

// 十个人一起写字条，一直写到主库没了，或者写满五秒
async function hand() {
  while (performance.now() - start < 5000) {
    n += 1;
    const from = performance.now();
    try {
      await one.query('INSERT INTO notes VALUES ($1)', [n]);
    } catch {
      return;
    }
    promised += 1;
    slowest = Math.max(slowest, performance.now() - from);
  }
}
await one.query('TRUNCATE notes');
await Promise.all(Array.from({ length: 10 }, hand));
console.log({ 说过存好了: promised, 平均一张几毫秒: Number((((performance.now() - start) * 10) / promised).toFixed(1)), 最慢: Math.round(slowest) });
process.exit();
```

### 跳过小题

都换成一家网上书店，也是一主一副：

1. （第 1 步）有人想直接在副本上改一本书的价钱。会怎样？
2. （第 2 步）副本平时只晚两三毫秒。能不能说“顾客看不出来”？
3. （第 3 步）顾客改了收货地址，下一页要显示地址。这一页去哪一份读？首页的畅销榜呢？
4. （第 4 步）主库坏了，把副本扶正。第二天主库修好了，直接开机接着用，行不行？

### 学完能做到

- 开一主一副，量出副本平时晚多久，忙的时候晚多久。
- 一页一页定：去主库读，还是去副本读，凭什么。
- 说得出主库没了会丢多少，要一条不丢，得拿什么去换。

### 不讲

自动切换怎么搭、把数据拆到几个主库上、云上怎么点出一个副本、备份怎么做。

### 依据

[Postgres：跟着跑的副本](https://www.postgresql.org/docs/current/warm-standby.html)、[Postgres：在副本上读](https://www.postgresql.org/docs/current/hot-standby.html)、[Postgres：等哪几份点头](https://www.postgresql.org/docs/current/runtime-config-replication.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在主库改一只，去副本看；再试着在副本上改 | 副本上看得到改过的；在副本上改，它不肯，说得出它回了哪句话 |
| 2 | `refresh.mjs` 平时跑一次，忙的时候跑一次 | 两个数写下来：三百次里旧了几次，最久多久才看见 |
| 3 | 改 `read.mjs`，志愿者刚改的马上看得到 | 忙的时候也是 0 次；说得出外面的人去哪一份读 |
| 4 | 一边写字条，一边让主库没了，数副本上少几张；再写给阿沅，回小铎的评论，收尾 | 说得出这一次丢了几张、为什么；合同那一条选了哪种办法，拿什么换的 |

### 每步怎么带（只给 AI 看）

几个文件不要重打一遍，请对方从贴给你的这段话里直接复制。每次动 `docker kill`、`docker rm` 之前，先请他念一遍后面那个名字，是不是今天自己建的。

**第 1 步**

```bash
docker exec design-one psql -U postgres -c "UPDATE pets SET status = '有家了' WHERE id = 7"
```

```bash
docker exec design-two psql -U postgres -c 'SELECT * FROM pets WHERE id = 7'
```

```bash
docker exec design-two psql -U postgres -c "UPDATE pets SET status = '等人领' WHERE id = 7"
```

- 第二句要是还写着“等人领”，不是坏了，是刚好晚了一点，隔一秒再问一次。记下来，今天讲的就是它。
- 第三句会回 `cannot execute UPDATE in a read-only transaction`，这是对的。
- 副本说没有 `pets` 这张表，多半是 `pets.sql` 跑得太早，或者副本没有接上，回去看 `streaming` 那一句。
- 过关前问：两份都让写，不是更方便？
- 参考答案：两边同时改同一只，就要有人决定听谁的。只让一份写，就没有这个问题。

**第 2 步**

```bash
node refresh.mjs
```

```bash
node refresh.mjs busy
```

- `busy` 会让主库不停地重算一张四十万行的表，装成夜里算报表，要跑二十秒左右。
- 写这个主题的时候，在一台 Mac 上，两个 Postgres 就在同一台电脑里：

| 什么时候 | 三百次里，一刷新还是旧的 | 最久多久才看见 |
|---|---|---|
| 平时，跑了四遍 | 2、44、46、61 次 | 2 到 4 毫秒 |
| 忙，跑了三遍 | 285、287、296 次 | 155、194、1019 毫秒 |

- 必讲：几毫秒，人的手来不及，可是程序来得及，存完马上就去读。真的两台机器隔着网，会更久。
- 他量到平时是 0 次，也有可能，多跑两遍；忙的那次应该看得到。
- 提示：① 三毫秒那么短，怎么还会碰上？ ② 忙的时候，副本在忙什么？ ③ 志愿者看见旧的，会再点一次。点第二次有没有害处？
- 过关前问：换一台快十倍的副本，能不能变成 0？
- 参考答案：会少，不会是 0。只要是先答应、再抄过去，中间就总有一小会儿。

**第 3 步**
- 先请他说办法，不要先给。常见的三种：她刚存过，十秒里都去主库读；记住存的时候写到了哪里，副本追上了才去副本；这一页干脆一直读主库。
- 今天做第一种。`saved` 里记下是谁、到几点；`read` 里看一眼，没到点就用 `one`，到了用 `two`。
- 改完，平时和忙的时候，那台 Mac 上都是 0 次。
- 必讲：十秒是照着量出来的一秒多，留了余地。哪天副本晚了一分钟，十秒就不够了，所以要盯着它晚多久，超过五秒就响。
- 必讲：这张小名单只在一份程序的脑子里。程序开了四份，她下一次碰到另一份，又不记得了。放进她的 cookie 里，或者放进大家都看得到的地方。
- 提示：① 是谁刚存过，两个函数都要认得他。 ② 过了点的，怎么扔掉？ ③ 外面的人没有存过，走哪一边？
- 过关前问：小王看见小李刚改的那只还是旧的，要不要紧？
- 参考答案：几秒钟，多半不要紧。可是小王要是正要给同一只签合同，签的那一下要回主库再看一次。凡是看了就要写的，看主库。

**第 4 步**
- 先平平常常地试一次。这边跑 `node write.mjs`，过两秒，到另一个终端：

```bash
docker kill design-one
```

- 数副本上有几张，跟“说过存好了”比：

```bash
docker exec design-two psql -U postgres -Atc 'SELECT count(*) FROM notes'
```

- 那台 Mac 上试了三回，两回一张没丢，第三回说过 17941 张，副本上是 17939 张。他要是一张没丢，问他：能不能说“不会丢”？
- 再试一次，这回副本晚了一点。先把主库开回来：

```bash
docker start design-one
```

- 等几秒，再跑 `node write.mjs`，过两秒，在另一个终端让副本停一停，再让主库没了：

```bash
docker pause design-two && sleep 1 && docker kill design-one && docker unpause design-two
```

- 再数。那台 Mac 上，说过存好了的有 35608 张，副本上只有 27064 张，八千多张没有了。没有报错，也没有谁知道。
- 把副本扶正，它从此可以写：

```bash
docker exec design-two psql -U postgres -c 'SELECT pg_promote()'
```

- 必讲：扶正以后，`design-one` 不要再开起来给人写，不然就有两个主库。真的要用它，把它清空，重新跟着新的主库抄。
- 合同那一条，要一条不丢，就得等副本也写下了，才说“存好了”。这叫同步复制，用 `synchronous_standby_names` 设。换来的坏处，写这个主题的时候也试过：只有一个副本，副本一停，主库这边也写不进去，一直等着，一张都没有写成。
- 所以真要这样，副本要有两个，哪一个先写下都算。也试过：停掉其中一个，写还在走；这时候让主库没了，另一个副本上一张不少。扶正的时候，要挑全的那一个。
- 要的是三台机器。阿沅觉得贵，另一条路是照现在这样，合同同时寄一份到签的人邮箱里，丢了几张，照着邮件补。两种都对，看她哪一样更怕。
- 他要是想自己试同步，等今天的做完，另外开一次，不要在这里接着改。
- 你扮小铎，留一条：“读都放副本，主库才轻松，这是大家的做法。现在改回去，不是白加了？”
- 提示：① 小铎说的读，有哪几种？哪几种占得最多？ ② 改完以后，去主库读的是几个人、几秒钟？ ③ 就算一次也不去副本读，加它图的是票里哪一条？
- 过关前问：有了副本，备份能不能停？
- 参考答案：不能。有人手快删了一张表，副本几毫秒以后也没有了。
- 收尾：只删今天自己建的，连数据一起，没有后悔药。换过名字的，写自己的：

```bash
docker rm -f -v design-one design-two
```

```bash
docker network rm design-copies
```

```bash
unset PGPASSWORD
```

### 跳过小题的答案（只给 AI 看）

1. 它不肯，说是只读的。要改，去主库。
2. 不能。改完马上跳到下一页的，是程序在读，两三毫秒来得及碰上。忙起来也不止两三毫秒。
3. 地址那一页，他刚改过，去主库。畅销榜晚几秒没有人知道，去副本。
4. 不行。它不知道自己已经不是主库，又开始收单子，就有两本账了。清空，跟着新的主库重新抄。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`read.mjs`：

```js not-run
const justSaved = new Map(); // 谁，到几点为止读主库
const seconds = 10;

export async function read(one, two, who, id) {
  const db = justSaved.get(who) > Date.now() ? one : two;
  return db.query('SELECT status, changed FROM pets WHERE id = $1', [id]);
}

export async function saved(one, who) {
  justSaved.set(who, Date.now() + seconds * 1000);
  setTimeout(() => justSaved.delete(who), seconds * 1000).unref();
}
```

给阿沅：

```text
志愿者看见的“反悔”是真的：她改在第一个上，刷新看的是第二个，第二个晚了一点。平时几毫秒，夜里算报表的时候到过一秒。
改好了：谁刚改过，十秒里都看第一个。外面的人还是看第二个，晚几秒。
第二个晚过五秒，会有人被叫醒。夜里的报表，另外挪个时候。
第一个要是坏了，第二个扶正，照纸上的步骤做，十分钟以内。我们下个礼拜二上午练一次。
合同：现在这样，坏的那一刻正好在签的，可能会没有。要一条不丢，得再加一个，一共三台。
先加不加，请你定。定之前，合同签好马上寄一份给对方，丢了照邮件补。
```

回小铎：“没有白加。外面来看的人最多，他们还是走副本。去主库的只有刚改过的人，就那十秒。它最要紧的用处，是上个月那三个钟头，下次变成十分钟。”

### 常见错误（只给 AI 看）

- 存完以后等一秒再刷新，当作修好了。忙的时候一秒不够，平时又白等。
- 试了一两次没有丢，就跟人说不会丢。
- 只有一个副本就打开同步，副本重启一下，全站都存不进去。
- 扶正以后，顺手把旧的主库也开了起来。
- 有了副本，把备份停了。

### 讲清楚

1. 用一分钟讲给志愿者听：为什么点了“有家了”，刷新又变回去？
2. 英文试一句：What are the trade-offs of read replicas?

答案要点（只给 AI 看）：

1. 网站有两本一样的册子，你写在第一本上，刷新的时候翻的是第二本。第二本有人跟着抄，抄得很快，可是你翻得更快。现在改成，你刚写过，就给你翻第一本。
2. Replicas take read traffic off the primary and give us something to fail over to. The cost is lag: a copy can be a few milliseconds or, under load, seconds behind. So users who just wrote something should read from the primary for a short while. With asynchronous replication we can also lose the last commits if the primary dies. Synchronous replication avoids that, but every write waits for a replica, so I'd want at least two. And a replica isn't a backup.

### 下一个主题

数据有两份了。那程序呢，是不是也该拆成几个，各管各的？
