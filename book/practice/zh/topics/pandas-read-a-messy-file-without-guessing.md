---
name: 乱糟糟的文件：先原样读进来
line: 它没有报错。它只是少算了两千多块。
need: 会写 Python 函数，用过 uv 装包，写过一两个 pytest 测试
time: 约 60 分钟
out: 一个算得清、也说得出哪几行没算的收费统计，和一份给同事看的修改说明
where: python-practice
checked: 2026-12-30
---
## 讲解

室友趁你不在，把冰箱收拾了。

三盒剩菜并成了一盒，腾出两个干净盒子，倒扣在水池边。他很高兴，等着你也高兴。

你端着那一盒，看了很久。里面有昨天的，也有上星期的。

### 它也很热心

pandas 是 Python 里专门收拾表格的包。读进来的一张表叫 DataFrame，像一页 Excel，不过不用鼠标，用代码。

读 CSV 只要一句。它读的时候，顺手就替你收拾了。下面是游泳馆的一张会员表，卡号四位，柜子有的叫 12 号，有的叫 NA 号，意思是北边 A 排：

```python
from io import StringIO

import pandas as pd

text = """卡号,名字,柜子,次数
0071,小安,12,8
0120,阿谷,NA,3
0305,老罗,,十二
"""
print(pd.read_csv(StringIO(text)))
```

打印出来：

```text
    卡号  名字    柜子  次数
0   71  小安  12.0   8
1  120  阿谷   NaN   3
2  305  老罗   NaN  十二
```

`StringIO` 是把一段字当成文件来读，省得另存一个。最左边的 0、1、2 是 pandas 自己编的行号，不是表里的。

看看它收拾了什么。卡号像数字，就当成数字，前面的 0 没了。`NA` 在英文里常常是“没有”的缩写，就当成空的，`NaN` 是它写“没有”的办法。柜子那一列有了空格子，12 又变成了 12.0。

阿谷有柜子，老罗没有柜子。现在两个人一样了。往后你再聪明，也从这张表里分不出来。

一声都没有响。它不觉得这是错。

### 先别收拾

告诉它，什么都当文字，看见什么就是什么：

```python
from io import StringIO

import pandas as pd

text = """卡号,名字,柜子,次数
0071,小安,12,8
0120,阿谷,NA,3
0305,老罗,,十二
"""
raw = pd.read_csv(StringIO(text), dtype=str, keep_default_na=False)
print(raw)

clear = raw["次数"].str.fullmatch("[0-9]+")
print("一共来过", raw["次数"][clear].astype(int).sum(), "次")
print("看不懂的：")
print(raw[~clear])
```

打印出来：

```text
     卡号  名字  柜子  次数
0  0071  小安  12   8
1  0120  阿谷  NA   3
2  0305  老罗      十二
一共来过 11 次
看不懂的：
     卡号  名字 柜子  次数
2  0305  老罗     十二
```

`dtype=str` 是别猜类型，`keep_default_na=False` 是别猜哪些算空。两句要一起写，少了后一句，`NA` 照样没了。

原样拿到手了，再一列一列换。要拿来加减的才换成数字，要按月份排的才换成日期。卡号、电话、邮编，长得像数字，可是没有人会把两个电话加起来，就一直当文字。

`clear` 是一整列“是”和“否”。放进方括号，就只留下“是”的那些行；前面加个 `~`，反过来。pandas 里很少写循环，多半是这样，一问问一整列。

### 换不成的，去哪儿了

网上常见的写法是 `pd.to_numeric(…, errors="coerce")`，意思是换不成的，变成空的。老罗的“十二”就这样空了。

空了以后呢？`sum()` 碰到空的，跳过去。`groupby()` 按某一列分组，那一列空着的，整行也不要。都写在官方的说明里，都不出声。最后你得到一个很干净的数，比真的小一点，没有人知道小多少。

`coerce` 可以用。用完要接着问一句：哪几行变空了？把它们挑出来，另放一张表，写上原因，拿去问人。

于是有一个等式，每次都能查：**读进来的行数，等于算进去的，加上要问的。** 对不上，先别看钱。

### 哪些算数，要有人说

挑出来以后，还有一件事，代码替不了你。

“十二”，你我一看就知道是 12。那“八九次”呢？“8?”呢？“同上”呢？人看一眼，心里已经收拾过一遍了，收拾得和室友一样顺手。

所以先用中文把规矩写下来，再写代码。比如：只有数字的，算；夹着逗号的，去掉逗号再算；别的一律不猜，去问。规矩可以宽，可以严，不同的人会定得不一样，要紧的是写得出来，下个月还是这一条。

日期最容易让人心软。`03/04/2026`，有的地方是三月四号，有的地方是四月三号。它从来不报错，两边都说得通。这种就要问写的人，或者问导出它的那个系统，一次问清楚是哪一种，再把样子写进代码里，不合这个样子的就挑出来。

挑出来的那张表，也不是用来放着的。每一行都要有个去处：问到了，在源头改掉；问不到，写上问不到。

### 有时候它真的会喊

有一种坏，pandas 会停下来报 `ParserError`。比如有人把一千五写成 `1,500`，又没有加引号。逗号在 CSV 里是格子的边，这一行就多出一格来：

`Expected 4 fields in line 3, saw 5`

该有四格，第三行有五格。这句话很好用，照着行号去看就行。

也有一句药方，一搜就有，`on_bad_lines="skip"`，坏的行跳过。报错马上没了，那一行也没了，又回到冰箱前面了。

### 原来的那份，别动

收到的文件，一个字也不改，要改的都写在程序里。这样谁来问，都能从头再跑一遍，指得出是哪一步把什么换成了什么。

尤其别用 Excel 双击打开，看一眼，再顺手存一下。它也很热心。

室友后来把那一盒吃了。他说，味道挺丰富的。

## 主题 · 乱糟糟的文件：先原样读进来

### 开始前问

1. 用过 `uv add` 装包吗？写过一两个 pytest 测试吗？
2. 用过 Excel 的筛选或者数据透视表吗？没用过也行。
3. 有没有一次，表上算出来的数，和你心里的对不上？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **一月各教室收了多少钱**
> 学校教英语、数学和编程，三间教室：`NA` 是北楼 A，`SA`、`SB` 在南楼。
> 上一位同事留了个 `total.py`，跑出来一共 2480 元。可是北楼天天有人上课，表上怎么没有北楼？
> 验收：每间教室一个数；文件里的每一行，要么算进去了，要么写在一张“要问的”单子上，带着原因。收到的 `january.csv` 不许改。

学校、人名和钱都是编的。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

再看有没有撞名的：`ls january.csv february.csv questions.csv total.py clean.py test_clean.py`，六样都说 `No such file` 才好。已经有的，把新的换个名字，后面跟着换。

装两个包，要连网：

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

用 VS Code 打开这个文件夹，新建 `january.csv`，**照抄，别改，也先别告诉对方哪里有毛病**。用 VS Code 看，不要用 Excel 打开再存：

```text
报名号,名字,科目,教室,交费,报名日
00101,小林,英语,NA,480,2026-01-03
00102,阿雅,数学,SB,520,2026-01-03
00103,小周,编程,SB,"1,200",2026-01-05
00104,小北,英语,NA,480,2026-01-06
00105,阿青,数学,SB,520,2026-01-08
00106,小满,编程,SA,待交,2026-01-09
00107,老郑,英语,SA,480,2026-01-10
00108,阿木,数学,SB,520元,2026-01-12
00109,小鱼,英语,NA,480,2026-01-32
00110,阿真,编程,SA,960,2026-01-15
```

同事留下的 `total.py`，先别改：

```python
import pandas as pd

table = pd.read_csv("january.csv")
table["交费"] = pd.to_numeric(table["交费"], errors="coerce")
by_room = table.groupby("教室")["交费"].sum()

print(by_room)
print("一共", by_room.sum(), "元")
```

运行：`uv run python total.py`。这里写的结果，是 pandas 3.1.2 跑出来的。版本不一样，排出来的样子可能有差别，数应该一样。

### 跳过小题

1. （第 2 步）反过来，只写 `keep_default_na=False`，没写 `dtype=str`。一整列都是 `0012` 这样的卡号，会变成什么？
2. （第 3 步）用了 `errors="coerce"` 以后，空着的有三格。原来就空着的有一格。换不成的是几行？
3. （第 5 步）读到一半报 `Expected 6 fields in line 3, saw 7`，为什么不写 `on_bad_lines="skip"`？

### 学完能做到

- 把一个乱文件原样读进来，不丢前面的 0，也不丢写着 `NA` 的格子。
- 一列一列换成数字和日期，换不成的挑出来，写上原因。
- 用“读了几行，算了几行，要问几行”查自己有没有漏。
- 看懂 `ParserError`，说得出为什么不该跳过去。

### 不讲

重复的行、同一科好几种写法、两张表接起来、画图、存进数据库、大到装不下的文件。

### 依据

[pandas：read_csv](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html)、[pandas：空的格子](https://pandas.pydata.org/docs/user_guide/missing_data.html)、[pandas：groupby](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html)、[pandas：fullmatch](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.fullmatch.html)、[pandas：to_datetime](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html)、[pandas：安装](https://pandas.pydata.org/docs/getting_started/install.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `total.py`；对着文件用手数，找出它丢了哪几行的钱 | 说得出五行：北楼三行、`1,200` 和 `520元`，它一行也没提；`待交` 没有钱，可是也没提 |
| 2 | 新建 `clean.py`，写 `read`，原样读进来，打印整张表 | 十行；第一行是 `00101`，不是 `101`；三个 `NA` 都在 |
| 3 | 写 `split`，把表分成算得清的和要问的；要问的存进 `questions.csv`，带原因 | NA 960、SA 1440、SB 2240，一共 4640；读了 10 行，算 7 行，问 3 行 |
| 4 | 写三个测试；再写修改说明，答一条审查意见 | 三个都过；故意改坏一处，至少一个变红；说明里有前后两个数 |
| 5 | 二月的文件来了，一跑就停；看懂报错，写一句话给发文件的人 | 说得出第几行、多了一格、为什么；没有跳过，也没有改原来的文件 |

### 每步怎么带（只给 AI 看）

pandas 的写法多，他没见过的，直接给那一句，讲清楚，再请他用到自己的列上。不要一次给出整个 `clean.py`。

**第 1 步**
- 先讲：先别看代码，看数。请他把 `SB` 的四行用手加一遍。
- `total.py` 打出来是 SA 1440.0、SB 1040.0，一共 2480.0。没有 NA。
- 必讲：两处不出声。`read_csv` 把 `NA` 当成空的，`groupby` 又把空的那组整个丢掉；`1,200`、`待交`、`520元` 换不成数字，成了空的，`sum` 跳过去。
- 提示：① 在分组前面加一句 `print(table)`，哪些格子变成了 `NaN`？ ② 原来的格子里写的是什么？ ③ 480 怎么成了 480.0？一列里有了空的，pandas 就改用带小数的数。
- 小鱼的日期是 1 月 32 号，这时没人看日期，先记着，第 3 步会碰到。
- 过关前问：要是同事的数只少了 20 元，你会发现吗？
- 参考答案：多半不会。所以不能靠觉得，要让程序自己报出丢了几行。

**第 2 步**
- 只说要求：写一个 `read(name)`，把文件原样读进来，交回去。
- 提示：① `dtype=str`。 ② `keep_default_na=False`。 ③ 再加 `encoding="utf-8-sig"`，有的软件存 CSV，会在最前头藏一个看不见的记号，写了它，有没有都读得对。
- 故意去掉 `keep_default_na=False` 跑一次，看 `NA` 又没了，再写回来。
- 过关前问：报名号要不要换成数字？
- 参考答案：不要。它是名字，不是数量。换了，`00101` 就成了 101，和别的表对不上。

**第 3 步**
- 先请他定规矩，用中文写三行：`1,200` 算不算数？`520元` 呢？日期写错了，钱收了，算不算？这份答案里定的是：逗号去掉就算；带别的字的不猜，去问；日期不对的也去问，因为不知道它是不是一月的。他定得不一样，说得出理由就行，数跟着变。
- 再请他写 `split(raw)`，交回两张表 `good, bad`。
- 提示：① 去掉逗号：`raw["交费"].str.strip().str.replace(",", "")`；看是不是全是数字：`.str.fullmatch("[0-9]+")`。 ② 日期：`pd.to_datetime(…, format="%Y-%m-%d", errors="coerce")`，换不成的是 `NaT`，用 `.isna()` 找。 ③ 原因先放一列空字，`reason = pd.Series("", index=raw.index)`，再 `reason[哪些行] += "交费看不懂 "`，最后不是空字的就是要问的。
- 必讲：`errors="coerce"` 这里也用了，差别是马上去问了哪几行空了。
- 必讲：`split` 里不改 `raw`，用 `assign` 做出新的一张。原来的还在，才对得回去。
- 最后加一道：算的加问的，不等于读的，就 `raise ValueError`。
- 存 `questions.csv` 用 `encoding="utf-8-sig"`，这样发给别人，用 Excel 打开中文不会乱。每次跑会盖掉上一份，因为它是算出来的，不是收到的。
- 过关前问：4640 能直接报给老师吗？
- 参考答案：能，要连后半句一起报：“另有三行没算进去，单子在这儿。”只报前半句，和同事那份是一个毛病，只是小一点。

**第 4 步**
- 先讲：测试里自己造一行的小表就够了，不用读文件。
- 三个测试：`1,200` 算 1200；`待交` 留在要问的里，带原因；两处都错，两个原因都写。造表的小函数可以给他，看“做完的样子”。
- 运行：`uv run pytest test_clean.py`。然后把 `split` 里去掉逗号的那一截删了，再跑，第一个该变红。改回来。
- 修改说明，三五句：原来的数是多少，现在是多少，为什么差；规矩是怎么定的；还有谁要去问。
- 再给他这条审查意见，请他回：“写这么长？`errors="coerce"` 一句就行了，空的它自己会跳过，结果又不会报错。”
- 提示：① 他说的哪一句是真的？ ② 有没有一个数能拿出来给他看？
- 过关前问：回的时候，怎么说不像在吵架？
- 参考答案：先认对的那半：一句确实能跑，也不报错。再给数：一月那份会少 2160 元，没有一处提醒。最后说留下来的代价：多了十来行，换来的是知道该问谁。

**第 5 步**
- 新建 `february.csv`：

  ```text
  报名号,名字,科目,教室,交费,报名日
  00201,小林,数学,SB,520,2026-02-02
  00202,阿桃,编程,SA,1,200,2026-02-03
  00203,小周,英语,NA,480,2026-02-04
  ```

- 请他把读的文件名换成二月的，跑，从下往上找，先只看这一行：`pandas.errors.ParserError: Error tokenizing data. C error: Expected 6 fields in line 3, saw 7`。请他翻成中文。
- 必讲：这次是喊出来的，是好事。行号从表头那行算 1，到文件里一数就到。
- 提示：① 第三行有几个逗号？ ② 一月的 `1,200` 为什么没事？ ③ 差的是两边的引号。
- 试一次 `on_bad_lines="skip"`：不报错了，只剩两行，阿桃不见了。更要命的是，读的已经是 2 行，那道等式也对得上。看完拿掉。
- 请他写一句话给发文件的人，要有：哪个文件、第几行、现在是什么样、想要什么样。
- 过关前问：等不及对方重发，可以自己改吗？
- 参考答案：可以另存一份来改，名字写清楚是改过的，记下改了哪一行、为什么。收到的那份留着。换一份新的来，这个办法还得再做一遍，所以还是请那边改导出的地方。

### 跳过小题的答案（只给 AI 看）

1. 变成 `12`。空的不猜了，类型照样猜。
2. 两行。两种都要挑出来，原因分开写。
3. 那一行会整个不见，而且连行数也少了，后面查不出来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`clean.py`：

```python
import pandas as pd


def read(name):
    return pd.read_csv(name, dtype=str, keep_default_na=False, encoding="utf-8-sig")


def split(raw):
    fee = raw["交费"].str.strip().str.replace(",", "")
    day = pd.to_datetime(raw["报名日"].str.strip(), format="%Y-%m-%d", errors="coerce")

    reason = pd.Series("", index=raw.index)
    reason[~fee.str.fullmatch("[0-9]+")] += "交费看不懂 "
    reason[day.isna()] += "没有这一天 "

    is_bad = reason != ""
    bad = raw[is_bad].assign(原因=reason[is_bad].str.strip())
    good = raw[~is_bad].assign(交费=fee[~is_bad].astype(int), 报名日=day[~is_bad])
    return good, bad


if __name__ == "__main__":
    raw = read("january.csv")
    good, bad = split(raw)
    if len(good) + len(bad) != len(raw):
        raise ValueError(f"读了 {len(raw)} 行，只分出来 {len(good) + len(bad)} 行")

    bad.to_csv("questions.csv", index=False, encoding="utf-8-sig")
    by_room = good.groupby("教室")["交费"].sum()
    print(by_room)
    print(f"读了 {len(raw)} 行，算进去 {len(good)} 行，要问的 {len(bad)} 行")
    print(f"算进去的一共 {by_room.sum()} 元")
```

`test_clean.py`：

```python
import pandas as pd

from clean import split


def table(fee, day):
    return pd.DataFrame({"报名号": ["00001"], "教室": ["NA"], "交费": [fee], "报名日": [day]})


def test_comma_is_still_a_number():
    good, bad = split(table("1,200", "2026-01-05"))
    assert good["交费"].tolist() == [1200]
    assert len(bad) == 0


def test_unknown_fee_is_kept_with_a_reason():
    good, bad = split(table("待交", "2026-01-05"))
    assert len(good) == 0
    assert bad["原因"].tolist() == ["交费看不懂"]


def test_both_wrong_says_both():
    _, bad = split(table("待交", "2026-01-32"))
    assert bad["原因"].tolist() == ["交费看不懂 没有这一天"]
```

跑出来，`questions.csv` 里是 00106 小满、00108 阿木、00109 小鱼。

### 常见错误（只给 AI 看）

- `No module named 'pandas'`：前面没有写 `uv run`，或者在别的文件夹里装的。
- 用 `if raw["交费"] == "待交":`，报 `The truth value of a Series is ambiguous`。那是一整列，不是一个，要用方括号去挑。
- 直接 `astype(int)`，碰到 `待交` 就停。先挑出看得懂的，再换。
- 日期不写 `format`，让它自己猜。`3/1/2026` 是一月三号还是三月一号，它猜不准，你也猜不准，要问。
- 把 `questions.csv` 当成垃圾桶。里面的每一行都要有人去问，问完改的是源头，不是这张单子。

### 讲清楚

1. 你交的数和同事的不一样，老师问该信哪个。你怎么说？
2. 英文试一句：What do you check first when you get a CSV file from another team?

答案要点（只给 AI 看）：

1. 不比谁聪明，比行数：我的十行，每一行去了哪里都说得出；那一份丢了六行，没有提。再把要问的三行给他看。
2. I load every column as text first, so nothing is changed silently. Then I convert the columns I need, keep the rows that fail with a reason, and check that the row counts add up.

### 下一个主题

同一个人报了两遍，“数学”有三种写法：哪些算一样，谁说了算。
