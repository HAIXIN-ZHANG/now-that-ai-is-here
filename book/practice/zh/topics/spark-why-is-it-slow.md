---
name: 王字窗口的队：Spark 慢在哪
line: 八个窗口，七个在喝茶。
need: 做过“Spark 和 pandas 差在哪”，会写 JOIN
time: 约 65 分钟
out: 一份改过的脚本，和三个看得见的数：搬了几次，最挤的有多挤，写了几个文件
where: python-practice
checked: 2026-12-31
---
## 讲解

毕业典礼那天领证书，礼堂后面摆了八个窗口，按姓分。

大家原来是按班坐的。校长说，去领吧。两千个人一起站起来，过道堵住了，光走到窗口就走了二十分钟。

走到了，姓欧阳的、姓司马的，一个人没有，窗口里的老师在喝茶。姓王的那一队，排到了操场上。

那天领完，是下午五点。八个窗口，等于只开了一个。

### 走过去，比领证书久

Spark 把一张表分成很多份，几个人手各拿几份。筛一筛，换个单位，各人做各人的，不用商量。

要按课程加起来，就不行了。同一门课的报名，散在每个人手里，得先换一换，凑到一起，才加得起来。这一换叫 **shuffle**，就是两千个人站起来换座位。东西要写到硬盘上，再从网上传过去，往往比算还久。

哪些要换：`groupBy`、`distinct`、`orderBy`、多数的 `join`。哪些不用：`where`、`select`、`withColumn`。

看得出来，不用猜。`explain()` 里，每一个 `Exchange`，就是换一次座位：

```text
+- HashAggregate(keys=[course], functions=[count(1)])
   +- Exchange hashpartitioning(course, 200)
      +- HashAggregate(keys=[course], functions=[partial_count(1)])
```

从下往上念：各人先把自己手里的数一遍，换座位，再加到一起。它很聪明，先数过再走，走过去的就只有几个数，不是几千张纸。

换座位免不了，可以少换几次。早一点把不要的行筛掉，走的人就少。

### 队伍长短不一样

按姓分窗口，姓王的就是多。按课程分，英语就是占九成。这叫**倾斜**，skew。

只是数一数、加起来，不怕它，因为先数过再走，英语那一堆，每人手里也只剩一个数。怕的是接表：每一行都得自己走过去，一行也少不了。

最后那个窗口没有收摊，大家都不能走。八个人手，七个早早做完了，看着那一个。这种慢法有个样子：进度条一下子走到 99%，然后停在那儿，很久。

先数一数，是不是真的歪。数清楚每份有几行，一眼就看见。然后看，能不能不按它分。

### 小的那张，别让人去找它，给每人发一张

有一种换座位，可以整个不要。

两千个人都要对一下，自己班的班主任是谁。名单就一张纸，四十行。让两千个人排队去看那张纸，不如复印八份，一个过道贴一张。大家坐着不动。

大表接小表，就这么做，叫 **broadcast**。它知道小的那张有多小，多半会自己复印。有时候它不知道，比如那张表是代码里临时写出来的，就告诉它一声，`F.broadcast(小的)`。歪的那个队，也跟着没有了，因为没有人排队。

小的要真的小。复印的是一本电话簿，每人手里都要拿一本，就都站不住了。

### 一张纸装一个信封

还有一种慢，不在算的时候，在写下来以后。

证书要是每一张都单独装一个信封，贴好口，两千个。来查的人，要拆两千次，看的时间没有拆的多。

写文件的时候，写着“按天分开放”，手上又有八份，每份里每天都有几行，那就是八个人手，每人每天写一个小文件。一年下来几千个，每个里面一点点。下一次读，光是一个一个打开就够受的。

写以前，先把同一堆的凑到一个人手里，再写，文件就少了。也别分得太细，一天只有几千行的，按月分就够。

### 先量，再动

看见慢，网上会教你调几十个开关。先别碰。看三样：换了几次座位，哪一份最胖，写了几个文件。这三样里有一样不像话，改它，比调开关管用。

三样都好好的，还是慢，那也许就是东西多。多，就该久一点。

我姓王。我领到的时候，校长已经回家了，证书上的字是他早上签的。

## 主题 · 王字窗口的队：Spark 慢在哪

### 开始前问

1. 做过“Spark 和 pandas 差在哪”吗？`show()` 以前，有没有动手？
2. 你见过进度条卡在 99% 吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **看课记录的日报，从五分钟变成了四十分钟**
> 数据多了一倍，时间多了八倍。进度条老是停在最后一格。写出来的文件夹，下游打开也慢，说一年的东西，里面有几百个小文件。
> 验收：说得出慢在哪三样，各拿一个数出来；改完数不变；别靠加机器。

都是编的。自己电脑上跑不出四十分钟，今天看的是次数和个数，不是秒。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

Spark 要 Java。先敲 `java -version`，是 17、21 或 25 就行。没有，或者太老，从 [Temurin](https://adoptium.net/temurin/releases/) 装一个 21 的 JRE，装完新开一个终端再看。公司的电脑，先问能不能装。

用 Windows 的，在 WSL 里做，直接在 Windows 上跑会缺几样东西。

再装 pyspark，要连网，2026 年 12 月看是 450 MB 左右。装过的再敲一次也没关系：

```bash
uv add pyspark==4.3.0
```

今天的文件都放在 `python-practice/slow`，先建好，再进去。已经有同名的，就换个名字。

`start.py`，开 Spark 用的，不用改。`local[4]` 是在自己这一台电脑上，用四个核，假装有四个人手：

```python
from pyspark.sql import SparkSession


def start():
    spark = SparkSession.builder.master("local[4]").appName("signup").getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    return spark
```

跑的时候，前面会有几行 `WARN`，说本机的库没找到、日志用默认的，不要紧。

`views.py`，同事写的，今天就改它。两百万次看课，九成是英语：

```python
import shutil
from pathlib import Path

from pyspark.sql import functions as F

from start import start

spark = start()
views = spark.range(2_000_000).selectExpr(
    "id",
    "CASE WHEN id % 10 < 9 THEN 'c1' ELSE concat('c', id % 40 + 2) END AS course",
    "date_add(DATE'2026-01-01', CAST(id % 365 AS INT)) AS day",
    "CAST(id % 7 AS INT) AS minutes",
).repartition(8)
courses = spark.createDataFrame([(f"c{n}", f"课程{n}") for n in range(1, 42)], "course STRING, name STRING")

joined = views.join(courses, "course")
report = joined.groupBy("name").agg(F.count("*").alias("views"), F.sum("minutes").alias("minutes"))
report.orderBy(F.desc("views"), "name").show(3)

shutil.rmtree("out", ignore_errors=True)
joined.where("minutes > 0").write.partitionBy("day").parquet("out")
print("文件", len(list(Path("out").rglob("*.parquet"))))
```

运行 `uv run python views.py`，要等十几秒到一分钟。课程1 有 1800000 次，文件四百多个，就对了。

### 跳过小题

1. （第 1 步）每门课几次，每门课几分钟，写成两个 `groupBy`，还是一个 `agg` 里写两样？
2. （第 2 步）八份里，一份 180 万行，别的各几万。加到十六份，会好多少？
3. （第 4 步）十二个月的数据，按“学生”分文件夹放，会怎样？

### 学完能做到

- 从 `explain()` 里数出换了几次座位，说得出是哪一行引起的。
- 数出最胖的那一份有多胖；大表接小表时，让它不用换。
- 写出来的文件，个数管得住。

### 不讲

内存怎么分、几十个开关怎么调、给太热的那个值加随机尾巴（salting）、Spark 界面里的每一页。

### 依据

[Spark：shuffle](https://spark.apache.org/docs/latest/rdd-programming-guide.html)、[Spark：跑得快一点](https://spark.apache.org/docs/latest/sql-performance-tuning.html)、[pyspark：broadcast](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.broadcast.html)、[Spark：parquet 按列分文件夹](https://spark.apache.org/docs/latest/sql-data-sources-parquet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | `report.explain()`，数 `Exchange`，每一个说出是谁引起的 | 四个：开头的 `repartition` 一个，`join` 两边各一个，`groupBy` 一个 |
| 2 | 按课程分成八份，数每份几行 | 最胖的一份 185 万，占九成多；有几份是空的，根本没打印 |
| 3 | 让小表不用换座位，再数一遍 | 换座位的剩两个，出现 `BroadcastHashJoin`；三行结果一个字没变；文件涨到 2920 个，说得出为什么 |
| 4 | 管住文件个数：先凑到一起再写；再改成按月 | 2920 变成 365，再变成 12；读出来的 `minutes` 总和一样 |
| 5 | 写修改说明，答一条审查意见 | 说明里三个数，改前改后各一列 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 在 `show` 前面加 `report.explain()`，从下往上念。
- 提示：① `hashpartitioning(course…)` 出现几次？ ② `join` 的两边，为什么都要走？ ③ `RoundRobinPartitioning(8)` 是谁写的？
- 过关前问：`joined` 后面又算报表，又写文件。两次都要从头换一遍吗？
- 参考答案：要，动手两次，就换两次。要是这一步很贵，可以留住，上一个主题做过。

**第 2 步**
- 只说要求：`views.repartition(8, "course")`，再按“在第几份”数行数。
- 提示：① `F.spark_partition_id()` 说出自己在第几份。 ② `groupBy(F.spark_partition_id().alias("part")).count()`。
- 过关前问：为什么有的份是空的？
- 先请他数一数，有人看过的有几门：`views.select("course").distinct().count()`。
- 参考答案：只有五门。课程表上有四十一门，别的没有人看过。同一门课只会去一份，五门分八份，至少空三份；还有两门撞到了一起，所以空了四份。
- 说明一句：它自己也有一个会在路上调整的办法，叫 AQE，默认开着，会把太小的份合起来，`join` 时太胖的份也会拆。能帮上忙，帮不到底。

**第 3 步**
- 提示：① 哪张是小的？ ② `views.join(F.broadcast(courses), "course")`。 ③ 它为什么没有自己复印？因为这张是代码里写出来的，它不知道有多大。从文件里读的，它多半知道。
- 计划里那个 `BroadcastExchange` 是复印，不算换座位。
- 文件从四百多变成 2920，先让他自己吃一惊，再问：谁在写？以前接表时换过座位，凑成了几份，一份写一份的；现在不换了，开头那 8 份直接去写，每份里 365 天都有，8 乘 365。修好一样，另一样露出来了，很平常。
- 比结果：把 `show(3)` 改以前和改以后的抄在一起。
- 过关前问：`courses` 以后长到两千万行呢？
- 参考答案：那就不能再复印了，每个人手都要装一整本，会撑爆。这个 `broadcast` 到时候要拿掉，写在注释里。

**第 4 步**
- 只说要求：写以前，让同一天的到同一份里。
- 提示：① `.repartition("day")`，写在 `.write` 前面。 ② 按月：先 `.withColumn("month", F.date_format("day", "yyyy-MM"))`，再 `repartition("month")` 和 `partitionBy("month")`。
- 对数：`spark.read.parquet("out").agg(F.sum("minutes")).show()`，三次都是 5999995。
- 过关前问：为什么不干脆写成一个文件？
- 参考答案：也行，才几兆。大了就不行，一个人手写，别人看着，又是一个王字窗口。下游只要一个月的时候，也得整个打开。

**第 5 步**
- 那张小表三行：换座位几次，最胖的一份占几成，文件几个。改前：4，九成多，四百多。改后：2，不用再分，12。中间那个 2920 也写上，免得有人只抄了一半。
- 审查意见：“别改代码了，给我多开四倍的机器，不是更快？”请他回。
- 提示：① 王字窗口旁边再开三十个窗口，王字那队会短吗？ ② 小文件会变少吗？
- 过关前问：那什么时候真的该加？
- 参考答案：三样都正常，每一份都差不多胖，都在忙，就是东西多，那就加。

### 跳过小题的答案（只给 AI 看）

1. 一个 `agg` 里写两样，换一次座位就够。写成两个，还要再接起来，换得更多。
2. 几乎没有。同一门课还是在同一份里，胖的那份一样胖。
3. 学生有几万个，就是几万个文件夹，每个里面几行。分文件夹用个数少、又常拿来筛的那一列。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`views.py` 从 `joined` 往下：

```python
# courses is about forty rows. Take the broadcast out if it ever stops being small.
joined = views.join(F.broadcast(courses), "course")
report = joined.groupBy("name").agg(F.count("*").alias("views"), F.sum("minutes").alias("minutes"))
report.orderBy(F.desc("views"), "name").show(3)

shutil.rmtree("out", ignore_errors=True)
monthly = joined.where("minutes > 0").withColumn("month", F.date_format("day", "yyyy-MM"))
monthly.repartition("month").write.partitionBy("month").parquet("out")
print("文件", len(list(Path("out").rglob("*.parquet"))))
```

### 常见错误（只给 AI 看）

- 看见慢就调开关，没有数过。
- 到处写 `repartition`，每写一个就多换一次座位。
- 为了少几个文件写 `coalesce(1)`，前面的活也跟着只剩一个人手在做。
- `broadcast` 写在了大的那张上。
- 只改了接表那一行就放上去，没有再数一次文件。
- 改完只比快慢，没有比数。

### 讲清楚

1. 主管问：为什么数据多一倍，时间多了八倍？你怎么答？
2. 英文试一句：How do you find out why a Spark job is slow?

答案要点（只给 AI 看）：

1. 大部分时间不在算，在搬。每次接表都让两边的数据全部搬一遍，九成又都搬到同一处，别的机器在等它。写出来又是几百个小文件，下一步打开也慢。现在小表直接发给每台，不用搬，文件按月放。
2. I look at three things before touching any settings: how many shuffles the plan has, whether one partition is much bigger than the rest, and how many files it writes. Those usually explain it.

### 下一个主题

写成文件以后，要改其中几行怎么办，改错了回得去吗：Delta 表。
