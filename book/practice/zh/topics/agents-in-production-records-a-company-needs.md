---
name: 公司用 AI，要留哪些记录
line: 他问，为什么没请我去看房。记录上只有三个字：先不请。
need: 会写一点 Python；知道 prompt 和模型都有版本
time: 约 60 分钟
out: 一张“哪里在用 AI”的单子，和一条说得清是谁、凭什么定的记录
checked: 2026-12-30
---
## 讲解

凌晨两点十分，货船转了个弯。早上靠岸，公司问，为什么转。

大副翻开本子。本子上写着：02:10，转向西北。

### 记了，可是答不上来

每家公司都有记录。程序跑过，回了什么，几点几分，一行一行，存了一整年。直到有一天，有个人打电话来，问的是一句很普通的话：为什么是我？

```python
old = [{"几点": "02:10", "记": "转向西北"}]
new = [{"几点": "02:10", "记": "转向西北", "谁定的": "二副", "凭什么": "左前方有灯", "用的海图": "第 4 版"}]
asks = ["谁定的", "凭什么", "用的海图"]

for name, book in (("旧的", old), ("新的", new)):
    missing = [ask for ask in asks if ask not in book[0]]
    print(name, "答得上来" if not missing else "答不上来：" + "、".join(missing))
```

打印出来：

```text
旧的 答不上来：谁定的、凭什么、用的海图
新的 答得上来
```

所以记录要倒着想。先写下将来会被问到的几句，再看缺哪几格。问的人不同，问的也不同。当事人问，为什么，能不能再看一次。老板问，上个月它帮了多少忙，错了几次。查账的人问，那时候用的是哪一版，谁准的。

### 先有一张单子

再往前一步，公司里到底有几处在用 AI，常常没有一个人说得全。有的是工程师装的，有的是买来的软件自己带的，有的是哪位同事顺手用的。

写成一张单子，一处一段：做什么，谁负责，会影响到谁，看了哪些资料，最后谁定，出了事怎么关掉，记录留多久。填的时候，最有用的往往是填不出来的那几格。

不用每一处都管得一样紧。答错了几点开门，改过来就好。决定一个人能不能租到房、能不能进来面试，就不一样。先分轻重，重的多看几次，轻的别让人为它填三页纸，不然以后没有人肯报了。

### 人看过，要真的看过

“最后是人定的”，这句话让大家都很安心。

船上也有人签字。每小时一格，二副的名字，一整夜，工工整整，墨水的颜色一模一样，是交班前一口气签的。

机器说什么，人就点什么，一份看五秒，从来没有改过，那这个人只是多出来的一步。看得出来的办法，是数一数他改过几次、看了多久。改得少，也可能是机器真的准，所以要拿几份来，请他说说为什么。

所以要请人写一句理由，写他自己的，不能写“同意”。代价是慢，一份多半分钟。只在重的那几处要。

### 外面的规矩

各地都有，写法不一样，要的东西常常是同几样。以下是 2026 年 12 月 30 日看到的，会变，用之前请打开官方页面，拿不准的问公司里管法务的人。

- **澳洲。** 从 2026 年 12 月 10 日起，受隐私法管的机构，要是让程序用个人信息去做决定，或者直接帮着做，而且会大大影响到这个人，隐私政策里就要写出来。写的是用了哪几类信息，哪几类决定是程序自己定的，哪几类是它帮着定的。有人复核，也可能算在里面。
- **欧盟。** AI Act 给高风险的用法定了一串要求，留得住记录、有人看着，都在里面。教育、招人这些地方的，欧盟委员会的页面上写着，从 2027 年 12 月 2 日开始。
- **美国 NIST 的框架。** 自愿照着做，不是法律。它要的第一批事里，就有把用着的 AI 列一张单子。

单子、每次决定的记录、告诉当事人、可以请人再看。这四样做好，换到哪里，都不用从头来。

### 留多久，也要写

留得越久，越答得上来，也越危险。那里面有别人的收入，有前一位房东的坏话。

所以定一个日子，到了真的删，不是写在纸上说会删。有人正在问、正在投诉的，先留着，办完再删。能不抄的就不抄，记“看了收入”，不记收入是多少，要查的时候，去原来的地方看。

货船后来换了本子，多了三栏。

二副凌晨两点站在那里，想了很久。凭什么那一栏，他写：左前方有灯。划掉，又写：像是有灯。

## 主题 · 公司用 AI，要留哪些记录

### 开始前问

1. 你们公司里，有几处在用 AI？你敢说数全了吗？
2. 有没有哪一处，会影响到一个人能不能得到什么？
3. 你在哪个国家？规矩不一样，后面第 5 步要用。

### 起始代码

青禾公寓有几处在用 AI，公寓、人和申请都是编的。票是管规矩的阿岑开的：

```text
QH-5  申请人问，我们答不上来

R202 写信来，问为什么没请她去看房。
我翻了记录，只有“先不请”，和小岳的名字。小岳说，他照着电脑点的。
下星期老板要我说清楚，公寓里哪里在用 AI。

做完的样子：
- 一张单子，几处、谁管、影响谁，缺的看得出来
- 以后每次决定，说得出 AI 建议了什么、人为什么这样定
- 申请人问起来，有一封说人话的回信，也知道怎么请人再看
- 记录到日子真的会删
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不用装别的包，不联网，不花钱。

请对方在放练习的地方新建一个空文件夹，在里面建好 `make_records.py`，把下面这段贴进去，先读一遍它做什么，再运行。已经有 `ai-records` 的，它会停下来，什么都不动：

```python
"""造出青禾公寓用 AI 的情况，和四十条看过的申请。公寓、人和申请都是编的。"""
import json
from datetime import datetime, timedelta
from pathlib import Path

here = Path("ai-records")
if here.exists():
    raise SystemExit("已经有 ai-records 文件夹了，换个地方再运行")
here.mkdir()

(here / "talk.md").write_text("""# 问了一圈，公寓里哪里在用 AI（12 月 1 日，阿岑记）

- 租房申请：小岳说，AI 看收入、上一处房东的评语、有没有欠租，说“请来看房”或者“先不请”，人点一下才算。一天二十来份。是谁装的，说不清，好像是去年的实习生。
- 报修分类：老秦装的。住户写一句，AI 分成水、电、门锁。分错了，师傅会转。
- 开会记录：大家自己开的，录音传上去，出来一页纸。有一次把谁要退租也写进去了。
- 网站上答问题：小满管。只答几点开门、能不能养猫。写着“AI 回答”。
""", encoding="utf-8")

rows = []
for n in range(40):
    quick = n % 2 == 0
    suggested = "先不请" if n % 5 in (1, 2) else "请来看房"
    other = "请来看房" if suggested == "先不请" else "先不请"
    rows.append({
        "at": (datetime(2026, 11, 2, 9, 0) + timedelta(hours=n * 13)).isoformat(timespec="minutes"),
        "applicant": f"R{200 + n}",
        "suggested": suggested,
        "final": other if not quick and n % 5 == 1 else suggested,
        "who": "小岳" if quick else "阿芹",
        "seconds": 3 + n % 4 if quick else 55 + n,
    })
(here / "old_log.jsonl").write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")

(here / "model.py").write_text('''"""假的模型：看三样东西，给一个建议。不联网，不花钱。"""
VERSION = "fake-1"


def suggest(facts: dict) -> tuple[str, str]:
    if facts["late"] > 1:
        return "先不请", f"欠租 {facts['late']} 次"
    if facts["rent"] * 3 > facts["income"]:
        return "先不请", "房租超过收入的三分之一"
    return "请来看房", "收入够，没有常欠租"
''', encoding="utf-8")
print("好了，进去看看：cd ai-records")
```

运行 `python3 make_records.py`，再 `cd ai-records`。`talk.md` 是阿岑问了一圈记下来的，`old_log.jsonl` 是四十条旧记录，`model.py` 是假的模型。

这里练的是怎么记，不是法律意见。真的要做，请公司里管法务的人看过。

### 跳过小题

1. （第 1 步）记录里有时间、有结果、有人名，为什么还是答不上来？
2. （第 3 步）最后是人点的，是不是就不算 AI 做的决定？
3. （第 4 步）记录留得越久越好吗？

### 学完能做到

- 列出哪里在用 AI，分得出轻重，看得出缺什么。
- 留下一条决定的记录，答得出谁、凭什么、哪一版。
- 按日子删，正在处理的先留着。

### 不讲

逐条讲法律、怎么拿认证、怎样遮掉个人信息（看“个人信息不该走到哪里”）、模型对不同的人公不公平怎么量。

### 依据

[OAIC：第一条隐私原则，1.35 往后](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information)、[欧盟委员会：AI Act](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)、[NIST：AI 风险管理框架](https://www.nist.gov/itl/ai-risk-management-framework)、[NIST：框架里的每一条](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用旧记录，试着回 R202；写 `people.py`，数两个人各改过几次、看多久 | 写出回不了信的三个原因；说得出小岳那一栏哪里不对 |
| 2 | 照 `talk.md` 写 `register.toml`，四处；写 `check_register.py` 找缺的 | 至少找出两格“还没弄清”；租房申请是 `high`，说得出为什么 |
| 3 | 写 `decide.py`：建议和决定分开记，不写理由就不收 | 有一条是人和 AI 不一样的，两边都在；收入的数字没有抄进去 |
| 4 | 写回信和按日子删 | 回信里没有模型的名字，有怎么请人再看；到日子的删了，正在投诉的还在 |
| 5 | 拿一份外面的规矩，对一对自己缺什么；写测试；回小岳的一条评论 | 一张三行的表；测试全绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先真的动笔写那封回信，写到写不下去为止。
- R202 那条：AI 建议先不请，小岳照样点，五秒。
- 缺的：为什么这样建议；看了哪几样；用的是哪一版；人为什么同意。写出三样就行。
- 该看到的：小岳看了 20 份，改了 0 份，一份 5 秒上下；阿芹看了 20 份，改了 4 份，一份 76 秒上下。
- 别急着怪人。一天二十来份，屏幕上最大的按钮就是“同意”，谁都会这样。
- 过关前问：改了 0 份，一定是没认真看吗？
- 参考答案：不一定，也可能 AI 刚好都对。拿五份出来，请他说说为什么，就知道了。

**第 2 步**
- 先讲：一处一段，十一格。先填，填不出来的，照实写“还没弄清”。
- 十一格：做什么、谁管、影响谁、轻重、看了哪些资料、最后谁定、哪个模型、告诉人了没有、怎么关、留几天、上次看是哪天。
- 轻重怎么分：问一句，它错了，这个人会不会失去什么很难要回来的东西。
- 该看到的：`apply` 是 `high`；报修那处，没有告诉住户；开会那处，不知道用的是哪个模型，还录到了住户的事。
- 检查：缺的格、写着“还没”“没有写”的格、太久没重看的，都列出来。重的 90 天看一次，轻的一年，这两个数是我们自己定的，不是哪条规矩要的。
- 过关前问：“谁管”那格，写“技术部”行不行？
- 参考答案：不行，要写一个人。写部门，出了事大家都以为是别人。

**第 3 步**
- 先讲：AI 说的，和人定的，是两件事，各写各的。
- 提示：① 先 `ask` 拿到建议，再 `decide` 记下来。 ② 理由是空的就不收，“同意 AI”挡不住，靠抽着看。 ③ 只记看了哪几样，不记数字。 ④ 每一行带着模型的版本，真的项目里还有 prompt 是第几版。 ⑤ 每一行写好哪天可以删。
- 模型给的 `reason` 里可能带着原来的数，例如“欠租 2 次”，这也是个人信息，和记录一起到日子删。
- 过关前问：能不能请模型自己写一段“我为什么这样建议”，当理由存？
- 参考答案：可以存，写明是模型说的。它是事后写的一段通顺的话，不一定真是那样想的。这里的理由是规矩算出来的，所以信得过。

**第 4 步**
- 先讲：先请他把旧的回信念给一个不懂技术的人听。
- 回信里四样：结果；谁定的，因为什么；电脑看过哪几样；怎么请人再看，写上编号。
- 按日子删：`hold` 是 `True` 的先留着，办完了改回来。
- 测试里，1 月 29 日到期的，29 日那天还在，30 日才删。
- 过关前问：备份里的呢？
- 参考答案：备份也会留着，所以要知道备份几天以后会盖掉，写进单子。说“删了”，就要包括它。

**第 5 步**
- 先讲：请他选自己所在的地方，打开官方页面，念出一条，和我们有的对一对。不在这三处的，请他去找自己那边管隐私的机构。
- 三行的表：外面要什么、我们有没有、缺的谁去补。澳洲的例子：隐私政策里写不写用了哪几类信息、哪几类决定是程序帮着定的。单子上 `apply` 的 `data` 和 `decides` 两格，刚好是要写的。
- 日子和条文会变，以页面上今天写的为准。你自己也不要凭记忆说，打开来看。
- 测试至少五件：人和 AI 不一样，两边都留；没有理由不收；数字没有抄进去；回信里四样都在；到日子删、投诉的留。
- 弄坏一次：去掉“没有理由就不收”，看哪个测试红。
- 你扮小岳，只留这一条：“一份要写一句，一天二十份，我什么都别干了。让 AI 替我写理由，我点一下，不行吗？”
- 他说的累是真的。能改的是：AI 说“请来看房”、又没有疑问的，不用写；说“先不请”的才写，那是会让人失去机会的。每五份 AI 说请的，抽一份写。让 AI 写理由，就又回到了五秒。
- 你扮小岳，听到“只有不请的才写”，就点头。

### 跳过小题的答案（只给 AI 看）

1. 只有结果，没有为什么，也没有看过什么、是哪一版。
2. 不能这样说。人只是照着点，实际上就是它定的。有的规矩，它帮着定也要说出来。
3. 不是。多留一天，就多一天会漏出去。定个日子，到了就删，正在处理的除外。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`people.py`：

```python
"""人看过，是真的看了吗：各人改过几次，一份看几秒。"""
import json
from pathlib import Path

rows = [json.loads(line) for line in Path("old_log.jsonl").read_text(encoding="utf-8").splitlines()]
for who in sorted({row["who"] for row in rows}):
    ours = [row for row in rows if row["who"] == who]
    changed = sum(row["final"] != row["suggested"] for row in ours)
    middle = sorted(row["seconds"] for row in ours)[len(ours) // 2]
    print(f"{who} 看了 {len(ours)} 份，改了 {changed} 份，一份 {middle} 秒上下")
```

`register.toml`：

```toml
# 公寓里用 AI 的地方，一处一段。改了用法，先改这里。

[apply]
what = "看租房申请，建议请不请来看房"
owner = "阿芹"
affects = "想租房的人，会不会连看房的机会都没有"
impact = "high"
data = ["收入", "上一处房东的评语", "欠租次数"]
decides = "人。AI 只建议"
model = "fake-1"
told = "申请表最上面写着，附怎么请人再看一次"
stop = "关掉 apply 开关，全部由人看"
keep_days = 365
checked = 2026-12-01

[repair]
what = "把报修分成水、电、门锁"
owner = "老秦"
affects = "住户，分错了会晚一点来修"
impact = "low"
data = ["报修的那句话"]
decides = "AI 先分，师傅可以转"
model = "fake-1"
told = "没有写，补上"
stop = "都归到“其他”，由老秦分"
keep_days = 90
checked = 2026-12-01

[meeting]
what = "把会议录音写成一页纸"
owner = "阿岑"
affects = "开会的人，和会上说到的住户"
impact = "low"
data = ["录音"]
decides = "人看过才发"
model = "还没查清"
told = "开会前说一声"
stop = "不传录音，自己记"
keep_days = 30
checked = 2026-12-01

[website]
what = "答几点开门、能不能养猫"
owner = "小满"
affects = "看网站的人"
impact = "low"
data = ["问的那句话"]
decides = "AI 直接答"
model = "fake-1"
told = "写着“AI 回答”"
stop = "换成一页常见问题"
keep_days = 30
checked = 2026-12-01
```

`check_register.py`：

```python
"""单子有没有缺，该重看的有没有过期。用法：python3 check_register.py 2026-12-30"""
import sys
import tomllib
from datetime import date
from pathlib import Path

NEEDS = {"what", "owner", "affects", "impact", "data", "decides", "model", "told", "stop", "keep_days", "checked"}
AGAIN = {"high": 90, "low": 365}  # 几天要重看一次


def problems(register: dict, today: date) -> list[str]:
    found = []
    for name, row in register.items():
        found += [f"{name} 没写 {key}" for key in sorted(NEEDS - row.keys())]
        found += [f"{name} 的 {key} 还没弄清" for key, value in row.items() if isinstance(value, str) and value.startswith(("还没", "没有写"))]
        if "checked" in row and (today - row["checked"]).days > AGAIN[row.get("impact", "high")]:
            found.append(f"{name} 过期了，上次看是 {row['checked']}")
    return found


if __name__ == "__main__":
    register = tomllib.loads(Path("register.toml").read_text(encoding="utf-8"))
    found = problems(register, date.fromisoformat(sys.argv[1]))
    print("\n".join(found) or "都齐了")
    raise SystemExit(bool(found))
```

`decide.py`：

```python
"""一次决定留一行。看得出 AI 说了什么、人定了什么、凭的是哪一版。"""
import json
from datetime import date, datetime, timedelta
from pathlib import Path
from uuid import uuid4

from model import VERSION, suggest

LOG = Path("decisions.jsonl")
PLAIN = {"income": "收入", "rent": "房租", "late": "欠租次数"}


def ask(facts: dict) -> dict:
    """AI 的建议，先记在手里，等人定。"""
    said, reason = suggest(facts)
    return {"model": VERSION, "looked_at": sorted(facts), "suggested": said, "reason": reason}


def decide(draft: dict, applicant: str, final: str, who: str, why: str, now: datetime, keep_days: int = 365, log: Path = LOG) -> dict:
    if not why.strip():
        raise ValueError("要写一句为什么。只写“同意 AI”不算")
    row = {
        "id": uuid4().hex[:8],
        "at": now.isoformat(timespec="minutes"),
        "applicant": applicant,
        **draft,
        "final": final,
        "who": who,
        "why": why.strip(),
        "delete_after": (now.date() + timedelta(days=keep_days)).isoformat(),
        "hold": False,  # 有人在问、在投诉的，先不删
    }
    with log.open("a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return row


def letter(row: dict) -> str:
    """回给申请人的，说人话，不说模型的名字。"""
    return (
        f"您 {row['at'][:10]} 的申请，结果是：{row['final']}。\n"
        f"这是{row['who']}定的，主要因为：{row['why']}。\n"
        f"电脑先看过这几样，给过建议：{'、'.join(PLAIN[name] for name in row['looked_at'])}。\n"
        f"觉得不对，或者哪一样写错了，回这封信，写上 {row['id']}，会换一个人重新看。"
    )


def tidy(today: date, log: Path = LOG) -> int:
    """到日子的删掉，正在处理的留着。返回删了几条。"""
    rows = [json.loads(line) for line in log.read_text(encoding="utf-8").splitlines()]
    kept = [row for row in rows if row["hold"] or date.fromisoformat(row["delete_after"]) >= today]
    log.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in kept), encoding="utf-8")
    return len(rows) - len(kept)
```

`test_records.py`，用 `python3 -m unittest` 跑：

```python
import tempfile
import unittest
from datetime import date, datetime
from pathlib import Path

from check_register import NEEDS, problems
from decide import ask, decide, letter, tidy

FACTS = {"income": 3000, "rent": 1200, "late": 0}
NOW = datetime(2026, 12, 30, 10, 0)
GOOD = dict.fromkeys(NEEDS, "x") | {"impact": "high", "checked": date(2026, 12, 1)}


class Records(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.log = Path(self.folder.name) / "log.jsonl"

    def one(self, why="押金可以多付一个月", **more):
        return decide(ask(FACTS), "R300", "请来看房", "阿芹", why, NOW, log=self.log, **more)

    def test_a_person_can_disagree_and_both_are_kept(self):
        row = self.one()
        self.assertEqual((row["suggested"], row["final"], row["who"]), ("先不请", "请来看房", "阿芹"))
        self.assertTrue(row["model"] and row["reason"])

    def test_no_reason_no_decision(self):
        with self.assertRaises(ValueError):
            self.one(why="  ")
        self.assertFalse(self.log.exists())

    def test_the_numbers_themselves_are_not_copied(self):
        self.one()
        self.assertNotIn("3000", self.log.read_text(encoding="utf-8"))

    def test_the_letter_says_who_why_and_how_to_ask_again(self):
        row = self.one()
        for part in ("阿芹", "押金可以多付一个月", row["id"], "重新看"):
            self.assertIn(part, letter(row))

    def test_old_rows_go_unless_someone_is_asking(self):
        self.one(keep_days=30)
        self.one(keep_days=30)
        lines = self.log.read_text(encoding="utf-8").splitlines()
        self.log.write_text(lines[0] + "\n" + lines[1].replace('"hold": false', '"hold": true') + "\n", encoding="utf-8")
        self.assertEqual(tidy(date(2027, 1, 29), self.log), 0)
        self.assertEqual(tidy(date(2027, 1, 30), self.log), 1)

    def test_the_register_finds_what_is_missing_and_what_is_old(self):
        self.assertEqual(problems({"a": GOOD}, date(2026, 12, 30)), [])
        self.assertEqual(len(problems({"a": GOOD}, date(2027, 3, 2))), 1)
        self.assertEqual(problems({"a": {k: v for k, v in GOOD.items() if k != "owner"}}, date(2026, 12, 30)), ["a 没写 owner"])


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 单子写得很漂亮，写完就再也没人打开。
- 把申请人填的整张表抄进记录。
- 回信写“系统判定您不符合条件”。没说为什么，也没说找谁。
- 把“有人复核”当成免死牌，没有人去看他改过几次。
- 拿 AI 说的法律条文直接用，没有打开官方页面。

### 讲清楚

1. 讲给老板听：为什么要多花时间写这些？
2. 英文试一句：A customer asks why they were turned down. What can you show them?

答案要点（只给 AI 看）：

1. 有人来问，我们答得出，错了也改得回来。那张单子还让我们看到，有一处没告诉住户，有一处连用的是什么都不知道。
2. We can show who made the decision, the main reason, what information was used, and how to ask another person to look again. We also keep what the AI suggested, so we know when people disagreed with it.

### 下一个主题

这一组做完了。挑你做过的一处 AI，照那十一格填一遍，填不出来的那几格，就是下一件要做的事。
