---
name: 迟到的数
line: 昨天的数，今天又变了。谁也没有改过它。
need: 做过“一行说的是什么”，会写事务
time: 约 60 分钟
out: 一个会回头补账的每晚汇总，漏跑三天也补得齐
where: signup-db
checked: 2026-12-30
---
## 讲解

明信片是星期二到的。那时候寄它的人已经回来三个礼拜了，正坐在我对面剥橘子。

正面是海。背面写着：到了，这里真热。日期是上个月六号。

我说，收到你的信了。他说，哪封。

### 两个日子

每件事有两个日子，一个是它发生的那天，一个是你知道它的那天。大多数时候挨得很近，近得让人忘了是两个。

做汇总的程序，每天半夜起来，把昨天的加一遍，写成一行：三号，两千三百。写完就睡了。

过了两天，有一间教室修好了网，把三号下午的几笔补传上来。这几笔写着三号，可是三号那行已经写完了。今晚起来，它加的是五号。那几笔就一直待在库里，谁也没有加到它。

没有错，也没有报错。只是每个月底，加起来的数比银行少一点。少得不多，查的人往往先去怀疑银行，再怀疑教室，最后才想到半夜那一位，它每天都准时，从来没有请过假。

### 从到的那天看过去

原因是程序问错了话。它问的是：昨天发生的，有哪些。应该问的是：**上次醒来以后，新到了哪些，它们说的是哪几天。** 然后把那几天，整天重新加一遍。

所以存进来的每一行，除了发生的日子，还要盖一个到达的戳，常叫 `loaded_at`。邮局盖戳，也是同样的道理。

看看收到的几张明信片，上次点到二十号，这次起来，该重新点哪几天：

```sql
WITH cards (who, written_on, arrived_on) AS (
  VALUES ('阿禾', '2026-05-06'::date, '2026-05-27'::date),
         ('外婆', '2026-05-19', '2026-05-20'),
         ('老周', '2026-05-20', '2026-05-22'),
         ('小秋', '2026-05-06', '2026-05-09')
), touched AS (
  SELECT DISTINCT written_on FROM cards WHERE arrived_on > '2026-05-20'
)
SELECT written_on, count(*) AS cards FROM cards
WHERE written_on IN (SELECT written_on FROM touched)
GROUP BY written_on ORDER BY written_on;
```

打印出来：

```text
 written_on | cards 
------------+-------
 2026-05-06 |     2
 2026-05-20 |     1
(2 rows)
```

六号那天数出来是两张，小秋的早就到了，也一起重新数。别只把新来的那张加上去。加上去，再跑一遍，又加一次。整天重算，跑几遍都是这个数。

### 记着点到哪儿了

“上次醒来”不能靠猜，要写下来，存一行：上次点到几点。醒来先看它，做完再改它。做汇总和改这一行，放在同一件事里，做了一半断了，就当没醒过，下次还从老地方点起。

这么写还有个好处。机器坏了三天，没有人起来点。修好以后，跑一次就够了，它会从三天前的地方一直点到现在，不用一天一天去补。

点的时候，不妨往回多看一点，比如再往前看一个钟头。有的行，戳是十二点五十九盖的，真正放进来，已经是一点零二分了，正好从两次中间漏过去。多看一遍不要紧，反正是整天重算，不会加重。

### 那这个数，什么时候算数

迟到的数补进来，昨天看过的报表今天会变。看报表的人不喜欢这个。

躲不掉，只能说在前头。可以在旁边写一句“截至今早两点”。也可以约好一个日子：每月五号关账，关了以后再来的，不改上个月，单独列一行“上月补的”。财务多半喜欢后一种。

关账不是说数不会再错了，是说从这天起，改它要有人知道。

怎么约都行。约之前，去看一眼迟到的一般迟多久。十张里九张两天内到，那就跟人说，三天以内的数还会动，三天以前的，动了要问一声。

也别为了等最后一张，谁的数都不给看。先给，写明白还差什么，比月底给一个齐全的有用。

他把橘子剥好了，掰了一半给我。明信片我夹进了日历，夹在上个月六号那一页。

## 主题 · 迟到的数

### 开始前问

1. 做过“一行说的是什么”吗？
2. 你见过的报表里，昨天的数会不会过两天又变？有人解释过为什么吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **每天的数加起来，比银行少 1680**
> 每晚两点，`nightly.sql` 把前一天的收费加成一行。三月一号到三号，日报加起来是 3680，银行是 5360。
> 有的教室网不好，当天的单子第二天、第三天才传上来。
> 验收：日报加起来和银行一样；漏跑几天，再跑一次就补齐；同一晚跑两遍，数不变；看的人知道哪几天的数刚改过。

钱和日期都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_late'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_late` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_late CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `late`，已经有同名的，就换个名字。今天的文件都放在里面。`late/seed.sql`：

```sql
SET search_path TO lesson_late;
DROP TABLE IF EXISTS raw_signups, daily_fees, runs;
CREATE TABLE raw_signups (id text PRIMARY KEY, signed_on date NOT NULL, fee integer NOT NULL, loaded_at timestamp NOT NULL);
INSERT INTO raw_signups VALUES
  ('01', '2026-03-01', 480, '2026-03-02 01:00'), ('02', '2026-03-01', 520, '2026-03-02 01:00'),
  ('03', '2026-03-01', 480, '2026-03-02 01:00'), ('04', '2026-03-02', 520, '2026-03-03 01:00'),
  ('05', '2026-03-02', 1200, '2026-03-03 01:00'), ('06', '2026-03-01', 1200, '2026-03-04 01:00'),
  ('07', '2026-03-03', 480, '2026-03-04 01:00'), ('08', '2026-03-02', 480, '2026-03-05 01:00');
CREATE TABLE daily_fees (day date PRIMARY KEY, fees integer NOT NULL, signups integer NOT NULL);
```

为了简单，时间都不带时区，当作学校当地的。

`late/nightly.sql` 是现在每晚跑的，先别改。`:'day'` 和 `:'now'` 是跑的时候从外面给的，`now` 假装那天晚上的钟，还没到的单子，它看不见：

```sql
SET search_path TO lesson_late;
INSERT INTO daily_fees
SELECT signed_on, sum(fee), count(*) FROM raw_signups
WHERE signed_on = :'day' AND loaded_at < :'now'
GROUP BY signed_on;
SELECT * FROM daily_fees ORDER BY day;
```

运行：`psql -f late/seed.sql`，再假装过了三个晚上：

```bash
psql -v day=2026-03-01 -v now='2026-03-02 02:00' -f late/nightly.sql
```

```bash
psql -v day=2026-03-02 -v now='2026-03-03 02:00' -f late/nightly.sql
```

```bash
psql -v day=2026-03-03 -v now='2026-03-04 02:00' -f late/nightly.sql
```

### 跳过小题

1. （第 1 步）一笔三月一号的报名，三月四号才传上来，按“昨天”去加的程序会加到它吗？
2. （第 2 步）三月二号有一笔的钱改小了，戳也盖了新的。只把新来的这行加上去，会怎样？
3. （第 3 步）“点到哪儿了”错记成了下个星期。明晚再跑，会怎样？

### 学完能做到

- 分清一件事发生的日子和知道它的日子。
- 按新到的去找受影响的那几天，整天重算。
- 记下点到哪儿了，漏跑以后一次补齐。

### 不讲

每分钟都在进来的数、定时的程序怎么设、Airflow、几百万行怎么只算一小块、时区。

### 依据

[Kimball Group：晚到的事实](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/late-arriving-fact/)、[Postgres：psql 里的变量](https://www.postgresql.org/docs/current/app-psql.html#APP-PSQL-VARIABLES)、[Postgres：临时表](https://www.postgresql.org/docs/current/sql-createtable.html)、[Postgres：事务](https://www.postgresql.org/docs/current/tutorial-transactions.html)、[Postgres：ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑完三晚，和 `raw_signups` 直接加出来的比，找出漏了哪两笔 | 说得出 06 和 08，各迟了几天；同一晚再跑一遍，看见 `duplicate key` |
| 2 | 新建 `nightly_again.sql`：记着点到哪儿了，找出新到的说的是哪几天，整天重算 | 重跑种子，再跑四晚，最后一晚是 3 月 5 日两点：2680、2200、480，一共 5360 |
| 3 | 假装漏跑：重跑种子，只在 3 月 5 日跑一次；再跑一次同样的 | 和跑四晚一模一样；第二次一天也没有变 |
| 4 | 让它打印这次改了哪几天，从多少变成多少；写修改说明，答一条审查意见 | 第四晚打印 3 月 2 日，1720 变成 2200；说明里约好几天以内的数还会动 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 日报：一号 1480，二号 1720，三号 480，一共 3680。直接加：`SELECT signed_on, sum(fee) FROM lesson_late.raw_signups GROUP BY 1 ORDER BY 1`，是 2680、2200、480。
- 提示：① 哪两天不一样？ ② 看那两天的单子，`loaded_at` 有什么特别？
- 必讲：06 是一号的，四号凌晨才到，那天晚上程序加的是三号。08 是二号的，五号才到。
- 过关前问：改成每晚加最近三天，不就行了？
- 参考答案：好很多，也很常见，迟到不超过三天就够了。第四天才来的，还是漏。而且不知道漏了没有。

**第 2 步**
- 只说要求：多一张 `runs`，一行是一次跑，写着点到了几点。脚本里先找新到的，再得出哪几天，删掉那几天的日报，整天重新加，最后写一行 `runs`。全在一个事务里。
- 提示：① 新到的：`loaded_at >=` 上次点到的，`loaded_at <` 现在。第一次没有上次，用 `coalesce(max(upto), '-infinity')`。 ② 哪几天，先放进一张临时表，后面删和加都用它。 ③ 整天重算时，不管是新到的还是早到的，只要不晚于 `now`，都加。
- 四晚的钟：3 月 2、3、4、5 日的两点。`-v day=` 不用了。
- 过关前问：为什么不写 `UPDATE daily_fees SET fees = fees + 新来的`？
- 参考答案：断了再跑，会加两次。一笔更正成别的金额，也加不对。整天重算，不用想从前是多少。

**第 3 步**
- 重跑 `seed.sql`，只跑 3 月 5 日那一晚，三天的数都有了。再跑一次，不变。
- 请他把 `runs` 里的那行 `INSERT` 挪到 `COMMIT` 后面，想一想：中间断了会怎样，倒过来先写又会怎样。
- 提示：① 先记点到哪儿，再去加，断在中间。 ② 那几笔还有人会再看吗？
- 过关前问：新到的那几笔，有一笔的 `loaded_at` 是 1:59，可是 2:01 才真的存进去，会怎样？
- 参考答案：两点那次看不见它，下次又从两点点起，就漏了。找的时候往回多看一个钟头，反正整天重算，多看不会加重。请他加上，再跑一遍，数还是一样。

**第 4 步**
- 只说要求：删之前，把那几天的旧数留一下，最后打印哪天、从多少、到多少，只要变了的。
- 提示：① 临时表里多放一列旧数。 ② 旧的是空的，说明这天第一次有数，用 `IS DISTINCT FROM` 比。
- 修改说明，三五句：1680 是哪两笔，为什么一直漏；现在怎么找；漏跑怎么补；几天以内的数还会动。
- 审查意见：“每晚把整张日报清空重算就好了，写这么多。”请他回。
- 提示：① 现在八行，一年以后多少行？ ② 关了账的月份，会不会也跟着变？
- 过关前问：什么时候他是对的？
- 参考答案：现在就很对。几万行，整张重算几秒的事，又短又不会错。留着这个写法的理由得说得出来：表很大，或者要知道哪几天变过。说不出来，就用他的。

### 跳过小题的答案（只给 AI 看）

1. 不会。那天晚上它加的是三号的。
2. 旧的没有减掉，新的又加一遍，这天就多了。整天重算才对。
3. 这几天新到的，它都当成点过了，一笔也不看，也不报错。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`nightly_again.sql`：

```sql
SET search_path TO lesson_late;
CREATE TABLE IF NOT EXISTS runs (upto timestamp PRIMARY KEY);
BEGIN;
CREATE TEMP TABLE touched ON COMMIT PRESERVE ROWS AS
SELECT days.day, d.fees AS before
FROM (
  SELECT DISTINCT signed_on AS day FROM raw_signups
  WHERE loaded_at >= (SELECT coalesce(max(upto), '-infinity') - interval '1 hour' FROM runs)
    AND loaded_at < :'now'
) AS days
LEFT JOIN daily_fees d USING (day);

DELETE FROM daily_fees WHERE day IN (SELECT day FROM touched);
INSERT INTO daily_fees
SELECT signed_on, sum(fee), count(*) FROM raw_signups
WHERE signed_on IN (SELECT day FROM touched) AND loaded_at < :'now'
GROUP BY signed_on;
INSERT INTO runs VALUES (:'now') ON CONFLICT DO NOTHING;
COMMIT;

SELECT t.day AS 改了哪天, t.before AS 原来, d.fees AS 现在
FROM touched t JOIN daily_fees d USING (day) WHERE t.before IS DISTINCT FROM d.fees ORDER BY 1;
SELECT * FROM daily_fees ORDER BY day;
```

真的用起来，`loaded_at` 由数据库自己盖，`DEFAULT now()`，不从文件里拿；`now` 也不用从外面给。

### 常见错误（只给 AI 看）

- 拿 `signed_on` 当“新不新”。迟到的永远不新。
- 先记点到哪儿，再去干活，断在中间，那几笔就再也没有人看。
- 只把新来的加上去。
- 迟到的那天在日报里一行也没有，`UPDATE` 改了零行，不报错。
- 数变了不说，让看报表的人自己发现。

### 讲清楚

1. 老师问：昨天我看二号是 1720，今天怎么成了 2200？你怎么答？
2. 英文试一句：How do you handle data that arrives late?

答案要点（只给 AI 看）：

1. 有一间教室网不好，二号的一笔 480 今天凌晨才传上来，所以补进了二号。钱是二号收的，算在二号没有错。三天以内的数都可能再动，动了报表上会写。
2. I store when each row arrived as well as when it happened. Each run looks at what arrived since the last run, finds the days it belongs to, and recalculates those whole days, so running it again is safe.

### 下一个主题

同一个词，三个数：三月到底有几个人报名。
