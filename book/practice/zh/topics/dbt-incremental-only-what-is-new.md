---
name: 只算新来的：表越来越长以后
line: 新交的条子都抄了。三月的那张没有。
need: 做过“收下之前，先看一遍”，会用 source 和 dbt build
time: 约 60 分钟
out: 一张只接新来的大表，和一道看着它有没有漏的检查
where: signup-db
checked: 2026-12-30
---
## 讲解

我们有个看鸟的小组，谁看见了什么，写一张条子交上来：哪天，什么鸟。

条子归我抄进总册。每个月抄一次，从上次抄到的那天往后，全抄了。做了两年，没有出过错。

五月有人翻总册，问，我那只戴胜呢。

他是三月七号看见的，条子塞在背包里，上礼拜才交。我把条子按看见的日子排好，从四月底那张往后抄，三月的排在前面，当然没有抄到。

### 为什么不全抄

每次把两千张从头抄一遍，一张也不会漏。只是要抄到半夜。

数据里也是这样。表小的时候，每晚从头算一遍最好，简单，不会错。等到有几千万行，算一次要四十分钟，其中三十九分钟在算去年的，一个数也不会变。这时候才想起来，能不能只算新来的。

dbt 管这个叫 **incremental**。第一次跑，整张建好。以后再跑，它不重建，只把你挑出来的那几行接上去。

### 挑哪几行，要你告诉它

下面是总册的，`birds.sql`：

```sql
{{ config(materialized='incremental', unique_key='note') }}
SELECT note, bird, seen_on, handed_in
FROM {{ source('club', 'notes') }}
{% if is_incremental() %}
WHERE handed_in >= (SELECT coalesce(max(handed_in), '1900-01-01') FROM {{ this }})
{% endif %}
```

百分号中间的，是说给 dbt 听的。`is_incremental()` 是问：这张表已经有了，这次只是接着跑吗？是，才加上下面那句 `WHERE`。`{{ this }}` 是这张表自己，就是上次抄好的那一本。

`coalesce` 是给空本子留的。一张都没抄过，就没有最晚的一天，拿“没有”去比，一张也挑不到，明天还是空的，也不报错。所以问不出来的时候，当作 1900 年，全部都抄。

原来有四张，跑一次。五月十号交来两张，一张是那只戴胜，一张是前一天看见的白鹭，再跑一次。两次各打印一行，去掉前面的钟点：

```text
1 of 1 OK created sql incremental model lesson_birds_dbt.birds ................. [SELECT 4 in 0.05s]
1 of 1 OK created sql incremental model lesson_birds_dbt.birds ................. [INSERT 0 3 in 0.08s]
```

第二次接了三行，不是两行，等一下说为什么。

### 按交上来的日子挑

`WHERE` 里比的是 `handed_in`，条子交上来的时间，不是看见鸟的日子。按看见的日子挑，三月七号永远比上次的早，永远挑不到，也永远不会报错。

凡是只接新来的，都要问一句：迟到的怎么办，改过的怎么办。原始表里没有一个“什么时候到的”，这件事就做不稳，先去要这一列。

### 多挑一点，不怕

写的是大于等于，不是大于。上次的最后一张，这次又挑了一遍，所以是三行。

多挑是故意的。正好卡在那一刻进来的，不会漏掉。多挑的那张会不会重？不会，因为写了 `unique_key`：同一个编号的条子，先把总册里旧的那行去掉，再写新的。有人后来说看错了，不是白鹭，改过再交一次，也是这样换掉的。不写这个，重的就真的插了两遍。它只换总册里旧的，同一批里一张条子来了两份，两份都会写进去，得自己先挑。

### 改了主意，旧的不会跟着变

哪天决定，以后鸟名都加上学名。改好了，再跑，新抄的有学名，前面两年的还是没有。它只管新来的。

SQL 的算法改了，也是这样，一张表里两种算法，看不出从哪一行开始换的。所以改了算法，要整张重来一次：`dbt run --full-refresh`。这也说明一件事，原始的那些不能扔。条子扔了，就没有重来这回事了。

### 什么时候用

先别用。等到真的慢了，看清楚是哪一张慢，只把那一张改成这样。它省的是时间，花的是操心，要一直有人看着它和原始的还对不对得上。

那只戴胜现在在总册的最后一页，前面是四月的夜鹭，后面是五月的白鹭。他翻到了，拿铅笔在旁边画了一只，不太像。

## 主题 · 只算新来的：表越来越长以后

### 开始前问

1. 做过“收下之前，先看一遍”吗？`source` 和 `dbt build` 还记得吗？
2. 做过“迟到的数”吗？没做过也行，“发生的时间”和“到的时间”会再讲一遍。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **签到表每晚重建太慢，改成只接新的**
> 签到从一月到五月有二十万行，每晚整张重算，下学期还要多三倍。
> 有的教室第二天才把前面几天的签到传上来，也有老师事后改时长。
> 验收：平常只处理新来的；迟到的、改过的都算进去；和原始表对得上，对不上当晚就红；算法改了，知道怎么重来。

都是编的，二十万行是数据库当场生成的。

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

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `checkins`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

先看有没有撞名的：`ls models/checkins`，说 `No such file` 才好。

`by_hand/checkins_1.sql`，到五月十九号为止的：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.checkins CASCADE;
CREATE TABLE lesson_raw.checkins (id integer PRIMARY KEY, student text, happened_at timestamp, minutes integer, loaded_at timestamp);
INSERT INTO lesson_raw.checkins
SELECT n, '学生' || n % 500, t, 60 + n % 4 * 15, date_trunc('day', t) + interval '1 day 1 hour'
FROM (SELECT n, timestamp '2026-01-01' + n * interval '1 minute' AS t FROM generate_series(1, 200000) AS n) AS made;
```

`by_hand/checkins_2.sql`，二十一号凌晨到的那一批，**先别告诉对方里面有几种**：

```sql
INSERT INTO lesson_raw.checkins VALUES
  (200001, '学生1', '2026-05-20 09:00', 60, '2026-05-21 01:00'), (200002, '学生2', '2026-05-20 09:05', 90, '2026-05-21 01:00'),
  (200003, '学生3', '2026-05-20 10:00', 60, '2026-05-21 01:00'), (200004, '学生4', '2026-05-02 09:00', 90, '2026-05-21 01:00');
UPDATE lesson_raw.checkins SET minutes = 120, loaded_at = '2026-05-21 01:00' WHERE id = 199000;
```

`models/checkins/checkins_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: checkins
```

`models/checkins/checkins_clean.sql`，现在的写法：

```sql
{{ config(materialized='table') }}
SELECT id, student, happened_at, minutes, loaded_at
FROM {{ source('raw', 'checkins') }}
```

运行 `psql -f by_hand/checkins_1.sql`，再 `uv run dbt run --select checkins`，看方括号里写着 `SELECT 200000`。

比对用的一句，存成 `by_hand/compare.sql`，后面每一步都跑：

```sql
SELECT 'raw' AS which, count(*), sum(minutes) FROM lesson_raw.checkins
UNION ALL
SELECT 'clean', count(*), sum(minutes) FROM lesson_dbt.checkins_clean;
```

### 跳过小题

1. （第 2 步）按签到的时间挑新的，前天迟到的那条会接上吗？
2. （第 3 步）`unique_key` 写成了 `student`，一个学生有很多条签到。接一批以后，他以前的还在吗？
3. （第 4 步）原始表里去年的已经清掉了。改了算法，敲 `--full-refresh`，去年的会按新的算好吗？

### 学完能做到

- 写一个 incremental model，说得出第一次和后来各做了什么。
- 按到的时间挑，用 `unique_key` 换掉改过的。
- 知道什么时候要整张重来，有一道检查看着它。

### 不讲

一天一天补着算（microbatch）、别的几种接法、分区、Snowflake 和 BigQuery 上的写法。

### 依据

[dbt：incremental model](https://docs.getdbt.com/docs/build/incremental-models)、[dbt：几种接法](https://docs.getdbt.com/docs/build/incremental-strategy)、[dbt：this](https://docs.getdbt.com/reference/dbt-jinja-functions/this)、[Postgres：generate_series](https://www.postgresql.org/docs/current/functions-srf.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 原样再跑一遍，看它又算了多少行；说出这张表什么时候值得改 | 又是 `SELECT 200000`；说得出现在其实不慢，改是为了练，和下学期 |
| 2 | 改成 incremental，先照直觉按签到的时间挑；放进第二批，跑，比对 | 打印 `INSERT 0 3`；比对差 1 行，而且总分钟数也不对 |
| 3 | 改成按到的时间挑，加 `unique_key`，整张重来一次，再接着跑两次 | 200004 行，两边的分钟数一样；接着跑，每次 `INSERT 0 5`，行数不变 |
| 4 | 加一列 `hours`；只敲 `run`，看它给谁算了；再重来一次。写一道检查 | 说得出只跑 `run` 时发生了什么；检查绿，删掉一行再跑，它红 |
| 5 | 写修改说明，答一条审查意见 | 写着平常怎么跑、什么时候要重来、谁来决定 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 二十万行，一秒都不到。直说：真的上班，这么快就不要动它。
- 提示：① 改成那样以后，要多操心哪几件事？ ② 慢到什么程度值得？
- 过关前问：每晚从头算，最大的好处是什么？
- 参考答案：迟到的、改过的、算法变了，全都不用管，反正重来。改成只接新的，这些都要自己管。

**第 2 步**
- 只说要求：配置改成 `materialized='incremental'`；接着跑的时候，只挑 `happened_at` 比这张表里最晚的还晚的。先让他这么写，别提醒。
- 第一次改完，先跑一遍，还没有新来的，打印 `INSERT 0 0`。再 `psql -f by_hand/checkins_2.sql`，再跑。
- 比对：原始 200004，这边 200003。请他找出少的那条，再问，分钟数差多少，少的那条只有 90，剩下的差在哪？
- 提示：① 二号的那条，比表里最晚的早还是晚？ ② 199000 那条，原来就在，改了多少？
- 参考答案：差 150。迟到的那条 90 分钟；改过的那条，这边还是 60，原始的已经是 120，又差 60。请他两边各查一次 199000，亲眼看见。
- 过关前问：谁会来告诉你漏了？
- 参考答案：没有人。它写着成功，三行也像真的。

**第 3 步**
- 只说要求：`loaded_at`，大于等于；先不加 `unique_key`，跑一次，看行数。它把同一批的五条又接了一遍，200008。再加上，`uv run dbt run --select checkins --full-refresh`，200004。
- 再平常地跑两次，都是 `INSERT 0 5`，行数不动。五条是最后一批，每次都重新放一遍。
- 看它做了什么：`target/run/signup/models/checkins/checkins_clean.sql`，先 `delete`，再 `insert`。
- 他写的要是光一个 `max(loaded_at)`，问他：第一次跑的时候原始表是空的，后来才有数据，会怎样？参考答案：`max` 是空的，跟空比，一行也挑不到，以后每晚都是 0 行，还说成功。用 `coalesce` 兜一个很早的日子。
- 提示：① 加了 `unique_key`，为什么还要整张重来一次？ ② 前面已经漏的和重的，会自己好吗？
- 过关前问：原始表里有一条被删掉了，这边会知道吗？
- 参考答案：不会，没有新的一行说它删了。要么原始那边不真删，只打个记号，要么隔一阵整张重来。

**第 4 步**
- 只说要求：多一列 `round(minutes / 60.0, 2) AS hours`。先只敲 `run`，看有没有这一列。没有，也没报错，默认是不理会多出来的列。
- 再 `--full-refresh`，二十万行都有了。
- 检查写在 `tests/checkins_same_as_raw.sql`，和比对那句一个意思：两边的行数、分钟数，不一样才打出来。
- 看它红：`DELETE FROM lesson_dbt.checkins_clean WHERE id = 5`，再 `uv run dbt test --select checkins_same_as_raw`。看完重来一次。删之前把表名念一遍，是 `lesson_dbt` 里的，不是原始的。
- 提示：① 要是改的不是加一列，是原来那列的算法，只敲 `run` 会怎样？
- 过关前问：每晚都把两边数一遍，不就又慢了？
- 参考答案：数一遍、加一遍，比整张重建便宜得多。再慢，就只比最近一个月的，每周比一次全的。

**第 5 步**
- 修改说明，三五句：平常只接最后一批和新来的；按到的时间挑，为什么；改算法要 `--full-refresh`，会跑多久，谁来按；哪道检查看着它；还不管原始那边真的删掉的。
- 审查意见：“这个好，把所有的 model 都改成 incremental 吧，每晚都快。”请他回。
- 提示：① 月报只有几十行，省得到什么？ ② 每多一张，多几件要操心的事？
- 过关前问：怎么知道哪张该改？
- 参考答案：看 `dbt run` 每一行后面的秒数，从最慢的那张开始，改一张，量一次。小的留着整张重建，那是最不会错的写法。

### 跳过小题的答案（只给 AI 看）

1. 不会。它的签到时间早，挑不到，也不报错。
2. 不在了，都被换掉，只剩这一批里的。写的那一列，要真的认得出一行。
3. 不会，会没有。整张重来是从原始表算起，那边没有，这边也就没有了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`models/checkins/checkins_clean.sql`：

```sql
{{ config(materialized='incremental', unique_key='id') }}
SELECT id, student, happened_at, minutes, round(minutes / 60.0, 2) AS hours, loaded_at
FROM {{ source('raw', 'checkins') }}
{% if is_incremental() %}
WHERE loaded_at >= (SELECT coalesce(max(loaded_at), '1900-01-01') FROM {{ this }})
{% endif %}
```

`tests/checkins_same_as_raw.sql`：

```sql
SELECT * FROM (
  SELECT
    (SELECT count(*) FROM {{ source('raw', 'checkins') }}) AS raw_rows,
    (SELECT count(*) FROM {{ ref('checkins_clean') }}) AS clean_rows,
    (SELECT sum(minutes) FROM {{ source('raw', 'checkins') }}) AS raw_minutes,
    (SELECT sum(minutes) FROM {{ ref('checkins_clean') }}) AS clean_minutes
) AS totals
WHERE raw_rows IS DISTINCT FROM clean_rows OR raw_minutes IS DISTINCT FROM clean_minutes
```

### 常见错误（只给 AI 看）

- 按发生的时间挑，迟到的永远没有。
- 表还是空的，`max` 问不出来，一行也接不上，以后一直是空的。
- 忘了 `is_incremental()`，第一次跑就去找自己，报没有这张表。
- 改了算法，只敲 `run`，一张表里两种算法。
- `unique_key` 写的那一列其实会重，换的时候把别的行也抽掉了。
- 原始表只留三十天，哪天要整张重来，前面的没有了。

### 讲清楚

1. 同事问：你改了算法，跑也跑了，怎么去年的数还是老样子？你怎么答？
2. 英文试一句：What can go wrong with an incremental model?

答案要点（只给 AI 看）：

1. 这张表平常只处理新来的，以前算好的不动。改了算法，要整张重来一次，用 `--full-refresh`。今晚人少的时候跑，跑完和原始表对过，再告诉您。
2. It can miss rows that arrive late, keep rows that were changed or deleted, and mix old and new logic in one table. So I filter on arrival time, set a unique key, compare totals with the source, and do a full refresh when the logic changes.

### 下一个主题

价钱被人改了，原来是多少，没有人记得：每晚给它拍张照。
