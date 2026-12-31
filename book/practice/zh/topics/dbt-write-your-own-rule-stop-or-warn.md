---
name: 四家加起来，应该是零：自己写一道检查
line: 四个人都说自己输了。
need: 做过“收下之前，先看一遍”，会用 dbt build
time: 约 60 分钟
out: 三道自己写的检查，两道会拦，一道只提醒
where: signup-db
checked: 2026-12-30
---
## 讲解

打完麻将算账。我妈说输了二十，舅舅说输了五块，二姨说没输没赢，外公说，我也输了一点。

没有人觉得哪里不对。四个人都很诚恳。

我说，那赢的是谁。

### 每一格都没有毛病

单看哪一个人，都挑不出错。输二十，可以；输五块，也可以。不空，不重，是个数字。毛病不在哪一格里，在四个加起来：一桌牌，有人赢就有人输，加起来应该是零。

dbt 自带的那几种检查，只看得见一格。它不知道什么叫一桌。这种规矩，写在做这件事的人心里，得有人把它说出来，再写成一句查询。

### 怎么写

在 `tests` 文件夹里放一个 `.sql` 文件，一句 `SELECT`，专门去找**不守规矩的**。找到零行，过。这叫 singular test，单独的一道。例如 `tests/every_table_adds_up.sql`：

```sql
SELECT round_no, sum(points) AS should_be_zero
FROM {{ ref('rounds') }}
GROUP BY round_no
HAVING sum(points) <> 0
```

文件名就是这道检查的名字，红的时候打出来的就是它，所以起一个别人看得懂的。

写的时候最容易写反。心里想着“应该是零”，手上就写成了 `= 0`，找出来的全是好的。所以写完，先放一行坏的进去，看它红；拿掉，看它绿。没有红过的检查，不知道它查不查得出来。

### 值得写的，就那么几种

想不出写什么，就去翻以前出过的事。多半落在这几种里：

- **两格之间的。** 下车的时间不会比上车早，借走的书不会比架上原来的多。
- **两张表之间的。** 接完以后，总数和接之前一样。
- **一堆加起来的。** 一桌是零，几份比例加起来是一百。

第二种最值钱。接表会丢行、会多行，从来不出声，这一道每晚替你数一遍。

### 它排在哪儿

检查用了哪张表，就排在哪张后面。所以查总数的那一道红的时候，它查的那张已经建好了，是坏的。拦得住的，是再往后靠着它的那些，还有把它发出去的那个人。

想早一点拦，就查早一点的那张。能在收拾完的那张上查出来的，别等到报表。

### 有的要拦，有的只说一声

检查红了，后面就不做了。每一道都这样，用不了多久，大家就会来找你，说为了一本没有封面图的书，整个图书馆的书单停了一早上。

所以写的时候，就要想好红了以后怎么办。同一本书，同一天借给了两个人，拦住，宁可没有。封面没有图，说一声就行，书单照出。后一种在文件头上写一句：

```sql
{{ config(severity='warn') }}
```

它就不写 `FAIL`，写 `WARN`，后面接着做。

还有一种在中间：缺几张封面正常，一下子缺一半，就是哪里坏了。可以写个数，几个以内只提醒，再多就拦。这个数别拍脑袋，去看看平常是几个。

### 提醒也要有人看

`WARN` 很客气，客气到没有人理。每天早上都是黄的，过两个礼拜，谁也看不见它了，哪天多了一条新的，也混在里面。

所以一条提醒，要写得出谁来看，看了做什么。写不出来，就别留。检查不是越多越好，每一道红了都有人放下手里的事去看，才算有这一道。

后来外公从口袋里又摸出二十五块，看了看，说，哦，这个不是我的。

## 主题 · 四家加起来，应该是零：自己写一道检查

### 开始前问

1. 做过“收下之前，先看一遍”吗？四种自带的检查，说得出两种吗？
2. 你做的事里，有没有哪两个数，一定不会一个比另一个大？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **夏令营退费比交费还多，月底才发现**
> 夏令营按老师出的收费表，总数比银行少；还有一位家长，交了 600，退了 900。检查全是绿的。
> 验收：这两种事以后当晚就红，不往外发；没留电话的只提醒，超过两位再停；每道检查都有人亲眼看它红过。

人名和钱都是编的。

### 起始代码

接着用“第一个 dbt model”里建的项目 `signup-db/dbt`。没有做过那一个的，先去做，今天要用它的 `dbt_project.yml`、`profiles.yml` 和装好的包。

打开 Postgres，在终端里进到这个文件夹，再连一次：

```bash
source ../pg.sh
```

走 Docker 那条路的，照第一个主题里那样，在终端里设好 `PGHOST`、`PGPORT`、`PGDATABASE`、`PGUSER`，密码自己打。后面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。

```bash
uv run dbt debug
```

看到 `All checks passed!`，再敲 `psql -Atc 'SELECT current_database()'`，两边说的是同一个库，才往下做。

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `camp_signups`、`camp_refunds`、`camp_teachers`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

夏令营的东西单独放，不动以前的 model。先看有没有撞名的：`ls models/camp tests`，`tests` 里已经有别的，不要紧，不重名就行。

`by_hand/camp.sql`，照抄，**先别告诉对方哪里有毛病**：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.camp_signups, lesson_raw.camp_refunds, lesson_raw.camp_teachers CASCADE;
CREATE TABLE lesson_raw.camp_signups (id text, student text, camp text, fee integer, phone text);
CREATE TABLE lesson_raw.camp_refunds (signup_id text, amount integer);
CREATE TABLE lesson_raw.camp_teachers (camp text, teacher text);
INSERT INTO lesson_raw.camp_signups VALUES
  ('C1', '小林', '画画', 600, '有'), ('C2', '阿雅', '画画', 600, '有'), ('C3', '小周', '机器人', 1500, NULL),
  ('C4', '小北', '机器人', 1500, '有'), ('C5', '阿青', '游泳', 900, '有'), ('C6', '小满', '游泳', 900, '有');
INSERT INTO lesson_raw.camp_refunds VALUES ('C2', 900), ('C4', 500);
INSERT INTO lesson_raw.camp_teachers VALUES ('画画', '林老师'), ('机器人', '周老师');
```

电话只写“有”，不放真的号码，假的也不放。

`models/camp/camp_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: camp_signups
      - name: camp_refunds
      - name: camp_teachers
```

`models/camp/camp_net.sql`，一行一次报名，交的减退的：

```sql
SELECT s.id, s.student, s.camp, s.phone, s.fee, coalesce(r.amount, 0) AS refund, s.fee - coalesce(r.amount, 0) AS net
FROM {{ source('raw', 'camp_signups') }} s
LEFT JOIN {{ source('raw', 'camp_refunds') }} r ON r.signup_id = s.id
```

`models/camp/camp_by_teacher.sql`，要交出去的那张：

```sql
{{ config(materialized='table') }}
SELECT t.teacher, sum(n.net) AS net, count(*) AS signups
FROM {{ ref('camp_net') }} n
JOIN {{ source('raw', 'camp_teachers') }} t ON t.camp = n.camp
GROUP BY t.teacher
```

运行 `psql -f by_hand/camp.sql`，再 `uv run dbt build --select camp`。`--select camp` 是只跑 `camp` 文件夹里的，和连着它们的检查。

### 跳过小题

1. （第 1 步）四份比例，35%、30%、25%、20%。一格一格看，挑得出毛病吗？
2. （第 2 步）规矩是“退的不比交的多”，检查里的 `WHERE` 写 `refund <= fee`，还是 `refund > fee`？
3. （第 4 步）没留电话，要不要停掉报表？

### 学完能做到

- 把一句规矩写成一句查询，专门找不守规矩的。
- 用一道检查，看住接表时丢掉的行。
- 分清要拦的和只提醒的，给提醒定一个数。

### 不讲

一道检查给好几张表用、把坏的行存下来、发消息给谁、别人写好的检查包。

### 依据

[dbt：单独的一道检查](https://docs.getdbt.com/docs/build/data-tests#singular-data-tests)、[dbt：拦还是提醒](https://docs.getdbt.com/reference/resource-configs/severity)、[dbt：挑几个来跑](https://docs.getdbt.com/reference/node-selection/syntax)、[Postgres：HAVING](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUP)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建好，查那张按老师的表，和 `camp_net` 的总数比；不写代码，用一句中文写出三条规矩 | 2800 对 4600，对不上；三条规矩里，两条要拦，一条只提醒 |
| 2 | 写 `tests/camp_refund_within_fee.sql`，看它红，找出是谁；数改对以后再跑 | 红 1 行，C2；改对以后绿 |
| 3 | 写 `tests/camp_teacher_total_matches.sql`，看它红，去改接表的那句 | 改完以后，按老师的那张多出一行没有老师的 1800，两边都是 5100 |
| 4 | 写 `tests/camp_phone_missing.sql`，两位以内提醒，再多就拦；放两行进去试 | 一位的时候写 `WARN 1`，报表照出；三位的时候 `FAIL 3` |
| 5 | 写修改说明，一张小表写着每道检查红了找谁；答一条审查意见 | 三道都写得出：谁看，看了做什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 按老师的：林老师 300，周老师 2500，一共 2800。`SELECT sum(net) FROM lesson_dbt.camp_net` 是 4600。
- 提示：① 哪个营没有老师？ ② 林老师怎么只有 300？
- 过关前问：自带的四种检查，哪一种看得出 C2 不对？
- 参考答案：都不行。900 是个好好的数，只有和 600 放在一起，才看得出来。

**第 2 步**
- 只说要求：从 `camp_net` 里挑，打出号、交的、退的。
- 提示：① 写的是不守规矩的。 ② 文件放在 `tests` 里，不在 `models` 里。 ③ 结尾不要分号。
- 只跑它：`uv run dbt test --select camp_refund_within_fee`。
- 查出来是 C2。问过财务，是多敲了，应该是 400。写进 `by_hand/camp_fix.sql`：`UPDATE lesson_raw.camp_refunds SET amount = 400 WHERE signup_id = 'C2';`，当作财务改了。
- 过关前问：把 `>` 写成 `<=`，会看到什么？
- 参考答案：好的那几行全打出来，红。一看数目不对，就知道写反了。要是写成等于，也许一行没有，绿的，更糟。所以要亲眼看它为对的原因红一次。

**第 3 步**
- 只说要求：两张表的总数，不一样才打出一行来。
- 提示：① 两个子查询，放在一句 `SELECT` 里。 ② 外面再套一层，`WHERE a IS DISTINCT FROM b`。用 `<>`，一边是空的就查不出来。
- 看 `dbt build` 的打印：这道检查排在 `camp_by_teacher` 后面，因为它用了那张。也就是说，坏的那张已经建出来了，检查才红。能拦住的，是再后面的。
- 改那句：`LEFT JOIN`，`coalesce(t.teacher, '还没有老师')`。
- 过关前问：总数对上了，就一定没有丢行、没有多行吗？
- 参考答案：不一定，丢一行又多一行，钱正好一样，就看不出来。很少见。可以再比一次行数。

**第 4 步**
- 只说要求：文件头上写 `severity='error'`，`warn_if='>0'`，`error_if='>2'`。意思是，多于零提醒，多于二就拦。
- 提示：① 文件里照样只写一句 `SELECT`，数由 dbt 来数。 ② 现在是一位，小周。
- 试拦：`by_hand/camp_more.sql` 里再加两位没留电话的，各 600，画画。跑完看见 `FAIL 3`。看完用 `camp.sql` 还原，再跑一次 `camp_fix.sql`。
- 过关前问：为什么是二？
- 参考答案：今天是随手写的。真的要去看以前每次漏几位，再定，写在注释里，别人才敢改。

**第 5 步**
- 那张小表三行：检查的名字，红了找谁，看了做什么。电话那条写不出找谁，就先别留。
- 修改说明，三五句：两件事各是怎么来的；加了哪三道；每道怎么看它红过的；没有老师的那 1800 现在写在哪。
- 审查意见：“检查越多越稳，每一列都加上不空、不重、范围，一次加五十道吧。”请他回。
- 提示：① 五十道里红了三道，先看哪道？ ② 哪几道是真出过事的？
- 过关前问：有没有哪几道，不用等出事就该加？
- 参考答案：有。每张表的主键，不空不重，这是谁都靠着的。别的，等说得出“红了谁去看”再加。

### 跳过小题的答案（只给 AI 看）

1. 挑不出，每一份都像样。加起来是 110%，要放在一起才看得见。
2. `refund > fee`。找的是不守规矩的。
3. 不用，提醒就行。一下子漏很多，再停。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`tests/camp_refund_within_fee.sql`：

```sql
SELECT id, fee, refund FROM {{ ref('camp_net') }} WHERE refund > fee
```

`tests/camp_teacher_total_matches.sql`：

```sql
SELECT * FROM (
  SELECT
    (SELECT sum(net) FROM {{ ref('camp_net') }}) AS before_join,
    (SELECT sum(net) FROM {{ ref('camp_by_teacher') }}) AS after_join
) AS totals
WHERE before_join IS DISTINCT FROM after_join
```

`tests/camp_phone_missing.sql`：

```sql
{{ config(severity='error', warn_if='>0', error_if='>2') }}
SELECT id, student FROM {{ ref('camp_net') }} WHERE phone IS NULL
```

改过的 `models/camp/camp_by_teacher.sql`：

```sql
{{ config(materialized='table') }}
SELECT coalesce(t.teacher, '还没有老师') AS teacher, sum(n.net) AS net, count(*) AS signups
FROM {{ ref('camp_net') }} n
LEFT JOIN {{ source('raw', 'camp_teachers') }} t ON t.camp = n.camp
GROUP BY 1
```

### 常见错误（只给 AI 看）

- 把规矩照原样写进 `WHERE`，找出来的是好的。
- 从来没看它红过，其实文件放错了地方，根本没有跑。数一数打印的是几道。
- 一道检查里塞三条规矩，红了不知道是哪条。
- 嫌红，改成 `warn`，然后再也没有人看。
- 拿报表自己和自己比。要和它前面那一层比。

### 讲清楚

1. 同事问：dbt 自带的检查都绿了，为什么数还是错的？你怎么答？
2. 英文试一句：When should a failed check stop the pipeline, and when should it only warn?

答案要点（只给 AI 看）：

1. 自带的只看一格：空不空，重不重。退的比交的多，或者接表的时候丢了一个营，每一格都是好的。这种规矩它不知道，得我们写。现在加了两道，这两种当晚就会红。
2. If the number would be wrong, I stop it, because no report is better than a wrong one. If something is only incomplete, like a missing phone number, I warn, and I set a limit that turns the warning into an error.

### 下一个主题

真的数据里还没有出现过的情况，怎么先试：拿几行假的，看它算得对不对。
