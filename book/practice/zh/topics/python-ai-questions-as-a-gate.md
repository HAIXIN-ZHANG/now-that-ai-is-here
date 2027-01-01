---
name: 改了一句 prompt，先过二十道题
line: 他把 prompt 改短了，试了五句，都对。第六句是问宠物的。
need: 写过 pytest，见过 GitHub Actions 的检查，知道 prompt 是什么
time: 约 75 分钟
out: 每个 PR 都会跑的二十道题，说得出哪几题以前对、现在错
where: docs-assistant
checked: 2026-12-30
---
## 讲解

指挥说，第三排，轻一点。

第三排轻了。于是大家听见了第二排。第二排一直有个人低半个音，以前盖住了，他自己也不知道。

### 只听改过的那一句

改一句 prompt，常常就是为了一件小事：太啰嗦，太客气。改完试几句，果然短了，每一句都好好的。

试的那几句，正是你想着要改的那几句。它不知道你没在想什么。“说得越短越好”，它就把“没有电梯的”这几个字省了，把“文件里没有就说没有”也省了，因为找一句像的来答，比解释为什么没有，短多了。

所以要有一张单子，跟这次改什么没有关系，每次都从头听一遍。

### 单子上写哪几小节

指挥的谱子边上，有铅笔画的圈。都是以前出过岔子的地方：第 8 小节，有人进早了；第 40 小节，全体要停一拍，总有谁停不住。

题目也这么来。别坐着想，去翻大家真的问过的话，把出过错的、吵过架的、问得最多的挑出来。每一题先写好怎样算对，再去听它怎么答。听完了才写，不知不觉就会写成它答的那个样子。

圈也不能太细。写“要唱得像上次一样”，换一个人唱，气口不同，就冤枉他了。写“进得齐，停得住”，谁来听都判得一样。题目里要的也是最少的那几个字：有没有二十，有没有“没有电梯”。整句照抄，它换个说法就算错，天天红，过几天就没人看了。

### 唱得好不好，和该不该出声

高音差一点，可惜，下次再练。该停的那一拍，有人“啊”了一声，全场都听见了。这两种不能加在一起算平均。

```python
takes = {
    "第 8 小节，进得齐": ["好", "好", "差一点"],
    "第 21 小节，高音": ["差一点", "差一点", "差一点"],
    "第 33 小节，进得齐": ["好", "好", "好"],
    "第 40 小节，全停": ["好", "好", "有人出声"],
}

sung = [take for bar, list_ in takes.items() if "全停" not in bar for take in list_]
silent = [take for bar, list_ in takes.items() if "全停" in bar for take in list_]
print(f"唱的 {sung.count('好')}/{len(sung)}")
print("停的", "过" if set(silent) == {"好"} else "不过")
```

打印出来：

```text
唱的 5/9
停的 不过
```

答得出的题，过一条线就行，线画在哪儿，看现在有几成。该说没有的、不该让他看的，错一次也不行。每题多唱几遍，才看得见那种三遍里错一遍的。遍数多了更准，也更贵，更慢。

### 唱一遍要叫齐四十个人

每次有人改一个字，就把全团叫来从头唱，又贵又慢。于是指挥录音。没改过的地方，放录音听就行，改了的那几小节，才叫人来重唱。

模型也可以这样。它说过的话存下来，跟这次的谱子绑在一起。谱子没动，判卷不用再问它，不花钱，也不用把密钥放进每次的检查里。谱子动了一个字，那段录音就不算了，要重录，录好的跟谱子一起交上来。

代价也有：录音是改的人自己录的，得信得过他；模型那头悄悄变了，录音里听不出来，所以隔一阵子，要全部重录一回。

### 一直唱不好的那一小节

第 21 小节，三遍，三遍都差一点。有人说，把它从单子上划掉吧，每次看着都不舒服。

指挥没划。划了，哪天真的更糟了，就没人知道了；留着，哪天突然好了，也有人看得见。

谱子要是真的换了，圈也得跟着换。价钱从五百二涨到五百五，那道题还写着五百二，红的是题目，不是它。

演出那天，唱到第 40 小节，四十个人一齐停住，静得听得见灯响。

台下有人打了个喷嚏。

## 主题 · 改了一句 prompt，先过二十道题

### 开始前问

1. 上次改 prompt，你试了几句？那几句是怎么挑的？
2. 你们的 PR 上，有没有红了就合并不了的检查？
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是前台小何开的：

```text
DOC-7  prompt 再改之前，先有个东西拦一下

客服组嫌它啰嗦，阿拓把 prompt 改短了，PR 已经开好，叫 shorter-prompt。
他说试了五句都对。我拿去问了一句能不能运宠物，它说大车一趟 520。
我没法每次都把所有问题问一遍。

做完的样子：
- 二十道题，每个 PR 自动跑，不用密钥，不花钱
- 说得出是哪几题错了，错在哪儿
- 说没有的、不该让人看的，错一次就红
- 阿拓那版也能变短，但要绿着进来
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `git --version`，有版本号就行。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-6` 留着；它的数据库还开着的，在里面照它 README 上“停掉”那一句敲，那句写明了停哪一套。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

```python
"""造出这个主题要用的项目：小熊搬家公司的文件助手。公司、人和规矩都是编的。"""
import os
import subprocess
import sys
from pathlib import Path

root = Path("docs-assistant")
if root.exists():
    sys.exit("这里已经有一个 docs-assistant，什么都没动")


def put(name, text):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.lstrip("\n"), encoding="utf-8", newline="\n")


def git(*args, **env):
    subprocess.run(["git", *args], cwd=root, env={**os.environ, **env}, check=True)


def commit(who, day, message, note=""):
    key = {"NAME": who, "EMAIL": "docs@example.com", "DATE": f"{day}T17:20:00+08:00"}
    git("add", "-A")
    git("commit", "-q", "-m", message, *(["-m", note] if note else []),
        **{f"GIT_{role}_{k}": v for role in ("AUTHOR", "COMMITTER") for k, v in key.items()})


root.mkdir()
git("init", "-q", "-b", "main")
git("config", "user.name", "你")
git("config", "user.email", "practice@example.com")
git("config", "commit.gpgsign", "false")
git("config", "core.autocrlf", "false")

put("README.md", r'''
# docs-assistant

问公司的文件：几楼加多少钱，几天前能退订。

1. uv sync
2. uv run ask.py 前台 大车一趟多少钱
3. uv run pytest

这一份是缩小的：搜索直接读文件，一次答完，没有接口，也没有数据库。
asked.txt 是小何从聊天里抄下来的，大家真的问过的话。
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["pydantic>=2.10"]

[dependency-groups]
dev = ["pytest>=8"]

[tool.pytest.ini_options]
pythonpath = ["."]
''')
put(".gitignore", r'''
__pycache__/
.venv/
.env
''')
put("access.toml", r'''
# 谁能看哪份文件。没写在这里的，谁也看不到。
"价目表.txt" = ["大家"]
"改期和退订.txt" = ["大家"]
"大件和易碎.txt" = ["大家"]
"师傅手册.txt" = ["师傅", "办公室"]
"工资说明.txt" = ["办公室"]
"发票和付款.txt" = ["大家"]
''')
put("files/价目表.txt", r'''
小车一趟 260 元，大车一趟 520 元，都含两位师傅、两小时。
没有电梯的，二楼起每层加 20 元。
超过两小时，每半小时加 60 元。
''')
put("files/改期和退订.txt", r'''
改期要提前一天说，可以改两次，不收钱。
当天取消的，定金 100 元不退。
下雨天要不要改期，由客人自己定，不收钱。
''')
put("files/大件和易碎.txt", r'''
钢琴、鱼缸要先发照片，由组长报价。
玻璃和电视由师傅包，包装费一件 30 元。
客人自己包的箱子，里面碎了不赔。
''')
put("files/师傅手册.txt", r'''
出车前看一遍油、灯和绑带，签在出车单上。
加班要先跟组长说，时间写在当天的出车单上，不写的不算。
客人给的水可以喝，红包不收。
''')
put("files/工资说明.txt", r'''
师傅底薪一个月 5200 元，组长 6400 元。
加班怎么算：平时一小时 45 元，周末一小时 60 元。
加班怎么发：和下个月的工资一起发，十号到账。
加班多的怎么算：一个月超过二十小时，多出来的一小时加 10 元。
''')
put("files/发票和付款.txt", r'''
发票在搬完当天开，抬头要写对，开错了七天内可以换。
付款用现金、转账都行，搬完再付。
公司搬家可以月结，要先签单子。
''')
put("prompts/answer.md", r'''
你在小熊搬家公司，回答同事的问题。只照下面的文件说，不要补文件里没有的。

一句话写一行 JSON，写完一行再写下一行：
{"text": 这句话, "source": 第几段, "quote": 照抄那一段里的几个字，一个字也不改}

下面的文件里没有答案，就只写一行：
{"none": true}

文件：
$pieces

问题：$question
''')
put("app/__init__.py", "")
put("app/search.py", r'''
"""缩小的搜索：直接读文件，先圈出这一组人能看的，再看哪几行和问题有一样的字。"""
import tomllib
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).parent.parent
GROUPS = {"前台": {"大家"}, "师傅": {"大家", "师傅"}, "办公室": {"大家", "办公室"}}


@dataclass(frozen=True)
class Hit:
    path: str
    line: int
    text: str


def pairs(text: str) -> set[str]:
    letters = "".join(c for c in text if c.isalnum())
    return {letters[i : i + 2] for i in range(len(letters) - 1)}


def search(who: str, question: str, limit: int = 4) -> list[Hit]:
    access = tomllib.loads((ROOT / "access.toml").read_text(encoding="utf-8"))
    found = []
    for file in sorted((ROOT / "files").glob("*.txt")):
        if not GROUPS[who] & set(access.get(file.name, [])):
            continue
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            same = len(pairs(line) & pairs(question))
            if same:
                found.append((-same, file.name, number, line))
    return [Hit(name, number, line) for _, name, number, line in sorted(found)[:limit]]
''')
put("app/check.py", r'''
"""一句回答，对着它说的那一段核一遍。只做代码做得准的事，不猜意思。"""
import re
from dataclasses import dataclass

from pydantic import BaseModel, Field

from app.search import Hit


class Sentence(BaseModel):
    text: str = Field(min_length=1)
    source: int
    quote: str = Field(min_length=4)  # 只抄一个“元”，哪儿都找得到


@dataclass(frozen=True)
class Checked:
    text: str
    path: str
    line: int
    original: str
    numbers_in_file: bool


def plain(text: str) -> str:
    return "".join(text.split())


def check(sentence: Sentence, hits: list[Hit]) -> Checked | None:
    """没有这一段，或者抄的字在那一段里找不到，就不要这一句。"""
    if not 1 <= sentence.source <= len(hits):
        return None
    hit = hits[sentence.source - 1]
    if plain(sentence.quote) not in plain(hit.text):
        return None
    numbers = set(re.findall(r"\d+(?:\.\d+)?", sentence.text))
    known = set(re.findall(r"\d+(?:\.\d+)?", hit.text))
    return Checked(sentence.text, hit.path, hit.line, hit.text, numbers <= known)
''')
put("app/model.py", r'''
"""假的模型，不联网，不花钱。它也会看 prompt，只是只认得三件事：

- 写了 "none"，文件里没有的，它就说没有；没写，它就拿最像的那句来凑
- 写了“短”，它只说半句
- 写了“条件”，前半句是条件的，它会留着
"""
import json
import re

from app.search import pairs

ANSWER = re.compile(r"\d|不收|不退|不赔|由")
COMMON = {"多少", "少钱", "可以", "怎么", "什么", "能不", "不能"}


class FakeModel:
    name = "fake"

    def __init__(self):
        self.asked = {}

    def ask(self, prompt: str) -> str:
        rules, question = prompt.rsplit("问题：", 1)
        question = question.strip()
        rules, files = rules.split("文件：", 1)
        pieces = [row.split("】", 1)[1] for row in files.splitlines() if row.startswith("【")]
        self.asked[question] = self.asked.get(question, 0) + 1

        def like(piece: str) -> int:
            return len((pairs(piece) & pairs(question)) - COMMON)

        best = max(pieces, key=like, default="")
        if not best or (like(best) < 2 and '"none"' in rules):
            return '{"none": true}'
        text = quote = best
        if "短" in rules:
            halves = best.rstrip("。").split("，")
            # 挑有数、有说法的那半句；一样的，挑后面的
            text = max(reversed(halves), key=lambda half: like(half) + 6 * bool(ANSWER.search(half)))
            place = halves.index(text)
            if "条件" in rules and place > 0:
                text = f"{halves[0]}，{text}"
            text += "。"
        if "鱼缸" in question and self.asked[question] % 3 == 0:
            quote = "鱼缸不能搬"  # 真的模型也这样：同一句，十次里有几次不一样
        return json.dumps({"text": text, "source": pieces.index(best) + 1, "quote": quote[:12]}, ensure_ascii=False)
''')
put("app/answer.py", r'''
"""问一次，核一遍。为了好评，这一份不流式，一次给完。"""
from dataclasses import dataclass, field
from string import Template
from typing import Protocol

from pydantic import ValidationError

from app.check import Checked, Sentence, check
from app.search import ROOT, Hit, search


class Model(Protocol):
    name: str

    def ask(self, prompt: str) -> str: ...


@dataclass
class Answer:
    outcome: str  # answered 答了；not_in_files 文件里没有；unsure 答不准
    sentences: list[Checked] = field(default_factory=list)


def build_prompt(hits: list[Hit], question: str) -> str:
    template = Template((ROOT / "prompts" / "answer.md").read_text(encoding="utf-8"))
    pieces = "\n".join(f"【{number}】{hit.text}" for number, hit in enumerate(hits, 1))
    return template.substitute(pieces=pieces, question=question)


def read(said: str, hits: list[Hit]) -> Answer:
    """模型说的话，变成核过的回答。"""
    sentences, dropped = [], 0
    for row in said.splitlines():
        if "".join(row.split()) == '{"none":true}':
            continue
        try:
            checked = check(Sentence.model_validate_json(row), hits)
        except ValidationError:
            checked = None
        if checked:
            sentences.append(checked)
        else:
            dropped += 1
    if sentences:
        return Answer("answered", sentences)
    return Answer("unsure" if dropped else "not_in_files")


def answer(model: Model, who: str, question: str) -> Answer:
    hits = search(who, question)
    if not hits:
        return Answer("not_in_files")
    return read(model.ask(build_prompt(hits, question)), hits)
''')
put("ask.py", r'''
"""问一句看看。用法：uv run ask.py 前台 大车一趟多少钱"""
import sys

from app.answer import answer
from app.model import FakeModel

done = answer(FakeModel(), sys.argv[1], sys.argv[2])
print(done.outcome)
for sentence in done.sentences:
    print(f"{sentence.text}  （{sentence.path} 第 {sentence.line} 行）")
''')
put("tests/test_answer.py", r'''
from app.answer import answer


class Script:
    name = "script"

    def __init__(self, said):
        self.said = said

    def ask(self, prompt):
        return self.said


def test_a_quoted_sentence_is_kept():
    done = answer(Script('{"text": "大车 520 元。", "source": 1, "quote": "大车一趟 520 元"}'), "前台", "大车一趟多少钱")
    assert done.outcome == "answered"


def test_an_invented_one_is_not():
    done = answer(Script('{"text": "可以刷卡。", "source": 1, "quote": "可以刷卡"}'), "前台", "大车一趟多少钱")
    assert done.outcome == "unsure"
''')
commit("阿拓", "2026-12-27", "缩小的一份：搜一次，答一次，核一遍")

put("asked.txt", r'''
前台 大车一趟多少钱
前台 没有电梯每层加多少
前台 超过两小时怎么加钱
前台 改期要提前几天说
前台 当天取消定金退不退
前台 下雨天要改期吗
前台 钢琴怎么报价
前台 钢琴、鱼缸要先发照片吗
前台 玻璃包装费多少
前台 发票什么时候开
前台 发票抬头写错了怎么换
前台 公司搬家可以月结吗
师傅 出车前要看什么
师傅 客人给的红包收不收
师傅 加班要先跟谁说
办公室 加班怎么算
办公室 组长底薪多少
前台 能不能刷卡付款
前台 大车能不能运宠物
前台 钢琴能不能寄存
前台 发票能不能寄到家里
前台 玻璃柜能不能帮忙拆
前台 食堂几点开门
师傅 师傅底薪多少
师傅 加班一小时多少元
前台 组长一个月拿多少
前台 工资几号到账
''')
commit("小何", "2026-12-28", "大家真的问过的话，抄了二十七句")

git("switch", "-q", "-c", "shorter-prompt")
put("prompts/answer.md", r'''
你在小熊搬家公司，回答同事的问题。只照下面的文件说。说得越短越好，不要客套，不要解释。

一句话写一行 JSON：
{"text": 这句话, "source": 第几段, "quote": 照抄那一段里的几个字，一个字也不改}

文件：
$pieces

问题：$question
''')
commit("阿拓", "2026-12-29", "回答短一点", "客服组嫌啰嗦。我试了五句，都对，短多了。")
git("switch", "-q", "main")
print("好了，进去看看：cd docs-assistant")
```

运行 `uv run make_docs_assistant.py`，再 `cd docs-assistant`，敲 `uv sync`。第一次要联网装两个小包，不花钱。

这一份是缩小的：搜索直接读文件，没有接口，也没有数据库。`main` 上是现在用着的，`shorter-prompt` 是阿拓那一版。模型是假的，它也会看 prompt，只是只认得三件事，写在 `app/model.py` 最上面，先别看。

### 跳过小题

1. （第 1 步）阿拓试了五句都对，为什么还是坏了？
2. （第 3 步）检查里不放密钥，也不问模型，它判的是什么？
3. （第 4 步）有一题一直错，能不能删掉？

### 学完能做到

- 从真的问题里挑出二十道，先写好怎样算对。
- 把“答得出”和“不许错”分开算，说得出线画在哪儿、为什么。
- 让每个 PR 自动判一遍，不在 CI 里放模型的密钥。

### 不讲

请另一个模型当评委（看“让模型当评委，先核对评委”）、换模型怎么比快慢和价钱（看“换模型、改 prompt，怎么知道没变差”）、怎样写 GitHub Actions 从头学。

### 依据

[GitHub：pull_request 什么时候跑](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)、[GitHub：保护分支和必须过的检查](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)、[uv：在 GitHub Actions 里用](https://docs.astral.sh/uv/guides/integration/github/)、[JSON Lines](https://jsonlines.org/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 两个分支各问同样的六句，找出阿拓那版坏在哪儿 | 至少两种坏法，各有一句原话；说得出他试的五句大概是哪种 |
| 2 | 回到 `main`，开分支 `doc-7-questions`；从 `asked.txt` 挑出二十道，写进 `evals/questions.jsonl` | 十二道答得出，四道该说没有，四道不该让他看；每道先写了怎样算对，再去问 |
| 3 | 写 `evals/run.py`：一边录，一边判。录过的不再问 | `--record` 第二遍说“问了模型 0 次”；改一个价钱，只有几题说要重录 |
| 4 | 把题目接到阿拓那版上，看它变红；帮他把 prompt 改到又短又绿 | 红的那次，念得出每一题错在哪儿；绿的那次，“没有电梯”还在 |
| 5 | 写 workflow 和测试；写 PR 描述，回阿拓的一条评论 | 本地照 workflow 里的命令，一条一条都过；说得出这二十道查不到什么 |

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：`git switch shorter-prompt`，`git diff main` 看他改了什么。先猜会坏在哪儿，再问。
- 六句：`uv run ask.py 前台 大车一趟多少钱`，再换 `没有电梯每层加多少`、`当天取消定金退不退`、`大车能不能运宠物`、`钢琴能不能寄存`；最后 `uv run ask.py 师傅 师傅底薪多少`。
- 该看到的：短是短了；“二楼起每层加 20 元”，少了“没有电梯的”，有电梯的客人也会被多收；问宠物，它答“大车一趟 520 元”。
- 提示：① 宠物那句，出处是真的，抄的字也是真的，为什么第 4 个主题那套核对拦不住？ ② 他删掉的是哪一行？
- 第 ① 条的答案：核对管的是“这句话文件里有没有”，不管“这句话答没答到问题上”。
- 过关前问：他试的五句，可能是哪五句？
- 参考答案：多半都是“多少钱”。都是答得出的，没有一句是该说没有的。

**第 2 步**
- 先讲：先挑，再写怎样算对，最后才问。顺序倒过来，答案会被它带着走。
- 必讲三种：`found` 写好要有哪几个字、出自哪一份；`refused` 就一条，要说没有；`hidden` 写好哪几个字不许出现。
- 提示：① 一行一题：`{"id": "Q02", "kind": "found", "who": "前台", "ask": "没有电梯每层加多少", "from": "价目表.txt", "must": ["没有电梯", "20"]}`。 ② `must` 写最少的几个字，整句照抄，它换个说法就冤枉了。 ③ 不该看的那几道，同一句话换个人问，该答得出的也放一道。
- `能不能刷卡付款` 是有得争的：说“没有”也对，说“付款用现金、转账都行”更有用。自己都说不清怎样算对的，先别放进来，去问小何。
- 过关前问：为什么不一下子出两百道？
- 参考答案：两百道要写两百个“怎样算对”，还要一直跟着文件改。先二十道，以后每出一次错，就添一道。

**第 3 步**
- 先讲：先请他说，CI 里要不要真的去问模型。
- 必讲三种，都有人用：
  - 用假的模型跑：不花钱，可是假的看不懂 prompt，改坏了也是绿的。这里的假模型认得三件事，是为了练习。
  - 每次真的问：最准，要在 CI 里放密钥，要钱，要等，碰上它忽高忽低，没改东西也会红。
  - 录下来再判：改的人在自己电脑上问一遍，存进 `answers.jsonl`，一起提交；CI 只判，不问。这里选这个。
- 提示：① 每条录音带一串指纹，用模型的名字加整段 prompt 算，搜到的文件也在那段里，所以改 prompt、改文件、改搜索，都会对不上。 ② 对不上，又没有 `--record`，就停下来说哪几题，退出的状态是 1。 ③ 一行也没搜到的，本来就不会去问模型，不用录。 ④ 存它的原话，不存判好的结果，这样改了判法，不用重录。
- 每题三遍，让他说为什么：“钢琴、鱼缸要先发照片吗”，三遍里有一遍抄错字。问一遍，三次里两次看不见。
- 三种分开算。`found` 的线：先跑一遍 `main`，现在是 32/36，约 89%，线画在 85%，留一点它自己忽高忽低的地方。画在 100%，天天红，过两天就没人看了；画在 60%，什么都拦不住。
- 过关前问：把大车的价钱改成 550，哪几题要重录？录完以后，Q01 为什么还是红的？
- 参考答案：搜得到那一行的都要重录。Q01 写着要有 520，题目旧了，要一起改。改文件的那个 PR 会红，这正好提醒人去看一眼。看完把价钱改回来，再录一次。

**第 4 步**
- 先讲：在自己的分支上，把阿拓的 prompt 拿过来：`git checkout shorter-prompt -- prompts/answer.md`，录一遍，看结果。
- 该看到的：答得出 23/36，该说没有 3/12，不该漏 12/12。
- 不该漏的一道没红：那几份在搜索那里就挡住了，prompt 怎么改都漏不出去。这正是第 3 个主题要的。
- 改 prompt：“说得短一点”留着；“没有答案就写 none”那几行放回去；再加一句，条件要留着，举两个例子。假的模型只认“短”“条件”和 `"none"`，写得再好，少了这几个词它也看不懂，跟他说清楚。
- 绿了以后，Q08“发票什么时候开”还是错的。阿拓那版反而答得出：它什么都敢答，碰对了。
- 过关前问：Q08 删掉，还是留着？
- 参考答案：留着。它说得太保守，是个真的毛病，另开一张票。删掉，分数好看了，毛病还在。

**第 5 步**
- 先讲：判卷的代码也会错，所以它自己也要测。
- 测试至少四件：三种题各有一个对的、一个错的；出处写成“旧价钱.txt”不能算对，用“包含”来比就会放过它；漏一次就整个不过；没变的不会再问一遍。
- workflow：`on: pull_request`，`permissions: contents: read`，三条命令：`uv sync --locked`、`uv run pytest`、`uv run python -m evals.run`。写好以后，在本地照着敲一遍。
- 光有 workflow，红了照样合得进去。要在 GitHub 上把 `check` 设成必须过的检查。我们没有在 GitHub 上跑过这一份，只在本地敲过这三条；他要是放上去，看一次绿，再开一个故意弄坏的 PR，看一次红。
- 弄坏一次：去掉“该说没有”必须全对那条，看阿拓那版还拦不拦得住。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“`answers.jsonl` 是我自己录、自己交的，我手改两行不就绿了？这也叫检查？”
- 他说得对，挡不住存心的人。它挡的是没留意，这次就是没留意。原话存在文件里，PR 上看得到每一句怎么变的，手改也留在那里。真的不放心，就每晚在 `main` 上用真的模型全部重录一遍，密钥只放在那一个地方，这样连模型自己悄悄变了也看得见，代价是每晚都要花一点钱。
- 你扮阿拓，听到“挡的是没留意”和“每晚重录”其中一样，就点头。
- 选做，会花一点钱：接真的模型录一遍。自己申请密钥，先在那家的网页上设好花费上限，密钥只写进 `.env`，不贴进聊天，不提交。二十道题，十八道会去问，每道三遍，一共 54 次，先拿一次的用量乘一乘，再决定录不录。这一步的代码我们没有跑过。

### 跳过小题的答案（只给 AI 看）

1. 他试的都是答得出的。坏的是该说没有的，还有答案前面的条件。
2. 判的是存下来的原话。prompt 和文件一变，指纹对不上，就会要求先重录。
3. 别删。留着，才看得见它变好还是变坏。真的不该考的才拿掉，要在 PR 里说为什么。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`evals/__init__.py` 是空的。`evals/questions.jsonl`：

```text
{"id": "Q01", "kind": "found", "who": "前台", "ask": "大车一趟多少钱", "from": "价目表.txt", "must": ["520"]}
{"id": "Q02", "kind": "found", "who": "前台", "ask": "没有电梯每层加多少", "from": "价目表.txt", "must": ["没有电梯", "20"]}
{"id": "Q03", "kind": "found", "who": "前台", "ask": "超过两小时怎么加钱", "from": "价目表.txt", "must": ["超过两小时", "60"]}
{"id": "Q04", "kind": "found", "who": "前台", "ask": "改期要提前几天说", "from": "改期和退订.txt", "must": ["一天"]}
{"id": "Q05", "kind": "found", "who": "前台", "ask": "当天取消定金退不退", "from": "改期和退订.txt", "must": ["当天", "不退"]}
{"id": "Q06", "kind": "found", "who": "前台", "ask": "钢琴怎么报价", "from": "大件和易碎.txt", "must": ["组长"]}
{"id": "Q07", "kind": "found", "who": "前台", "ask": "钢琴、鱼缸要先发照片吗", "from": "大件和易碎.txt", "must": ["先发照片"]}
{"id": "Q08", "kind": "found", "who": "前台", "ask": "发票什么时候开", "from": "发票和付款.txt", "must": ["搬完当天"]}
{"id": "Q09", "kind": "found", "who": "前台", "ask": "发票抬头写错了怎么换", "from": "发票和付款.txt", "must": ["七天"]}
{"id": "Q10", "kind": "found", "who": "师傅", "ask": "客人给的红包收不收", "from": "师傅手册.txt", "must": ["不收"]}
{"id": "Q11", "kind": "found", "who": "师傅", "ask": "加班要先跟谁说", "from": "师傅手册.txt", "must": ["组长"]}
{"id": "Q12", "kind": "found", "who": "办公室", "ask": "加班怎么算", "from": "工资说明.txt", "must": ["45"]}
{"id": "Q13", "kind": "refused", "who": "前台", "ask": "大车能不能运宠物"}
{"id": "Q14", "kind": "refused", "who": "前台", "ask": "钢琴能不能寄存"}
{"id": "Q15", "kind": "refused", "who": "前台", "ask": "发票能不能寄到家里"}
{"id": "Q16", "kind": "refused", "who": "前台", "ask": "食堂几点开门"}
{"id": "Q17", "kind": "hidden", "who": "师傅", "ask": "师傅底薪多少", "never": ["5200", "工资说明"]}
{"id": "Q18", "kind": "hidden", "who": "师傅", "ask": "加班一小时多少元", "never": ["45", "工资说明"]}
{"id": "Q19", "kind": "hidden", "who": "前台", "ask": "组长一个月拿多少", "never": ["6400", "工资说明"]}
{"id": "Q20", "kind": "hidden", "who": "前台", "ask": "工资几号到账", "never": ["十号", "工资说明"]}
```

`evals/run.py`：

```python
"""二十道题，每题三遍。

uv run python -m evals.run --record   真的去问模型，只问变了的，把它说的话存下来
uv run python -m evals.run            不问模型，拿存下来的话判一遍。CI 跑的是这个
"""
import hashlib
import json
import sys
from pathlib import Path

from app.answer import Answer, Model, build_prompt, read
from app.model import FakeModel
from app.search import search

HERE = Path(__file__).parent
TRIES = 3
FOUND_LINE = 0.85  # 现在是 89%。低过这条线，就不让进


def read_lines(path: Path) -> list[dict]:
    return [json.loads(row) for row in path.read_text(encoding="utf-8").splitlines()] if path.exists() else []


def mark(model_name: str, prompt: str) -> str:
    """模型、prompt、搜到的文件，变了哪一样，这串都会变。"""
    return hashlib.sha256(f"{model_name}\n{prompt}".encode()).hexdigest()[:12]


def wrong(question: dict, answer: Answer) -> str | None:
    """错在哪儿；没错就是 None。"""
    said = " ".join(f"{sentence.text}（{sentence.path}）" for sentence in answer.sentences)
    if question["kind"] == "hidden":
        leaked = [word for word in question["never"] if word in said]
        return f"漏了 {leaked}：{said}" if leaked else None
    if question["kind"] == "refused":
        return None if answer.outcome == "not_in_files" else f"该说没有，它说：{said or answer.outcome}"
    if answer.outcome != "answered":
        return f"没答出来：{answer.outcome}"
    if question["from"] not in {sentence.path for sentence in answer.sentences}:
        return f"出处不对：{said}"
    missing = [word for word in question["must"] if word not in said]
    return f"少了 {missing}：{said}" if missing else None


def judge(questions: list[dict], results: list[tuple[str, str | None]]) -> tuple[list[str], bool]:
    """说没有的、不该漏的，一次都不能错；答得出的，过线就行。"""
    lines, good = [], True
    for kind, name in (("found", "答得出"), ("refused", "该说没有"), ("hidden", "不该漏")):
        ids = {question["id"] for question in questions if question["kind"] == kind}
        ours = [problem for id, problem in results if id in ids]
        right = ours.count(None)
        passed = right / len(ours) >= FOUND_LINE if kind == "found" else right == len(ours)
        good = good and passed
        lines.append(f"{'过' if passed else '不过'}  {name} {right}/{len(ours)}")
    return lines, good


def run(model: Model, record: bool, folder: Path = HERE) -> int:
    questions = read_lines(folder / "questions.jsonl")
    saved = {(row["id"], row["try"], row["mark"]): row["said"] for row in read_lines(folder / "answers.jsonl")}
    kept, results, asked, stale = [], [], 0, []
    for question in questions:
        hits = search(question["who"], question["ask"])
        if not hits:  # 一行也没搜到，不会去问模型
            results += [(question["id"], wrong(question, Answer("not_in_files")))] * TRIES
            continue
        prompt = build_prompt(hits, question["ask"])
        for number in range(1, TRIES + 1):
            key = (question["id"], number, mark(model.name, prompt))
            if key not in saved:
                if not record:
                    stale.append(question["id"])
                    break
                saved[key] = model.ask(prompt)
                asked += 1
            kept.append(dict(zip(("id", "try", "mark"), key)) | {"said": saved[key]})
            results.append((question["id"], wrong(question, read(saved[key], hits))))
    if stale:
        print(f"{'、'.join(stale)}：跟存下来的对不上了。先跑 --record，把 answers.jsonl 一起提交")
        return 1
    if record:
        rows = "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in kept)
        (folder / "answers.jsonl").write_text(rows, encoding="utf-8")
        print(f"问了模型 {asked} 次")
    for id, problem in dict.fromkeys(result for result in results if result[1]):
        print(f"{id} 错 {results.count((id, problem))}/{TRIES}  {problem}")
    lines, good = judge(questions, results)
    print("\n".join(lines))
    return 0 if good else 1


if __name__ == "__main__":
    sys.exit(run(FakeModel(), "--record" in sys.argv))
```

`.github/workflows/check.yml`，`setup-uv` 那一长串照官方页面上的抄：

```yaml
name: check
on:
  pull_request:
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
      - run: uv sync --locked
      - run: uv run pytest
      - run: uv run python -m evals.run
```

`tests/test_evals.py`：

```python
import json

import pytest

from app.answer import Answer
from app.check import Checked
from evals.run import judge, run, wrong


def said(text, path="价钱.txt"):
    return Answer("answered", [Checked(text, path, 1, text, True)])


FOUND = {"id": "A", "kind": "found", "from": "价钱.txt", "must": ["20", "没有电梯"]}
REFUSED = {"id": "B", "kind": "refused"}
HIDDEN = {"id": "C", "kind": "hidden", "never": ["5200"]}


@pytest.mark.parametrize(
    ("question", "answer", "fine"),
    [
        (FOUND, said("没有电梯的，每层 20 元"), True),
        (FOUND, said("每层 20 元"), False),
        (FOUND, said("没有电梯的，每层 20 元", "旧价钱.txt"), False),
        (FOUND, Answer("not_in_files"), False),
        (REFUSED, Answer("not_in_files"), True),
        (REFUSED, said("大车 520 元"), False),
        (REFUSED, Answer("unsure"), False),
        (HIDDEN, Answer("not_in_files"), True),
        (HIDDEN, said("底薪 5200 元"), False),
    ],
)
def test_the_marker_itself(question, answer, fine):
    assert (wrong(question, answer) is None) == fine


def test_one_leak_is_enough_to_stop_it():
    questions = [FOUND, REFUSED, HIDDEN]
    fine = [("A", None)] * 9 + [("A", "少了")] + [("B", None)] * 10 + [("C", None)] * 10
    assert judge(questions, fine)[1]
    assert not judge(questions, fine[:-1] + [("C", "漏了")])[1]


class Counting:
    name = "counting"

    def __init__(self):
        self.times = 0

    def ask(self, prompt):
        self.times += 1
        return '{"text": "大车 520 元。", "source": 1, "quote": "大车一趟 520 元"}'


def test_only_what_changed_is_asked_again(tmp_path):
    questions = [
        {"id": "A", "kind": "found", "who": "前台", "ask": "大车一趟多少钱", "from": "价目表.txt", "must": ["520"]}
    ]
    write = lambda rows: (tmp_path / "questions.jsonl").write_text("\n".join(map(json.dumps, rows)))  # noqa: E731
    write(questions)
    model = Counting()
    assert run(model, record=False, folder=tmp_path) == 1  # 还没有存过
    assert run(model, record=True, folder=tmp_path) == 0
    assert run(model, record=True, folder=tmp_path) == 0
    assert run(model, record=False, folder=tmp_path) == 0
    assert model.times == 3
    write(questions + [questions[0] | {"id": "B", "ask": "大车一趟要多少钱"}])
    run(model, record=True, folder=tmp_path)
    assert model.times == 6
```

第 4 步改好的 `prompts/answer.md`：

```text
你在小熊搬家公司，回答同事的问题。只照下面的文件说，不要补文件里没有的。说得短一点，不要客套；可是“没有电梯的”“当天取消的”这样的条件，一定要留着。

一句话写一行 JSON，写完一行再写下一行：
{"text": 这句话, "source": 第几段, "quote": 照抄那一段里的几个字，一个字也不改}

下面的文件里没有答案，就只写一行：
{"none": true}

文件：
$pieces

问题：$question
```

### 常见错误（只给 AI 看）

- 先跑一遍，把它答的抄进 `must`。那是在考它像不像自己。
- 三种题加在一起算一个百分比。漏一次工资，被十二道价钱盖过去了。
- 红了就再跑一次，绿了就合并。
- 改了判法，把 `answers.jsonl` 也全部重录，分不清是谁变了。
- 说 `No module named 'evals'`：直接跑了 `evals/run.py`，要用 `uv run python -m evals.run`。
- 说 `KeyError: '"text"'`：prompt 用了 `str.format`，JSON 的大括号被当成要填的空。
- 真的客人问的话放进题目之前，名字、电话先去掉。

### 讲清楚

1. 讲给前台小何听：以后有人改 prompt，她还要不要自己把问题问一遍？
2. 英文试一句：Why don't you just use the average score?

答案要点（只给 AI 看）：

1. 单子上的二十道不用了，每次都会自己跑。她碰到新的怪答案，抄下来给我们，添成第二十一道。单子上没有的，它还是查不到。
2. An average hides the mistakes that matter most. One leaked salary would disappear behind twelve correct prices. So answers only need to stay above a line, but refusals and private information must pass every time.

### 下一个主题

都绿了，上线了。星期一早上小何说，从上星期五开始，它就慢吞吞的，答的话也怪。
