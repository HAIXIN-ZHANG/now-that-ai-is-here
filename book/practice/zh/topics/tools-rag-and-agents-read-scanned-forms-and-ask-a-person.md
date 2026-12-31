---
name: 扫描的单子，拿不准的给人看
line: 它把 7 认成了 1，把握是 0.97。
need: 会写一点 Python（函数、字典、列表）
time: 约 60 分钟
out: 一段分得出“自己过”和“给人看”的代码，和一张说得出线为什么画在那儿的表
checked: 2026-12-30
---
## 讲解

老药铺里，抓药的师傅把方子举到灯下，看了很久。

大夫的字，是出了名的。师傅说，陈皮六克。旁边的徒弟凑过来看，说，这明明是一条蚯蚓。

### 认字的，会告诉你它有几成把握

扫描的单子，是一张照片，里面没有字。认字的服务把它看一遍，还给你一格一格的：供货商，日期，总数。每一格旁边带一个数，0 到 1，是它的把握。Azure 的叫 confidence，AWS 的 Textract 也有，用 0 到 100。

有了这个数，做法看着就出来了：把握大的自己过，小的给人看。画一条线，比如 0.8。

直接请会看图的模型来认，也行，单子的样子五花八门的时候，它更省事。只是它不一定给你这个数。你问它有几成把握，它也会答，那是它说的，不是量出来的。

### 把握大，也会错

一个写得清清楚楚的 7，头上那一横短了点，看着就是 1。它看得很清楚，所以把握很大。它不知道自己看错了，知道的话，就不会那样写了。

师傅不是这么抓药的。他看清了“甘草七十一克”，手停在半空。甘草他抓了四十年，没有用七十一克的。

```python
usual = {"甘草": (2, 10), "陈皮": (3, 10), "山楂": (9, 15)}
lines = [("陈皮", 6, 0.98), ("甘草", 71, 0.97), ("山楂", 12, 0.62), ("甘草", None, 0.0)]

for herb, grams, sure in lines:
    low, high = usual[herb]
    if grams is None:
        why = "空的"
    elif not low <= grams <= high:
        why = f"{herb}没有用 {grams} 克的"
    elif sure < 0.8:
        why = "看不清"
    else:
        why = "过"
    print(herb, why)
```

打印出来：

```text
陈皮 过
甘草 甘草没有用 71 克的
山楂 看不清
甘草 空的
```

第二行，把握是 0.97。拦下它的不是那个数，是别的地方早就知道的事。

单子上也有这样的事。货钱加税，要等于总数。日期不会在后年。这家供货商，名册上得有。同一个单号，不该来两次。这些规矩一条也不用问模型，写起来几行，抓得住的，偏偏是把握最大的那种错。

### 空的，不是零

有一格什么也没认出来。顺手写成 0，后面的加法就都算得下去，一路通顺，账上多了一张不要钱的货。

空着就让它空着，请人看。

### 线画在哪儿

线画高，什么都给人看，那要它干什么。画低，错的就混过去了。

这不是想出来的，得有一叠人已经打过一遍的单子，拿来试：线在 0.8，给人看几张，溜过去几张；线在 0.9，又是几张。排成一张表，再问自己两件事：看一张要多久，付错一张要赔多少。瓶装水的单子，和钢琴的单子，线可以不一样。

换了一台扫描仪，来了一家新的供货商，那张表就旧了，要重新量。

### 总有一种，谁也拦不住

11 月 15 日，认成了 11 月 11 日。把握 0.96，日子也说得通，加起来也对。规矩和线，都看不出来。

所以没有疑问的那一堆里，也要抽几张给人看。抽出来的都对，心里就有数；抽到一张错的，就去想，是不是该添一条规矩。

代价是多花几分钟，看的多半是好好的单子。不抽，就只能等供货商打电话来。

### 给人看的时候，别让他从头打

看的人要的是三样：哪一格，为什么拦下，在纸上的哪个位置。给他整张单子，说“请核对”，他看到第二十张，就只会按确定了。

他改过的，和机器原来读到的，两个都留着，写上是谁、几点改的。哪天有人问，这个数怎么和纸上不一样，翻得到。过一阵子把改过的数一数，也看得出，机器老是在哪一格上栽跟头。

师傅把方子放下，给大夫打了个电话。

大夫在那头找了半天眼镜，说，七克。那个一，是我划掉的一笔。

## 主题 · 扫描的单子，拿不准的给人看

### 开始前问

1. 你见过谁在照着纸打字吗？一张要多久？
2. 错一格，最糟会怎样？
3. 用的是 Mac 还是 Windows？

### 起始代码

海角影院每个月收到几百张供货单，影院、供货商和钱都是编的。票是管账的阿芸开的：

```text
CIN-31  供货单不要再一张张打了

认字的服务已经接好，读出来的在 scans.json。
上个月我照样手打了六十张，在 typed.json，可以拿来对。

做完的样子：
- 没有疑问的自己过；有疑问的给我看，说清楚是哪一格、为什么
- 错的溜过去，最多两张；给我看的，不超过一半
- 我改过的，和机器原来读的，都查得到
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不用装别的包，不联网，不花钱。

请对方在放练习的地方新建一个空文件夹，在里面建好 `make_scans.py`，把下面这段贴进去，先读一遍它做什么，再运行。已经有 `scan-check` 的，它会停下来，什么都不动：

```python
"""造出这个主题要用的三个文件：海角影院的供货单。影院、供货商和钱都是编的。"""
import json
from pathlib import Path
from random import Random

here = Path("scan-check")
if here.exists():
    raise SystemExit("已经有 scan-check 文件夹了，换个地方再运行")
here.mkdir()
dice = Random(7)
suppliers = ["脆脆爆米花", "北岸清洁", "亮堂灯泡行", "海风饮料"]


def money(cents):
    return f"{cents // 100:,}.{cents % 100:02}"


scans, typed = [], []
for n in range(1, 61):
    net = (4 + int(dice.random() * 240)) * 500
    gst = net // 10
    true = {
        "supplier": suppliers[int(dice.random() * 4)],
        "number": f"S{1000 + n * 7}",
        "date": f"{1 + int(dice.random() * 28):02}/11/2026",
        "net": money(net),
        "gst": money(gst),
        "total": money(net + gst),
    }
    fields = {}
    for place, (name, text) in enumerate(true.items()):
        # 纸脏一点，把握就低一点。多半还是认对的
        sure = 0.99 - dice.random() * 0.06 - (0.25 * dice.random() if dice.random() < 0.08 else 0)
        fields[name] = {"text": text, "confidence": round(sure, 2), "box": [40, 60 + place * 30, 220, 24]}
    scans.append({"file": f"scan-{n:03}.png", "fields": fields})
    typed.append({"file": f"scan-{n:03}.png", **true})


def misread(n, name, change, sure):
    field = scans[n - 1]["fields"][name]
    field["text"], field["confidence"] = change(field["text"]), sure


def other(text, place, digits):
    """那一位换成另一个长得像的数字，一定和原来不一样。"""
    new = digits[0] if text[place] != digits[0] else digits[1]
    return text[:place] + new + text[place + 1 :]


misread(4, "total", lambda text: other(text, 0, "71"), 0.97)
misread(9, "date", lambda text: "31" + text[2:], 0.71)
misread(14, "number", lambda text: text.replace("0", "O", 1), 0.94)
misread(21, "net", lambda text: None, 0.0)
misread(27, "supplier", lambda text: "脆脆爆米化", 0.83)
misread(33, "gst", lambda text: text.replace(".", ""), 0.90)
misread(38, "total", lambda text: other(text, -4, "83"), 0.78)
misread(46, "date", lambda text: text.replace("2026", "2028"), 0.95)
misread(52, "net", lambda text: other(text, -4, "38"), 0.88)
misread(41, "date", lambda text: other(text, 1, "17"), 0.96)
scans[57]["fields"] = json.loads(json.dumps(scans[17]["fields"]))  # 同一张纸，扫了两次
typed[57] = {**typed[17], "file": "scan-058.png"}


def save(name, rows):
    lines = ",\n".join(json.dumps(row, ensure_ascii=False) for row in rows)
    (here / name).write_text(f"[\n{lines}\n]\n", encoding="utf-8")


save("scans.json", scans)
save("typed.json", typed)
(here / "suppliers.txt").write_text("\n".join(suppliers) + "\n", encoding="utf-8")
print("好了，进去看看：cd scan-check")
```

运行 `python3 make_scans.py`，再 `cd scan-check`。认字那一步已经替你做完了，这里练的是后面。

### 跳过小题

1. （第 1 步）单价 3 元，12 箱，总数读成 63 元，三格的把握都在 0.95 以上，能信吗？
2. （第 2 步）税那一格没认出来，先当成不用交税，行不行？
3. （第 5 步）上个月抽查了五十张，全对，这个月还抽不抽？

### 学完能做到

- 用单子自己的规矩，抓住把握很大的错。
- 拿人打过的单子试出一条线，说得出它让人多看几张、少漏几张。
- 留下机器读到的、人改过的、是谁改的。

### 不讲

认字的服务怎么开通、怎样训练它认自家的表、做一个给人核对的网页。没有扫描、本来就有字的 PDF，看“从 PDF 里取出文字”。

### 依据

[Azure：看懂把握这个数](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/concept/accuracy-confidence)、[Textract：最好这样用](https://docs.aws.amazon.com/textract/latest/dg/textract-best-practices.html)、[Textract：认单据](https://docs.aws.amazon.com/textract/latest/dg/invoices-receipts.html)、[Python：decimal](https://docs.python.org/3/library/decimal.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `look.py`：机器读的和阿芸打的，一格一格对 | 360 格里错了 10 格，按把握从大到小排好，指得出最上面那一格 |
| 2 | 写 `doubt.py`：先把字变成钱和日期，再写对账的规矩 | 不看把握，只靠规矩，拦下 9 张；空的那格是 `None` |
| 3 | 加上把握那条线 | 每一张有疑问的，都说得出是哪一格、为什么 |
| 4 | 写 `choose.py`：线从 0 到 0.97，各试一遍，排成表 | 选出一条，写一句为什么，用到“给人看几张”和“溜过去几张” |
| 5 | 写 `review.py` 和测试；回阿芸的一条评论 | 真的改一张；记录里有原来的、改过的、是谁；测试全绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先别想怎么拦，先看它都错在哪儿。
- 提示：① `zip` 两份，一格一格比 `text`。 ② 按 `confidence` 从大到小排。 ③ `scans.json` 里的 `box`，是那一格在纸上的位置，后面用。
- 该看到的：最上面是 `scan-004.png` 的总数，715 认成 115，把握 0.97。
- 过关前问：只看把握，这一张什么时候才拦得住？
- 参考答案：线要画到 0.97 以上，那六十张全都要给人看，等于没做。
- 顺便说：真的服务，把握是照它自己的办法算的，两家的 0.9 不是一回事，换一家要重新量。

**第 2 步**
- 先讲：请他先说，不看原来的纸，凭什么知道一张单子不对。
- 必讲：钱用 `Decimal` 读，存成整数的分；认不出是 `None`。日期写明日在前还是月在前，03/11 两种读法都说得通。
- 提示：① 货钱加税等于总数；税是货钱的一成，差一两分是凑整。 ② 日期在今天之前，九十天以内。 ③ 供货商在 `suppliers.txt` 里。 ④ 同一家、同一个单号，只收一次。 ⑤ “今天”从外面传进来，写 `date(2026, 12, 1)`，不然过两个月再跑，全都太旧了。
- 该看到的：拦下 4、9、21、27、33、38、46、52、58 这九张。第 58 张每个字都对，它是第 18 张扫了两次。
- 真的单子，有的东西不收税，税不是一成也可能是对的。规矩要问过管账的人。
- 过关前问：第 27 张，“爆米化”，能不能让程序自己改成“爆米花”？
- 参考答案：能猜，可是别悄悄改。名册上要是有两家名字很像的，就付错人了。猜出来的写在旁边，请人点一下。

**第 3 步**
- 先讲：规矩拦不住的，再靠把握。先都画在 0.80。
- 提示：① 每一格一条线，写成一张字典，以后好分开调。 ② `doubts` 还给你一个列表，写着原因，空的才算过。不要只还给你 `True`。
- 该看到的：要给人看的从 9 张变成 18 张，多出来的 9 张，其实全都是对的。
- 过关前问：多看这九张，换来了什么？
- 参考答案：在这六十张里，什么也没换来。下个月就不一定了。所以要用表来看。

**第 4 步**
- 先讲：两列一起看，只看把握，和再加上对账。
- 提示：“溜过去的”，是有错、又没有给人看的。第 58 张字都对，可是会付两次钱，也算错的。
- 该看到的：

```text
线      给人看   错的溜过去（只看把握） | 给人看   错的溜过去（再加对账）
0.00      0       11              |     9        2
0.70      1       10              |     9        2
0.80     13        7              |    18        2
0.90     24        4              |    27        1
0.93     28        3              |    30        1
0.95     54        0              |    54        0
0.97     60        0              |    60        0
```

- 只看把握，画到 0.93，要看 28 张，还漏 3 张。加上规矩，一条线也不画，看 9 张，漏 2 张。
- 选哪条都行，说得通就好。0.80 照票上的要求，看 18 张，漏 2 张；0.90 看 27 张，漏 1 张，不到一半。
- 漏的是第 14 张和第 41 张：单号里的 0 认成了 O，还有一个说得通的错日期。
- 过关前问：六十张里漏了两张，能不能说“以后也是三十张漏一张”？
- 参考答案：说不准。六十张太少，错的只有十来张，差一张就差很多。先用着，继续记。

**第 5 步**
- 先讲：给人看的，要让他三秒钟就知道看哪儿。
- 提示：① 分两堆：自己过的，要人看的。没有疑问的里面，十张抽一张，用文件名算，重跑也抽到同一张。 ② 改过的放进新的一份，`deepcopy` 一下，原来的不动。 ③ 改完再对一次账，这次不看把握。 ④ 一张一行写进 `reviewed.jsonl`，中途停了，下次接着来。
- 请他真的跑 `python3 review.py 阿芸`，第 4 张，总数那格改成 715.00，别的直接回车，再写 `stop`。
- 测试至少六件：好的自己过；空的不是 0；日在前；把握再大，对不上也拦；同一张第二次拦下；机器读到的还在。
- 弄坏一次：去掉“货钱加税等于总数”，看哪个测试红。
- 你扮阿芸，只留这一条：“十八张里有一半是好好的，白看了。把线降到 0.6 吧，反正它很少错。”
- 她说得有一半对：在这六十张里，降了确实不会多漏。可是线低，下个月换一家字迹淡的供货商，就没有东西提醒了。可以先降，同时把抽查留着，写下一个月以后再量一次。直接降，又不抽查，不行。
- 你扮阿芸，听到“可以降，抽查留着”或者拿表说清为什么不降，就点头。

### 跳过小题的答案（只给 AI 看）

1. 不能，3 乘 12 是 36。它看得清楚，只是看错了，要靠对账。
2. 不行。空的是没认出来，不是没有。写成空的，交给人。
3. 抽。来一家新的供货商，就可能有规矩和把握都看不出来的错。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`look.py`：

```python
import json
from pathlib import Path

scans = json.loads(Path("scans.json").read_text(encoding="utf-8"))
typed = json.loads(Path("typed.json").read_text(encoding="utf-8"))
wrong = []
for scan, true in zip(scans, typed):
    for name, field in scan["fields"].items():
        if field["text"] != true[name]:
            wrong.append((field["confidence"], scan["file"], name, field["text"], true[name]))
print(len(scans) * 6, "格，错了", len(wrong))
for row in sorted(wrong, key=lambda row: row[0], reverse=True):
    print(*row)
```

`doubt.py`：

```python
"""一张单子，哪几条让人不放心。一条也没有，才自己过。"""
import json
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

SUPPLIERS = set(Path("suppliers.txt").read_text(encoding="utf-8").split())
LINE = {"supplier": 0.80, "number": 0.80, "date": 0.80, "net": 0.80, "gst": 0.80, "total": 0.80}


def cents(text: str | None) -> int | None:
    """钱变成整数的分。认不出是 None，不是 0。"""
    try:
        value = Decimal((text or "").replace(",", ""))
    except InvalidOperation:
        return None
    return int(value * 100)


def day(text: str | None) -> date | None:
    try:
        return datetime.strptime(text or "", "%d/%m/%Y").date()  # 日在前，月在后
    except ValueError:
        return None


def clean(scan: dict) -> dict:
    text = {name: field["text"] for name, field in scan["fields"].items()}
    return {
        "supplier": text["supplier"],
        "number": text["number"],
        "date": day(text["date"]),
        **{name: cents(text[name]) for name in ("net", "gst", "total")},
    }


def doubts(scan: dict, seen: set, today: date, line: dict = LINE) -> list[str]:
    slip = clean(scan)
    found = [f"{name} 是空的，或者认不出" for name, value in slip.items() if value is None]
    found += [f"{name} 只有 {field['confidence']}" for name, field in scan["fields"].items() if field["confidence"] < line[name]]
    if slip["supplier"] not in SUPPLIERS:
        found.append(f"没有这家供货商：{slip['supplier']}")
    if None not in (slip["net"], slip["gst"], slip["total"]):
        if slip["net"] + slip["gst"] != slip["total"]:
            found.append("货钱加税，不等于总数")
        if abs(slip["gst"] * 10 - slip["net"]) > 10:
            found.append("税不是一成")
    if slip["date"] and not 0 <= (today - slip["date"]).days <= 90:
        found.append(f"日期不对劲：{slip['date']}")
    if (slip["supplier"], slip["number"]) in seen:
        found.append("这张收过了")
    seen.add((slip["supplier"], slip["number"]))
    return found


def load(name: str) -> list[dict]:
    return json.loads(Path(name).read_text(encoding="utf-8"))
```

`choose.py`：

```python
"""线画在哪儿：拿手打过的六十张，一条一条试。"""
from datetime import date

from doubt import doubts, load

scans, typed = load("scans.json"), load("typed.json")
TODAY = date(2026, 12, 1)


def bad(scan, true):
    if scan["file"] == "scan-058.png":
        return True  # 字都对，可是同一张付两次，也是错
    return any(field["text"] != true[name] for name, field in scan["fields"].items())


print("线      给人看   错的溜过去（只看把握） | 给人看   错的溜过去（再加对账）")
for percent in (0, 70, 80, 90, 93, 95, 97):
    line = dict.fromkeys(scans[0]["fields"], percent / 100)
    seen, only, both = set(), [], []
    for scan, true in zip(scans, typed):
        low = any(field["confidence"] < percent / 100 for field in scan["fields"].values())
        only.append((low, bad(scan, true)))
        both.append((bool(doubts(scan, seen, TODAY, line)), bad(scan, true)))
    row = [(sum(s for s, _ in rows), sum(b and not s for s, b in rows)) for rows in (only, both)]
    print(f"{percent / 100:.2f}  {row[0][0]:5} {row[0][1]:8}              | {row[1][0]:5} {row[1][1]:8}")
```

`review.py`：

```python
"""把不放心的单子一张张给人看。用法：python3 review.py 阿芸"""
import json
import sys
from copy import deepcopy
from datetime import date, datetime
from hashlib import sha256
from pathlib import Path

from doubt import LINE, doubts, load

NO_LINE = dict.fromkeys(LINE, 0.0)


def spot(file: str) -> bool:
    """没有疑问的，十张里也抽一张。按文件名算，重跑一次还是抽到同一张。"""
    return int(sha256(file.encode()).hexdigest(), 16) % 10 == 0


def sort_out(scans: list[dict], today: date) -> tuple[list[dict], list[tuple[dict, list[str]]]]:
    """分两堆：自己过的，和要人看的（带着为什么）。"""
    passed, queue, seen = [], [], set()
    for scan in scans:
        why = doubts(scan, seen, today)
        if not why and spot(scan["file"]):
            why = ["没有疑问，抽查"]
        if why:
            queue.append((scan, why))
        else:
            passed.append(scan)
    return passed, queue


def fix(scan: dict, right: dict[str, str]) -> dict:
    """人改过的放进新的一份，机器读到的那份不动。"""
    fixed = deepcopy(scan)
    for name, text in right.items():
        fixed["fields"][name]["text"] = text
    return fixed


def main(who: str) -> None:
    passed, queue = sort_out(load("scans.json"), date(2026, 12, 1))
    print(f"自己过了 {len(passed)} 张，要看 {len(queue)} 张。直接回车是没错，写 stop 先停")
    log = Path("reviewed.jsonl")
    done = {json.loads(row)["file"] for row in log.read_text(encoding="utf-8").splitlines()} if log.exists() else set()
    for scan, why in queue:
        if scan["file"] in done:
            continue
        print(f"\n{scan['file']}：{'；'.join(why)}")
        right = {}
        for name, field in scan["fields"].items():
            answer = input(f"  {name}  {field['text']}  （纸上 {field['box']}）> ").strip()
            if answer == "stop":
                return
            if answer:
                right[name] = answer
        left = [reason for reason in doubts(fix(scan, right), set(), date(2026, 12, 1), NO_LINE)]
        row = {
            "file": scan["file"],
            "why": why,
            "read": {name: scan["fields"][name]["text"] for name in right},
            "right": right,
            "still": left,
            "who": who,
            "at": datetime.now().isoformat(timespec="seconds"),
        }
        with log.open("a", encoding="utf-8") as file:
            file.write(json.dumps(row, ensure_ascii=False) + "\n")
        if left:
            print("  记下了，可是还不对：" + "；".join(left))


if __name__ == "__main__":
    main(sys.argv[1])
```

`test_doubt.py`，用 `python3 -m unittest` 跑：

```python
import unittest
from datetime import date

from doubt import cents, day, doubts
from review import fix

TODAY = date(2026, 12, 1)


def slip(sure=0.99, **change):
    text = {"supplier": "海风饮料", "number": "S1", "date": "20/11/2026", "net": "1,000.00", "gst": "100.00", "total": "1,100.00"}
    return {"file": "a.png", "fields": {name: {"text": value, "confidence": sure} for name, value in (text | change).items()}}


class Doubt(unittest.TestCase):
    def test_a_good_slip_passes_alone(self):
        self.assertEqual(doubts(slip(), set(), TODAY), [])

    def test_empty_is_not_zero(self):
        self.assertIsNone(cents(None))
        self.assertEqual(cents("0.00"), 0)
        self.assertEqual(cents("1,180.50"), 118050)

    def test_the_day_comes_first(self):
        self.assertEqual(day("03/11/2026"), date(2026, 11, 3))
        self.assertIsNone(day("31/11/2026"))

    def test_each_mistake_is_caught_however_sure_the_reader_was(self):
        for change in ({"total": "7,100.00"}, {"gst": "10.00", "total": "1,010.00"}, {"net": None}, {"date": "20/11/2028"}, {"supplier": "海风饮科"}):
            with self.subTest(change):
                self.assertEqual(len(doubts(slip(**change), set(), TODAY)), 1)

    def test_low_confidence_goes_to_a_person(self):
        self.assertTrue(doubts(slip(sure=0.5), set(), TODAY))

    def test_the_second_copy_is_stopped(self):
        seen = set()
        self.assertEqual([len(doubts(slip(), seen, TODAY)) for _ in range(2)], [0, 1])

    def test_what_the_machine_read_is_kept(self):
        scan = slip(total="7,100.00")
        self.assertEqual(doubts(fix(scan, {"total": "1,100.00"}), set(), TODAY), [])
        self.assertEqual(scan["fields"]["total"]["text"], "7,100.00")


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 用 `float` 算钱，再比是不是相等，好好的单子也对不上。
- 把 `typed.json` 拿去改线，又拿同一份说“很准”。真的要说准不准，得换一批没看过的。
- 有疑问就整张退回，不说是哪一格。
- 直接盖掉机器读到的。以后分不清是谁错的。
- 一上来就换更贵的服务。对账那几行还没有写。

### 讲清楚

1. 讲给阿芸听：有了这个，她还要看单子吗？看哪些？
2. 英文试一句：Why don't you just trust the confidence score?

答案要点（只给 AI 看）：

1. 还要看，少看很多。对不上的、看不清的、重复的，会拿给她，指着是哪一格。还有几张没毛病的，请她抽着看，那是用来发现我们还不知道的毛病。
2. It tells us how sure the reader was, not whether it was right. A clear 7 can look like a 1. So we also check that the numbers add up, and we still sample some slips that look fine.

### 下一个主题

切分文档：切在哪里，一段话才说得完整。
