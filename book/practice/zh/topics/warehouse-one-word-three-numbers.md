---
name: 同一个词，三个数
line: 三月有几个人报名？九个，六个，七个。都对。
need: 做过“一行说的是什么”，会用 WHERE、count 和 DISTINCT
time: 约 50 分钟
out: 三个各有名字的数，和一张从九走到七的对账单
where: signup-db
checked: 2026-12-30
---
## 讲解

四个人去吃火锅，点菜的时候，有人说，微辣就行。

锅端上来，一个四川的说，这不辣。一个广东的喝了三杯水。第三个说，微辣不就是这样吗，哪样。

店里确实有一把勺子，微辣是一勺，中辣是三勺。墙上没有写。

### 都对，所以才麻烦

开会的时候，三个人报三个数，最省心的情形是有人算错了。改过来就行。

更常见的是谁也没有错。这种会开完了，各人回去再查一遍，还是原来的数，下星期接着开。

做宣传的数的是这个月点了“报名”的，财务数的是这个月收到钱的，老师数的是月底坐在教室里的。三个数都用得着，也都算得很仔细，只是都叫“报名人数”。

于是会上花了四十分钟，讨论谁的系统有毛病。

### 一个数，要说清几件事

一个词要变成一个数，中间有几件事得先定下来，平常没有人说出口：

- **数的是什么。** 是人，还是次数。一个人报两科，是一个，还是两个。
- **按哪个日子。** 报名那天，付钱那天，还是开始上课那天。二月底报、三月初付的，算哪个月。
- **谁不算。** 退掉的，没付钱的，自己人试着点的。
- **什么时候看。** 三月三十一号看，还是今天看。四月才退的，三月里算不算在。

最后一条最容易漏。今天去查三月，四月退掉的那位已经不在了，数就比当时少一个。

拿火锅店的单子试一试，同一天，问“来了多少”：

```sql
WITH tables (table_no, people, sat_at, paid_at, left_without_eating) AS (
  VALUES (1, 4, '18:00'::time, '19:40'::time, false),
         (2, 2, '18:30', NULL, true),
         (3, 6, '20:30', '22:10', false)
)
SELECT count(*) AS 开了几桌,
  sum(people) AS 坐下几位,
  sum(people) FILTER (WHERE NOT left_without_eating) AS 吃了几位,
  count(*) FILTER (WHERE paid_at < '22:00') AS 十点前结了几桌
FROM tables;
```

打印出来：

```text
 开了几桌 | 坐下几位 | 吃了几位 | 十点前结了几桌 
----------+----------+----------+----------------
        3 |       12 |       10 |              1
(1 row)
```

`FILTER` 是只数符合的，一句里可以数出好几种。四个数，每个都能回答“今天生意怎么样”，也都能吵起来。

### 各起各的名字

不说明白，别人就会照自己的意思补上，补得很自然，自己也不知道补过。

所以不要去争哪个才是真的“报名人数”。让每一个都有自己的名字，名字里就说得出差在哪：三月新报名，三月收到款的，三月底在读的。长一点，不好听，但是没有人会再拿错。

然后每个名字写一句话，说清上面那几件事，放在大家都会去看的地方，最好就写在算它的那段代码旁边。代码只写一份，八张报表都来拿，不许各抄各的。

说明里最好再写一句，这个数不能拿来干什么。月底在读的人数，不能拿去乘学费，有人报了两科。

中途改了数法，也要写。去年按报名那天数，今年改成按付钱那天，图上会凭空多出一个台阶，看的人还以为是生意变了。

写的时候一定会碰到说不准的。没付钱的算不算在读？写代码的人不要自己定，去问，写上是谁定的，哪天定的。

### 从二十走到十七

就算名字分开了，还是会有人问，怎么从二十变成十七。最能让人放心的，不是解释，是一步一步走过去：二十条新报名，减去当月退掉的四条，加上早就报了、还在的两条，再把报了两科的那位并成一个人，到十七。

每一步都指得出是谁。走得通，两个数就都是真的。走不通，差的那一个，多半就是真有毛病的地方。

那天后来又来了一个人，没动筷子，只喝了两碗汤。结账的时候，店家问，几位。我们互相看了看。

## 主题 · 同一个词，三个数

### 开始前问

1. 做过“一行说的是什么”吗？
2. 你们那里，有没有一个词，两个部门数出来不一样？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月到底多少人报名**
> 周会上宣传说 9，财务说 6，老师说 7。三个人都说自己是从系统里查的，查询在 `three.sql`。
> 校长只想知道一件事：为什么不一样，以后看哪个。
> 验收：三个数各有名字和一句话的说明；说得出从 9 怎么走到 7，每一步是谁；以后都从一个地方拿。

人名都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_words'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_words` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_words CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `words`，已经有同名的，就换个名字。今天的文件都放在里面。`words/seed.sql`：

```sql
SET search_path TO lesson_words;
DROP TABLE IF EXISTS signups CASCADE;
CREATE TABLE signups (id text PRIMARY KEY, student text NOT NULL, subject text NOT NULL, signed_on date NOT NULL, paid_on date, cancelled_on date);
INSERT INTO signups VALUES
  ('01', '小林', '英语', '2026-03-01', '2026-03-01', NULL),
  ('02', '小林', '数学', '2026-03-01', '2026-03-03', NULL),
  ('03', '阿雅', '数学', '2026-03-04', '2026-04-01', NULL),
  ('04', '小周', '编程', '2026-03-05', NULL, '2026-03-10'),
  ('05', '小北', '英语', '2026-03-08', '2026-03-08', NULL),
  ('06', '阿青', '数学', '2026-03-12', NULL, NULL),
  ('07', '小满', '编程', '2026-03-20', '2026-03-21', '2026-04-02'),
  ('08', '老郑', '英语', '2026-03-28', '2026-04-02', NULL),
  ('09', '阿木', '数学', '2026-03-31', '2026-03-31', '2026-03-31'),
  ('10', '阿真', '英语', '2026-02-27', '2026-03-02', NULL);
```

`words/three.sql`，三个人各写的一句：

```sql
SET search_path TO lesson_words;
SELECT count(*) AS 宣传 FROM signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01';
SELECT count(*) AS 财务 FROM signups WHERE paid_on >= '2026-03-01' AND paid_on < '2026-04-01';
SELECT count(DISTINCT student) AS 老师 FROM signups
WHERE signed_on < '2026-04-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01');
```

运行：`psql -f words/seed.sql`，再 `psql -f words/three.sql`。

这次没有重名的，就用名字当人。真的要用号。

### 跳过小题

1. （第 1 步）一个人报了两科，宣传和老师各数成几个？
2. （第 2 步）四月二号退掉的人，三月底算不算在读？
3. （第 3 步）同事照着说明，在自己的表格里又写了一遍算法，今天两边的数一样。行不行？

### 学完能做到

- 把一个词拆成四件事：数什么、按哪个日子、谁不算、什么时候看。
- 给每个数一个分得清的名字，写一句说明，只在一处算。
- 写出从一个数走到另一个数的对账单，每一步指得出是谁。

### 不讲

转化率、按周和按季度、做图、专门管这些说法的工具。

### 依据

[Postgres：聚合里的 FILTER 和 DISTINCT](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES)、[Postgres：CREATE VIEW](https://www.postgresql.org/docs/current/sql-createview.html)、[Postgres：EXCEPT 和 INTERSECT](https://www.postgresql.org/docs/current/queries-union.html)、[Postgres：COMMENT](https://www.postgresql.org/docs/current/sql-comment.html)、[Kimball Group：大家说同一种话](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/conformed-fact/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `three.sql`；把三句各翻成一句中文，四件事都要说到 | 9、6、7；三句话里各写着数什么、按哪天、谁不算、什么时候看 |
| 2 | 写 `bridge.sql`：从 9 走到 7，每一步减谁、加谁，查出名字 | 9 − 2 + 1 − 1 = 7，每一步都有人名 |
| 3 | 给三个数起名字，写进一个 `VIEW`，每个月一行；加上说明 | 三月是 9、6、7；二月是 1、0、1；看得到每个数的说明 |
| 4 | 写给校长的四句话，答一条审查意见 | 没有用我们的词；说了以后看哪个，回答哪一种问题 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜哪个错了，再跑。三句都没写错。
- 请他逐句说：宣传数次数，按报名那天，退的也算。财务数次数，按付钱那天，退的也算。老师数人，看三月最后一天谁还在，不管付没付。
- 提示：① 哪一句里有 `DISTINCT`？ ② 三句各用了哪个日子？ ③ 哪一句里看得见 `cancelled_on`？
- 过关前问：小满四月二号退的，老师那句今天跑，还算不算她？
- 参考答案：算。写的是三月底，退在那之后。要是写成 `cancelled_on IS NULL`，今天查就少一个，下个月再查又少一个。

**第 2 步**
- 只说要求：一步一句查询，每句都打出名字。先请他在纸上走，再写。
- 参考走法：九条新报名；减当月退掉的，小周、阿木，剩 7 条；加二月就报了、月底还在的，阿真，8 条；小林两科并成一个人，7 位。
- 提示：① 两条路都有的是谁，只有一边有的是谁？`EXCEPT` 能列出来。 ② 最后一步，单位从“条”变成了“人”，写出来。
- 做得快的，再走一趟 9 到 6：减三月没付钱的四条，阿雅、小周、阿青、老郑，加二月报、三月付的阿真。
- 过关前问：剩下 7 条的时候，数已经到 7 了，能不能停？
- 参考答案：不能。那是碰巧。那 7 条里有小林两条，没有阿真，和老师的 7 位不是一批人。

**第 3 步**
- 请他起名字，要求别人光看名字就不会拿错。参考：`new_signups` 新报名（条），`paid_signups` 收到款的报名（条），`students_at_month_end` 月底在读（人）。
- 只说要求：`monthly_counts` 一个月一行，月份从日子表来，用 `generate_series` 列出二月和三月。`COMMENT ON COLUMN` 给每个数写一句。
- 提示：① 三个数各写一个小的子查询，条件里用这个月的第一天和下个月的第一天。 ② 不要三张表接在一起再数，会数重。
- `psql -c '\d+ lesson_words.monthly_counts'` 看得见说明。
- 过关前问：没付钱的算不算在读，谁说了算？
- 参考答案：学校说了算，不是写查询的人。先照老师现在的数法写，在说明里注上“没付钱的也算，等确认”，写上去问了谁。

**第 4 步**
- 给校长的四句话：三个数各是什么；差在哪；问哪种事看哪个；还有哪一件要校长来定。
- 审查意见：“太麻烦了，选一个当标准，别的都删掉。”请他回。
- 提示：① 财务能用“月底在读”去对银行吗？ ② 只留一个，另外两个部门会怎么办？
- 过关前问：以后有人又说“报名人数”，你先问什么？
- 参考答案：先问他要拿去做什么。删掉两个，两边会各自在表格里再算一份，又回到今天。可以定一个写在首页，别的两个留着，名字分开。

### 跳过小题的答案（只给 AI 看）

1. 宣传是两个，老师是一个。
2. 算，三月最后一天还在。
3. 今天一样，哪天改了数法，他那份不会跟着变。都从一个地方拿。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`bridge.sql`：

```sql
SET search_path TO lesson_words;
SELECT '三月新报名' AS 这一步, count(*) AS 几条, string_agg(student, '、' ORDER BY id) AS 谁
FROM signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
UNION ALL
SELECT '减：当月退掉的', -count(*), string_agg(student, '、' ORDER BY id)
FROM signups WHERE signed_on >= '2026-03-01' AND cancelled_on < '2026-04-01'
UNION ALL
SELECT '加：以前报的，月底还在', count(*), string_agg(student, '、' ORDER BY id)
FROM signups WHERE signed_on < '2026-03-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01')
UNION ALL
SELECT '减：同一个人多出来的', -sum(extra), string_agg(student, '、')
FROM (
  SELECT student, count(*) - 1 AS extra FROM signups
  WHERE signed_on < '2026-04-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01')
  GROUP BY student HAVING count(*) > 1
) AS twice;
```

`counts.sql`：

```sql
SET search_path TO lesson_words;
CREATE OR REPLACE VIEW monthly_counts AS
SELECT m.month,
  (SELECT count(*) FROM signups WHERE signed_on >= m.month AND signed_on < m.next_month) AS new_signups,
  (SELECT count(*) FROM signups WHERE paid_on >= m.month AND paid_on < m.next_month) AS paid_signups,
  (SELECT count(DISTINCT student) FROM signups
   WHERE signed_on < m.next_month AND (cancelled_on IS NULL OR cancelled_on >= m.next_month)) AS students_at_month_end
FROM (
  SELECT month::date, (month + interval '1 month')::date AS next_month
  FROM generate_series('2026-02-01'::timestamp, '2026-03-01', '1 month') AS month
) AS m;
COMMENT ON COLUMN monthly_counts.new_signups IS '新报名，条。按报名那天。一人两科算两条，后来退的也算';
COMMENT ON COLUMN monthly_counts.paid_signups IS '收到款的报名，条。按付钱那天。后来退的也算';
COMMENT ON COLUMN monthly_counts.students_at_month_end IS '月底在读，人。当月最后一天还没退的。没付钱的也算，等学校确认';
SELECT * FROM monthly_counts ORDER BY month;
```

### 常见错误（只给 AI 看）

- 急着找谁错了。先把三句话写完整。
- 用 `cancelled_on IS NULL` 数过去的月份，每个月都会悄悄变小。
- 说明写在一份没有人打开的文档里，和代码两样。
- 名字起成“报名人数（新）”“报名人数 2”。
- 三个数加起来，或者平均一下。

### 讲清楚

1. 校长问：就告诉我，三月几个人？你怎么答？
2. 英文试一句：Two teams report different numbers for the same thing. What do you do?

答案要点（只给 AI 看）：

1. 三月底有七位在读。要看宣传做得好不好，看新报名，九条；要对银行的账，看收到款的，六条。三个都对，问的不是一件事。
2. I write down what each team counts, which date they use, and what they leave out. Then I build a small bridge from one number to the other, give each one its own name, and keep the definitions in one place.

### 下一个主题

合起来：报表不对，从哪一段开始查。
