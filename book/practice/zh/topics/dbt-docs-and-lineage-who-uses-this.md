---
name: 这一列是什么，谁在用：说明和上下游
line: 抽屉里七根充电线。没有人敢扔。
need: 做过“第一个 dbt model”，见过 `.yml` 文件；会用 grep 更好
time: 约 50 分钟
out: 每一列都有说明的表，一张看得见谁靠着谁的图，和一次敢动手的删除
where: signup-db
checked: 2026-12-30
---
## 讲解

家里有个抽屉，放充电线。一共七根，认得的有三根。

剩下四根，每年大扫除都拿出来看一遍。妈妈问，这根是谁的？爸爸说，好像是以前那个相机的。相机呢？相机早就没有了。

那扔了？爸爸想了想，说，先放着吧。

### 不敢动，是因为不知道

表里也有这样的列。叫 `flag`，叫 `type2`，叫 `amt`。建它的人也许还在，也许去了别的公司。里面有数，天天在长，看着像有人在用。

新来的人碰到它，有两种做法。一种是猜，`amt` 大概是钱，单位大概是元，拿去加了，报表大了一百倍。一种是绕开，另做一列自己的。过两年，抽屉里就有了七根。

所以每一列要答得出两句话：**这是什么，谁在用。**

### 这是什么

写在 `.yml` 里，跟表放在一起，改表的时候一眼就看见：

```yaml
models:
  - name: drawer
    description: 一行：抽屉里的一根线
    columns:
      - name: plug
        description: 接头的样子，看实物写的
      - name: watts
        description: 最多能给多少瓦，印在头上的；磨掉了就空着
      - name: old_no
        description: 不知道。问过爸爸，他说是买相机时店里贴的
```

说明不是把名字翻译一遍。“`watts`，瓦数”，等于没写。要写别人猜不到的：单位是什么，从哪儿来的，什么时候是空的，哪几种值各是什么意思。

哪些先写？不用一口气写完三百列。先写有人问过的，问一次，写一条。再写跟钱有关的，和那种看着像别的意思的。

最后那一列也是个好例子。不知道，就写不知道，写上问过谁。比编一句像样的强，编的那句会被人信上好几年。

### 说明要送到看的人手里

写在代码里，写代码的人看得见。查数据的人，多半是连着数据库在看，不会来翻你的文件。所以 dbt 可以把这些话一起写进数据库，打一句 `\d+`，就在列的旁边。它也能生成一个网页，点着看。

放两个地方不要紧，只要是从同一处出来的。手抄的那份，第二个月就对不上了。

### 谁在用

用 `ref` 写的 model，谁靠着谁，dbt 全知道，画出来是一张从左到右的图。这叫 **lineage**，上下游。敲一句 `dbt ls --select drawer+`，后面连着的就都列出来了。

有两件事它不知道，要自己补。

它只认到表，认不到列。它说这三个 model 用了这张表，至于用没用 `old_no`，得自己到那三个文件里去找。

出了 dbt，它也看不见。前台每天打开的那张表格，校长手机上的那张图，都接在后面，图上什么也没有。这种可以登记，叫 **exposure**：是什么，谁的，靠着哪几张表。登记过，动手以前就想得起来要去问谁。

### 那就扔吧

都问过了，没有人用，也别当场就删。先跟大家说一声，哪天删；改个名字，或者先从给人看的那张里拿掉，等上两个礼拜。有人来喊，马上放回去。没有人喊，再删。

听着麻烦，其实比每年拿出来看一遍省事。

今年大扫除，我们扔了三根。第二天爸爸从单位带回来一根，说，这个好像还能用。

## 主题 · 这一列是什么，谁在用：说明和上下游

### 开始前问

1. 做过“第一个 dbt model”吗？
2. 你用过的表里，有没有一列，你一直不知道是什么，也没问过？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **`hall_signups` 有几列没人说得清，想清理**
> 新来的同事把 `amt` 当成元，收费报大了一百倍。`flag` 是什么也没人敢说。还有一列 `old_code`，想删，怕有人在用。
> 验收：每一列都有说明，连着数据库也看得见；说得出 `flag` 和 `old_code` 各有谁在用；能删的，按规矩删。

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

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `hall_signups`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

先看有没有撞名的：`ls models/hall`，说 `No such file` 才好。

`by_hand/hall.sql`：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.hall_signups CASCADE;
CREATE TABLE lesson_raw.hall_signups (id text PRIMARY KEY, student text, subject text, amt integer, flag text, old_code text);
INSERT INTO lesson_raw.hall_signups VALUES
  ('01', '小林', '英语', 48000, 'P', 'E-7'), ('02', '阿雅', '数学', 52000, 'P', NULL),
  ('03', '小周', '编程', 120000, 'W', NULL), ('04', '小北', '英语', 48000, 'C', 'E-9'),
  ('05', '阿青', '数学', 52000, 'W', NULL), ('06', '小满', '英语', 48000, 'P', NULL);
```

`models/hall/hall_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: hall_signups
```

三个 model。`models/hall/hall_clean.sql`：

```sql
SELECT id, student, subject, amt, flag, old_code FROM {{ source('raw', 'hall_signups') }}
```

`models/hall/hall_fees.sql`：

```sql
SELECT subject, sum(amt) / 100 AS fees FROM {{ ref('hall_clean') }} WHERE flag = 'P' GROUP BY subject
```

`models/hall/hall_waiting.sql`：

```sql
SELECT id, student, subject FROM {{ ref('hall_clean') }} WHERE flag = 'W'
```

运行 `psql -f by_hand/hall.sql`，再 `uv run dbt run --select hall`。

教务的老师，由你（AI）来当。对方来问，才照实说：`amt` 是分；`flag` 里 P 是付了，W 是候补，C 是取消；`old_code` 是搬系统以前的编号，去年秋天以后就没有新的了。前台每天早上看候补名单，是前台的李姐在看。不问，不要说。

### 跳过小题

1. （第 2 步）`amt` 的说明，写“金额”够不够？
2. （第 3 步）有个 model 里直接写了 `hall_clean` 的表名，没有用 `ref`。`dbt ls --select hall_clean+` 列得出它吗？
3. （第 4 步）`old_code` 拿掉两天了，没有人来喊。原始表里的那列可以删了吗？

### 学完能做到

- 给表和列写有用的说明，不知道的写不知道，写上问过谁。
- 让说明也出现在数据库里。
- 查出一张表、一列后面连着谁，包括 dbt 外面的人。

### 不讲

把说明网站放到网上、一列一列的上下游图、专门管数据目录的工具、谁能看哪张表。

### 依据

[dbt：description](https://docs.getdbt.com/reference/resource-properties/description)、[dbt：把说明写进数据库](https://docs.getdbt.com/reference/resource-configs/persist_docs)、[dbt：exposure](https://docs.getdbt.com/docs/build/exposures)、[dbt：docs 命令](https://docs.getdbt.com/reference/commands/cmd-docs)、[dbt：挑几个来跑](https://docs.getdbt.com/reference/node-selection/syntax)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看数，猜六列各是什么，分成“看得出”和“猜的”；想好问题，去问教务 | 至少三列写着“猜的”；问完，`amt` 的单位和 `flag` 的三种都说得清 |
| 2 | 写 `models/hall/hall.yml`，三张表、每一列的说明；打开 `persist_docs`，跑，用 `\d+` 看 | 列的旁边看得见中文；单位、三种值、什么时候空，都写着 |
| 3 | 查 `hall_clean` 后面连着谁；再查 `flag`、`old_code` 各有谁用；登记前台那张名单 | `flag` 两个 model 用，`old_code` 一个也没有；`dbt ls` 里多了 `front_desk_waiting_list` |
| 4 | 生成说明网页，找到那张图；从 `hall_clean` 里拿掉 `old_code`，跑，原始的先不动 | 后面两张一个数也没变；写好了什么时候真的删，跟谁说过 |
| 5 | 写修改说明，答一条审查意见 | 新同事照着读，算得出英语收了 960 元 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先不给答案。请他说：哪几列看名字就知道，哪几列是猜的，凭什么猜的。
- 提示：① 英语 48000，像不像元？ ② `flag` 有几种，各几条？`SELECT flag, count(*)`。
- 问法也练一下：不问“`flag` 是什么”，问“W 的这两位，小周和阿青，是什么情况”。人对着名字，答得更准。
- 过关前问：教务说“大概是分吧”，能写进说明吗？
- 参考答案：写之前再对一条，拿小林的收据看，是不是 480 元。对上了，再写。

**第 2 步**
- 只说要求：表的说明先写一行是什么。`flag` 写全三种。`old_code` 写清楚什么时候起就没有新的。
- 打开写进数据库：在 `dbt_project.yml` 最后加上“做完的样子”里那几行，只管 `hall` 文件夹。
- 看：`psql -c '\d+ lesson_dbt.hall_clean'`，最右边一列是 `Description`。
- 提示：① 不缩进对齐，说明就到不了那一列。 ② `hall_fees` 的 `fees` 已经除过一百，单位是元，两张表不一样，都要写。
- 过关前问：“`subject`，科目”，这句要不要写？
- 参考答案：可以不写，或者写点有用的：只有这三种吗，新的科目谁来加。

**第 3 步**
- `uv run dbt ls --select hall_clean+ --resource-type model`，三个，连它自己。
- 查列：`grep -rnw flag models/hall`，再 `grep -rnw old_code models/hall`。说明里也会搜到，看的是 `.sql` 文件。
- 登记前台：`exposures` 写在 `hall.yml` 里，类型 `dashboard`，靠着 `hall_waiting`，负责人写“前台”，不写真人的电话和邮箱。
- 再查一次：`uv run dbt ls --select hall_clean+`，多了 `exposure:signup.front_desk_waiting_list`。
- 过关前问：有同事自己连着数据库，每个月手工跑一句，用着 `old_code`，这里查得出来吗？
- 参考答案：查不出来。所以还要在群里问一声，等几天，不能只靠图。

**第 4 步**
- 网页：`uv run dbt docs generate --static`，用浏览器打开 `target/static_index.html`，找到 `hall_clean`，点右下角的 `View Lineage Graph` 看图。不用开服务器。
- 拿掉：`hall_clean.sql` 里去掉 `old_code`，`hall.yml` 里它的说明也去掉，忘了的话，dbt 会打一行 `WARNING`，说有一列对不上。跑之前记下两张表的数，跑之后再看。英语 960，数学 520；候补两位。
- 提示：① 从收拾过的这张拿掉，和从原始表里删掉，哪个放得回来？ ② 有人来喊，要改几行？
- 过关前问：原始表里的 `old_code`，我们能删吗？
- 参考答案：不是我们的，是教务的。告诉他们没有人用了，删不删由他们。

**第 5 步**
- 修改说明，三五句：各列问过谁；`old_code` 哪天从哪张拿掉的，要的话怎么放回来；前台那张已经登记；还没问到的是什么。
- 审查意见：“列名起得好就行了，`amt` 改名叫 `amount_cents`，还写什么说明。”请他回。
- 提示：① 改了名，要跟着改几处？ ② 名字里装得下“C 是取消”吗？
- 过关前问：他说得对的是哪一半？
- 参考答案：单位写进名字里，是个好办法，比说明管用，因为写 SQL 的时候一定看得见。趁只有一处在用，今天就可以改。三种值的意思，还是要写说明。

### 跳过小题的答案（只给 AI 看）

1. 不够，要写是分，不是元。
2. 列不出，dbt 靠 `ref` 认谁靠着谁。还要拿表名到文件里搜一遍。
3. 再等等。有的报表一个月才开一次，等到说好的那天。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`dbt_project.yml` 最后加：

```yaml
models:
  signup:
    hall:
      +persist_docs:
        relation: true
        columns: true
```

`models/hall/hall.yml`，`old_code` 是第 4 步以前的样子：

```yaml
models:
  - name: hall_clean
    description: 一行：一次报名，付了的、候补的、取消的都在
    columns:
      - name: id
        description: 报名号，教务系统给的，不会重
      - name: student
        description: 学生名字，会重名，不能当号用
      - name: subject
        description: 科目，现在有英语、数学、编程三种
      - name: amt
        description: 应收，单位是分，48000 是 480 元。取消的也有数，加之前要看 flag
      - name: flag
        description: P 付了，W 候补，C 取消。教务说只有这三种
      - name: old_code
        description: 搬系统以前的编号，去年秋天以后的都空着。没有查到谁在用
  - name: hall_fees
    description: 一行：一科。只算付了的
    columns:
      - name: subject
        description: 科目
      - name: fees
        description: 收费，单位是元，已经从分换过来
  - name: hall_waiting
    description: 一行：一位候补的。前台每天早上看
    columns:
      - name: id
        description: 报名号
      - name: student
        description: 学生名字
      - name: subject
        description: 在等哪一科

exposures:
  - name: front_desk_waiting_list
    type: dashboard
    description: 前台每天早上照着打电话的候补名单。改列名、改谁算候补以前，先去说一声
    depends_on:
      - ref('hall_waiting')
    owner:
      name: 前台
```

### 常见错误（只给 AI 看）

- 把列名翻成中文，就当说明写完了。
- 猜的写得像问过的一样。
- 说明写在另一份文档里，改表的时候没有人想得起来。
- 图上后面没有人，就当没有人用，当场删。
- 负责人写一个人的名字，那个人走了，谁也不知道该找谁。写一个组，或者一个岗位。

### 讲清楚

1. 新同事问：英语到底收了多少？我加出来是十四万四。你怎么答？
2. 英文试一句：Before you remove a column, how do you find out who uses it?

答案要点（只给 AI 看）：

1. `amt` 的单位是分，要除以一百。里面还有一位取消的，不该算。付了的是两位，960 元。列的旁边现在写着单位和三种值，以后看一眼那里。
2. I check which models depend on the table, then search their code for the column. That doesn't show people outside dbt, so I also ask, announce a date, and remove it from our clean table first, because that's easy to undo.

### 下一个主题

知道了谁在用，就跟他说好：有哪几列，什么类型，要改先讲。这叫合同。
