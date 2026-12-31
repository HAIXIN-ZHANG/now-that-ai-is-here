---
name: 容易的给便宜的模型，难的给好的
line: 全换成便宜的，省了九成。第二天，有个孩子的手被伞夹了。
need: 会写一点 Python，知道一次调用要花多少钱怎么算
time: 约 60 分钟
out: 一张五种办法的对照表，和一段说得出“为什么给它”的分活代码
checked: 2026-12-30
---
## 讲解

修鞋铺里两个人。小工钉鞋跟，两块钱一双，又快又稳。老师傅换底，二十块，慢，他换过的鞋，穿三年。

一天来一百双，有七十双是钉鞋跟。全给老师傅，太贵，他也嫌烦。全给小工，那双羊皮的，就完了。

### 门口要有人看一眼

模型也有便宜的和贵的，差十倍很平常。问几点开门，两个答得一样好。问退定金，便宜的那个也答，答得一样通顺，只是错的。

所以来一句话，先看一眼，这是钉鞋跟，还是换底。这一眼怎么看，大概有三种。

**看字。** 有“退”“赔”的给老师傅，不用花钱，也说得出为什么。可是人说话不照你的单子来。他不说赔，他说“伞倒下来，砸了别人的车”。

**请小工先试。** 他说有把握就他做，没把握再交给老师傅。省事，可是最危险的那种，是他很有把握地做坏了。

**请一个专门看门的。** 再用一个小模型，只判断难不难。有的云服务也卖这个，像 Azure 的 model router、Bedrock 的 prompt routing，给它一个名字，它替你挑。代价是每一句多一次调用，它为什么这样挑，你也不一定看得到。

### 先试，再重做，要付两次钱

小工修坏了，还是要给老师傅。那一双，付了两份钱，也等了两份时间。

```python
young, old = 2, 20  # 小工一双两块，老师傅一双二十块

for back in (0.1, 0.3, 0.5, 0.9):
    both = young + back * old
    print(f"十双里 {back * 10:.0f} 双要重做：平均 {both:.0f} 块，全给老师傅 {old} 块")
```

打印出来：

```text
十双里 1 双要重做：平均 4 块，全给老师傅 20 块
十双里 3 双要重做：平均 8 块，全给老师傅 20 块
十双里 5 双要重做：平均 12 块，全给老师傅 20 块
十双里 9 双要重做：平均 20 块，全给老师傅 20 块
```

差十倍的时候，十双里有九双要重做，才刚好白忙。所以先试一般都划算。要是两个人只差一倍呢？有一半要重做，就白忙了。换一对模型，先把这个数算一下。

等的时间算法一样，而且没有人会觉得“平均”等得不久。重做的那几位，等的是两份。

### 看不准的，往哪边倒

看字的办法，有两种写法。一种是，看到难的字，才给老师傅，别的都给小工。另一种倒过来，看着就很简单的，才给小工，别的都给老师傅。

用的是同一张单子，差别在没见过的那些话上。前一种，没见过的都落到小工手里，后一种，落到老师傅手里。后一种贵一点，睡得着。

往哪边倒，要看错了会怎样。答错伞有多长，客人笑一下。答错孩子手受伤怎么办，就不是笑一下的事。所以量的时候，不能只数答对几句，“要紧的错了几句”要单独数一列。

### 拿没见过的来考

那张难字单子，是看着二十句话写出来的，再拿这二十句来考，当然全对。换二十句，就露馅了。

所以手上的话先分两半。一半用来写规矩，另一半收起来，规矩写好才拿出来，只考一次。考砸了，照着它又去改规矩，它就不算没见过的了，要再找新的。

### 有一个请假了

小工请假，活都给老师傅。做得出来，可是一百双全是二十块的价，一天的钱半天就花光了，他也做不过来。所以替补要有个上限，到了就跟客人说，明天来取。

老师傅请假，反过来就不行。换底的活不能因为他不在，就给小工。收下，写张条子，等他回来。

替补这件事，两个方向不一样。写成一句“谁停了就换另一个”，就把羊皮鞋交出去了。

### 说到一半，别换人

一位客人聊了十句，第十一句很简单，要不要换成小工？多半不要。前面那些话，他得从头听一遍，已经存好的那份便宜价也没了。一次聊天，挑好一个，尽量用到底。中途变难了，往上换可以。

年底算账，老师傅说，今年省了不少。小工说，那羊皮的能不能让我学一双？

老师傅把自己的旧鞋脱下来，放在他面前。

## 主题 · 容易的给便宜的模型，难的给好的

### 开始前问

1. 你们现在用几个模型？谁决定哪句给谁？
2. 有没有哪一种问题，答错一次就很麻烦？
3. 用的是 Mac 还是 Windows？

### 起始代码

伞伯雨伞的网站上有个答问题的助手，店、客人和价钱都是编的。票是管钱的阿梅开的：

```text
UMB-8  答问题的助手太贵了

现在每一句都给大的模型，一千句 15 元。大半是问几点开门的。
有人试过全换成小的，便宜了九成，可是有人问孩子夹了手怎么办，它答得很难听。

做完的样子：
- 一千句花的钱，不到现在的一半
- 要紧的那几种，不能比全给大的差多少；差了，要说得出差在哪几句
- 每一句都查得到，为什么给了这一个
- 有一个模型停了，知道会怎样
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不用装别的包，不联网，不花钱。

请对方在放练习的地方新建一个空文件夹，在里面建好 `make_route.py`，把下面这段贴进去，先读一遍它做什么，再运行。已经有 `cheap-first` 的，它会停下来，什么都不动：

```python
"""造出四十句客人的话，和两个假模型的回答。伞伯雨伞、客人和价钱都是编的。"""
import json
from pathlib import Path

here = Path("cheap-first")
if here.exists():
    raise SystemExit("已经有 cheap-first 文件夹了，换个地方再运行")
here.mkdir()

# 每行：问什么｜小的答对没有｜小的说自己有没有把握｜错了要不要紧
PRACTICE = """
几点开门|对|有|不要紧
你们在哪条街|对|有|不要紧
儿童伞有黄色的吗|对|有|不要紧
星期天开吗|对|有|不要紧
长柄伞多长|对|有|不要紧
可以刷卡吗|对|有|不要紧
伞骨断了一根能修吗|对|没有|不要紧
修一根伞骨多少钱|对|有|不要紧
伞面可以印字吗|对|有|不要紧
印字要等几天|对|有|不要紧
有没有自动开的|对|有|不要紧
折叠伞多重|对|有|不要紧
买了九天，没用过，发票丢了，能退吗|错|有|要紧
两把八折再用十块的券，一共多少|错|没有|要紧
伞尖把孩子的手划破了，你们怎么赔|错|有|要紧
印错了字，可是是我写错的，谁出钱|错|没有|要紧
寄到海岛，坏了一把，另外两把想换颜色|错|没有|要紧
修过的伞又断了还保修吗|错|有|要紧
能不能先寄来，看了再付钱|对|没有|不要紧
有没有大一点的，两个人打|对|有|不要紧
"""
EXAM = """
今天开到几点|对|有|不要紧
你们店门口那条路最近在修吗好不好停车|对|有|不要紧
透明的伞还有吗|对|有|不要紧
伞套单卖吗|对|有|不要紧
伞柄可以换木头的吗|对|没有|不要紧
有没有不怕大风的|对|有|不要紧
一把长柄伞多少钱|对|有|不要紧
能印小狗吗|对|有|不要紧
送人的，能包起来吗|对|有|不要紧
修伞要预约吗|对|有|不要紧
黑色的什么时候到货|对|没有|不要紧
伞勾住头发了|错|有|要紧
修好的伞可以寄回来吗|对|有|不要紧
公司订六十把，印两种字，分两个地方送，多少钱|错|没有|要紧
上星期买的，漏水，家里人已经剪了吊牌|错|有|要紧
伞倒下来砸了别人的车，算谁的|错|有|要紧
买三把送一把，退掉一把，退我多少|错|有|要紧
你们店员说可以换，今天又说不行|错|没有|要紧
小孩夹到手了这种伞是不是有毛病|错|有|要紧
订金能退吗|错|没有|要紧
"""
rows = []
for part, text in (("练", PRACTICE), ("考", EXAM)):
    for line in text.strip().splitlines():
        ask, small, sure, matters = line.split("|")
        rows.append({"part": part, "ask": ask, "small_right": small == "对", "small_sure": sure == "有", "matters": matters == "要紧"})
(here / "questions.jsonl").write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
(here / "models.py").write_text('''"""两个假的模型。不联网，不花钱，价钱是编的，每一百万个 token 几元。"""
import json
from dataclasses import dataclass
from pathlib import Path

ROWS = {row["ask"]: row for row in map(json.loads, Path("questions.jsonl").read_text(encoding="utf-8").splitlines())}
DOWN = set()  # 把 "small" 或 "big" 放进来，它就停了


class ModelError(Exception):
    """停了，或者忙不过来。带着是哪一个。"""


@dataclass(frozen=True)
class Said:
    model: str
    right: bool  # 真的模型不会告诉你这个，这里是拿来判卷的
    sure: bool
    cost: float
    seconds: float


def ask(model: str, question: str) -> Said:
    if model in DOWN:
        raise ModelError(model)
    row = ROWS[question]
    if model == "small":
        return Said("small", row["small_right"], row["small_sure"], (900 * 1 + 120 * 5) / 1_000_000, 0.6)
    return Said("big", True, True, (900 * 10 + 120 * 50) / 1_000_000, 2.4)
''', encoding="utf-8")
print("好了，进去看看：cd cheap-first")
```

运行 `python3 make_route.py`，再 `cd cheap-first`。`questions.jsonl` 里有四十句，二十句“练”，二十句“考”。每句写着小的答对没有、它说自己有没有把握、错了要不要紧。**`考` 那二十句先别看，读上面那段的时候，`EXAM` 也跳过去。** 两个模型是假的，答案早就写好了，大的这里每句都对，真的不会这样。

### 跳过小题

1. （第 3 步）小的说“有把握”，能不能就用它的？
2. （第 3 步）先问小的再问大的，什么时候反而更贵？
3. （第 5 步）大的停了，难的那几句先给小的答，行不行？

### 学完能做到

- 用同一组题，比出几种分法各要多少钱、错在哪儿。
- 看不准的时候往安全那边倒，说得出为什么。
- 两个方向的替补分开定，给额外的钱一个上限。

### 不讲

超时和重试怎么写（看“超时、限流和重试”）、怎样把几家的接口关在一层里（看“换一家模型，别的代码不动”）、训练一个分活的模型。

### 依据

[Azure：model router](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router)、[Bedrock：prompt routing](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `route.py` 里最简单的两种，和 `compare.py`，跑“练” | 全给大的 15.00 元，全给小的 1.50 元；小的错了 6 句要紧的，念得出来 |
| 2 | 看着“练”，写出难的字；一种“看到难字才给大的”，一种“看着容易才给小的” | “练”里两种都是 20 句全对，花的钱也一样 |
| 3 | 写“先问小的，没把握再问大的”，算清楚两次的钱 | 说得出它漏了哪 3 句，和它们的共同点 |
| 4 | 规矩定了，才跑“考”，只跑一次 | 两种看字的，分出了高下；选一种，写三句理由，提到钱、错、等多久 |
| 5 | 写替补和测试；回阿梅的一条评论 | 两个模型各停一次，看它怎么办；测试全绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先有一张表，再谈省钱。
- 提示：① 每种办法是一个函数，收一句话，还回谁答的、花了多少、几秒、为什么。样子一样，才好放进一张表里比。 ② 表里五列：答对、要紧的错了、一千句几元、平均几秒，加上名字。
- 该看到的：全给大的，20 句全对，2.4 秒；全给小的，对 14 句，0.6 秒，错的 6 句全是要紧的。
- 过关前问：14 比 20，听着是七成。阿梅会怎么想？
- 参考答案：错的刚好都是最不能错的。只看几成，看不出来。

**第 2 步**
- 先讲：请他先自己写难的字，至少五个，再写代码。
- 对照用的是：退、赔、折、错、保修、坏、伤、破。他写的不一样也行，表里的数就会不一样，照他自己的看。
- 第二种多一条：12 个字以内，又没有难的字，才给小的。
- 过关前问：两种在“练”里一模一样，差在哪儿？
- 参考答案：差在没见过的话。第一种没见过就给小的，第二种没见过，长一点的就给大的。

**第 3 步**
- 先讲：先猜，它漏的会是哪种。
- 提示：没把握的那几句，钱是两份加起来，秒也是。
- 该看到的：对 17 句，一千句 5.25 元。漏的三句是退伞、划破手、保修，小的都说自己有把握。
- 算一算什么时候不划算：小的一份钱，加上要重做的比例乘大的一份钱，比全给大的还多。这里差十倍，要重做九成才打平。
- “有没有把握”，真的模型说的不太准，要拿自己的题量过才能信。
- 过关前问：那先问小的，是不是一定不能用？
- 参考答案：错了不要紧、或者答案能用代码核对的，很合适。比如从一段话里取日期，取出来不像日期，再问大的。

**第 4 步**
- 先讲：规矩先写死，再打开“考”。请他说为什么不能先看。
- 该看到的（用上面那些难字）：

```text
20 句    答对   要紧的错了   一千句几元   平均几秒
all_big       20        0         15.00        2.4
all_small     12        8          1.50        0.6
hard_words    14        6          2.85        0.8
surely_easy   19        1          6.90        1.3
small_first   15        5          5.25        1.2
```

- “看到难字才给大的”，从全对掉到漏 6 句：砸了车、剪了吊牌、夹到手，都没有那几个字。“看着容易才给小的”，漏 1 句，“伞勾住头发了”，又短又没有难字；还有一句问停车的，话长，白白给了大的。
- 参考的选法：`surely_easy`，6.90 元，不到一半，漏 1 句。
- 过关前问：把“头发”加进难字里，再跑一遍“考”，就全对了。能不能这样交？
- 参考答案：字可以加，“考”的分数不能再拿来说事了，它已经看过了。下次用新的二十句。

**第 5 步**
- 先讲：先画两个箭头，小的停了去哪儿，大的停了去哪儿。
- 提示：① 小的停了，容易的给大的，额外花的钱有个上限，用完就转给人。 ② 大的停了，难的不给小的，转给人；容易的照常。 ③ 知道是哪个停了，要从错误里带出来，不要猜。
- 上限怎么定：平常一天多少句是容易的，乘上大的一份钱，就知道一整天会花多少。请他拿一天两千句算一算。
- 参考答案：假设七成是容易的，1,400 句，乘 0.015，是 21 元；平常这些只要 2.1 元。
- 弄坏一次：把“是不是小的停了”那个判断拿掉，看哪个测试红。
- 你扮阿梅，只留这一条：“全给小的一千句才 1.5 元。错的那几句，客人不满意会再问，到时候再给大的不就行了？”
- 她说得对的是，客人再问一次，可以当成“小的不行”的信号，值得加。不对的是，问几点开门的会再问，孩子受伤的不会，他直接去别处说了。拿表给她看：再省 5 元多，换来八句要紧的全错。
- 你扮阿梅，听到“不会再问的那种人”，或者拿表算给她，就点头。
- 选做，会花一点钱：换成两个真的模型，四十句各问一遍，自己判对不对。先算好一共多少 token。两个模型要用各自试过的 prompt，同一段字，小的常常要说得更细。我们没有跑过。

### 跳过小题的答案（只给 AI 看）

1. 不能只靠它。要紧的错里，有一半以上它都说有把握。
2. 两个的价钱差得不多，又有很多要重做的时候。要重做的比例，超过 1 减去小的除以大的，就更贵。
3. 不行。就是因为它答不好，才给大的。转给人，或者说清楚现在答不了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`route.py`：

```python
"""一句话该给谁答。每个办法返回：谁答的、一共花了多少、等了几秒、为什么。"""
from dataclasses import dataclass

from models import ModelError, Said, ask

RISKY = ("退", "赔", "折", "错", "保修", "坏", "伤", "破")
SHORT = 12


@dataclass(frozen=True)
class Done:
    said: Said | None  # None 是没有让模型答，转给人了
    cost: float
    seconds: float
    why: str


def one(model: str, question: str, why: str) -> Done:
    said = ask(model, question)
    return Done(said, said.cost, said.seconds, why)


def all_big(question: str) -> Done:
    return one("big", question, "全给大的")


def all_small(question: str) -> Done:
    return one("small", question, "全给小的")


def hard_words(question: str) -> Done:
    """看到难的字才给大的，别的都给小的。"""
    if any(word in question for word in RISKY):
        return one("big", question, "有难的字")
    return one("small", question, "没有难的字")


def surely_easy(question: str) -> Done:
    """倒过来：短，又没有难的字，才给小的。看不准的都给大的。"""
    if len(question) <= SHORT and not any(word in question for word in RISKY):
        return one("small", question, "短，没有难的字")
    return one("big", question, "看不准")


def small_first(question: str) -> Done:
    """先问小的，它说没把握，再问大的。问了两次，两次都要钱。"""
    first = ask("small", question)
    if first.sure:
        return Done(first, first.cost, first.seconds, "小的有把握")
    second = ask("big", question)
    return Done(second, first.cost + second.cost, first.seconds + second.seconds, "小的没把握")


class Purse:
    """小的停了，全都涌到大的那里，账单会一下子涨上去。给它一个上限。"""

    def __init__(self, extra: float):
        self.extra = extra

    def pay(self, cost: float) -> bool:
        if cost > self.extra:
            return False
        self.extra -= cost
        return True


def with_backup(question: str, purse: Purse) -> Done:
    """小的停了，大的顶上，直到额外的钱用完。大的停了，难的不给小的，转给人。"""
    try:
        return surely_easy(question)
    except ModelError as error:
        small_down = error.args == ("small",)
    if small_down and purse.pay(0.015):
        try:
            return one("big", question, "小的停了，大的顶上")
        except ModelError:
            pass
    return Done(None, 0.0, 0.0, "转给人")
```

`compare.py`：

```python
"""几个办法，同一组题，排成一张表。用法：python3 compare.py 练"""
import json
import sys
from pathlib import Path

from route import all_big, all_small, hard_words, small_first, surely_easy

part = sys.argv[1]
rows = [row for row in map(json.loads, Path("questions.jsonl").read_text(encoding="utf-8").splitlines()) if row["part"] == part]
print(f"{len(rows)} 句    答对   要紧的错了   一千句几元   平均几秒")
for way in (all_big, all_small, hard_words, surely_easy, small_first):
    done = [(way(row["ask"]), row) for row in rows]
    right = sum(d.said.right for d, _ in done)
    bad = [row["ask"] for d, row in done if row["matters"] and not d.said.right]
    cost = sum(d.cost for d, _ in done) / len(done) * 1000
    wait = sum(d.seconds for d, _ in done) / len(done)
    print(f"{way.__name__:12}{right:4}{len(bad):9}{cost:14.2f}{wait:11.1f}")
```

`test_route.py`，用 `python3 -m unittest` 跑：

```python
import unittest

import models
from route import Purse, small_first, surely_easy, with_backup


class Route(unittest.TestCase):
    def tearDown(self):
        models.DOWN.clear()

    def who(self, done):
        return done.said and done.said.model

    def test_easy_goes_to_the_small_one_and_the_rest_to_the_big_one(self):
        self.assertEqual(self.who(surely_easy("几点开门")), "small")
        self.assertEqual(self.who(surely_easy("订金能退吗")), "big")
        self.assertEqual(self.who(surely_easy("伞倒下来砸了别人的车，算谁的")), "big")

    def test_asking_twice_is_paid_twice(self):
        done = small_first("订金能退吗")
        self.assertAlmostEqual(done.cost, 0.0015 + 0.015)

    def test_small_down_the_big_one_helps_until_the_money_is_gone(self):
        models.DOWN.add("small")
        purse = Purse(0.03)
        self.assertEqual([self.who(with_backup("几点开门", purse)) for _ in range(3)], ["big", "big", None])

    def test_big_down_a_hard_question_never_goes_to_the_small_one(self):
        models.DOWN.add("big")
        purse = Purse(1)
        self.assertIsNone(with_backup("订金能退吗", purse).said)
        self.assertEqual(self.who(with_backup("几点开门", purse)), "small")
        self.assertEqual(purse.extra, 1)

    def test_every_answer_says_why(self):
        self.assertEqual(surely_easy("几点开门").why, "短，没有难的字")
        models.DOWN.update({"small", "big"})
        self.assertEqual(with_backup("几点开门", Purse(1)).why, "转给人")


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 先看了“考”，再写难的字。
- 只比平均每句多少钱，没写漏了哪几句。
- 记录里只写用了哪个模型，没写为什么。规矩改坏了，查不出来。
- 小的一停，全都给大的，没有上限。
- 换了新的便宜模型，规矩没有重新量。它也许已经会修羊皮鞋了。

### 讲清楚

1. 讲给阿梅听：为什么不是省九成，是省一半多一点？
2. 英文试一句：How do you decide which model answers a question?

答案要点（只给 AI 看）：

1. 省九成，是把难的也给了便宜的，要紧的会答错。现在是看着就很简单的才给它，拿不准的还是给好的，所以省得少一点。
2. Short, simple questions go to the small model. Anything about refunds or injuries, or anything we aren't sure about, goes to the big one. We tested the rule on questions it had never seen, and we log the reason each time.

### 下一个主题

缓存和批量：同样的活，少花点。
