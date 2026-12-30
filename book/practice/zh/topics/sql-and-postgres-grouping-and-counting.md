---
name: 分组和统计
line: 一个人都没有的课，它数出来一个。
need: 会用 LEFT JOIN 接两张表
time: 约 40 分钟
out: 一张每门课报了几个人、还剩几个位子的表，数字对得上
where: signup-db
checked: 2026-12-30
---
## 讲解

咖啡馆打烊，桌上一堆小票。老板想知道今天哪种卖得最好，做法谁都会：拿铁一摞，美式一摞，热可可一摞，分完了，数每一摞有几张，加每一摞多少钱。

没有人会先算总数，再去想是什么的总数。可写 SQL 的时候，常常就是这么反着来的，然后被它一句报错拦住。

### 先分摞，再数

```sql
CREATE TABLE tickets (
  id integer PRIMARY KEY,
  drink text NOT NULL,
  cups integer NOT NULL,
  paid numeric(6, 2) NOT NULL,
  tip numeric(6, 2)
);

INSERT INTO tickets VALUES
  (1, '拿铁', 2, 11.00, 1.00),
  (2, '美式', 1, 4.50, NULL),
  (3, '拿铁', 1, 5.50, NULL),
  (4, '热可可', 3, 18.00, 2.00),
  (5, '美式', 4, 18.00, 0.00);

SELECT drink, count(*) AS 小票, sum(cups) AS 杯数, sum(paid) AS 收了
FROM tickets
GROUP BY drink
ORDER BY 杯数 DESC, 收了;
```

`GROUP BY drink` 就是分摞，名字一样的放一起。`count(*)` 数这一摞有几行，`sum` 加起来，另外还有平均 `avg`，最小 `min`，最大 `max`。每一摞，最后只交出一行：

| drink | 小票 | 杯数 | 收了 |
|---|---|---|---|
| 美式 | 2 | 5 | 22.50 |
| 拿铁 | 2 | 3 | 16.50 |
| 热可可 | 1 | 3 | 18.00 |

不写 `GROUP BY` 也能用 `sum`，那就是整桌小票算一摞，只回一行。

### 一摞只能说一句话

顺手在 `SELECT` 里多要一个 `id`，它马上不干：`column "tickets.id" must appear in the GROUP BY clause or be used in an aggregate function`。

这话念着绕，道理很朴素。拿铁那一摞有 1 号和 3 号两张，只让说一个编号，说哪个？它不肯替你挑。所以分了组以后，能写的只有两种：拿来分组的那一列，和算出来的那种。

想看这一摞里都有谁，用 `string_agg(id::text, '、')`，把它们连成一句话，那也算“算出来的”。

### 数行，还是数填了的

`count(*)` 数行。`count(tip)` 数的是 `tip` 不空的有几个。五张小票，`count(tip)` 是 3：没给小费写的是 `NULL`，不算；写着 0.00 的那张，算，人家填了。

别的几个也都跳过空的。`avg(tip)` 是三张的平均，得 1.00，不是五张的。哪个对，要看你想问的是“给小费的人平均给多少”，还是“每张小票摊到多少”。两个数都有人要，问清楚再写。

全都空着，`sum` 交出来的是 `NULL`，不是 0。要 0，就写 `coalesce(sum(tip), 0)`。

### 没卖出去的那种

菜单上还有一样抹茶，今天一杯也没卖。只看小票，它根本不会出现：没有小票，也就没有这一摞。想让它出来，得从菜单那边开始，用 `LEFT JOIN` 接小票。

这时有个很容易上当的地方。抹茶那一行没有对上小票，右边填的全是 `NULL`，可它毕竟是一行，`count(*)` 就数出 1。换成 `count(tickets.id)`，编号空着，数出来才是 0。

零和一差得不多。店主看到抹茶今天有一单，明天就会照样再备一份。

### 分之前筛，还是分完再筛

`WHERE` 在分摞之前，对着一张张小票问：两杯以上的才拿来分。`HAVING` 在分完以后，对着一摞摞问：加起来超过十五块的才留下。

```sql
SELECT drink, sum(paid) AS 收了
FROM tickets
WHERE cups >= 2
GROUP BY drink
HAVING sum(paid) > 15;
```

一杯的那两张先被拿走，剩下三张分成三摞：拿铁 11，热可可 18，美式 18。再把不到十五块的拿掉，留下热可可和美式。

算出来的数写进 `WHERE`，它会说 `aggregate functions are not allowed in WHERE`。还没分呢，哪来的总数。

### 数对了，再给人看

| 看到的 | 去看看 |
|---|---|
| 合计比实际多 | 是不是接了另一张表，同一行出来了两遍 |
| 该有的一组没出现 | 那一组一行都没有，要从名单那边 `LEFT JOIN` |
| 该是 0 的显示成 1 | `count(*)` 换成数右边的编号 |
| 平均数偏高 | 空着的没算进去 |

交出去之前，挑一组，用手数一遍。慢是慢，可报表这东西，错的和对的长得一样整齐。

## 主题 · 分组和统计

### 开始前问

1. 用表格做过分类汇总，或者数据透视表吗？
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

1. （第 1 步）按课分了组，还能在 `SELECT` 里直接写学生的名字吗？
2. （第 2 步）没人报的课，接上报名以后 `count(*)` 是几？
3. （第 3 步）`sum` 一行都没加到，给的是 0 吗？
4. （第 4 步）“总人数超过 3 的课”，写在 `WHERE` 还是 `HAVING`？

### 学完能做到

- 按一列分组，数出有几条、加出一共多少。
- 让一条记录都没有的那一组也出现，而且显示 0。
- 说得出 `WHERE` 和 `HAVING` 各在什么时候筛。

### 不讲

窗口函数、按月按周统计、一次分好几种组、在很多数据上怎么算得快。

### 依据

[Postgres：聚合函数入门](https://www.postgresql.org/docs/current/tutorial-agg.html)、[Postgres：GROUP BY 和 HAVING](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUP)、[Postgres：聚合函数](https://www.postgresql.org/docs/current/functions-aggregate.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `count.sql`：只用 `signups`，按课程编号分组，列出有几条报名、一共几人；再多要一个 `student` 看看 | 编号 1、2、3 各 2 条，人数是 3、4、4；见过 `must appear in the GROUP BY clause`，说得出它为什么不肯 |
| 2 | 换成课名，四门课都要在。先用 `count(*)` 数，再改对 | 先看到物理有 1 条，改完是 0 条，其余都是 2 条 |
| 3 | 建 `left_seats.sql`：每门课的课名、总位子、报了几人、还剩几个，按还剩的从少到多排 | 数学 0，编程 1，英语 3，物理 6；一格空的也没有 |
| 4 | 只看周末里的周六：哪几门总人数超过 3；再数一数全部报名里留了电话的有几条 | 第一句只有编程，4 人；第二句是 4；指得出哪个条件在分组前，哪个在分组后 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`GROUP BY` 是分摞，每一摞最后只交出一行。
- 没写过的，先给另一个例子：`SELECT city, count(*) FROM shops GROUP BY city;`。
- 必讲：`count(*)` 数的是报名有几条，`sum(people)` 才是来几个人，一条可以带好几个人。
- 提示：① 分组的那一列也要写在 `SELECT` 里，不然不知道谁是谁。 ② 加人数用 `sum(people)`。 ③ 英语那一组有小林和王小周，只给一格，写谁？
- 过关前问：老板问“英语有多少人报名”，你给 2 还是 3？
- 参考答案：先问清楚。报名有 2 条，来的人有 3 个，占的位子也是 3 个。

**第 2 步**
- 必讲：从课那边开始，`courses LEFT JOIN signups`。没对上的那行右边全是 `NULL`，`count(*)` 数行，还是数到了 1；`count(signups.id)` 只数不空的。
- 提示：① 谁一个都不能少，谁写在前面。 ② 去掉分组，看物理那行长什么样。 ③ 换成数哪一列，才会数到 0？
- 按 `courses.id` 分组，`SELECT` 里可以直接写 `courses.name`：编号是主键，定了编号，名字就只有一个，Postgres 认得这件事。按 `courses.id, courses.name` 两列分也对。
- 过关前问：为什么不用 `count(signups.phone)`？
- 参考答案：电话可以空，没留电话的报名就没数进去。要数右边不可能空的列。

**第 3 步**
- 只说要求，不给写法。
- 必讲：一行都没加到时，`sum` 是 `NULL`，拿总位子去减，得到的还是 `NULL`。用 `coalesce(sum(signups.people), 0)`。
- 提示：① 先写出报了几人那一列，再写相减。 ② 物理那行为什么是空的？ ③ `courses.seats - coalesce(sum(signups.people), 0)`。
- 参考写法：

  ```sql
  SELECT courses.name, courses.seats,
         coalesce(sum(signups.people), 0) AS taken,
         courses.seats - coalesce(sum(signups.people), 0) AS remaining
  FROM courses
  LEFT JOIN signups ON signups.course_id = courses.id
  GROUP BY courses.id
  ORDER BY remaining, courses.id;
  ```

- 起名别用 `left`，它是 SQL 自己的词，会惹麻烦。
- 过关前问：为什么不在 `courses` 里直接存一列“还剩几个”？
- 参考答案：可以存，可每次报名、取消都得记得改它，漏一次就和名单对不上。算出来的，永远跟着名单走。要抢位子的时候怎么保证不超，事务那个主题讲。

**第 4 步**
- 只说要求，不给写法。
- 必讲：星期是课自己的，分组前就能筛，写 `WHERE`；总人数要分好才有，写 `HAVING`。
- 提示：① `WHERE courses.day = 'sat'`。 ② `HAVING sum(signups.people) > 3`。 ③ 第二句只要 `count(phone)`，不用分组。
- 周六有英语 3 人、编程 4 人，所以只剩编程。
- 过关前问：把 `day = 'sat'` 写进 `HAVING`，会怎样？
- 参考答案：按编号分组时能得到一样的结果，可要先把周日的也算一遍再扔。能早筛的早筛，读的人也清楚。

### 跳过小题的答案（只给 AI 看）

1. 不能，一组里有好几个学生，它不肯替你挑一个。
2. 是 1，那一行右边全是空的，可还是一行。
3. 不是，是 `NULL`。
4. `HAVING`，要等加完才知道。

### 常见错误（只给 AI 看）

- 为了不报错，把 `student` 也加进 `GROUP BY`，组就变成一人一组，数字全是 1。
- `count(people)` 当成人数，它数的是有几行填了人数。
- `AS` 起的名字用在 `HAVING` 里，报那一列不存在。`ORDER BY` 里可以用。
- 平均数直接拿去给老板，没说空着的不算。

### 讲清楚

1. 仪表盘上写着“物理：1 条报名”，可名单是空的，你会去看哪一处？
2. 英文试一句：What's the difference between WHERE and HAVING?

答案要点（只给 AI 看）：

1. 看它是不是用 `LEFT JOIN` 接了报名，又用 `count(*)` 数行。没人报的课也占一行，要数报名那边的编号。
2. WHERE filters rows before they are grouped. HAVING filters the groups afterwards, so it can use totals.

### 下一个主题

子查询和 WITH。
