---
name: 记得以前的样子
line: 只改了一格。去年的报表，也变了。
need: 做过“发生了什么，和它是谁”，会写 UPDATE 和事务
time: 约 60 分钟
out: 一张记着从哪天到哪天的老师表，和一份再跑也不会变的去年报表
where: signup-db
checked: 2026-12-30
---
## 讲解

有一封信，信封上写着解放路 12 号。那条街五年前就改名叫银杏街了。

信还是到了。邮递员看了一眼邮戳，又看了一眼街，拐了进去。

他送这一片送了二十年。他知道哪一段叫过什么，叫到哪一年。

### 改一格，改了从前

系统里通常只有一格，写着现在的样子。改了名，`UPDATE` 一下，以前叫什么，就没有了。大多数时候这样很好，寄快递要的是现在的地址。

麻烦出在回头看的时候。报表不是存着的一张纸，是每次现算的。算的时候，去年的钱还是去年的钱，旁边的说明却是今天的说明。

有一家人，去年住河东，今年搬到了河西。通讯录里把地址一改，去年那张“河东河西各收了多少封信”的报表，今天重跑一次，河东少了一截，河西多了一截。去年寄出去的信，一封也没有变。

有人抽屉里留着去年打印的那张。两张一比，来问你，哪一张是对的。

### 记着从哪天到哪天

办法是学邮递员：不擦掉旧的，另起一行，写清楚各管哪一段。原来那行写上“到这天为止”，新的一行写上“从这天开始”。这种做法有个行话，叫 slowly changing dimension 的第二种，SCD type 2，面试里见得到。第一种就是直接改掉。

查的时候，不光对名字，还要对日子：事情发生的那天，落在哪一段里。

```sql
WITH streets (street_id, name, valid_from, valid_to) AS (
  VALUES (7, '解放路', '1980-01-01'::date, '2021-05-01'::date), (7, '银杏街', '2021-05-01', NULL)
), letters (letter, street_id, sent_on) AS (
  VALUES ('外婆的', 7, '2019-02-04'::date), ('银行的', 7, '2021-05-01'), ('昨天的', 7, '2026-12-29')
)
SELECT l.letter, l.sent_on, s.name
FROM letters l JOIN streets s
  ON s.street_id = l.street_id AND l.sent_on >= s.valid_from AND (l.sent_on < s.valid_to OR s.valid_to IS NULL)
ORDER BY l.sent_on;
```

打印出来：

```text
 letter |  sent_on   |  name  
--------+------------+--------
 外婆的 | 2019-02-04 | 解放路
 银行的 | 2021-05-01 | 银杏街
 昨天的 | 2026-12-29 | 银杏街
(3 rows)
```

中间那封，正好是改名那天寄的。它只对上了一行，因为写的是“从这天起，到那天之前”，前面的算，后面的不算。两头都算，这一天就有两个名字，信变成两封，钱也会变成两份。

银杏街那一行，“到哪天”空着，意思是到现在还叫这个。想知道今天叫什么，找空着的那行就行。

### 一天只能有一个样子

所以这张表要守两条规矩：两段不能叠，中间也不能空。叠了，数会变多；空了，那几天的事对不上，数会变少。

两样都能用一句查询去找。它跟谁勤快没有关系，手改过几次以后，几乎一定会有一处写错。每次改完跑一遍，比相信自己便宜。

改的那一下，是两件事：给旧的写上到哪天，再添一行新的。放在一个事务里，中间断了，就当没有改过。

### 是改了，还是写错了

有人来说，这家的地址要改。先问一句：是搬了，还是当初就填错了？

搬了，添一行，从前的留着。填错了，直接改掉那一行，从前的报表也该跟着变，因为它本来就是错的。两种都叫“改一下”，电脑分不出来，得问人。

也不是每一格都值得记。每多记一格，接的时候就多一处要对日子，写漏一次，数就悄悄变多。手机号改了，没有人会去问三月的时候他用哪个号。会拿来分堆、又会回头看的，才记。

### 知道得晚

还有个绕的地方。三月一号搬的，四月才有人告诉你。那就从三月一号开始写，不是从今天。三月那份报表，已经交出去了，再跑会变，而且这次变是对的。交之前说一声，比等人来问好。

邮戳上写的是寄信的日子，信上还有一句：你们那条街，银杏该黄了吧。

## 主题 · 记得以前的样子

### 开始前问

1. 做过“发生了什么，和它是谁”吗？维度表是干什么的？
2. 有没有遇到过，去年的报表今天再跑，数变了？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **去年的报表自己变了**
> 校长手里打印的那张：2025 年北楼 1960，南楼 1040。今天重跑，北楼成了 480，南楼成了 2520。
> 查到上星期有人改过一格：陈老师今年一月从北楼搬到了南楼。
> 验收：2025 年的重跑还是老数；2026 年陈老师的算南楼；以后谁再搬，照着一份写好的步骤做。

人名和钱都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_history'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_history` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_history CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `history`，已经有同名的，就换个名字。今天的文件都放在里面。`history/seed.sql`：

```sql
SET search_path TO lesson_history;
DROP TABLE IF EXISTS signups, teachers, teacher_history;
CREATE TABLE teachers (teacher_id integer PRIMARY KEY, name text NOT NULL, building text NOT NULL);
INSERT INTO teachers VALUES (1, '陈老师', '南楼'), (2, '林老师', '北楼'), (3, '周老师', '南楼');

CREATE TABLE signups (id text PRIMARY KEY, signed_on date NOT NULL, teacher_id integer NOT NULL, fee integer NOT NULL);
INSERT INTO signups VALUES
  ('01', '2025-03-01', 1, 480), ('02', '2025-09-10', 1, 520), ('03', '2025-12-31', 1, 480),
  ('04', '2025-04-02', 2, 480), ('05', '2025-05-06', 3, 1040),
  ('06', '2026-01-05', 1, 480), ('07', '2026-02-11', 1, 520), ('08', '2026-03-03', 2, 480);
```

`history/by_building.sql`，先别改：

```sql
SET search_path TO lesson_history;
SELECT extract(year FROM s.signed_on) AS 年, t.building AS 楼, sum(s.fee) AS 收费
FROM signups s JOIN teachers t USING (teacher_id)
GROUP BY 1, 2 ORDER BY 1, 2;
```

运行：`psql -f history/seed.sql`，再 `psql -f history/by_building.sql`。

### 跳过小题

1. （第 1 步）老师表里只有现在的楼，去年的报表能跑对吗？
2. （第 2 步）一段写“到 1 月 5 日”，下一段写“从 1 月 5 日”，那天的报名会不会算两次？
3. （第 3 步）听说一位老师搬了楼，添了一行。后来才知道是听错了，根本没有搬。怎么改？

### 学完能做到

- 把“现在是什么”改成“从哪天到哪天是什么”，按发生的那天去接。
- 用一句查询找出叠了的和空着的。
- 分清是真的变了，还是当初写错了，各怎么改。

### 不讲

同时记“什么时候发生”和“什么时候知道”、数据库替你拦住叠的（要装扩展）、dbt 的 snapshot、一次改几千行怎么比。

### 依据

[Kimball Group：第二种，添一行](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)、[Postgres：日期和时间](https://www.postgresql.org/docs/current/functions-datetime.html)、[Postgres：lead 和别的窗口函数](https://www.postgresql.org/docs/current/functions-window.html)、[Postgres：事务](https://www.postgresql.org/docs/current/tutorial-transactions.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `by_building.sql`，和校长手里那张比；找出是哪位老师的哪三笔 | 说得出变的是 2025 年陈老师的 1480；报名一行也没有改过 |
| 2 | 新建 `history.sql`：建 `teacher_history`，把陈老师写成两段，再按发生的那天去接 | 2025 年北楼 1960、南楼 1040；2026 年北楼 480、南楼 1000 |
| 3 | 新建 `move.sql`：林老师四月一号搬去南楼；再写一句查有没有叠、有没有空 | 林老师两段；`signed_on` 是三月三号的还算北楼；检查出来是 0 行；故意写叠一次，它找得出来 |
| 4 | 写给校长的三句话和一份搬楼的步骤，答一条审查意见 | 步骤别人照着做得出来；第一条就是问“搬了，还是填错了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 打出来四行：2025 南楼 2520、北楼 480；2026 南楼 1000、北楼 480。两栋楼谁在前，各台电脑可能不一样。
- 提示：① 2025 年一共 3000，两张都是 3000。总数没变，说明什么？ ② 哪位老师的加起来是 1480？
- 必讲：报名没有动过，动的是旁边那张说明。报表是每次现算的，说明一变，从前也跟着变。
- 过关前问：把去年的报表存成一份 PDF，不就不会变了？
- 参考答案：那张不会变了，可是明天校长问“2025 年北楼每个月”，又要现算，又对不上。

**第 2 步**
- 只说要求：`teacher_history` 有老师的号、楼、`valid_from`、`valid_to`，现在那一段的 `valid_to` 空着。陈老师 2026-01-01 搬的。
- 开头那段从哪天写起？从最早可能有报名的那天，这里写 `2020-01-01`。写得太晚，早先的报名会对不上。
- 提示：① 接的时候写三个条件：同一个号，不早于 `valid_from`，早于 `valid_to` 或者 `valid_to` 是空的。 ② 12 月 31 号那笔算哪边？1 月 1 号的呢？ ③ 用 `LEFT JOIN`，对不上的露出来。
- 接完数一遍，还是 8 行，总数 4480，才算。
- 过关前问：为什么写“早于”，不写“不晚于”？
- 参考答案：两段共用一个日子，前一段到它之前，后一段从它开始，正好一天归一边。两边都算，那天的报名就成了两行。

**第 3 步**
- 只说要求：`move.sql` 里两句，在一个事务里。先给林老师现在那段写上 `valid_to`，再添一行南楼。
- 检查那句：用 `lead(valid_from) OVER (PARTITION BY teacher_id ORDER BY valid_from)` 拿到下一段从哪天开始，和这一段的 `valid_to` 比，不一样就是叠了或者空了。没见过，直接给，说清楚：`lead` 是往下看一行，`PARTITION BY` 是只在同一位老师里看。
- 请他故意把新的那行写成三月一号，跑检查，看它找出来，再改回去。
- 提示：① 最后一段没有下一行，`lead` 是空的，`valid_to` 也该是空的。 ② 空的和空的，用 `=` 比不出来，用 `IS DISTINCT FROM`。
- 过关前问：两个人同时改同一位老师，会怎样？
- 参考答案：可能都给旧的写上了日子，又各添了一行，两段叠在一起。检查找得出来。真的常改，要让数据库来拦。

**第 4 步**
- 给校长的三句话，不用我们的词：哪张是对的；为什么会变；以后还会不会。
- 搬楼的步骤，至少四条：先问是搬了还是填错了；问清哪天搬的；照 `move.sql` 改；跑检查，再看一眼去年的数有没有动。
- 审查意见：“直接在报名那张表里，每行多写一格当时的楼，不是更简单？”请他回。
- 提示：① 发现当初填错了，要改几行？ ② 明年要按老师的职称分，再加一格？
- 过关前问：他的办法，什么时候反而好？
- 参考答案：只有一两格、不会再改的，写在事情那一行里很省事，例如当时收的价钱，本来就该写在那儿。楼会填错、会改，还不止一张报表要用，放在旁边，记着日子。

### 跳过小题的答案（只给 AI 看）

1. 不能。它会按现在的楼，重新分从前的钱。
2. 要看怎么写条件。“从这天起，到那天之前”，就只算一次。
3. 多添的那行去掉，旧的那行“到哪天”改回空着。没有发生过的事，不用留。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`history.sql`：

```sql
SET search_path TO lesson_history;
DROP TABLE IF EXISTS teacher_history;
CREATE TABLE teacher_history (
  teacher_id integer NOT NULL REFERENCES teachers, building text NOT NULL,
  valid_from date NOT NULL, valid_to date,
  PRIMARY KEY (teacher_id, valid_from), CHECK (valid_to > valid_from)
);
COMMENT ON TABLE teacher_history IS '一行：一位老师在一栋楼的一段日子。从 valid_from 起，到 valid_to 之前';
INSERT INTO teacher_history VALUES
  (1, '北楼', '2020-01-01', '2026-01-01'), (1, '南楼', '2026-01-01', NULL),
  (2, '北楼', '2020-01-01', NULL), (3, '南楼', '2020-01-01', NULL);

SELECT extract(year FROM s.signed_on) AS 年, h.building AS 楼, sum(s.fee) AS 收费, count(*) AS 几条
FROM signups s LEFT JOIN teacher_history h
  ON h.teacher_id = s.teacher_id AND s.signed_on >= h.valid_from
  AND (s.signed_on < h.valid_to OR h.valid_to IS NULL)
GROUP BY 1, 2 ORDER BY 1, 3;
```

`move.sql`：

```sql
SET search_path TO lesson_history;
BEGIN;
UPDATE teacher_history SET valid_to = '2026-04-01' WHERE teacher_id = 2 AND valid_to IS NULL;
INSERT INTO teacher_history VALUES (2, '南楼', '2026-04-01', NULL);
COMMIT;

SELECT * FROM (
  SELECT *, lead(valid_from) OVER (PARTITION BY teacher_id ORDER BY valid_from) AS next_from
  FROM teacher_history
) AS spans
WHERE valid_to IS DISTINCT FROM next_from;
```

原来的 `teachers` 还留着，写现在的样子。现在的楼也可以不存在那里，从 `valid_to IS NULL` 的那行拿。两边都写，就要一起改。

### 常见错误（只给 AI 看）

- 用 `BETWEEN` 去接，两头都算，搬的那天算两次。
- `valid_to` 写成 `9999-12-31`，有的地方又写空的。选一种，全表一样。
- 从今天开始写新的一段，其实上个月就搬了。
- 每一格都记历史，手机号改一次也添一行，表长得很快，没有人看。

### 讲清楚

1. 校长拿着两张纸问：去年到底是多少？你怎么说？
2. 英文试一句：Why did last year's report change when nobody touched last year's data?

答案要点（只给 AI 看）：

1. 去年打印的那张是对的，北楼 1960。今天的变了，是因为陈老师今年搬了楼，系统拿现在的楼去分去年的钱。已经改成按当时在哪栋楼算，再跑就和您手里的一样。
2. The sign-ups didn't change, but the teacher's building did, and the report always used the current one. We now keep a row for each period and join on the date of the sign-up.

### 下一个主题

迟到的数：昨天的报名，今天才来。
