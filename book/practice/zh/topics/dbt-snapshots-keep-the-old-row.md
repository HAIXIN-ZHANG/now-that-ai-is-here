---
name: 给它拍张照：snapshot 记住以前的样子
line: 价钱改了。原来是多少，三个人说了三个数。
need: 做过“收下之前，先看一遍”；最好也做过“记得以前的样子”
time: 约 55 分钟
out: 一张自己会长的价目历史，和按当时的价钱算出来的账
where: signup-db
checked: 2026-12-30
---
## 讲解

楼下拐角那间铺子，现在卖奶茶。

再之前是什么，我说是修鞋的，对门说是彩票，我妈说你们都记错了，是卖鱼缸的。

后来我在旧手机里翻到一张照片，拍的是下雪，左边露出半个招牌：某某水族。底下有日期。三个人都不说话了。

### 原来的那格，没有了

系统里也有这样的铺子。价目表一行一科，英语四百八。有人把它改成五百二，四百八就没有了。没有人做错，价目表本来就只管现在卖多少。

麻烦在问以前的时候。三月的单子，是按多少算的？改的人不记得了，表上也看不出它改过。

自己的表，可以自己管好，改的时候另起一行，写上从哪天到哪天。可价目表是别人的，人家照人家的办法改，不会替你留着。那就只剩一个办法，隔一阵去拍一张。

### 拍照的那个人

dbt 管这个叫 **snapshot**。你告诉它拍哪张表，哪一列认得出是谁，盯着哪几列。每次敲 `dbt snapshot`，它拿现在的和上次的比：一样，什么也不做；不一样，给旧的那行写上“到此为止”，再添一行新的。

铺子的，写成这样：

```yaml
snapshots:
  - name: shop_history
    relation: source('street', 'shops')
    config:
      unique_key: corner
      strategy: check
      check_cols: [shop]
```

拍了三次，中间换过一次招牌，出来是这两行，时间只留到日子：

```text
 corner | shop |    from    |     to     
--------+------+------------+------------
 东南角 | 鱼缸 | 2026-12-30 | 2026-12-30
 东南角 | 奶茶 | 2026-12-30 | 
(2 rows)
```

三次只有两行，因为有一次什么也没变。“到”那格空着的，是现在的样子。真的表里这两列叫 `dbt_valid_from` 和 `dbt_valid_to`，写到几分几秒，另外还有两列它自己记账用的。

### 日子写的是哪天

这里有个容易想错的地方。那两个时间，是它**看见**的时间，不是铺子真的换招牌的时间。星期一换的，星期三才去拍，照片上写的就是星期三。

有的表自己带着一列“什么时候改的”，靠得住的话，可以改成盯着那一列，写成 `strategy: timestamp`，日子就准得多。没有，就拍勤一点，每晚一次，最多差一天。

也因为是这样，用它的时候要说清楚：这是我们看见的历史。

### 两张照片中间

一天拍一次，早上改成五百二，下午又改回来，照片上什么也没有。那几个钟头按五百二卖出去的，对不上任何一行。

我们那张下雪的照片，前后各空着两年。彩票店也许真的开过，只是没有人拍到。对门到现在还坚持。

要一次不漏，就不能靠拍照，得让改的那边每改一次留一条。能要到，就去要。要不到，先拍着。

### 它丢不起

别的 model 删了，再跑一遍就有了，原始的还在。这一张不行。它记的东西，别处已经没有了，删了就是真的没有了。所以把它单独放一格，不跟别的混在一起，要备份，清理的时候绕开它。

还有一件要赶早。拍照只能从开始拍的那天算起，昨天以前的，补不回来。所以觉得以后也许有人会问的，今天就开始拍，哪怕还没有想好怎么用。

奶茶店上个礼拜贴了张纸，写着旺铺转让。我下楼的时候，拍了一张。

## 主题 · 给它拍张照：snapshot 记住以前的样子

### 开始前问

1. 做过“收下之前，先看一遍”吗？
2. 做过“记得以前的样子”吗？`valid_from`、`valid_to` 是什么意思？没做过，按发生的日子去接的那句，今天多讲一会儿。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **价目表一改，上个月的应收也变了**
> 价目表是教务的，只有现在的价钱，每次直接改掉。月报拿它去乘，改一次，以前的月份全跟着变。
> 教务说，他们的系统不会改，要历史自己留。
> 验收：从今天起，每次改价都留得下来；按报名那天的价钱算；说得出这份历史从哪天开始，会漏掉什么。

都是编的价钱。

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

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `prices`、`price_signups`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

先看有没有撞名的：`ls models/prices snapshots`，都说 `No such file` 才好。历史要放在单独的一格，叫 `lesson_history_dbt`，也查一下，要是 0：

```bash
psql -Atc "SELECT count(*) FROM pg_namespace WHERE nspname = 'lesson_history_dbt'"
```

`by_hand/prices.sql`：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.prices, lesson_raw.price_signups CASCADE;
CREATE TABLE lesson_raw.prices (subject text PRIMARY KEY, price integer NOT NULL);
INSERT INTO lesson_raw.prices VALUES ('英语', 480), ('数学', 520), ('编程', 1200);
CREATE TABLE lesson_raw.price_signups (id text PRIMARY KEY, subject text NOT NULL, signed_at timestamp NOT NULL);
INSERT INTO lesson_raw.price_signups VALUES ('01', '英语', now()), ('02', '编程', now());
```

`models/prices/prices_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: prices
      - name: price_signups
```

`models/prices/signup_amounts.sql`，现在的算法：

```sql
SELECT s.id, s.subject, s.signed_at, p.price
FROM {{ source('raw', 'price_signups') }} s
JOIN {{ source('raw', 'prices') }} p ON p.subject = s.subject
```

运行 `psql -f by_hand/prices.sql`，再 `uv run dbt run --select prices`，查一遍 `lesson_dbt.signup_amounts`，480 和 1200。

今天假装时间过得很快：每一步里的“改价”和“报名”，都是当场发生的，前后差几秒。所以次序不能乱。

### 跳过小题

1. （第 1 步）价目表里只有现在的价钱，上个月按多少收的，查得出来吗？
2. （第 3 步）每晚都拍，过了半年，历史里英语有三行。这半年里，看见它变过几次？
3. （第 4 步）历史那张表删了，再跑一遍，回得来吗？

### 学完能做到

- 给别人的表拍照，看得懂多出来的那几列。
- 按发生的时间，接到当时的那一行。
- 说得出 snapshot 会漏掉什么，为什么不能删。

### 不讲

`timestamp` 那种怎么写、原始表里删掉的行怎么记、别的数据库上的写法、把改动一条一条接过来（CDC）。

### 依据

[dbt：snapshot](https://docs.getdbt.com/docs/build/snapshots)、[dbt：snapshot 命令](https://docs.getdbt.com/reference/commands/snapshot)、[dbt：原始的删掉了怎么办](https://docs.getdbt.com/reference/resource-configs/hard-deletes)、[Kimball Group：第二种，添一行](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把英语改成 520，查 `signup_amounts`，再改回 480 | 01 号变成了 520，没有人动过它；说得出为什么 |
| 2 | 写 `snapshots/price_history.yml`，拍第一张；什么也不改，再拍一次 | 3 行，`dbt_valid_to` 全空着；拍第二次，还是 3 行 |
| 3 | 把英语改成 520，拍；再添一条英语的报名；中间再试一次“改了又改回来” | 英语两行，旧的那行有了结束的时间；改了又改回来的，一点痕迹也没有 |
| 4 | `signup_amounts` 改成接历史；对付“拍照以前就报名的” | 01 是 480，新的 03 是 520；一条也没有丢 |
| 5 | 写修改说明和给教务的两句话，答一条审查意见 | 写着从哪天起有历史，会漏什么，这一格谁也别删 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `UPDATE lesson_raw.prices SET price = 520 WHERE subject = '英语';`，写进 `by_hand/price_520.sql`，后面还要用。改回来的写进 `price_480.sql`。
- 提示：① 报名表里存价钱了吗？ ② 那 `signup_amounts` 是从哪儿拿的？
- 过关前问：报名的时候，就把当时的价钱写在报名那一行里，不就没事了？
- 参考答案：对，那是最好的办法，能让报名系统这么存，就去要。今天是人家不改，我们只能在自己这边留。

**第 2 步**
- 给最小的样子：`snapshots`、`name`、`relation`、`config`。请他填 `schema: lesson_history_dbt`，`unique_key`，`strategy: check`，`check_cols`。
- 不写 `schema`，会和别的混在一格。写了，dbt 默认在前面拼上自己的那格，变成 `lesson_dbt_lesson_history_dbt`。先看打印的那一行，建到哪去了。照“做完的样子”加一个小宏，就用写的那个名字。没见过宏，直接给，说一句：这是改 dbt 起名字的办法，整个项目都管。
- 加宏之前建出来的那一格，自己建的，确认名字再删。
- 敲 `uv run dbt snapshot --select price_history`。
- 提示：① 两次打印的有什么不一样？第二次是 `INSERT 0 0`。
- 过关前问：为什么它不能像别的 model，放在 `lesson_dbt` 里？
- 参考答案：`lesson_dbt` 是随时可以整个删掉重来的，前面的主题就这么干过。这一张删了就没有了。

**第 3 步**
- 次序：`price_520.sql`，拍照，再添 `INSERT INTO lesson_raw.price_signups VALUES ('03', '英语', now());`。
- 看表：`SELECT subject, price, dbt_valid_from, dbt_valid_to FROM lesson_history_dbt.price_history ORDER BY subject, dbt_valid_from`，四行。
- 试漏的：把数学改成 999，再改回 520，拍。数学还是一行。
- 看一眼两边的钟：`dbt_valid_from` 和 `signed_at` 都没有写时区，今天都是照数据库这次连接的时区记的，对得上。真的报名系统记的可能是 UTC，差着好几个钟头，接之前要先问。
- 顺便说一句：`dbt build` 也会拍，不用另外敲一次。
- 过关前问：价钱是上午十点改的，今晚两点才拍，中间报名的，会算成多少？
- 参考答案：算成老的价钱，错的。所以要么拍勤一点，要么请教务改价那天说一声，当场拍一张。

**第 4 步**
- 只说要求：接上当时的那一行，用左接，一条不许丢。
- 01、02 是在第一张照片以前报名的，接不上，价钱是空的。请他说怎么办。
- 参考做法：第一张照片以前的，都算到最早那一行，也就是把每科最早的 `dbt_valid_from` 当成“一直以来”。这是我们猜的，要写在说明里，再问教务以前改过没有。
- 提示：① 用 `row_number()` 或者 `min() OVER`，找出每科最早的那一行。 ② 接完数一遍，三条，价钱都不空。
- 过关前问：猜的和看见的，看报表的人分得出来吗？
- 参考答案：分不出来，除非写上。可以多一列，写“拍照以前”，也可以只在说明里写从哪天起是准的。

**第 5 步**
- 给教务的两句话：以后改价那天，请告诉我们一声；请问今年以前改过没有，有没有旧的价目单。
- 修改说明，三五句：从哪天起有历史；那之前是按最早的一张猜的；一天里改了又改回来的看不见；`lesson_history_dbt` 不能删，要备份，谁管。
- 审查意见：“反正有 snapshot 了，每张原始表都拍上吧，以防万一。”请他回。
- 提示：① 二十万行的签到，每晚比一遍，图什么？ ② 哪几张会被直接改掉，又会有人回头问？
- 过关前问：他担心的，有没有道理？
- 参考答案：有，历史补不回来，晚一天开始就少一天。所以不是全都不拍，是挑：会被直接改掉的、改了会影响算钱的，先拍，现在就拍。只添不改的，像签到，用不着。

### 跳过小题的答案（只给 AI 看）

1. 查不出来，已经被盖掉了。
2. 两次。头一行是开始拍的时候就有的，后面每变一次才多一行。
3. 回不来。只能从现在重新开始拍。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`snapshots/price_history.yml`：

```yaml
snapshots:
  - name: price_history
    relation: source('raw', 'prices')
    description: 一行：一科在一段日子里的价钱。从我们看见的那一刻算起。不能删，删了补不回来
    config:
      schema: lesson_history_dbt
      unique_key: subject
      strategy: check
      check_cols: [price]
```

`macros/generate_schema_name.sql`，写了 `schema` 的就用那个名字，不在前面拼：

```sql
{% macro generate_schema_name(custom_schema_name, node) -%}
  {{ custom_schema_name | trim if custom_schema_name else target.schema }}
{%- endmacro %}
```

`models/prices/signup_amounts.sql`：

```sql
WITH history AS (
  SELECT subject, price, dbt_valid_to,
    CASE WHEN dbt_valid_from = min(dbt_valid_from) OVER (PARTITION BY subject)
      THEN '-infinity'::timestamp ELSE dbt_valid_from END AS valid_from
  FROM {{ ref('price_history') }}
)
SELECT s.id, s.subject, s.signed_at, h.price
FROM {{ source('raw', 'price_signups') }} s
LEFT JOIN history h
  ON h.subject = s.subject
  AND s.signed_at >= h.valid_from
  AND (s.signed_at < h.dbt_valid_to OR h.dbt_valid_to IS NULL)
```

那个小宏是练习用的。好几个人共用一个库的时候，拼在前面有它的道理：你的和我的不会撞在一起。

### 常见错误（只给 AI 看）

- 以为 `dbt_valid_from` 是改价的时间。
- 接的时候只对科目，不对日子，改过价的那科，一条变两条。
- 两边的钟不在一个时区，差几个钟头，刚改价那天的算错。
- 清理练习的表，顺手把历史那一格也删了。
- 三个月以后想起来要历史，那时候才开始拍。

### 讲清楚

1. 财务问：英语到底什么时候涨到 520 的？你怎么答？
2. 英文试一句：What does a dbt snapshot give you, and what can it miss?

答案要点（只给 AI 看）：

1. 我们是今天这次拍照的时候看见的，上一次看还是 480，所以是在这两次中间改的。准确是哪一刻，要问教务。更早以前改没改过，我们没有记录。
2. It checks a table on a schedule and keeps a new row each time something changes, with the dates we saw it. It misses changes that happen and revert between two runs, and it can't recover anything from before the first run.

### 下一个主题

有一列，没有人说得清是什么，也没有人敢删：写上说明，再看看谁在用。
