---
name: 用迁移脚本改表
line: “在我电脑上是好的。”因为那一列，只有他电脑上有。
need: 知道事务，用 Node.js 连过 Postgres
time: 约 55 分钟
out: 一份谁跑都一样的改表记录，和一次不停机的改名
where: signup-api
checked: 2026-12-30
---
## 讲解

老房子的配电箱里，常常贴着一张纸。纸上写着：2014 年 3 月，厨房加一路线。2018 年 7 月，空调换粗线。日期，签名。

下一位电工来了，先看这张纸，再动手。没有这张纸的，他只好把墙敲开看看。

数据库的表，也是一路改过来的。

### 手改一下，很快

上线前，你发现会员表少一列邮箱。打开 `psql`，敲一句 `ALTER TABLE`，好了，两秒钟。这一句改的是已经有数据的表，比如加一列：原来的行都还在，新的那一格先空着。

第二天，同事拉了你的代码，一跑，`column "email" does not exist`。你说，哦，我加了一列。他也敲了一遍，敲成了 `e_mail`。

再过一个月，要上线。线上那一份，到底加过没有？测试的那一份呢？没有人答得上来。

代码有 Git，谁什么时候改了哪一行，都记着。表没有。

### 每改一次，写一个文件

迁移（migration）就是那张纸。每次改表，不直接敲，写成一个文件，按顺序编号，和代码一起提交：

```text
migrations/
  001_create_readers.sql
  002_add_email.sql
  003_add_card_number.sql
```

再有一个小程序来跑它们。它在数据库里留一张表，记着哪几个已经跑过了。每次来，看一眼，只跑没跑过的，按顺序，跑完记一笔。

它做的事，用几行就说得清：

```js
const files = ['001_create_readers.sql', '002_add_email.sql', '003_add_card_number.sql'];
const history = { mine: ['001_create_readers.sql', '002_add_email.sql'], teammate: [] };

for (const [who, done] of Object.entries(history)) {
  console.log(who, files.filter((file) => !done.includes(file)).length + ' 个要跑');
}
```

打印出来：

```text
mine 1 个要跑
teammate 3 个要跑
```

两个人缺的不一样，跑同一条命令，最后得到一样的表。新来的人、测试用的库、线上的库，都是这一条命令。

真的项目里，这个小程序不用自己写。ORM 多半带着一个，Python 那边常用 Alembic。它们做的是同一件事。

### 跑过的，别再改

002 已经在同事那儿跑过了，你发现写错了一个字，回头去改 002。你这边重新建库，是对的；他那边记着 002 跑过了，不会再跑，还是错的。从此两边不一样，谁也看不出来。

所以规矩是：跑过的文件不动，要改，就再写一个 004。纸上不涂改，只往下写。

### 跑到一半坏了

一个文件里有两句，第一句成了，第二句失败，表就停在半路，既不是旧的，也不是新的。

Postgres 有个很大的好处：改表也能放进事务。`BEGIN`，几句一起跑，再把“跑过了”记一笔，`COMMIT`。中间坏了，全部退回，像没来过一样。

有少数几句不许放在事务里，比如 `CREATE INDEX CONCURRENTLY`，好的工具都有办法单独标出来。别的数据库也未必都能这样，换了要重新查。

### 有数据的表，脾气不一样

空表怎么改都行。已经有一万个会员的表，加一列“不能空”的，就不行了：那一万个人的这一格，该填什么？数据库不替你想，直接拒绝。

得分几步走：先加一列，许它空着；给老的那些填上；再说以后不许空。

自己电脑上常常只有三行数据，这种错看不出来。所以迁移要先在一份像样的数据上跑过，再去碰线上的。

### 最难的是改名

想把 `phone` 改叫 `mobile`。一句话的事：

```sql
ALTER TABLE readers RENAME COLUMN phone TO mobile;
```

改完的那一刻，还在跑的那一版程序，每一句都在找 `phone`，全坏了。可新的程序还没换上去。先换程序呢？新程序找 `mobile`，表里还没有，也坏。

表和程序，不可能在同一瞬间一起换。总有一小会儿，新旧程序都在。用户手里的旧 App，那一会儿可能是半年。

办法是分开走，让每一步都两边能用：

| 步 | 表 | 程序 |
|---|---|---|
| 1 | 加一列 `mobile`，`phone` 还在 | 旧的照常跑 |
| 2 | 把老数据抄一份过去 | 换上新程序：两列都写，读 `mobile`，空的就读 `phone` |
| 3 | 把中间漏掉的再补一次 | 确认没有旧程序了，只写 `mobile` |
| 4 | 扔掉 `phone` | |

先加，再搬，最后拆。英文里叫 expand and contract，先撑开，再收拢。

慢是慢一点，一共要发好几次。换来的是，哪一步出了事，都退得回去。最后一步除外：扔掉的列，里面的字就真没了。所以那一步放在最后，隔几天，备份好了再做。

有时候想一想，改名值不值这么麻烦？很多项目里都有几个名字不太好听的列，一直没改，大家也就这么叫下来了。

### 什么时候跑

一般是在发布的时候，换程序之前，由发布的那条流水线跑一次。不要让每台后端开机时各跑各的，几台一起开，就抢起来了。真要那样，得先上一把锁，让一个跑，别的等着。

线上的大表，还要多想一层：有些改法会把整张表锁住，锁多久看表有多大。这时别人连读都读不了。动手前先查文档，那一句会拿什么锁。

## 主题 · 用迁移脚本改表

### 开始前问

1. 你现在的项目里，表是怎么改的？别人拿到代码以后，怎么知道要改哪几样？

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install pg`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install pg
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`type` 要是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

再把数据库接进来。用的是 SQL 那一组装好的 Postgres，还没装过的，先去做“装 Postgres，连上去”。在 `signup-api` 里运行下面这句，`signup-db` 要是不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。`pg` 这个包会自己去读 `PGHOST`、`PGDATABASE` 这几个环境变量，所以代码里不写地址，更不写密码。它们只在这个终端里管用，新开的终端要再 `source` 一次。

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，Node.js 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的 `PGPORT` 换成它，不然可能连到电脑上另一个 Postgres 去，同名的库分不出来。后面的 `psql -f 文件.sql`，都写成 `psql < 文件.sql`：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

当时另起过库名的，上面的 `signup` 也换成那个。密码只留在这个终端里，今天做完，敲 `unset PGPASSWORD`，或者把终端关掉。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_move'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_move` 也跟着换。后面建的、删的，都只在这一格里。

在 `signup-api` 里建一个小文件夹 `move`，已经有同名的，就换个名字。今天的文件都放在里面，再在它里面建一个 `migrations`。

`move/migrations/001_create_members.sql`：

```sql
CREATE TABLE move_members (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL
);
INSERT INTO move_members (name, phone) VALUES ('小林', '0400 000 001'), ('阿雅', '0400 000 002');
```

`move/migrate.js`，跑迁移的小程序：

```js
import { readdirSync, readFileSync } from 'node:fs';
import pg from 'pg';

// 跑哪个库，每次都写在命令后面：node migrate.js 库名
const wanted = process.argv[2];
if (!wanted) throw new Error('后面写上库名');

const db = new pg.Client({ database: wanted, options: '-c search_path=lesson_move' });
await db.connect();
try {
  // 先问这条线自己连着谁，库和格子都对上了才动手。
  const { rows: [here] } = await db.query('SELECT current_database() AS name, current_schema() AS box');
  if (here.name !== wanted || here.box !== 'lesson_move') throw new Error('要的是 ' + wanted + ' 里的 lesson_move，连着的是 ' + here.name + '，格子是 ' + here.box + '，不跑');
  // 同一时间只让一个人跑，另一个在这里等。
  await db.query('SELECT pg_advisory_lock(20270101)');
  await db.query('CREATE TABLE IF NOT EXISTS move_history (name text PRIMARY KEY, ran_at timestamptz NOT NULL DEFAULT now())');
  const { rows } = await db.query('SELECT name FROM move_history');
  const done = new Set(rows.map((row) => row.name));
  for (const name of readdirSync('migrations').filter((file) => file.endsWith('.sql')).sort()) {
    if (done.has(name)) continue;
    await db.query('BEGIN');
    try {
      await db.query(readFileSync('migrations/' + name, 'utf8'));
      await db.query('INSERT INTO move_history (name) VALUES ($1)', [name]);
      await db.query('COMMIT');
      console.log('跑好了 ' + name);
    } catch (error) {
      await db.query('ROLLBACK');
      throw new Error(name + ' 没跑成，已经退回：' + error.message);
    }
  }
  console.log('都是新的了：' + here.name);
} finally {
  await db.end();
}
```

`move/old-app.js`，装成还没更新的那一版程序：

```js
import pg from 'pg';

// 装作还没更新的那一版程序，只认得 name 和 phone。
const db = new pg.Client({ options: '-c search_path=lesson_move' });
await db.connect();
try {
  await db.query('INSERT INTO move_members (name, phone) VALUES ($1, $2)', ['新来的', '0400 000 009']);
  const { rows } = await db.query('SELECT name, phone FROM move_members ORDER BY id');
  console.table(rows);
} catch (error) {
  console.log('旧程序坏了：' + error.message);
} finally {
  await db.end();
}
```

`cd move`，再造一个“同事的数据库”：`createdb signup_teammate`。说已经有了，不要拿来用，也不要删，换个名字再建，下面的也跟着换。同事那边也要有那一格：`psql -d signup_teammate -c 'CREATE SCHEMA lesson_move'`。

把两个库的名字记下来，注明哪个是今天建的，收尾时只删它。跑迁移就是 `node migrate.js` 后面写上其中一个。

今天只碰自己电脑上的这两个库。想从头来，先看清楚 `psql -c '\dt lesson_move.*'` 里只有 `move_members` 和 `move_history`，再删这两张。名字前面都要带 `lesson_move.`。

### 跳过小题

1. （第 1 步）同事建了一个空的新库，要和你的一样。前面攒了三个迁移文件，他从哪一个跑起？
2. （第 3 步）一个文件三句，和“跑过了”那一笔放在同一个事务里，第三句报错。那一笔记上了吗？
3. （第 4 步）老数据已经抄到 `mobile` 了，新程序也换上了。扔掉 `phone` 以前，为什么还要再补抄一次？

### 学完能做到

- 把改表写成按顺序的文件，谁跑都一样，跑两次也没事。
- 给有数据的表加“不能空”的列，跑坏了能退回。
- 分几步给一列改名，新旧程序都不停。

### 不讲

具体某个迁移工具的用法、几百万行的大表怎么改、怎么在发布时自动跑、往回退的脚本。

### 依据

[Postgres：ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)、[Postgres：建议锁](https://www.postgresql.org/docs/current/explicit-locking.html)、[Drizzle：迁移](https://orm.drizzle.team/docs/migrations)、[Alembic：教程](https://alembic.sqlalchemy.org/en/latest/tutorial.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 对着两个库各跑一次 `migrate.js`；然后只在自己的库里，用 `psql` 手敲一句，加上 `email`；去同事的库里查 `email`，再把手敲的那一列去掉 | 两个库一开始一样，手敲以后不一样了，同事那边是 `column "email" does not exist` |
| 2 | 把加 `email` 写成 `002_add_email.sql`，两个库各跑一次，自己的再多跑一次 | 两边都有了；多跑的那次什么也没做；`move_history` 里各有两行 |
| 3 | 写 `003_add_joined.sql`：加一列 `joined`，是日期，不能空。先直接写，看它失败；再改成先加、再填、再不许空，加上默认是今天 | 失败那次，说了是哪个文件，`joined` 这一列根本没留下；改好以后跑成了，`node old-app.js` 还能用 |
| 4 | 先试直接改名：用 `psql` 把 `phone` 改成 `mobile`，跑 `old-app.js`，再改回来。然后写 `004`：加 `mobile`，把老数据抄过去；再跑 `old-app.js`，看看表 | 直接改，旧程序坏了；用 `004`，旧程序还能用，但它新加的那一行，`mobile` 是空的 |
| 5 | 写 `005`：补上空的，`mobile` 不许空，扔掉 `phone`；跑完再试旧程序；最后让同事的库一次跟上 | 旧程序坏了，说得出为什么这一步要等到没有旧程序；同事那边一口气跑完三个，两边一样 |

### 每步怎么带（只给 AI 看）

`migrate.js` 后面的库名，要是记下来的那两个之一。下面写的是默认的名字，他换过的，写他的。

**第 1 步**
- 手敲：`psql -c 'ALTER TABLE lesson_move.move_members ADD COLUMN email text'`。去掉的那句，最后写 `DROP COLUMN email`。用 `psql` 时，表名前面都带 `lesson_move.`；迁移文件里不用，`migrate.js` 已经说好了是哪一格。
- 查同事的：`psql -d signup_teammate -c 'SELECT email FROM lesson_move.move_members'`。
- 请他读一遍 `migrate.js`，说出它按什么决定跑哪几个。
- 过关前问：忘了去掉手敲的那一列，第 2 步会怎样？
- 参考答案：自己的库报 `column "email" already exists`，同事的没事。这就是手改的麻烦。

**第 2 步**
- 文件里就一句：`ALTER TABLE move_members ADD COLUMN email text;`。
- 必讲：文件名决定顺序，所以前面补零。文件和代码一起提交。
- 过关前问：发现 002 里打错了字，可以改 002 吗？
- 参考答案：只在自己这儿跑过、还没给别人，可以重来。别人跑过了就不能，再写一个新的。

**第 3 步**
- 直接写：`ADD COLUMN joined date;` 再 `ALTER COLUMN joined SET NOT NULL;`，报 `contains null values`。
- 改好的四句：加列；`UPDATE move_members SET joined = '2026-12-01';`；`SET NOT NULL`；`SET DEFAULT current_date`。
- 失败的 003 没有记进 `move_history`，所以可以直接改这个文件。
- 必讲：第一句本来成功了，第二句失败，整个退回，因为都在一个事务里。老会员哪天加入的，是要去问人的，不能随便编一个；这里是练习，才写死。
- 过关前问：不写默认值，旧程序会怎样？
- 参考答案：它不知道有 `joined`，存的时候没给，就会因为不能空而失败。

**第 4 步**
- 直接改名：`psql -c 'ALTER TABLE lesson_move.move_members RENAME COLUMN phone TO mobile'`，试完改回来：`… RENAME COLUMN mobile TO phone`。没改回来，004 会失败。
- 004：`ADD COLUMN mobile text;`、`UPDATE move_members SET mobile = phone;`。
- 必讲：旧程序还在写 `phone`，不知道 `mobile`，所以这段时间新来的，`mobile` 是空的。真的项目里，这时换上两列都写的新程序。
- 过关前问：为什么不在 004 里就把 `mobile` 设成不能空？
- 参考答案：旧程序一存就会失败。要等没有旧程序了。

**第 5 步**
- 005 三句：`UPDATE move_members SET mobile = phone WHERE mobile IS NULL;`、`ALTER COLUMN mobile SET NOT NULL`、`DROP COLUMN phone`。
- 同事的库：`node migrate.js signup_teammate`，会跑 003、004、005。
- 再试一件：两个终端同时对一个新库跑 `migrate.js`，新库里先建好 `lesson_move`，只有一个真的在跑，另一个等着，这是 `pg_advisory_lock` 的作用。时间不够可以跳过。
- 过关前问：005 跑完，发现新程序有毛病，能退回旧程序吗？
- 参考答案：不能，`phone` 没了。所以扔东西的那一步放最后，隔几天，先有备份。
- 收尾：先请他翻出开头记下的名字。只有今天 `createdb` 建成的那个可以删，`dropdb` 后面写的就是它。没有记下，或者说不准，就留着。

### 跳过小题的答案（只给 AI 看）

1. 从第一个，按顺序全跑一遍。新库里一个都没有记过。
2. 没有，跟着一起退回了。改好再跑，还是从这个文件的头一句来。
3. 抄完到换完程序的中间，旧程序还在只写 `phone`，那几行的 `mobile` 是空的。

### 常见错误（只给 AI 看）

- 让 ORM 在程序启动时自动把表改成和代码一样。练习里方便，线上可能悄悄扔掉一列。
- 改了已经跑过的文件。
- 一个文件里塞七件事，坏了不知道是哪件。
- 工具起草的迁移不看就跑。改名在它眼里，常常是扔一列、再加一列。

### 讲清楚

1. 同事说：“就改个列名，发布的时候顺手 `RENAME` 一下。”你怎么回？
2. 英文试一句：How would you rename a column without downtime?

答案要点（只给 AI 看）：

1. 换程序和改表不会在同一刻，中间那一会儿旧程序全会报错。先加新列，两边都写，搬完再拆。真的很小、停几分钟没关系的系统，也可以约个时间直接改。
2. I'd add the new column first and copy the data over. Then I'd deploy code that writes to both columns and reads from the new one. Once nothing uses the old column, I'd drop it in a later migration.

### 下一个主题

N+1 查询：表都对，代码也对，一个页面问了数据库两百次。
