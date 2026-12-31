---
name: 彩排：拿几行假的，先算一遍
line: 戒指还没到，新郎先拿钥匙圈练。
need: 做过“第一个 dbt model”，会写 CASE
time: 约 60 分钟
out: 三个 unit test，两个改好的毛病，和一条先写考题再写代码的新规矩
where: signup-db
checked: 2026-12-30
---
## 讲解

婚礼前一天，大家在空的厅里走了一遍。

新娘没穿婚纱，穿的是拖鞋。戒指在保险柜里，新郎拿自己的钥匙圈代替。伴郎从侧门进来，把钥匙圈递过去，新郎去接，掉了，滚到第三排椅子下面。

司仪说，没事，明天这里铺个毯子。

### 今天没有，不等于不会有

一段算钱的 SQL 写好了，拿真的数据跑，跟手里的几张单子一对，都对。于是放上去。

真的数据，只有已经发生过的事。规矩里写着“满八小时，按一天算”，可是到今天为止，车不是用了五个钟头，就是用了十个，没有人正好用八个。写成了“超过八小时”，也没有人发现。等到第一个正好八小时的来了，账单已经寄出去了。

检查也看不出来。六百四十，不空，不重，是个好好的数。

### 自己编几行

所以不等它来，先编一行：一辆车，八小时。应该收多少，照合同用手算好，六百。写在 `.yml` 里，这叫 **unit test**：

```yaml
unit_tests:
  - name: eight_hours_is_a_day
    model: car_fees
    given:
      - input: source('wedding', 'cars')
        rows:
          - {car: 白的, hours: 5}
          - {car: 黑的, hours: 8}
    expect:
      rows:
        - {car: 白的, fee: 400}
        - {car: 黑的, fee: 600}
```

`given` 是假装原始表里只有这两行，`expect` 是照规矩应该算出来的。真的表它一行不读。那段 SQL 是这样的：

```sql
SELECT car, CASE WHEN hours > 8 THEN 600 ELSE hours * 80 END AS fee
FROM {{ source('wedding', 'cars') }}
```

敲 `dbt test`，它把该是多少、算成多少，并排放着：

```text
actual differs from expected:

@@,car,fee
  ,白的 ,400
→ ,黑的 ,600→640
```

箭头左边是说好的，右边是算出来的。大于号后面，少了一个等号。

### 两种检查，查的不是一样东西

dbt 里还有一种检查，写在表的旁边，查的是**数据**：今天送来的这一批，有没有重的、空的。数据天天换，所以天天要查。

这一种查的是**写的那段算法**，数据是假的，永远是那几行。算法不改，它的结果就不会变，天天跑没有意思。改代码的时候跑，没过，就不许合进去。每晚正式的那次，可以写上 `--exclude-resource-type unit_test`，把它跳过。

两种都绿，也只是说，写下来的那几条今天没有破。

### 编哪几行

不用多。照着规矩，找它拐弯的地方：满八小时的，前面一点，正好，后面一点。再想想两条规矩碰在一起会怎样，什么都没有的那种会怎样。什么都没有，指的是价钱是零，日期没填，只有一条的人。这几种平常想不起来，编的时候倒是最省事，写一个 0 就行。

每行只为一件事，名字就写那件事，红了的时候，光看名字就知道是哪条规矩坏了。

`expect` 要用手算，对着合同算，或者去问定规矩的人。最省事的做法是把 SQL 跑一遍，把结果抄进去，那样一定是绿的，它只是在说，我现在算成什么样，就是什么样。

也不是每个 model 都要。只是改个名字、挑几列的，不用彩排。有 `CASE`、有日期、有好几条规矩叠在一起的，才值得。

### 规矩要改的时候

它最有用的一天，是半年以后。规矩要加一条，写代码的已经换了人，不知道原来为什么这么写。先把新规矩写成几行假的，红的；再改代码，改到它绿。旧的那几行也还绿着，就知道没有碰坏别的。

第二天毯子铺了。戒指没有掉。新娘的妈妈在第三排绊了一下。

## 主题 · 彩排：拿几行假的，先算一遍

### 开始前问

1. 做过“第一个 dbt model”吗？没做过“收下之前，先看一遍”也行，遇到 `source` 再讲。
2. 写过 `CASE WHEN` 吗？“满三十天”和“超过三十天”，差在哪？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **秋季班的优惠，上线前再确认一遍**
> 通告写着：开课前 30 天或者更早报名，打九折；同一个人从第二科起，每科再减 50；不管怎么减，不会小于零。
> 同事写好了，拿现在的四条报名对过，都对。去年也是这么说的，后来退了三个家长的钱。
> 验收：三条规矩各有一个考题；以后谁改这段，坏了哪条马上知道。下星期还要加一条新优惠。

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

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `autumn_signups`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

秋季班的东西单独放。先看有没有撞名的：`ls models/autumn`，说 `No such file` 才好。

`by_hand/autumn.sql`：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.autumn_signups CASCADE;
CREATE TABLE lesson_raw.autumn_signups (id text, student text, subject text, price integer, signed_on date, starts_on date);
INSERT INTO lesson_raw.autumn_signups VALUES
  ('A1', '小林', '英语', 1000, '2026-07-10', '2026-09-01'),
  ('A2', '阿雅', '数学', 1000, '2026-08-20', '2026-09-01'),
  ('A3', '小周', '编程', 2000, '2026-07-15', '2026-09-01'),
  ('A4', '小周', '英语', 1000, '2026-08-25', '2026-09-01');
```

`models/autumn/autumn_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: autumn_signups
```

`models/autumn/autumn_fees.sql`，同事写的，照抄，**先别告诉对方有几处毛病**：

```sql
WITH numbered AS (
  SELECT *,
    starts_on - signed_on AS days_early,
    row_number() OVER (PARTITION BY student ORDER BY signed_on, id) AS nth
  FROM {{ source('raw', 'autumn_signups') }}
)
SELECT id, student, subject,
  (CASE WHEN days_early > 30 THEN price * 0.9 ELSE price END
   - CASE WHEN nth > 1 THEN 50 ELSE 0 END)::integer AS fee
FROM numbered
```

`row_number()` 是给同一个人的几条排个号，先报的是 1。

运行 `psql -f by_hand/autumn.sql`，再 `uv run dbt build --select autumn`，查 `SELECT * FROM lesson_dbt.autumn_fees ORDER BY id`。

### 跳过小题

1. （第 1 步）规矩是“第三杯半价”，真的单子里还没有人买过第三杯。先编哪一行？
2. （第 2 步）红了，箭头左边是 75，右边是 80。先改哪一边？
3. （第 4 步）新规矩的考题刚写好，SQL 一个字没改，它就是绿的。可以往下走吗？

### 学完能做到

- 照着规矩，编出刚好在拐弯处的几行。
- 写 unit test，看懂它打印的哪里不一样。
- 先写红的考题，再改代码，旧的一起跑。

### 不讲

把假的数据放在单独的文件里、现在几点怎么装、别的数据库上的限制、CI 怎么接。

### 依据

[dbt：unit test](https://docs.getdbt.com/docs/build/unit-tests)、[dbt：unit test 怎么写](https://docs.getdbt.com/reference/resource-properties/unit-tests)、[dbt：挑几个来跑](https://docs.getdbt.com/reference/node-selection/syntax)、[Postgres：CASE、GREATEST](https://www.postgresql.org/docs/current/functions-conditional.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用手把四条真的算一遍，和它对；再照通告，列出还没有出现过的几种情况 | 四条都对：900、1000、1800、950；至少列出三种没出现过的 |
| 2 | 写第一个 unit test：正好 30 天、29 天、31 天；看它红，再改 | 打印里是 `900→1000`；改完绿 |
| 3 | 写另外两个：第二科；第二科是免费的。再改 | 第二科一写就绿；免费的打印 `0→-50`，改完三个都绿 |
| 4 | 新规矩来了：60 天或者更早，打八折。先写考题，再改 | 先红，后绿，旧的三个没有坏；真的四条，一条也没变 |
| 5 | 写修改说明，答一条审查意见 | 说明里有一张小表：哪条规矩，哪个考题看着 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 小林 53 天，九折，900。阿雅 12 天，1000。小周的编程 48 天，1800；英语是第二科，7 天，减 50，950。
- 没出现过的：正好 30 天；第二科也够早，两个优惠碰在一起；价钱是零的试听，又是第二科。让他自己找，别先说。
- 提示：① 三条规矩，每条在哪里拐弯？ ② 哪两条会碰到一起？
- 过关前问：九折和减 50，先打折还是先减？
- 参考答案：通告没写清楚，结果差五块。现在是先打折。要问，问到了写进说明里。不是写代码的人定。

**第 2 步**
- 写在 `models/autumn/autumn_tests.yml`。给最小的样子：`unit_tests`、`name`、`model`、`given`、`input`、`rows`、`expect`，里面的请他填。
- 三个人用三个名字，不然会撞上第二科那条规矩。日期写成 `'2026-08-02'`，带引号。九月一号往前 30 天，是八月二号；请他用 `SELECT date '2026-09-01' - 30` 算，不要心算。
- 不用写全每一列，没写的是空的；`expect` 里只写想看的那几列。
- 只跑它：`uv run dbt test --select autumn,test_type:unit`。
- 提示：① 报找不到表，是原始表还没建，unit test 要去看它的列是什么类型。 ② 箭头左边是该是的，右边是算出来的。
- 过关前问：把 `expect` 里的 900 改成 1000，也绿了，行不行？
- 参考答案：不行，900 是照通告算的。改了，就是让考题跟着错的答案走。

**第 3 步**
- 第二科：同一个人两条，都不到 30 天，1000 和 1000，应该是 1000 和 950。
- 免费的：同一个人，第一条 1000，第二条试听，价钱 0，应该是 1000 和 0。
- 提示：① 拿一个函数，在它和 0 之间挑大的，`greatest`。 ② 改完把三个一起跑。
- 第二科那个一写就绿，也要看它红一次：把 `nth > 1` 改成 `nth > 2`，跑，再改回来。
- 过关前问：真的数据里还没有试听，为什么现在就写？
- 参考答案：通告上写了“不会小于零”，说明有人想到过。等它来了再改，那位家长已经收到一张负的账单。

**第 4 步**
- 先只写考题：正好 60 天，1000，应该是 800；59 天，还是 900。跑，红。
- 再改 SQL。提示：① `CASE` 从上往下，碰到第一个对的就停。60 天的，30 天那条也对，哪个写前面？ ② 故意写反一次，看考题说什么。
- 真的四条里，最早的是 53 天，所以一条也不变。请他查一遍，再说。
- 过关前问：下个月有一条 70 天的，数对不对，靠哪一种检查？
- 参考答案：算得对不对，靠这几行假的，已经试过了。送来的价钱是不是空的、日期是不是写反了，靠天天跑的那种。

**第 5 步**
- 修改说明，三五句：改好的两处，各会影响谁；现在的四条没有变；新加的八折；先打折后减，还没有人确认。再附那张小表。
- 审查意见：“真的数据上都对过了，还写一堆假的，yml 比 SQL 还长。”请他回。
- 提示：① 正好 30 天的，真的数据里有吗？ ② 去年退钱的那三家，是怎么发现的？
- 过关前问：他说的，对哪些 model 是对的？
- 参考答案：只改名字、挑几列的，写了也是抄一遍，不用。这一个有四条规矩碰在一起，算错了要退钱，值得。

### 跳过小题的答案（只给 AI 看）

1. 买三杯的那一行，该收多少照规矩用手算。没出现过的，真的数据替你试不出来。
2. 都先别改，去看规矩怎么写的。75 照规矩没算错，就改 SQL；算错了，才改题。
3. 先停一下。不是规矩早就在了，就是题没有考到它。没红过，不知道查不查得出来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`models/autumn/autumn_tests.yml`：

```yaml
unit_tests:
  - name: thirty_days_gets_ten_percent_off
    model: autumn_fees
    given:
      - input: source('raw', 'autumn_signups')
        rows:
          - {id: a, student: 甲, price: 1000, signed_on: '2026-08-01', starts_on: '2026-09-01'}
          - {id: b, student: 乙, price: 1000, signed_on: '2026-08-02', starts_on: '2026-09-01'}
          - {id: c, student: 丙, price: 1000, signed_on: '2026-08-03', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 900}
        - {id: b, fee: 900}
        - {id: c, fee: 1000}

  - name: second_subject_is_fifty_less
    model: autumn_fees
    given:
      - input: source('raw', 'autumn_signups')
        rows:
          - {id: a, student: 甲, price: 1000, signed_on: '2026-08-20', starts_on: '2026-09-01'}
          - {id: b, student: 甲, price: 1000, signed_on: '2026-08-21', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 1000}
        - {id: b, fee: 950}

  - name: fee_is_never_below_zero
    model: autumn_fees
    given:
      - input: source('raw', 'autumn_signups')
        rows:
          - {id: a, student: 甲, price: 1000, signed_on: '2026-08-20', starts_on: '2026-09-01'}
          - {id: b, student: 甲, price: 0, signed_on: '2026-08-21', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 1000}
        - {id: b, fee: 0}

  - name: sixty_days_gets_twenty_percent_off
    model: autumn_fees
    given:
      - input: source('raw', 'autumn_signups')
        rows:
          - {id: a, student: 甲, price: 1000, signed_on: '2026-07-03', starts_on: '2026-09-01'}
          - {id: b, student: 乙, price: 1000, signed_on: '2026-07-04', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 800}
        - {id: b, fee: 900}
```

`models/autumn/autumn_fees.sql` 改过的下半段：

```sql
SELECT id, student, subject,
  greatest(0,
    CASE WHEN days_early >= 60 THEN price * 0.8 WHEN days_early >= 30 THEN price * 0.9 ELSE price END
    - CASE WHEN nth > 1 THEN 50 ELSE 0 END)::integer AS fee
FROM numbered
```

### 常见错误（只给 AI 看）

- 把跑出来的结果抄进 `expect`。
- 一个考题里放八行，考五件事，红了要猜。
- 三行用了同一个名字，撞上别的规矩，越改越乱。
- 只考正好 30 天，不考 29 天，写成“全都九折”也是绿的。
- 每晚的正式跑里也带着它。它只在改代码的时候有用。

### 讲清楚

1. 校长问：优惠这回不会又算错了吧？你怎么答？
2. 英文试一句：What is the difference between a data test and a unit test in dbt?

答案要点（只给 AI 看）：

1. 通告上写的几条，我各编了几个例子，正好踩在线上的，都照通告用手算过，现在算出来一样。还有一件要您定：又打九折又减 50 的，先算哪个，差五块。通告上没写。
2. A data test checks the real rows that arrived today. A unit test checks my SQL with a few made-up rows, so I can cover cases that haven't happened yet. I run data tests every night and unit tests when the code changes.

### 下一个主题

表越来越长，每晚从头算一遍太慢：只算新来的。
