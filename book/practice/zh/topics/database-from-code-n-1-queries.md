---
name: N+1 查询
line: 一页两百个名字，它去问了数据库两百零一次。
need: 用 Node.js 查过 Postgres，会 JOIN
time: 约 40 分钟
out: 两张名单，一张问一次，一张问两次
where: signup-api
checked: 2026-12-30
---
## 讲解

家里来客人，要炒六个菜。你站在灶台前，发现没有葱，下楼买葱。上来，切葱，发现没有姜，下楼买姜。上来，没有蒜。

每一趟都不远，五分钟。每一趟也都有道理，确实缺了嘛。

客人到了，你还在楼梯上。

### 每一句都很快

书店的页面，要列出书，每本带上作者的名字。书在一张表，作者在另一张，表里只有作者的编号。很自然就写成了：

```js not-run
const { rows: books } = await query('SELECT id, title, author_id FROM books');
for (const book of books) {
  const found = await query('SELECT name FROM authors WHERE id = $1', [book.author_id]);
  book.author = found.rows[0].name;
}
```

读起来一点毛病都没有：拿到书，一本一本去找作者。

数一数问了几次。书一次，每本书一次，30 本书就是 31 次。先一次，再 N 次，所以叫 N+1。

单独看哪一句，都快得很，一毫秒不到。拿去 `EXPLAIN`，索引也用上了，样样都好。慢的不是哪一句，是楼梯。

### 为什么自己电脑上看不出来

写的时候，表里只有五本书，数据库就在同一台电脑上，走一趟几乎不花时间。

上线以后，数据库在另一台机器上，每走一趟，路上要一两毫秒。书也多了：

```js
const road = 2; // 每走一趟，路上几毫秒
for (const books of [5, 30, 400]) {
  console.log(books + ' 本书，光在路上：' + (books + 1) * road + ' 毫秒');
}
```

打印出来：

```text
5 本书，光在路上：12 毫秒
30 本书，光在路上：62 毫秒
400 本书，光在路上：802 毫秒
```

代码一个字没改，书卖得越好，页面越慢。而且这些路，是一趟走完再走下一趟，别的什么也没干，就是在等。

它还占着一条数据库连接，别人也跟着排队。

### 列一张单子，下一趟楼

两种办法，看你要的是什么。

**每一行带上另一张表里的一样东西**，比如每本书带作者名。用 `JOIN`，一次就回来了：

```sql
SELECT b.id, b.title, a.name AS author
FROM books b JOIN authors a ON a.id = b.author_id
ORDER BY b.id;
```

**每一行底下挂着一串**，比如每位作者带着他所有的书。用 `JOIN` 也行，可是作者的名字会跟着每本书重复一遍，还得自己再拆开。这时候问两次更清爽：先拿作者，再把他们的书一把拿回来，然后在代码里分好堆。

```js
const authors = [{ id: 1, name: '林海音' }, { id: 2, name: '汪曾祺' }, { id: 3, name: '还没出书的人' }];
const books = [
  { author_id: 2, title: '受戒' },
  { author_id: 1, title: '城南旧事' },
  { author_id: 2, title: '人间草木' },
];

const byAuthor = Map.groupBy(books, (book) => book.author_id);
for (const author of authors) {
  const titles = (byAuthor.get(author.id) ?? []).map((book) => book.title);
  console.log(author.name, titles);
}
```

打印出来：

```text
林海音 [ '城南旧事' ]
汪曾祺 [ '受戒', '人间草木' ]
还没出书的人 []
```

拿书的那一句，写 `WHERE author_id = ANY($1)`，把所有作者的编号一起递过去。不管有几位作者，都是两次。

那句 `?? []` 别漏。没有书的人，`Map` 里找不到他，不写就会崩。

### 用 Promise.all，算不算修好了

有人会说，不用一趟一趟等，三十句一起寄出去，不就快了？

快是快了。可还是三十句。连接池里就十条线，它一个人全占了，别的客人在外面等。等于一口气叫了六个人，各自下楼买一样，电梯挤满了。

它适合几件互不相干的事一起做，不适合拿来盖住 N+1。

### 藏得更深的几种

- **ORM**：有的 ORM，读一句 `book.author.name`，背后就去查一次。代码里连 `await` 都没有，更看不出来。它们都有办法说“作者一起带上”，Python 的 SQLAlchemy 里叫 `selectinload`，用的就是上面“两次”那个办法。
- **函数里套函数**：循环里叫了一个 `getAuthor(id)`，名字很干净，要点进去才看见它在查数据库。
- **前端**：页面先拿名单，再给每一行发一个请求。这也是 N+1，只是楼梯更长。

### 怎么抓住它

看日志。同一句 SQL，只有编号不同，一排一排地往下刷，就是它。

更牢靠的是数。给查询包一层，每问一次加一，然后写一条测试：这张名单，不管有 5 行还是 50 行，都只许问两次。以后谁不小心又写进循环里，测试当场就红了。

别反过来，见到循环就紧张。只有三门课，永远是三门，查四次也没什么。要紧的是，次数会不会跟着数据一起长。

## 主题 · N+1 查询

### 开始前问

1. 你见过一个页面，刚做好时很快，数据多了越来越慢吗？当时查到是为什么了没有？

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
psql -c 'CREATE SCHEMA lesson_many'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_many` 也跟着换。后面建的、删的，都只在这一格里。

新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`many.sql`，40 门课，200 条报名：

```sql
SET search_path TO lesson_many; -- 后面的都只在这一格里
DROP TABLE IF EXISTS many_signups, many_courses;

CREATE TABLE many_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE many_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES many_courses (id),
  student text NOT NULL
);

INSERT INTO many_courses (name) SELECT '第 ' || n || ' 门' FROM generate_series(1, 40) AS n;
INSERT INTO many_signups (course_id, student) SELECT n % 39 + 1, '同学' || n FROM generate_series(1, 200) AS n;
CREATE INDEX many_signups_course ON many_signups (course_id);
```

`list.js`，两张名单：

```js
import pg from 'pg';

const pool = new pg.Pool({ options: '-c search_path=lesson_many' });
let count = 0;
export function query(sql, values) {
  count++;
  return pool.query(sql, values);
}

// 每条报名，带上课程的名字。
export async function signupList() {
  const { rows } = await query('SELECT id, course_id, student FROM many_signups ORDER BY id');
  for (const signup of rows) {
    const found = await query('SELECT name FROM many_courses WHERE id = $1', [signup.course_id]);
    signup.course = found.rows[0].name;
  }
  return rows;
}

// 每门课，带上报名的人。
export async function courseList() {
  const { rows } = await query('SELECT id, name FROM many_courses ORDER BY id');
  for (const course of rows) {
    const found = await query('SELECT student FROM many_signups WHERE course_id = $1 ORDER BY id', [course.id]);
    course.students = found.rows.map((row) => row.student);
  }
  return rows;
}

for (const [name, list] of [['报名名单', signupList], ['课程名单', courseList]]) {
  count = 0;
  const start = performance.now();
  const rows = await list();
  console.log(name, rows.length + ' 行', count + ' 次查询', (performance.now() - start).toFixed(1) + ' 毫秒', JSON.stringify(rows.at(0)));
}
await pool.end();
```

运行 `psql -f many.sql` 建表，然后 `node list.js`。

### 跳过小题

1. （第 1 步）先查 15 本书，每本再查一次作者、一次库存。一共问几次？
2. （第 2 步）把程序搬到和数据库同一台机器上，页面快了。毛病还在吗？
3. （第 4 步）每门课带一串报名的人，两次查询怎么写？

### 学完能做到

- 从次数看出 N+1，不靠感觉。
- 一对一的用 `JOIN`，一对多的查两次再分堆。
- 写一条测试，管住查询的次数。

### 不讲

ORM 里各家怎么写、`json_agg`、缓存、分页。

### 依据

[Postgres：JOIN](https://www.postgresql.org/docs/current/queries-table-expressions.html)、[Postgres：ANY](https://www.postgresql.org/docs/current/functions-comparisons.html)、[MDN：Map.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy)、[SQLAlchemy：怎么带上关系](https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `list.js`，记下两张名单各问了几次；在代码里指出 1 在哪一行，N 在哪一行 | 201 次和 41 次；说得出报名有一千条时是几次 |
| 2 | 数据库其实在别的机器上：在 `query` 里，每次先等 2 毫秒，再跑 | 次数没变，时间差了大约十倍，或者更多；说得出多出来的时间花在哪儿 |
| 3 | 报名名单改成一次 `JOIN` | 1 次，还是 200 行；第一条仍是“同学1”和“第 2 门” |
| 4 | 课程名单改成两次：先拿课，再用 `= ANY($1)` 拿所有报名，在代码里分堆 | 2 次，还是 40 行；第 1 门有 5 个人；第 40 门没有人，是 `[]`，不是报错 |
| 5 | 写一条测试：课程名单只许问 2 次；再把循环的写法临时换回来 | 先绿，换回去是红的，说的是 41 和 2；改回来又绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜几次，再跑。报名一千条就是 1001 次，和课有几门没有关系。
- 过关前问：课程只有 40 门，报名名单里同一门课问了好几遍，记住问过的，不再问，行吗？
- 参考答案：会从 201 次降到 40 次，好多了，可还是跟着课的数目长。`JOIN` 一次就够。

**第 2 步**
- 提示：把 `query` 改成 `async`，里面加 `await new Promise((resolve) => setTimeout(resolve, 2));`。
- 参考：某台 Mac 的容器里，报名名单从约 31 毫秒变成约 600 毫秒，课程名单从约 4 毫秒变成约 130 毫秒。每次等的常常比 2 毫秒多一点，正常。
- 必讲：查询没有变慢，是路上的时间，走一趟算一趟。
- 过关前问：给 `many_courses` 加个索引，能救回来吗？
- 参考答案：不能。每一句本来就快，它按主键找，已经有索引了。

**第 3 步**
- 参考：`SELECT s.id, s.course_id, s.student, c.name AS course FROM many_signups s JOIN many_courses c ON c.id = s.course_id ORDER BY s.id`。
- 改之前先把旧的结果留一份，改完对一对，不只看快慢。
- 过关前问：这里为什么用 `JOIN` 就行，不用 `LEFT JOIN`？
- 参考答案：`course_id` 不能空，又有外键，每条报名一定找得到课，不会少行。

**第 4 步**
- 提示：① `rows.map((row) => row.id)` 是所有编号，参数写成 `[ids]`，两层。 ② `Map.groupBy(found.rows, (row) => row.course_id)`。 ③ `byCourse.get(course.id) ?? []`。
- `Map.groupBy` 要 Node.js 21 以上，这一组要求的版本够了。
- 这里的编号是 `integer`，两边都是数字，对得上。要是一边 `bigint` 一边 `integer`，回来的一个是文字一个是数字，`Map` 会全找不到。
- 过关前问：用 `Promise.all` 把 40 句一起寄，算不算改好了？
- 参考答案：不算。还是 40 句，会把连接池占满，数据多了照样长。

**第 5 步**
- 要先把两个函数和计数搬出来：`list.js` 只 `export`，打印的那几行搬到 `show.js`，不然一 `import` 就跑了。计数用一个 `export function takeCount()`，交出次数，顺手清零。
- 提示：① `import test, { after } from 'node:test';`，`after(() => pool.end())`，不然测试不结束。 ② 先 `takeCount()` 清零，叫一次 `courseList()`，再 `assert.equal(takeCount(), 2)`。
- 过关前问：为什么测次数，不测“要在 50 毫秒以内”？
- 参考答案：时间每台电脑不同，忙的时候也不同，会乱红。次数是准的。

### 跳过小题的答案（只给 AI 看）

1. 31 次。拿书一次，每本又问两次。
2. 还在。每趟路短了，趟数照样跟着书一起长。
3. 先拿课；再 `WHERE course_id = ANY($1)` 把这些课的报名一次拿回来，在代码里按课分堆。

### 常见错误（只给 AI 看）

- 一对多也用 `JOIN`，再 `LIMIT 10`，以为是 10 门课，其实是 10 行报名。
- 分堆时忘了没有报名的那几门。
- 为了躲开 N+1，把五张表连成一句，回来的行数乘起来，更慢。
- 只在五条数据上试过。

### 讲清楚

1. 产品说：“这个页面上周还挺快的，你们没改过代码啊。”你怎么解释？
2. 英文试一句：What's an N+1 query problem?

答案要点（只给 AI 看）：

1. 代码没变，数据多了。它每多一行就多问一次数据库。改成一次拿齐，行数再多，也只问一两次。
2. It's when you run one query to get a list, then one more query for every row in it. Each one is fast, but the round trips add up. I fix it with a join, or with a second query that gets all the related rows at once.

### 下一个主题

准备测试数据：想让测试跑几遍都一样，先管好它用的数据。
