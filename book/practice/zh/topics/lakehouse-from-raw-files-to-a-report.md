---
name: 芹菜里有沙子：从原始文件一层层整理到报表
line: 袋子还在，小票也还在。
need: 做过 Delta 那一篇，会 groupBy
time: 约 70 分钟
out: 三层表，一个退回来的筐，和一行对得上的数
where: python-practice
checked: 2026-12-31
---
## 讲解

小姨请客，一盘芹菜炒香干，舅公嚼了一口，停下来，说有沙子。

小姨没有争。她去看盆，盆里还有几根洗过的，摸一摸，干净。再去看袋子，袋底一层土，小票还钉在上面，是东门那家的。

她端走重炒了一盘。第二天买芹菜，换了一家。

舅公说她做菜有条理。她说，就是懒，东西没有收。

### 袋子，盆，盘子

从原始的东西到桌上，中间停两次，每次都留一份，出了事就能一站一站往回找。算数据的人也这么放，三层，名字起得很阔气，叫 bronze、silver、gold：

- **bronze，袋子。** 来的是什么，就收着什么。有土，有黄叶，都不动，只记上是哪个文件来的。
- **silver，盆。** 择过，洗过。一笔一行，该是数的是数，该是日子的是日子，重的去掉。
- **gold，盘子。** 端给人吃的。按天，按课程，加好了，看报表的人只碰这一层。

不一定正好三层，名字也不要紧。要紧的是原样的那份在，算好的那份跟它分开。

### 为什么不直接下锅

从文件一步算到报表，也做得出来，还短些。头几天很好。

有一天数不对，你手上只有一盘菜。是火大了，是没有洗，还是买来就这样，分不出来。要重做，原来的文件已经被新的盖掉了，袋子扔了。

三层慢一点，多占一点地方。换来的是，算法改了，从袋子重新来一遍，不用去跟人家再要一次。

### 黄叶子别往地上扔

择菜的时候，拿不准的那几根，小姨放在旁边一个小碗里。

不能用的行，也这么放，另外放一张表，写上为什么不要。别悄悄扔掉。悄悄扔了，报表少几笔，谁也不知道少了；更糟的是，把看不懂的变成空的，混在里面接着加。

放在一边，还要数。袋子里几根，盆里几根，碗里几根，加起来对得上，才端：

```python
bowl = bag.where("NOT yellow")
aside = bag.where("yellow")
print(bag.count(), "=", bowl.count(), "+", aside.count())
```

```text
7 = 5 + 2
```

这一行很不起眼，早上第一眼就看它。

### 坏的那碗，要有人看

碗里一天两根，正常。哪天半碗，是买菜的那家出了事，不是你手慢。所以碗里的数也要有人看，多到什么地步就停下来，不往桌上端，事先说好。

修，也往源头去修。在盘子里挑沙子，今天挑干净了，明天还有。在盆里写一句“凡是四号来的都改成这个数”，半年以后没有人记得为什么。让那边重新给一个对的文件，再从袋子走一遍。

### 每一层都能重来

重来一遍，要跟第一遍一样，不能多出一份。袋子按来的文件换，哪个文件重来，就换掉它那几行；盆和盘子小的时候，整个重做，最省心。大了再想办法。

舅公后来又来吃过一次，还是芹菜。他先拿筷子拨了拨，小姨看见了，没有作声。

## 主题 · 芹菜里有沙子：从原始文件一层层整理到报表

### 开始前问

1. 做过 Delta 那一篇吗？`overwrite` 和 `append` 差在哪？
2. 你见过一张报表，数不对，却没有办法查回去的吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月的报表少了两笔钱，不知道少的是谁**
> 报名系统每天给一个文件，`report.py` 一步算到底。校长说三月二号英语和画画各有一个人，钱却是空的；数学又多了一笔。同一个文件，那边改好了会再给一次。
> 验收：三层分开放；不能用的行单独一张表，写着为什么；进来几行、出去几行对得上；同一个文件再来一次，换掉，不翻倍。

都是编的。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

要有 Java 17、21 或 25，敲 `java -version` 看。没有的，从 [Temurin](https://adoptium.net/temurin/releases/) 装一个 21 的 JRE。用 Windows 的，在 WSL 里做。

再装两样，要连网，装过的再敲一次也没关系：

```bash
uv add pyspark==4.3.0 delta-spark==4.5.0
```

今天的文件都放在 `python-practice/layers`，先建好，再进去。已经有同名的，就换个名字。

`start.py`，开 Spark 用的，不用改。头一次跑，它会从 Maven 下载 Delta 的两个 jar，十来兆，以后就不用了：

```python
from delta import configure_spark_with_delta_pip
from pyspark.sql import SparkSession


def start():
    builder = (
        SparkSession.builder.master("local[4]")
        .appName("signup")
        .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension")
        .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog")
        .config("spark.sql.shuffle.partitions", "4")
    )
    spark = configure_spark_with_delta_pip(builder).getOrCreate()
    spark.sparkContext.setLogLevel("OFF")
    return spark
```

前面几行 `WARN` 不要紧。报错很长的，只看最后那个 `Traceback` 里带方括号的一句。

再建一个文件夹 `raw`，放三个文件。`raw/2026-03-01.csv`：

```text
id,course,fee,signed_on
1,英语,480,2026-03-01
2,数学,520,2026-03-01
2,数学,520,2026-03-01
```

`raw/2026-03-02.csv`，“编程”后面有一个空格，留着：

```text
id,course,fee,signed_on
3,编程 ,1200,2026-03-02
4,英语,四百八,2026-03-02
5,画画,,2026-03-02
```

`raw/2026-03-03.csv`：

```text
id,course,fee,signed_on
6,英语,480,2026-03-03
7,英语,480,2026-03-03
```

`report.py`，同事写的，只读，不改：

```python
from pyspark.sql import functions as F

from start import start

spark = start()
rows = spark.read.csv("raw", header=True, schema="id INT, course STRING, fee INT, signed_on DATE")
rows.groupBy("signed_on", "course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees")).orderBy(
    "signed_on", "course"
).show()
```

运行 `uv run python report.py`。三月一号数学 2 笔 1040，三月二号英语和画画各 1 笔，钱都是 `NULL`，就对了，错的就是这几处。

### 跳过小题

1. （第 1 步）bronze 里，价钱那一列用数字还是用字？
2. （第 2 步）课程写成了“英語”，不在课程表里。该改成“英语”，还是放进退回的那张？
3. （第 4 步）silver 里改对一个数，明天早上再跑一遍，它还在吗？

### 学完能做到

- 把一步算到底的脚本拆成三层，说得出每一层答应什么。
- 不能用的行另外放，写明原因，每次跑完数对得上。
- 从报表上一个可疑的数，一层一层找回原来那个文件的那一行。

### 不讲

流式地进、几亿行怎么只算新的、谁能看哪一层、用 dbt 来写这几层（在 dbt 那几篇）。

### 依据

[Databricks：三层](https://docs.databricks.com/aws/en/lakehouse/medallion)、[Delta：只换掉一部分](https://docs.delta.io/delta-batch/)、[Delta：历史](https://docs.delta.io/delta-utility/)、[Spark：cast 和 try_cast](https://spark.apache.org/docs/latest/sql-ref-ansi-compliance.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `layers.py`，先做 bronze：给一天，原样收进来，带上文件名 | 三天收完 8 行，“四百八”还在；二号重跑一遍，还是 8 行 |
| 2 | 做 silver 和退回的那张 | silver 5 行，都有数字；退回 2 行，写着原因 |
| 3 | 做 gold，最后打印一行对数的 | `8 = 5 + 1 + 2`；gold 四行，一共 3160 |
| 4 | 有人问二号英语为什么没有了，找到那一行；换上改好的文件，再跑 | 从 gold 找到 `2026-03-02.csv` 里的“四百八”；换完 `8 = 7 + 1 + 0`，一共 4000 |
| 5 | 写修改说明，答一条审查意见 | 写着三层各答应什么，退回多少要停下来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 只说要求：`uv run python layers.py 2026-03-01` 收一天；四列都当字收；多一列 `file`；同一个文件再来，换掉它自己的那几行。
- 提示：① 都当字，`schema="id STRING, course STRING, fee STRING, signed_on STRING"`。 ② `F.lit(…)` 就能加上文件名。 ③ 只换一部分：`.mode("overwrite").option("replaceWhere", "file = '…'")`。
- 过关前问：为什么不顺手把“编程”后面的空格去掉？
- 参考答案：去了，以后就说不清空格是那边给的，还是我们弄出来的。这一层只答应一样：原样。

**第 2 步**
- 只说要求：去空格，价钱和日子变成该有的类型；变不了的、缺的，去退回的那张，带上原来的样子和原因；同一个编号只留一行。
- 提示：① `cast` 碰到“四百八”会整个倒下，`try_cast` 给一个 `NULL`。 ② 判好坏写成一个条件，好的用它，坏的用它的反面，这样一行也漏不掉。 ③ 原因用 `F.when(…)`。
- 过关前问：两个 2 号，一个 520，一个 540，留哪个？
- 参考答案：不知道，别替人猜。没有时间可以比，就两行都退回去问。今天这两行一个字不差，留哪个都一样。

**第 3 步**
- 对数：bronze 的行数 = silver + 重的 + 退回的。重的那个数要真的去数出来，不能用减的，减出来的永远对得上。
- 提示：① 重的 = 好的行数，减去好的里面不同编号的个数。 ② 对不上就 `raise`，别只打印。
- gold：`2026-03-01` 数学 1 笔 520、英语 1 笔 480，`2026-03-02` 编程 1 笔 1200，`2026-03-03` 英语 2 笔 960。
- 过关前问：看报表的人可以直接查 silver 吗？
- 参考答案：最好不要。每个人自己加一遍，就有几种加法。要新的数，多做一张 gold。

**第 4 步**
- 找：gold 里没有，去 silver 找四号，没有，去退回的那张找，看见原因和文件名，打开那个文件。
- 换：把 `raw/2026-03-02.csv` 里“四百八”改成 `480`，画画那行补上 `360`，当作那边重新给的，再跑 `layers.py 2026-03-02`。
- 提示：① 旧的那一份还看得到吗？bronze 是 Delta 表，查它的历史。
- 过关前问：为什么不在 silver 里直接写一句，把四号改成 480？
- 参考答案：明天整个重做，就没有了。写进代码里，又没有人记得为什么。

**第 5 步**
- 修改说明，三五句：三层各答应什么；二号少的是谁；退回超过几成就停，不更新报表；停了谁去问。
- 审查意见：“同样的东西存三份，浪费，bronze 每天跑完就删掉吧。”请他回。
- 提示：① 明天发现价钱的规矩写错了，从哪里重算？ ② 它有多大，存一个月多少钱？
- 过关前问：bronze 要不要永远留着？
- 参考答案：不一定。里面有学生的名字电话，留多久要按规定来，到时候真的要删，而且历史里的也要清。

### 跳过小题的答案（只给 AI 看）

1. 用字。用数字，“四百八”一进来就没了，再也看不到原来写的是什么。
2. 有一张说好了的对照表，就照表改。没有，就退回去，别自己认。
3. 不在了，silver 是从 bronze 整个重做的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`layers.py`：

```python
import sys

from pyspark.sql import functions as F

from start import start

spark = start()


def save(rows, name):
    rows.write.format("delta").mode("overwrite").save(name)
    return spark.read.format("delta").load(name)


file = f"{sys.argv[1]}.csv"
raw = spark.read.csv(f"raw/{file}", header=True, schema="id STRING, course STRING, fee STRING, signed_on STRING")
raw.withColumn("file", F.lit(file)).write.format("delta").mode("overwrite").option(
    "replaceWhere", f"file = '{file}'"
).save("bronze")
bronze = spark.read.format("delta").load("bronze")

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
reason = F.when(F.col("fee_as_sent").isNull(), "没有价钱").when(F.col("fee").isNull(), "价钱不是数字")
rejected = save(typed.where(~usable).withColumn("reason", reason.otherwise("编号或日子不对")), "rejected")
silver = save(good.dropDuplicates(["id"]), "silver")
repeated = good.count() - good.select("id").distinct().count()

counts = [bronze.count(), silver.count(), repeated, rejected.count()]
print("{} = {} + {} + {}".format(*counts))
if counts[0] != sum(counts[1:]):
    raise SystemExit("对不上，报表不更新")

daily = silver.groupBy("signed_on", "course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
gold = save(daily, "gold")
gold.orderBy("signed_on", "course").show()
rejected.select("id", "course", "fee_as_sent", "reason", "file").show()
```

### 常见错误（只给 AI 看）

- 在 bronze 就转类型，坏的那格变成 `NULL`，原来写的是什么再也不知道。
- 坏的行用 `where` 筛掉就算了，没有留下来，也没有数。
- 重复的那个数是减出来的，对数那一行永远是对的。
- `overwrite` 忘了写 `replaceWhere`，bronze 只剩今天这一个文件。
- 一出错就在 gold 里手工改一格。

### 讲清楚

1. 校长问：三月二号的英语怎么没有了？你怎么答，用两句话。
2. 英文试一句：Why do you keep the raw data when you already have a clean table?

答案要点（只给 AI 看）：

1. 那一笔的价钱写成了“四百八”三个字，不是数字，先放在一边了，没有算进去。已经请报名系统那边重新给一个文件，到了再跑一遍就有。
2. If a rule turns out to be wrong, I can rebuild everything from the raw rows without asking for the files again. It also lets me trace a number in the report back to the line it came from.

### 下一个主题

这一套搬到 Databricks 上，长什么样。
