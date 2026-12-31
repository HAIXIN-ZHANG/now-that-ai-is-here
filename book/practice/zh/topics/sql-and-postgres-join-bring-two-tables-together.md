---
name: JOIN：把两张表接起来
line: 接上以后，位子平白多出来九个。
need: 会写 SELECT、WHERE 和 IS NULL
time: 约 45 分钟
out: 三种接法各跑过一遍，知道什么时候会丢行，什么时候会变多
where: signup-db
checked: 2026-12-30
---
## 讲解

海边有家小民宿，前台放着两本本子。一本写房间：1 号叫山，2 号叫海，3 号叫云，各有几张床。另一本写客人：谁，住几号房，几晚。

电话来了：“请问大东住哪间？”前台翻第二本，2 号。再翻第一本，2 号叫海。“他在海。”电话那头沉默了一会儿。

翻两本本子、对上同一个号码，这个动作就是 JOIN。

### 为什么要分成两本

写成一本也行，每个客人后面都抄上房名和床数。抄到第五十个客人，“海”改名叫“大海”，得往回改几十处，总有一处忘了。所以房间的事只写在房间那本，客人那本只记一个号。

代价是看的时候要拼。好在拼的活数据库来干。

```sql
CREATE TABLE rooms (id integer PRIMARY KEY, name text, beds integer);
CREATE TABLE stays (id integer PRIMARY KEY, room_id integer, guest text, nights integer);

INSERT INTO rooms VALUES (1, '山', 2), (2, '海', 4), (3, '云', 1);
INSERT INTO stays VALUES (1, 1, '青青', 2), (2, 2, '阿宝', 1), (3, 2, '大东', 3);
```

### 对得上的，拼成一行

```sql
SELECT stays.guest, rooms.name, stays.nights
FROM stays
JOIN rooms ON rooms.id = stays.room_id
ORDER BY stays.id;
```

`JOIN` 后面写要接哪张，`ON` 后面写凭什么算一对。它拿客人那边的每一行，去房间那边找对得上的，找到就拼成一行。出来三行：青青在山，阿宝和大东都在海。

两张表里都有 `id`，光写一个 `id`，它会说 `column reference "id" is ambiguous`，意思是你说的是哪一个。前面带上表名就清楚了。嫌长，可以起小名：`FROM stays AS s JOIN rooms AS r`，后面就写 `s.guest`、`r.name`。

### 没人住的房间，去哪了

结果里没有云。它在客人那本里一次也没出现过，对不上，就不出来。普通的 `JOIN` 只留两边都有的，全名叫 `INNER JOIN`。

老板想看每间房的情况，空着的更要看。这时候用 `LEFT JOIN`：左边那张的每一行都留着，右边没有对上的，就填 `NULL`。

```sql
SELECT rooms.name, stays.guest
FROM rooms
LEFT JOIN stays ON stays.room_id = rooms.id
ORDER BY rooms.id, stays.id;
```

| name | guest |
|---|---|
| 山 | 青青 |
| 海 | 阿宝 |
| 海 | 大东 |
| 云 | （空的） |

“左边”就是写在 `LEFT JOIN` 前面的那张。想看谁一个都不少，就把谁写在前面。

顺着它，还能问出“哪间没人住”：在后面加 `WHERE stays.id IS NULL`，只剩云。要拿一列本来不可能空的去问，像编号。

### 条件放错地方，空房又没了

老板再问：每间房，和住了两晚以上的客人，没有的也列出来。很自然会在后面加一句 `WHERE stays.nights >= 2`。

云又不见了。接好以后，云那一行的 `nights` 是空的，空的和 2 比，答案是不知道，`WHERE` 就把它筛掉了。`LEFT JOIN` 刚留下来的人，被下一句请了出去。

把条件写进 `ON`：`ON stays.room_id = rooms.id AND stays.nights >= 2`。意思变成“这样的才算对上”，对不上的房间照样留着。

分得清这一句就够用：`ON` 说怎样算一对，`WHERE` 说拼好以后留谁。

### 接完以后，床多了

三间房一共七张床。接上客人再加一次：

```sql
SELECT sum(rooms.beds) FROM rooms JOIN stays ON stays.room_id = rooms.id;
```

得到 10。海住了两拨人，它那一行出来两次，四张床就数了两遍；云没有人，一张也没数。数字不多不少，刚好像真的一样，这是它最坏的地方。

所以接完以后先问一句：现在一行代表什么？原来一行是一间房，接上客人，一行就成了一次入住。要加房间的床，就别在入住那一层加。

| 看到的 | 多半是 |
|---|---|
| 行数变少 | 对不上的被丢了，该不该用 `LEFT JOIN` |
| 行数变多 | 一个对上了好几个，本来就会这样，加总时小心 |
| 三行接三行，出来九行 | `ON` 写成了永远成立的，或者用逗号列了两张表，忘了写条件 |

## 主题 · JOIN：把两张表接起来

### 开始前问

1. 在表格里用过 VLOOKUP 吗？没用过也没关系，说说你怎么把两张名单对起来。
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

`signups` 里的 `course_id`，记的就是 `courses` 里的 `id`。物理还没有人报。

### 跳过小题

1. （第 1 步）物理没人报，用 `JOIN` 接起来，看得到它吗？
2. （第 2 步）`FROM a LEFT JOIN b`，哪张表的行一个都不会少？
3. （第 3 步）`LEFT JOIN` 后面写 `WHERE courses.price > 100`，课在左边。没人报的课会因为这句丢掉吗？
4. （第 4 步）一门课有两条报名，接起来以后，这门课占几行？

### 学完能做到

- 用 `JOIN` 和 `LEFT JOIN` 接两张表，先说得出会有几行，再运行。
- 找出“一条都没有”的那些。
- 说得出接完以后一行代表什么，不把数加重。

### 不讲

`RIGHT JOIN` 和 `FULL JOIN`、三张以上的表怎么接才快、分组、怎么定下两张表的关系。

### 依据

[Postgres：两张表一起查](https://www.postgresql.org/docs/current/tutorial-join.html)、[Postgres：几种接法](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `join.sql`：每条报名一行，列出学生、课名和人数。先猜几行，再运行 | 6 行，没有物理；改成只写 `id`，见过 `ambiguous` 那句报错，再改回来 |
| 2 | 建 `left.sql`：每门课都要在，列出课名和学生；再改一改，只剩没人报的课 | 第一句 7 行，物理那行学生是空的；第二句只有物理 |
| 3 | 每门课都要在，学生只列一次报了 2 人以上的。条件先放 `WHERE`，再放 `ON` | 放 `WHERE` 是 4 行，没有物理；放 `ON` 是 5 行，物理在；说得出它是在哪一步丢的 |
| 4 | 用 `sum(seats)` 算四门课一共多少位子；接上报名再算一次 | 第一次 21，第二次 30；说得出多出来的和少掉的各是哪些 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`JOIN` 后面写另一张表，`ON` 后面写凭什么算一对。
- 没写过的，先给另一个例子：`SELECT books.title, loans.reader FROM loans JOIN books ON books.id = loans.book_id;`。
- 必讲：接完以后，一行是一条报名，所以是 6 行。两张表都有 `id`，要带上表名。
- 提示：① 报名里哪一列记着课？ ② `ON courses.id = signups.course_id`。 ③ 起小名：`FROM signups AS s JOIN courses AS c`，后面就都用小名。
- 过关前问：课改了名字，要改几处？
- 参考答案：一处，`courses` 里那一行。报名里只记了编号。

**第 2 步**
- 只说要求，不给写法。先请他说，谁该写在 `LEFT JOIN` 前面。
- 必讲：左边的每一行都留着，右边没有对上的就填 `NULL`。找没人报的，问 `signups.id IS NULL`。
- 提示：① 要保证一个不少的是课，课写在前面。 ② 物理那行，右边每一列都是空的。 ③ 用 `signups.id`，不用 `signups.phone`。
- 过关前问：为什么不能用 `phone IS NULL` 来找没人报的课？
- 参考答案：电话本来就可能空，王小周、阿May 都没留，英语和编程就会被当成没人报。编号不会空，空了就一定是没对上。

**第 3 步**
- 先让他自己加条件，多半会写 `WHERE signups.people >= 2`。
- 必讲：`ON` 说怎样算一对，`WHERE` 说拼好以后留谁。物理那行的人数是空的，和 2 比，答案是不知道，就被筛掉。
- 提示：① 数一数，少了哪门课？ ② 那一行的 `people` 是什么？ ③ `LEFT JOIN signups ON signups.course_id = courses.id AND signups.people >= 2`。
- 放 `ON` 的 5 行：英语王小周，数学陈晨和小林，编程阿May，物理空的。
- 过关前问：换成条件是 `courses.day = 'sat'`，该放哪里？
- 参考答案：放 `WHERE`。只想看周六的课，本来就是要筛掉别的课。放进 `ON`，周日的课还在，只是学生都变空了。

**第 4 步**
- 先讲：`sum(…)` 把一列加起来，只给一个数。先看准的那个：`SELECT sum(seats) FROM courses;`。
- 必讲：接上报名以后，一行是一条报名。英语、数学、编程各有两条，位子各加了两遍，是 30；物理没人报，一个也没加。
- 提示：① 去掉 `sum`，把 `courses.name` 和 `seats` 打出来看。 ② 英语出现了几次？ ③ 6 + 6 + 4 + 4 + 5 + 5。
- 不要用 `sum(DISTINCT seats)` 补救：两门课位子一样多，就只算一次了。
- 过关前问：老板拿到 30 这个数，看得出不对吗？
- 参考答案：看不出，没有报错，也不离谱。所以每次接完，先看行数，再加总。

### 跳过小题的答案（只给 AI 看）

1. 看不到，两边都有的才留下。
2. 前面的 `a`。
3. 不会因为没人报就丢。筛的是左边自己的价钱，那一格不空，贵过 100 的照样在。
4. 两行。

### 常见错误（只给 AI 看）

- `ON signups.id = courses.id`，两个编号各是各的，偏偏也能对上几行，看着像对的。
- 行数多了，就加 `DISTINCT` 压下去。先弄清为什么多，不然真的重复也被藏起来。
- 接完就用 `count(*)` 数每门课的人，物理会数成 1。下一个主题讲。
- 两张表写成 `FROM a, b`，忘了条件，几千乘几千，数据库半天没有回话。按 Ctrl + C 停下。

### 讲清楚

1. 报表上的总位子，比学校实际的多，你会先看哪里？
2. 英文试一句：When would you use a LEFT JOIN instead of a JOIN?

答案要点（只给 AI 看）：

1. 看它是不是接了另一张表再加总。一门课有几条报名，位子就被加了几遍。先把没有加总的行打出来，看一行代表什么。
2. When I need every row from the first table, even if nothing matches, like courses with no sign-ups yet.

### 下一个主题

分组和统计。
