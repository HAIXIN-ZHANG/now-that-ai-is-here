---
name: 先洗，再晒，再叠：第一个 dbt model
line: 衣服叠得很整齐。是湿的。
need: 会写 SELECT 和 GROUP BY，见过 VIEW；装好了 Postgres 和 uv
time: 约 60 分钟
out: 一个能跑的 dbt 小项目，两个 model，谁先谁后不用人记
where: signup-db
checked: 2026-12-30
---
## 讲解

我从外面回来，床上放着一摞衣服，叠得很整齐，边都对齐了。

我抱起来往柜子里放，觉得沉。摸了一下，是湿的。

我妈洗的，我爸叠的。中间本来还有一步，两个人都以为对方做了。

### 每一步都没有错

报表也是这么湿的。

一份月报，后面常常跟着好几个 SQL 文件：先收拾，再汇总，再算比例。写的人知道次序，写在文件名里，1、2、3，或者写在一份说明里，或者只在脑子里。

有一天他休假，别人先跑了 3，再跑 1。没有一句报错。3 要的那张表在那儿，是昨天的，它就拿昨天的算了。数字很整齐，边都对齐了。

加到二十几个文件，还分出岔来，两份报表都要用同一张收拾过的表，就更没有人说得清，改了这一个，后面要重跑哪几个。

### 把“谁要用谁”写进去

dbt 管的就是这一段。它不会替你收拾数据，SQL 还是你写，算还是数据库算。你只写一句 `SELECT`，说这张表长什么样，放进一个文件里。建表的那些话，`CREATE`、先删旧的，它替你包上。这样一个文件，它叫 **model**，文件名就是建出来的名字。

要用另一个 model 的时候，不写表名，写 `ref`。下面是洗衣店的两个，第一个叫 `bags_weighed.sql`：

```sql
SELECT bag, washed_on, grams / 1000.0 AS kg FROM lesson_shop.bags
```

第二个叫 `kg_by_day.sql`：

```sql
SELECT washed_on, sum(kg) AS kg FROM {{ ref('bags_weighed') }} GROUP BY washed_on
```

两层花括号里的，不是 SQL，是说给 dbt 听的。它读到这里，知道了两件事：这儿要换成真的表名；`kg_by_day` 要排在 `bags_weighed` 后面。敲一次 `dbt run`，去掉前面的钟点，它打印的是：

```text
1 of 2 START sql view model lesson_shop_dbt.bags_weighed ....................... [RUN]
1 of 2 OK created sql view model lesson_shop_dbt.bags_weighed .................. [CREATE VIEW in 0.04s]
2 of 2 START sql view model lesson_shop_dbt.kg_by_day .......................... [RUN]
2 of 2 OK created sql view model lesson_shop_dbt.kg_by_day ..................... [CREATE VIEW in 0.02s]
```

谁先谁后，没有人告诉过它。它把每个文件里的 `ref` 都看了一遍，自己排的。前面那步要是没做成，后面的它就不做，写一个 `SKIP`。湿衣服不会有人去叠。

### 直接写表名，会怎样

也能跑，也说成功。把 `ref` 换成 `lesson_shop_dbt.bags_weighed`，那张表昨天建过，还在。只是 dbt 不知道这两个有关系了，排在前面还是后面，看运气。排反了，要么算出来的是上一次的数，要么整张不见了，它照样说成功；换个空的库，或者新来一个同事，第一次跑，就说没有这张表。

换个地方跑，也靠它。你自己试的时候，表建在你的一格里，正式的在另一格，SQL 一个字不改，`ref` 会换成该去的那一格。写死的不会，你在自己这边试，读的是正式的那张。

### 建出来的，是张表，还是一句话

不特别说的话，dbt 建的是 view。view 不存数，存的是那句 `SELECT`，有人看，才现算一次。省地方，数总是新的，可是慢的那句，每看一次都慢一次。

在文件头上写一句，可以让它建成真的表。表是跑的那一刻算好的，看着快；原始的后来又变了，它不知道，要等下一次跑。前面收拾的用 view，最后给人看的用表，是个常见的开头，不是规矩。

### 它不管的

数怎么从别处搬进数据库，它不管。每晚几点跑，它也不管，要另外有人叫它。只有两三句 SQL，一个人用，一年跑一次的，写进一个文件，从上到下，也很好。

那摞衣服又挂出去了。领子上叠过的那道印子，到晚上还在。

## 主题 · 先洗，再晒，再叠：第一个 dbt model

### 开始前问

1. 写过 `CREATE VIEW` 吗？view 里存的是数，还是那句 `SELECT`？
2. 用过 `uv add` 装包吗？
3. 有没有几个脚本要按次序跑，次序只有一个人知道？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **月报次序跑反了，少了一笔**
> 月报要依次跑 `1_clean.sql`、`2_month.sql`。昨天换人值班，次序跑反了，没有报错，三月少 520，下午才发现。
> 验收：换成 dbt，一句命令跑完；谁先谁后写在代码里，不写在说明里；新来的人照着做，第一次就跑得起来；密码不进文件。

人名和钱都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`，今天在里面建一个 dbt 项目，后面几个 dbt 的主题接着用。先进到 `signup-db`。没有这个文件夹，或者没装过 Postgres 的，先去做“装 Postgres，连上去”。

```bash
source ./pg.sh
```

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，dbt 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的换成它：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

密码由对方自己在终端里打，不要发给 AI。后面的 `psql -f 文件.sql`，走 Docker 的都写成 `psql < 文件.sql`。

看看连的是哪个库，再看有没有撞名的：

```bash
psql -Atc "SELECT current_database(), (SELECT count(*) FROM pg_namespace WHERE nspname IN ('lesson_raw', 'lesson_dbt'))"
```

看到 `signup|0` 才往下做，当时自己另起了库名的，前面是那个名字。后面不是 0，说明已经有一格同名的，不记得是自己做这个主题时建的，就停下来换名字，后面的文件也跟着换。

再看有没有撞名的文件夹：`ls dbt`，说 `No such file` 才好，已经有的，下面换个名字。然后建项目文件夹，进去：

```bash
uv init --bare dbt
```

```bash
cd ./dbt
```

装两个包，要连网，会带进来几十个别的：

```bash
uv add dbt-core dbt-postgres
```

2026 年 12 月 30 日，这个主题用 Python 3.15、dbt-core 1.12.0 和 dbt-postgres 1.11.0 跑过。装不上的，先看报错里说的是不是 Python 的版本，再去看 dbt 官网写着支持哪几个。

用 VS Code 打开 `dbt` 这个文件夹。`dbt_project.yml`，这个项目叫什么：

```yaml
name: signup
version: "1.0"
profile: signup
flags:
  send_anonymous_usage_stats: false
```

最后两行是不往外发使用情况，dbt 不写的话是会发的。

`profiles.yml`，怎么连数据库。地址和密码都从刚才的环境变量里拿，文件里一个也没有：

```yaml
signup:
  target: dev
  outputs:
    dev:
      type: postgres
      host: "{{ env_var('PGHOST', 'localhost') }}"
      port: "{{ env_var('PGPORT', '5432') | int }}"
      user: "{{ env_var('PGUSER', env_var('USER', 'postgres')) }}"
      password: "{{ env_var('PGPASSWORD', '') }}"
      dbname: "{{ env_var('PGDATABASE') }}"
      schema: lesson_dbt
      threads: 1
```

`.gitignore`：

```text
.venv/
target/
logs/
```

再建一个文件夹 `by_hand`，里面三个文件，是现在的做法。`by_hand/0_raw.sql`，原始的：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.signups CASCADE;
CREATE TABLE lesson_raw.signups (id text PRIMARY KEY, signed_on text, student text, subject text, fee text);
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-02-11', '小林', '英语', '480'), ('02', '2026-02-20', '阿雅', ' 数学', '520'),
  ('03', '2026-03-05', '小周', '编程', '1,200'), ('04', '2026-03-08', '小北', '英语 ', '480'),
  ('05', '2026-03-21', '阿青', '数学', '520');
```

`by_hand/1_clean.sql`：

```sql
DROP TABLE IF EXISTS lesson_raw.clean;
CREATE TABLE lesson_raw.clean AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM lesson_raw.signups;
```

`by_hand/2_month.sql`：

```sql
DROP TABLE IF EXISTS lesson_raw.month;
CREATE TABLE lesson_raw.month AS
SELECT to_char(signed_on, 'YYYY-MM') AS month, sum(fee) AS fees, count(*) AS signups
FROM lesson_raw.clean GROUP BY 1;
SELECT * FROM lesson_raw.month ORDER BY month;
```

做完不想留了，先敲 `psql -Atc 'SELECT current_database()'`，还是开头那个库，再敲 `psql -c 'DROP SCHEMA lesson_raw, lesson_dbt CASCADE'`。后面还要做 dbt 的，先留着。

### 跳过小题

1. （第 1 步）月报的数和昨天一模一样，也没有报错。能说今天没有新的单子吗？
2. （第 3 步）把一个 model 的文件改名，让它排在字母最前面。dbt 会先跑它吗？
3. （第 4 步）一张收拾过的表算得很慢，几个人每天要开几十次。做成 view 还是表？

### 学完能做到

- 建一个 dbt 项目，连上数据库，密码不进文件。
- 把一句 `SELECT` 写成 model，用 `ref` 接上另一个，看它自己排次序。
- 说得出 view 和表差在哪，直接写表名坏在哪。

### 不讲

给原始表登记的 source、自带的检查、只算新来的 incremental、别人写好的包、dbt 的网页版。

### 依据

[dbt：SQL model](https://docs.getdbt.com/docs/build/sql-models)、[dbt：ref](https://docs.getdbt.com/reference/dbt-jinja-functions/ref)、[dbt：view 和表](https://docs.getdbt.com/docs/build/materializations)、[dbt：连 Postgres](https://docs.getdbt.com/docs/local/connect-data-platform/postgres-setup)、[dbt：挑几个来跑](https://docs.getdbt.com/reference/node-selection/syntax)、[dbt：不发使用情况](https://docs.getdbt.com/reference/global-configs/usage-stats)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照次序跑 0、1、2；加一行新的，故意先跑 2 再跑 1，看月报 | 三月先是 2200；加了 520 以后，月报还是 2200，没有报错 |
| 2 | 敲 `uv run dbt debug`；写第一个 model `models/stg_signups.sql`，跑起来 | 看到 `All checks passed!`；`lesson_dbt` 里有了一个 view，6 行，钱是数字 |
| 3 | 写第二个 `models/fees_by_month.sql`，用 `ref`；再把 `ref` 换成表名，看它坏 | 二月 1000，三月 2720；换成表名以后，两个都说成功，月报却不见了；清空了再跑，报 `does not exist`；换回来就好 |
| 4 | 把月报改成表；再加一行新的，不跑，看两边各是多少，再跑 | 不跑的时候，view 里 7 行，月报还是老数；跑完，三月 3920 |
| 5 | 写修改说明和给新人的四行说明，答一条审查意见 | 说明里没有“先跑哪个”；密码没有出现在 Git 要存的文件里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 在 `dbt` 里运行 `psql -f by_hand/0_raw.sql`，再 1，再 2。二月 1000，两笔；三月 2200，三笔。
- 加一行：把 `INSERT INTO lesson_raw.signups VALUES ('06', '2026-03-28', '老郑', '数学', '520');` 写进 `by_hand/add_6.sql`，跑一次。再先 2，后 1。
- 提示：① 2 跑的时候，`clean` 里有几行？ ② 现在再单独跑一次 2，会怎样？
- 过关前问：在文件名里写上 1、2，不是已经说清次序了吗？
- 参考答案：写给人看的，人会漏。改了 1，要不要重跑 2，文件名也没说。

**第 2 步**
- `dbt debug` 连不上，先看是不是换了新的终端，没有 `source ../pg.sh`。
- 只说要求：把 `1_clean.sql` 里的 `SELECT` 拿出来，放进 `models/stg_signups.sql`，`DROP` 和 `CREATE` 都不要，结尾不写分号。`stg` 是 staging，意思是刚收拾过、还没汇总的，很多人这么起头。
- 敲 `uv run dbt run`，再看 `target/run/signup/models/stg_signups.sql`，那是它真正交给数据库的。
- 提示：① 报错在分号附近，把它去掉。 ② 名字从哪来的？文件名。
- 过关前问：`lesson_dbt` 这一格，是谁建的？
- 参考答案：dbt 建的，照 `profiles.yml` 里的 `schema`。换个人，换个名字，就建在他自己的一格里，互相不碰。

**第 3 步**
- 只说要求：月报的 `SELECT` 也搬过来，`FROM` 后面写 `{{ ref('stg_signups') }}`。跑一次，看打印的次序。文件名按字母排，`fees` 在 `stg` 前面，它却先跑 `stg`。
- 弄坏：把 `ref` 换成 `lesson_dbt.stg_signups`，跑一次。这回 `fees_by_month` 先跑，两个都写着 `OK`，`PASS=2`。再去查月报，`does not exist`，没有了。
- 必讲：月报先建好，靠的是上一次的 `stg_signups`。接着 `stg_signups` 重建，dbt 把旧的那个删掉，用的是 `CASCADE`，靠着它的 view 也一起没了。有 `ref` 的时候，它知道后面要把月报重建一遍，所以不要紧。
- 再清空一次：敲 `psql -c 'DROP SCHEMA lesson_dbt CASCADE'`，确认名字是 `lesson_dbt` 才按回车，再跑，看新同事第一次会看到什么。
- 提示：① 打印的次序和刚才比，哪儿变了？ ② 新同事的库里，有没有上一次的 `stg_signups`？
- 看关系：`uv run dbt ls --select +fees_by_month`，打印它和它要用的。前面的加号，是“连它前面的一起”。
- 过关前问：清空以后报错的那次，再敲一遍 `dbt run`，会好吗？
- 参考答案：不报错了，可是没有好。又回到两个都说成功、月报不见了的样子。试一次就知道。换回 `ref`，再跑，才是真的好。

**第 4 步**
- 只说要求：在 `fees_by_month.sql` 第一行写 `{{ config(materialized='table') }}`，跑一次。再加第七行，`('07', '2026-03-30', '阿木', '编程', '1200')`，不跑 dbt，两边各查一次。
- 提示：① view 里存的是什么？ ② 表是哪一刻算的？
- 过关前问：那全用 view，不是永远都新？
- 参考答案：是新，可是每看一次算一次，表大了就慢。而且开会的时候，两个人隔五分钟打开，数会不一样。给人看的那张，定时算好，写明截至几点。

**第 5 步**
- 给新人的四行：装 Postgres 和 uv；`uv sync`；`source ../pg.sh`；`uv run dbt run`。请他照着从头念一遍，看少了什么。
- 修改说明，三五句：原来怎么错的；次序现在写在哪；怎么跑；和手工那份对过，两个月都一样；没做的是定时跑，和原始表的检查。
- 敲 `git status`，看 `target`、`logs` 有没有混进来。没有用 Git 的，看 `.gitignore` 就行。
- 审查意见：“写个脚本，把两个 SQL 依次跑一遍，不就行了？还要装几十个包。”请他回。
- 提示：① 现在两个，说好半年以后呢？ ② 只改了月报，脚本要重跑哪些？
- 过关前问：什么时候他是对的？
- 参考答案：只有这两个、不会再多的时候，脚本够了。换过来的理由是：次序分了岔以后，不用人排；只重跑受影响的；各人有各人的一格。检查和说明，后面也写在同一个地方。说不出要多到哪去，就先用脚本。

### 跳过小题的答案（只给 AI 看）

1. 不能。也许前一步没有跑，它拿的还是昨天那张。
2. 不会，它不看文件名，看谁的 `ref` 里用到了谁。
3. 表。算一次存着，看的时候不用再算，只是数到上一次跑为止。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`models/stg_signups.sql`：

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

第一个里的 `lesson_raw.signups` 是直接写的，因为它不是 dbt 建的，没有 `ref` 可写。只许 `stg_` 开头的这么写，后面的都用 `ref`。原始表另有一种登记的办法，下个主题讲。

### 常见错误（只给 AI 看）

- model 里写了 `CREATE TABLE`，或者结尾留了分号。
- 换了终端，忘了 `source ../pg.sh`，报 `Env var required but not provided: 'PGDATABASE'`。
- 把密码填进 `profiles.yml`，“先试试”，然后存进了 Git。
- 改了 model，没有跑，去数据库里看，说没用。
- 删了 model 的文件，以为表也没了。dbt 不会去删，要自己删。

### 讲清楚

1. 值班的同事问：所以以后我要记住先跑哪个？你怎么答？
2. 英文试一句：Why use `ref` instead of writing the table name?

答案要点（只给 AI 看）：

1. 不用记。每晚只敲一句 `uv run dbt run`，谁先谁后写在文件里，它自己排。前面的没做成，后面的不会拿旧数接着算，会告诉你停在哪。
2. `ref` tells dbt that one model depends on another, so it can run them in the right order. It also points to the right schema, so the same SQL works on my laptop and in production.

### 下一个主题

原始表不是我们建的：给它登记，再加上第一道检查。
