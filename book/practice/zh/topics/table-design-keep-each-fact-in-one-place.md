---
name: 同一件事只存一处
line: 教室改了。改了三行，漏了第四行。
need: 会写外键、JOIN 和 INSERT
time: 约 45 分钟
out: 一张会打架的大表，拆成几张说法一致的小表
where: signup-db
checked: 2026-12-30
---
## 讲解

楼下的团购群，群主用一张大表记账。每单一行：谁，几栋，电话，买了什么，单价，几份。

三月，林姐从 2 栋搬到了 7 栋。群主把最近那行改成 7 栋，前面的懒得动。四月送鸡蛋的人按表找地址，一半送到了 7 栋，一半送到了 2 栋。住在 2 栋的新邻居什么也没说，收下了。

表里两个地址，数据库分不清哪个是真的。它们都是林姐，都写得清清楚楚。

### 抄了几遍，就得改几遍

麻烦的根子在于：“林姐住几栋”是一件事，表里却写了八遍。

这样的表，三个时候会出毛病：

- **改的时候**，漏掉一行，同一件事就有了两个说法。
- **添的时候**，新邻居进群了，还没下单，没有一行可以写他的地址。
- **删的时候**，取消了王叔唯一的一单，他的电话也跟着没了。

都不是谁粗心，是这张表逼着人每次都得记得所有地方。

### 问一句：这件事，是由谁决定的

办法是一列一列地问：知道了什么，就一定知道它？

知道了是哪位邻居，就知道住几栋、电话多少，跟这次买什么没关系。知道了是哪样东西，就知道叫什么、现在卖多少。只有“这一单”才说得清的，是谁、买了什么、几份。

由谁决定，就放到谁那里去：

```sql
CREATE TABLE neighbours (
  id integer PRIMARY KEY,
  name text NOT NULL,
  building integer NOT NULL,
  phone text
);

CREATE TABLE goods (
  id integer PRIMARY KEY,
  name text NOT NULL UNIQUE,
  price numeric(6, 2) NOT NULL
);

CREATE TABLE orders (
  id integer PRIMARY KEY,
  neighbour_id integer NOT NULL REFERENCES neighbours (id),
  good_id integer NOT NULL REFERENCES goods (id),
  quantity integer NOT NULL,
  unit_price numeric(6, 2) NOT NULL
);
```

林姐搬家，改 `neighbours` 里的一行，所有的单子跟着对。新邻居先登记，不下单也行。删掉一单，人还在。

书上管这叫规范化（normalisation），有第一、第二、第三范式。名字先放着，平时好用的就是上面那一句。

### 咦，价钱怎么写了两遍

眼尖的会发现，`goods` 里有价钱，`orders` 里又有一个单价。刚说完只存一处，这就两处了。

看着像同一件事，其实是两件。一件是“鸡蛋现在卖多少”，它会变。另一件是“林姐三月那单，每盒收了多少”，那天就定了，以后永远是这个数。

要是单子里不存，只去查现在的价，五月鸡蛋涨价，三月的账就跟着一起涨。群主会发现三月多收了一大笔钱，可是找不到在哪里。

所以判断要不要多存一份，看的不是字一样不一样，是**一边改了，另一边该不该跟着改**。该跟着改的，是同一件事，存一处。不该跟着改的，是当时的记录，要留下来。寄出去的地址、合同上的名字、成交的价钱，都是后一种。

### 算得出来的，先别存

一单多少钱，是单价乘份数，用的时候算。存成一列，改了份数忘了改它，又是两个说法。

有些数确实会存下来，比如帖子的点赞数，每次都现数，太慢。那是有意欠的一笔债，欠之前先讲好三件事：哪边说了算，谁负责更新，对不上的时候怎么重算。一上来就欠的，多半说不出这三句。

想看原来那张大表的样子，也不用真的存一张。查的时候接起来，或者给这句查询起个名字，叫视图（view），看着像一张表，里面一行也没存，每次都是现去原来的地方取。

### 也别拆过了头

拆到最后，会有人想把“几栋”也拆成一张表，把周几也拆成一张表。问问它：楼自己有没有别的事要记？有，比如每栋的收货点，那就拆。只有一个数字，就让它待在那里。

| 两处写着一样的 | 一边改了，另一边 | 怎么办 |
|---|---|---|
| 林姐的楼号，写在每一单里 | 该跟着改 | 只留在邻居那里 |
| 鸡蛋的单价，写在每一单里 | 不该改 | 留着，那是当时的价 |
| 一单的总价 | 该跟着改 | 用的时候算 |

## 主题 · 同一件事只存一处

### 开始前问

1. 你的联系人里，有没有同一个人存了两遍，电话还不一样？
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

新建 `flat.sql`，开头是上面那一段，接着这一段。它像是从电子表格里导出来的，什么都在一张表里：

```sql
CREATE TABLE flat (
  id integer PRIMARY KEY,
  student text NOT NULL,
  email text NOT NULL,
  course text NOT NULL,
  room text NOT NULL,
  price numeric(8, 2) NOT NULL,
  people integer NOT NULL
);

INSERT INTO flat VALUES
  (1, '小林',   'lin@example.com',  '英语', 'A1', 80, 1),
  (2, '王小周', 'zhou@example.com', '英语', 'A1', 80, 2),
  (3, '陈晨',   'chen@example.com', '英语', 'A2', 80, 1),
  (4, '小林',   'lin@example.com',  '数学', 'B2', 90, 2),
  (5, '陈晨',   'chen@example.com', '数学', 'B2', 90, 1),
  (6, '林小林', 'lin@example.com',  '编程', 'B2', 120, 1);
```

### 跳过小题

1. （第 1 步）同一门课写了两个教室，数据库会报错吗？
2. （第 2 步）怎么决定“教室”该放在哪张表？
3. （第 3 步）报名里存一份当时的价钱，算不算重复？
4. （第 4 步）“还剩几个位子”，要不要存成一列？

### 学完能做到

- 在一张大表里找出写了好几遍的事，和已经打架的地方。
- 按“由谁决定”把列分到几张表里，数据搬过去，一条不少。
- 分得清重复和当时的记录，说得出为什么成交价要留一份。

### 不讲

范式的正式定义、为了快有意多存一份、在有人用着的系统上怎么搬。

### 依据

[Postgres：外键](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK)、[Postgres：把查询的结果插进表里](https://www.postgresql.org/docs/current/dml-insert.html)、[Postgres：视图](https://www.postgresql.org/docs/current/tutorial-views.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用两句查询找出打架的地方：哪门课有不止一个教室，哪个邮箱有不止一个名字；再试着加一门还没人报的物理 | 英语有 2 个教室；`lin@example.com` 有 2 个名字；说得出物理为什么加不进这张表 |
| 2 | 每一列问一句“由谁决定”，分成学生、课、报名三张；先问清打架的听谁的，再把数据搬过去 | 学生 3 行，课 3 行，报名 6 行；物理加得进来了 |
| 3 | 英语换到 C1，只改一行，三条报名都对；再把英语涨到 95，看以前三条收的是多少 | 英语的三条报名接出来都是 C1，收的还是 80 |
| 4 | 建一个视图 `signup_list`，样子和原来那张大表一样；再说出“还剩几个”该不该存 | 视图查出 6 行；改了学生的名字，视图里跟着变；说得出视图里存了几行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不拆，先看它已经坏成什么样。
- 必讲：`count(DISTINCT room)` 数的是有几种不同的教室。数据库不知道“一门课一个教室”是规矩，所以不报错。
- 提示：① 按课分组，`HAVING count(DISTINCT room) > 1`。 ② 按邮箱再来一次，数名字。 ③ 加物理的时候，`student` 那格填什么？
- 过关前问：英语到底在 A1 还是 A2，看表看得出来吗？
- 参考答案：看不出，两条都说得很肯定。只能去问人。写了两行 A1，也不代表它对。

**第 2 步**
- 先请他分：学生、邮箱由谁决定？教室、价钱呢？人数呢？
- 打架的两处，练习里这样定：英语是 A1；`lin@example.com` 叫小林。请他说出，这是问来的，不是猜的。
- 三张表：`students (id, name, email)`、`courses (id, name, room, price)`、`signups (id, student_id, course_id, people, unit_price)`。邮箱和课名加 `UNIQUE`，两个外键。编号用 `GENERATED ALWAYS AS IDENTITY`。
- 必讲：学生可以这样搬：`INSERT INTO students (name, email) SELECT DISTINCT ON (email) student, email FROM flat ORDER BY email, id;`。`DISTINCT ON (email)` 是每个邮箱只留排在最前面的一行，正好是 1 号的“小林”。
- 提示：① 先在 `flat` 里把打架的改好，再搬。 ② 课用 `SELECT DISTINCT course, room, price`。 ③ 报名从 `flat` 出发，用邮箱接学生，用课名接课，把编号填进去；当时的价钱写进 `unit_price`。
- 搬完马上数：报名还是 6 行，人数加起来还是 8。对不上，就是接丢了或者接多了。
- 物理：`INSERT INTO courses (name, room, price) VALUES ('物理', 'B1', 90);`。
- 过关前问：教室要不要自己一张表？
- 参考答案：眼下只有一个名字，先当一列。以后要记教室坐得下几个人、谁在用，再拆。

**第 3 步**
- 先请他猜，改了 `courses` 里的价钱，以前三条报名收的钱变不变。
- 必讲：教室是同一件事，该跟着变，所以只存在课那里。成交价是那一天的记录，不该变，所以报名里留一份。
- 提示：① 两句 `UPDATE`，各改 1 行。 ② 查的时候，教室从 `courses` 取，收的钱从 `signups` 取。 ③ 两个价钱都打出来，一个 95，一个 80。
- 过关前问：报名确认信里的教室，要不要也留一份当时的？
- 参考答案：看拿它做什么。学生要去的是现在的教室，查现在的。要是有人来说“你们信上写的是 A1”，那得留着寄出去的那封信。

**第 4 步**
- 先讲：视图是给一句查询起个名字，里面不存数据，每次都现取。
- 必讲：`CREATE VIEW signup_list AS SELECT …`，用两个 `JOIN` 把名字、邮箱、课名、教室都接回来。
- 提示：① 写成普通的 `SELECT`，跑对了，前面再加一行 `CREATE VIEW … AS`。 ② 改名字用 `UPDATE students …`。 ③ 再查一次视图，不用重建。
- 过关前问：存一列“还剩几个”，什么时候值得？
- 参考答案：现算又准又够快，就不存。真存了，要说好名单和这一列谁说了算、谁来更新、怎么重算。为了抢位子而存的那种，扣减要和报名放在同一个事务里。

### 跳过小题的答案（只给 AI 看）

1. 不会，它不知道一门课只该有一个教室。
2. 问由谁决定。知道是哪门课就知道教室，所以放在课那张。
3. 不算，那是当时的记录，课以后涨价，它不该跟着变。
4. 先不存，用总位子减去报了的人数。存了就要保证两边一起改。

### 常见错误（只给 AI 看）

- 用 `DISTINCT` 搬完，不去数行，课变成了 4 行，因为英语有两种教室。先解决打架，再搬。
- 拿名字当对得上的依据，两个同名的人就合成了一个。
- 把成交价也删了，说是重复。以后课一涨价，旧账全变。
- 拆成十几张，每次查都要接七次。没有自己的事要记的，就留在原处。

### 讲清楚

1. 同事说：“订单里存了商品价钱，商品表里也有，重复了，删一个吧。”你怎么回他？
2. 英文试一句：When is it fine to store the same value twice?

答案要点（只给 AI 看）：

1. 问他，商品涨价以后，旧订单该不该跟着变。不该。所以一个是现在的标价，一个是成交那天的价，是两件事，都要留。
2. When it's really a different fact, like the price on the day of the sale, or when I copy it for speed and I know which copy is right and how to rebuild the other.

### 下一个主题

真删还是标记删除。
