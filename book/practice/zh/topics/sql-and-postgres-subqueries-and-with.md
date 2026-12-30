---
name: 子查询和 WITH
line: 想问的这一句，得先等另一句的答案。
need: 会用 JOIN、GROUP BY 和 sum
time: 约 45 分钟
out: 一条分成几步、半年后还读得懂的查询
where: signup-db
checked: 2026-12-30
---
## 讲解

跑步群里有人问：“谁这周跑得比平均远？”

群主放下水杯，先算平均。算出来五公里，记在手背上，再从头翻一遍记录，把超过五公里的圈出来。

第二天多了两条记录，手背上的五还在，平均已经不是五了。

### 把问题放进问题里

```sql
CREATE TABLE runners (name text PRIMARY KEY);
CREATE TABLE runs (id integer PRIMARY KEY, runner text, km numeric(4, 1) NOT NULL);

INSERT INTO runners VALUES ('小满'), ('阿宝'), ('大东'), ('青青');
INSERT INTO runs VALUES
  (1, '小满', 3), (2, '小满', 5), (3, '阿宝', 10), (4, '大东', 2),
  (5, '阿宝', 6), (6, '小满', 4), (7, NULL, 5);
```

第 7 条忘了写名字，先留着，它等会儿有戏。

照着人话写，会写成 `WHERE km > avg(km)`，它不答应：`WHERE` 是一行一行问的，问到第一行的时候，哪来的平均。得先有一句把平均算出来，再拿去比：

```sql
SELECT runner, km FROM runs WHERE km > (SELECT avg(km) FROM runs);
```

括号里那句就是子查询（subquery）。它先算出 5，外面再拿 5 去比，剩下阿宝的两次。明天多了记录，再跑一次，平均跟着变，用不着手背。

放在大于号后面的子查询，只能交出一个值。交出好几行，它就报 `more than one row returned by a subquery used as an expression`。一边是一个数，另一边是一列数，没法比。

### 只想知道在不在

另一种问法是名单：谁这周跑过？括号里交出一列名字，外面用 `IN` 来对：`WHERE name IN (SELECT runner FROM runs)`。得到小满、阿宝、大东。

那谁没跑？加一个 `NOT` 就行，看着理所当然。跑出来，一行也没有。青青明明一次都没跑。

是第 7 条干的。名单里混进一个 `NULL`，要证明青青不在名单上，就得证明她和每一个都不同；碰到那条没写名字的，谁知道是不是她呢。于是谁都证明不了。

换一种问法就没事：

```sql
SELECT name FROM runners
WHERE NOT EXISTS (SELECT 1 FROM runs WHERE runs.runner = runners.name);
```

`EXISTS` 只问有没有，有一行就算有。括号里拿着外面这一行的名字去翻记录，翻不到青青的，她就留下。里面写 `SELECT 1` 是习惯，选什么都一样，它不看内容。

找“没有的”，养成写 `NOT EXISTS` 的习惯，就不用每次都去查那一列会不会空。

### 括号一多，就从里往外读了

再问深一点：谁这周的总公里，比大家总公里的平均多？得先加出每个人的总数，再算这些总数的平均，再比。三层括号套下来，读的人要先找到最里面那一层，再一层层往外爬，爬到门口，忘了自己是来问什么的。

`WITH` 把里面的拿出来，起个名字，放在前头：

```sql
WITH totals AS (
  SELECT runner, sum(km) AS km
  FROM runs
  WHERE runner IS NOT NULL
  GROUP BY runner
)
SELECT runner, km
FROM totals
WHERE km > (SELECT avg(km) FROM totals)
ORDER BY km DESC;
```

从上往下读：先有一张叫 `totals` 的小表，每人一行；再从它里面挑比平均多的。三个人是 16、12 和 2，平均 10，留下阿宝和小满。

这张小表只活在这一句里，查完就散，不会留在库里。还能接着往下排：`WITH a AS (…), b AS (…)`，后面的可以用前面的，中间用逗号，`WITH` 只写一次。

它还有一样好处，是查错的时候才知道的。结果不对，把最后那段换成 `SELECT * FROM totals`，就看得见中间那步长什么样。套在括号里的，得先拆出来才行。

### 平均的是谁

刚才那个平均 10，是三个跑过的人的平均。青青跑了 0，算上她，就是 30 除以 4，得 7.5。两个数都算得对，说的是两件事。

步骤拆开以后，这种问题会自己冒出来：`totals` 里一共几行？该有几行？一步一个名字，每一步都数得清。

### 什么时候用哪个

| 想做的 | 写法 |
|---|---|
| 和一个算出来的数比 | 比较后面放一个子查询 |
| 在不在另一张名单里 | `EXISTS`、`NOT EXISTS` |
| 要拿到另一张表里的列 | 还是 `JOIN` |
| 分两三步才说得清 | `WITH`，一步一个名字 |

很多问题几种写法都答得出来，先挑读得懂的。`WITH` 不是为了快，也不必为了快躲着它。真的慢了，再去量。

## 主题 · 子查询和 WITH

### 开始前问

1. 有没有写过或者见过，长到不敢动的一条 SQL？没有的话，说说你会怎么找出“比平均贵的课”。
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

这一组都用同样两张表。文件夹里还没有 `seed.sql` 的，新建一个，把这段存进去；已经有的，对一对，不一样就换成这份：

```sql
DROP TABLE IF EXISTS signups, courses;

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  day text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0),
  price numeric(8, 2) NOT NULL
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES courses (id),
  student text NOT NULL,
  people integer NOT NULL DEFAULT 1 CHECK (people > 0),
  phone text
);

INSERT INTO courses (name, day, seats, price) VALUES
  ('英语', 'sat', 6, 80),
  ('数学', 'sun', 4, 90),
  ('编程', 'sat', 5, 120),
  ('物理', 'sun', 6, 90);

INSERT INTO signups (course_id, student, people, phone) VALUES
  (1, '小林', 1, '0400 000 001'),
  (1, '王小周', 2, NULL),
  (2, '陈晨', 2, '0400 000 003'),
  (2, '小林', 2, '0400 000 001'),
  (3, '阿May', 3, NULL),
  (3, '李雷', 1, '0400 000 006');
```

运行 `psql -f seed.sql`。它会先把 `signups` 和 `courses` 这两张旧的扔掉，再照原样建好，所以弄乱了就再跑一次。这两个名字下面要是有自己想留的东西，先停下来说一声。

### 跳过小题

1. （第 1 步）`WHERE price > avg(price)` 为什么不行？
2. （第 2 步）`NOT IN` 后面的名单一行也没有，会查出几行？
3. （第 3 步）`WITH a AS (…), b AS (…)`，`a` 里面能用 `b` 吗？
4. （第 4 步）算“每门课收入的平均”，没人报的课要不要算进去？

### 学完能做到

- 拿一句查询的结果，去写另一句的条件。
- 用 `NOT EXISTS` 找没有的，不怕名单里有空的。
- 用 `WITH` 把长查询拆成几步，每步都能单独看。

### 不讲

递归的 `WITH`、`LATERAL`、窗口函数、哪种写法更快。

### 依据

[Postgres：子查询的几种用法](https://www.postgresql.org/docs/current/functions-subquery.html)、[Postgres：WITH](https://www.postgresql.org/docs/current/queries-with.html)、[Postgres：只交出一个值的子查询](https://www.postgresql.org/docs/current/sql-expressions.html#SQL-SYNTAX-SCALAR-SUBQUERIES)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `above.sql`：哪几门课比平均价贵？先把 `avg` 直接写进 `WHERE`，看它怎么说，再改对 | 见过 `aggregate functions are not allowed in WHERE`；改对以后只有编程；说得出平均是 95 |
| 2 | 建 `missing.sql`：数学和编程的报名里，哪几条的电话没在英语那门出现过？先用 `NOT IN`，再用 `NOT EXISTS` | 前一种 0 行，后一种 3 行：陈晨、阿May、李雷；指得出是英语里的谁把前一种弄空了 |
| 3 | 建 `nearly_full.sql`：用 `WITH` 先算每门课报了几人，再挑出还剩 1 到 3 个位子的课 | 英语剩 3，编程剩 1；能只打印中间那一步，看到四行，物理是 0 |
| 4 | 在同一套写法上再加一步：每门课收入是价钱乘人数，哪几门高于平均收入？ | 数学 360，编程 480，平均 270；说得出漏掉物理的话，平均会变成几，答案会怎么变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`WHERE` 一行一行问，这时候还没有平均。得先有另一句把它算好。
- 必讲：括号里的那句先单独跑一遍，看见 95，再放进去。比较后面的子查询只能交出一个值。
- 没写过的，先给另一个例子：`SELECT title FROM books WHERE pages > (SELECT avg(pages) FROM books);`。
- 提示：① 平均价那句自己会写。 ② 整句放进括号，不带分号。 ③ 括号放在 `>` 后面。
- 过关前问：直接写 `price > 95` 不就行了？
- 参考答案：今天行。价钱一改，或者多一门课，平均就变了，那个 95 还在。

**第 2 步**
- 先请他猜两种写法各几行。
- `NOT IN` 那种：

  ```sql
  SELECT student FROM signups
  WHERE course_id IN (2, 3)
    AND phone NOT IN (SELECT phone FROM signups WHERE course_id = 1);
  ```

- 必讲：英语里王小周没留电话，名单里就有一个 `NULL`。要证明不在名单上，得和每一个都比过，比到它，答案是不知道。
- `NOT EXISTS` 只问有没有对得上的一行，没有就是没有。同一张表用两次，要各起一个小名。
- 提示：① 先单独跑括号里那句，看名单。 ② 外面叫 `s`，里面叫 `e`。 ③ `NOT EXISTS (SELECT 1 FROM signups AS e WHERE e.course_id = 1 AND e.phone = s.phone)`。
- 阿May 自己也没留电话，所以她“没在英语出现过”，这话对，可也帮不上忙。请他说说，真要用这份名单，还要不要再加一个条件。
- 过关前问：括号里加一句 `phone IS NOT NULL`，`NOT IN` 就对了吗？
- 参考答案：会得到 2 行，陈晨和李雷，阿May 自己的电话是空的，还是过不了。要不要她，得先想清楚。

**第 3 步**
- 先讲：`WITH 名字 AS (…)` 是先做一张临时的小表，后面照普通的表来查。
- 必讲：小表里每门课一行，四门都要在，所以从课那边 `LEFT JOIN`。它只在这一句里有，下一句就没有了。
- 提示：① 先写里面那句，四行，编号和人数。 ② `WITH taken AS (…)`，后面 `FROM courses JOIN taken ON …`。 ③ 条件：`seats - people BETWEEN 1 AND 3`。
- 参考写法：

  ```sql
  WITH taken AS (
    SELECT courses.id AS course_id, coalesce(sum(signups.people), 0) AS people
    FROM courses
    LEFT JOIN signups ON signups.course_id = courses.id
    GROUP BY courses.id
  )
  SELECT courses.name, courses.seats - taken.people AS remaining
  FROM courses
  JOIN taken ON taken.course_id = courses.id
  WHERE courses.seats - taken.people BETWEEN 1 AND 3
  ORDER BY courses.id;
  ```

- 过关前问：怎么检查 `taken` 这一步对不对？
- 参考答案：把最后那段换成 `SELECT * FROM taken`，看是不是四行，物理是不是 0。

**第 4 步**
- 只说要求，不给写法。先请他用中文写三步：每门几人，每门收入，和平均比。
- 必讲：第二张小表写在第一张后面，隔一个逗号，`WITH` 只写一次。后面的可以用前面的。
- 提示：① `WITH taken AS (…), income AS (…)`。 ② `income` 里用 `courses.price * taken.people`。 ③ 最后一段像第 1 步，只是平均从 `income` 里算。
- 四门是 240、360、480、0，平均 270。漏掉物理，平均是 360，数学不高于它，就只剩编程。
- 过关前问：两个平均，哪个是对的？
- 参考答案：看问的是什么。问“开着的每门课”，物理要算；问“有人报的课”，不算。写之前先问清楚。

### 跳过小题的答案（只给 AI 看）

1. `WHERE` 一行一行筛的时候，还没有平均。放进子查询里先算好。
2. 全部。没有一个要躲开的，每一行都算不在里面。
3. 不能，只有后面的能用前面的。
4. 看问的是什么，先问清楚。算进去，平均会低一些。

### 常见错误（只给 AI 看）

- 子查询里面多了一个分号，报 `syntax error at or near ";"`。
- 里面的列名写错了，刚好外面那张表有这个名字，它不报错，只是答非所问。里面的列都带上小名。
- `WITH` 里写了 `ORDER BY`，以为最后也按它排。顺序要写在最后那一段。
- 拿到 AI 写的一长条，直接信。请他把每一步单独打印出来，数一数行。

### 讲清楚

1. AI 给了你一条六十行的查询，数字看着合理，你怎么确认它没算错？
2. 英文试一句：Why break a query into WITH steps?

答案要点（只给 AI 看）：

1. 一步一步打印中间的小表，看每步的一行代表什么、该有几行，再挑一门课用手算一遍。拆不开的，先请 AI 改写成 `WITH`。
2. It reads from top to bottom, each step has a name, and I can run any step on its own to check it.

### 下一个主题

主键、外键和唯一约束。
