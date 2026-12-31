---
name: 收下之前，先看一遍：source 和检查
line: 交接单上写着灶台有一道印子。三年以后，省了一笔押金。
need: 做过“第一个 dbt model”，会用 ref 和 dbt run
time: 约 60 分钟
out: 登记好的原始表，几道检查，和一次被拦在门口的坏文件
where: signup-db
checked: 2026-12-30
---
## 讲解

租房子那天，房东拿出一张纸，让我一样一样地看。水龙头，两个，不漏。窗帘，一副。灶台，左边有一道烫过的印子。

我说，这个也要写？房东说，现在写，是它的。走的时候写，就是你的。

### 毛病是谁带进来的

数据也是别人交到手上的。教室的系统导出一份，放进数据库，我们从那儿开始收拾。哪天它多了一行重的，少了一个名字，没有人会来说一声。它混在好的里面，一路走到报表上，到那时候再问，已经说不清是送来就这样，还是我们弄坏的。

所以收下的时候看一遍，记下来。

### 先登记

dbt 建的表，用 `ref` 去指。原始表不是它建的，它不认识，要先登记。写在一个 `.yml` 文件里：哪一格，哪张表。这叫 **source**。以后就写 `{{ source('flat', 'items') }}`，不再写死表名。

登记有两个好处。原始表搬了家，只改登记的那一行。问一句“这张表坏了，后面哪些要受牵连”，它也答得出来，因为从头到尾都连着了。

### 再写上，应该是什么样

登记的时候，顺手写几句“应该”。下面是那间屋子的单子：

```yaml
sources:
  - name: flat
    schema: lesson_flat
    tables:
      - name: items
        columns:
          - name: item
            data_tests: [not_null, unique]
          - name: state
            data_tests:
              - accepted_values:
                  name: state_is_known
                  arguments:
                    values: ['好的', '有印子', '坏的']
```

`not_null` 是不能空，`unique` 是不能重，`accepted_values` 是只许这几种。还有一种 `relationships`，说这一格里的号，在另一张表里一定找得到。dbt 自己带的就这四种，够用很久。

往表里放四行，窗帘写了两遍，有一样的状态写成“还行”，敲 `dbt test`，去掉前面的钟点，中间几行是：

```text
1 of 3 START test source_not_null_flat_items_item .............................. [RUN]
1 of 3 PASS source_not_null_flat_items_item .................................... [PASS in 0.03s]
2 of 3 START test source_unique_flat_items_item ................................ [RUN]
2 of 3 FAIL 1 source_unique_flat_items_item .................................... [FAIL 1 in 0.02s]
3 of 3 START test state_is_known ............................................... [RUN]
3 of 3 FAIL 1 state_is_known ................................................... [FAIL 1 in 0.01s]
```

### 一道检查，就是一句查询

它没有什么神秘的。每一道，dbt 都翻成一句 `SELECT`，专门去找不合格的行。找到零行，过；找到一行，`FAIL 1`。那句 SQL 它放在 `target` 里，拿出来自己跑一遍，就知道它嫌的是什么，再顺着去原来的表里找是哪一行。

看的时候留心一样：空的那格，`accepted_values` 不管。它问的是“写了的，对不对”，没写的要靠 `not_null`。两道常常放在一起。

### 拦在哪儿

单独敲 `dbt test`，是全都建好了，回头再查。报表已经是坏的了，它才告诉你。

`dbt build` 是一边建一边查：先查原始的，过了才建收拾的，再查，再往后。哪一步没过，后面靠它的都不做。昨天那张报表还好好地留着。平常跑的，多半是这一句。

### 红了以后

检查红了，不等于是我们写错了。先看是哪一种。

重的那行，两行一模一样，问过了，是导出的毛病，我们收拾的时候去掉。写法不一样的，也归我们，对成一种。名字空着的，我们不知道，编不出来，得还给教室去补。

最省事的办法是把那道检查删掉，马上就绿了。那张交接单上，灶台那一行也可以不写。

我搬走的时候，房东蹲下来看灶台，又翻出那张纸看。他说，哦，这个是它的。

## 主题 · 收下之前，先看一遍：source 和检查

### 开始前问

1. 做过“第一个 dbt model”吗？`dbt_project.yml` 还在不在？
2. 收到过一份数据，用了很久才发现送来就是坏的吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月收费一夜多了两千二**
> 昨天月报三月是 2720，今天早上 4920。代码没有人改过，教室那边昨晚重新导出了一次。
> 验收：坏的那份拦在门口，月报留着昨天的；说得出坏了几处，哪些我们改，哪些还给教室；以后再来坏的，当场就停。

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

今天会把 `lesson_raw.signups` 删掉重建，所以再看一眼里面有什么：`psql -c '\dt lesson_raw.*'`。这张 `signups` 是自己做第一个主题时建的，才往下做；不记得是谁的，就停下来。

`by_hand/export_1.sql`，前天的那份，原来的原始表会换成这一份：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.signups CASCADE;
CREATE TABLE lesson_raw.signups (id text, signed_on text, student text, subject text, fee text);
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-03-01', '小林', '英语', '480'), ('02', '2026-03-05', '阿雅', '数学', '520'),
  ('03', '2026-03-05', '小周', '编程', '1,200'), ('04', '2026-03-08', '小北', '数学', '520');
```

`by_hand/export_2.sql`，昨晚的，**照抄，先别告诉对方哪里有毛病**：

```sql
TRUNCATE lesson_raw.signups;
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-03-01', '小林', '英语', '480'), ('02', '2026-03-05', '阿雅', '数学', '520'),
  ('03', '2026-03-05', '小周', '编程', '1,200'), ('03', '2026-03-05', '小周', '编程', '1,200'),
  ('04', '2026-03-08', '小北', 'Math', '520'), ('05', '2026-03-21', NULL, '英语', '480'),
  ('06', '2026-03-28', '老郑', '数学', '520');
```

`by_hand/export_3.sql`，是问过教室以后，他们重发的。先留着，第 3 步再用：

```sql
UPDATE lesson_raw.signups SET student = '小满' WHERE id = '05';
```

两个 model 应该是这样，不一样的改成这样。`models/stg_signups.sql`：

```sql
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM lesson_raw.signups
```

`models/fees_by_month.sql`：

```sql
{{ config(materialized='table') }}
SELECT to_char(signed_on, 'YYYY-MM') AS month, sum(fee) AS fees, count(*) AS signups
FROM {{ ref('stg_signups') }}
GROUP BY 1
```

敲 `psql -f by_hand/export_1.sql`，再 `uv run dbt run --select +fees_by_month`，三月是 2720，四笔，就可以开始了。`export_2` 先不放进去。

### 跳过小题

1. （第 2 步）打印出来是 `FAIL 3`。是三道检查没过吗？
2. （第 2 步）一格必须填，又只许写两种。只放一道 `accepted_values`，够不够？
3. （第 3 步）检查只挂在最后那张报表上。换成 `dbt build`，拦得住坏的报表吗？

### 学完能做到

- 给原始表登记，用 `source` 去指。
- 写上不能空、不能重、只许这几种，看得懂红了的那句 SQL。
- 用 `dbt build` 把坏的拦在门口，分清哪些自己改，哪些还回去。

### 不讲

自己写的检查、只提醒不拦的、多久没有新数据了怎么查、`relationships` 怎么写。

### 依据

[dbt：source](https://docs.getdbt.com/docs/build/sources)、[dbt：检查](https://docs.getdbt.com/docs/build/data-tests)、[dbt：四种自带的检查怎么写](https://docs.getdbt.com/reference/resource-properties/data-tests)、[dbt：build](https://docs.getdbt.com/reference/commands/build)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `models/raw.yml`，登记原始表；把 `stg_signups` 里写死的表名换成 `source` | 再跑，还是 2720；`dbt ls` 说得出原始表后面连着谁 |
| 2 | 写四道检查，先在好的那份上全绿；放进 `export_2`，敲 `dbt test`，把红的那几句 SQL 拿出来跑 | 三道红，一道绿；说得出坏的是哪三个报名号 |
| 3 | 还原到好的那份，再放进坏的，这回用 `dbt build`；然后一处一处改 | 坏的来了，月报还是 2720；改完全绿，3720，六笔 |
| 4 | 写修改说明，和给教室的三句话；答一条审查意见 | 说明里写着哪处归谁；没有一道检查是靠删掉变绿的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `.yml` 靠缩进分层，用空格，不用 Tab。先给一个最小的样子：`sources`、`name`、`schema`、`tables`，名字请他填。`name` 起 `raw`，`schema` 是 `lesson_raw`。
- 提示：① `source` 要写两个名字，哪一格的，哪张表。 ② 报 `was not found`，对一下拼写和缩进。
- 看关系：`uv run dbt ls --select source:raw.signups+`。后面的加号，是“连它后面的一起”。
- 过关前问：原始表搬去另一格了，要改几处？
- 参考答案：只改 `raw.yml` 里的 `schema`。

**第 2 步**
- 只说要求：`id` 不能空、不能重，`student` 不能空，都写在 `raw.yml`；科目只许英语、数学、编程，写在 `models/stg.yml`，查收拾过的那张。四道。
- `accepted_values` 起个 `name`，比如 `subject_is_known`，不然中文在名字里会变成一串下划线。
- 好的那份上先跑一遍 `uv run dbt test`，全绿，才知道检查本身没写错。再 `psql -f by_hand/export_2.sql`，再 test。
- 红的三道：`student` 空，1 行；`id` 重，1 行；科目，1 行。报错下面写着 `compiled code at target/…`，用 `psql -f` 跑那个文件。`unique` 打出 `03` 和 2，科目打出 `Math` 和 1，`student` 那句只打出一格空的，因为它只选了这一列。
- 要知道是哪个报名号，自己再写一句 `SELECT * FROM lesson_raw.signups WHERE …`。03、04、05。
- 提示：① 重的那个，两行哪里不一样？ ② `student IS NULL`，不是 `= NULL`。
- 过关前问：把科目也弄成空的，哪道会红？
- 参考答案：现在的四道都不会。`accepted_values` 不管空的，得给科目加一道 `not_null`。请他加上，现在是五道。

**第 3 步**
- 先跑 `export_1`，`uv run dbt build`，全绿，2720。原来的 view 会被连带删掉，`build` 会重建。再跑 `export_2`，再 `build`。
- 看打印：原始表那两道红了，后面的全是 `SKIP`。查月报，还是昨天的。留得住，是因为月报建成了表；要是 view，原始的一换，它当场就跟着变，拦不住。
- 然后改。① 重的：两行一字不差，教室说是导出按了两次，`stg_signups` 里写 `SELECT DISTINCT`；`unique` 从原始表那边挪到 `stg.yml`，因为原始的以后还会重。 ② `Math`：在 `stg_signups` 里对成“数学”。 ③ 没有名字：不许填“不知道”混过去，跑 `export_3`，当作教室补了。
- 提示：① 前面的没过，后面的只写 `SKIP`，不是好了，是还没查。 ② 一次只改一处，跑一次。
- 过关前问：下次同一个号来了两行，钱不一样，`DISTINCT` 去得掉吗？
- 参考答案：去不掉，`unique` 会红，正好。哪一行是对的，我们不知道，要去问。

**第 4 步**
- 给教室的三句话：哪个号没有名字；同一次导出里 03 出现了两遍；科目以后请写中文，或者告诉我们还会有哪些写法。不写“你们的数据有问题”。
- 审查意见：“检查红了就没有新报表，大家早上看不到。我看把 `student` 那道删了吧，报表上又没有名字。”请他回。
- 提示：① 报表上没有名字，那没有名字的那笔钱，算不算？ ② 谁还在用 `stg_signups`？
- 过关前问：他哪里说得对？
- 参考答案：这张月报确实用不着名字，为它停一整天不值得。可以改成只提醒，不拦，这是下个主题的事。删掉就再也没有人知道了。先问清楚谁在用。

### 跳过小题的答案（只给 AI 看）

1. 不是，是这一道的查询找到了三行。零行才算过。
2. 不够，空着的它放过去。再加一道 `not_null`。
3. 拦不住，要等它建好了才查得了。得挂在前面那几张上。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`models/raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: signups
        columns:
          - name: id
            data_tests: [not_null]
          - name: student
            data_tests: [not_null]
```

`models/stg.yml`：

```yaml
models:
  - name: stg_signups
    description: 一行：一次报名。去掉导出时重的，科目对成一种写法
    columns:
      - name: id
        data_tests: [unique]
      - name: subject
        data_tests:
          - not_null
          - accepted_values:
              name: subject_is_known
              arguments:
                values: ['英语', '数学', '编程']
```

`models/stg_signups.sql`：

```sql
SELECT DISTINCT
  id, signed_on::date AS signed_on, student,
  CASE trim(subject) WHEN 'Math' THEN '数学' ELSE trim(subject) END AS subject,
  replace(fee, ',', '')::integer AS fee
FROM {{ source('raw', 'signups') }}
```

第 2 步的时候，`unique` 还写在 `raw.yml` 的 `id` 下面。

### 常见错误（只给 AI 看）

- 缩进差一格，`data_tests` 写到了表的下面，dbt 不一定报错，检查却没有了。数一数打印的是不是那么多道。
- 只跑 `dbt test`，以为拦住了。
- 看见 `FAIL 1`，以为是 1 道没过。那是 1 行。
- `CASE` 忘了 `ELSE`，别的科目都变成空的。
- 为了变绿，把 `Math` 加进许可的那几种里。

### 讲清楚

1. 财务问：昨晚的数怎么没出来？你怎么答？
2. 英文试一句：What does a dbt test actually do?

答案要点（只给 AI 看）：

1. 昨晚教室送来的那份有三处不对，有一行重的，有一处科目换了写法，还有一位没有名字。我们拦下来了，您看到的是前一天的，2720，没有错。已经改好，新的是 3720。
2. A dbt test is a query that looks for bad rows. If it finds none, it passes. With `dbt build`, a failed test also stops everything downstream, so yesterday's report stays in place.

### 下一个主题

四种自带的说不出来的规矩，自己写一句；有的要拦，有的只提醒。
