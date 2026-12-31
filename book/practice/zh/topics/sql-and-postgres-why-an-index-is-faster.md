---
name: 索引为什么会快
line: 三十万行里找一个电话，它凭什么一眼就看到？
need: 会写 SELECT、WHERE 和 ORDER BY
time: 约 45 分钟
out: 同一句查询，加索引前后各量一次，还有一份“什么时候别加”的理由
where: signup-db
checked: 2026-12-30
---
## 讲解

厨房架子上有本八百页的菜谱。想做一道有茴香的菜，可以从第一页翻起，翻到第八百页，晚饭就成了夜宵。

也可以翻到最后几页。那里按字排着：茄子，见 40、212 页；茴香，见 96、371 页。两下就到了。

这几页就叫索引，英文是 index，和数据库里的是同一个词。

### 没有它，就一页页翻

在 `WHERE` 里写一个电话，数据库并不知道这个电话在哪一行。表里的行是随便放的，它只能从头看到尾，一行一行对。这叫顺序扫描（sequential scan）。

一百行，没人感觉得到。表长到一百倍，要看的也是一百倍。最难受的是这种变慢不吭声：开发的时候表里只有自己编的几十行，处处都快，上线一年以后，某个页面开始要转两圈。

### 排好了队，就不用全看

索引是另外存的一份东西，里面只有你指定的那一列，按大小排好，每个后面记着原来那行在哪。Postgres 默认的那种叫 B-tree，长得像一棵矮胖的树：站在树根，它说大于这个数的往右；走到下一层，再说一次。

一百万个电话，要是每次只能分成两半，也就问二十来次。B-tree 一层能分出好几百个岔，走三四层就到了。表再长十倍，多走一层都不一定用得着。

```sql
CREATE TABLE recipes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  cuisine text NOT NULL,
  minutes integer NOT NULL
);

CREATE INDEX recipes_cuisine_minutes ON recipes (cuisine, minutes);
```

查询一个字都不用改。加了索引以后，还是那句 `SELECT`，用不用它，由数据库自己掂量。答案也不会变，变的只有快慢。

### 它排好的，还能白拿顺序

索引是排好队的，所以帮得上忙的不只是“等于”。找一段范围，走到开头那个，往后顺着拿就行。`ORDER BY` 刚好是这个顺序的，也不用再排一遍，配上 `LIMIT 10`，拿十个就收工。

上面那个索引有两列，像通讯录：先按姓排，姓一样的再按名。问“川菜里半小时以内的”，很顺手。只问“川菜”，也行。只问“半小时以内的”，就不好使了，就像拿着通讯录去找所有叫“小明”的，每个姓下面都得看一遍。

所以几列合在一起的时候，顺序要紧。用等号的写前面，用范围的写后面。

### 有它也不用

有时候索引明明在那儿，数据库偏不用，多半是它有理。

- **要拿的太多。** 菜谱里一半都是川菜，照着索引一页一页跳过去翻，还不如从头看到尾。
- **表太小。** 六行的表，看一遍比打开索引还省事。
- **你问的不是它排的那个。** 要是索引排的是 `title`，你写 `WHERE lower(title) = …`，变成小写以后的顺序，它没排过。可以专门给 `lower(title)` 建一个。
- **只知道中间几个字。** `LIKE '%茴香%'`，就像翻字典找第二个字是“香”的，排好的队帮不上。

### 天下没有白抄的目录

每添一道新菜，除了写菜谱，后面那几页也得跟着改，还要改在对的位置。五个索引，就多改五处。所以加一个，查得快一点，写得慢一点，再多占一块硬盘。

有些你不用操心：主键和唯一约束会自己带一个索引来，不然它也没法很快知道重没重。外键那一列倒是不会自己加。给报名表里的课程编号写了外键，按课去查报名，照样是从头翻；删一门课，它也得把报名翻一遍，看有没有人还指着。

加之前，先找到那句真的慢、又常常跑的查询，给它的条件加一个。加完量一次。没变快，就拿掉。照着“每一列都来一个”去加，最后得到的是一本索引比正文还厚的菜谱。

正式的表上，普通的 `CREATE INDEX` 会挡住写入，直到建完。大表要用 `CREATE INDEX CONCURRENTLY`，慢一些，不挡别人。

## 主题 · 索引为什么会快

### 开始前问

1. 做过一个越用越慢的功能吗？当时怎么知道是哪里慢？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

几行的表看不出快慢，要造一张大的。新建 `big.sql`，里面是三十万条编出来的旧报名，不会联网，占几十 MB：

```sql
DROP TABLE IF EXISTS big_signups;

CREATE TABLE big_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  signed_on date NOT NULL
);

INSERT INTO big_signups (course_id, phone, email, signed_on)
SELECT 1 + n % 4,
       '0400' || lpad(n::text, 6, '0'),
       'Student' || n || '@example.com',
       date '2024-01-01' + n % 1000
FROM generate_series(1, 300000) AS n;

ANALYZE big_signups;
```

`generate_series` 从 1 数到三十万，每个数变成一行。`ANALYZE` 是让数据库数一数里面大概都有什么，好决定以后怎么找。

再建 `find.sql`。`\timing on` 让它报时间；`EXPLAIN` 放在查询前面，它就不去查，只说打算怎么找：

```sql
\timing on
EXPLAIN SELECT id, email FROM big_signups WHERE phone = '0400123456';
SELECT id, email FROM big_signups WHERE phone = '0400123456';
SELECT id, email FROM big_signups WHERE phone = '0400123456';
```

### 跳过小题

1. （第 1 步）要找的电话恰好在第一行。没有索引，它看完第一行就停吗？
2. （第 2 步）索引建好以后，又添了一条报名。要重建索引才找得到它吗？
3. （第 3 步）给 `email` 加了索引，`WHERE lower(email) = …` 用得上吗？
4. （第 4 步）一张表整天在添，几乎没人查，上面有四个索引。都留着好不好？

### 学完能做到

- 说得出索引是什么，为什么表长十倍，它慢不了多少。
- 给一句真的慢的查询加一个对的索引，量得出差别。
- 认得出几种有索引也用不上的写法，说得出加一个要付什么。

### 不讲

`EXPLAIN` 的每个数字（下一个主题讲）、B-tree 以外的索引、按中间几个字查找。

### 依据

[Postgres：索引入门](https://www.postgresql.org/docs/current/indexes-intro.html)、[Postgres：几列的索引](https://www.postgresql.org/docs/current/indexes-multicolumn.html)、[Postgres：给算出来的值建索引](https://www.postgresql.org/docs/current/indexes-expressional.html)、[Postgres：CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `big.sql`，再运行 `find.sql`，记下它打算怎么找，和第二次查用了多久 | 看到 `Seq Scan`；找到的编号是 123456；记下几毫秒 |
| 2 | 给 `phone` 加索引，一个字不改，再运行 `find.sql` | 变成 `Index Scan`；编号还是 123456；时间明显短了，记下两个数 |
| 3 | 给 `email` 也加一个，然后试三种写法：等于、先变小写、只写中间几个字；再看 `course_id = 1` 加了索引用不用 | 第一种用上，后两种没用上；`course_id` 那句说得出一共要拿多少行，数据库为什么那样选 |
| 4 | 量代价：没有另加索引时添十万行，和有三个索引时再添十万行，各用多久；看索引一共占多少 | 两个时间都记下，有索引的更久；说得出这张表最后留哪个索引，删哪个，为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜，找一个电话要看几行。
- 必讲：行没有按电话排，找到一个也不敢停，后面可能还有一样的，所以三十万行都要看。`Seq Scan` 就是从头看到尾，写成 `Parallel Seq Scan`，是几个人分头看，合起来仍是整张表。
- 提示：① 只看 `EXPLAIN` 里有没有 `Seq` 和 `Index` 这两个词，数字先不管。 ② 每次时间都不一样，跑三次取中间的。 ③ 第一次可能慢一些，数据还没进内存。
- 过关前问：现在才几毫秒，或者几十毫秒，用户感觉不到，要不要管？
- 参考答案：看它多常跑。一秒钟来几百次，数据库就忙不过来了。表还会接着长。

**第 2 步**
- 必讲：`CREATE INDEX big_phone ON big_signups (phone);`。索引另外存一份排好的电话，后面记着原来那行在哪。
- 提示：① 索引放进单独的 `index.sql`，别写进 `big.sql`。 ② 再跑 `find.sql`，看第一句。 ③ 看到 `Bitmap` 开头的两行，也是用上了索引。
- 时间没有标准答案，每台电脑不同。没变短，先看是不是真的走了索引。
- 过关前问：换成三百万行，`Seq Scan` 和走索引，各会慢多少？
- 参考答案：全看的大约慢十倍。走索引的几乎不变，最多多走一层。

**第 3 步**
- 只说要求。三种写法都用 `EXPLAIN` 看，不用量时间：
  - `email = 'Student777@example.com'`
  - `lower(email) = 'student777@example.com'`
  - `email LIKE '%777@%'`
- 必讲：索引排的是原来的 `email`。变成小写以后是另一样东西，要另建：`CREATE INDEX ON big_signups (lower(email));`。只知道中间，排好的队用不上。
- `course_id = 1` 有七万五千行，占四分之一。数据库可能选从头看，也可能选 `Bitmap Heap Scan`，先按索引记下要去哪些页，再去一起拿。两种都别说错，看他能不能说出“要拿的太多，索引省不了多少”。
- 提示：① 比一比每一句里有没有索引的名字。 ② 菜谱后面的目录，能帮你找第二个字是“香”的吗？ ③ `SELECT count(*) FROM big_signups WHERE course_id = 1;`。
- 过关前问：常常要查“某门课在某天以后的报名”，索引怎么建？
- 参考答案：`(course_id, signed_on)`。用等号的在前，用范围的在后。

**第 4 步**
- 先运行 `big.sql` 回到没有另加索引的样子，再运行这份 `cost.sql`：

  ```sql
  \timing on
  INSERT INTO big_signups (course_id, phone, email, signed_on)
  SELECT 1, '0500' || n, 'more' || n || '@example.com', date '2027-01-01'
  FROM generate_series(1, 100000) AS n;

  CREATE INDEX big_phone ON big_signups (phone);
  CREATE INDEX big_email ON big_signups (email);
  CREATE INDEX big_course ON big_signups (course_id);

  INSERT INTO big_signups (course_id, phone, email, signed_on)
  SELECT 1, '0600' || n, 'extra' || n || '@example.com', date '2027-01-01'
  FROM generate_series(1, 100000) AS n;

  SELECT pg_size_pretty(pg_table_size('big_signups')) AS 表,
         pg_size_pretty(pg_indexes_size('big_signups')) AS 索引;
  ```

- 必讲：每添一行，每个索引都要跟着改一处。主键自己也有一个索引，所以两次都不是零个。
- 提示：① 只比两个 `INSERT` 后面的时间。 ② 最后一句里，索引和表差多少？ ③ 哪个查询最常跑？
- 过关前问：删哪个？
- 参考答案：没有标准答案，要说得出理由。常按电话找人，就留 `big_phone`；`big_course` 单独用处不大，先删，用 `DROP INDEX big_course;`。
- 收尾：`DROP TABLE big_signups;`，索引会跟着没。这张表只是拿来练的，连索引一起占着将近 100 MB。请他先确认名字。

### 跳过小题的答案（只给 AI 看）

1. 不停。后面可能还有一样的，得看到底。写了 `LIMIT 1` 才会早停。
2. 不用。每添一行，索引自己跟着改。
3. 用不上，它排的是没变过的 `email`。要给 `lower(email)` 另建一个。
4. 不好，每添一行多改四处，还占地方。主键和唯一约束带的留着，没人用的拿掉。

### 常见错误（只给 AI 看）

- 只有几十行就去量，量不出差别，以为索引没用。
- 建好就不看了。用 `EXPLAIN` 确认那一句真的用上了。
- 在自己编的数据上定索引。真的数据多少行、重不重复，都会让数据库做不同的选择。
- 在正式的大表上直接 `CREATE INDEX`，写入都停下来等。用 `CONCURRENTLY`，而且不能放在事务里。

### 讲清楚

1. AI 建议给一张表的八列各加一个索引，“这样都快”，你怎么回它？
2. 英文试一句：Why not put an index on every column?

答案要点（只给 AI 看）：

1. 先问哪几句查询慢、多常跑，只给那几句加，量过再留。每个索引都让写入变慢，也占地方，八个里多半有几个从来用不上。
2. Every insert and update has to maintain every index, and each one takes space. I add one for a query that is actually slow, then measure.

### 下一个主题

用 EXPLAIN 看一条查询。
