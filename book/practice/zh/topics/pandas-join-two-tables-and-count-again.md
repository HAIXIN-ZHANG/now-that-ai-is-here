---
name: 两张表接起来：接完再数一遍
line: 八条报名，接上价钱，变成了十一行。
need: 做过“乱糟糟的文件：先原样读进来”
time: 约 55 分钟
out: 一份接得上、不多也不少的应收金额，和一张没有价钱的单子
where: python-practice
checked: 2026-12-30
---
## 讲解

星期天晚上，床上一堆袜子。

灰的配灰的，条纹的配条纹的。配到最后剩一只，蓝的，小船图案。洗衣机里没有，床底下也没有。

再一看，那两双黑的里，有一只其实是藏青。

### 拿什么去配

一张表里有谁报了什么，另一张表里有什么多少钱。要算应该收多少，得把两张接成一张。pandas 里叫 `merge`，拿一列去对另一列，对上了就拼成一行。拿来对的那一列，叫 key，键。

配袜子的时候，心里有一句没说出来的话：一只只配一只。接表的时候，也有一句，不过要说出来，因为 `merge` 不会替你想。

下面是一个小餐馆。左边是点菜单，右边是菜价，酸辣粉涨过一次价，两行都还在：

```python
import pandas as pd

orders = pd.DataFrame({"桌": [1, 1, 2, 3], "菜": ["酸辣粉", "米饭", "酸辣粉", "凉茶"]})
menu = pd.DataFrame({"菜": ["酸辣粉", "酸辣粉", "米饭"], "价": [18, 20, 3]})

joined = orders.merge(menu, on="菜")
print(joined)
print("点了", len(orders), "样，接完", len(joined), "行，一共", joined["价"].sum(), "元")
```

打印出来：

```text
   桌    菜   价
0  1  酸辣粉  18
1  1  酸辣粉  20
2  1   米饭   3
3  2  酸辣粉  18
4  2  酸辣粉  20
点了 4 样，接完 5 行，一共 79 元
```

出了两件事，方向正好相反。

酸辣粉在菜单上有两行，于是每一碗都配了两次，变成两行，钱也算了两遍。凉茶在菜单上没有，配不上，那一行就没了。

四行变成五行，看着只差一行。要是菜单上只有一样重复，桌上又正好有一样没价的，四行接完还是四行，你会以为一切都好。

### 先说好怎么配

这句话就叫 `validate`。`many_to_one` 是说，左边可以有很多行配同一样，右边每一样只许有一行。右边不守规矩，当场就停：

`Merge keys are not unique in right dataset; not a many-to-one merge`

它不改结果，只是替你看着。写上它，等于把心里那句话说出来了。接价钱、接教室、接老师，差不多都是这一种。

真停下来了，别急着去右边删一行。先问一句，为什么有两行。多半是键不够，光有菜名分不出是哪天的价钱，要菜名加日期，才认得出一行。

### 配不上的，别让它走

`merge` 默认只留两边都有的，这叫 inner。要的是“点过的都在，有没有价钱另说”，就写 `how="left"`，左边的一行不少，右边没有的空着。

再加一句 `indicator=True`，它多给一列 `_merge`，写着这一行是两边都有，还是只有左边有。只有左边有的，就是那只蓝袜子。挑出来，去问，凉茶多少钱。

空着的价钱，`sum` 会跳过去，不出声。所以要先挑，再加。

### 接完再数一遍

接之前几行，接之后还是几行，这是最便宜的一道检查。再看一眼钱：接之前有个数的，接之后加起来，还得是那个数。

有时候本来就该变多。一个人配他买过的几样东西，一行就是会变几行。那也先说好，写 `one_to_many`，再看多出来的是不是你想的那样。最怕的是两边都有重复，三行配四行，出来十二行，叫 `many_to_many`，几乎都是哪里弄错了。

### 键长得像，不一定一样

看着都是 `007`，一边是字，一边是数，接不上。pandas 看见两边一个是数字、一个是文字，会直接报错，这算好的。两边都是字，一边多一个空格，它就安安静静地一行也配不上。所以接之前，把两边的键照同样的办法收拾一遍。

后来那只蓝袜子在被套里找到了。那时候，另一只已经拿去擦窗户了。

## 主题 · 两张表接起来：接完再数一遍

### 开始前问

1. 做过“乱糟糟的文件：先原样读进来”吗？
2. 用过 SQL 的 `JOIN`，或者 Excel 的 `VLOOKUP` 吗？接错过吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **秋季对账，应收比实收多了两千多**
> 报名在 `signups.csv`，价钱在 `prices.csv`。上一位同事的 `owed.py` 说应收 6360 元。财务说，八个人报名，怎么也到不了这个数。
> 验收：每一条报名正好一行；没有价钱的单独列出来；接之前和接之后的行数写在说明里。

人名和价钱都是编的。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

再看有没有撞名的：`ls signups.csv prices.csv no-price.csv owed.py owed_right.py test_owed.py`，都说 `No such file` 才好。已经有的，把新的换个名字，后面跟着换。

装包，要连网，装过的再敲一次也没关系：

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

用 VS Code 打开这个文件夹，新建两个文件，**照抄，先别告诉对方哪里有毛病**。`signups.csv`：

```text
报名号,名字,科目,学期
00401,小林,英语,春
00402,阿雅,数学,春
00403,小周,数学,秋
00404,小北,编程,秋
00405,阿青,数学,秋
00406,小满,物理,秋
00407,老郑,英语,秋
00408,阿木,物理,秋
```

`prices.csv`：

```text
科目,学期,价钱
英语,春,480
英语,秋,480
数学,春,520
数学,秋,560
编程,秋,1200
```

同事留下的 `owed.py`，先别改：

```python
import pandas as pd

signups = pd.read_csv("signups.csv", dtype=str, keep_default_na=False)
prices = pd.read_csv("prices.csv", dtype=str, keep_default_na=False)
prices["价钱"] = prices["价钱"].astype(int)

table = signups.merge(prices, on="科目")
print("应收", table["价钱"].sum(), "元")
```

运行：`uv run python owed.py`。这里写的结果，是 pandas 3.1.2 跑出来的。

### 跳过小题

1. （第 1 步）右边的表里，数学有两行。左边一条数学的报名，接完变成几行？
2. （第 2 步）写了 `validate="many_to_one"`，没有停下来。能说左边每一行都配上了吗？
3. （第 3 步）默认的 `merge`，价钱表里没有物理，物理的报名去哪儿了？

### 学完能做到

- 接表之前，说得出这次是一对一、多对一，还是一对多，并写进代码。
- 看出行数变多和变少各是怎么来的。
- 把配不上的挑出来，不让它们自己消失。

### 不讲

按时间最近的那一行去接、三张以上的表、在数据库里接、大到装不下的表。

### 依据

[pandas：merge](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html)、[pandas：几种接法](https://pandas.pydata.org/docs/user_guide/merging.html)、[pandas：空的格子](https://pandas.pydata.org/docs/user_guide/missing_data.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `owed.py`，再打印接完的整张表；数一数每个报名号出现几次 | 说得出 8 行变成 11 行，英语、数学的各成了两行，物理的两条没了 |
| 2 | 新建 `owed_right.py`，先加 `validate`，看它停；再找到该用哪两列去接 | 见过 `not a many-to-one merge`；说得出为什么光有科目不够 |
| 3 | 把物理的留下来，挑进 `no-price.csv`；算出有价钱的一共多少 | 接完还是 8 行；6 行有价钱，一共 3800 元；没有价钱的 2 行 |
| 4 | 写三个测试，再写修改说明，答一条审查意见 | 三个都过；说明里有前后的行数和钱；写明 3800 还不是最后的数 |

### 每步怎么带（只给 AI 看）

pandas 里没见过的写法，直接给那一句，讲清楚，再请他用到自己的列上。

**第 1 步**
- 先请他用手算一遍：八条报名，每条多少钱。手算到物理会停下来，记着。
- `owed.py` 打出应收 6360。请他加一句 `print(table)`，再 `print(table["报名号"].value_counts())`。
- 必讲：两处毛病一起来。英语两条、数学三条，各配上两个学期的价，变成十行；编程一行；物理两条没了。多算的钱盖住了少算的。
- 提示：① 看 `学期_x` 和 `学期_y`，两边都有学期，又没有拿来对，pandas 就把两列都留下，改了名字。 ② 哪几行里，这两列不一样？
- 过关前问：在最后加一句按报名号去重，行不行？
- 参考答案：行数是对了，价钱留下的是碰巧排在前面的那个，秋季的数学会按春季的收。物理还是没有。毛病在接的时候，不在接完以后。

**第 2 步**
- 只说要求：在 `merge` 里加上 `validate="many_to_one"`，看它说什么，翻成中文。再想清楚，价钱表里哪几列合起来，才认得出一行。
- 提示：① 把 `prices` 按科目看一遍，同一科的两行，差在哪一列？ ② `on=["科目", "学期"]`。
- 过关前问：先把价钱表按科目去重，再接，也不报错了。差在哪？
- 参考答案：那是把秋季的价扔了，让它别出声。`validate` 停下来，是在说键不够，不是说行太多。

**第 3 步**
- 只说要求：报名的每一条都要在。没有价钱的挑出来，存成 `no-price.csv`，剩下的再加。
- 提示：① `how="left"`。 ② `indicator=True`，再看 `_merge` 那一列等于 `left_only` 的。 ③ 价钱那列变成了 480.0，因为有空的。挑掉空的以后，再 `astype(int)`。
- 最后加一道：接完的行数不等于报名的行数，就 `raise ValueError`。
- 过关前问：有了 `validate`，这道还有用吗？
- 参考答案：有用，管的不是一件事。`validate` 管不会变多；`how="left"` 管不会变少。哪天有人把 `left` 改掉，靠这一道喊出来。

**第 4 步**
- 把接的那段放进 `join(signups, prices)`，交回 `priced, missing`。
- 三个测试：同一科两个学期，各接各的价；没有价钱的留在 `missing` 里；价钱表同一科同一学期有两行，要停下来。第三个用 `pytest.raises(pd.errors.MergeError)`。
- 运行：`uv run pytest test_owed.py`。把 `validate` 拿掉再跑，第三个该变红。改回来。
- 修改说明，三五句：6360 是怎么来的，多算了什么，少算了什么；现在 3800，另有物理两条没有价钱；要等谁给。
- 审查意见：“价钱表是我们自己维护的，不会有重复，`validate` 可以删了。”请他回。
- 提示：① 春季的时候，光按科目接，有没有问题？ ② 留着它，要多花什么？
- 过关前问：实收比 3800 多，先怀疑谁？
- 参考答案：先看物理那两条，人家可能已经交了，只是我们的价钱表没有。回审查意见：春季只有一行，按科目接也对，到秋季才坏，那时候没有人改过代码。留着只是一个词，下次涨价它会先喊。

### 跳过小题的答案（只给 AI 看）

1. 两行，每个价钱一行。
2. 不能。它只看右边的键重不重，配不上的它不管。
3. 没了，不出声。要写 `how="left"` 才留得下。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`owed_right.py`：

```python
import pandas as pd

KEY = ["科目", "学期"]


def join(signups, prices):
    table = signups.merge(prices, on=KEY, how="left", validate="many_to_one", indicator=True)
    if len(table) != len(signups):
        raise ValueError(f"接之前 {len(signups)} 行，接完 {len(table)} 行")
    no_price = table["_merge"] == "left_only"
    table = table.drop(columns="_merge")
    priced = table[~no_price].astype({"价钱": int})
    return priced, table[no_price]


if __name__ == "__main__":
    signups = pd.read_csv("signups.csv", dtype=str, keep_default_na=False)
    prices = pd.read_csv("prices.csv", dtype=str, keep_default_na=False).astype({"价钱": int})
    priced, missing = join(signups, prices)

    missing.to_csv("no-price.csv", index=False, encoding="utf-8-sig")
    print(f"报名 {len(signups)} 条，有价钱的 {len(priced)} 条，没有的 {len(missing)} 条")
    print(f"有价钱的一共 {priced['价钱'].sum()} 元")
```

`test_owed.py`：

```python
import pandas as pd
import pytest

from owed_right import join

signups = pd.DataFrame({"报名号": ["1", "2"], "科目": ["数学", "数学"], "学期": ["春", "秋"]})
prices = pd.DataFrame({"科目": ["数学", "数学"], "学期": ["春", "秋"], "价钱": [520, 560]})


def test_each_term_gets_its_own_price():
    priced, missing = join(signups, prices)
    assert priced["价钱"].tolist() == [520, 560]
    assert len(missing) == 0


def test_no_price_is_kept_aside():
    priced, missing = join(signups, prices[:1])
    assert priced["报名号"].tolist() == ["1"]
    assert missing["报名号"].tolist() == ["2"]


def test_two_prices_for_one_term_stops():
    with pytest.raises(pd.errors.MergeError):
        join(signups, pd.concat([prices, prices[:1]]))
```

跑出来，`no-price.csv` 里是 00406 小满和 00408 阿木。

### 常见错误（只给 AI 看）

- 不写 `on`，它拿两边同名的列全都来对。今天正好对，明天两边都多一列“备注”，就一行也配不上。
- 接完看见 `_x`、`_y`，直接改个名字。那是在说，有一列两边都有，你没有拿来对。
- 行数变多了，用去重把它压回去。
- 先 `fillna(0)` 再算。没有价钱成了不要钱。
- 一边的键是数字，一边是文字。两边读进来都用 `dtype=str`。

### 讲清楚

1. 财务问：为什么上次说 6360，这次说 3800？你怎么在三句话里说完？
2. 英文试一句：After a join, the total went up. What do you check?

答案要点（只给 AI 看）：

1. 上次把春季和秋季的价钱都接上了，英语和数学每条算了两遍，同时把没有价钱的两条物理丢了。这次每条报名只接它自己学期的价，是 3800。物理两条等价钱定下来再加。
2. I compare the row counts before and after. If there are more rows, the key probably isn't unique on the other side. Then I check for rows that found no match, because those can hide the problem.

### 下一个主题

每个月一个数：没有数的那个月，是零，还是没收到。
