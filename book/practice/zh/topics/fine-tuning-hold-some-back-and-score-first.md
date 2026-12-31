---
name: 先留一份考题，先考一次
line: 磁带听熟了，换一个人念，又听不懂了。
need: 会写一点 Python（函数、字典、读写文件），做过“做例子，洗例子”更好
time: 约 55 分钟
out: 分开放好的三份例子、一份谁都没看过的考题，和写在动手以前的“对多少条才算值得”
checked: 2026-12-31
---
## 讲解

堂姐考外语以前，每天晚上听一盘磁带。二十段对话，听了一个冬天。

到后来，磁带里的人刚说“对不起，请问”，她就选好了：去火车站。二十段，全对。

考试那天，喇叭里换了一个人。

### 会背，和会听

微调是让模型把例子看很多遍。看多了，它有两条路可以变好。一条是真的学会了怎么判，一条是把这几百条记住了。两条路，做同一批题，分数一样高。

所以练以前，要先拿出一部分，放在一边，练的时候不许碰。最后拿它来考，考的才是会不会听。

这一份要在**动手以前**拿出来。练完再去找题，手边剩下的都是它见过的。

### 换了题，没换人

“随便抽一百条出来当考题”，听着很公平。可是例子常常是一串一串来的：同一位客人问了三遍，同一家店的单子都是一个人写的，同一本书上架过两次。

一条一条地抽，三遍里就有两遍在练的那堆，一遍在考的那堆。题是没见过，人是老熟人。分数很漂亮，上线以后来的都是新客人，就掉下来了。

所以抽的时候，一个人整个抽走，要么全在练的那边，要么全在考的那边。按什么抽，看以后来的会是什么样：以后来的是新客人，就按客人；以后来的是下个月的单子，就按日子，拿最后那一个月来考。

### 考题也要像那么回事

抽得公平，还得抽得像。考题里要有以后真的会来的那几种，尤其是少见又要紧的。一百条里只有一条是要退钱的，抽二十条出来，很可能一条都没有，那张卷子就没考过退钱。

少的那种，可以特意多留几条。只是报分数的时候，分开报：平常的对几条，要紧的对几条。混成一个数，要紧的那两条错了，也看不出来。

答案要有人再看一遍。考题里自己就错了三条，考得最好的那个，正好会被扣三分。

### 三份，不是两份

练的时候总要挑：练三遍好，还是六遍好？挑一次，看一次考题的分，挑上十次，你就把考题也听熟了，不是模型听熟，是你。

所以再分一小份，专门拿来挑：

- **练的**：随便看。
- **挑的**：每试一种办法，拿它比一比。
- **考的**：只在最后打开一次。

考完不满意，回去改，下次就该换一份新的考题了。

### 先考一次什么都没练的

“练完对了八成”，好不好？要看原来是多少。

最少要有两个分数垫在下面。一个是最笨的办法，全猜最多的那一种。一个是现在正在用的办法。练出来的要是只比现在的多对一条，那几个星期就白花了。

多对几条才算真的好？题少的时候，运气占很大一块：

```python
for asked, good in ((20, 15), (80, 60), (320, 240)):
    rate = good / asked
    swing = 2 * (rate * (1 - rate) / asked) ** 0.5
    print(f"{asked} 题对 {good}：大约在 {rate - swing:.0%} 到 {rate + swing:.0%} 之间")
```

打印出来：

```text
20 题对 15：大约在 56% 到 94% 之间
80 题对 60：大约在 65% 到 85% 之间
320 题对 240：大约在 70% 到 80% 之间
```

都是对了四分之三。二十道题的那个，跟没说差不多。这是粗算，题和题之间还得没什么牵连才行，可是用来提醒自己“别为一条高兴”，够了。

### 先写下来，再动手

考多少分才留下，写在练以前，日期也写上。练完再想，人很会替自己说话：六十分也不错嘛，毕竟它很快。

堂姐那次考得一般。成绩出来那天，她把磁带翻到另一面。

另一面还有二十段，她一次也没听过。

## 主题 · 先留一份考题，先考一次

### 开始前问

1. 你有没有过练习全对、一考就不行的时候？后来觉得是为什么？
2. 用的是 Mac 还是 Windows？

### 起始代码

“灰鲸旧书”是编的，里面的品相也是程序拼出来的，为的是数够多，又没有真人的东西。票：

```text
WHALE-21  先把考题留出来

小岳试了一个最简单的办法：来一条新的，找记录里最像的那条，照抄它的档。
他说，64 条对了 63 条，根本不用微调。

阿萍：真的？那我们还折腾什么？

做完的样子：
- 说得出 63 条是怎么来的，信不信
- 一份考题，从今天起谁都不看
- 写好：练完对多少条，才算值得
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不装别的，不联网。

新建一个文件夹 `whale-tune`，已经有同名的就换个名字。下一个主题还用它，别删。在里面建 `make_examples.py`，原样贴进去：

```python
"""六百四十条编出来的品相和答案，写进 examples.jsonl。没有真的卖家，也没有真的书。"""
import json
import random
import sys
from pathlib import Path

GRADES = ["近新", "良", "旧", "残"]
FRESH = ["塑封没拆", "买来没翻过", "全新", "没看过，一直放在柜子里", "拆了封，没读", "跟书店里的一样"]
READ = ["读过一遍，没毛病", "看过两次，很爱惜", "读过，干干净净", "翻过几回，没什么问题", "看完了，保存得好", "正常读过"]
MARKS = {  # 每一种毛病：最好只能算第几档，几种说法
    "章": (2, ["有图书馆的章", "馆藏，盖过章", "书名页有学校图书室的印", "图书馆淘汰出来的，有编号"]),
    "字": (2, ["扉页写了名字，钢笔的", "有圆珠笔画的线", "荧光笔画了不少", "前面的人写了一句赠言"]),
    "折": (2, ["有几页折了角", "书角压弯了", "中间有一道折痕", "折角很多"]),
    "黄": (2, ["纸黄了", "书口有黄斑", "放久了，内页发黄", "边上一圈都黄了"]),
    "水": (3, ["封底有一小块水印", "淋过一点雨，干了", "泡过水，字都看得清", "下半截有水渍"]),
    "缺": (3, ["少了最后一页", "目录那页没了", "有一张插图被剪走", "缺两页，不影响看"]),
    "散": (3, ["胶开了", "书脊裂了，有几页要掉", "一翻就散", "线断了，分成两半"]),
}
HARMLESS = ["有几处铅笔，擦得掉", "扉页有作者签名", "少了送的书签", "有点重，邮费另算", "买重了才卖", "搬家，便宜出"]
JACKET = ["护封丢了", "没有外面那层护封", "护封不在了"]


def grade(fresh, marks, no_jacket):
    worst = max([0 if fresh else 1] + [MARKS[m][0] for m in marks])
    return GRADES[min(worst + no_jacket, 3)]


def make(seed=11, sellers=40, books=8):
    pick = random.Random(seed)
    rows = []
    for seller in range(1, sellers + 1):
        habit = {name: pick.choice(words) for name, (_, words) in MARKS.items()}  # 一个人总用同一种说法
        for book in range(1, books + 1):
            fresh = pick.random() < 0.5
            marks = pick.sample(list(MARKS), pick.choice([0, 0, 0, 1, 1, 2]))
            no_jacket = pick.random() < 0.2
            parts = [pick.choice(FRESH if fresh else READ)] + [habit[m] for m in marks]
            if no_jacket:
                parts.append(pick.choice(JACKET))
            if pick.random() < 0.5:
                parts.append(pick.choice(HARMLESS))
            for again in range(2):  # 没卖掉，隔几天又挂一次，换个顺序
                pick.shuffle(parts)
                rows.append({"seller": f"s{seller:02}", "book": f"s{seller:02}-{book}",
                             "text": "，".join(parts), "grade": grade(fresh, marks, no_jacket)})
    return rows


if __name__ == "__main__":
    out = Path("examples.jsonl")
    if out.exists():
        sys.exit("已经有 examples.jsonl 了，什么都没动")
    rows = make()
    out.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    print("写好了", len(rows), "条")
```

敲 `python3 make_examples.py`，看到“写好了 640 条”。

### 跳过小题

1. （第 2 步）要教 AI 认自己家的猫。同一个下午连拍五十张，随手抽十张当考题。考了满分，说明什么？
2. （第 3 步）以后要判的是明年的合同。手上有五年的，怎么留考题？
3. （第 5 步）三种办法，都在考题上试了，挑了最高的那个，就报那个分。哪里不对？

### 学完能做到

- 看得出“随便抽”会漏，并且用一个数证明它。
- 按卖家分成练的、挑的、考的三份。
- 给最笨的办法打分，垫在下面。
- 在动手以前写好，对多少条才算值得。

### 不讲

怎样收集给说明用的考题，看[先攒一批考题，再改 prompt](prompting-collect-test-cases-before-changing-a-prompt)。这里只管一件新的事：考题不能让练的那边见过。

### 依据

[scikit-learn：一组一组地分，别让同一组漏到两边](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data)、[scikit-learn：常见的坑，数据漏了](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage)、[Python：random](https://docs.python.org/3/library/random.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 `examples.jsonl` 看前二十条 | 说得出一本书出现几次，同一个卖家的话像不像 |
| 2 | 写 `check.py`：小岳的办法，一条一条抽 64 条来考 | 打印出 63 / 64；找出一条考题，它的双胞胎就在练的那堆里 |
| 3 | 写 `split.py`：一本书留一条，按卖家分三份 | 三份是 224、32、64；没有一个卖家出现在两份里 |
| 4 | 小岳的办法在新的考题上再考；再给“全猜最多的”打分 | 37 / 64 和 19 / 64；一句话说清 63 是怎么掉到 37 的 |
| 5 | 写 `plan.md`：对多少条才留下，考题的指纹是什么；再回一条评论 | 数写在动手以前，有日期；说得出为什么不是“比 37 多一条就行” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先看数据是怎么来的，再决定怎么抽。
- 他应该看到：每本书两条，字差不多，换了个顺序；同一个卖家说同一种毛病，总是同一句。
- 过关前问：以后来的，是老卖家还是新卖家？
- 参考答案：都有，可是难的是新的。拿新的来考，老的只会更好。

**第 2 步**
- 先讲：小岳没有骗人，他真的考了 63。
- 提示：① “像”可以这样算：把一句话切成两个字两个字的一堆，看两堆有多少一样。 ② 先用 `random.Random(3).sample` 打乱，前 64 条考，剩下的练。 ③ 找双胞胎：拿考题的 `book`，去练的那堆里找一样的。
- 该看到的：63 / 64。换别的种子，也在 62 到 64 之间。
- 过关前问：这个办法懂品相吗？
- 参考答案：不懂。它只会翻旧账。碰到翻得到的，像是懂。

**第 3 步**
- 提示：① 先把卖家的名字打乱，前 8 个考，再 4 个挑，剩下 28 个练。 ② 一本书只留一条，用 `book` 当字典的键。 ③ 检查：三份的卖家放进三个集合，两两没有一样的。
- 分好就存成文件。以后每次都读文件，别每次重新抽。
- 过关前问：只按书分，不按卖家，够不够？
- 参考答案：不够。双胞胎是分开了，同一个人的口头禅还在两边。

**第 4 步**
- 该看到的：照抄最像的 37 / 64；全猜“残”19 / 64。换别的种子分，照抄的在 35 到 44 之间。
- 掉下来的 26 条，就是漏出来的。真的本事是 37，不是 63。
- 必讲：这一份里的话是程序拼的，差得特别明显。真的数据里漏多少不一定，要自己量。
- 过关前问：那小岳的办法是不是没用？
- 参考答案：有用，它是一个垫底的分数。练出来的要是只有 40，就不如用他的。

**第 5 步**
- 先讲：64 题，对七成多的时候，运气上下大约 7 条。所以至少要比 37 多出七八条，才说得上真的好。
- 提示：① 阿萍关心的不只是对几条，还有哪一种错最要紧：残的说成近新，客人会退货。单独数。 ② 指纹用 `hashlib.sha256` 算 `test.jsonl`，写进计划，考题被人动过，看得出来。
- 计划的样子：“2026-12-31 定。64 条里对 45 条以上，残说成近新的一条也没有，才接着做。做不到，用别的办法。”
- 评论：“都分好了，那我每练一遍就用考题测一次，挑最高的那遍，不是更准吗？”
- 要他答出：那样考题就成了挑的那份，挑出来的分会偏高。每一遍用 32 条的那份来挑，64 条的最后开一次。

### 跳过小题的答案（只给 AI 看）

1. 说明它认得那个下午。连拍的几张几乎一样，换个沙发，换个晚上再考。
2. 按日子分。最后一年留着考，前面四年拿来练，不要混着抽。
3. 挑和考用了同一份，报出来的分偏高。要拿没碰过的再考一次。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`split.py`，下一个主题还用：

```python
"""按卖家分三份：练的、挑的、考的。一个卖家只在一份里，一本书只留一条。"""
import json
import random


def load(name):
    with open(name, encoding="utf-8") as lines:
        return [json.loads(line) for line in lines]


def save(name, rows):
    with open(name, "w", encoding="utf-8") as out:
        out.writelines(json.dumps(row, ensure_ascii=False) + "\n" for row in rows)


def by_seller(rows, test=8, dev=4, seed=3):
    names = sorted({row["seller"] for row in rows})
    random.Random(seed).shuffle(names)
    groups = {"test": names[:test], "dev": names[test:test + dev], "train": names[test + dev:]}
    once = list({row["book"]: row for row in rows}.values())
    return {name: [row for row in once if row["seller"] in who] for name, who in groups.items()}


if __name__ == "__main__":
    for name, rows in by_seller(load("examples.jsonl")).items():
        save(name + ".jsonl", rows)
        print(name, len(rows))
```

`check.py`：

```python
import hashlib
import random
from collections import Counter
from pathlib import Path

from split import by_seller, load, save


def pairs(text):
    return {text[at:at + 2] for at in range(len(text) - 1)}


def copycat(train):
    """什么也不懂：找最像的一条，照抄它的答案。"""
    seen = [(pairs(row["text"]), row["grade"]) for row in train]

    def guess(text):
        mine = pairs(text)
        return max(seen, key=lambda one: len(mine & one[0]) / len(mine | one[0]))[1]
    return guess


def right(guess, rows):
    return sum(guess(row["text"]) == row["grade"] for row in rows)


if __name__ == "__main__":
    rows = load("examples.jsonl")
    mixed = random.Random(3).sample(rows, len(rows))
    print("一条一条抽", right(copycat(mixed[64:]), mixed[:64]), "/ 64")

    parts = by_seller(rows)
    train, test = parts["train"], parts["test"]
    print("一个卖家一个卖家抽", right(copycat(train), test), "/", len(test))
    most = Counter(row["grade"] for row in train).most_common(1)[0][0]
    print("全猜", most, right(lambda text: most, test), "/", len(test))

    for name, part in parts.items():
        save(name + ".jsonl", part)
        print(name, len(part))
    print("考题的指纹", hashlib.sha256(Path("test.jsonl").read_bytes()).hexdigest()[:12])
```

### 常见错误（只给 AI 看）

- 先练，练完再抽考题。
- 只去掉一模一样的，换了顺序的双胞胎还在两边。
- 每次运行都重新抽，今天的 40 和昨天的 38 不是同一份题。
- 只写“准确率 80%”，不写几道题，也不写垫底的是多少。

### 讲清楚

1. 讲给阿萍听：小岳考了 63，你说真的本事只有 37，凭什么？
2. 英文试一句：How do you make sure your test set is honest?

答案要点（只给 AI 看）：

1. 他那 64 条里，几乎每一条都有个双胞胎在他翻的旧账里。换成从来没见过的卖家，同一个办法，就只对 37 条了。以后来的多半是新卖家。
2. I split by group, not by row, so the same customer never appears on both sides. I set the test set aside before any training, tune on a separate dev set, and open the test set once. I also score a dumb baseline, so the number means something.

### 下一个主题

考题锁好了，要对多少条也写好了。这一次，真的练。
