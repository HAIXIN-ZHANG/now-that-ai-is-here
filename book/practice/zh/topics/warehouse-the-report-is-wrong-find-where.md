---
name: 合起来：报表不对，从哪儿查
line: 报表上两千，银行五千四。中间隔着三道手。
need: 做过这一组前面几个，至少“一行说的是什么”和“发生了什么，和它是谁”
time: 约 60 分钟
out: 找出来的三处毛病，一道会自己停下来的检查，和一页事后说明
where: signup-db
checked: 2026-12-30
---
## 讲解

过年，从柜子顶上取下那串小灯，绕在阳台栏杆上，插上电。前面一截亮了，后面全黑。

爸爸从最后一个开始拧，拧到第九个，手冻红了。

妈妈从屋里出来，走到中间，摸了摸，说，这儿还热着。于是前半串都不用看了。

### 一段一段地问

一个数从文件走到报表，中间要过好几道手：原样放进来，收拾干净，接上说明，最后加起来。最后那个数错了，毛病可能在任何一道里，可能还不止一处。

最累的查法，是盯着最后那句查询看，看出一处，改一处，跑一遍，还是不对。看到夜里，改了五个地方，自己也说不清哪一改有用。

省力的查法，是先不看代码，只问每一道同样的两句话：**你手上有几行，加起来多少？** 哪两道中间变了，毛病就在那两道中间。别的先不用看。

```sql
WITH layers (step, name, rows, total) AS (
  VALUES (1, '收到的', 120, 58400), (2, '收拾过的', 120, 58400), (3, '接上说明的', 131, 63700), (4, '报表', 131, 63700)
)
SELECT name, rows, total, rows - lag(rows) OVER (ORDER BY step) AS 多了几行,
  total - lag(total) OVER (ORDER BY step) AS 多了多少
FROM layers ORDER BY step;
```

打印出来：

```text
    name    | rows | total | 多了几行 | 多了多少 
------------+------+-------+----------+----------
 收到的     |  120 | 58400 |          |         
 收拾过的   |  120 | 58400 |        0 |        0
 接上说明的 |  131 | 63700 |       11 |     5300
 报表       |  131 | 63700 |        0 |        0
(4 rows)
```

`lag` 是看上一行的数。行数和钱要两样都看。有时候丢了一行，又重了一行，行数没有动，钱却变了；也有时候反过来，丢的那行正好是零块。

这张单子一眼就看完了，十一行是在接说明的时候多出来的。接出来的行数会多，多半是说明那边有两行一样的。还没打开代码，已经猜到八成。

### 查的时候，别改

先把错的那张留一份。报表今晚还会再跑，明天早上它可能换了一个错法，你就没有东西可以对了。

一边查一边改，查到后来，手上的已经不是出毛病的那个了。先把看到的写下来，哪一道，差几行，是哪几行。指得出是哪几行，才算找到了；只说得出“大概是接的时候”，还没有。

找到一处，也别急着收工。把这一处的差算出来，和总的差比一比。银行多九百，这处只解释得了五百，那后面还有。

### 错在哪一道，就改在哪一道

收拾的时候丢了一行，最快的补法，是在报表里加上五百。这个月对了，下个月又错，而且多了一个谁也看不懂的五百。

所以顺着往回走，走到它第一次变错的地方，在那儿改。改完，从那一道往后，全部重跑一遍。

有时候最早错的那一道不归你管，是送来的文件本来就少了一天。那也别在自己这边补，去问送的人要，报表上先写明缺的是哪一天。

### 让它下次自己喊

这回是财务打电话来，才知道的。下回最好是它自己说。

把刚才查的那两句话，写成一道检查，放在每晚出报表之前：行数对不上，就停下来，不出报表，昨天的先留着。没有新的，总比有一张错的好，错的那张会被人拿去开会。

检查也不用多。三四道，每一道都是真出过的事，比五十道没有人看的强。响了没有人管的，过一个月，大家就学会不听了。

### 写一页

最后写一页，给没有跟着查的人看：出了什么事，影响了谁，从哪天到哪天，怎么发现的，怎么改的，以后怎么不再有。不写是谁写错的。写的人都会写错，能一路走到报表上没有人拦，是路上少了一道门。

那串灯后来亮了，是第十四个松了。拧紧的时候，隔壁阳台上也有人在拧。

## 主题 · 合起来：报表不对，从哪儿查

### 开始前问

1. 这一组前面几个做过哪些？接表会丢行、会多行，各是为什么？
2. 有没有查过一个数，查到最后自己也忘了改过什么？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月收费，报表 2000，银行 5400，明天开会**
> 财务今天下午发现的。报表每晚跑，三道手：`1_clean.sql` 收拾，`2_fact.sql` 接上科目，`3_report.sql` 按月加。
> 没有人报过错。
> 验收：说得出差的 3400 是哪几笔，各丢在哪一道；改在该改的地方；以后再丢一行，当晚就停下来，不出报表。

钱和人名都是编的，银行的数当作对的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_hunt'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_hunt` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_hunt CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `hunt`，已经有同名的，就换个名字。今天的文件都放在里面，**先不要改，也先别告诉对方有几处毛病**。`hunt/0_raw.sql`，原样收到的：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS report_month, fact_signup, clean_signups, raw_signups, dim_subject;
CREATE TABLE raw_signups (id text PRIMARY KEY, signed_on text, student text, subject text, fee text);
INSERT INTO raw_signups VALUES
  ('01', '2026-03-01', '小林', '英语', '480'), ('02', '2026-03-02', '阿雅', '数学', '520'),
  ('03', '2026-03-05', '小周', '编程', '1,200'), ('04', '2026-03-08', '小北', '英语', '480'),
  ('05', '2026-03-12', '阿青', '物理', '520'), ('06', '2026-03-20', '小满', '数学', '520'),
  ('07', '2026-03-31', '老郑', '英语', '480'), ('08', '2026-03-31', '阿木', '编程', '1200'),
  ('09', '2026-04-02', '阿真', '英语', '480');
CREATE TABLE dim_subject (subject_id integer PRIMARY KEY, name text NOT NULL UNIQUE);
INSERT INTO dim_subject VALUES (0, '不知道'), (1, '英语'), (2, '数学'), (3, '编程');
```

`hunt/1_clean.sql`：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS clean_signups;
CREATE TABLE clean_signups AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, fee::integer AS fee
FROM raw_signups
WHERE fee ~ '^[0-9]+$';
```

`hunt/2_fact.sql`：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup AS
SELECT c.id, c.signed_on, s.subject_id, c.fee
FROM clean_signups c JOIN dim_subject s ON s.name = c.subject;
```

`hunt/3_report.sql`：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS report_month;
CREATE TABLE report_month AS
SELECT '2026-03' AS month, sum(fee) AS fees, count(*) AS signups
FROM fact_signup
WHERE signed_on >= '2026-03-01' AND signed_on < '2026-03-31';
SELECT * FROM report_month;
```

按 0、1、2、3 的次序，一个一个跑 `psql -f`。

### 跳过小题

1. （第 1 步）每一道的行数和钱都一样，财务还是说少了。先去问谁？
2. （第 2 步）总共少 900。找到两处，一处少了 1200，一处多了 300。还要接着找吗？
3. （第 3 步）收拾那一道改好了，只重跑了它。报表对了吗？

### 学完能做到

- 一道一道数行数和总数，先圈出毛病在哪两道中间。
- 指得出丢的是哪几行，几处加起来正好是差的数。
- 写一道会让它停下来的检查，再写一页没有责怪谁的说明。

### 不讲

定时跑和告警怎么接、dbt 的测试、数很大的时候怎么抽着查、银行那边错了怎么办。

### 依据

[Postgres：lag 和别的窗口函数](https://www.postgresql.org/docs/current/functions-window.html)、[Postgres：DO](https://www.postgresql.org/docs/current/sql-do.html)、[Postgres：RAISE EXCEPTION](https://www.postgresql.org/docs/current/plpgsql-errors-and-messages.html)、[Postgres：psql 的 ON_ERROR_STOP](https://www.postgresql.org/docs/current/app-psql.html)、[Google SRE：写事后说明](https://sre.google/sre-book/postmortem-culture/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不看代码，写 `layers.sql`，数每一道三月有几行、多少钱 | 8、7、6、4 行；5400、4200、3680、2000；说得出三道中间各少了几行 |
| 2 | 一处一处找出是哪几笔，再去看那一道的代码，说出为什么 | 四笔：03、05、07、08；1200 加 520 加 1680，正好 3400 |
| 3 | 改在该改的地方，从那一道往后全部重跑 | 报表是 5400，8 笔；四月那笔没有混进来；物理指到“不知道”，或者补进科目表 |
| 4 | 写 `check.sql`，对不上就停；故意放一行坏的，看它拦住 | 好的时候说一句“对上了”；坏的那行进来，说得出是哪一行，报表还是上一次的 |
| 5 | 写一页事后说明，答一条审查意见 | 有起止、影响、原因、怎么改、以后怎么拦；没有写是谁的错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先问：给你一个钟头，第一件事做什么？他说看代码，请他先别。
- 只说要求：四道都数三月的，`UNION ALL` 接成一张。收到的那道全是文字，要先想办法把钱变成数，只在这句里用，不改表。
- 提示：① `replace(fee, ',', '')::integer`。 ② 日子还是文字，`signed_on LIKE '2026-03-%'` 就行。 ③ 报表那道直接拿 `signups` 和 `fees`。
- 过关前问：收到的加起来正好 5400，和银行一样，这告诉你什么？
- 参考答案：文件是齐的，毛病都在我们自己的三道手里，不用去问教室要。

**第 2 步**
- 只说要求：相邻两道，前一道有、后一道没有的，列出来。
- 提示：① `WHERE id NOT IN (SELECT id FROM …)`，号不会是空的，这里可以用。 ② 找到是谁，再去看代码里哪一句把他挡在外面。
- 参考答案：收拾那道，`1,200` 有逗号，被 `WHERE` 挡了。接科目那道，科目表里没有物理，`JOIN` 丢了。报表那道，写成了小于 31 号，最后一天的两笔没算。
- 必讲：三处加起来等于 3400，才能停。找到第一处就去改，会漏掉两处。
- 过关前问：三处里，哪一处下个月不会出事，再下个月又会？
- 参考答案：四月只有三十天，如果下个月也写成小于最后一天，还是会漏。逗号和新科目，要看那个月有没有。所以“这个月对了”不能当成修好了。

**第 3 步**
- 只说要求：三处各改在自己那一道。看不懂的钱不许再悄悄丢掉。
- 提示：① 收拾那道：去掉逗号；`WHERE` 拿掉，换不成数字的，让它报错停下来，或者另放一张表。 ② 接科目那道：`LEFT JOIN`，再 `coalesce(s.subject_id, 0)`。 ③ 报表那道：小于 `2026-04-01`。
- 过关前问：物理，是补进科目表，还是留在“不知道”？
- 参考答案：钱先算进去，指到“不知道”，今晚的总数就对了。再去问这门课是不是新开的，问到了再补一行。

**第 4 步**
- `DO` 那种写法没见过，直接给一段，讲清楚：里面是一小段程序，数出来不对，就 `RAISE EXCEPTION`，后面的都不跑。请他自己填要比的是什么。
- 只说要求：检查放在 2 和 3 中间；用 `psql -v ON_ERROR_STOP=1 -f`，停了就不要往下跑第 3 道。
- 试一次：加一行 `('10', '2026-03-15', '小鱼', '英语', '')`，再从第 1 道跑起。照“做完的样子”，收拾那道会先挑出来，检查说有 1 行没进来。报表还是上一次的 5400。看完删掉那行。
- 提示：① 比的是收到的和接完说明的行数。 ② 报错里写上差几行，看的人才知道去哪儿找。
- 过关前问：检查为什么不拿银行的数来比？
- 参考答案：能比最好，那是外面来的，自己骗不了自己。可是银行的晚几天才到。先用自己的行数当晚拦，银行的到了再对一遍。

**第 5 步**
- 事后说明，一页以内，照这几样写：出了什么事，影响哪几天的报表、谁拿去用过；怎么发现的；三处原因；怎么改的；加了哪道检查；还没做的是什么。
- 审查意见：“检查一响报表就没了，老师早上看不到数，会来骂的。改成写一行日志，别停。”请他回。
- 提示：① 日志谁会看？ ② 停了以后，老师看到的是什么？
- 过关前问：停下来，和照出一张错的，哪个更糟？
- 参考答案：看拿去做什么。这张要对钱、要开会，错的更糟。停了，老师看见的是昨天那份，上面写着“截至昨天”，同时要有人收到消息。他担心的那半是对的：不能停了又没人知道。

### 跳过小题的答案（只给 AI 看）

1. 问送文件来的人。收到的时候就已经少了，不是这几道弄丢的。
2. 先不用。少的和多的合起来，正好是 900。
3. 没有。后面几道还是照旧的那份算的，要从那一道起全部重跑。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`layers.sql`：

```sql
SET search_path TO lesson_hunt;
WITH layers AS (
  SELECT 0 AS step, '收到的' AS name, count(*) AS rows, sum(replace(fee, ',', '')::integer) AS total
  FROM raw_signups WHERE signed_on LIKE '2026-03-%'
  UNION ALL
  SELECT 1, '收拾过的', count(*), sum(fee) FROM clean_signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
  UNION ALL
  SELECT 2, '接上科目的', count(*), sum(fee) FROM fact_signup WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
  UNION ALL
  SELECT 3, '报表', signups, fees FROM report_month
)
SELECT name, rows, total, total - lag(total) OVER (ORDER BY step) AS 差了多少 FROM layers ORDER BY step;
```

改过的 `1_clean.sql`，看不懂的另放一张：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS clean_signups, rejected_signups;
CREATE TABLE rejected_signups AS
SELECT * FROM raw_signups WHERE replace(fee, ',', '') !~ '^[0-9]+$';
CREATE TABLE clean_signups AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM raw_signups WHERE replace(fee, ',', '') ~ '^[0-9]+$';
```

改过的 `2_fact.sql`：

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup AS
SELECT c.id, c.signed_on, coalesce(s.subject_id, 0) AS subject_id, c.fee
FROM clean_signups c LEFT JOIN dim_subject s ON s.name = c.subject;
```

`check.sql`，放在 2 和 3 中间：

```sql
SET search_path TO lesson_hunt;
DO $$
DECLARE
  got integer := (SELECT count(*) FROM raw_signups);
  kept integer := (SELECT count(*) FROM fact_signup);
  who text := (SELECT string_agg(id, '、') FROM raw_signups WHERE id NOT IN (SELECT id FROM fact_signup));
BEGIN
  IF got <> kept THEN
    RAISE EXCEPTION '收到 % 行，进来 % 行，没进来的：%', got, kept, who;
  END IF;
  RAISE NOTICE '对上了，% 行', got;
END $$;
```

`3_report.sql` 只把 `'2026-03-31'` 改成 `'2026-04-01'`。

### 常见错误（只给 AI 看）

- 从报表那句开始改，改对了数，不知道是哪一改对的。
- 找到一处就宣布修好了。
- 检查写成“大于零就行”。九行剩一行，也大于零。
- 事后说明写成“某某忘了加逗号”，以后大家就不写了。
- 种子一重跑，把对方当时的样子盖掉了，说不清错的时候是多少。先记下来。

### 讲清楚

1. 明天会上，财务问：那上个月的数，还能信吗？你怎么答？
2. 英文试一句：A total in the report is wrong. How do you find the cause?

答案要点（只给 AI 看）：

1. 不能直接说能。三月的四笔都找到了，和银行一样。上几个月用的是同一份代码，今晚会照同样的办法重跑一遍，和银行对过，再给您一句准话。
2. I count the rows and add up the total at each step, from the raw data to the report. The first place where they change tells me where to look. I fix it at that step, rerun what follows, and add a check so it can't fail silently again.

### 下一个主题

三道手，每晚照次序跑，还要查：把这些交给 dbt。
