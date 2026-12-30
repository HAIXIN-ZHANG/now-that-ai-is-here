---
name: 说了三个星期的车库：Spark 和 pandas 差在哪
line: 清单写了两页，车库还是原来那个车库。
need: 用过 pandas 的 groupby，会在终端里跑 Python
time: 约 60 分钟
out: 一张“哪一行才真的动手”的表，和一句“这活用不用得着 Spark”
where: python-practice
checked: 2026-12-31
---
## 讲解

表哥说要收拾车库，说了三个星期。

第一个星期，他写了张单子：把箱子都搬出来，擦干净，贴上标签。第二个星期补了一条，按大小排好。第三个星期又补一条，旧报纸和坏掉的风扇不要了，扔掉。

车库一直是原来那个车库。

星期六早上，姨妈说，下午有人来看车库，想租。他两个钟头就弄完了。

### 单子写得再长，也没有动手

**Spark** 是用来算很大的表的，大到一台电脑放不下，要分给几十台一起算。用起来像 pandas，也有表，也有 `groupBy`。头一回用的人，多半会吓一跳：读一年的数据，一眨眼；筛一遍，一眨眼；分组相加，还是一眨眼。

它什么也没做，它在写单子。

```python
boxes = spark.createDataFrame([("旧报纸", 12), ("工具", 5), ("风扇", 9)], ["what", "kilos"])
keep = boxes.where("what = '工具'").withColumn("label", F.concat(F.lit("放架子："), "what"))
print("写好了单子")
keep.show()
```

到 `print` 那里，车库还没有开门。`show()` 是姨妈那句话，要给人看了，这才动手：

```text
写好了单子
+----+-----+------------+
|what|kilos|       label|
+----+-----+------------+
|工具|    5|放架子：工具|
+----+-----+------------+
```

写单子的叫 transformation，`where`、`select`、`withColumn`、`groupBy`、`join`、`orderBy` 都是。要结果的叫 action，`show`、`count`、`collect`、写成文件，这几样才动手。

### 晚动手，有晚动手的好处

表哥要是一条一条照着做，先把旧报纸也搬出来，擦干净，贴标签，然后扔掉。

他没有这么傻。看完整张单子，他先扔，再搬剩下的。

Spark 也是。它拿到整张单子，先重新排一遍次序：能先扔的行先扔，用不到的列干脆不读。它打算怎么干，可以叫它说出来，`keep.explain()`，从下往上念。

pandas 是说一句做一句，每一句做完，结果都在内存里，拿来就看。小的表，这样最顺手。

### 错的，也晚一点才知道

晚动手也有晚动手的坏处。列名写错了，它当场就说，因为它一直记着表上有哪几列。可是某一格里的东西不对，比如该是数的地方写着字，它不知道，要等到真的动手，走到那一行，才倒下来。

于是报错的那一行，常常不是写错的那一行。看见 `show()` 报错，别盯着 `show()` 看，往上找。

### 来一个客人，收拾一次

还有一样，最费钱。要了三次结果，它就从头做三次：从读文件开始，读三遍。它不记得上次做过。

同一张中间的表，后面要用好几回，就跟它说一声留着，`cache()`。这句话本身也是写单子，下一次动手，才顺便留下。用完了，`unpersist()`，还给人家地方。只用一回的，不用留，留也要力气。

### 用不用得着

一台电脑打得开的表，pandas 多半更快，还省事。叫齐四个人手，分工，再把东西合到一起，本身就要时间；东西少，光分工就比干活久。

表大到打不开了，或者每天都要长一截，一台机器算到第二天早上还没算完，再请它来。好些地方用它，是因为数据本来就放在那边，搬出来反而麻烦。那也是个好理由。

车库后来没有租出去。来看的人说，太干净了，不像能堆东西的。

## 主题 · 说了三个星期的车库：Spark 和 pandas 差在哪

### 开始前问

1. 电脑上有没有 Java？内存有多大？8 GB 以上比较从容。
2. 用过 pandas 吗？最大的一张表，大概多少行？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **“读一年的数据不到一秒”，那为什么整个还是慢？**
> 同事在说明里写：读文件 0.8 秒，分组 0.1 秒，已经很快，不用再改。可是后面每看一个数，都要再等一次，数据多了以后越等越久。
> 验收：说得出时间花在哪几行；同一份东西不重复算；最后写一句，这个活现在用不用得着 Spark。

数据是编的。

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

今天的文件都放在 `python-practice/lazy`，先建好，再进去。已经有同名的，就换个名字。

`start.py`，开 Spark 用的，不用改。`local[4]` 是在自己这一台电脑上，用四个核，假装有四个人手：

```python
from pyspark.sql import SparkSession


def start():
    spark = SparkSession.builder.master("local[4]").appName("signup").getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    return spark
```

跑的时候，前面会有几行 `WARN`，说本机的库没找到、日志用默认的，不要紧。

`make_year.py`，造一年的报名，十二个文件，一共 24 万行：

```python
import csv
from pathlib import Path

PRICES = {"英语": 480, "数学": 520, "编程": 1200, "画画": 360}
COURSES = ["英语"] * 7 + ["数学", "编程", "画画"]
folder = Path("year")
folder.mkdir()
number = 0
for month in range(1, 13):
    with open(folder / f"2026-{month:02d}.csv", "w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["id", "course", "fee", "signed_on"])
        for _ in range(20000):
            course = COURSES[number % 10]
            writer.writerow([number, course, PRICES[course], f"2026-{month:02d}-{number % 28 + 1:02d}"])
            number += 1
```

`report.py`，同事写的：

```python
from pyspark.sql import functions as F

from start import start

spark = start()
year = spark.read.csv("year", header=True, schema="id INT, course STRING, fee INT, signed_on DATE")
big = year.where("fee >= 480")
by_course = big.groupBy("course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
by_course.orderBy("course").show()
print("笔数", big.count())
print("最后一天", big.agg(F.max("signed_on")).first()[0])
```

运行 `uv run python make_year.py`，再 `uv run python report.py`。英语 168000 笔，80640000；一共 216000 笔，就对了。

### 跳过小题

1. （第 1 步）`big = big.where("course = '英语'")`，写了十遍。动手了几次？
2. （第 2 步）`cast(course AS INT)` 里，手一抖写成了 `INTT`。当场就报，还是等到动手？
3. （第 3 步）`cache()` 写在 `by_course` 上，后面 `show()` 一次，写文件一次。原来那十二个文件读了几遍？

### 学完能做到

- 指得出一段 Spark 里哪几行是写单子，哪几行真的动手。
- 从 `explain()` 里看出它少读了哪几列，先筛了什么。
- 该留的留一份，不重复算；说得出一个活用不用得着 Spark。

### 不讲

几十台机器怎么管、内存怎么调、自己写函数在 Spark 里跑、流式的数据。

### 依据

[Spark：写单子和动手](https://spark.apache.org/docs/latest/rdd-programming-guide.html)、[Spark：DataFrame](https://spark.apache.org/docs/latest/sql-programming-guide.html)、[pyspark：怎么装](https://spark.apache.org/docs/latest/api/python/getting_started/install.html)、[pyspark：cache](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.cache.html)、[pyspark：explain](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.explain.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在每一行后面加一个 `tick`，打印时间和开了几个 job，填表 | 前面几行都是 `jobs +0`；动手的是 `show`、`count`、`first` 三行 |
| 2 | 弄出两种错：列名写错，格子里的字当数算 | 说得出哪种当场就报，哪种等到动手 |
| 3 | 看 `explain()`；把用了三次的那张留住，再看一次 | 文件四列只读两列；留住以后出现 `InMemoryTableScan` |
| 4 | 同一份报表用 pandas 写一遍，比时间和行数 | 两边数一样；写得出一句用不用得着 |
| 5 | 写修改说明，答一条审查意见 | 说明里有那张表，和“什么时候再考虑 Spark” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 给他这个 `tick`，放在 `spark = start()` 下面，每一行后面叫一次：

```python
import time

last, seen = time.time(), 0


def tick(name):
    global last, seen
    jobs = len(spark.sparkContext.statusTracker().getJobIdsForGroup(None))
    print(f"{name:<8} {time.time() - last:5.2f}s  jobs +{jobs - seen}")
    last, seen = time.time(), jobs
```

- 时间每台电脑不一样，看 `jobs`：读、筛、分组都是 0。
- 提示：① 说明里那 0.8 秒，买到了什么？ ② 三个动手的，各从哪儿开始做？
- 头一次动手会慢一截，那是在热身，别拿它当数。
- 过关前问：把 `show()` 删掉，前面那几行会快一点吗？
- 参考答案：不会，本来就没有做。只是 `show` 的那份活不用干了。

**第 2 步**
- 列名：`big.select("fees")`，当场就报，还猜你是不是想写 `fee`。
- 格子：`bad = big.withColumn("n", F.expr("cast(course AS INT)"))`，过得去；`bad.show()`，才报 `CAST_INVALID_INPUT`，还说出是“英语”这两个字。
- 提示：① 它怎么知道有哪几列？ ② 它看过格子里的东西没有？
- 过关前问：读文件的时候，为什么要自己写 `schema`，不用 `inferSchema=True`？
- 参考答案：让它猜，它就得先读一遍，猜的还可能每次不一样。自己写，省一遍，也说得死。

**第 3 步**
- `by_course.explain()`，从下往上念：`FileScan` 那行的 `ReadSchema` 里只有 `course` 和 `fee`，筛选也写在很下面。留住以前，每个动手的都有自己的 `FileScan`。
- 只说要求：`big` 用了三次，留住它，只留它。
- 提示：① `big = year.where("fee >= 480").cache()`。 ② 加完那一行，`jobs` 还是 0，为什么？ ③ 三个都用完，`big.unpersist()`。
- 留住以后再 `explain()`，上面是从 `InMemoryTableScan` 拿的。四列都留了，连用不到的 `id` 也在，因为它不知道后面还要用谁。想省，留以前先 `select`。
- 过关前问：什么都 `cache()`，行不行？
- 参考答案：不行，内存就那么大，占满了，早留的会被挤掉，再用时又重算，等于白留。

**第 4 步**
- `uv add pandas` 装过的，写一个 `report_pandas.py`，读十二个文件，`pd.concat`，算一样的三个数。
- 提示：① 两边的数先对上，再比快慢。 ② 连打开带算完，一起计。
- 这 24 万行，pandas 多半一两秒就全部做完，Spark 光打开就要几秒。
- 过关前问：大到什么时候换？
- 参考答案：没有一个固定的数。看内存装不装得下，算一次等不等得起，数据是不是本来就在那边。现在一年 24 万行，十年也装得下。

**第 5 步**
- 修改说明，三五句：时间花在哪；改了哪一行；那句结论，和什么时候再回来看它。
- 审查意见：“我不习惯 Spark 的写法，先 `big.collect()` 拿回来，再用 Python 一行行加，好懂。”请他回。
- 提示：① `collect()` 把东西拿到哪儿？ ② 21 万行还行，两亿行呢？
- 过关前问：`collect()` 什么时候用得放心？
- 参考答案：已经加起来、只剩几行的时候。先让它在那边算完，只把答案拿回来。

### 跳过小题的答案（只给 AI 看）

1. 一次也没有，都是写单子。
2. 当场。没有 `INTT` 这种类型，不用看格子就知道。
3. 一遍。第一次动手的时候顺便留下，第二次拿现成的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`report.py` 里改的：

```python
big = year.where("fee >= 480").select("course", "fee", "signed_on").cache()
by_course = big.groupBy("course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
by_course.orderBy("course").show()
print("笔数", big.count())
print("最后一天", big.agg(F.max("signed_on")).first()[0])
big.unpersist()
```

### 常见错误（只给 AI 看）

- 量了写单子的时间，说 Spark 很快。
- 为了看看对不对，每一行后面都 `count()` 一次，忘了删，整个慢几倍。
- 写了 `big.cache()`，后面又写了一个新的筛选，用的已经不是留住的那张。
- 以为行有次序。没有写 `orderBy`，每次出来的次序可以不一样。
- 几万行的表也上 Spark，然后去调内存。

### 讲清楚

1. 同事说：我这段读和筛只要一秒，慢的是 `show()`，能不能不用 `show()`？你怎么答？
2. 英文试一句：What does lazy evaluation mean in Spark, and why does it help?

答案要点（只给 AI 看）：

1. 前面那几行还没有做，只是记下来要做什么。到了 `show()`，才从读文件开始一起做，所以时间都算在它头上。慢在哪一步，要看它的计划，不是看 `show()`。
2. Spark only writes down the steps until you ask for a result. Then it can plan them all together, so it filters early and reads only the columns it needs. The catch is that each result starts from the beginning unless you cache.

### 下一个主题

真的慢下来，慢在哪：东西要搬来搬去，都挤在一个窗口，还有几千个小文件。
