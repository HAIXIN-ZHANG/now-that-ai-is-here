---
name: ORM 帮了什么，挡住了什么
line: 只想要一门课的名字，它搬回来六万多个字节。
need: 用 Node.js 查过 Postgres，会 JOIN 和 GROUP BY
time: 约 45 分钟
out: 同一件事用两种写法各做一遍，说得出什么时候用哪种
where: signup-api
checked: 2026-12-30
---
## 讲解

出国旅行，跟着翻译。问路、点菜、买药，你说中文，他说当地话，一路都很顺。

第三天，你想要一碗“不要太咸，又不能没味道”的汤。翻译和厨师说了很久，回头告诉你：他说好的。

汤端上来，你也不知道是哪一步出了岔子。

### 它替你说话

ORM 就是这么一位翻译。你在代码里说的是对象和函数，它翻成 SQL，去跟数据库说；数据库答的是行和列，它再翻成对象，交给你。

这个名字是 Object-Relational Mapping 的缩写，对象和表之间的对照。Node.js 里常见的有 Prisma、Drizzle、TypeORM，Python 里有 SQLAlchemy，FastAPI 教程里用的 SQLModel，就是架在它上面的。

拿 Drizzle 来说，先把表写一份给它看，然后：

```js not-run
const found = await db.select().from(books).where(eq(books.title, '小王子'));
```

它寄出去的是：

```sql
select "id", "title", "summary" from "books" where "books"."title" = $1
```

很像 SQL，只是用 JavaScript 说的。

### 省下来的，是实实在在的

**值都走参数。** 上面那个 `$1`，不用你操心，注入这条路默认是堵上的。

**名字写错，早一点知道。** 用 TypeScript 的话，`books.titel` 在编辑器里就画了红线。手写的 SQL 是一段字，要跑起来才知道。

**名字两边不一样也不怕。** 表里叫 `created_at`，代码里叫 `createdAt`，对照写一次，以后不用管。

**改表有人记着。** 多数 ORM 带着迁移工具，能看出你的对照表和数据库差在哪儿，替你起草那几句。

天天在写的那些，加一条、改一条、按编号找一条，用它写又短又不容易错。

### 听不见的那几句

麻烦也从翻译来：你听不见他说了什么。

**拿得太多。** 上面那句，你只要书名，它把 `summary` 也搬来了，因为你没说不要。一本书还好，一百本，每本三万字的简介，页面慢得说不清原因，代码看着却很清爽。

**问得太多。** 有些写法看着像在读一个属性，背后其实去问了一次数据库。放进循环里，一百本书就是一百次。这个毛病有名字，叫 N+1，另有一个主题。

**改得太多。** `db.update(books).set({ price: 1 })`，忘了写 `where`，所有的书一块钱。SQL 里忘了写也一样，只是短短一行链式的代码，看着更像没事。

所以用 ORM，第一件事是把它说的话打印出来。每一家都有这个开关：

```js not-run
const db = drizzle({ client: pool, logger: true });
```

开着它写几天，哪些写法会寄出什么，心里就有数了。

### 说不清楚的时候，自己说

每样东西都有它不擅长的。日常的，它说得很好；要分组、要排名、要一段一段算的，用它写出来，常常比 SQL 还绕，你得先想好 SQL，再猜怎么让它说出这一句。

到这种时候，直接写 SQL。每个 ORM 都留了这扇门：

```js not-run
const { rows } = await db.execute(sql`
  SELECT author, count(*)::int AS books FROM books WHERE price < ${limit} GROUP BY author
`);
```

看着像拼字符串，其实不是。前面那个 `sql` 是个函数，`${limit}` 会被它变成 `$1`，值另外送。可要是写成 `sql.raw(…)`，那就真的是拼了，和加号没有两样。

还有一处容易忘：从这扇门出来的，没有经过它的对照表，列名、数字还是文字，都是数据库原来的样子。

一个项目里两种都有，很正常，不丢人。

### 三种写法，怎么选

| | 好处 | 要自己留神的 |
|---|---|---|
| 直接写 SQL（`pg`） | 看见的就是寄出去的 | 名字写错要跑了才知道；同样的转换到处写 |
| 查询构造器（Drizzle 偏这一类） | 像 SQL，又有类型 | 还是得懂 SQL |
| 大一点的 ORM（Prisma、SQLAlchemy） | 关系、迁移、类型都管 | 要学它自己的一套，慢的时候要去翻它说了什么 |

不会 SQL，想靠 ORM 躲过去，躲不久。它省的是打字，不是想。

进了别人的项目，用他们已经在用的。为了这个换一遍，不值得。

## 主题 · ORM 帮了什么，挡住了什么

### 开始前问

1. 你用过的项目里，是直接写 SQL，还是用了什么工具？不知道也没关系。
2. 一句带 `JOIN` 和 `GROUP BY` 的查询，你现在写得出来吗？写不出来，先回 SQL 那一组看一眼。

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install pg drizzle-orm`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install pg drizzle-orm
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
psql -c 'CREATE SCHEMA lesson_orm'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_orm` 也跟着换。后面建的、删的，都只在这一格里。

用的是 Drizzle，因为它小，也看得见 SQL。学的是怎么看任何一个 ORM，不是背它的写法。它更新得快，写法对不上时，以官网为准。

新建三个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`orm.sql`：

```sql
SET search_path TO lesson_orm; -- 后面的都只在这一格里
DROP TABLE IF EXISTS orm_signups, orm_courses;

CREATE TABLE orm_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  seats integer NOT NULL,
  notes text NOT NULL
);

CREATE TABLE orm_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES orm_courses (id),
  student text NOT NULL,
  people integer NOT NULL
);

INSERT INTO orm_courses (name, seats, notes) VALUES
  ('英语', 12, repeat('只给老师看的备课笔记。', 2000)),
  ('数学', 8, repeat('只给老师看的备课笔记。', 2000)),
  ('编程', 10, repeat('只给老师看的备课笔记。', 2000));
INSERT INTO orm_signups (course_id, student, people) VALUES
  (1, '小林', 2), (1, '阿雅', 1), (3, '小何', 4), (3, '阿乔', 1), (3, '小满', 2);
```

`tables.js`，给 Drizzle 看的对照表：

```js
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const courses = pgTable('orm_courses', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  seats: integer().notNull(),
  notes: text().notNull(),
});

export const signups = pgTable('orm_signups', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  courseId: integer('course_id').notNull(),
  student: text().notNull(),
  people: integer().notNull(),
});
```

`orm.js`：

```js
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { courses, signups } from './tables.js';

const pool = new pg.Pool({ options: '-c search_path=lesson_orm' });
// 每次真正寄出去的 SQL，都打印出来。
const db = drizzle({ client: pool, logger: { logQuery: (sql, values) => console.log('SQL>', sql, values) } });

const found = await db.select().from(courses).where(eq(courses.name, '英语'));
console.log(found.length + ' 条，' + Buffer.byteLength(JSON.stringify(found)) + ' 字节');

await pool.end();
```

运行 `psql -f orm.sql` 建表，随时能再跑一次回到开头。然后 `node orm.js`。

### 跳过小题

1. （第 1 步）表里有一列 `summary`，对照表里没写。`select()` 会把它拿回来吗？
2. （第 3 步）开着日志，10 门课的页面印出 11 句。换成 50 门，是几句？
3. （第 4 步）`sql` 的反引号里写 `ORDER BY ${column}`，`column` 是文字 `price`。会按价钱排吗？

### 学完能做到

- 说得出 ORM 省了哪几样，又挡住了哪几样。
- 打开日志，看它到底寄了什么 SQL。
- 碰到它说不清的，直接写 SQL，而且还是安全的。

### 不讲

Drizzle 的全部写法、它的迁移工具、Prisma、TypeScript 的类型怎么来。

### 依据

[Drizzle：select](https://orm.drizzle.team/docs/select)、[Drizzle：sql](https://orm.drizzle.team/docs/sql)、[Drizzle：打印 SQL](https://orm.drizzle.team/docs/goodies)、[SQLAlchemy：ORM 入门](https://docs.sqlalchemy.org/en/20/orm/quickstart.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `orm.js`，看那句 SQL 和字节数；改成只要编号、名字和名额 | 先是 66048 字节，改完是 37 字节；SQL 里没有 `notes` 了 |
| 2 | 给数学报一个叫 `O'Brien` 的，带回新的那一条；看日志里的值放在哪儿，列名叫什么 | 存进去了，没出错；SQL 里是 `$1` 和 `course_id`，代码里是 `courseId` |
| 3 | 用循环，查出每门课和它的报名；数日志里有几次查询 | 三门课，4 次；说得出要是四百门课会是几次 |
| 4 | 先自己写 SQL：每门课还剩几位；再用 `db.execute` 和 `sql` 跑一遍；愿意的话，再试试用 Drizzle 的写法写同一句 | 英语 9、编程 3、数学 7；看得出回来的是文字，不是数字；说得出这一句自己更想用哪种写法 |
| 5 | 填一张表：这五件事各用哪种，为什么 | 五行都有理由，至少有一行选了直接写 SQL |

第 5 步的五件事：按编号找一门课；加一条报名；月底的报表，按老师、按月分组；页面上的课程名单，只要三列；把上万条旧报名一次改掉。

### 每步怎么带（只给 AI 看）

写法以他装到的版本为准，先看官网，不要凭记忆写。

**第 1 步**
- 提示：`db.select({ id: courses.id, name: courses.name, seats: courses.seats })`。
- 必讲：`select()` 空着，就是对照表里的全部列。代码里看不出它多拿了什么，日志里看得出。
- 过关前问：`notes` 是只给老师看的。除了慢，还有什么问题？
- 参考答案：整条直接 `res.json` 出去，学生就看见了。

**第 2 步**
- 提示：`db.insert(signups).values({ courseId: 2, student: "O'Brien", people: 1 }).returning()`。
- 必讲：值走的是参数，名字的对照在 `tables.js` 里写了一次。
- 过关前问：表里加了一列，`tables.js` 没改，会怎样？
- 参考答案：它不知道有这一列，查出来就没有。两边要一起改，迁移工具就是管这个的。

**第 3 步**
- 提示：先查 `courses` 的编号和名字，`for` 里再 `db.select().from(signups).where(eq(signups.courseId, course.id))`。
- 必讲：四百门课就是 401 次。这一种还看得出来，因为 `await` 写在循环里；有的 ORM，读一个属性就去查一次，更不容易发现。怎么改，在 “N+1 查询”那个主题。
- 过关前问：在自己电脑上感觉不到慢，怎么知道有这个毛病？
- 参考答案：看日志里同样的句子是不是一排一排地出来，数一数。

**第 4 步**
- 参考的 SQL：

  ```sql
  SELECT c.name, c.seats - coalesce(sum(s.people), 0) AS left
  FROM orm_courses c LEFT JOIN orm_signups s ON s.course_id = c.id
  GROUP BY c.id ORDER BY c.id
  ```

- 数学那一门，第 2 步加了一位，所以是 7；重新建过表的话是 8。
- 提示：① `import { sql } from 'drizzle-orm'`，``await db.execute(sql`…`)``，结果在 `rows` 里。 ② 用 Drizzle 写要 `leftJoin`、`groupBy`，算式那一块还是得用 `sql`，加上 `.mapWith(Number)` 才是数字。
- 必讲：`sql` 里的 `${值}` 会变成 `$1`；`sql.raw` 不会，那才是拼。
- 过关前问：为什么从 `db.execute` 出来的是文字？
- 参考答案：没有经过对照表。`sum` 的结果是 `bigint`，`pg` 原样给成文字。

**第 5 步**
- 没有唯一答案。参考：编号找一条、加一条，用 ORM；报表，写 SQL；名单，都行，要挑列；改一万条，用一句 `UPDATE`，不要一条一条取出来改。
- 过关前问：新来的同事说不用学 SQL 了，有 ORM。你怎么说？
- 参考答案：慢的时候、算错的时候，看的都是它寄出去的 SQL。

### 跳过小题的答案（只给 AI 看）

1. 不会，它只拿对照表里写着的那几列，全部都拿。
2. 51 句。拿课一次，每门课又问一次。
3. 不会。它成了参数，是一个值，不是列名。

### 常见错误（只给 AI 看）

- 照旧教程写 `drizzle(pool)`。写法会变，看官网当前的。
- `update` 或 `delete` 忘了 `where`。写之前先用同样的条件 `select` 一次。
- 为了“纯粹”，一句复杂的报表硬用 ORM 写了四十行。
- 在线上一直开着打印 SQL 和值的日志，值里有用户的信息。

### 讲清楚

1. 面试官问：“你们项目用 ORM，你怎么知道一个页面为什么慢？”你怎么答？
2. 英文试一句：What are the trade-offs of using an ORM?

答案要点（只给 AI 看）：

1. 先打开它的日志，看这一页寄了几句 SQL、每句拿了哪些列。句子太多，多半是循环里查的；拿得太多，就挑列；单句慢，拿去 `EXPLAIN`。
2. It saves typing for everyday queries, uses parameters by default and gives me types. But it hides the SQL, so it's easy to fetch too much or run too many queries. I log the queries, and I write SQL myself for complex reports.

### 下一个主题

用迁移脚本改表：代码改了，表也要跟着改，而且每个人的都要改。
