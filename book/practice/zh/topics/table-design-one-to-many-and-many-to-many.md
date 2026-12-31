---
name: 一对多和多对多
line: 一格里写了三个名字，用逗号隔开。
need: 会写外键和 JOIN
time: 约 45 分钟
out: 一张站在中间的表，两边都查得到
where: signup-db
checked: 2026-12-30
---
## 讲解

学校有五支乐队，贴在墙上的名单是这样的：

```text
灯泡乐队：小满、阿宝、大东
```

有天鼓坏了，要找出所有打鼓的人。墙上只有名字，没写谁打鼓。于是有人补了一笔：大东（鼓）。第二天又发现，大东在另一支乐队弹贝斯。

名单没写错，只是把两件事挤在了一格里：谁在这支乐队，和他在这儿干什么。

### 很多的那一头，记一个号

先看简单的。一支乐队有很多首歌，一首歌只属于一支乐队，这叫一对多。

歌那一行记一个乐队的编号就行：

```sql
CREATE TABLE bands (
  id integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE songs (
  id integer PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands (id),
  title text NOT NULL
);
```

反过来，让乐队那行记住自己有哪些歌，就得有 `song1`、`song2`、`song3`，写到第四首就没地方了。所以外键总是放在“很多”的那一头，因为从那头看过去，对面只有一个，一格刚好够。

不用死记，两头各问一句：一支乐队有几首歌？一首歌是几支乐队的？答“一个”的那边，编号就记在它这一行里。

### 两头都是很多，一格就不够了

乐队和乐手呢？一支乐队有好几个人，一个人能进好几支乐队。两头都答“好几个”，编号记在哪边都装不下。

常见的将就办法有两种。一种是逗号，把名字写在一格里。查的时候只能找字，找“大东”，连“大东东”也出来了；想删掉一个人，要把那格字切开、拿走、再拼回去；写了一个不存在的人，也没有谁会拦。

另一种是多开几格，`member1` 到 `member4`。第五个人来的那天，你要么改表，要么劝他别学音乐。

### 中间再放一张

两边都别记，另开一张表，一行只说一件事：谁，在哪支乐队。

```sql
CREATE TABLE musicians (
  id integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE band_members (
  band_id integer NOT NULL REFERENCES bands (id),
  musician_id integer NOT NULL REFERENCES musicians (id),
  instrument text NOT NULL,
  PRIMARY KEY (band_id, musician_id)
);

INSERT INTO bands VALUES (1, '灯泡'), (2, '晚自习');
INSERT INTO musicians VALUES (1, '小满'), (2, '阿宝'), (3, '大东');
INSERT INTO band_members VALUES
  (1, 1, '吉他'), (1, 2, '主唱'), (1, 3, '鼓'), (2, 3, '贝斯');
```

这种表叫中间表，也叫关联表（join table）。它把一个多对多，拆成了两个一对多：一支乐队有很多行，一个人也有很多行。

两列合起来当主键，同一个人就不会在同一支乐队里登记两遍。

### 那句“干什么”，终于有地方放了

打什么乐器，放哪边都不对。写在大东身上，他到底是鼓手还是贝斯手？写在乐队身上，那是谁？它说的是“大东在灯泡乐队”这件事，所以放在中间那张表里，正好。

哪天加入的、是不是队长、分多少钱，也都住在这儿。

有时候中间表的事情越来越多，它就有了自己的名字。学生和班级之间的那张，大家不叫它“学生班级”，叫它“报名”。能起出一个像样的名字，多半说明你找对了。要是同一个人退出过又回来，两段都要记，两列合起来就不再是唯一的了，这时给它一个自己的编号。

### 两边都问得到

查灯泡乐队有谁，从中间表出发，接上乐手。查大东在哪几支，从中间表出发，接上乐队：

```sql
SELECT bands.name, band_members.instrument
FROM band_members
JOIN bands ON bands.id = band_members.band_id
WHERE band_members.musician_id = 3
ORDER BY bands.id;
```

灯泡，鼓；晚自习，贝斯。一共两行，不用切逗号。

主键 `(band_id, musician_id)` 自带的索引，按乐队找很顺，按乐手找就帮不上什么忙。常常要从那头问的，再给 `musician_id` 加一个。

### 一对一呢

也有。一个人一份体检表。多数时候，直接放在同一行里就好，不必拆。真要拆，通常是因为那部分只有少数人能看，或者大得碍事。拆开以后，在那边的外键上加一个 `UNIQUE`，保证只有一份。

| 两头的答案 | 怎么放 |
|---|---|
| 一个，好几个 | 编号记在“好几个”的那张 |
| 好几个，好几个 | 中间加一张，两个编号 |
| 一个，一个 | 先放同一张，有理由再拆 |

## 主题 · 一对多和多对多

### 开始前问

1. 见过一格里用逗号或者顿号装了好几个名字的表格吗？后来怎么查的？
2. `signup-db` 文件夹还在吗？装 Postgres 的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

设计表这一组接着用 SQL 那一组的 `signup-db` 文件夹。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -l`，列得出几个库，就通了。没有这个文件夹，或者连不上的，先去做 SQL 和 Postgres 的第一个主题“装 Postgres，连上去”，再回来。

这一组单独用一个库，叫 `signup_design`。刚才列出来的名字里没有它，就 `createdb signup_design`。已经有了，是上次做这一组建的，接着用；不是，或者说不准，就不要动它，另起一个名字，后面三处 `signup_design` 都跟着换。

以后每次都写清楚跑到哪个库里：`psql -d signup_design -f 文件.sql`。走 Docker 那条路的，写成 `psql -d signup_design < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

表都放进一个叫 `design` 的 schema，它像库里的一个抽屉。每个文件的开头都是这一段，所以改了设计，整个文件再跑一次就行：

```sql
SELECT current_database() = 'signup_design' AS ok \gset
\if :ok
\else
  \echo 停：连的不是 signup_design，什么也没动
  \quit
\endif

DROP SCHEMA IF EXISTS design CASCADE;
CREATE SCHEMA design;
SET search_path TO design;
```

上半段是看门的：连错了库，它就停在那里。下半段会把 `design` 这个抽屉连同里面的东西一起扔掉，抽屉外面要是有靠着它的，比如一个从它那里取数的视图，也会跟着没。所以这个库只放这一组的练习，自己想留的不要放进来。后面要试的查询，接着写在同一个文件的最后，整个再跑。另开一个窗口去查的，先敲 `SET search_path TO design;`，不然它会说没有这张表。

新建 `teachers.sql`，开头是上面那一段，接着这一段。老师的名字挤在一格里，是故意的：

```sql
CREATE TABLE messy_courses (id integer PRIMARY KEY, name text, teachers text);

INSERT INTO messy_courses VALUES
  (1, '英语', '周老师,吴老师'),
  (2, '数学', '吴老师'),
  (3, '编程', '郑老师,小吴老师'),
  (4, '物理', '周老师，郑老师');
```

第 4 行的逗号是中文的，也是故意的。

### 跳过小题

1. （第 1 步）用 `LIKE '%吴老师%'` 找吴老师的课，有什么不对？
2. （第 2 步）一门课有好几个班，外键写在课那边，还是班那边？
3. （第 3 步）一个老师教好几门课，一门课有好几个老师，要几张表？
4. （第 4 步）“在这门课里是主讲还是助教”，这一列放在哪张表？

### 学完能做到

- 两头各问一句，分得清一对多和多对多。
- 一对多把编号放对边，多对多加一张中间表。
- 把只属于“这一对”的事，放进中间表。

### 不讲

三样东西绑在一起的关系、树状的关系、画图软件、在代码里怎么存关系。

### 依据

[Postgres：外键，和多对多的例子](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK)、[Postgres：几列合起来的索引](https://www.postgresql.org/docs/current/indexes-multicolumn.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `LIKE` 找吴老师教的课；再说说，要把吴老师从英语里去掉，得怎么做 | 出来 3 门，其中编程是错的；说得出去掉一个人要动哪几个字，还会碰上哪两种逗号 |
| 2 | 先做一对多：每门课有好几个班。建 `courses` 和 `classes`，给英语加周六、周日两个班 | 外键在 `classes`；说得出写在 `courses` 那边，第二个班会放不下 |
| 3 | 再做多对多：建 `teachers` 和中间表 `course_teachers`，把上面四行拆进去 | 中间表 7 行；同一个老师在同一门课里登记第二遍，被退回 |
| 4 | 从两头各查一次：吴老师教哪几门，编程有哪几位老师；再加上是主讲还是助教 | 吴老师是英语、数学；编程是郑老师和小吴老师；吴老师在英语是助教，在数学是主讲，两样同时都对 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先让他查，再问：小吴老师是谁？
- 必讲：一格里装了好几样，数据库只看得见一段字。它数不清有几个人，也不知道哪个名字是错的。
- 提示：① `WHERE teachers LIKE '%吴老师%'`。 ② 编程那行里，是哪几个字对上了？ ③ 第 4 行按英文逗号切，切得开吗？
- 过关前问：换成存一个数组，或者一段 JSON，不就能一个一个查了吗？
- 参考答案：Postgres 是有，也能查。可名字写错没有人拦，老师改名要改很多处，老师的电话也还是没有地方放。要单独管的东西，还是一张表。

**第 2 步**
- 先请他两头各问一句，写下答案，再建表。
- 必讲：一个班只属于一门课，一格放得下，所以编号记在班这边。
- 提示：① `courses` 三列里只要编号和名字。 ② `course_id integer NOT NULL REFERENCES courses (id)`。 ③ 班还有周几和位子。
- 四门课都建进 `courses`，编号照旧，后面要用。
- 过关前问：把 `class_id` 写进 `courses`，会怎样？
- 参考答案：一门课只写得下一个班。要写第二个，就得把同一门课再抄一行，或者再加一列。

**第 3 步**
- 只说要求，先请他说中间表“一行代表一个什么”。
- 必讲：一行是“一位老师教一门课”。主键用两列合起来：`PRIMARY KEY (course_id, teacher_id)`。
- 提示：① 一共四位老师：周、吴、郑、小吴，请他用编号 1 到 4。 ② 一行一行拆：英语两行，数学一行，编程两行，物理两行。 ③ 只有两列编号，不写名字。
- 七行是：(1,1)、(1,2)、(2,2)、(3,3)、(3,4)、(4,1)、(4,3)。
- 过关前问：两列各自加 `UNIQUE`，行不行？
- 参考答案：不行，那就成了一门课只能有一位老师，一位老师也只能教一门。要合在一个括号里。

**第 4 步**
- 只说要求，不给写法。
- 必讲：两次都从中间表出发，接上另一头。主讲还是助教，说的是“这位老师在这门课”，所以放中间表：`role text NOT NULL`，只许 `'lead'` 和 `'assistant'`。
- 提示：① 要哪一头的名字，就接哪一张。 ② 改建表语句，加一列和 `CHECK (role IN ('lead', 'assistant'))`，插入的七行也补上，再整个跑一遍。 ③ 编程那门，两位老师各是什么，由他定。
- 最后请他把吴老师从英语里去掉，只用一句 `DELETE`，看中间表剩 6 行，吴老师自己还在。
- 过关前问：把 `role` 放在 `teachers` 里，会出什么事？
- 参考答案：吴老师只能是一种，可他在英语是助教，在数学是主讲。

### 跳过小题的答案（只给 AI 看）

1. 小吴老师也被找出来了，它只是在找字。
2. 班那边，“很多”的那一头。
3. 三张，两边各一张，中间一张。
4. 中间那张。

### 常见错误（只给 AI 看）

- 中间表里又存了一份老师的名字。名字只在 `teachers` 里，要看就接上。
- 中间表没有主键，也没有唯一约束，同一对登记了两遍，一数人就多。
- 名字叫 `course_teacher_mapping_table`。想想这件事本身叫什么，像报名、任课、借出。
- 两个一对多同时接起来再加总，数字翻了倍。先看一行代表什么。

### 讲清楚

1. 需求说“一个订单只有一张优惠券”，你会不会问一句再动手？问什么？
2. 英文试一句：How do you model a many-to-many relationship?

答案要点（只给 AI 看）：

1. 会问以后会不会叠着用。只有一张，就在订单里记一个编号；可能有几张，就要中间表。改起来差很多，问一句很便宜。
2. With a third table that has one row per pair. It holds a foreign key to each side, and anything that belongs to the pair itself, like a role.

### 下一个主题

同一件事只存一处。
