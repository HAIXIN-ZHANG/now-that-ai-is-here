---
name: 每个月一个数：没有数的那个月
line: 十二个月的报表，少了两个月。没有人发现。
need: 做过“乱糟糟的文件：先原样读进来”
time: 约 55 分钟
out: 一张十二个月都在的报表，分得清“是零”和“没收到”
where: python-practice
checked: 2026-12-30
---
## 讲解

院子里有一只量雨的筒，外公每天早上去看，回来写在本子上。

星期一，三毫米。星期二，零。星期三空着。星期四，零。星期五，十二。

我说，星期三也没下。外公说，星期三我在你姨妈家。

### 少了一格，看不出来

按月加起来，pandas 里是 `groupby`，它把一样的月份放在一堆，每堆给一个数。要紧的是，它只认识表里有的月份。那个月一行都没有，它不会替你写一个零，它压根不知道有这个月。

花店记了几个月的账，四月关门装修，一单也没有：

```python
import pandas as pd

table = pd.DataFrame({
    "日期": pd.to_datetime(["2026-01-05", "2026-01-20", "2026-02-14", "2026-03-08", "2026-05-10"]),
    "卖了": [80, 120, 900, 400, 700],
})
by_month = table.groupby(table["日期"].dt.to_period("M"))["卖了"].sum()
print(by_month)
print("平均每个月", by_month.mean())

every = pd.period_range("2026-01", "2026-05", freq="M")
full = by_month.reindex(every)
print(full)
print("四月写成零，平均是", full.fillna(0).mean())
```

打印出来：

```text
日期
2026-01    200
2026-02    900
2026-03    400
2026-05    700
Freq: M, Name: 卖了, dtype: int64
平均每个月 550.0
2026-01    200.0
2026-02    900.0
2026-03    400.0
2026-04      NaN
2026-05    700.0
Freq: M, Name: 卖了, dtype: float64
四月写成零，平均是 440.0
```

前一张表，从三月一步跨到五月，没有出声。画成折线，还会在三月和五月中间连上一条直的，看着好像四月也卖了五百多。

所以月份的单子要自己列，从哪月到哪月，一个不落，再拿数往上对。`period_range` 列单子，`reindex` 往上对，对不上的空着。空着的那格，就是要你去看一眼的地方。

### 空着，有两种

四月是关门。那是零，真真正正的零，可以写上去，平均也要算它。

也有另一种空。那个月的文件还没有人发来，或者发来了，没有导进去。卖了多少，不知道。写成零，就是在替人家说，你们一单也没有。

这两种，在 `groupby` 以后长得一样，从数里看不出来。要靠别的东西告诉你：收文件的单子，谁哪天收到了哪个月的。收到了，里面没有，是零。没收到，是不知道，就写“没收到”，三个字，不要替它想一个数。

平均也跟着变。不知道的那个月，不放进去除，但是要在旁边写上“只算了几个月”。

还有一种平均，更容易算错。一月来了两位客人，平均每人花一百；二月来了二十位，平均每人花四十五。两个月平均每人花多少？把一百和四十五加起来除以二，是七十二块五。可是二十二个人一共花了一千一，每人五十。

错在二月的二十个人，被当成了和一月的两个人一样重。已经平均过的数，不能再拿去平均，要回到原来的那些行，从头加，从头除。月报里存着总数和人数，比只存着平均有用得多。

### 当月的，还没过完

今天是十二月二十号，十二月的数看着掉了三成。没有掉，是还没过完。

报表上最后那个月，差不多总是这样。要么不放，要么写上“到二十号”，要么拿去年十二月的前二十天来比。不写，每个月都会有人来问一遍，怎么又掉了。

### 两种分法，要对得上

常常还要再分一层，横着是月份，竖着是科目，pandas 里叫 `pivot_table`。横的竖的都列全，道理一样。

然后有一道便宜的检查：横着加一遍，竖着加一遍，再把原来的表整个加一遍，三个数要一样。分来分去，钱没有变多，也没有变少。不一样，多半是有几行，月份或者科目空着，分组的时候又被悄悄丢下了。

后来外公又出了一次远门，托邻居看着。回来翻开本子，那几天都写着零。筒里有半筒水。

## 主题 · 每个月一个数：没有数的那个月

### 开始前问

1. 做过“乱糟糟的文件：先原样读进来”吗？
2. 你看过的报表里，有没有哪个月是空的？当时是怎么写的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **全年每月收费，给校长看**
> 上一位同事的 `months.py` 说，平均每个月 1310 元。校长看了问：放假那个月也有这么多？
> 每个月由各教室交一份文件，收到了就在 `received.csv` 里记一笔。
> 验收：十二个月都在；是零的写零，没收到的写没收到；平均是多少，写明算了几个月；加起来和原来的一分不差。

钱和日期都是编的。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

再看有没有撞名的：`ls fees.csv received.csv report.csv months.py year.py test_year.py`，都说 `No such file` 才好。已经有的，把新的换个名字，后面跟着换。

装包，要连网，装过的再敲一次也没关系：

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

用 VS Code 打开这个文件夹，新建两个文件，**照抄，先别告诉对方哪里有毛病**。`fees.csv` 是一整年的收费：

```text
日期,科目,交费
2026-01-08,英语,480
2026-01-15,数学,520
2026-02-03,英语,480
2026-02-10,编程,1200
2026-03-02,数学,520
2026-03-20,英语,960
2026-04-07,编程,1200
2026-05-11,英语,480
2026-05-18,数学,1040
2026-06-01,英语,480
2026-08-24,编程,2400
2026-09-01,数学,1560
2026-10-13,英语,960
2026-12-02,数学,520
2026-12-09,,300
```

`received.csv` 记着哪个月的文件收到了：

```text
月份,收到
2026-01,2026-02-01
2026-02,2026-03-01
2026-03,2026-04-02
2026-04,2026-05-01
2026-05,2026-06-01
2026-06,2026-07-01
2026-07,2026-08-01
2026-08,2026-09-01
2026-09,2026-10-01
2026-10,2026-11-02
2026-12,2026-12-20
```

同事留下的 `months.py`，先别改：

```python
import pandas as pd

table = pd.read_csv("fees.csv", parse_dates=["日期"])
by_month = table.groupby(table["日期"].dt.month)["交费"].sum()

print(by_month)
print("平均每个月", round(by_month.mean()), "元")
```

运行：`uv run python months.py`。这里写的结果，是 pandas 3.1.2 跑出来的。

### 跳过小题

1. （第 1 步）七月一行也没有，`groupby` 会给它一个零吗？
2. （第 2 步）七月和十一月都空着，怎么知道哪个是零？
3. （第 3 步）按科目分组，科目空着的那一行去哪儿了？

### 学完能做到

- 自己列出该有的月份，让缺的那几个月露出来。
- 分清“是零”和“不知道”，平均的时候各怎么办。
- 用横着加、竖着加、整个加，查分组有没有丢下几行。

### 不讲

画图、按周和按季度、和去年比、时区、季节怎么算进去。

### 依据

[pandas：groupby](https://pandas.pydata.org/docs/user_guide/groupby.html)、[pandas：reindex](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html)、[pandas：period_range](https://pandas.pydata.org/docs/reference/api/pandas.period_range.html)、[pandas：pivot_table](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html)、[pandas：空的格子](https://pandas.pydata.org/docs/user_guide/missing_data.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `months.py`，数一数有几个月；算出它的平均是除以几 | 说得出少了七月和十一月，1310 是除以 10 得来的 |
| 2 | 新建 `year.py`，写 `monthly`：列全十二个月，对着 `received.csv` 写上每个月的情况 | 七月是 0，十一月是空的，写着“没收到”；十二月写着“到 12-20” |
| 3 | 再分一层，月份乘科目；横着、竖着、整个，各加一遍 | 三个数都是 13100；说得出那 300 元差点去了哪儿 |
| 4 | 写三个测试，再写给校长的三句话，答一条审查意见 | 三个都过；三句话里有平均、算了几个月、哪个月没收到 |

### 每步怎么带（只给 AI 看）

pandas 里没见过的写法，直接给那一句，讲清楚，再请他用到自己的列上。

**第 1 步**
- 先请他猜：打出来几行？再跑。
- 必讲：`groupby` 只知道表里有的。十行，平均除以 10。
- 提示：① 月份是 1 到 12，哪几个没出现？ ② 把平均乘 10，和全部加起来比。
- 过关前问：七月放暑假，一份也没有。平均该除以几？
- 参考答案：看要回答什么。问“一年里平均每个月收多少”，七月要算进去，零也是一个月。问“开课的月份平均收多少”，就不算。两种都行，要写明是哪一种。

**第 2 步**
- 只说要求：`monthly(table, received)` 交回一张表，十二行，三列：月份、交费、情况。情况写“收到”“没收到”，或者“到 12-20”。
- 提示：① `every = pd.period_range("2026-01", "2026-12", freq="M")`。 ② `sum` 以后 `reindex(every)`，空的先别填。 ③ `every.astype(str).isin(received["月份"])` 是一列“是”和“否”，收到了又空着的，才填 0。 ④ 收到的那天还在这个月里，就是没过完：把两个都变成 `Period` 再比。
- 十一月有没有钱，不知道，格子就空着，存成 CSV 也是空的，旁边那列写着为什么。
- 过关前问：为什么不全填 0，再在旁边写“没收到”？
- 参考答案：旁边那列，别人接过去算的时候多半不看。空着，加起来的人会被绊一下；写了 0，就混进去了。

**第 3 步**
- 只说要求：用 `pivot_table`，竖着是月份，横着是科目，`aggfunc="sum"`。然后算三个总数，不一样就停。
- 先跑，会发现表里加起来是 12800，差 300。请他找是哪一行。
- 提示：① 十二月九号那行，科目是空的。 ② 分组时空着的那组被丢下了。先 `fillna("没写科目")`，它就有自己的一列了。 ③ 也可以写 `dropna=False`，不过列名会是 `NaN`，给人看不清楚。
- 过关前问：这 300 元，能不能算进英语？
- 参考答案：不能猜。放在“没写科目”那一列，总数是对的，再去问十二月的那份文件。

**第 4 步**
- 三个测试：收到了又没有的月份是 0；没收到的是空的，不是 0；横竖总数和原表一样，科目空着也不丢。
- 运行：`uv run pytest test_year.py`。然后把填 0 那句改成 `fillna(0)`，再跑，第二个该变红。改回来。
- 给校长的三句话，不用我们的词，要有：平均多少，算了几个月；十一月没收到，在等谁；十二月只到二十号。
- 审查意见：“十一月就先放上个月的数吧，报表空一格不好看。”请他回。
- 提示：① 校长看到那个数，会拿去做什么？ ② 等真的来了，谁记得换？
- 过关前问：平均现在是多少？
- 参考答案：13100 除以 11，约 1191 元，算的是十一个月，十一月不在里面，十二月也还没过完。回审查意见：放了别人的数，就分不清哪格是真的。实在要估，单独写一列“估的”，写上怎么估的。

### 跳过小题的答案（只给 AI 看）

1. 不会，它不知道有七月。要自己列全月份，再往上对。
2. 看收文件的单子。收到了里面没有，是零；没收到，是不知道。
3. 被丢下了，不出声。总数会少那一行。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`year.py`：

```python
import pandas as pd

EVERY = pd.period_range("2026-01", "2026-12", freq="M")


def monthly(table, received):
    fees = table.groupby(table["日期"].dt.to_period("M"))["交费"].sum().reindex(EVERY)
    arrived = received.set_index("月份")["收到"].reindex(EVERY.astype(str))
    arrived.index = EVERY

    state = pd.Series("收到", index=EVERY)
    state[arrived.isna()] = "没收到"
    for month, day in arrived.dropna().items():
        if pd.Period(day, freq="M") == month:
            state[month] = "到 " + day[5:]

    fees = fees.mask(fees.isna() & arrived.notna(), 0)
    return pd.DataFrame({"交费": fees, "情况": state}).rename_axis("月份")


def by_subject(table):
    table = table.assign(月份=table["日期"].dt.to_period("M"), 科目=table["科目"].fillna("没写科目"))
    grid = table.pivot_table(index="月份", columns="科目", values="交费", aggfunc="sum", fill_value=0)
    totals = {int(grid.sum(axis=0).sum()), int(grid.sum(axis=1).sum()), int(table["交费"].sum())}
    if len(totals) != 1:
        raise ValueError(f"三个总数不一样：{totals}")
    return grid


if __name__ == "__main__":
    table = pd.read_csv("fees.csv", parse_dates=["日期"])
    report = monthly(table, pd.read_csv("received.csv", dtype=str))
    report.to_csv("report.csv", encoding="utf-8-sig")
    print(report)
    known = report["交费"].dropna()
    print(f"一共 {known.sum():.0f} 元，平均每个月 {known.mean():.0f} 元，算了 {len(known)} 个月")
    print(by_subject(table))
```

`test_year.py`：

```python
import pandas as pd

from year import by_subject, monthly

table = pd.DataFrame({
    "日期": pd.to_datetime(["2026-01-08", "2026-12-09"]),
    "科目": ["英语", None],
    "交费": [480, 300],
})
received = pd.DataFrame({"月份": ["2026-01", "2026-07", "2026-12"], "收到": ["2026-02-01", "2026-08-01", "2026-12-20"]})


def test_received_and_empty_is_zero():
    assert monthly(table, received).loc["2026-07", "交费"] == 0


def test_not_received_is_not_zero():
    row = monthly(table, received).loc["2026-11"]
    assert pd.isna(row["交费"])
    assert row["情况"] == "没收到"


def test_money_without_a_subject_is_still_counted():
    assert by_subject(table).to_numpy().sum() == 780
```

### 常见错误（只给 AI 看）

- 用 `dt.month` 分组，两年的一月加在了一起。要用 `to_period("M")`，带着年。
- 一上来就 `fillna(0)`，后面再也分不出哪格是真的零。
- 拿月份的数再平均出一年的平均价。每个月报名的人不一样多，要从原来的行重新算。
- 折线图把空的那格连过去。
- 最后一个月没过完，和上个月比，说掉了。

### 讲清楚

1. 校长问：十一月怎么是空的，是不是没有人来上课？你怎么答？
2. 英文试一句：A month is missing from the report. Is that a zero?

答案要点（只给 AI 看）：

1. 不是没有人，是十一月的文件还没有交上来，多少钱现在不知道。已经在问，来了就补上。七月才是零，那个月文件收到了，里面没有收费。
2. Not necessarily. If we received the data and there were no records, it's zero. If we never received the data, it's unknown, and I'd show it as missing instead of zero.

### 下一个主题

把这些文件放进 Postgres：跑两遍，也只有一份。
