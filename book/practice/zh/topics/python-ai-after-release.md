---
name: 上线以后看什么，模型停了怎么办
line: 星期一早上，它转了一分钟，回了一片空白。记录上写着：200。
need: 写过 FastAPI 接口和 pytest，知道 token 要花钱
time: 约 75 分钟
out: 每次提问一行记录、一条退路，和一页出事时照着做的单子
where: docs-assistant
checked: 2026-12-30
---
## 讲解

河上有一条渡船。星期一早上，对岸站了二十来个人，等了快一个钟头，船没有来。

管渡口的老丁翻开本子。上面每天一行：渡船正常。

### 正常

它没有沉，没有漏水，写“正常”不算错。只是那二十来个人还在对岸。

程序的记录也常常这样。来了一次提问，回了一个 200，用了六十秒，给了一片空白。200 是说这一趟走完了，没说有没有把人送到。

所以要记的不只是走没走完，还有怎么收场的：答出来了，换别人答的，还是只给了原文。

### 三段路，哪一段慢

老丁换了个记法，一趟记三个数：

```python
trips = [
    {"上客": 4, "过河": 11, "靠岸": 3},
    {"上客": 16, "过河": 10, "靠岸": 3},
    {"上客": 18, "过河": 11, "靠岸": 4},
]
for trip in trips:
    slow = max(trip, key=trip.get)
    print(sum(trip.values()), "分钟，最久的是", slow, trip[slow])
```

打印出来：

```text
18 分钟，最久的是 过河 11
29 分钟，最久的是 上客 16
33 分钟，最久的是 上客 18
```

光看总数，他会去叫修马达的。拆开看，马达好好的，是上客。星期五刚换了新的检票机，一个人要刷两回。

拆得越细，看得越准，记的也越多，翻起来越费劲。先拆成会各自变慢的那几段就够了，搜一段，问模型一段。每趟再写一个编号，有人来抱怨，把编号报上来，一翻就到。

本子谁都能翻，所以不写船上坐了谁，过河去做什么。问的原话也一样，不往里抄。代价是查一句答错的话，要多绕一步。

### 两件事，凑在一起

上客是星期五慢的，每趟多十几分钟。星期一早上没有船，是另一回事，河上起了大雾。

大家说的是同一句：“从星期五开始就怪怪的。”顺着这句话去找一个原因，找到哪个都解释不完。把每天每小时排成一张表，换过东西的那一刻画一条线，两件事自己就分开了：一件从线那里开始，一直没好；一件只有那一个早上。

看表的时候，别只看平均。九个人等五分钟，一个人等一小时，平均下来十分钟出头，听着还行，可是打电话来的是那一个。所以还要看最慢的那几个等了多久。

### 一刻钟不来，坐小船

老丁在两岸各立了块牌子：等一刻钟不来，坐旁边的小船。小船也不开，往上游走两里，有桥。

小船慢，晃，一次坐六个。桥最远，得自己走，可是起雾也在。每条退路都差一点，差在哪儿要说明白，别让人上了小船，还以为自己坐的是渡船。

一刻钟是怎么定的？看人等得住多久。还得给小船留出时间，不能在渡船那里就把耐心用光。

坐小船的，走桥的，老丁也各记一笔。不然大家都过了河，本子上看着一切都好，没有人知道渡船其实停了三天。

不立这块牌子，会怎样？人越等越多，把码头站满了，连来寄信的也挤不进去。

### 先别等了

雾没散，每个来的人还是先在渡船那里等一刻钟，再去坐小船。

后来连着三拨人没等到，老丁就把渡船的旗子降了下来。看见没有旗，直接去坐小船。过半个钟头，他叫一条船出去看看，过得去，才把旗升回来，不用每拨人都去试。

代价是雾要是第五分钟就散了，大家还多坐了二十五分钟的小船。

中午雾散了，旗升起来，二十来个人里，还有四五个往上游走，说桥上能看见白鹭。

老丁在本子上写：渡船正常，上客 4 分钟。

## 主题 · 上线以后看什么，模型停了怎么办

### 开始前问

1. 你的项目现在要是慢了，你第一眼看哪里？
2. 上一次出事，是你先发现的，还是用的人先说的？
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是前台小何星期一开的：

```text
DOC-8  从上星期五开始，助手又慢又怪

星期五下午开始，每句都要多等一会儿。
今天早上更怪，转了一分钟，出来一片空白。后来又好了。
阿拓看了，说记录上全是 200，没有出错。

做完的样子：
- 说得出是一件事还是两件事，各从几点开始
- 以后一句话慢在哪一步、花了多少，查得到
- 最多等五秒；主模型不行，有别的能顶上，而且看得出是谁答的
- 有一页纸，出事的时候不是我也照着做得了
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `git --version`，有版本号就行。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-7` 留着；别的主题的数据库还开着的，到它的文件夹里照它 README 上“停掉”那一句敲，那句写明了停哪一套。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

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
2. uv run uvicorn --factory app.main:create_app
3. 另开一个终端：uv run ask.py 大车一趟多少钱

这一份是缩小的：搜索直接读文件，登录、谁能看、逐句核对都先拿掉了。
weather.txt 管假的主模型今天怎么样：ok 正常，slow 很慢，down 停了。改完马上算数，不用重开。
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["fastapi[standard]>=0.115"]

[dependency-groups]
dev = ["pytest>=8"]

[tool.pytest.ini_options]
pythonpath = ["."]
''')
put(".gitignore", r'''
__pycache__/
.venv/
.env
log/now.jsonl
''')
put("weather.txt", "ok\n")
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
put("files/发票和付款.txt", r'''
发票在搬完当天开，抬头要写对，开错了七天内可以换。
付款用现金、转账都行，搬完再付。
公司搬家可以月结，要先签单子。
''')
put("files/师傅手册.txt", r'''
出车前看一遍油、灯和绑带，签在出车单上。
加班要先跟组长说，时间写在当天的出车单上，不写的不算。
客人给的水可以喝，红包不收。
''')
put("app/__init__.py", "")
put("app/search.py", r'''
"""缩小的搜索：直接读文件，看哪几行和问题有一样的字。"""
from dataclasses import dataclass
from pathlib import Path

FILES = Path(__file__).parent.parent / "files"


@dataclass(frozen=True)
class Hit:
    path: str
    text: str


def pairs(text: str) -> set[str]:
    letters = "".join(c for c in text if c.isalnum())
    return {letters[i : i + 2] for i in range(len(letters) - 1)}


def search(question: str, limit: int = 4) -> list[Hit]:
    found = []
    for file in sorted(FILES.glob("*.txt")):
        for line in file.read_text(encoding="utf-8").splitlines():
            found.append((-len(pairs(line) & pairs(question)), file.name, line))
    return [Hit(name, line) for _, name, line in sorted(found)[:limit]]
''')
put("app/model.py", r'''
"""两个假的模型，不联网，不花钱。价钱是编的，每一百万个 token 几元。"""
import time
from dataclasses import dataclass
from pathlib import Path

from app.search import pairs

WEATHER = Path(__file__).parent.parent / "weather.txt"


class ModelError(Exception):
    """停了，或者等过了头。"""


@dataclass(frozen=True)
class Said:
    text: str
    tokens_in: int
    tokens_out: int


class FakeModel:
    def __init__(self, name: str, price_in: float, price_out: float, pause: float, follows_weather: bool = False):
        self.name, self.price_in, self.price_out = name, price_in, price_out
        self.pause, self.follows_weather = pause, follows_weather

    def ask(self, prompt: str, timeout: float = 60) -> Said:
        weather = WEATHER.read_text().strip() if self.follows_weather else "ok"
        if weather == "down":
            raise ModelError("停了")
        tokens_in = len(prompt)  # 真的不是这么数的，这里一个字当一个
        wait = 30.0 if weather == "slow" else self.pause + tokens_in * 0.002
        time.sleep(min(wait, timeout))
        if wait > timeout:
            raise ModelError("等过了头")
        body, question = prompt.rsplit("问题：", 1)
        lines = [line for line in body.splitlines() if line.startswith("【") and pairs(line) & pairs(question)]
        best = max(lines, key=lambda line: len(pairs(line) & pairs(question)), default="文件里没有。")
        return Said(best, tokens_in, len(best))


MAIN = FakeModel("big", price_in=20, price_out=100, pause=0.3, follows_weather=True)
SECOND = FakeModel("small", price_in=2, price_out=10, pause=0.2)
''')
put("ask.py", r'''
"""问一句，印出等了几秒。用法：uv run ask.py 大车一趟多少钱"""
import json
import sys
import time

import httpx

start = time.monotonic()
reply = httpx.post("http://127.0.0.1:8000/ask", json={"question": sys.argv[1]}, timeout=120)
print(f"{time.monotonic() - start:.1f} 秒  {reply.status_code}  {reply.headers.get('x-request-id', '')}")
print(json.dumps(reply.json(), ensure_ascii=False))
''')
commit("小何", "2026-12-24", "缩小的一份：搜索和两个假的模型", "第二个模型备着，还没有用上。")

put("app/main.py", r'''
import json
import time
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.model import MAIN, ModelError
from app.search import Hit, search

LOG = Path(__file__).parent.parent / "log" / "now.jsonl"


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=200)


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"【{hit.path}】{hit.text}" for hit in hits)
    return f"你在小熊搬家公司，回答同事的问题。只照下面的文件说。\n{pieces}\n\n问题：{question}"


def create_app(model=MAIN) -> FastAPI:
    app = FastAPI(title="问公司文件")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/ask")
    def ask(asked: Question) -> dict:
        start = time.perf_counter()
        prompt = build_prompt(search(asked.question, limit=100), asked.question)  # 全给它，准一点
        try:
            answer = model.ask(prompt).text
        except ModelError:
            answer = ""
        row = {
            "at": datetime.now().isoformat(timespec="seconds"),
            "id": uuid4().hex[:8],
            "ms": round((time.perf_counter() - start) * 1000),
            "status": 200,
            "answer_length": len(answer),
        }
        with LOG.open("a", encoding="utf-8") as file:
            file.write(json.dumps(row) + "\n")
        return {"answer": answer}

    return app
''')
commit("阿拓", "2026-12-25", "把文件全给它，准一点", "以前只给最像的四行，有时候漏。现在有多少给多少。")

put("log/last-week.jsonl", r'''
{"at": "2026-12-23T08:29", "id": "67164890", "version": "a9", "ms": 560, "status": 200, "answer_length": 20}
{"at": "2026-12-23T09:42", "id": "e6c08269", "version": "a9", "ms": 660, "status": 200, "answer_length": 16}
{"at": "2026-12-23T09:52", "id": "d45c39a3", "version": "a9", "ms": 641, "status": 200, "answer_length": 16}
{"at": "2026-12-23T10:48", "id": "b3bfcd5d", "version": "a9", "ms": 560, "status": 200, "answer_length": 24}
{"at": "2026-12-23T11:23", "id": "15ceb3a1", "version": "a9", "ms": 650, "status": 200, "answer_length": 15}
{"at": "2026-12-23T11:51", "id": "359b1548", "version": "a9", "ms": 612, "status": 200, "answer_length": 30}
{"at": "2026-12-23T12:35", "id": "6d16328f", "version": "a9", "ms": 622, "status": 200, "answer_length": 25}
{"at": "2026-12-23T13:15", "id": "4bb36ec8", "version": "a9", "ms": 705, "status": 200, "answer_length": 14}
{"at": "2026-12-23T13:33", "id": "8b80eb31", "version": "a9", "ms": 601, "status": 200, "answer_length": 30}
{"at": "2026-12-23T15:14", "id": "b37f5722", "version": "a9", "ms": 624, "status": 200, "answer_length": 14}
{"at": "2026-12-23T15:32", "id": "4f0cf267", "version": "a9", "ms": 576, "status": 200, "answer_length": 20}
{"at": "2026-12-23T16:02", "id": "e18692e2", "version": "a9", "ms": 580, "status": 200, "answer_length": 28}
{"at": "2026-12-23T16:26", "id": "a9b7e3ea", "version": "a9", "ms": 489, "status": 200, "answer_length": 17}
{"at": "2026-12-23T17:51", "id": "9b51c632", "version": "a9", "ms": 635, "status": 200, "answer_length": 18}
{"at": "2026-12-24T08:12", "id": "c3a90b68", "version": "a9", "ms": 655, "status": 200, "answer_length": 17}
{"at": "2026-12-24T09:02", "id": "a9c85101", "version": "a9", "ms": 654, "status": 200, "answer_length": 16}
{"at": "2026-12-24T09:06", "id": "a5ddc167", "version": "a9", "ms": 628, "status": 200, "answer_length": 28}
{"at": "2026-12-24T10:42", "id": "1dc35c7f", "version": "a9", "ms": 629, "status": 200, "answer_length": 26}
{"at": "2026-12-24T11:01", "id": "573e304f", "version": "a9", "ms": 703, "status": 200, "answer_length": 18}
{"at": "2026-12-24T11:03", "id": "2c066807", "version": "a9", "ms": 564, "status": 200, "answer_length": 15}
{"at": "2026-12-24T11:08", "id": "11e9e991", "version": "a9", "ms": 564, "status": 200, "answer_length": 27}
{"at": "2026-12-24T11:17", "id": "e4373a7d", "version": "a9", "ms": 664, "status": 200, "answer_length": 23}
{"at": "2026-12-24T13:27", "id": "278e96b5", "version": "a9", "ms": 596, "status": 200, "answer_length": 21}
{"at": "2026-12-24T13:29", "id": "0d098010", "version": "a9", "ms": 525, "status": 200, "answer_length": 21}
{"at": "2026-12-24T13:53", "id": "91b23a19", "version": "a9", "ms": 614, "status": 200, "answer_length": 19}
{"at": "2026-12-24T15:32", "id": "90591fc7", "version": "a9", "ms": 605, "status": 200, "answer_length": 29}
{"at": "2026-12-24T16:33", "id": "9abccb10", "version": "a9", "ms": 550, "status": 200, "answer_length": 30}
{"at": "2026-12-24T17:07", "id": "d5ef05de", "version": "a9", "ms": 617, "status": 200, "answer_length": 25}
{"at": "2026-12-25T08:18", "id": "fb52b88f", "version": "a9", "ms": 520, "status": 200, "answer_length": 24}
{"at": "2026-12-25T08:28", "id": "3abc3643", "version": "a9", "ms": 651, "status": 200, "answer_length": 14}
{"at": "2026-12-25T09:31", "id": "fd1ea52b", "version": "a9", "ms": 555, "status": 200, "answer_length": 22}
{"at": "2026-12-25T09:39", "id": "44c35d3d", "version": "a9", "ms": 642, "status": 200, "answer_length": 23}
{"at": "2026-12-25T09:50", "id": "63501249", "version": "a9", "ms": 552, "status": 200, "answer_length": 17}
{"at": "2026-12-25T11:18", "id": "ba605d46", "version": "a9", "ms": 572, "status": 200, "answer_length": 30}
{"at": "2026-12-25T11:31", "id": "eb2d0109", "version": "a9", "ms": 727, "status": 200, "answer_length": 25}
{"at": "2026-12-25T11:31", "id": "44d31236", "version": "a9", "ms": 651, "status": 200, "answer_length": 16}
{"at": "2026-12-25T11:40", "id": "be85a881", "version": "a9", "ms": 534, "status": 200, "answer_length": 23}
{"at": "2026-12-25T11:52", "id": "5e315843", "version": "a9", "ms": 647, "status": 200, "answer_length": 20}
{"at": "2026-12-25T13:33", "id": "d880e283", "version": "a9", "ms": 583, "status": 200, "answer_length": 25}
{"at": "2026-12-25T14:15", "id": "753b3ceb", "version": "a9", "ms": 577, "status": 200, "answer_length": 25}
{"at": "2026-12-25T16:24", "id": "a5b3998b", "version": "b7", "ms": 1336, "status": 200, "answer_length": 30}
{"at": "2026-12-25T17:37", "id": "ac4fc879", "version": "b7", "ms": 1345, "status": 200, "answer_length": 25}
{"at": "2026-12-28T08:09", "id": "de7308e4", "version": "b7", "ms": 1229, "status": 200, "answer_length": 15}
{"at": "2026-12-28T08:20", "id": "b2eddc7c", "version": "b7", "ms": 1259, "status": 200, "answer_length": 26}
{"at": "2026-12-28T08:41", "id": "686705f6", "version": "b7", "ms": 60018, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:44", "id": "70bf13e2", "version": "b7", "ms": 60015, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:48", "id": "03b488a9", "version": "b7", "ms": 1307, "status": 200, "answer_length": 18}
{"at": "2026-12-28T08:52", "id": "9d1f9145", "version": "b7", "ms": 60033, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:58", "id": "b5c42aca", "version": "b7", "ms": 60031, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:03", "id": "2ffdcd21", "version": "b7", "ms": 60028, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:10", "id": "d67c8ebe", "version": "b7", "ms": 60022, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:11", "id": "83090103", "version": "b7", "ms": 60036, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:25", "id": "79d118af", "version": "b7", "ms": 60018, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:36", "id": "64e215fc", "version": "b7", "ms": 60023, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:50", "id": "d7770067", "version": "b7", "ms": 1340, "status": 200, "answer_length": 18}
{"at": "2026-12-28T10:10", "id": "e4bf995f", "version": "b7", "ms": 1153, "status": 200, "answer_length": 22}
{"at": "2026-12-28T10:27", "id": "38fc891b", "version": "b7", "ms": 1306, "status": 200, "answer_length": 31}
{"at": "2026-12-28T10:41", "id": "ca4f12bf", "version": "b7", "ms": 1214, "status": 200, "answer_length": 25}
{"at": "2026-12-28T10:49", "id": "2305a9b0", "version": "b7", "ms": 1252, "status": 200, "answer_length": 15}
{"at": "2026-12-28T11:18", "id": "59199590", "version": "b7", "ms": 1304, "status": 200, "answer_length": 16}
{"at": "2026-12-28T12:56", "id": "7a98839e", "version": "b7", "ms": 1198, "status": 200, "answer_length": 21}
{"at": "2026-12-28T12:59", "id": "32ecef2a", "version": "b7", "ms": 1288, "status": 200, "answer_length": 19}
{"at": "2026-12-28T15:29", "id": "10e3a699", "version": "b7", "ms": 1398, "status": 200, "answer_length": 16}
{"at": "2026-12-28T16:50", "id": "a3bcc8a5", "version": "b7", "ms": 1300, "status": 200, "answer_length": 31}
{"at": "2026-12-28T17:12", "id": "164891df", "version": "b7", "ms": 1284, "status": 200, "answer_length": 22}
{"at": "2026-12-28T17:45", "id": "39b36ed1", "version": "b7", "ms": 1500, "status": 200, "answer_length": 18}
''')
commit("小何", "2026-12-28", "上个星期的记录，从机器上拷下来的")

(root / "tests").mkdir()
git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

运行 `uv run make_docs_assistant.py`，再 `cd docs-assistant`，敲 `uv sync`。第一次要联网装 FastAPI，不花钱。

这一份是缩小的：搜索直接读文件，登录和逐句核对先拿掉了。有两个假的模型，大的 `big`，小的 `small`，价钱是编的。`weather.txt` 里写着大的今天怎么样：`ok` 正常，`slow` 要三十秒，`down` 停了，改完存好就算数，不用重开服务。`log/last-week.jsonl` 是上星期的记录，也是编的。

### 跳过小题

1. （第 1 步）记录上全是 200，怎么还会有人看到空白？
2. （第 4 步）主模型慢，为什么连 `/health` 也会没有回应？
3. （第 4 步）主模型停了，为什么不多试几次再换？

### 学完能做到

- 从一份粗的记录里，把同时发生的两件事分开。
- 让每次提问留下一行：每步多久、花了多少、怎么收场，不留原话。
- 给模型定好等多久、换谁、歇多久，说得出每个数是怎么来的。

### 不讲

OpenTelemetry 和现成的追踪平台（看“记下每一步：调用追踪”）、重试怎么写（看“超时、限流和重试”）、发警报到手机上、几台机器合起来看。

### 依据

[OpenTelemetry：什么是追踪](https://opentelemetry.io/docs/concepts/signals/traces/)、[Google SRE：监控](https://sre.google/sre-book/monitoring-distributed-systems/)、[Azure：断路器](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)、[FastAPI：def 和 async def](https://fastapi.tiangolo.com/async/)、[Starlette：线程池](https://starlette.dev/threadpool/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `report.py`，把上星期的记录按小时、按版本排成一张表 | 指着表说：哪一件从几点开始、一直没好，哪一件只有一个早上；还写得出这份记录回答不了的两个问题 |
| 2 | 开分支 `doc-8-trace`；写 `app/trace.py`，每次提问一行，分步记 | 问一句，记录里看得到搜了多久、模型多久、用了多少 token；里面没有问题的原话 |
| 3 | 修星期五那件：拿两行记录，比改之前和改之后 | 说得出每句快了几成、省了几成，也说得出少给了几行，可能会漏什么 |
| 4 | 写 `app/fallback.py`：最多等几秒，换小的，再不行给原文；连着错三次就先歇着 | `ok`、`slow`、`down` 各试一遍，都在五秒里回来；连问四句 `slow`，第四句不用再等 |
| 5 | 写测试和一页 `RUNBOOK.md`；写 PR 描述，回阿拓的一条评论 | 测试全绿；找一个没看过代码的人，照着那一页，说得出现在该做什么 |

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：先别看代码，只有记录。小何说“从星期五开始”，先当成线索，不当成答案。
- 每行有：几点、编号、版本、多少毫秒、状态、回答有多长。
- 提示：① 按“哪天几点”和版本分组，数几次、中间那位、第 95 位。 ② 第 95 位：从小到大排好，`math.ceil(个数 * 0.95) - 1`。 ③ 一小时只有两三次的，第 95 位就是最慢的那次，别太当真。 ④ `answer_length` 是 0 的，单独数一数。
- 该看到的：星期五下午，14:15 到 16:24 之间，版本从 `a9` 变成 `b7`，中间那位从六百毫秒上下变成一千三上下，一直到星期一都这样；星期一早上八点半到十点前，有九次六万毫秒，回答长度是 0，后来自己好了。
- 过关前问：这份记录回答不了什么？
- 参考答案：慢在搜索还是慢在模型；空白那几次是等过了头，还是停了；多花了多少钱；编号没有给小何，她报不出是哪一次。

**第 2 步**
- 先讲：请他先写出，出事那天早上，他最想在记录里看到哪几样。
- 提示：① 一次提问一行 JSON，里面一个 `steps`。 ② `step` 写成 `with` 能用的样子（`@contextmanager`），做完、出错都记一笔，用 `finally`，错照样往外抛。 ③ 花了多少，是输入输出的 token 各乘各的价钱，再除一百万；价钱会变，写明是哪天查的。 ④ 编号放进回答里，也放进 `X-Request-Id`。
- 必讲：原话记不记，有得选。记，答错了一翻就看到；代价是客人的名字、同事请病假的事，都进了一份很多人能翻的文件。这里只记有多长。要留原话，另外存一份，写明谁能看、几天删。
- 我们自己写错的，也要留一行，收场写 `broken`，不然最糟的那几次刚好没有记录。
- 版本从哪儿来：开的时候给，`APP_VERSION=b8 uv run uvicorn …`，没给就写 `dev`。Windows 上先 `$env:APP_VERSION="b8"`。
- 现成的平台能画图、能跨好几个服务串起来，代价是多一样要管、要付钱，数据也去了别人那里。一个服务，一天几十句，先记文件就够。
- 过关前问：模型等过了头，这一次花了多少？
- 参考答案：不知道。我们不等了，那边可能还在写，也可能照样算钱。所以记录里只算收到了的，月底要和账单对一对。

**第 3 步**
- 先讲：`git log` 里找星期五那次，念出阿拓写的理由。
- 该看到的：`limit=100` 把所有文件都给了它，五百来个字；四行只要一百六十来个字。改回来，从 1.3 秒变成 0.6 秒上下，钱差不多省一半。
- 提示：同一句话，改之前问三次，改之后问三次，拿记录里的 `tokens_in`、`ms`、`cost` 比。
- 不能只说“退回去”。阿拓改它是有原因的：四行有时候漏。漏没漏，要用第 7 个主题那二十道题去量，才定得下是四行、八行还是全给。把这句写进 PR。
- 过关前问：文件要是只有这么二十行，全给它，真的不行吗？
- 参考答案：行，多半秒，多几分钱，换少漏几句，说得通。文件多到几百份，就给不起了。阿拓没错在改，错在没有量。

**第 4 步**
- 先讲：把 `weather.txt` 改成 `slow`，问一句，等着。三十秒里想一想，前台的客人在做什么。
- 必讲顺序：先定总共等几秒，再分给每一个。五秒是人等得住的，主模型最多三秒，剩下的给小的。每个都给五秒，加起来就是十秒。
- 提示：① 两个都不行，把搜到的几行原文给他，说明白“现在答不了”，不要装成回答。 ② 回答里带上是谁答的，`how`：`big`、`small`、`search`。 ③ 连着错三次，歇三十秒；到点只放一个去试，好了才全放。 ④ 很多人同时问，数错几次的那个数要加锁。 ⑤ 钟从外面交进来，测试才不用真的等三十秒。
- 这里不先重试：碰巧一次的错，重试有用；慢的时候再试一次，是让人再等三秒，也给那边添乱。有第二个模型，就把时间留给它。
- 为什么 `/health` 也会没回应：用 `def` 写的接口，在一个线程池里跑，一般是四十个。四十个人都在等三十秒，第四十一个，连问一句“你还开着吗”也要排队。管机器的看 `/health` 不回，还会把它重启。我们用四十五个人同时问试过，六秒也没等到。定好等几秒，就松开了。
- 真的模型，“等几秒”要看清说的是什么：有的包，几秒没有收到新的字才算，一直慢慢吐字的，能拖很久。
- 换小的，答得可能差一点。它也要先考过那二十道题，才能放在这里。还有，两个模型是同一家的，那家整个停了，就一起停；换一家，多一份账单，多一家看得到公司文件。
- 过关前问：都只剩原文了，状态码给 200 还是 503？
- 参考答案：都说得通。这里给 200，因为原文前台用得上。代价是光看状态码看不出来，所以看表的时候要看 `how`。

**第 5 步**
- 先讲：测试里的模型，想让它坏就坏，还记下别人给了它几秒。不要真的去睡三秒。
- 至少七件：一句一行，步骤对得上；记录里没有原话；大的坏了小的顶上，写着为什么；两个都坏，给原文；加起来不超过总数；连错三次就不再找它；到点只放一个去试；我们自己写错的也有一行。
- `RUNBOOK.md` 只写一页：看到什么、去哪儿看、先做什么、什么时候叫人。先写止住的办法，再写怎么查。退回上一版的命令，要自己真的敲过一次才写进去。
- 什么时候叫人，也要定：换成了小的，不用半夜叫；原文和 `broken` 加起来，十分钟里超过两成，叫。叫得太多，后来就没有人看了。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“SDK 自己就会重试两次，超时设成十秒，不就完了？又是换模型，又是歇着，才几个人用。”
- 他说得对了一半：人少，先不写“歇着”那一段也行，三十来行，少一样要懂的东西。不对的是那个数：十秒，加上两次重试，最坏要等三十秒，还是一片空白。最少要有两样：总共等几秒，和最后给人看什么。请他自己定“歇着”留不留，写明什么时候再加。
- 你扮阿拓，听到“三个十秒”就点头。

### 跳过小题的答案（只给 AI 看）

1. 代码接住了模型的错，回了一个空的，还是照 200 走完的。200 说的是走完了，不是答出来了。
2. 接口都在等模型，把线程占满了，问 `/health` 的也要排队。
3. 每多试一次，人就多等一次。连错三次多半不是碰巧，把时间留给第二个。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`report.py`：

```python
"""把记录按小时、按版本排成一张表。用法：uv run report.py log/now.jsonl"""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path


def at(values: list[float], percent: int) -> float:
    """第百分之几位。95 就是一百个人里，第 95 慢的那个。"""
    ordered = sorted(values)
    return ordered[math.ceil(len(ordered) * percent / 100) - 1]


def table(rows: list[dict]) -> list[str]:
    groups = defaultdict(list)
    for row in rows:
        groups[row["at"][5:13], row.get("version", "")].append(row)
    lines = ["哪天几点  版本   几次    中间    第95位  谁答的  一共花了"]
    for (hour, version), ours in sorted(groups.items()):
        times = [row["ms"] for row in ours]
        how = Counter(row.get("how", "空的" if row.get("answer_length") == 0 else "没记") for row in ours)
        who = " ".join(f"{name}:{count}" for name, count in how.most_common())
        cost = sum(row.get("cost", 0) for row in ours)
        lines.append(f"{hour}  {version:5}{len(ours):4}{at(times, 50):8.0f}{at(times, 95):8.0f}  {who}  {cost:.4f}")
    return lines


if __name__ == "__main__":
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    print("\n".join(table([json.loads(row) for row in text.splitlines()])))
```

`app/trace.py`：

```python
"""一次提问记一行：走了哪几步，每步多久，用了多少，最后怎么收场。"""
import json
import os
import time
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from uuid import uuid4

LOG = Path(__file__).parent.parent / "log" / "now.jsonl"
VERSION = os.environ.get("APP_VERSION", "dev")


class Trace:
    def __init__(self, question: str, log: Path = LOG):
        self.log = log
        self.start = time.perf_counter()
        # 不记原话，只记多长。要看原话，另外存，另外定谁能看、存几天
        self.row = {
            "at": datetime.now().isoformat(timespec="seconds"),
            "id": uuid4().hex[:8],
            "version": VERSION,
            "question_length": len(question),
            "steps": [],
            "cost": 0.0,
        }

    @property
    def id(self) -> str:
        return self.row["id"]

    @contextmanager
    def step(self, name: str) -> Iterator[dict]:
        """里面的事做完了记一笔，出错了也记一笔，错照样往外抛。"""
        note = {"name": name, "ok": True}
        start = time.perf_counter()
        try:
            yield note
        except Exception as error:
            note |= {"ok": False, "error": str(error) or type(error).__name__}
            raise
        finally:
            note["ms"] = round((time.perf_counter() - start) * 1000)
            self.row["steps"].append(note)

    def finish(self, how: str) -> None:
        self.row |= {"how": how, "ms": round((time.perf_counter() - self.start) * 1000)}
        with self.log.open("a", encoding="utf-8") as file:
            file.write(json.dumps(self.row, ensure_ascii=False) + "\n")
```

`app/fallback.py`：

```python
"""主模型不行，换小的；都不行，把搜到的原文给他。总共只等这么久。"""
import threading
import time

from app.model import ModelError, Said
from app.trace import Trace

TOTAL = 5.0  # 前台等得住的秒数
FIRST = 3.0  # 主模型最多用掉这么多，剩下的留给第二个


class Resting:
    """连着错三次，就先不找它了，歇 30 秒。到点放一个人去试，好了才全放。"""

    def __init__(self, after: int = 3, seconds: float = 30, clock=time.monotonic):
        self.after, self.seconds, self.clock = after, seconds, clock
        self.wrong, self.until = 0, 0.0
        self.lock = threading.Lock()  # 很多人同时在问

    def may_try(self) -> bool:
        with self.lock:
            if self.wrong < self.after:
                return True
            if self.clock() < self.until:
                return False
            self.until = self.clock() + self.seconds  # 我去试，别人再等一轮
            return True

    def worked(self) -> None:
        with self.lock:
            self.wrong = 0

    def failed(self) -> None:
        with self.lock:
            self.wrong += 1
            if self.wrong >= self.after:
                self.until = self.clock() + self.seconds


def ask_one(model, prompt: str, timeout: float, trace: Trace) -> Said:
    with trace.step(model.name) as note:
        said = model.ask(prompt, timeout=timeout)
        cost = (said.tokens_in * model.price_in + said.tokens_out * model.price_out) / 1_000_000
        note |= {"tokens_in": said.tokens_in, "tokens_out": said.tokens_out, "cost": round(cost, 6)}
        trace.row["cost"] = round(trace.row["cost"] + cost, 6)
        return said


def ask_with_fallback(first, second, prompt: str, trace: Trace, resting: Resting) -> tuple[str, str] | None:
    """返回回答，和是谁答的。两个都不行，返回 None。"""
    start = time.monotonic()
    if resting.may_try():
        try:
            said = ask_one(first, prompt, FIRST, trace)
        except ModelError:
            resting.failed()
        else:
            resting.worked()
            return said.text, first.name
    try:
        left = TOTAL - (time.monotonic() - start)
        return ask_one(second, prompt, left, trace).text, second.name
    except ModelError:
        return None
```

`app/main.py`：

```python
from fastapi import FastAPI, Response
from pydantic import BaseModel, Field

from app.fallback import Resting, ask_with_fallback
from app.model import MAIN, SECOND
from app.search import Hit, search
from app.trace import LOG, Trace


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=200)


class Answer(BaseModel):
    answer: str
    how: str  # 哪个模型答的；search 是没人答，只有原文
    id: str  # 报问题的时候，把这个给我们


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"【{hit.path}】{hit.text}" for hit in hits)
    return f"你在小熊搬家公司，回答同事的问题。只照下面的文件说。\n{pieces}\n\n问题：{question}"


def create_app(first=MAIN, second=SECOND, log=LOG) -> FastAPI:
    app = FastAPI(title="问公司文件")
    resting = Resting()

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/ask")
    def ask(asked: Question, response: Response) -> Answer:
        trace = Trace(asked.question, log)
        how = "broken"  # 中间出了没想到的错，这一行也要留下
        try:
            with trace.step("search") as note:
                hits = search(asked.question)
                note["found"] = len(hits)
            done = ask_with_fallback(first, second, build_prompt(hits, asked.question), trace, resting)
            if done:
                answer, how = done
            else:
                lines = "\n".join(f"{hit.path}：{hit.text}" for hit in hits)
                answer, how = f"现在答不了。这几行是搜到的原文，请自己看一下：\n{lines}", "search"
        finally:
            trace.finish(how)
        response.headers["X-Request-Id"] = trace.id
        return Answer(answer=answer, how=how, id=trace.id)

    return app
```

`tests/test_fallback.py`：

```python
import json

import pytest
from fastapi.testclient import TestClient

from app.fallback import FIRST, TOTAL, Resting
from app.main import create_app
from app.model import ModelError, Said


class Double:
    """想让它好就好，想让它坏就坏，记得别人给了它几秒。"""

    price_in, price_out = 20, 100

    def __init__(self, name, broken=False):
        self.name, self.broken, self.timeouts = name, broken, []

    def ask(self, prompt, timeout):
        self.timeouts.append(timeout)
        if self.broken:
            raise ModelError("停了")
        return Said("大车 520 元", tokens_in=1000, tokens_out=10)


@pytest.fixture
def ask(tmp_path):
    def go(first, second, times=1):
        client = TestClient(create_app(first, second, tmp_path / "log.jsonl"))
        replies = [client.post("/ask", json={"question": "大车一趟多少钱"}) for _ in range(times)]
        rows = [json.loads(row) for row in (tmp_path / "log.jsonl").read_text(encoding="utf-8").splitlines()]
        return replies, rows

    return go


def test_one_question_one_line(ask):
    [reply], [row] = ask(Double("big"), Double("small"))
    assert [step["name"] for step in row["steps"]] == ["search", "big"]
    assert row["how"] == "big" and row["cost"] == 0.021
    assert row["id"] == reply.headers["x-request-id"] == reply.json()["id"]


def test_the_question_itself_is_not_in_the_log(ask):
    _, [row] = ask(Double("big"), Double("small"))
    assert "大车" not in json.dumps(row, ensure_ascii=False)


def test_the_second_one_steps_in_and_the_line_says_why(ask):
    [reply], [row] = ask(Double("big", broken=True), Double("small"))
    assert reply.json()["how"] == "small"
    assert [(step["name"], step["ok"]) for step in row["steps"]] == [("search", True), ("big", False), ("small", True)]


def test_both_down_still_gives_the_lines_it_found(ask):
    [reply], [row] = ask(Double("big", broken=True), Double("small", broken=True))
    assert reply.json()["how"] == row["how"] == "search"
    assert "520" in reply.json()["answer"]


def test_nobody_waits_longer_than_the_total(ask):
    big, small = Double("big", broken=True), Double("small")
    ask(big, small)
    assert big.timeouts == [FIRST]
    assert TOTAL - FIRST <= small.timeouts[0] <= TOTAL


def test_after_three_in_a_row_it_is_left_alone(ask):
    big = Double("big", broken=True)
    replies, _ = ask(big, Double("small"), times=10)
    assert len(big.timeouts) == 3
    assert {reply.json()["how"] for reply in replies} == {"small"}


def test_resting_lets_one_through_then_everyone():
    now = [0.0]
    resting = Resting(after=3, seconds=30, clock=lambda: now[0])
    for _ in range(3):
        assert resting.may_try()
        resting.failed()
    assert not resting.may_try()
    now[0] = 31
    assert [resting.may_try(), resting.may_try()] == [True, False]
    resting.worked()
    assert [resting.may_try(), resting.may_try()] == [True, True]


def test_a_mistake_of_our_own_leaves_a_line_too(tmp_path):
    class Wrong(Double):
        def ask(self, prompt, timeout):
            raise KeyError("我们自己写错的")

    client = TestClient(create_app(Wrong("big"), Double("small"), tmp_path / "log.jsonl"), raise_server_exceptions=False)
    assert client.post("/ask", json={"question": "大车"}).status_code == 500
    assert json.loads((tmp_path / "log.jsonl").read_text())["how"] == "broken"
```

`RUNBOOK.md`：

```markdown
# 助手不对劲，先看这一页

**先问一句：** 从几点开始？有没有编号（回答下面那八个字母和数字）？

| 看到的 | 去哪儿看 | 先做什么 |
| --- | --- | --- |
| 慢，还答得出 | `uv run report.py log/now.jsonl`，看是哪个版本开始的 | 跟一次更新对得上，就退回上一版，再慢慢查 |
| 很多 `small` | 同一张表；再看 `big` 那一步写的错 | 主模型停了，已经自动换了。去那家的状态页看一眼，不用半夜起来 |
| 很多 `search` | 同上 | 两个都不行。告诉前台：先看原文，急的打给组长 |
| `broken` | 按编号找那一行 | 我们自己的错。退回上一版 |
| 只有一句答错 | 按编号找那一行 | 不是停了。抄下来，添进二十道题 |

**什么时候叫人：** 十分钟里，`search` 和 `broken` 加起来超过两成。只是换成 `small`，白天再说。

**退回上一版：** （写上你们自己的命令，写完照着做一次）

**最后一次照着这页练过：** （日期，谁）
```

### 常见错误（只给 AI 看）

- 找到星期五那次更新，就说破案了。它解释不了星期一那九次六十秒。
- 只记平均。九次六十秒，摊进一整天，看着只是“有点慢”。
- `except Exception` 接住一切，换小的顶上。自己代码写错了，也被当成模型停了，一直没人知道。
- 换成了小的，不说。前台觉得它今天笨了，来报的是“答得怪”。
- 超时设了，重试也开着，两样乘起来才是真的要等多久。
- 改了 `weather.txt`，忘了改回 `ok`。
- 说 `Address already in use`：别的主题的服务还开着，先停掉。

### 讲清楚

1. 讲给前台小何听：下次它慢了、怪了，她要告诉你哪两样？
2. 英文试一句：What happens to your users when the model provider goes down?

答案要点（只给 AI 看）：

1. 大概几点，还有回答下面那八个字母和数字。有了编号，一翻就看得到那一次慢在哪一步、是谁答的，不用再把话重说一遍。
2. We wait at most three seconds, then a smaller model answers. If that fails too, they see the lines we found in the files, clearly marked. Nobody waits more than about five seconds, and every reply says who answered it.

### 下一个主题

这一组做完了。把八个分支的 PR 描述放在一起念一遍，挑一张讲给没做过的人听：票是谁开的，你选了什么，放弃了什么。
