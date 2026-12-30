---
name: 发生了什么，和它是谁
line: 八张报表，八种“北楼”。都是抄来的。
need: 做过“一行说的是什么”，会用 JOIN 和 GROUP BY
time: 约 60 分钟
out: 一张记事情的表，三张说明它的表，和三句长得一样的查询
where: signup-db
checked: 2026-12-30
---
## 讲解

上公交车，刷卡，嘀一声。

机器记下的一行很短：哪张卡，哪一站，几点几分，两块钱。没有写这张卡是学生卡，没有写这一站以前叫棉纺厂，也没有写那天下雨，是个星期一。

那些事另有人记着。机器只管嘀。

### 两种表

把数拿来问问题的时候，差不多总能分成两种。

一种记发生了什么。一次刷卡，一次报名，一笔付款。它一天天往下长，很长，每一行却很瘦：几个号，几个数。这叫 fact table，事实表。

另一种说它们是谁。每张卡是谁的，每一站在哪个区，每一天是星期几、放不放假。它不怎么长，但是很宽，什么都写在上面。这叫 dimension table，维度表。

事实在中间，维度围在旁边，画出来像一颗星，所以叫 star schema，星形。名字不用记，记得哪种话写在哪边就行：**会拿来加的，写在事实里；拿来分堆的、拿来挑的，写在维度里。**

### 为什么不都写在一张里

全写在一行里，也能用，查起来还省事。毛病在后来。

棉纺厂改名叫棉花里的那天，有三百万行要改。漏改一半，报表上就多出一站。再往后，做报表的人各写各的，有人写“学生卡”，有人写“学生”，每张报表开头都有一段一样又不太一样的 `CASE WHEN`。

分开以后，站名只写在一个地方，改一行，所有的报表一起变。

拿四次刷卡看看，问“每个区收了多少”：

```sql
WITH taps (stop_id, fare) AS (
  VALUES (17, 2.00), (17, 1.00), (40, 2.50), (99, 2.00)
), stops (stop_id, name, district) AS (
  VALUES (17, '棉花里', '东区'), (40, '南门', '西区'), (0, '不知道', '不知道')
)
SELECT coalesce(s.district, '没对上') AS district, sum(t.fare) AS fares
FROM taps t LEFT JOIN stops s USING (stop_id)
GROUP BY 1 ORDER BY 2 DESC;
```

打印出来：

```text
 district | fares 
----------+-------
 东区     |  3.00
 西区     |  2.50
 没对上   |  2.00
(3 rows)
```

`coalesce` 是给空的填一句话，前面没有，就用后面的。

换一个问法，每一站收了多少，只要把 `district` 换成 `name`，别的一个字不动。学生坐了多少次，就再接一张卡的表。每个问题都长一个样：从事实出发，接上要用的维度，分堆，加起来。

### 对不上的，也给它一行

99 号站，说明的那张表里没有。也许是新开的，还没来得及登记。用 `JOIN`，这两块钱就不见了，总数悄悄变小。

一个老办法，是在维度表里先放好一行，号是 0，名字就叫“不知道”。放事实的时候，对不上的，都指到这一行去。报表上就会老老实实多出一格“不知道”，两块。有人看见它，才会去问。

### 日子，也是一张表

日期看着用不着表，函数都会算，星期几、第几月。可是哪天放假，哪天开始算春季，函数不知道。

所以常见的做法是把日子也写成一张，一天一行，几十年也就一万多行。放不放假，属于哪个学期，写一次。还有个白捡的好处：没有人坐车的那天，在事实里没有，在日子这张表里有，从它出发去接，空的那天就露出来了。

### 不用急着分

分开也有代价：多了几张表要管，新来的人得先看一眼图，才知道去哪儿找。表很小，报表只有一张，一个人看，全写在一起挺好。等到第二张报表也要写同样的 `CASE WHEN`，第三个人问“你们的东区怎么和我的不一样”，就到时候了。

车到了棉花里，报站的还是老录音：前方到站，棉纺厂。没有人坐过站。

## 主题 · 发生了什么，和它是谁

### 开始前问

1. 做过“一行说的是什么”吗？
2. 有没有见过两张报表，同一个词，分出来的堆不一样？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **每张报表的“春季”都不一样**
> 报名放在一张宽表 `signups_wide` 里，教室和楼是老师自己填的。现在有八张报表，每张开头都有一段自己写的 `CASE WHEN`，有人把二月算春季，有人不算。
> 验收：楼、学期、科目，各只在一个地方说一次；三个问题，每楼、每学期、每科各收多少，查询长得一样；总数和宽表一分不差。

人名和钱都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_star'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_star` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_star CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `star`，已经有同名的，就换个名字。今天的文件都放在里面。`star/seed.sql`：

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS signups_wide CASCADE;
CREATE TABLE signups_wide (id text PRIMARY KEY, signed_on date NOT NULL, student text, subject text, room text, building text, fee integer);
INSERT INTO signups_wide VALUES
  ('01', '2026-01-10', '小林', '英语', 'NA', '北楼', 480),
  ('02', '2026-02-20', '阿雅', '数学', 'SB', '南楼', 520),
  ('03', '2026-03-05', '小周', '编程', 'SB', '南楼 ', 1200),
  ('04', '2026-03-21', '小北', '英语', 'NA', '北 楼', 480),
  ('05', '2026-05-02', '阿青', '数学', 'SA', '南楼', 520),
  ('06', '2026-08-30', '小满', '编程', 'NA', '北楼A', 1200),
  ('07', '2026-09-01', '老郑', '英语', 'SA', '南楼', 480),
  ('08', '2026-09-15', '阿木', '数学', 'SC', '新楼', 560),
  ('09', '2026-10-11', '小鱼', '编程', 'SB', '南楼', 1200),
  ('10', '2026-11-02', '阿真', '英语', 'NA', '北楼', 480);
```

`star/building.sql` 是其中一张报表，先别改：

```sql
SET search_path TO lesson_star;
SELECT building AS 楼, sum(fee) AS 收费 FROM signups_wide GROUP BY building ORDER BY building;
```

运行：`psql -f star/seed.sql`，再 `psql -f star/building.sql`。

学校定过的话，写在通告里：NA 在北楼，SA、SB 在南楼；二月到七月是春季，八月到次年一月是秋季。SC 是九月新开的，在哪栋楼，通告里没写。

### 跳过小题

1. （第 1 步）收了多少钱，和在哪栋楼，哪个写在事实里，哪个写在维度里？
2. （第 3 步）维度表里没有 SC 这间，用 `JOIN` 接，那条报名会怎样？
3. （第 3 步）三月七号一笔报名也没有，报表上要写 0。从报名那张事实出发去接，还是从日子那张？

### 学完能做到

- 把一张宽表拆成事实和维度，说得出哪一格去哪边。
- 对不上的，指到“不知道”那一行，不让它消失。
- 用同一个样子的查询，回答好几个问题。

### 不讲

维度变了以后，以前的数怎么算；好几张事实表共用维度；代理键怎么生成；雪花形。

### 依据

[Kimball Group：事实表](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/facts-for-measurement/)、[Kimball Group：维度表](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/dimensions-for-context/)、[Kimball Group：日子的那张表](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/calendar-date-dimension/)、[Postgres：generate_series](https://www.postgresql.org/docs/current/functions-srf.html)、[Postgres：CASE](https://www.postgresql.org/docs/current/functions-conditional.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `building.sql`，数一数分出几栋楼；把宽表的七列分成两边，在纸上画出来 | 六栋；中间一张事实，旁边三张：日子、教室、科目；说得出为什么学生先不单放一张 |
| 2 | 新建 `dims.sql`，建三张维度，各带一行“不知道” | 教室 4 行，SC 不在里面；日子 366 行，一月是秋季，二月是春季 |
| 3 | 新建 `fact.sql`，把报名放进去，SC 指到“不知道”；三个问题各查一次 | 北楼 2640，南楼 3920，不知道 560；三次的总数都是 7120 |
| 4 | 写修改说明，答一条审查意见；再把 SC 补上，不动事实里的钱 | 补完以后，“不知道”那一格没有了，总数还是 7120 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 打出来六行：`北 楼`、`北楼`、`北楼A`、`南楼`、`南楼 `、`新楼`，排的次序各台电脑可能不一样。`南楼` 和 `南楼 ` 看着一样，后面一个有空格。
- 请他一列一列地分：哪些会拿来加，哪些拿来分堆。
- 提示：① 只有一列是拿来加的。 ② 教室和楼，是一件事还是两件事？知道了教室，就知道楼。
- 学生先留个名字在事实里，因为今天没有人按学生问，要放也得先有靠得住的号。
- 过关前问：要是用 `trim` 把空格去掉，这张报表就好了吗？
- 参考答案：只好了一行。`北楼A` 去不掉，而且另外七张报表里还是老样子。楼不该由填表的人写，该由教室决定。

**第 2 步**
- 只说要求：`dim_room`、`dim_subject`、`dim_date`。前两张各有一个数字的号，0 号是“不知道”。学期、星期几、是不是周末，写在日子里。
- 提示：① 日子用 `generate_series('2026-01-01'::date, '2026-12-31', '1 day')`。 ② 学期照通告：`CASE WHEN extract(month FROM day) BETWEEN 2 AND 7 THEN '春季' ELSE '秋季' END`。全世界只有这一处写它。 ③ `extract(isodow FROM day)`，星期一是 1，星期天是 7。
- 2026 年有 365 天，加上一行“不知道”，是 366 行。“不知道”的那天，日期空着。
- 过关前问：一月算秋季，看着别扭，要不要改？
- 参考答案：通告是这么说的，不由写代码的人改。真要改，改这一行，八张报表一起变。

**第 3 步**
- 只说要求：`fact_signup`，一行是一次报名，有三个号、一个钱，再留着原来的报名号和学生名字。教室按 `room` 去找，不看 `building`。找不到的，填 0。
- 提示：① `LEFT JOIN dim_room r ON r.code = w.room`，再 `coalesce(r.room_id, 0)`。 ② 三个号都写 `REFERENCES`，放错的，数据库不让进。 ③ 三个问题只换两个词：接哪张，按哪列。
- 学期：春季 2720，秋季 4400。科目：英语 1920，数学 1600，编程 3600。
- 过关前问：“不知道”那 560 元，老师看了会不会嫌难看？
- 参考答案：会来问，这正是要的。写成“新楼”是填表的人说的，通告没说；藏起来，总数就少 560。

**第 4 步**
- 假装问到了：SC 在南楼。请他在 `dim_room` 里添一行，再把那条报名重新指过去。南楼变成 4480。
- 提示：① 先 `INSERT`，再 `UPDATE fact_signup`，条件从宽表里找 `room = 'SC'` 的。 ② 两句放在一个事务里。
- 修改说明，三五句：楼、学期、科目现在各在哪里说；六栋变成几栋；SC 原来放在哪，后来怎么补的；总数没有变。
- 审查意见：“多了三张表，查一次要接三次，慢不慢？原来一张表多省事。”请他回。
- 提示：① 一次要接三张吗？ ② 改一次学期，原来要改几处？
- 过关前问：什么时候他是对的？
- 参考答案：报表只有一张、不会再改的时候。这里有八张，已经两种春季了。一般一个问题只接一两张，维度又都很小。真慢了，先量，再说。

### 跳过小题的答案（只给 AI 看）

1. 钱在事实里，拿来加；楼在维度里，拿来分堆。
2. 没了，总数变小，不出声。要指到“不知道”那一行。
3. 从日子那张。事实里没有那天的行，从它出发，那天就不出来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`dims.sql`：

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS fact_signup, dim_room, dim_subject, dim_date;

CREATE TABLE dim_room (room_id integer PRIMARY KEY, code text UNIQUE, building text NOT NULL);
INSERT INTO dim_room VALUES (0, NULL, '不知道'), (1, 'NA', '北楼'), (2, 'SA', '南楼'), (3, 'SB', '南楼');

CREATE TABLE dim_subject (subject_id integer PRIMARY KEY, name text NOT NULL UNIQUE);
INSERT INTO dim_subject VALUES (0, '不知道'), (1, '英语'), (2, '数学'), (3, '编程');

CREATE TABLE dim_date (date_id integer PRIMARY KEY, day date UNIQUE, term text NOT NULL, weekend boolean);
INSERT INTO dim_date VALUES (0, NULL, '不知道', NULL);
INSERT INTO dim_date
SELECT to_char(day, 'YYYYMMDD')::integer, day,
  CASE WHEN extract(month FROM day) BETWEEN 2 AND 7 THEN '春季' ELSE '秋季' END,
  extract(isodow FROM day) IN (6, 7)
FROM (SELECT generate_series('2026-01-01'::date, '2026-12-31', '1 day')::date AS day) AS days;
```

`fact.sql`：

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup (
  id text PRIMARY KEY, student text NOT NULL,
  date_id integer NOT NULL REFERENCES dim_date, room_id integer NOT NULL REFERENCES dim_room,
  subject_id integer NOT NULL REFERENCES dim_subject, fee integer NOT NULL
);
COMMENT ON TABLE fact_signup IS '一行：一次报名';
INSERT INTO fact_signup
SELECT w.id, w.student, coalesce(d.date_id, 0), coalesce(r.room_id, 0), coalesce(s.subject_id, 0), w.fee
FROM signups_wide w
LEFT JOIN dim_date d ON d.day = w.signed_on
LEFT JOIN dim_room r ON r.code = w.room
LEFT JOIN dim_subject s ON s.name = w.subject;

SELECT r.building, sum(f.fee) FROM fact_signup f JOIN dim_room r USING (room_id) GROUP BY 1 ORDER BY 2;
SELECT d.term, sum(f.fee) FROM fact_signup f JOIN dim_date d USING (date_id) GROUP BY 1 ORDER BY 2;
SELECT s.name, sum(f.fee) FROM fact_signup f JOIN dim_subject s USING (subject_id) GROUP BY 1 ORDER BY 2;
SELECT (SELECT sum(fee) FROM fact_signup) AS 事实, (SELECT sum(fee) FROM signups_wide) AS 宽表;
```

第 4 步补 SC：

```sql
SET search_path TO lesson_star;
BEGIN;
INSERT INTO dim_room VALUES (4, 'SC', '南楼');
UPDATE fact_signup f SET room_id = 4 FROM signups_wide w WHERE w.id = f.id AND w.room = 'SC';
COMMIT;
SELECT r.building, sum(f.fee) FROM fact_signup f JOIN dim_room r USING (room_id) GROUP BY 1 ORDER BY 2;
```

### 常见错误（只给 AI 看）

- 把钱写进维度里，例如学生表里存着“累计交了多少”。它天天要改。
- 一个维度里同一间教室有两行，一接，钱就加重了。每张维度的号和代码都要唯一。
- 对不上的用 `JOIN` 丢掉，还说“脏数据，不要了”。
- 事实里又抄一份楼的名字，“查起来方便”。两边迟早不一样。

### 讲清楚

1. 老师问：以后学期改成三个，要改多少地方？你怎么答？
2. 英文试一句：What goes in a fact table, and what goes in a dimension table?

答案要点（只给 AI 看）：

1. 改一处，日子那张表里学期这一列，八张报表跟着变。改之前要问清楚，以前的数也按新的分，还是只从今年开始。
2. The fact table records what happened, with IDs and numbers I can add up. Dimension tables describe who, where and when, and those are the columns I group and filter by.

### 下一个主题

老师从北楼搬到南楼，去年的数也跟着搬了：怎么记得以前的样子。
