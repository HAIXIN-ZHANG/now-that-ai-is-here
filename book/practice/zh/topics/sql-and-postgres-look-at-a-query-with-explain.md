---
name: 用 EXPLAIN 看一条查询
line: 它慢在哪，它自己最清楚，只是没人问。
need: 知道索引是什么，会写 JOIN
time: 约 50 分钟
out: 一条查询从“觉得慢”到“知道哪一步慢”，改完再量一次
where: signup-db
checked: 2026-12-30
---
## 讲解

上了出租车，说去机场。聪明的乘客会多问一句：“师傅，你打算怎么走？”

答案常常让人坐直了身子。他要走桥上，而桥，今天在修。

你写的 SQL 只说了要去哪，怎么走是数据库自己定的。`EXPLAIN` 就是探过头去问那一句。

### 先问打算，还没开车

一家快递点，两张表：站点四十个，包裹二十万件。

```sql
CREATE TABLE depots (id integer PRIMARY KEY, city text NOT NULL);
CREATE TABLE parcels (
  id integer PRIMARY KEY,
  depot_id integer NOT NULL REFERENCES depots (id),
  weight numeric(5, 1) NOT NULL
);

INSERT INTO depots SELECT n, 'city-' || n FROM generate_series(1, 40) AS n;
INSERT INTO parcels SELECT n, 1 + n % 40, 0.5 + n % 20 FROM generate_series(1, 200000) AS n;
ANALYZE depots;
ANALYZE parcels;

EXPLAIN SELECT id FROM parcels WHERE depot_id = 7;
```

它不会去查，只把打算写给你看，这叫查询计划（query plan）。一行是一步，后面的括号里有几个数：

- `cost` 是它估的花费，有两个数，中间隔着两个点。前一个是交出第一行之前，后一个是全部做完。单位是它自己定的，不是毫秒，只能拿来和另一种走法比。
- `rows` 是估这一步会交出几行。
- `width` 是一行大概多少字节，多半不用看。

这些数随数据和版本变，你那边和这里不一样，很正常。

### 从里往外读

计划是缩进的，像一棵躺倒的树。缩得最深的先做，做完把行交给上面那步。所以别从第一行读起，先找最里面的。

常碰到的就这么几个词：

| 它写的 | 它在做什么 |
|---|---|
| `Seq Scan` | 从头到尾看整张表 |
| `Index Scan` | 走索引，再去表里拿那几行 |
| `Bitmap Heap Scan` | 先用索引记下要去哪些页，再一起去拿 |
| `Nested Loop` | 外面每来一行，就去里面找一次 |
| `Hash Join` | 先把一边装进一张对照表，另一边逐行来对 |
| `Sort` | 排队 |

没有哪个词天生是坏的。小表用 `Seq Scan` 正好；要拿大半张表，它也正好。要问的是：看了多少行，最后留下多少行。

### 打算归打算，得真走一趟

`EXPLAIN ANALYZE` 会真的跑一遍，再把实际的数写在估的旁边：`actual time` 是毫秒，`rows` 是真交出几行，`loops` 是这一步做了几遍。

三样东西先看：

**一是扔掉了多少。** `Rows Removed by Filter` 后面那个数，是看了、又不要的。看二十万留两行，这一步就值得一个索引。看二十万留十九万，就不用。

**二是乘上遍数。** 某一步写着 0.02 毫秒，看着不值一提，后面跟着 `loops=50000`。每遍的时间是平均数，乘起来就是整整一秒。慢的常常藏在这种不起眼的地方。

**三是估的和真的差多远。** 估 5 行，来了五万行，它按五行挑的路，自然走岔了。差个两三倍不要紧，差几百倍，先跑一次 `ANALYZE parcels;`，让它重新数一数表里都有什么。刚倒进一大批数据的时候，最容易这样。

从 Postgres 18 起，`EXPLAIN ANALYZE` 还会带上 `Buffers`，说读了多少块数据。`shared hit` 是内存里就有的，`read` 是得另外去拿的。同一句第二次跑常常快很多，就是前一次把东西搬进内存了。

### 它真的会跑

`EXPLAIN ANALYZE DELETE FROM parcels;` 会把包裹全删了，删完很客气地告诉你用了多久。

改数据的，包在事务里问，问完撤回：`BEGIN;`，跑那一句，`ROLLBACK;`。还有一种情况也要想一下：一句查询本来就要跑二十分钟，在正式的库上加 `ANALYZE`，就是再陪它跑二十分钟。先用不带 `ANALYZE` 的看一眼打算。

### 改一样，量一次

找到慢的那一步，一次只改一样，再量。加了索引，又顺手改了写法，快了，也不知道该谢谁。

量的时候，数据要像真的。在三十行的表上看计划，看见的全是 `Seq Scan`，它做得对，你什么也没学到。

计划里找不出毛病，也是一种答案。查询本身只要三毫秒，页面转了两秒，那就别盯着数据库了，去看看是不是把同一句问了六百遍。

## 主题 · 用 EXPLAIN 看一条查询

### 开始前问

1. 遇到慢的页面，你平时先看哪里？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

新建 `plan.sql`，造两张够大的表，都是编的，占几十 MB：

```sql
DROP TABLE IF EXISTS plan_signups, plan_students;

CREATE TABLE plan_students (
  id integer PRIMARY KEY,
  email text NOT NULL
);

CREATE TABLE plan_signups (
  id integer PRIMARY KEY,
  student_id integer NOT NULL REFERENCES plan_students (id),
  status text NOT NULL,
  signed_on date NOT NULL
);

INSERT INTO plan_students
SELECT n, 'student' || n || '@example.com' FROM generate_series(1, 50000) AS n;

INSERT INTO plan_signups
SELECT n, 1 + n % 50000,
       CASE WHEN n % 1000 = 0 THEN 'waiting' ELSE 'confirmed' END,
       date '2024-01-01' + n % 1000
FROM generate_series(1, 300000) AS n;

ANALYZE plan_students;
ANALYZE plan_signups;
```

再建 `slow.sql`，要查的就是它：某个学生报过哪些课。

```sql
EXPLAIN ANALYZE
SELECT s.id, s.signed_on, s.status
FROM plan_signups AS s
JOIN plan_students AS t ON t.id = s.student_id
WHERE t.email = 'student777@example.com'
ORDER BY s.signed_on;
```

### 跳过小题

1. （第 1 步）两种走法，一个 `cost` 到 900，一个到 300。能说后一个快三倍吗？
2. （第 2 步）一步只做一遍，看了 300 行，扔掉 299 行。要先治它吗？
3. （第 3 步）一步是 40 毫秒、`loops=1`，一步是 0.5 毫秒、`loops=200`。先看哪一步？
4. （第 4 步）`EXPLAIN DELETE …`，没有写 `ANALYZE`，会删吗？

### 学完能做到

- 从最里面读起，说得出一条查询分几步，各交出几行。
- 指出最费的那一步，用一处改动让它变好，再量一次。
- 知道什么时候估得不准，怎么让它重新数。
- 看改数据的语句，不留下改动。

### 不讲

每一种节点、并行怎么分工、调服务器参数、怎么在正式环境里自动记下慢查询。

### 依据

[Postgres：怎么读 EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)、[Postgres：EXPLAIN 的选项](https://www.postgresql.org/docs/current/sql-explain.html)、[Postgres：统计信息](https://www.postgresql.org/docs/current/planner-stats.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `plan.sql`；把 `slow.sql` 里的 `ANALYZE` 去掉，先只看打算，画一张从里到外的小图 | 图上有两张表各怎么读、怎么接、最后排序；指得出 `cost` 和估的 `rows` |
| 2 | 加回 `ANALYZE`，跑三次，记中间那次的 `Execution Time`；找出看得最多、留下最少的两步 | 最后交出 6 行；指得出两张表都是整张看的，各扔掉多少 |
| 3 | 先只加一个索引，量；再加另一个，再量。每次都写下哪一步变了 | 一张三行的小表：没加、加一个、加两个，各用多久；两步都不再整张看 |
| 4 | 再倒进一大批数据，看估的和真的差多少；重新统计，再看；最后在事务里看一次 `DELETE` 的计划 | 估的从几百变成几万，和真的差不多了；`DELETE` 看完以后，行数一行没少 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：你说要什么，它决定怎么拿。`EXPLAIN` 只问打算，不真的去查。
- 必讲：缩得最深的先做，箭头 `->` 后面是一步。`cost` 是它自己的单位，只能比大小。
- 提示：① 先圈出有表名的那两行。 ② 把它们接起来的是哪一行？ ③ `Sort` 在最外面。
- 每台电脑、每个版本，计划可能不同，可能看到 `Parallel` 或 `Gather`，那是几个人分头做，照样从里往外读。照他贴出来的讲，不照背下来的讲。
- 过关前问：`rows` 估的是 6 左右，它怎么知道的？
- 参考答案：`ANALYZE` 的时候抽样数过，知道一个学生平均有几条报名。是估的，不是数出来的。

**第 2 步**
- 必讲：`actual time` 是毫秒，后面是真的行数。`Rows Removed by Filter` 是看了又扔掉的。并行的时候，这些数是每一遍的平均，要乘上 `loops`。所以 Postgres 18 起，真的行数写成 `6.00` 这样，不是出了六点几行。
- 提示：① 找 `Seq Scan`。 ② 学生表看了五万行，留了一行。那一步写着 `loops=2` 的，是两个人各把整张看了一遍。 ③ 报名表看了三十万行，用得上的只有 6 行，扔掉的可能不写成 `Removed`，而是在接的时候对不上。
- 过关前问：`Seq Scan` 就是坏的吗？
- 参考答案：不是。要看留下多少。这里看几万、几十万，只要几行，才值得改。

**第 3 步**
- 先请他说打算给哪两列加，为什么，再动手。
- 必讲：一次改一样，才知道是谁的功劳。外键不会自己带索引，`student_id` 要自己加。
- 提示：① `WHERE` 里是哪一列？ ② `ON` 里，报名那边是哪一列？ ③ `CREATE INDEX plan_email ON plan_students (email);` 和 `CREATE INDEX plan_student ON plan_signups (student_id);`。
- 两个都加上以后，多半变成 `Nested Loop`：先用邮箱找到一个学生，再用他的编号去拿 6 行。
- 过关前问：先加 `email` 那个，快得不多，是不是加错了？
- 参考答案：没错。大头在三十万行那边。慢的有几处，要看哪一处占得多。

**第 4 步**
- 先跑这份 `skew.sql`。第一段把自动统计关掉，只对这张练习的表，免得它抢先数了：

  ```sql
  ALTER TABLE plan_signups SET (autovacuum_enabled = false);
  INSERT INTO plan_signups
  SELECT n, 1 + n % 50000, 'waiting', date '2027-01-01'
  FROM generate_series(300001, 360000) AS n;

  EXPLAIN ANALYZE SELECT * FROM plan_signups WHERE status = 'waiting';
  ANALYZE plan_signups;
  EXPLAIN ANALYZE SELECT * FROM plan_signups WHERE status = 'waiting';
  ```

- 真的有 60,300 行：原来 300 条，加上新的六万条。第一次估的还照老样子算，只有几百行上下；统计以后，估的接近六万。请他抄下自己看到的两个数。
- 必讲：估错了，路就可能挑错。平时数据库会自己隔一阵统计一次，刚倒完一大批数据，自己跑一次 `ANALYZE` 最稳。
- 最后请他写：`BEGIN;`，`EXPLAIN ANALYZE DELETE FROM plan_signups WHERE status = 'waiting';`，`ROLLBACK;`，再数一遍行数，还是 360,000。最上面 `Delete` 那行写着 `rows=0`，是说它不往外交行，删了多少要看下面那步，60,300。
- 提示：① 比较前后两个括号里的 `rows`。 ② `ANALYZE` 单独用，和跟在 `EXPLAIN` 后面用，是两件事。 ③ 忘了 `ROLLBACK`，就再跑一次 `plan.sql`。
- 过关前问：同事让你在正式的库上对一句 `UPDATE` 跑 `EXPLAIN ANALYZE`，你先做什么？
- 参考答案：先不带 `ANALYZE` 看打算。真要量，找一份像真的数据的副本；在正式库上就算撤回，中间也会锁住那些行，让别人等。
- 收尾：`DROP TABLE plan_signups, plan_students;`，先确认名字。

### 跳过小题的答案（只给 AI 看）

1. 不能。那是估的花费，不是时间，只说明数据库觉得后一个省。
2. 不用。扔掉的比例大，可一共才三百行。先找看得最多的那一步。
3. 后一步，乘起来是 100 毫秒。
4. 不会，只写打算，没有真的跑。

### 常见错误（只给 AI 看）

- 只看最上面那行的总时间，不看是哪一步。
- 拿第一次和第二次比，以为自己改对了，其实是数据进了内存。改前改后都跑三次。
- 把计划贴给 AI，只问“怎么优化”。连表的结构、有多少行、已有的索引一起给，它才不用猜。
- 真的业务数据，计划里会带着查询里写的邮箱、电话，贴出去前先换掉。

### 讲清楚

1. AI 说“这句慢是因为用了 JOIN，拆成两句吧”，你怎么判断它说得对不对？
2. 英文试一句：What do you look for first in EXPLAIN ANALYZE output?

答案要点（只给 AI 看）：

1. 先看计划里时间花在哪一步。多半是某一步看了整张表，缺一个索引，和 JOIN 没有关系。照它说的改一次，量一次，用数字说话。
2. The step where most of the time goes: rows read and thrown away, the time multiplied by loops, and estimates that are far from the actual rows.

### 下一个主题

时间和时区怎么存。
