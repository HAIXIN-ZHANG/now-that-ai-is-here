---
name: 准备测试数据
line: 测试第一次是绿的，什么也没改，再跑一次，红了。
need: 用 Node.js 查过 Postgres，见过 node --test
time: 约 40 分钟
out: 一组跑多少遍、按什么顺序都一样的测试
where: signup-api
checked: 2026-12-30
---
## 讲解

煎饼的第一张，总是不太好看。锅还没热匀，油多了一点。大家都知道，第一张不算。

可要是反过来，第一张好好的，从第二张起全糊了，就该想想是不是锅没擦。上一张剩下的渣子还在里面，一张比一张黑。

测试连着数据库跑，最常见的毛病就是没擦锅。

### 上一次剩下的

测试要有数据才能测。于是开头先存一位读者，再看他能借几本。第一次，绿的。第二次，存同一位读者，数据库说，这个邮箱已经有了，红的。

代码没坏，是上次的那位还坐在表里。

还有一种更难发现：测试里写着“1 号读者”，因为刚建好的表，第一个就是 1 号。前面谁多存了一个，他就成了 2 号。几条测试单独跑是绿的，一起跑是红的，换个次序又绿了。

测试应当只在一种情况下变红：程序真的坏了。要不然红几次以后，大家就学会不看它了。

### 三条规矩

**自己要的，自己放。** 每条测试开头，把它用到的数据存进去，用存完带回来的编号，不写死 1 号。也不指望别的测试替它准备。

**用完，锅擦干净。** 常见的有两种擦法。一种是每次开始前把表清空。另一种更巧，把整条测试放进一个事务，跑完不提交，直接退回：

```text
BEGIN  →  存数据  →  测  →  ROLLBACK
```

数据库里什么都没留下，快，也不用想该删哪几张表。只是被测的代码得用同一条连接，而且它自己不能再开一个事务，不然就不灵了。

**在另一个库里。** 平时开发用的那个库，里面有你辛苦点出来的数据。测试要清空表，就该有一个自己的库，名字一看就知道，比如 `library_test`。跑之前先看一眼名字，不对就不跑。

最后这一眼别省。把“清空所有表”连到了线上的库，这种事真的有人做过，而且做的人往往不是新手。

### 只写要紧的那一样

一位读者，姓名、邮箱、电话、办卡日期、押金，一共八样。测的是“押金不够不能借”，却得把八样都填一遍。

二十条测试，就有二十份差不多的，看的人找不出，到底哪一样才是关键。

写一个小函数，别的都给默认，只收想改的：

```js
let count = 0;
function makeReader(changes = {}) {
  count += 1;
  return { name: '读者' + count, email: 'reader' + count + '@example.com', deposit: 100, blocked: false, ...changes };
}

console.log(makeReader({ deposit: 0 }));
console.log(makeReader().email);
```

打印出来：

```text
{
  name: '读者1',
  email: 'reader1@example.com',
  deposit: 0,
  blocked: false
}
reader2@example.com
```

`makeReader({ deposit: 0 })`，一眼就知道，这条测的是押金。邮箱自己往上数，不会撞。

这种函数常叫工厂（factory）。存进数据库的，就在里面多一句 `INSERT … RETURNING *`，把带着编号的那一条交回来。

### 数据要小，也要刁

测试数据不用多，两三条就够看清一条规矩。可要挑那种容易出事的：

- 一本都没有的；
- 正好满的，差一个满的，多一个的；
- 名字里有撇号、有空格、特别长的；
- 月底那天，半夜十二点。

不要用随机的。今天红明天绿，你想再看一次那组数，已经没有了。非要随机，就把种子打印出来。

时间也别用“现在”。二月写的测试，到了三月一号自己红了，谁也没碰过它。把日子写死，或者当成参数传进去。

### 不要抄真的

最像真的数据，当然是真的数据。有人就把线上的库抄一份回来测。

里面是真人的名字、电话、地址。它从一个看得很紧的地方，跑到了每个同事的笔记本上，备份里、日志里、截图里。哪天测试不小心给所有人发了一封邮件，收到的也是真人。

用编的。邮箱用 `example.com`，这个域名是专门留出来举例的，不会寄到谁那儿去。

Python 那边用 pytest，“放数据”和“擦锅”写成一个 fixture，`yield` 前面是放，后面是擦，道理一样。

### 开发用的，是另一份

平时开着页面看效果，也要有些数据，那叫种子数据（seed）。和测试的不一样：测试的越少越好，它要像那么回事，有长名字，有满的，有空的，页面才看得出毛病。

写成一个脚本，新来的同事跑一次就有一个能看的页面。跑两次，也不要变成两份。

## 主题 · 准备测试数据

### 开始前问

1. 你碰到过时好时坏的测试吗？后来大家是怎么对它的？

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
psql -c 'CREATE SCHEMA lesson_seed'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_seed` 也跟着换。后面建的、删的，都只在这一格里。

再建一个小文件夹 `seed`，已经有同名的，就换个名字。三个文件都放在里面。

`seed/seed.sql`：

```sql
SET search_path TO lesson_seed; -- 后面的都只在这一格里
DROP TABLE IF EXISTS seed_signups, seed_courses;

CREATE TABLE seed_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  seats integer NOT NULL CHECK (seats >= 0)
);

CREATE TABLE seed_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES seed_courses (id),
  email text NOT NULL,
  people integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, email)
);
```

`seed/seats.js`，要测的函数：

```js
// 要测的东西：一门课还剩几位。
export async function seatsLeft(db, courseId) {
  const { rows } = await db.query(
    `SELECT c.seats - coalesce(sum(s.people), 0)::int AS left
     FROM seed_courses c LEFT JOIN seed_signups s ON s.course_id = c.id
     WHERE c.id = $1 GROUP BY c.id`, [courseId]);
  return rows[0]?.left ?? null;
}
```

`seed/seats.test.js`：

```js
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import pg from 'pg';
import { seatsLeft } from './seats.js';

const db = new pg.Client({ options: '-c search_path=lesson_seed' });
before(() => db.connect());
after(() => db.end());

test('报了两个人，十二位还剩十位', async () => {
  await db.query("INSERT INTO seed_courses (name, seats) VALUES ('英语', 12)");
  await db.query("INSERT INTO seed_signups (course_id, email, people) VALUES (1, 'lin@example.com', 2)");
  assert.equal(await seatsLeft(db, 1), 10);
});

test('没人报名，一位也不少', async () => {
  await db.query("INSERT INTO seed_courses (name, seats) VALUES ('数学', 8)");
  assert.equal(await seatsLeft(db, 2), 8);
});
```

`cd seed`，运行 `psql -f seed.sql` 建表，再 `node --test`。

### 跳过小题

1. （第 1 步）每跑一趟以前，先删表重建。同一趟里的两条测试，还会互相碰到吗？
2. （第 2 步）退回以后再存一条，会接着用刚才退掉的那个编号吗？
3. （第 4 步）检查写成“名字以 `test` 结尾就放行”，库名叫 `contest`，放不放？

### 学完能做到

- 让测试跑多少遍、换什么次序，结果都一样。
- 写一个造数据的函数，每条测试只写要紧的那一样。
- 测试只在自己的库里跑，数据都是编的。

### 不讲

用假的数据库代替、在 CI 里开 Postgres、测并发、给页面看的种子数据怎么写。

### 依据

[Node.js：test](https://nodejs.org/api/test.html)、[Postgres：ROLLBACK](https://www.postgresql.org/docs/current/sql-rollback.html)、[RFC 2606：留给举例用的域名](https://www.rfc-editor.org/rfc/rfc2606.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建好表，连跑两次 `node --test`，看 `lesson_seed.seed_courses` 里有几行；重新建表，只跑第二条：`node --test --test-name-pattern=没人` | 第二次红了一条，说的是重复；表里有四行；单独跑第二条，也是红的 |
| 2 | 每条测试前 `BEGIN`，跑完 `ROLLBACK`；编号改成用存完带回来的那个 | 连跑三次都是绿的；单独跑哪一条都是绿的；表里一行也没多 |
| 3 | 新建 `make.js`，写 `makeCourse` 和 `makeSignup`，没给的用默认；再加一条测试：两个人报同一门，加在一起正好满 | 三条全绿；每条测试里，只看得见和它有关的数字；邮箱没有一个是自己编的，都是函数造的 |
| 4 | 造一个 `signup_test`，测试只在名字以 `_test` 结尾的库里跑，不是就停下 | 在 `signup` 里跑，一条也没执行，直接说原因；`PGDATABASE=signup_test node --test` 全绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 第二次的报错里有 `duplicate key value violates unique constraint`。第二条第二次也绿，是碰巧：它看的是上次留下的 2 号。
- 单独跑第二条是红的，因为这时数学是 1 号，不是 2 号，`seatsLeft(db, 2)` 是 `null`。
- 表不会自己变干净。每次重来，先 `psql -f seed.sql`。
- 过关前问：把 `UNIQUE` 去掉，测试就不红了，行不行？
- 参考答案：不行。那条规矩是产品要的，为了测试把它拆了，是修错了地方。

**第 2 步**
- 提示：① `import test, { after, afterEach, before, beforeEach } from 'node:test';`，`beforeEach(() => db.query('BEGIN'));`，`afterEach(() => db.query('ROLLBACK'));`。 ② `INSERT … RETURNING id`，下面用这个编号。
- 之前剩下的几行还在，重新建一次表再开始。
- 必讲：`ROLLBACK` 退的是数据，编号不退，下一次会接着往后数，所以更不能写死编号。
- 用池子的话，`BEGIN` 和后面的可能跑在两条线上，就不灵了。这里只有一个 `Client`，没事。
- 过关前问：测试跑到一半，电脑没电了，数据会留下吗？
- 参考答案：不会。没提交的，数据库会自己退掉。

**第 3 步**
- 提示：① `export async function makeCourse(db, { name = '英语', seats = 10 } = {})`。 ② 邮箱用一个往上数的数字，`person1@example.com`。 ③ 交回 `rows[0]`，里面有编号。
- 新的那条：`seats` 是 5，两个人各报 2 位和 3 位，应该是 0。
- 过关前问：把默认的名额从 10 改成 20，哪些测试该红？
- 参考答案：一条都不该。要紧的数字，测试自己写了；没写的，说明不靠它。

**第 4 步**
- `createdb signup_test`。说已经有了，就换个名字，例如 `signup_seed_test`，结尾还是 `_test`，后面的都跟着换，不要拿别人的库来用。建成了，把名字记下来。
- 新库里也要先有那一格：`psql -d signup_test -c 'CREATE SCHEMA lesson_seed'`，再 `psql -d signup_test -f seed.sql`。走 Docker 那条路的，后一句写成 `psql -d signup_test < seed.sql`。
- 提示：不看环境变量，问正要用的那条线自己连着谁。`before` 那一行去掉，换成写在最外面的这几句，一条测试都还没开始，它就停了：

  ```js continues
  await db.connect();
  const { rows: [here] } = await db.query('SELECT current_database() AS name');
  if (!here.name.endsWith('_test')) {
    await db.end();
    throw new Error('连着的是 ' + here.name + '，不是测试用的库，不跑');
  }
  ```

- 必讲：现在是 `ROLLBACK`，看着很安全。以后有人换成“先清空表”，这一眼就救命了。
- 过关前问：同事把线上的库抄了一份，改名叫 `signup_test`。这一眼拦得住吗？
- 参考答案：拦不住，里面还是真人的资料。数据要用编的。
- 收尾：测试用的库可以留着下次用。不要了，看清楚是今天自己建的那个名字，再 `dropdb`。

### 跳过小题的答案（只给 AI 看）

1. 会。前一条存的，后一条还看得见。每条都要自己擦。
2. 不会，号发出去不收回。所以测试里不写死编号。
3. 放了，它真的以这四个字母结尾。前面那道横线也要查，写 `_test`。

### 常见错误（只给 AI 看）

- 用 `sleep` 和多跑几次来对付时好时坏的测试。
- 所有测试共用一大份数据，改一个数，红一片。
- 用随机数造数据，红了以后再也重现不了。
- 拿真的客户资料来测。

### 讲清楚

1. 同事说：“这条测试偶尔会红，重跑一下就好，别管它。”你怎么回？
2. 英文试一句：How do you keep database tests independent?

答案要点（只给 AI 看）：

1. 它在说数据没管好，或者真有个偶尔才出的毛病。不管它，哪天真坏了，大家也只会重跑。先看它单独跑、换次序跑，各是什么结果。
2. Each test creates the data it needs and uses the IDs it gets back. It runs inside a transaction that's rolled back at the end, so nothing is left for the next test, and it only runs against a separate test database.

### 下一个主题

Prisma：表的样子写在一个文件里，看它替你起草怎么改。
