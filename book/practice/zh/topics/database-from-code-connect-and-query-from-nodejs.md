---
name: 从 Node.js 连接和查询
line: 价钱八十，加十块，等于 80.0010。
need: 会写 async 和 await，在 psql 里查过一张表
time: 约 40 分钟
out: 一个小程序，查得到、存得进、连不上时看得懂
where: signup-api
checked: 2026-12-30
---
## 讲解

以前去图书馆借书，书不在外面，在后面的书库里。你在窗口填一张条子，递进去，等着。过一会儿，管理员把书从小窗口推出来。

你没有进过书库，也不用知道第几排第几层。你只管写条子，和接书。

程序查数据库，也是隔着这么一个窗口。

### 窗口两边，是两个程序

Postgres 是一个一直开着的程序，你的 Node.js 是另一个。它们之间拉一条线，这边写一句 SQL 送过去，那边查好了，把结果送回来。

`psql` 就是这样连的。换成代码，只是写条子的人从你换成了程序。

Node.js 自己不会说 Postgres 的话，要装一个翻译。最常用的那个，名字就叫 `pg`。

### 三步：连上，问，挂断

这一段要装过 `pg`，也要有一个开着的 Postgres：

```js not-run
import pg from 'pg';

const db = new pg.Client();
await db.connect();
try {
  const { rows } = await db.query('SELECT id, title, price FROM books ORDER BY id');
  console.log(rows);
} finally {
  await db.end();
}
```

地址、数据库名、密码，一个也没写。`pg` 会自己去读 `PGHOST`、`PGDATABASE`、`PGPASSWORD` 这几个环境变量，和 `psql` 用的是同一套名字。这样代码可以给任何人看，搬到服务器上，也只要换环境变量。

每一步都有 `await`。条子递进去，书不会立刻出来。忘了 `await`，你拿到的是一张“正在找”的回执，不是书。

最后那句 `end` 是挂断。漏了它，程序打印完结果，停在那里不走，因为线还连着，它以为你还要问。放在 `finally` 里，中间出了错也会挂。

### 回来的是一排对象

`rows` 是一个数组，表里的一行是一个对象，列名就是它的名字：

```text
[ { id: '1', title: '夜航西飞', price: '42.00' } ]
```

一行也没有，就是空数组 `[]`，不是错误。所以“找一条”的时候，要自己看 `rows[0]` 在不在。

再看一眼上面那行。`id` 和 `price` 外面，都有引号。

### 数字怎么成了字

`id` 是 `bigint`，`price` 是 `numeric`，回来都是文字。这不是它偷懒，是小心。

JavaScript 的数字，太大了就记不准：

```js
console.log(9007199254740993);
console.log(0.1 + 0.2);
```

打印出来：

```text
9007199254740992
0.30000000000000004
```

第一个差了 1，第二个多了个尾巴。编号差 1，就是另一个人；钱多个尾巴，月底就对不上账。Postgres 那边记得清清楚楚，`pg` 不敢替你弄丢，于是原样当文字交给你，让你自己决定。

常见的几种，回来是这样：

| Postgres 里 | 到了 JavaScript |
|---|---|
| `integer` | 数字 |
| `text` | 文字 |
| `boolean` | `true` 或 `false` |
| `bigint`、`count(*)` | 文字 |
| `numeric` | 文字 |
| `timestamptz` | `Date` |

不留神就会这样：

```js
const price = '42.00';
console.log(price + 8);
console.log(Number(price) + 8);
```

打印出来：

```text
42.008
50
```

没有报错，书价四十二块零八厘。

编号拿来比一比、再送回去，留着文字就好。价钱要算，可以在 SQL 里算完再拿出来；数目不大，`Number()` 转一下也行。`count(*)` 可以写成 `count(*)::int`，回来就是数字。

### 往里存，留个空

存的时候，值不写进 SQL，留个空，另外送：

```js not-run
const made = await db.query(
  'INSERT INTO books (title, price) VALUES ($1, $2) RETURNING id',
  ['小王子', 28],
);
```

`$1`、`$2` 按顺序对着后面的数组。为什么不能直接拼进去，后面有一个主题专门讲，现在先养成习惯：SQL 里只有 `$1`，没有加号。

`RETURNING id` 让它顺手把新编号带回来，省得再去问一次“刚才那本是几号”。

### 连不上的时候

头一回连，多半连不上。报错看着长，认一个 `code` 就行：

| `code` | 意思 |
|---|---|
| `ECONNREFUSED` | 找到了那台电脑，可是那个端口没人应。Postgres 没开，或者端口写错了 |
| `ENOTFOUND` | 没有这台电脑，名字写错了 |
| `28P01` | 密码不对 |
| `3D000` | 没有这个数据库 |

还有一句很怪的：`client password must be a string`。它是说密码那一项是空的，多半是换了个终端，环境变量没带过来。

Python 那边常用的叫 `psycopg`，也是连上、问、挂断，空的地方写成 `%s`。它把 `numeric` 交成 `Decimal`，算钱不用担心。

### 一次一连，只适合小脚本

这样一个小程序，连一次，问完，挂断，正好。网站的后端不能这样，每来一个人都重新拉一条线，又慢，线还会用完。那要用连接池，也是 `pg` 里带着的，另有一个主题。

## 主题 · 从 Node.js 连接和查询

### 开始前问

1. 你在 `psql` 里查过表了。现在要让一个程序去查，你觉得它最少得知道哪几样东西？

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
psql -c 'CREATE SCHEMA lesson_conn'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_conn` 也跟着换。后面建的、删的，都只在这一格里。

新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`conn.sql`：

```sql
SET search_path TO lesson_conn; -- 后面的都只在这一格里
DROP TABLE IF EXISTS conn_signups, conn_courses;

CREATE TABLE conn_courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  price numeric(8, 2) NOT NULL,
  seats integer NOT NULL,
  starts_at timestamptz NOT NULL
);

CREATE TABLE conn_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES conn_courses (id),
  student text NOT NULL
);

INSERT INTO conn_courses (name, price, seats, starts_at) VALUES
  ('英语', 80.00, 12, '2027-02-06 10:00+11'),
  ('数学', 95.50, 8, '2027-02-06 14:00+11'),
  ('编程', 120.00, 10, '2027-02-07 10:00+11');
```

`conn.js`：

```js
import pg from 'pg';

const db = new pg.Client({ options: '-c search_path=lesson_conn' });
await db.connect();

const result = await db.query('SELECT version()');
console.log(result.rows);
```

运行 `psql -f conn.sql` 建好表，随时可以再跑一次回到开头，它只扔 `lesson_conn` 里的那两张。然后运行 `node conn.js`，看到结果以后它不会自己停，按 Ctrl + C。

### 跳过小题

1. （第 1 步）`const result = db.query(…)`，漏了 `await`，打印 `result.rows` 看到什么？
2. （第 2 步）`count(*)` 拿回来是 `'10'`，和 `'9'` 比，哪个大？
3. （第 4 步）换了一台服务器，报的是 `ENOTFOUND`。去改密码有用吗？

### 学完能做到

- 用 `pg` 连上，查，挂断，密码不写进代码。
- 知道哪几种类型回来是文字，算之前先处理。
- 用 `$1` 存一条，带回新编号；看 `code` 找出连不上的原因。

### 不讲

连接池、注入为什么会发生（下一个主题）、ORM、在 Express 里怎么放。

### 依据

[node-postgres：开始](https://node-postgres.com/)、[node-postgres：查询](https://node-postgres.com/features/queries)、[node-postgres：类型](https://node-postgres.com/features/types)、[Postgres：错误代号](https://www.postgresql.org/docs/current/errcodes-appendix.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `conn.js`，看它停在那里；加上 `try` 和 `finally`，挂断 | 看到版本号，然后自己结束，不用按 Ctrl + C |
| 2 | 改成查三门课，打印第一门，再用 `typeof` 看五列各是什么；把英语的价钱加 10 | 先看到 `80.0010`，改好以后是 `90`；说得出哪几列回来是文字，`starts_at` 是 `Date` |
| 3 | 从命令行收一个名字，给英语报名，用 `$1`、`$2`，打印新编号；再查一门没有的课 | `node conn.js 阿雅` 打印出一个编号，用 `psql` 查 `lesson_conn.conn_signups`，看得到这一行；没有的课是空的，程序不崩 |
| 4 | 一次弄错一样：数据库名写成 `nope`，端口写成 `5999` | 两次的 `code` 是 `3D000` 和 `ECONNREFUSED`，说得出各该查什么；弄错的只在那一句命令里，下一次又好了 |

### 每步怎么带（只给 AI 看）

密码只在他自己的终端里。不要请他把 `env` 或 `echo $PGPASSWORD` 的结果贴过来。

**第 1 步**
- 提示：① `connect` 以后的事都放进 `try { … }`，`finally { await db.end(); }`。 ② 文件是 `import` 的写法，最外面可以直接用 `await`。
- 过关前问：查询那句写错了，`finally` 里的还会跑吗？
- 参考答案：会。所以出了错，线也会挂断，程序不会卡住。

**第 2 步**
- 先请他猜 `rows[0].price + 10` 是几，再跑。
- 五列：`id` 文字、`name` 文字、`price` 文字、`seats` 数字、`starts_at` 是 `Date`（`typeof` 说是 `object`，用 `instanceof Date` 看）。
- 必讲：`bigint` 和 `numeric` 在 JavaScript 里可能记不准，`pg` 就原样给文字。
- `starts_at` 打印出来是 `2027-02-05T23:00:00.000Z`，和写进去的 `2027-02-06 10:00+11` 是同一刻，只是换成了世界标准时间。
- 过关前问：`rows[0].id === 1` 是真的吗？
- 参考答案：不是，一边是文字 `'1'`。两边都用文字比，或者都转成数字。

**第 3 步**
- 名字从 `process.argv[2]` 来。一门没有的课：`SELECT … WHERE id = $1`，给 `[9]`，看 `rows[0]`。
- 提示：① 值按顺序放进数组。 ② `RETURNING id`，编号在 `rows[0].id`。 ③ 没有的，`rows` 是 `[]`，`rows[0]` 是 `undefined`。
- 给 9 号报名会报 `23503`，外键不许，那是数据库在帮忙。他试到了就讲一句。
- 过关前问：不用 `RETURNING`，存完再查最大的编号，行不行？
- 参考答案：不稳。两个人同时存，最大的可能是别人的。

**第 4 步**
- 只在一句命令前面改：`PGDATABASE=nope node conn.js`、`PGPORT=5999 node conn.js`。不影响别的。
- 走 Docker 或 Windows 的，还可以试 `PGPASSWORD=wrong node conn.js`，是 `28P01`。Mac 上的 Postgres.app 默认不查密码，看不到这一种，正常。
- 过关前问：同事说“代码在我这儿好好的”，在你这儿是 `3D000`，差在哪？
- 参考答案：代码一样，环境不一样，他那边有这个数据库。先看环境变量，再看库建了没有。

### 跳过小题的答案（只给 AI 看）

1. `undefined`。手里还是“正在找”的那张回执，上面没有 `rows`。
2. `'9'` 大。两边都是字，从头一个字比起。先换成数字再比。
3. 没用，连那台电脑都没找到。先看 `PGHOST` 写对了没有。

### 常见错误（只给 AI 看）

- 把 `postgres://用户:密码@…` 整串写进代码，还提交了。放环境变量。
- 忘了 `await`，打印出 `Promise { <pending> }`。
- 写 `import { Client } from 'pg'` 报错的，是装了老版本的 `pg`。换成 `import pg from 'pg'` 再 `pg.Client`，新旧都能用。
- 在前端代码里连数据库。浏览器里的代码谁都看得见，中间要隔着后端。

### 讲清楚

1. 同事把两个价钱加起来，得到 `80.0095.50`。你怎么跟他说？
2. 英文试一句：Why does my count come back as a string?

答案要点（只给 AI 看）：

1. `numeric` 回来是文字，加号就成了拼接。在 SQL 里用 `sum` 算好再拿，或者先转成数字。
2. COUNT returns a bigint, and JavaScript numbers can't hold every bigint exactly, so the driver gives you a string. You can cast it to int in the query if it's small.

### 下一个主题

参数化查询，挡住注入：那个 `$1` 到底做了什么。
