---
name: 漏了三晚：一天一天地补
line: 八月三十一号，补了三十天的日记。天气都是晴。
need: 做过“第一个 cron”，会写事务；做过“迟到的数”更好
time: 约 60 分钟
out: 一个能说“补哪天”的脚本，断在中间也接得上
where: signup-db
checked: 2026-12-30
---
## 讲解

暑假最后一天，表弟趴在桌上补日记，一共三十篇。

写得很快。八月三号，晴，今天我去游泳了。八月四号，晴，今天我去游泳了。写到十九号，他抬头问，十九号下雨了没有？

没有人记得。他写了个晴。

### 补的是那天，不是今天

机器停了三晚，修好了，少了三行。最直接的办法，是把每晚那个脚本再跑三遍。

跑出来三行，数一模一样。

因为脚本里写的是“今天”：今天有多少人在读，写下来。它一直是当晚跑的，所以从来没有出过错。隔了三天再跑，它数的还是今天，写的却是十九号。天气都是晴。

所以每晚的活，从一开始就不要写“今天”，写“哪天”，由外面告诉它。平常那晚，告诉它昨天；要补，告诉它十九号。**做的是同一件事，只是日子不一样。** 这种往回补，叫 backfill。

### 那天是什么样

光把日子写对还不够，数也得是那天的数。有的查得回来，有的查不回来。

有一间屋子的进出本，几号来的，几号走的，都写着。要知道十号那天有几个人，把来得比十号早、走得比十号晚的，数一遍：

```sql
WITH guests (name, came_on, left_on) AS (
  VALUES ('阿禾', '2026-08-01'::date, '2026-08-12'::date), ('小秋', '2026-08-09', NULL), ('老周', '2026-08-15', NULL)
)
SELECT day::date, count(name) AS there
FROM generate_series('2026-08-10'::timestamp, '2026-08-16', '3 days') AS day
LEFT JOIN guests ON came_on <= day AND (left_on IS NULL OR left_on > day)
GROUP BY day ORDER BY day;
```

打印出来：

```text
    day     | there 
------------+-------
 2026-08-10 |     2
 2026-08-13 |     1
 2026-08-16 |     2
(3 rows)
```

要是本子上只写“现在谁在”，走了的就划掉，十号那天是几个人，就再也问不出来了。这种只能老实写：没有记录。空着，比写个晴强。

### 一天一天来

三天，跑三次，一次管一天。不要图快，写一句把三天全算进去的。

三天的看着差不多。换成三百天，写在一句里跑了四十分钟，最后五分钟断了，前面三十五分钟就白跑了。

一天一次，哪天坏了，就停在哪天，前面的已经好了，接着从那天补。补错了一天，也只重来那一天。每一天自己是一个整块，要么有，要么没有。

重来还不能怕。先把那天的删掉，再放新的，两件事放在一起做。同一天补两遍，还是一行。

### 谁缺，让它自己说

缺了哪几天，别靠记。每晚做完，记一笔，几号的，做完了。要补的时候，拿日历和这本子一对，没有的就是缺的。

本子上只记做完的。开始了没做完的，不算，下次还会轮到它。

这样连“坏了几天”都不用知道，补的那个脚本，跑一次，它自己找，自己一天一天做。没有缺的，它什么也不做。

### 补的时候，别人还在跑

半夜正补着，两点到了，平常那个也起来了，两个人写同一天。所以要有把锁，先到的先做，后到的等着。数据库里就有，一句话的事。

平常那晚，和补的那次，最好就是同一个脚本。两份写法，过半年一定有一份忘了改。

补完也要说一声。这几天的数原来是空的，现在有了，看报表的人会奇怪。

表弟的日记，老师批了个“阅”。只有八月七号那篇，旁边画了个问号。那天台风，全城停课。暑假也停。

## 主题 · 漏了三晚：一天一天地补

### 开始前问

1. 做过“第一个 cron”吗？没做过也行，今天不真的装定时，都用手敲。
2. 有没有哪个数，过了那天就再也查不出来了？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月三号到五号的在读人数是空的**
> 每晚数一遍还有多少人在读。那台机器停了三晚，六号才修好。有人把脚本补跑了一次，三号那行出来了，和六号一样，学校说不对，那天还有人没退。
> 验收：缺的三天都有，是那天的数；补到一半断了，再跑一次接得上；以后再停，敲一句就补齐。

人名都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_catch'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_catch` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_catch CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `catch`，已经有同名的，就换个名字。`catch/seed.sql`：

```sql
SET search_path TO lesson_catch;
DROP TABLE IF EXISTS signups, daily_active, runs;
CREATE TABLE signups (id text PRIMARY KEY, student text NOT NULL, signed_on date NOT NULL, cancelled_on date);
INSERT INTO signups VALUES
  ('01', '小林', '2026-02-20', NULL), ('02', '阿雅', '2026-02-25', '2026-03-04'), ('03', '小周', '2026-03-01', '2026-03-06'),
  ('04', '小北', '2026-03-02', NULL), ('05', '阿青', '2026-03-03', NULL), ('06', '小满', '2026-03-05', '2026-03-06'),
  ('07', '老郑', '2026-03-06', NULL);
CREATE TABLE daily_active (day date PRIMARY KEY, students integer NOT NULL);
CREATE TABLE runs (day date PRIMARY KEY, finished_at timestamptz NOT NULL);
INSERT INTO daily_active VALUES ('2026-03-01', 3), ('2026-03-02', 4);
INSERT INTO runs VALUES ('2026-03-01', '2026-03-02 02:00+00'), ('2026-03-02', '2026-03-03 02:00+00');
```

`catch/nightly.sql`，现在每晚跑的，先别改：

```sql
SET search_path TO lesson_catch;
INSERT INTO daily_active SELECT :'day', count(*) FROM signups WHERE cancelled_on IS NULL;
SELECT * FROM daily_active ORDER BY day;
```

说好了：退的那天，不算在读。`cancelled_on` 是三月六号，五号还算，六号不算。今天假装是三月七号早上，最后一个要数的是六号。

运行 `psql -f catch/seed.sql`，再看它补出来的三号：

```bash
psql -v day=2026-03-03 -f catch/nightly.sql
```

走 Docker 的，写成 `psql -v day=2026-03-03 < catch/nightly.sql`，后面的一样。

### 跳过小题

1. （第 1 步）脚本里写 `cancelled_on IS NULL`，今天去补三号，四号才退的那位算不算在里面？
2. （第 2 步）先删三号的，再放新的，没有捆在一个事务里，中间断了。三号剩几行？
3. （第 3 步）要补一年，一天一次，补到第 200 天断了。白跑了多少？

### 学完能做到

- 把每晚的活改成“给它哪天，就做哪天”。
- 让补的脚本自己找出缺的，一天一天做，断了接得上。
- 说得出哪些数补得回来，哪些补不回来。

### 不讲

好几件活有先后的怎么补、几百天一起补怎么分头做、Airflow 里的 backfill、花钱的算力怎么省。

### 依据

[Postgres：generate_series](https://www.postgresql.org/docs/current/functions-srf.html)、[Postgres：psql 里的变量](https://www.postgresql.org/docs/current/app-psql.html#APP-PSQL-VARIABLES)、[Postgres：自己说了算的锁](https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS)、[Postgres：ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用手数三号到六号每天该是几位，和它补出来的比 | 手数的是 5、4、5、4；它补的三号是 4；说得出少了谁，为什么 |
| 2 | 写 `day.sql`：给它哪天，就做哪天，先删后放，记一笔，放在一个事务里 | 三号是 5；同一天跑三遍还是一行；第一号、二号重算也没变 |
| 3 | 写 `missing.sql` 找出缺的，再写 `catch_up.sh`，一天一天补 | 打印 3、4、5、6 四天；再跑一次，说没有缺的 |
| 4 | 故意让它断在五号，看前面的在不在，修好了再跑；加上锁，开两个终端试 | 断的时候三号四号已经在了；再跑只补五号六号；两个一起跑，后到的等着 |
| 5 | 写修改说明，答一条审查意见 | 写着哪几天是补的、和原来差多少；平常那晚也用同一个 `day.sql` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 三号：小林、阿雅、小周、小北、阿青，5。四号阿雅退了，4。五号多了小满，5。六号小周、小满退，老郑来，4。
- 提示：① 阿雅三号还在不在？ ② `IS NULL` 问的是哪一刻？
- 过关前问：六号那天，用原来的脚本当晚跑，对不对？
- 参考答案：对，4。当晚跑，“现在”就是那天。所以它对了一整年，没有人发现。

**第 2 步**
- 先把刚才补错的留着，`day.sql` 应该自己把它换掉。
- 只说要求：`:'day'` 那天在读的，报名不晚于那天，还没退，或者退得比那天晚。
- 提示：① 先 `DELETE` 那天，再 `INSERT`。 ② `runs` 那笔用 `ON CONFLICT (day) DO UPDATE`。 ③ 三句都在 `BEGIN` 和 `COMMIT` 中间。
- 一号、二号也各跑一次，还是 3 和 4，才说明新的算法和以前当晚数的一致。
- 过关前问：要是有人把阿雅那行整个删掉了呢？
- 参考答案：那就补不回来了，三号会少一位，也没有痕迹。只能靠当晚数的，或者平时就记着历史。

**第 3 步**
- 先把种子重跑一遍，回到缺四天的样子。
- `missing.sql`：从 `runs` 里最早的那天，到 `:'until'`，日历上有、`runs` 里没有的，按日子排。
- `catch_up.sh` 收一个日子，补到那天为止：`./catch/catch_up.sh 2026-03-06`。
- 提示：① `psql -At` 只打印数据，正好拿来循环。 ② `for day in $days`。 ③ 每一天打印一行，哪天，几位。
- 过关前问：平常每晚，还要另外一个脚本吗？
- 参考答案：不用，每晚就跑它，补到昨天。没有漏的，就只有昨天一天；漏了三天，今晚自己补齐。

**第 4 步**
- 让它断：重跑种子，再 `psql -c "ALTER TABLE lesson_catch.daily_active ADD CONSTRAINT no_fifth CHECK (day <> '2026-03-05')"`。跑，停在五号。看表，三号四号在，六号还没有。
- 修好：`psql -c 'ALTER TABLE lesson_catch.daily_active DROP CONSTRAINT no_fifth'`，再跑，只补两天。
- 锁：在 `BEGIN` 下面加 `SELECT pg_advisory_xact_lock(7001);`，号是自己定的，两边写一样的就行。事务一结束，锁自己放开。
- 试：一个终端进 `psql`，敲 `BEGIN; SELECT pg_advisory_xact_lock(7001);`，别结束；另一个终端跑 `day.sql`，它停着不动；回第一个敲 `COMMIT;`，那边马上就走。
- 过关前问：断在五号，要不要跳过它，先把六号补了？
- 参考答案：这个活每天自己算自己的，跳过也行，但要说出来，最后别当成功。要是后一天靠着前一天的数，就不能跳。今天选停下来，简单。

**第 5 步**
- 修改说明，三五句：三号到五号是哪天补的；三号原来错写成 4，应该是 5；以后每晚跑哪一句；哪种情况补不回来。
- 审查意见：“不用找缺的，每晚把最近七天全重算一遍，不是更省事？”请他回。
- 提示：① 停了三天，他的办法补得齐吗？停了十天呢？ ② 迟到的、改过的，哪个办法顺手管了？
- 过关前问：你会怎么选？
- 参考答案：他的办法很好，也很常见，迟到的也一起管了，代价是每晚多算六天。两样可以一起用：缺的都补，再加上最近七天重算。这张表很小，算七天不费什么。要是关过账的数不许动，就不能这么重算。

### 跳过小题的答案（只给 AI 看）

1. 不算，她现在已经退了。所以三号就少了一位。
2. 一行也没有。旧的删了，新的还没放进去。
3. 只有断的那一天。前面 199 天都记着做完了，从第 200 天接。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`catch/day.sql`：

```sql
SET search_path TO lesson_catch;
BEGIN;
SELECT pg_advisory_xact_lock(7001);
DELETE FROM daily_active WHERE day = :'day';
INSERT INTO daily_active
SELECT :'day', count(*) FROM signups
WHERE signed_on <= :'day' AND (cancelled_on IS NULL OR cancelled_on > :'day');
INSERT INTO runs VALUES (:'day', now()) ON CONFLICT (day) DO UPDATE SET finished_at = excluded.finished_at;
COMMIT;
SELECT day || ' ' || students FROM daily_active WHERE day = :'day';
```

`catch/missing.sql`：

```sql
SELECT day::date FROM generate_series((SELECT min(day) FROM lesson_catch.runs)::timestamp, :'until', '1 day') AS day
WHERE day::date NOT IN (SELECT day FROM lesson_catch.runs)
ORDER BY day;
```

`catch/catch_up.sh`：

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
until_day=${1:?要补到哪天，例如 2026-03-06}
days=$(psql -At -v ON_ERROR_STOP=1 -v until="$until_day" < catch/missing.sql)
if [ -z "$days" ]; then
  echo "没有缺的"
  exit 0
fi
for day in $days; do
  psql -qAt -v ON_ERROR_STOP=1 -v day="$day" < catch/day.sql
done
```

`day.sql` 里锁的那句会多打印一行空的，不要紧。

### 常见错误（只给 AI 看）

- 脚本里有 `now()`、`current_date`，补哪天都是今天。
- 只把日子写对了，数还是现在的数。
- 三天写成一句，断了不知道做到哪。
- 补完没说，看报表的人以为数被人改了。
- 查不回来的，拿前一天的抄一份填上。

### 讲清楚

1. 老师问：三号那天，前天看是 4，今天怎么成了 5？你怎么答？
2. 英文试一句：How do you backfill missing days safely?

答案要点（只给 AI 看）：

1. 前天那个 4 是补错的，拿六号的情况去填了三号。三号那天阿雅还没有退，应该是 5。现在是照每个人哪天报、哪天退重新数的，一号二号也重算过，和当晚数的一样。
2. I make the job take a date, and it uses only what was true on that date. Each day runs in its own transaction and replaces that day's rows, so I can rerun it. A small table shows which days are done, and the script fills in the rest.

### 下一个主题

它没跑，也没有报错，因为没有人在那儿报：没跑的那晚，谁会知道。
