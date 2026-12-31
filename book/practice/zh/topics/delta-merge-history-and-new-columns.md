---
name: 外公的电话本：Delta 表怎么改，怎么回去
line: 划掉的号码，还看得清。
need: 做过“Spark 和 pandas 差在哪”，会写 UPDATE 和 INSERT
time: 约 65 分钟
out: 一份跑几遍都对的更新脚本，和一次把误改的表退回去的记录
where: python-practice
checked: 2026-12-31
---
## 讲解

外公的电话本从来不用铅笔，也不撕。谁换了号码，他拿圆珠笔在旧的上面画一道，旁边写上新的，再写个日期。

妈妈嫌乱，给他买了修正液。他不用。

有一回小周打来，说老房子的钥匙落在旧邻居那里，旧邻居的电话谁也没有了。外公翻到那一页，念给他听，中间画着一道，念得清清楚楚。

### 一堆文件，不好改

算大表的地方，表常常就是一个文件夹，里面一堆文件。往里添，容易，再放一个文件就是。改一行，就难了：文件写好了是不能改的，得把那一整个重写。重写到一半断了，读的人看到半张表。

**Delta** 在这个文件夹里多放了一本账，叫 `_delta_log`。每改一次，它写新的文件，然后在账上记一笔：这几个新的算数，那几个旧的不算了。账记上了，才算改好；没记上，读的人看到的还是原来那张。旧文件先不扔，只是划掉。

### 有这个人就改，没有就添

亲戚寄来几张纸条，有的是换了号码，有的是新认识的人。外公一张一张对：本子上有，改；没有，添在后面。

表也是这么对的，一句话做完，叫 `MERGE`：

```sql
MERGE INTO book AS b
USING slips AS s
ON b.name = s.name
WHEN MATCHED THEN UPDATE SET phone = s.phone
WHEN NOT MATCHED THEN INSERT (name, phone) VALUES (s.name, s.phone)
```

本子上原来有阿芳，5521，和老陈，8837。纸条是阿芳的新号码，和小周：

```text
+----+-----+
|name|phone|
+----+-----+
|小周| 4402|
|老陈| 8837|
|阿芳| 6190|
+----+-----+
```

`ON` 那一行最要紧，说的是凭什么算同一个。凭名字，来两个阿芳就乱了，所以一般凭编号。

要是两张纸条都写着阿芳，本子上也有阿芳，号码却不一样呢？它不猜，停下来，说好几行对上了同一行。得你先挑好，留哪一张。

纸条也不一定按次序来。上个月寄丢的那张，今天才到，照着改，新号码就让旧的盖掉了。所以纸条上要有日期，对的时候也看一眼。

### 翻回去看

账上每一笔都有号，从 0 开始。`DESCRIBE HISTORY` 把它念出来：什么时候，做了什么，动了几行。

想看那天以前是什么样，`SELECT … VERSION AS OF 0`，原来那张就在眼前，阿芳还是 5521。改坏了，整张退回去，用 `RESTORE`。

退回去也是记一笔新的，不是把后面几页撕掉。所以退错了，还能再退。

### 留不了一辈子

旧文件一直留着，要占地方。`VACUUM` 会来收，收掉太久以前划掉的，默认是七天以前的。收了以后，账上那一笔还念得出来，那天的样子却翻不到了。

所以这不是备份。文件夹整个没了，账也跟着没了。

### 多一栏

本子上只有名字和电话，现在人人都有微信，得多画一栏。

往表里直接添，多带了一列，它不收，报错。这是好事，多半是写错了。真的要多一栏，就明说，它才加；以前的人，那一栏是空的。写日子的那一栏，来了一句“老早以前”，类型不对，它也不收。

用 `MERGE` 的时候，要多留一个心。写着“全都照抄”，纸条上多一列，它不报错，也不抄，一声不响。跑完了绿的，那一列没有来。

外公走的那年，电话本归了我。有一页全画掉了，只剩一个没有画，是我们家以前的号码。那个号早就停了。

## 主题 · 外公的电话本：Delta 表怎么改，怎么回去

### 开始前问

1. 做过“Spark 和 pandas 差在哪”吗？
2. 有没有跑过一句忘了写 `WHERE` 的 `UPDATE`？后来怎么回来的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **一号同学出现两次，一次未付，一次已付**
> 报名系统每天早上给一个文件，只有昨天动过的那几笔。现在的脚本直接往后添。另外，昨天有人手工改表，忘了写条件，所有人都成了已付，要退回去。从六号开始，文件里多一列“从哪儿来的”，市场那边等着看。
> 验收：一个编号一行，留最新的；同一个文件跑几遍、先后跑反了都不要紧；退回去的过程写得清楚；那一列真的有东西。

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

今天的文件都放在 `python-practice/merge`，先建好，再进去。已经有同名的，就换个名字。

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

再建一个文件夹 `changes`，放三个文件。`changes/2026-03-04.csv`：

```text
id,course,fee,status,changed_at
1,英语,480,未付,2026-03-04 09:00:00
2,数学,520,已付,2026-03-04 10:00:00
3,编程,1200,未付,2026-03-04 11:00:00
```

`changes/2026-03-05.csv`：

```text
id,course,fee,status,changed_at
1,英语,480,已付,2026-03-05 09:00:00
4,数学,520,未付,2026-03-05 10:00:00
4,数学,520,已付,2026-03-05 15:00:00
```

`changes/2026-03-06.csv`：

```text
id,course,fee,status,changed_at,source
5,英语,480,未付,2026-03-06 09:00:00,微信
```

`load.py`，同事写的，今天就改它：

```python
import sys
from pathlib import Path

from start import start

SCHEMA = "id INT, course STRING, fee INT, status STRING, changed_at TIMESTAMP"
table = f"delta.`{Path('signups').resolve()}`"

spark = start()
day = spark.read.csv(f"changes/{sys.argv[1]}.csv", header=True, schema=SCHEMA)
day.write.format("delta").mode("append").save("signups")
spark.sql(f"SELECT * FROM {table} ORDER BY id, changed_at").show()
```

`ask.py`，随时问一句，`@t` 就是那张表。后面再写列名，就只看那几列：

```python
import sys
from pathlib import Path

from start import start

table = f"delta.`{Path('signups').resolve()}`"
rows = start().sql(sys.argv[1].replace("@t", table))
if sys.argv[2:]:
    rows = rows.select(*sys.argv[2:])
rows.show(truncate=False)
```

跑两天：

```bash
uv run python load.py 2026-03-04
uv run python load.py 2026-03-05
```

六行，一号两行，四号两行，就对了。再问一句试试：

```bash
uv run python ask.py 'SELECT count(*) AS n FROM @t'
```

### 跳过小题

1. （第 1 步）`ON` 后面写成课程，会怎样？
2. （第 3 步）历史现在到 4 号，退回 2 号的样子。退完以后，表是几号？
3. （第 4 步）脚本里加上了 `source`，再拿它去跑四号的旧文件，那里面没有这一列。会报错吗？

### 学完能做到

- 用 `MERGE` 让每天的变动进表，一个编号一行，重跑和跑反都不怕。
- 从历史里找出哪一笔改坏了，先看清楚，再退回去。
- 该加的列明着加，说得出它在哪种写法下会一声不响地丢掉。

### 不讲

好几个人同时写、把以前每次变动都留成一行（那是快照）、表怎么排得更快、列改名。

### 依据

[Delta：MERGE](https://docs.delta.io/delta-update/)、[Delta：读写、旧版本、加列](https://docs.delta.io/delta-batch/)、[Delta：历史、退回、VACUUM](https://docs.delta.io/delta-utility/)、[Delta：装起来](https://docs.delta.io/quick-start/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 删掉练习用的 `signups`，把“往后添”换成 `MERGE` | 四号的文件跑两遍，还是三行 |
| 2 | 跑五号的，绿的，数一数四号有几行；每个编号只留最新的；重新来过，最后再跑一遍旧文件 | 四行，一号和四号都是已付，再跑三月四号的文件也没有变回去 |
| 3 | 照单子里那样弄坏一次，从历史里找出来，看清楚，再退回去 | 三号又是未付；历史里坏的那笔和退回的那笔都在 |
| 4 | 接六号的文件，让 `source` 真的进表 | 五行，五号是“微信”，别人是 `NULL` |
| 5 | 写修改说明，答一条审查意见 | 写着哪一笔坏了、退到几号、谁受了影响 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 要删的只有 `python-practice/merge/signups` 这个文件夹，先请他念一遍全名再删。
- 头一天表还没有，要先建一张空的：

```python
spark.sql(f"CREATE TABLE IF NOT EXISTS {table} ({SCHEMA}) USING delta")
```

- 提示：① `day.createOrReplaceTempView("changes")`，SQL 里就叫得到。 ② 两边凭什么对？ ③ 列都一样的时候，可以写 `UPDATE SET *` 和 `INSERT *`。
- 过关前问：同一个文件跑第二遍，历史里会多一笔吗？
- 参考答案：会，它又对了一遍，数没有变，账上照记。

**第 2 步**
- 没有报错，可是编号 4 有两行：表里原来没有它，文件里的两行都算“没有就添”，都添进去了。同一个文件再跑一遍，还是两行。换成编号 1 来两行，它才会停，报 `DELTA_MULTIPLE_SOURCE_ROW_MATCHING_TARGET_ROW_IN_MERGE`。两种都是一个毛病，不响的那种更难发现。
- 改好以后，把练习的 `signups` 再删一次，三月四号、五号从头跑。
- 只说要求：每个编号，留 `changed_at` 最晚的那一行；表里已经有更新的，就不动。
- 提示：① 分组以后排个号，留第一名，SQL 里的 `row_number()`。 ② `WHEN MATCHED` 后面还能再接一个 `AND`。
- 一定要再跑一次三月四号的。少了那个 `AND`，一号就变回未付了，让他亲眼看见一次更好。
- 说清楚：这几个假文件里，同一个编号、同一个时间，不会有两行内容不一样的。真的有，两行排在前面的是哪一行说不准，这时候别替人家挑，先停下来，退回去问送数据的人。
- 过关前问：为什么不用 `dropDuplicates(["id"])`？
- 参考答案：它也只留一行，可是不管留的是哪一行，这次对，下次不一定。

**第 3 步**
- 弄坏：

```bash
uv run python ask.py "UPDATE @t SET status = '已付'"
```

- 找：

```bash
uv run python ask.py 'DESCRIBE HISTORY @t' version timestamp operation
```

- 提示：① 先别退。坏的是哪一笔，它前面那一号是几？ ② 用 `VERSION AS OF` 看那一号，三号同学是什么？ ③ 坏了以后，还有没有别的东西进来过？
- 退：`RESTORE TABLE @t TO VERSION AS OF` 后面写那个号。号每个人不一样，别照抄。
- 过关前问：坏了以后，要是早上那趟又跑过，直接退会丢什么？
- 参考答案：早上进来的那些也一起退掉了。退完要把那天的文件重跑一遍。脚本不怕重跑，所以做得到。

**第 4 步**
- 先只在 `SCHEMA` 后面加上 `source STRING`，跑六号的。绿的，再查，`source` 根本不在。
- 提示：① 直接往后添会报错，`MERGE` 为什么不响？`*` 说的是表上有的那几列。 ② `MERGE WITH SCHEMA EVOLUTION INTO`。 ③ 列有了，五号还是 `NULL`？同一个文件，时间一样，第 2 步要是写的是 `>`，它就被挡在外面了，改成 `>=`，再跑一遍。
- 过关前问：以后每天都开着 `WITH SCHEMA EVOLUTION`，好不好？
- 参考答案：那边写错一个列名，这边就真的多一列，没有人知道。要开就要有人看，或者先查一遍列名对不对，不认识的就停。

**第 5 步**
- 修改说明，三五句：原来为什么会有两行；现在凭什么认同一笔、凭什么算新；昨天坏的是第几笔，几点退回去的；新的那列从哪天开始有。
- 审查意见：“既然都退得回去，每天的备份就停了吧，省地方。”请他回。
- 提示：① 七天以后呢？ ② 有人把整个文件夹删了呢？
- 过关前问：那历史拿来做什么最合适？
- 参考答案：刚改坏的，几分钟就退回来；有人问昨天的数为什么不一样，拿两号比一比。

### 跳过小题的答案（只给 AI 看）

1. 一个人的变动，会把表里同一门课的人全改掉，还是绿的。文件里有两个人同一门课，都对上了要改，它才会停。
2. 5 号。样子跟 2 号一样，账上是新的一笔。
3. 不会，读出来那一格是 `NULL`。没有问过，就是不知道，别填成“其他”。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`load.py`：

```python
import sys
from pathlib import Path

from pyspark.sql import Window
from pyspark.sql import functions as F

from start import start

SCHEMA = "id INT, course STRING, fee INT, status STRING, changed_at TIMESTAMP, source STRING"
table = f"delta.`{Path('signups').resolve()}`"

spark = start()
spark.sql(f"CREATE TABLE IF NOT EXISTS {table} ({SCHEMA}) USING delta")
day = spark.read.csv(f"changes/{sys.argv[1]}.csv", header=True, schema=SCHEMA)
# 同一个编号、同一个时间，内容不一样的，练习里没有。真的会有，要先拦下来问，这里会随便挑一行
newest = Window.partitionBy("id").orderBy(F.desc("changed_at"))
latest = day.withColumn("place", F.row_number().over(newest)).where("place = 1").drop("place")
latest.createOrReplaceTempView("changes")
spark.sql(f"""
    MERGE WITH SCHEMA EVOLUTION INTO {table} AS s
    USING changes AS c
    ON s.id = c.id
    WHEN MATCHED AND c.changed_at >= s.changed_at THEN UPDATE SET *
    WHEN NOT MATCHED THEN INSERT *
""")
spark.sql(f"SELECT * FROM {table} ORDER BY id").show()
```

### 常见错误（只给 AI 看）

- `ON` 用了名字，或者用了会变的东西。
- `MERGE` 没有报错，就当一个编号只有一行，没有去数。
- 看见多行就写 `dropDuplicates`，留的是哪一行全凭运气。
- 一发现改坏了，马上退，没有看后面还进来过什么。
- 用 `mode("overwrite")` 写今天的变动，整张表只剩今天这几行。
- `MERGE` 跑绿了，没有去查新的那一列有没有东西。

### 讲清楚

1. 财务问：昨天下午为什么所有人都是已付？你怎么答，用三句话。
2. 英文试一句：How would you undo a bad update on a Delta table?

答案要点（只给 AI 看）：

1. 昨天有人手工改一笔，忘了写是哪一笔，全改了。我们从表的历史里找到那一次，把表退回到改以前，又把后来进来的重跑了一遍。现在的数是对的，昨天下午导出去的那份请作废。
2. I'd look at the history first to find the bad version and check what came in after it. Then I'd restore the version just before it and rerun the later loads. The restore is a new version itself, so nothing is lost.

### 下一个主题

原样收着，择干净，再端上桌：从原始文件一层层整理到报表。
