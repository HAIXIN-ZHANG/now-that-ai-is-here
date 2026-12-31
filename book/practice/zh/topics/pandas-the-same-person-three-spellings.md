---
name: 同一个人，三种写法
line: 删掉重复的，只要一句。删掉的是谁，它没说。
need: 做过“乱糟糟的文件：先原样读进来”
time: 约 60 分钟
out: 一份数得清的报名人数，一张被并掉的单子，和一张科目写法对照表
where: python-practice
checked: 2026-12-30
---
## 讲解

同学会，圆桌，转盘上的鱼还没人动。

一个说，你们记不记得开水哥，冬天光脚穿凉鞋那个。另一个说，我们那届也有一个，叫老 K，也是凉鞋。对面的放下筷子，说，凯文嘛，坐我后面的。

三个人各讲了一段，讲到篮球架倒下来那次，忽然都不说话了。是一个人。

过了一会儿，门开了，进来两个陈静。

### 写法不一样，是一个东西

表格里的字是人打的。同一座城市，有人写悉尼，有人写 Sydney，有人写 SYD，后面还跟着一个看不见的空格。按这一列一分组，就成了四座城。

看不见的先弄掉：两头的空格，大小写，还有全角的字母，`ＡＢ` 和 `AB` 看着差不多，在电脑里是两样。这几种不用商量，Python 的 `unicodedata.normalize("NFKC", …)` 专门收全角，`strip`、`lower` 收另外两种。

剩下的，悉尼就是 Sydney，这是知识，程序不知道。写成一张对照表，谁都看得到，也改得了：

```python
import unicodedata

import pandas as pd

cities = pd.Series(["悉尼", "Sydney ", "ＳＹＤ", "墨尔本", "墨村"])
known = {"悉尼": "悉尼", "sydney": "悉尼", "syd": "悉尼", "墨尔本": "墨尔本"}

tidy = cities.map(lambda word: unicodedata.normalize("NFKC", word).strip().lower())
city = tidy.map(known)
print(city.value_counts())
print("不认识的：", cities[city.isna()].tolist())
```

打印出来：

```text
悉尼     3
墨尔本    1
Name: count, dtype: int64
不认识的： ['墨村']
```

`map` 照着对照表换，表上没有的，变成空的。`value_counts` 又不数空的。墨村就这样少了，最后一句是专门去把它找回来。找回来以后，不要顺手猜，去问一声，问到了，在对照表里添一行。下个月再有人写墨村，就不用问了。

也有一种办法，让程序去找“长得像的”。用来帮人挑出可疑的，很好；用来直接合并，迟早把陈静和陈婧并成一个人。

### 名字一样，是两个人

反过来的更麻烦。两个陈静，一个在杭州开面馆，一个在医院上班。按名字去重，剩下一个，另一个今年就没来过。

所以去重之前，得先答一句话：**什么一样，才算同一个？** 名字从来不够。有号的用号，没有号的，几样合起来，例如手机和生日。合起来还是会有说不准的，那就挑出来问，别替人家决定。

pandas 去重是 `drop_duplicates`。不写按哪几列，它要整行一模一样才算重复，时间差一秒，就不算。写了，它默认留最前面那一行，别的扔掉，不说扔了谁。

先别扔，先看：

```python
import pandas as pd

table = pd.DataFrame(
    [["陈静", "1970", "鱼"], ["陈静", "8812", "汤"], ["凯文", "3306", "鱼"], ["凯文", "3306", "鱼"]],
    columns=["名字", "尾号", "点了"],
)
print(table[table.duplicated(["名字", "尾号"], keep=False)])
print("按名字算", table["名字"].nunique(), "位")
print("按名字和尾号算", len(table.drop_duplicates(["名字", "尾号"])), "位")
```

打印出来：

```text
   名字    尾号 点了
2  凯文  3306  鱼
3  凯文  3306  鱼
按名字算 2 位
按名字和尾号算 3 位
```

`keep=False` 是把重复的都指出来，一行也不留在暗处。看过，再决定留哪一行。

### 留哪一行

两行都是凯文，点的不一样，听谁的？留最早的，还是最晚的，还是最全的，没有对错，只有写没写下来。

双击了两下的，留第一行就行。后来改过主意的，要留最后一行。所以要先弄清楚，这一次的重复是怎么来的。来路不同，办法相反。

还有一种看着重复，其实不是：一个人报了两门课。是不是重复，要看这张表的一行说的是什么。说的是“一个人”，那是重复；说的是“一个人报一门课”，那就该是两行。

### 扔掉的，也要留个单子

并掉的那几行，另存一张表，写上并进了哪一行。以后有人来问，我明明报了两次，你翻得出来，两次都在。

于是上回那个等式长了一截：读进来的，等于算进去的，加上并掉的，加上要问的。

那天散场的时候，一个陈静拿错了另一个陈静的外套。都是黑的，都是 M 码。

## 主题 · 同一个人，三种写法

### 开始前问

1. 做过“乱糟糟的文件：先原样读进来”吗？为什么要 `dtype=str`，说得出来吗？
2. 见过同一个人在系统里有两份资料吗？后来怎么处理的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月每一科有几个人报名**
> 网站那几天很慢，有人点了好几下。上一位同事的 `count.py` 说一共 6 个人，可是光两位阿雅的家长就都来问过。
> 科目那一列，有写英文的，有写错的，老师们说“反正看得懂”。
> 验收：每一科一个数；同一个人点了两下的只算一次；两位同名的都要在；并掉了哪几行，要拿得出来。

人名和尾号都是编的。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

再看有没有撞名的：`ls march.csv repeats.csv questions-march.csv count.py people.py test_people.py`，都说 `No such file` 才好。已经有的，把新的换个名字，后面跟着换。

装包，要连网，装过的再敲一次也没关系：

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

用 VS Code 打开这个文件夹，新建 `march.csv`，**照抄，空格和全角的字母也照抄，先别告诉对方哪里有毛病**：

```text
报名号,名字,手机尾号,科目,报名时间
00301,小林,1188,数学,2026-03-01 09:00
00302,小林,1188,数学 ,2026-03-01 09:01
00303,阿雅,2046,English,2026-03-02 10:15
00304,阿雅,7731,英语,2026-03-02 18:40
00305,小周,3390,math,2026-03-03 08:20
00306,小周,3390,编程,2026-03-03 08:25
00307,老郑,5512,奥数,2026-03-04 12:00
00308,小满,6607,英 语,2026-03-05 20:11
00309,阿真,8124,ＭＡＴＨ,2026-03-06 09:30
00310,小满,6607,英语,2026-03-05 20:12
```

同事留下的 `count.py`，先别改：

```python
import pandas as pd

table = pd.read_csv("march.csv", dtype=str, keep_default_na=False)
table = table.drop_duplicates("名字")

print(table["科目"].value_counts())
print("一共", len(table), "人")
```

运行：`uv run python count.py`。这里写的结果，是 pandas 3.1.2 跑出来的。

### 跳过小题

1. （第 1 步）按名字去重，少了 3 行。能说有 3 个人填了两遍吗？
2. （第 2 步）对照表里写的是 `sydney`，表格里是 `Sydney`，后面还跟着一个空格。直接 `map`，换得成吗？
3. （第 3 步）一张签到表，一行是一个人一天。小周星期一、星期二各一行，算重复吗？

### 学完能做到

- 把同一个东西的几种写法并成一种，不认识的挑出来，不猜。
- 去重之前，先说清“什么一样才算同一个”，再看一眼要扔的是谁。
- 交出人数的同时，拿得出并掉的那几行。

### 不讲

找“长得像”的字、在数据库里去重、一个人在好几个系统里的号怎么对上。

### 依据

[pandas：drop_duplicates](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html)、[pandas：duplicated](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html)、[pandas：map](https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html)、[pandas：value_counts](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html)、[Python：unicodedata](https://docs.python.org/3/library/unicodedata.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `count.py`，说出它扔了哪四行，哪几行不该扔 | 说得出少了一位阿雅，和小周的编程；数学被分成了三种 |
| 2 | 新建 `people.py`，写 `subject`：先收拾看不见的，再照对照表换 | 英语 4 行，数学 4 行，编程 1 行，不认识的 1 行，是奥数 |
| 3 | 写下“什么一样才算同一个”，再写 `split`，分成算进去的、并掉的、要问的 | 英语 3、数学 3、编程 1；读 10，算 7，并掉 2，要问 1 |
| 4 | 写三个测试，再写修改说明，答一条审查意见 | 三个都过；说明里写着规矩，和并掉的是谁 |

### 每步怎么带（只给 AI 看）

pandas 里没见过的写法，直接给那一句，讲清楚，再请他用到自己的列上。

**第 1 步**
- 打出来：一共 6 人，科目有六种写法，各 1 个，`数学`、`math`、`ＭＡＴＨ` 分开算。
- 先请他对着文件用手划：扔掉的是 00302、00304、00306、00310。再问哪两行该扔，哪两行不该。
- 必讲：00302 是点了两下，该并。00304 是另一位阿雅，尾号不一样，不该扔。00306 是同一个人报另一门，也不该扔。00310 是点了两下。扔对两行，扔错两行，它都没有说。
- 提示：① 不去重，打印一次 `table`，和去重以后的比。 ② 看尾号那一列。
- 过关前问：把 `"名字"` 去掉，写成 `drop_duplicates()`，会扔几行？
- 参考答案：一行也不扔。每行的报名号都不一样，没有两行一模一样。

**第 2 步**
- 只说要求：`subject(word)` 收一个写法，交回 `英语`、`数学`、`编程`，不认识的交回 `None`。
- 提示：① 先 `unicodedata.normalize("NFKC", word)`，再把空格都去掉，中间的也去：`"".join(word.split())`，再 `lower()`。 ② 对照表是一个字典，`KNOWN.get(…)`，没有的就是 `None`。 ③ 一整列用 `raw["科目"].map(subject)`。
- 中间的空格去掉，对科目没问题，对英文名字就不行，`Li Lei` 会变成 `LiLei`。请他说出为什么。
- 过关前问：奥数，直接写进对照表，算数学，行不行？
- 参考答案：先问老师。也许是另一门课，另一个价钱。问到了，添一行，写上是谁说的、哪天说的。

**第 3 步**
- 先请他用中文写规矩。这份答案定的是：名字、手机尾号、科目都一样，算同一次报名，留最早的那一行。他定得不一样，说得出理由就行。
- 只说要求：`split(raw)` 交回 `good, repeats, ask` 三张表。先换科目，再把不认识的挑出去，剩下的按时间排，再去重。
- 提示：① 顺序要紧，`英 语` 和 `英语` 要先变成一样，才看得出重复。 ② `sort_values("报名时间")` 以后，`duplicated([...])` 指出来的，就是后来的那几行。 ③ 尾号只有四位，两个同名的人正好一样，不是不可能。请他在说明里写上这一点。
- 最后加一道：三张加起来，不等于读的，就 `raise ValueError`。
- 过关前问：一共几个人？和“算 7”是一个数吗？
- 参考答案：不是。7 是报名，小周占了两个，人是 6 个。同事也说 6，可是他的 6 里少了一位阿雅，多了一位科目看不懂的老郑。数对上了，也可能是碰巧。

**第 4 步**
- 三个测试：点了两下的只留早的；同名、尾号不同的都留；不认识的科目进要问的，不丢。
- 运行：`uv run pytest test_people.py`。然后把规矩里的尾号去掉，再跑，第二个该变红。改回来。
- 修改说明，三五句：原来几人，现在每一科几人，规矩是什么，并掉的是哪两行，奥数在等谁回话。
- 审查意见：“对照表太土了，换个能自动找相似字的包吧，以后都不用维护。”请他回。
- 提示：① 相似的字，会不会是两样东西？ ② 错了一次，谁看得出来？
- 过关前问：什么时候他的意见是对的？
- 参考答案：写法有几百种的时候，可以用它先挑出可疑的，人看过，再添进对照表。三门课，一张小表最清楚，错了也一眼看得到。

### 跳过小题的答案（只给 AI 看）

1. 不能。也许是同名的，也许一个人填了四遍。先用 `keep=False` 打出来看。
2. 换不成，会变成空的。先去空格、变小写，再对。
3. 不算。同一个人、同一天有两行，才算。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`people.py`：

```python
import unicodedata

import pandas as pd

KNOWN = {"英语": "英语", "english": "英语", "数学": "数学", "math": "数学", "编程": "编程"}
SAME = ["名字", "手机尾号", "科目"]  # 三样都一样，才算同一次报名


def subject(word):
    word = unicodedata.normalize("NFKC", word)
    return KNOWN.get("".join(word.split()).lower())


def split(raw):
    table = raw.assign(科目=raw["科目"].map(subject)).sort_values("报名时间")
    unknown = table["科目"].isna()
    known = table[~unknown]
    again = known.duplicated(SAME)
    return known[~again], known[again], raw.loc[table.index[unknown]]


if __name__ == "__main__":
    raw = pd.read_csv("march.csv", dtype=str, keep_default_na=False, encoding="utf-8-sig")
    good, repeats, ask = split(raw)
    if len(good) + len(repeats) + len(ask) != len(raw):
        raise ValueError("有几行不知道去哪了")

    repeats.to_csv("repeats.csv", index=False, encoding="utf-8-sig")
    ask.to_csv("questions-march.csv", index=False, encoding="utf-8-sig")
    print(good["科目"].value_counts())
    print(f"读了 {len(raw)}，算进去 {len(good)}，并掉 {len(repeats)}，要问 {len(ask)}")
    print(f"一共 {len(good.drop_duplicates(['名字', '手机尾号']))} 个人")
```

`test_people.py`：

```python
import pandas as pd

from people import split


def table(*rows):
    columns = ["名字", "手机尾号", "科目", "报名时间"]
    return pd.DataFrame(rows, columns=columns)


def test_clicking_twice_counts_once():
    good, repeats, _ = split(table(["小林", "1188", "数学 ", "09:01"], ["小林", "1188", "数学", "09:00"]))
    assert good["报名时间"].tolist() == ["09:00"]
    assert len(repeats) == 1


def test_two_people_can_share_a_name():
    good, repeats, _ = split(table(["阿雅", "2046", "英语", "10:15"], ["阿雅", "7731", "English", "18:40"]))
    assert len(good) == 2
    assert len(repeats) == 0


def test_unknown_subject_is_kept_to_ask():
    good, _, ask = split(table(["老郑", "5512", "奥数", "12:00"]))
    assert len(good) == 0
    assert ask["科目"].tolist() == ["奥数"]
```

跑出来，`repeats.csv` 里是 00302 和 00310，`questions-march.csv` 里是 00307。

### 常见错误（只给 AI 看）

- 先去重，再收拾写法。写法不一样的，这时候还看不出重复。
- 没有排过就去重，留下的是碰巧排在前面的那一行。
- 拿名字当号，去接别的表。
- 在 Excel 里“删除重复项”，点完就存，原来的没有了。
- 对照表写在好几个脚本里，各改各的。放在一处。

### 讲清楚

1. 家长问：我报了两次，怎么只有一次？你怎么查，怎么说？
2. 英文试一句：How do you decide which rows are duplicates?

答案要点（只给 AI 看）：

1. 在并掉的单子里找到他的那一行，说得出两次隔了一分钟，科目一样，所以算一次，留的是早的那次。真想报两门的，请他说是哪一门。
2. I ask what one row should mean, then choose the columns that must match. I look at the duplicates before removing them, write down which one we keep, and save the rows we dropped.

### 下一个主题

两张表接起来：接完多了几行，也少了一行。
