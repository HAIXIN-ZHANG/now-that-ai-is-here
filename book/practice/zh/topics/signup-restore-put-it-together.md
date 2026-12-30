---
name: 合起来做：名单没了，找得回来
line: 备份天天有。恢复过一次的，有几份？
need: 有第 2 版做完的报名接口，会在终端里连自己的 Postgres
time: 约 75 分钟
out: 一份真的恢复过的备份，和一条命令，以后每次备份都顺手试一遍
where: signup-api
checked: 2026-12-30
---
## 讲解

去乡下的路上，车胎扎了。

不慌，有备胎。买车那天，卖车的人特意掀开后备箱，拍了拍它：“全新的，放心。”七年过去，它确实还是全新的。

千斤顶支起来，坏的卸下，好的装上，车放下去。

全新的那只，也瘪了。

### 没装上去过，只能算猜

备份也常常这样躺在文件夹里。每天一个，名字整整齐齐，大小也像那么回事。它能不能用，光看是看不出来的。

它可能只写了一半，硬盘就满了。可能存的是另一个库。也可能从某一天起，每一份都是空的，而那一天，没有人掀开看过。

要知道它行不行，只有一个办法：找个空地方，把它装上去，数一数里面的人。

### 抄完以后来的人，不在里面

备份是抄了一份那一刻的名单。抄完再来的人，它不认识。

把下面这段存成 `gap.mjs`，用 `node gap.mjs` 跑一下。四个人先后报了名，下午四点半，名单没了：

```js
const signups = [
  ['09:10', '小林'], ['11:40', '阿雅'], ['14:05', '小周'], ['15:50', '小北'],
];
const gone = '16:30';

function whoIsLost(how, backups) {
  const last = backups.filter((time) => time < gone).at(-1);
  const lost = signups.filter(([time]) => time > last && time < gone);
  const names = lost.map(([, name]) => name).join('、') || '没有人';
  console.log(how + '：最后一份 ' + last + '，丢了 ' + names);
}

whoIsLost('半夜一次', ['00:00']);
whoIsLost('中午再加一次', ['00:00', '13:00']);
whoIsLost('每个钟头一次', ['14:00', '15:00', '16:00']);
```

打印出来：

```text
半夜一次：最后一份 00:00，丢了 小林、阿雅、小周、小北
中午再加一次：最后一份 13:00，丢了 小周、小北
每个钟头一次：最后一份 16:00，丢了 没有人
```

最后一行有点运气。四点十分要是还有人来，照样丢。所以“多久备份一次”，问的其实是：最坏的时候，你肯丢掉多久的名单，丢了的人，你打算怎么一个个问回来。

还有一个数，也要先知道：从发现出事，到重新开门，要多久。这个数猜不出来，得掐着表做一遍。

### 出事的时候，页面很平静

名单整张空了，页面不会红。它照样去数，数出来零个人，于是高高兴兴地写：英语还剩 10，数学还剩 3，编程还剩 2。每一行都是对的，每一行都在请新的人进来。

这时候最想做的，是赶快把备份倒回原来的库。先忍一忍。那份备份还没试过，万一是瘪的，一倒，原来那边剩下的一点线索也盖掉了。

先停下报名，别让人再往里写。再开一个新的空库，把备份装进去，看人在不在。人都在，才把程序指过去。原来那个，留着不动。

这样做还有个好处，走错了，退一步就行。

### 跟着车一起丢的，不算备份

Docker 的数据卷也能把名单留住，容易和备份混在一起。看出的是什么事：

| 出的事 | 数据卷 | 同一台电脑上的备份 | 另放一处的备份 |
|---|---|---|---|
| 容器删了重开 | 名单还在 | 用不上 | 用不上 |
| 手一滑，名单删了 | 跟着没了 | 找得回 | 找得回 |
| 电脑丢了，硬盘坏了 | 没了 | 没了 | 找得回 |

另放一处，就多了一处要看管。备份文件没有密码，谁拿到，谁就能打开，里面是一排名字。它不进 Git，也不随手发到群里。放哪儿，谁打得开，留多久，和它能不能用一样，要写下来。

那天是一个开拖拉机的人路过，借了我们一个打气筒。他一边看我们打气，一边问，这备胎，你们平时也不看看？

看的，我说。每次放行李都看见。

## 主题 · 合起来做：名单没了，找得回来

### 开始前问

1. 第 2 版的接口做完了吗？走的是自己装的 Postgres，还是 Docker？
2. 你手上有没有一份备份，是真的恢复过的？
3. 名单要是现在没了，你第一件事做什么？

### 起始代码

接着用 `signup-api`，要有第 2 版做完的 `desk.ts`、`desk.sql` 和 `desk.json`。没有的，先去做“合起来做：报名接口”。做过后面几版的，照样能用。

这次会真的删掉一份名单，所以**另建一个库来练，原来的 `signup` 一个字也不碰**。会用到这几个名字：

| 名字 | 是什么 |
|---|---|
| `desk_live` | 今天开着门的那份，等会儿要出事 |
| `desk_back` | 从备份里恢复出来的那份 |
| `desk_check_` 加一串数字 | 第 4 步的程序自己建、自己删的 |

在 `signup-api` 里，照旧把数据库接进来：

```bash
source ../signup-db/pg.sh
```

走 Docker 那条路的，再做两件事。`PG` 开头的几个变量照第 2 版那样设一遍，Node.js 要用。然后新建 `tools.sh`，存好以后 `source ./tools.sh`，容器改过名的，第一行跟着换：

```bash
export PG_BOX=signup-pg
pg_dump() { docker exec -i -e PGUSER=postgres "$PG_BOX" pg_dump "$@"; }
pg_restore() { docker exec -i -e PGUSER=postgres "$PG_BOX" pg_restore "$@"; }
```

这里只写 `-i`，不能写成 `-it`。多一个 `t`，备份文件里会被悄悄塞进别的字节，当时不报错，恢复的那天才知道。

先看版本，`pg_dump` 不能比数据库旧：

```bash
pg_dump --version
psql -Atc 'SHOW server_version'
```

再建今天的库。`&&` 不能少，前一句没成，后面的就不跑。走 Docker 的，最后一句写成 `psql -d desk_live < desk.sql`：

```bash
createdb desk_live &&
psql -d desk_live -c 'CREATE SCHEMA IF NOT EXISTS lesson_desk' &&
psql -d desk_live -f desk.sql
```

说 `already exists`，就是早有一个同名的，别接着往里跑，`desk.sql` 会先扔掉旧的表。换个名字，例如 `desk_live2`，下面都跟着换。当时那一格要是没叫 `lesson_desk`，这里和后面都换成自己的。

放备份的文件夹，只给自己看，也先告诉 Git 别收：

```bash
mkdir -p backups &&
chmod 700 backups &&
printf '\nbackups/\n' >> .gitignore
```

用 Windows 的，`chmod` 不管用，就确认这个文件夹在自己的用户目录里，没有共享出去。

开服务器，库名写在前面：`PGDATABASE=desk_live node desk.ts`。另开一个终端报名，也要 `source` 一次，命令还是第 2 版那句，要报谁，改 `desk.json`：

`curl -i -H 'Content-Type: application/json' -d @desk.json http://127.0.0.1:3000/api/signups`

3000 上有别的程序，就在前面再加一个 `PORT=3005`，地址跟着换。名字都用编的。

### 跳过小题

1. （第 1 步）备份的时候，要先把服务器停掉吗？
2. （第 3 步）为什么不直接恢复到原来的库里？
3. （第 4 步）备份文件每天都有，大小也正常，能说明它好用吗？

### 学完能做到

- 备份一次，出一次事，再从备份里把名单找回来，换过去接着开门。
- 说得出两个数：最多丢多久的名单，多久能重新开门。
- 用一条命令备份、恢复、核对，坏的和空的都瞒不过它。
- 说得出备份放在哪、谁打得开、留多久。

### 不讲

每天自动跑、放到云上、倒回到出事前一分钟、几台数据库互相顶替。

### 依据

[PostgreSQL：用 pg_dump 备份](https://www.postgresql.org/docs/current/backup-dump.html)、[PostgreSQL：pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)、[PostgreSQL：pg_restore](https://www.postgresql.org/docs/current/app-pgrestore.html)、[PostgreSQL：倒回到某一刻](https://www.postgresql.org/docs/current/continuous-archiving.html)、[Docker：数据卷](https://docs.docker.com/engine/storage/volumes/)、[Node.js：开一个别的程序](https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 小林报英语；备份一次；掀开备份看看里面有什么 | 名单四行；不用密码就在备份里看见了小林；说得出这个文件该归谁管 |
| 2 | 备份以后，阿雅报英语，小北报数学；然后把名单“不小心”删光，看页面怎么说 | 页面没有报错，写着英语 10、数学 3、编程 2；第一件事做对了：先停报名 |
| 3 | 恢复到新的库 `desk_back`，和自己记的对一对，再把服务器指过去 | 找回四行，说得出少了哪两位；重新开门以后还报得上名；写下从停到开用了多久 |
| 4 | 写 `drill.ts`：备份、恢复到临时的库、核对、删掉临时的库，一条命令 | 好的那份说通过；空的名单它不肯备份；切掉尾巴的备份，恢复时会报错 |
| 5 | 写一页 `rescue.md`，给半夜被叫醒的自己看 | 照着它做得完；上面有两个数、文件在哪、谁打得开、留多久、上次试是哪天 |

### 清理

- 先按 Ctrl 加 C 停掉服务器，不然库删不掉。
- 今天自己建成的两个库，不想留就删。它会先问，看清名字再敲 `y`，一次一个：

  ```bash
  dropdb -i desk_live
  ```

  ```bash
  dropdb -i desk_back
  ```

- 原来的 `signup` 不删，它没有动过。以后开服务器，前面不写 `PGDATABASE`，用的还是它。
- `psql -l` 里要是还有 `desk_check_` 开头的，是程序中途断了留下的。对上备份文件名里的那串数字，确定是今天自己跑的，再删。
- 备份里都是编的名字，留着或者删掉都行。`drill.ts` 和 `rescue.md` 留着。

### 每步怎么带（只给 AI 看）

凡是会删东西的命令，先请对方说出删的是哪个库、哪张表，再由他自己敲。`-d desk_live` 一个字也不能省，省了，就去了他原来的库。

**第 1 步**
- 先讲：备份就是把那一刻的名单抄进一个文件。请他先猜：抄的时候，要不要关门？
- 备份的一句，走哪条路都一样：`pg_dump -Fc -d desk_live > backups/first.dump`，再 `chmod 600 backups/first.dump`。`-Fc` 是 Postgres 自己的一种格式，压过，要用 `pg_restore` 打开。
- 必讲：文件是用 `>` 接住的，命令就算失败了，也会留下一个空文件。所以看见文件，不等于备份成了。
- 提示：① `ls -l backups`，大小是不是 0？ ② `pg_restore -l < backups/first.dump` 列出里面有哪些表。 ③ `pg_restore -f - < backups/first.dump`，在打出来的字里找 `COPY lesson_desk.desk_signups`，下面就是人名。
- 过关前问：文件里没问你密码，说明什么？
- 参考答案：谁拿到文件，谁就看得到名单。数据库有密码，抄出来的这份没有，要靠放的地方来守。

**第 2 步**
- 先请他把名单上的六行，谁报了什么，抄在纸上或笔记里，第 3 步要拿来对。真出事的时候，常常没有这张纸。
- 出事的这一句，是忘了写 `WHERE` 的样子。先 `psql -d desk_live -c 'SELECT current_database()'`，看到 `desk_live` 才敲：

  ```bash
  psql -d desk_live -c 'DELETE FROM lesson_desk.desk_signups'
  ```

- 看到 `DELETE 6`，再去看 `/api/courses`，服务器那个终端也看一眼。先别告诉他会看到什么。
- 必讲：没有一处报错。程序不知道名单“应该”有几个人，所以得另外有人记得，或者有东西定时去数。
- 现在请他说第一件事做什么。等他说完再讲：先停报名，按 Ctrl 加 C，记下时间，`date +%T`。不停，新的人还在往空名单里写，以后两份更难合。
- 过关前问：这时候慌忙再备份一次，会怎样？
- 参考答案：得到一份完好的空名单。要是还用同一个文件名，好的那份就被盖掉了。所以备份的名字带上时间，从来不盖旧的。

**第 3 步**
- 先讲：倒进原来的库，等于拿没试过的东西去盖唯一的现场。先进新库。
- 两句连着写，前一句没成，后一句就不会跑：

  ```bash
  createdb desk_back &&
  pg_restore -d desk_back --exit-on-error < backups/first.dump
  ```

- 必讲：`--exit-on-error` 是一出错就停。不写，它会跳过坏的接着往下，最后留下一个缺了东西的库。网上常见的 `--clean`，是先把那边已有的删掉再倒，这里用不着，也不要用。
- 提示：① 看名单，把 `-d` 后面换成两个库，各跑一次：

  ```bash
  psql -d desk_back -c 'SELECT c.name, s.name FROM lesson_desk.desk_signups s JOIN lesson_desk.desk_courses c ON c.id = s.course_id ORDER BY s.id'
  ```

  ② 和笔记对，少了谁？ ③ 换过去只改一处：`PGDATABASE=desk_back node desk.ts`。
- 换过去以后看三样：英语 9、数学 2、编程 0；小林再报英语，还是“报过了”；请阿雅再报一次，是 201。编号会接着往下走，表上的规矩也都在，备份里本来就带着。
- 从停到开的时间，现在记下来。今天只有四行，恢复不到一秒，时间都花在想和敲上了。名单长了要重新计。
- 做过“报上了，信也寄得到”的：发信的程序也要先停。退回去以后，有的信会变回“还没寄”，可能再寄一次。
- 过关前问：阿雅和小北，备份里没有。真的出事，你怎么知道少的是他们？
- 参考答案：从备份里看不出来。只能从别处找：他们收到过的信、收款的记录，或者贴一句话，请某个时间以后报过名的人再来说一声。所以要知道最后一份备份是几点的。

**第 4 步**
- 先讲：刚才是手做的，明天就懒得做了。写成一条命令，每次备份都顺手恢复一遍。
- 请他先用中文写下五件事的顺序，再写代码：记下名单 → 备份 → 建一个临时的库 → 恢复进去，核对 → 删掉临时的库。
- `run` 那个函数可以直接给他：Node.js 自己不会备份，要去叫 `pg_dump`，走 Docker 的，多绕一层容器。对照“做完的样子”。
- `tsconfig.json` 的 `include` 里加上 `drill.ts`，写完跑 `npx tsc`。
- 必讲，三个容易漏的地方：
  1. 先记名单，再备份。中间又有人报名，备份只会多，不会少，所以查的是“我记下的，每一个都在不在”。
  2. 没试过的文件，名字后面带着 `.part`，试过了才改成 `.dump`。以后看见 `.dump`，就知道它装上去过。
  3. 只删自己这次建的库。`CREATE DATABASE` 写在 `try` 外面，它没成，就轮不到 `DROP`。
- 提示：① 打开文件用 `openSync(名字, 'wx', 0o600)`，`x` 是已经有了就报错，不盖。 ② 别的程序做没做成，看 `status` 是不是 0。 ③ 不管成不成，临时的库都要删，写进 `finally`。
- 写完，用它试三次：
  1. `PGDATABASE=desk_back node drill.ts`，通过，说出几行都在。
  2. `PGDATABASE=desk_live node drill.ts`，那边是空的，它不肯备份，`echo $?` 是 1。
  3. 弄一份坏的，切掉最后二十个字节：

     ```bash
     head -c "$(($(wc -c < backups/first.dump) - 20))" backups/first.dump > backups/cut.dump
     ```

     `pg_restore -l < backups/cut.dump` 照样列得出每张表，和好的一样。再 `createdb desk_cut && pg_restore -d desk_cut --exit-on-error < backups/cut.dump`，这才说 `could not read from input file: end of file`。看完，`dropdb -i desk_cut`。
- 过关前问：它说通过了，还有什么是它没查的？
- 参考答案：它只对了名单，别的表没看。也没查文件有没有另放一处。登录数据库的用户和密码，`pg_dump` 本来就不抄。

**第 5 步**
- 先讲：出事多半在最不清醒的时候。写给那时的自己看，一行一件事，不写道理。
- 请他自己写，别替他写。至少有：先停什么；最新一份好的备份在哪；三条命令；怎么换过去；怎么算好了。再加两个数和一个日期。
- 两个数，英文叫 RPO 和 RTO，找工作时会听到：最多肯丢多久的，多久要能重新开门。一个靠多备份几次来缩短，一个靠多练几次。
- 还要老实说一句：`pg_dump` 对付这样一份小名单正合适。官方的说明写得很清楚，正式的、忙的数据库，平常的备份多半不靠它，要用能倒回到某一刻的办法，或者用管好的数据库，那里自带。就算那样，也还是要试着恢复一次。
- 另放一处：这次是编的名字，抄到 U 盘或者另一台电脑试一次就行。换成真的名单，放之前先定好谁打得开，最好加密，不放进公开的仓库，也不贴给 AI。
- 留多久，也要写。有人要求把自己删掉，旧的备份里还有他，到期要真的扔。中间要是恢复过，记得把删除再做一遍。
- 换到 `desk_back` 以后，每天备份的也得是它。还指着 `desk_live`，就会天天去备份那份空的。
- 写完，合上电脑里别的窗口，只看这一页，说得出每一步敲什么，才算过。
- 过关前问：别人发来一个备份文件，说“你恢复一下就能看”，恢复吗？
- 参考答案：信得过才恢复。恢复会照着文件里写的去执行，练习用的又是权限最大的用户。先用 `pg_restore -f -` 看里面写了什么，或者放进一个没有要紧东西的数据库里。

### 跳过小题的答案（只给 AI 看）

1. 不用。`pg_dump` 抄的是开始那一刻的样子，别人照常报名；抄的时候才来的，不在里面。
2. 备份还没试过，万一是坏的，两边都没了。先进新库，看过再换。
3. 不能。只写了一半的、空的名单、备份错了库，看文件都看不出来。要恢复一次。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方，`run` 除外。`drill.ts`：

```ts
import { spawnSync, type StdioOptions } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, renameSync } from 'node:fs';
import pg from 'pg';

const box = process.env.PG_BOX; // 走 Docker 那条路的才有

function run(tool: string, args: string[], stdio: StdioOptions) {
  const done = box
    ? spawnSync('docker', ['exec', '-i', box, tool, '-U', 'postgres', ...args], { stdio })
    : spawnSync(tool, args, { stdio });
  if (done.status !== 0) throw new Error(tool + ' 没做完。' + (done.error?.message ?? ''));
}

async function ask(database: string, sql: string) {
  const db = new pg.Client({ database });
  await db.connect();
  try {
    return (await db.query(sql)).rows;
  } finally {
    await db.end();
  }
}

async function list(database: string) {
  const rows = await ask(database, `
    SELECT c.name AS course, s.name
    FROM lesson_desk.desk_signups AS s
    JOIN lesson_desk.desk_courses AS c ON c.id = s.course_id`);
  return rows.map((row) => row.course + '：' + row.name);
}

async function drill() {
  const live = process.env.PGDATABASE;
  if (!live) throw new Error('先说是哪个库：PGDATABASE=desk_live node drill.ts');

  const before = await list(live);
  if (before.length === 0) {
    throw new Error(live + ' 的名单是空的，没有备份。先弄清是不是出事了，旧的备份一份也别删。');
  }

  const stamp = new Date().toLocaleString('sv').replace(/\D/g, '');
  const file = 'backups/' + live + '-' + stamp + '.dump';
  if (existsSync(file)) throw new Error('这一秒刚备份过一份，等一下再来。');
  mkdirSync('backups', { recursive: true, mode: 0o700 });
  const out = openSync(file + '.part', 'wx', 0o600);
  run('pg_dump', ['-Fc', '-d', live], ['ignore', out, 'inherit']);
  closeSync(out);

  const spare = 'desk_check_' + stamp;
  await ask(live, 'CREATE DATABASE ' + spare);
  try {
    const input = openSync(file + '.part', 'r');
    run('pg_restore', ['-d', spare, '--exit-on-error'], [input, 'inherit', 'inherit']);
    closeSync(input);
    const after = new Set(await list(spare));
    const lost = before.filter((line) => !after.has(line));
    if (lost.length > 0) throw new Error('恢复出来少了：' + lost.join('、'));
  } finally {
    await ask(live, 'DROP DATABASE ' + spare);
  }

  renameSync(file + '.part', file);
  console.log('备份好了，也恢复过一次：' + file + '，名单 ' + before.length + ' 行都在');
}

const started = Date.now();
try {
  await drill();
  console.log('一共用了 ' + ((Date.now() - started) / 1000).toFixed(1) + ' 秒');
} catch (error) {
  console.log('没成：' + (error instanceof Error ? error.message : error));
  process.exitCode = 1;
}
```

`stamp` 是当时的年月日时分秒，只有数字，所以能直接接进 SQL。库名不能用 `$1` 传，别人填进来的字，绝不能这样接。

`rescue.md`，写成这个样子就行。里面的数和地方都是举例，要换成自己试出来的：

```text
名单不对了，照这个做
1 停服务器：Ctrl 加 C。记时间。
2 不删东西，不在原来的库上恢复。
3 找 backups 里最新的 .dump，要出事以前的。
4 createdb desk_back_日期 && pg_restore -d desk_back_日期 --exit-on-error < 那个文件
5 看名单：行数对吗，认得的人在吗。
6 PGDATABASE=desk_back_日期 node desk.ts。记时间。
7 最后一份备份以后报名的，请他们再来一次。以后备份的，也换成新的库。

最多丢：一天（每晚备份一次）    重新开门：12 分钟（上次试的）
另一份在：抽屉里的 U 盘        打得开的人：我
留：30 天                      上次试：____
```

### 常见错误（只给 AI 看）

- `command not found: pg_dump`：这个终端没有 `source` 过。走 Docker 的，还要 `source ./tools.sh`。
- `没成：pg_dump 没做完。spawnSync pg_dump ENOENT`：走 Docker 的没有设 `PG_BOX`，程序去外面找了。
- `aborting because of server version mismatch`：`pg_dump` 比数据库旧，电脑上多半装了两份 Postgres。看 `which pg_dump`。
- 恢复时说 `schema "lesson_desk" already exists`：目标库不是空的。别加 `--clean`，换一个新的库名。
- `database "desk_live" is being accessed by other users`：服务器或者另一个 `psql` 还连着，先停掉自己开的。
- `could not read from input file: end of file`：文件不完整。走 Docker 的先看是不是写成了 `-it`。
- 备份存在数据卷里，或者只写进了容器里面：容器一删，一起没了。

### 讲清楚

1. 朋友说，“我们每天都有备份，不用担心。”你接着问他哪三句？
2. 英文试一句：How do you know your backups work?

答案要点（只给 AI 看）：

1. 例如：上一次真的恢复是哪天？最后一份是几点的，那以后的怎么办？放在哪里，谁打得开？
2. Every backup is restored into a spare database and checked against the live list before I count it as good. I also know how much we could lose, and how long it takes to open again.

### 下一个主题

名单丢了，找得回来了。接下来管一管更常见的事：每次改代码，请机器先替你看一遍。
