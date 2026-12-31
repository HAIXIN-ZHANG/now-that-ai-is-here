---
name: 借来的大厨房：把这条流程搬上 Databricks
line: 菜还是那几个菜，盐不在手边了。
need: 做过“从原始文件一层层整理到报表”，知道 Airflow 里一步等一步
time: 约 60 分钟，没有账号约 35 分钟
out: 一张“哪些东西只有我电脑上有”的单子，三个能搬走的步骤，一个每天自己跑的 Job
where: python-practice
checked: 2026-12-31
---
## 讲解

爷爷八十岁，来三十个人，家里的灶摆不开，借了活动中心的大厨房。

菜单没有变，还是那几样。六个灶，火很旺，我妈站在当中，伸手往左边一摸，摸了个空。

在家，盐就在左边。

那天早上有一个钟头，全家都在找东西：盐，漏勺，那块擦桌子的蓝布。菜倒是一样都没有难倒谁。

### 菜没有变

前面几篇里写的，读文件，分三层，`groupBy`，`MERGE`，都是 Spark 和 Delta 的写法。**Databricks** 就是把这两样装好了、替你开着的一个地方，网页上打开就能写。搬上去，算的那几行基本不用动。

先说清楚：我们没有账号，这个主题里它那边的样子，都是照 2026 年 12 月 31 日的官方页面写的，没有在上面跑过。跟页面对不上的，以页面为准。

### 找不到的是盐

要改的，是那些你从来没有写下来、因为在自己家里不用写的东西。

- **东西放哪。** 在自己电脑上写 `raw/`，就是旁边那个文件夹。到了那边，“旁边”是哪儿，说不准，官方页面也说，别用相对的路径。文件放进一个叫 volume 的地方，写全：`/Volumes/目录/库/名字/`。
- **谁开的火。** `start.py` 不要了，那边一打开，`spark` 已经在了。
- **今天几号。** 原来是跑的时候敲在后面的，没有人敲了，得有人递进来。
- **装了什么。** 自己电脑上装过的包，那边没有，要写下来，让它装。

这张单子，搬到哪儿都用得上，不只是这一家。

### 柜子上贴着名字

大厨房的柜子，贴着各家的名字。有的能开，有的只能看，有的锁着。

表在那边，也不用文件夹来找，用名字，三段：目录、库、表，写成 `目录.库.表`。管这件事的叫 Unity Catalog。谁能看哪一张，记在它那里。看报表的人，给他 gold；bronze 里有学生的原话原数，不给。

在家里没有这一层，谁都能翻，因为只有你自己。

### 冰箱上那张单子

大姑写了一张单子贴在冰箱上：几点谁切，谁等谁，哪一样砸了找谁。

这个在那边叫 **Job**：几步，谁等谁，几点开始，坏了发给谁。跟 Airflow 里那张图是一回事，只是画在网页上，跟表住在一起。哪一步红了，修好以后可以只补跑坏的和它后面的，叫 repair。官方页面在这儿特意提醒了一句：它不保证你重跑不会多出一份，那是你自己写的时候要管的。

所以前面那几篇练的，先拿掉再放，凭编号对，到这儿一样也没有白练。

已经有 Airflow 的地方，也常常让 Airflow 去叫它，两边都用着。不用争。

### 灯会自己关

借来的地方，有规矩。免费的那种，叫 Free Edition，官方页面上写着：给学习和试试看用的，不能拿来做生意；用量有上限，超了，机器就停到第二天，极端的时候停到这个月底，东西还在；太久没有人来，账号可能会被删掉。要付钱的那种，按用了多少收，忘了关，月底知道。

真的学生名单，两种都别自己往上传，先问公司。

### 要不要搬

一个人看的报表，一年几万行，自己电脑上十秒，不用搬。

几个人要一起看，要有人管谁能看，电脑合上了还得跑，表大到自己的机器吃力，这几样里有了两样，再去借。

那天的菜，大家都说跟家里一个味道。我妈说，盐多放了半勺，那个勺子大。

## 主题 · 借来的大厨房：把这条流程搬上 Databricks

### 开始前问

1. `layers.py` 做完了吗？手上有没有那三个文件和对过的数？
2. 你有没有 Databricks 的账号？没有也能做，第 1、2、5 步不用账号。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **我休假那一周，报表停了五天**
> 三层的报表是对的，可是只有我的电脑会跑，电脑合上就停。同事想自己查，我把文件夹发给他，他打不开。
> 验收：没有人开电脑，每天早上也有；分三步，中间那步不对，后面不更新；同事能查 gold，查不了 bronze；换一天重跑，不改代码。

都是编的。只用上一个主题那三个假文件，别放真的名单。

### 起始代码

用上一个主题的 `python-practice/layers`：`layers.py`、`start.py`，和 `raw` 里的三个文件。`raw/2026-03-02.csv` 改回还没有修好的样子，有“四百八”，画画没有价钱。没有的，先去做上一个主题。

要不要注册，由对方自己定。想要的，自己去看 [Free Edition 的页面](https://docs.databricks.com/aws/en/getting-started/free-edition) 和 [限制](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations)，看过条款再说。2026 年 12 月看，它不收钱。你不替他注册，也不问他的账号和密码。公司给的账号，先问能不能拿来练习。

这个主题里那边的按钮和名字，来自官方页面，没有在上面跑过。对不上的时候，请对方把看到的说出来，一起查官方页面，别猜。

### 跳过小题

1. （第 1 步）`spark.sparkContext.setLogLevel("OFF")`，搬过去还要不要？
2. （第 2 步）三个步骤，想把 silver 的一个 DataFrame 变量，直接交给 gold 用，行不行？
3. （第 4 步）定在北京时间早上六点，那边给的日子按 UTC 算。三月五号早上那趟，拿到的是几号？

### 学完能做到

- 找出一个脚本里，哪些东西只有自己电脑上才有。
- 把它拆成三步，表用名字，日子从外面递进来。
- 说得出 Job 里一步坏了会怎样，重跑为什么不会多一份；说得出什么时候不值得搬。

### 不讲

集群怎么挑、流式的 Lakeflow、机器学习、用代码把 Job 放上去（官方叫 bundles）、费用怎么算。

### 依据

[Free Edition](https://docs.databricks.com/aws/en/getting-started/free-edition)、[Free Edition 的限制](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations)、[serverless 上不能用的](https://docs.databricks.com/aws/en/compute/serverless/limitations)、[Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)、[volume](https://docs.databricks.com/aws/en/volumes/)、[Job 怎么递日子](https://docs.databricks.com/aws/en/jobs/dynamic-value-references)、[修好以后接着跑](https://docs.databricks.com/aws/en/jobs/repair-job-failures)、[补过去几天](https://docs.databricks.com/aws/en/jobs/backfill-jobs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `layers.py` 和 `start.py` 一行行过，列出只有自己电脑上才有的东西 | 至少五样，每样写着搬过去换成什么 |
| 2 | 拆成 `bronze.py`、`silver.py`、`gold.py`，不许有相对路径，不许有 `start` | 每一步只从表里读、往表里写；日子从外面来；对数不对，`silver` 会停 |
| 3 | 有账号的：文件放上去，三个 notebook 照次序跑 | 三天跑完，`8 = 5 + 1 + 2`，gold 一共 3160，跟自己电脑上一样 |
| 4 | 有账号的：做成一个 Job，三步，每天六点；弄坏一次，修好接着跑 | `silver` 红，`gold` 没有跑；修好以后只补跑这两步，数没有翻倍 |
| 5 | 写修改说明，答一条审查意见 | 说明里有第 1 步那张单子，和一句“现在值不值得搬” |

没有账号的，第 3、4 步换成在纸上画：三个框，两根线，每个框读哪张表，写哪张表，坏了谁知道。写明没有跑过。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先让他自己找，找不满五样再给提示。
- 提示：① 凡是引号里的，都问一句，换台电脑还有没有。 ② 谁告诉它今天是哪一天？ ③ 结果给谁看，他凭什么看得到？
- 参考的几样：`start.py` 开 Spark 和装 Delta；`raw/` 和 `bronze` 这些旁边的文件夹；`sys.argv` 里的日子；谁来跑、几点跑；坏了只印在自己屏幕上；同事进不来。
- 过关前问：`groupBy` 那几行，为什么不在单子上？
- 参考答案：它说的是怎么算，跟在哪儿算没有关系。

**第 2 步**
- 只说要求：三个文件，表写成三段的名字，前两段放在最上面一个 `HOME` 里；`day` 从 `dbutils.widgets.get("day")` 来。
- 提示：① 上一个主题里哪几行是 bronze，剪过去。 ② 写表用 `saveAsTable`。 ③ 停下来用 `raise`，要让那一步变红，光 `print` 是绿的。
- `spark` 和 `dbutils` 是那边给的，在自己电脑上跑会说不认识，正常。这一步对着单子看，不跑。
- 过关前问：`cache()` 要不要带过去？
- 参考答案：这里没有用到。要用先查官方页面，那边的 serverless 对它有条件，写成 `CACHE TABLE` 的干脆不行。

**第 3 步**
- 先在 SQL 里问 `SELECT current_catalog()`，把 `HOME` 的头一段换成它说的那个。
- 再建库和放文件的地方，名字照自己的换，一句一句跑：

```sql
CREATE SCHEMA workspace.signup;
CREATE VOLUME workspace.signup.raw;
```

- 说库已经有了，记得是自己做这个主题时建的，就接着用；不记得，就换个名字，`HOME` 也跟着换。后面写表是整张盖掉，不能盖到别人的 `bronze` 上。
- 文件从网页上传进这个 volume。三个 notebook，各贴一个文件进去，`day` 填 `2026-03-01`，照次序跑，再换后面两天。
- 数不一样，先看 bronze 是不是 8 行，再看是不是哪一天漏了。
- 列名写错，在自己电脑上写到那行就报，那边可能要等到动手才报，官方页面说了，那边把这件事往后放了。
- 过关前问：同事要查 gold，怎么给？
- 参考答案：给他用这个目录、这个库的权限，再加 gold 这一张的读，bronze 不给。按组给，别一个人一个人给。

**第 4 步**
- 三个 task，都是 notebook，`silver` 等 `bronze`，`gold` 等 `silver`；Job 上加一个参数 `day`；时间选 Scheduled，写清楚是哪里的六点。
- 今天的假文件只有三月的，所以先手动跑，`day` 填 `2026-03-02`。天天自己跑的那个，看见它建好了就先停掉，别让它每天早上空跑。
- 弄坏：把 `silver` 里表的名字改错一个字，跑一次，`silver` 红，`gold` 没有跑。改回来，用 Repair run。
- 提示：① 坏过一次再补，为什么 gold 没有多一份？ ② `day` 平常填 `{{job.trigger.time.iso_date}}`，那是 UTC 的日子。
- 过关前问：东八区和更东边，早上六点那趟拿到的正好是昨天，是不是就不用管了？
- 参考答案：碰巧对的。哪天改成上午十点，就变成今天了。写明白要的是昨天，或者在代码里自己减一天，旁边写一句为什么。
- 收拾：Job 停掉或删掉；不想要的表和 volume，先念一遍全名再删。

**第 5 步**
- 修改说明，三五句：原来靠哪几样只有我有的东西；现在各放在哪；坏了谁会知道；没有跑过的是哪几样。
- 审查意见：“我们已经有 Airflow 了，为什么又要一个 Job？”请他回。
- 提示：① 这三步之外，还有没有别的要等？ ② 两边都定了六点，会怎样？
- 过关前问：要是只能留一个，怎么挑？
- 参考答案：全在 Databricks 里的，用它自己的 Job，少养一样。前后还牵着别的系统，就让 Airflow 管次序，由它来叫这个 Job，时间只写在一边。

### 跳过小题的答案（只给 AI 看）

1. 不要。Spark 不是你开的，官方也写着那边只收 Spark Connect 的写法，这一句多半会报错。
2. 不行。三步是分开跑的，那边的变量带不过来。写成表，下一步去读。
3. 三月四号。北京的早上六点，是 UTC 前一天晚上十点。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。算的部分在自己电脑上顶替着跑过，没有在 Databricks 上跑过。`bronze.py`：

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
file = f"{dbutils.widgets.get('day')}.csv"

raw = spark.read.csv(
    f"/Volumes/{HOME.replace('.', '/')}/raw/{file}",
    header=True,
    schema="id STRING, course STRING, fee STRING, signed_on STRING",
)
raw.withColumn("file", F.lit(file)).write.format("delta").mode("overwrite").option(
    "replaceWhere", f"file = '{file}'"
).saveAsTable(f"{HOME}.bronze")
```

`silver.py`：

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
bronze = spark.table(f"{HOME}.bronze")

typed = bronze.select(
    F.expr("try_cast(id AS INT)").alias("id"),
    F.trim("course").alias("course"),
    F.expr("try_cast(fee AS INT)").alias("fee"),
    F.expr("try_cast(signed_on AS DATE)").alias("signed_on"),
    F.col("fee").alias("fee_as_sent"),
    "file",
)
usable = F.col("id").isNotNull() & F.col("fee").isNotNull() & F.col("signed_on").isNotNull()
good = typed.where(usable).drop("fee_as_sent")
typed.where(~usable).write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.rejected")
good.dropDuplicates(["id"]).write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.silver")

repeated = good.count() - good.select("id").distinct().count()
counts = [bronze.count(), spark.table(f"{HOME}.silver").count(), repeated, spark.table(f"{HOME}.rejected").count()]
print("{} = {} + {} + {}".format(*counts))
if counts[0] != sum(counts[1:]):
    raise ValueError("对不上，后面不要更新")
```

`gold.py`：

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
daily = (
    spark.table(f"{HOME}.silver")
    .groupBy("signed_on", "course")
    .agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
)
daily.write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.gold")
spark.table(f"{HOME}.gold").orderBy("signed_on", "course").show()
```

### 常见错误（只给 AI 看）

- 把整个 `layers.py` 贴进一个 notebook，说搬好了，哪一步坏了还是看不出来。
- 路径还写着 `raw/`，换个地方跑就找不到。
- 把真的名单传上免费的账号。
- 没有跑过的，在说明里写成跑过了。
- 为了学一个新地方，把一张几十行的表搬上去，然后留着它天天跑。

### 讲清楚

1. 同事问：搬上去以后，和在你电脑上跑，差在哪？你怎么答，用三句话。
2. 英文试一句：What did you have to change to move the pipeline to Databricks?

答案要点（只给 AI 看）：

1. 算法没有变。变的是放在哪、谁来跑、谁能看：文件和表都有写全了的名字，每天自己跑，中间一步不对后面就停，你能查报表那张，查不了原始的。没有在上面真的跑过的，要照实说。
2. The transformations stayed the same. I replaced local paths with volumes and table names, passed the date in as a parameter, and split the script into three tasks so that a failed check stops the report.

### 下一个主题

数据这一条走完了。回头挑一个最没有把握的，不看答案，再做一遍。
