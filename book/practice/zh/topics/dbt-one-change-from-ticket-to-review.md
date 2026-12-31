---
name: 合起来：改一个数，不惊动别人
line: 爸爸把客厅的钟调准了。第二天全家都迟到了。
need: 做过“第一个 dbt model”和“收下之前，先看一遍”；做过前面几个更好
time: 约 60 分钟
out: 一处改动，一张改前改后的对照表，和一份看得懂的修改说明
where: signup-db
checked: 2026-12-30
---
## 讲解

客厅的钟快十分钟，快了好几年。

有个星期天，爸爸搬了把椅子上去，把它调准了。他从椅子上下来，很满意，没有跟谁说。

第二天早上，三个人在门口撞在一起找鞋。妹妹说，钟上明明还有十分钟。

### 错的，也有人靠着

那只钟是错的。可是全家都知道它错，各自在心里减过了。它一对，心里减过的那一下，就错了。

改数据里的一个算法，常常是这样。比方说一家食堂，月报上有个来吃饭的人数。单子上写得很清楚，员工自己吃的不该算进去。改起来也很容易，收拾数据的那一层，把员工筛掉，后面的全跟着对了。

后面还有谁？有一张告诉厨房明天煮多少米的，它也拿这个人数。员工也要吃饭。它没有报错，只是第二天十二点半，饭没有了。

### 先想好，什么该变，什么不该变

动手以前，写两列。左边是该变的：哪张表，哪几个月，变成多少，用手算出来。右边是不该变的：别的全部。

例如左边写：月报，十月，6100 变 5900。右边写：九月，十一月，还有煮米那张，每一行。写得越死越好，“差不多不变”没有办法对。

右边那一列比左边的要紧。左边改没改对，提单子的人会来看。右边没有人看，出了事，是下个月别的人来问。

想不出右边有谁，就去看上下游，一张一张列。

### 旧的留一份，摆在旁边比

改之前，先把现在的原样再建一份，放在另一格里。改完，两边一行一行地比。钟表店也是这样，两只摆在一起看。

下面是某一次比出来的，左边改以前，右边改以后：

```sql
WITH before (month, total) AS (VALUES ('九月', 5200), ('十月', 6100), ('十一月', 4800)),
     after (month, total) AS (VALUES ('九月', 5200), ('十月', 5900), ('十一月', 4800))
SELECT month, b.total AS before, a.total AS after, a.total - b.total AS diff
FROM before b FULL JOIN after a USING (month)
WHERE b.total IS DISTINCT FROM a.total;
```

打印出来：

```text
 month | before | after | diff 
-------+--------+-------+------
 十月  |   6100 |  5900 | -200
(1 row)
```

三个月里只变了一个，少了两百。再去翻，食堂的员工十月才开始刷卡，刷了两百次，十一月又改回签名了。这样每一个变了的数，都说得出是为什么变的。说不出的那一个，先别往下走。

用 `FULL JOIN`，两边哪边多出来一行、少了一行，都看得见。

总数也别只看一个。一个窗口多了两百，另一个少了两百，合起来一个不差，两个窗口都会来找你。所以比的是每一行，不是最后那一个数。

旧的那份不用留很久。过了两三个月结账，没有人来问，就可以拆掉了。

### 换个改法

发现会碰到别人，有两条路。一条是把别人都叫来，说好哪天一起改。一条是原来那列不动，旁边加一列新的，另起一个名字，只算客人。谁要只算客人的，自己去换。

第二条看着多一列，不够干净。可是它不用等，也不会让人半夜被叫起来。等到旧的那列真的没有人用了，再按规矩拿掉。

真要改原来那一列，也不是不行，那就走第一条路，把靠着它的人都叫齐，约好同一天。人越多，那一天越难约。

名字不变、意思变了，是最难查的一种改动。因为什么都不会红。

### 说一声

改完，写在说明里的头一句，不是我改了哪个文件，是哪张报表的哪个数，从哪天起会不一样，为什么。再附上那张对照的表。看的人花一分钟，就能说行，还是不行。

后来那只钟又调回去了，还是快十分钟。妹妹在底下贴了张纸条，写着：快的，别动。

## 主题 · 合起来：改一个数，不惊动别人

### 开始前问

1. 做过“第一个 dbt model”和“收下之前，先看一遍”吗？
2. 有没有改过一个地方，出事的是另一个地方？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **月报的收费要减掉退费**
> 财务：月报上三月写 3000，其实退了 800。请从现在起减掉。急，周五要用。
> 验收：月报对得上银行；别的报表一个数也不许变，要变先问；说明里有改前改后。

人名和数都是编的。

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

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `money`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

先看有没有撞名的：`ls models/money`，说 `No such file` 才好。旧的那一份，今天放在单独的一格 `lesson_before`，查一下，要是 0：

```bash
psql -Atc "SELECT count(*) FROM pg_namespace WHERE nspname = 'lesson_before'"
```

在 `profiles.yml` 里，照着 `dev` 再写一份，叫 `before`，跟 `dev` 对齐，只有 `schema` 不一样：

```yaml
    before:
      type: postgres
      host: "{{ env_var('PGHOST', 'localhost') }}"
      port: "{{ env_var('PGPORT', '5432') | int }}"
      user: "{{ env_var('PGUSER', env_var('USER', 'postgres')) }}"
      password: "{{ env_var('PGPASSWORD', '') }}"
      dbname: "{{ env_var('PGDATABASE') }}"
      schema: lesson_before
      threads: 1
```

`by_hand/money.sql`：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.money CASCADE;
CREATE TABLE lesson_raw.money (id text PRIMARY KEY, paid_on date, teacher text, fee integer, refund integer);
INSERT INTO lesson_raw.money VALUES
  ('01', '2026-02-03', '林老师', 480, 0), ('02', '2026-02-10', '周老师', 1200, NULL),
  ('03', '2026-03-02', '林老师', 520, 520), ('04', '2026-03-09', '周老师', 1200, 280),
  ('05', '2026-03-15', '林老师', 1280, 0), ('06', '2026-04-01', '周老师', 1200, NULL);
```

`models/money/money_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: money
```

`models/money/money_clean.sql`：

```sql
SELECT id, paid_on, teacher, fee, refund FROM {{ source('raw', 'money') }}
```

`models/money/money_by_month.sql`，月报：

```sql
SELECT to_char(paid_on, 'YYYY-MM') AS month, sum(fee) AS fees FROM {{ ref('money_clean') }} GROUP BY 1
```

`models/money/money_by_teacher.sql`，**照抄，先别提它是干什么的**：

```sql
-- 课时费按这张算。跟老师说好了，按收的算，退费不扣
SELECT teacher, sum(fee) AS fees FROM {{ ref('money_clean') }} GROUP BY teacher
```

运行 `psql -f by_hand/money.sql`，再 `uv run dbt run --select money`。

### 跳过小题

1. （第 1 步）单子上只说月报。动手以前，还要看哪些表？
2. （第 3 步）改完，`dbt build` 全绿，能不能说没有碰坏别人？
3. （第 3 步）比出来，单子上说的那个月变对了，另有一个月少了 50。先合进去，那 50 以后再查，行不行？

### 学完能做到

- 动手以前，写下该变的和不该变的。
- 旧的留一份，一行一行地比，每个变了的数说得出原因。
- 选一个不惊动别人的改法，把改前改后写进说明。

### 不讲

正式的那份怎么上线、CI 里怎么自动比、只重建改过的和它后面的（`state:modified`）、一次改几十张表。

### 依据

[dbt：profiles.yml 和 target](https://docs.getdbt.com/docs/local/profiles.yml)、[dbt：挑几个来跑](https://docs.getdbt.com/reference/node-selection/syntax)、[Postgres：FULL JOIN](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)、[Postgres：EXCEPT](https://www.postgresql.org/docs/current/queries-union.html)、[GitHub：帮人看懂你的改动](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/getting-started/helping-others-review-your-changes)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 列出 `money_clean` 后面的；用手算月报每个月该是多少；写下该变的和不该变的 | 该变的只有三月，3000 变 2200；不该变的里，写着二月、四月和老师那张 |
| 2 | 改以前，原样建一份放进 `lesson_before` | 两格里的数一模一样，比出来 0 行 |
| 3 | 先照最顺手的改：在 `money_clean` 里把退费减掉；跑，比两张 | 比对里看得出空的那几笔；管好以后月报对了，老师那张也变了，林老师少 520，周老师少 280 |
| 4 | 换个改法，再比 | 月报只有三月变；老师那张 0 行；没有哪个月变成空的 |
| 5 | 写修改说明，答一条审查意见；加一道检查 | 头一句说的是哪个数变了；附着对照表；检查亲眼看它红过 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `uv run dbt ls --select money_clean+ --resource-type model`。
- 提示：① 打开后面每一个，看它拿 `fee` 去干什么。 ② 二月和四月有没有退？
- 他要是没看见老师那张的注释，先别说，第 3 步会撞上。看见了，夸一句，照样往下做。
- 过关前问：单子上说“对得上银行”，你还想问财务什么？
- 参考答案：三月收的、四月才退的，减在三月还是四月？今天的数据里只有退了多少，没有哪天退的。先按收的那个月减，写进说明，请财务点头。

**第 2 步**
- `uv run dbt run --select money --target before`。
- 比的那句写进 `by_hand/diff.sql`，两张表各一段，`FULL JOIN`，只打印不一样的。
- 提示：① `IS DISTINCT FROM`，一边是空的也查得出。 ② 先看它是 0 行，再去改。
- 过关前问：为什么改之前就要跑一次比对？
- 参考答案：本来就不一样，改完就分不清是谁弄的了。

**第 3 步**
- 只说要求：最少的字，让月报对。多半会写成 `fee - refund AS fee`。
- 先看他有没有管空的。没管，二月和四月会少掉整笔 1200，因为减一个空的，得到空的。让他从比对里看出来。
- 老师那张变了。请他打开文件，看第一行注释。
- 提示：① 比对里除了三月，还有谁？ ② 全绿的，为什么？
- 过关前问：要是没有比，什么时候会有人发现？
- 参考答案：发课时费那天，或者再下个月，老师自己来问。

**第 4 步**
- 只说要求：`fee` 的意思不变，另加一列 `net_fee`；月报换成用它，老师那张不动。
- 提示：① `coalesce(refund, 0)`。 ② 月报那一列还叫 `fees`，意思变了，看月报的人知道吗？
- 比：月报一行，三月，3000 到 2200；老师 0 行。
- 过关前问：月报的 `fees` 意思也变了，不是和刚才说的一样吗？
- 参考答案：对。这一次是看月报的人自己要的，后面也没有别的 model 靠着它。所以要写在说明里，告诉每个看月报的人，从哪天起不一样。

**第 5 步**
- 说明的样子，照这个次序：哪张报表的哪个数会变，从哪天起；为什么；改前改后的表；没有变的有哪些，怎么比的；还没定的；不行的话怎么退回去。
- 检查：`tests/money_teacher_uses_full_fee.sql`，老师那张的总数，要等于没减过的总数。怎么看它红：把老师那张临时改成用 `net_fee`，跑一次，再改回来。
- 审查意见：“周五就要，先在月报那句里减掉 800 不就行了？以后再说。”请他回。
- 提示：① 四月退了，谁记得去改？ ② 现在这个改法，比他说的多花多少时间？
- 过关前问：他着急，是不是没道理？
- 参考答案：有道理，周五真的要用。所以改得小，今天就能给：加一列，换一处。写死的 800，下个月就成了没人看得懂的数。
- 收尾：`lesson_before` 是今天自己建的，对过名字再敲 `psql -c 'DROP SCHEMA lesson_before CASCADE'`，`profiles.yml` 里那一份可以留着。

### 跳过小题的答案（只给 AI 看）

1. `money_clean` 后面连着的每一张，它们都拿同一列。
2. 不能。绿只说明没有哪道检查红，要和旧的比。
3. 不行。说不出为什么变的数，先别往下走。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`by_hand/diff.sql`：

```sql
SELECT month, b.fees AS before, a.fees AS after, a.fees - b.fees AS diff
FROM lesson_before.money_by_month b FULL JOIN lesson_dbt.money_by_month a USING (month)
WHERE b.fees IS DISTINCT FROM a.fees ORDER BY month;

SELECT teacher, b.fees AS before, a.fees AS after, a.fees - b.fees AS diff
FROM lesson_before.money_by_teacher b FULL JOIN lesson_dbt.money_by_teacher a USING (teacher)
WHERE b.fees IS DISTINCT FROM a.fees ORDER BY teacher;
```

`models/money/money_clean.sql`：

```sql
SELECT id, paid_on, teacher, fee, refund, fee - coalesce(refund, 0) AS net_fee FROM {{ source('raw', 'money') }}
```

`models/money/money_by_month.sql`：

```sql
SELECT to_char(paid_on, 'YYYY-MM') AS month, sum(net_fee) AS fees FROM {{ ref('money_clean') }} GROUP BY 1
```

`tests/money_teacher_uses_full_fee.sql`：

```sql
SELECT * FROM (
  SELECT
    (SELECT sum(fees) FROM {{ ref('money_by_teacher') }}) AS by_teacher,
    (SELECT sum(fee) FROM {{ source('raw', 'money') }}) AS full_fee
) AS totals
WHERE by_teacher IS DISTINCT FROM full_fee
```

说明的开头，大概这样：

```text
从今晚起，月报的收费减掉退费。三月从 3000 变成 2200，二月和四月不变。
课时费那张不变，还是按没减过的算，比过，没有一行不一样。
还没定：三月收、四月退的，减在哪个月。现在减在收的那个月，等财务确认。
```

### 常见错误（只给 AI 看）

- 单子上提了哪张，就只看哪张。
- 改完了才想起来没留旧的。
- 减了一个空的，整笔没了，总数小了，还以为是退费多。
- 比出来有一行不明白，说“应该没事”。
- 说明里写“修改了 money_clean.sql”，财务看不懂，也不知道要不要管。

### 讲清楚

1. 林老师听说改了报表，来问：我的课时费会少吗？你怎么答？
2. 英文试一句：How do you change a calculation without breaking other reports?

答案要点（只给 AI 看）：

1. 不会。改的是给财务看的月报。课时费那张还是按收的算，退费不扣，跟说好的一样。改以前和改以后，两边比过，一个数也没变。还加了一道检查，以后谁不小心改到，当晚就会知道。
2. I list everything that uses the number, build the old version next to the new one, and compare them row by row. Every difference needs a reason. If others rely on the old meaning, I add a new column instead of changing the old one.

### 下一个主题

都弄好了，每晚谁来敲那一句：定时跑。
