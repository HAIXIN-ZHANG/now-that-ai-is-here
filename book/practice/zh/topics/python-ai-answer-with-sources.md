---
name: 答得出，也指得出是哪一份
line: 它说可以刷卡，下面还列了出处。客人把卡递过来了。
need: 写过 FastAPI 的流式接口和 pytest，知道 RAG 是先找再答
time: 约 70 分钟
out: 一句一句核过才往外说的回答，每句都翻得到原文
where: docs-assistant
checked: 2026-12-30
---
## 讲解

外公说，剩菜不能吃，电视上说的。

外婆把筷子放下来：“哪个台？”

“中央台。还有省台。楼下老周也说了。”

三个出处，一个比一个响亮。外婆还是把那碗红烧肉热了，端上来。

### 哪个台，几点

一口气报三个，跟没报一样。你没法去翻，就只能信，或者不信。

很多助手的“来源”就是这么列的：搜的时候翻过哪几份，全写在下面。它答的那句话到底出自哪一份，没说。有时候哪一份也不是，它自己编的，来源照样列得整整齐齐。这比不写来源还麻烦，因为看着像查过了。

有用的出处，要跟着每一句话走，小到能一眼看完：哪一份，第几行，原文是什么。

### 翻得到那几个字

外婆有个本子，外公看电视，她就在旁边记。所以她真的会去翻。

```python
notebook = {
    "中央台 7:30": "剩菜当天放冰箱，第二天热透了再吃。",
    "省台 9:00": "核桃一天吃两三个就好。",
}


def on_tv(where, words):
    return words in notebook.get(where, "")


print("剩菜不能吃：", on_tv("中央台 7:30", "剩菜不能吃"))
print("一天两三个：", on_tv("省台 9:00", "一天吃两三个"))
print("喝醋治感冒：", on_tv("省台 21:00", "喝醋治感冒"))
```

打印出来：

```text
剩菜不能吃： False
一天两三个： True
喝醋治感冒： False
```

第一句，那个台、那个钟点真有，话不是那么说的。第三句，那个钟点她根本没开电视。

让模型每说一句，就写上是第几段，再照抄那一段里的几个字。照抄的字，代码翻得到就是有，翻不到就是没有，不用再请一个模型来判。不花钱，也不会今天说有、明天说没有。

外公也得多费点口舌，每句话都要把原话再念一遍。模型写字是按字收钱的，照抄的那几个字也算，回答会慢一点、贵一点。所以只抄几个字，够翻得到就行，不用整段搬过来。

### 抄对了，也可能说错

代码只认得字。原文是“第二天热透了再吃”，外公抄对了这一句，转头讲成“第二天才能吃”，本子上照样翻得到。

数字可以多看一眼：他说出来的数，原文里有没有。没有，不一定错。每层二十，五楼加八十，八十是算出来的，算得对。七天讲成三十天，三十也不在原文里，那是错的。代码分不出这两种，把两种都扔掉，会扔掉有用的；都放过去，会放过错的。我选留着，旁边注一句“这个数原文里没有”，把原文也摆出来，让人自己看一眼。

意思对不对，就要靠另外的办法，拿一组题目去考它。

### 等他说完，还是边说边对

等外公整段说完，外婆再一起对，最稳，可是桌上的人得干等。他说一个字就传一个字，快是快，等她翻完本子说“没这回事”，大家已经把菜倒了。说出去的话收不回来。

中间的办法是一句一句来：他说完一句，她对一句，对上了才点头。每句晚一点点，不会倒错菜。

### 没说过，和没开电视

问他吃蘑菇的事，外公想了想，说，电视上没讲过。这是个好回答，省得你再去找。

要是那天停电呢？他也没听见。可是“停电了，不知道”和“没讲过”，差得远。没讲过，你可以去问医生；停电了，过一会儿再问他就行。

还有一种：他说好像讲过，怎么讲的记不清了。这时候别替他编，也别说没有。外婆会把本子翻到那几页，推过来，你自己看。

讲到一半停电，更要说一声。话断在“这个可以吃”，后面也许是“但是”。

红烧肉吃完了。外婆翻了翻本子，说，中央台说了，要热透。

外公说，我就说嘛。

## 主题 · 答得出，也指得出是哪一份

### 开始前问

1. 用过会列出处的 AI 吗？你点开过几次？
2. 如果一个数是模型自己算出来的，你想让它藏起来，还是照样说、注一句？
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是前台小何开的：

```text
DOC-4  我没法照它的话回客人

它说可以刷卡，满 500 免手续费，下面还写着来源：发票和付款。
客人卡都拿出来了。我翻了那份文件，一个字也没提刷卡。
还有一回它什么也没说，一片空白。我不知道是没有，还是坏了。

做完的样子：
- 每一句都看得到是哪份文件、第几行、原文怎么写
- 文件里翻不到的话，不要说出来
- 文件里没有，就说没有；坏了，就说坏了；两样看得出来
- 不用等整段写完才看到第一句
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `git --version`，有版本号就行。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-3` 留着；它的数据库还开着的，在里面照它 README 上“停掉”那一句敲，那句写明了停哪一套。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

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
2. cp .env.example .env
3. uv run uvicorn --factory app.main:create_app --reload
4. 另开一个终端：uv run look.py 大车一趟多少钱

这一份是缩小的：搜索直接读 files 文件夹，不用数据库；登录和谁能看先拿掉了。
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi[standard]>=0.135",
    "pydantic-settings>=2.6",
]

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
put(".env.example", r'''
MODEL=fake
FILES_DIR=files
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
put("files/发票和付款.txt", r'''
发票在搬完当天开，抬头要写对，开错了七天内可以换。
付款用现金、转账都行，搬完再付。
公司搬家可以月结，要先签单子。
''')
put("app/__init__.py", "")
put("app/settings.py", r'''
from typing import Literal, Self

from pydantic import DirectoryPath, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # hide_input_in_errors：报错里不带填进来的值，名字拼错的密钥就不会跟着印出来
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    model: Literal["fake", "real"]
    model_key: SecretStr | None = None
    files_dir: DirectoryPath

    @model_validator(mode="after")
    def check(self) -> Self:
        if self.model == "real" and not self.model_key:
            raise ValueError("MODEL=real 的时候，要有 MODEL_KEY")
        if not any(self.files_dir.glob("*.txt")):
            raise ValueError(f"FILES_DIR 里一份 .txt 也没有：{self.files_dir.resolve()}")
        return self


def load_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as error:
        raise SystemExit(f"设置不对，先不开。\n{error}") from None
''')
put("app/search.py", r'''
"""缩小的搜索：直接读文件，看哪几行和问题有一样的字。"""
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Hit:
    path: str
    line: int
    text: str


def pairs(text: str) -> set[str]:
    letters = "".join(c for c in text if c.isalnum())
    return {letters[i : i + 2] for i in range(len(letters) - 1)}


def search(files_dir: Path, question: str, limit: int = 4) -> list[Hit]:
    found = []
    for file in sorted(files_dir.glob("*.txt")):
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            same = len(pairs(line) & pairs(question))
            if same:
                found.append((-same, file.name, number, line))
    return [Hit(name, number, line) for _, name, number, line in sorted(found)[:limit]]
''')
put("app/model.py", r'''
"""模型：给它一段话，它一小截一小截地回。"""
import json
import time
from collections.abc import Iterator
from typing import Protocol

from app.settings import Settings


class ModelDown(Exception):
    """没有回话，或者回到一半断了。"""


class Model(Protocol):
    name: str

    def stream(self, prompt: str) -> Iterator[str]: ...


def line(text: str, source: int, quote: str) -> dict:
    return {"text": text, "source": source, "quote": quote}


class FakeModel:
    """不联网，不花钱。照抄第一份，遇到下面几句，故意答坏给你看。"""

    name = "fake"

    def answer(self, pieces: list[str], question: str) -> list[dict]:
        if "刷卡" in question:
            return [
                line("付款用现金、转账都行，搬完再付。", 1, "付款用现金、转账都行"),
                line("刷卡也可以，满 500 元不收手续费。", 1, "刷卡也可以"),
            ]
        if "几天" in question:
            return [line("开错了，30 天内可以换。", 1, "七天内可以换")]
        if "五楼" in question:
            return [line("五楼没有电梯，一共加 80 元。", 1, "二楼起每层加 20 元")]
        if "合同" in question:
            return [line("合同照公司的样子签。", 9, "合同")]
        if not pieces or "宠物" in question:
            return [{"none": True}]
        return [line(pieces[0], 1, pieces[0][:12])]

    def stream(self, prompt: str) -> Iterator[str]:
        body, question = prompt.rsplit("问题：", 1)
        if "没电" in question:
            raise ModelDown
        pieces = [row.split("】", 1)[1] for row in body.splitlines() if row.startswith("【")]
        for sentence in self.answer(pieces, question):
            out = json.dumps(sentence, ensure_ascii=False) + "\n"
            for i in range(0, len(out), 8):
                time.sleep(0.05)
                yield out[i : i + 8]
            if "断" in question:
                raise ModelDown


def make_model(settings: Settings) -> Model:
    if settings.model == "fake":
        return FakeModel()
    raise SystemExit("真的模型还没有接，先用 MODEL=fake")
''')
commit("小何", "2026-12-17", "缩小的一份：搜索直接读文件", "模型的假回答里，有几句是故意答坏的。")

put("app/main.py", r'''
import json
from collections.abc import Iterable
from typing import Annotated

from fastapi import FastAPI, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, StringConstraints

from app.model import Model, ModelDown, make_model
from app.search import Hit, search
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


def build_prompt(hits: list[Hit], question: str) -> str:
    prompt = (
        "你在小熊搬家公司，回答同事的问题。只照下面的文件说。\n"
        '一句话写一行 JSON：{"text": 这句话, "source": 第几段, "quote": 照抄那一段里的几个字}\n'
        '文件里没有的，只写一行：{"none": true}\n\n'
    )
    for number, hit in enumerate(hits, 1):
        prompt += f"【{number}】{hit.text}\n"
    return prompt + "\n问题：" + question


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="问公司文件")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask", response_class=EventSourceResponse)
    def ask(asked: Question) -> Iterable[ServerSentEvent]:
        hits = search(settings.files_dir, asked.question)
        try:
            answer = "".join(model.stream(build_prompt(hits, asked.question)))
        except ModelDown:
            raise HTTPException(503, "现在答不了，请过一会儿再问")
        for row in answer.splitlines():
            yield ServerSentEvent(event="sentence", data=json.loads(row).get("text", ""))
        yield ServerSentEvent(event="sources", data=sorted({hit.path for hit in hits}))

    return app
''')
put("look.py", r'''
"""问一句，把收到的一条一条印出来，前面是第几秒。用法：uv run look.py 大车一趟多少钱"""
import json
import sys
import time

import httpx

start = time.monotonic()
with httpx.stream("POST", "http://127.0.0.1:8000/ask", json={"question": sys.argv[1]}, timeout=30) as reply:
    print("状态", reply.status_code)
    kind = ""
    for row in reply.iter_lines():
        if row.startswith("event: "):
            kind = row[7:]
        if row.startswith("data: "):
            print(f"{time.monotonic() - start:4.1f} 秒 {kind}：{json.dumps(json.loads(row[6:]), ensure_ascii=False)}")
print("结束")
''')
put("tests/test_ask.py", r'''
from fastapi.testclient import TestClient

from app.main import create_app
from app.settings import Settings


def test_it_answers():
    client = TestClient(create_app(Settings(_env_file=None, model="fake", files_dir="files")))
    reply = client.post("/ask", json={"question": "大车一趟多少钱"})
    assert reply.status_code == 200
    assert "sources" in reply.text
''')
commit("阿拓", "2026-12-18", "回答下面列出来源", "搜到哪几份就列哪几份。")

git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

运行 `uv run make_docs_assistant.py`，再 `cd docs-assistant`，敲 `uv sync` 和 `cp .env.example .env`。第一次要联网装 FastAPI，不花钱。

这一份是缩小的：搜索直接读文件，不用数据库；登录和谁能看先拿掉了。模型是假的，`app/model.py` 里有几句是故意答坏的，先别看。

### 跳过小题

1. （第 1 步）把搜到的文件全列在下面，为什么不算出处？
2. （第 3 步）为什么不等整段都核完了再发？
3. （第 4 步）模型一个字还没回就断了，接口里 `raise HTTPException(503)`，对方看到什么？

### 学完能做到

- 让模型每句话都带上出处和照抄的原文，用代码核对。
- 说得出代码核得了什么、核不了什么，核不了的怎么摆给人看。
- 把“没有”“答不准”“坏了”分成三种说法。

### 不讲

流式接口怎么写（看“流式返回”）、怎么搜得准、意思对不对怎么评（第 7 个主题）、给前台看的网页。

### 依据

[FastAPI：Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/)、[MDN：使用服务器发送事件](https://developer.mozilla.org/zh-CN/docs/Web/API/Server-sent_events/Using_server-sent_events)、[Pydantic：从 JSON 读模型](https://pydantic.dev/docs/validation/latest/concepts/json/)、[Python：string.Template](https://docs.python.org/3/library/string.html#template-strings-pep292)、[JSON Lines](https://jsonlines.org/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照小何那样问六句，记下每句答了什么、列了什么、哪句答坏了 | 一张表，每句写着“对、编的、空白、断了”，还指得出是代码里哪一行让人分不清 |
| 2 | 开分支 `doc-4-sources`；写 `app/check.py`，一句话对着它说的那一段核 | 自己造五句：对的、第 9 段、抄错字、只抄一个字、数对不上，各有各的结果 |
| 3 | 写 `app/answer.py`：收满一行就核，核过就发；prompt 搬进单独的文件 | 问刷卡，编的那句不出现；第一句到的时间，比最后一句早 |
| 4 | 把结尾分开：答了、文件里没有、答不准、断了 | 五种问法各看过一次，每种的最后一条都不一样；没有一种是空白 |
| 5 | 写测试；写 PR 描述，回阿拓的一条评论。选做：接真的模型 | 测试全绿，去掉核对会变红；说得出还有哪种错，这套查不出来 |

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：先当前台，不看代码。
- 开：`uv run uvicorn --factory app.main:create_app --reload`。另开一个终端：`uv run look.py 大车一趟多少钱`，前面印的是第几秒。用 `curl` 也行，只是中文会变成 `\u5927` 这样。
- 六句：`大车一趟多少钱`、`能不能刷卡付款`、`开错发票几天内可以换`、`五楼没有电梯加多少`、`食堂几点开门`、`大车是不是没电了`。
- 该看到的：刷卡，后一句是编的，来源照列；几天，原文是七天，它说 30 天；五楼，80 是对的，来源没说是算的；食堂，一条空的；没电，状态 200，后面什么也没有。每一句都是最后一刻一起出来的。
- 提示：① 来源那一行是从 `hits` 来的，还是从回答里来的？ ② 模型每行都给了 `source` 和 `quote`，`main.py` 用了吗？ ③ `raise HTTPException(503)` 明明写了，为什么还是 200？
- 第 ③ 条自己查也行：这个接口是一边做一边发的，状态码早就发出去了，后面抛什么都改不了。
- 过关前问：来源列的那份文件里，真有“付款”两个字。小何为什么还是没法用？
- 参考答案：她得把整份读一遍，才知道哪句有、哪句没有。那还不如直接读文件。

**第 2 步**
- 先讲：先请他说，拿到一句话、第几段、照抄的几个字，代码能查出哪几样。
- 必讲：能查的是有没有这一段、抄的字在不在、数字在不在。查不了的是意思。抄对了原文，话说反了，这里一样会过。
- 提示：① `Sentence(BaseModel)`，`quote` 至少四个字，只抄一个“元”哪儿都找得到。 ② 比的时候两边都去掉空格，模型常常会多一个少一个。 ③ 段号从 1 数，0 和负数也要挡住，`hits[-1]` 在 Python 里是最后一段，不会报错。
- 数对不上怎么办，让他选：扔掉、照说、照说加一句注。80 和 30 天，代码看是一样的。这里选加注，把原文一起带上。换成药量、合同金额，就该扔掉。
- 标点和“二十”“20”这种差别，会不会冤枉好的？会。那句会被扔掉，不会说错，只是少说一句，所以要记下扔了几句，太多就回头看是不是比得太严。
- 过关前问：为什么不请另一个模型来判“这句有没有依据”？
- 参考答案：可以，管的是意思，要多花钱、多等，它自己也会看错。能用代码查死的先用代码，剩下的再请它。

**第 3 步**
- 先讲：一个字一个字发、一句一句发、整段发，请他说各要付什么。
- 必讲：发出去的收不回来，所以核对要在发之前；想让人早点看到，就把一次核的东西弄小。一句一行 JSON，凑满一行就能核。
- 提示：① 模型一小截一小截来，自己攒着，看到换行才算一句，最后剩下的没有换行也要处理。 ② `yield` 出去的是核过的那句，连同 `path`、`line`、`original`。 ③ 一行也没搜到，就不要请模型了，直接说没有，省一次钱，它也没机会编。
- prompt 搬到 `prompts/answer.md`：改一句话，PR 里一眼看得到，第 7 个主题要拿它去考。用 `string.Template`，因为 JSON 里全是大括号，`str.format` 会当成要填的空。
- `prompts` 从 `Path(__file__)` 算，不从敲命令的地方算。
- 过关前问：问刷卡，编的那句扔掉了，剩下“付款用现金、转账都行”。要不要告诉小何扔过一句？
- 参考答案：都说得通。`done` 里带上扔了几句，网页可以写“有一句没查到出处，没给你看”。万一扔掉的是“但是”开头的那句，她就知道要去翻一下原文。

**第 4 步**
- 先讲：先列出一次问答有几种收场，再写代码。
- 四种：`answered`；`not_in_files`，文件里没有；`unsure`，找到了几份，可是一句也没核过，就把文件名列出来让她自己看；`problem`，断了。
- 提示：① `unsure` 不能说成“没有”，也许就在那几份里。 ② 断了，发一条 `problem`，不抛 `HTTPException`。 ③ 说到一半断的，要讲“上面的先别用”。
- 代价要说清：断了也是 200，只看状态码的监控看不见。所以断了要记日志，第 8 个主题会接着做。想要真的 503，就得先等模型的第一截到了，再开始发，每个人都多等一下。
- 五种问法：`大车一趟多少钱`、`食堂几点开门`、`搬家公司的合同`、`大车是不是没电了`、`大车一趟多少钱说到一半断`。
- 过关前问：“文件里没有”算不算失败？
- 参考答案：不算。它说得准，前台马上可以去问人。要是一个月里“没有”的有一半是同一件事，那是该补一份文件了。

**第 5 步**
- 先讲：测试里的模型，直接写好它要说的几截，一截里可以是半行，也可以是断掉。
- 至少六件：对的那句带着原文；第 9 段、抄错字、不是 JSON，都不说出来；数对不上有注；没有就是没有；没搜到就不找模型；断了不像说完了；第一句不用等第二句。
- 弄坏一次：`check` 直接放行，看哪几个红。旧的 `tests/test_ask.py` 是照旧的事件写的，换掉。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“在 prompt 里加一句‘不要编，一定要写真的来源’不就行了？一行的事。”
- 他有一半对，那句该写，编的会少。可是少了几句、哪天又多了，没有人知道。代码核一遍，没出处的、出处对不上的，今天就出不来。请他两样都留：prompt 管少犯，代码管出处对得上。引的那行是真的、意思说反了的，两样都不保证拦得住。
- 你扮阿拓，听到“写了也不知道它听没听”就点头。
- 选做，会花一点钱：接真的模型。自己申请密钥，在那家的网页上先设好花费上限，密钥只写进 `.env`，不贴进聊天。照那家官方文档写一个 `RealModel`，只要有 `name` 和 `stream(prompt)`，别处一行不用改。拿第 1 步那六句问一遍，数一数扔掉几句。有几家自己就带“引用”的功能，可以查一查，拿来和这套比。试完把 `.env` 里的 `MODEL` 改回 `fake`，在终端里设过的也去掉，不然以后问一次，花一次。这一步的代码我们没有跑过。

### 跳过小题的答案（只给 AI 看）

1. 那是搜的时候翻过的，不是这句话从哪儿来的。编的话下面也会有。
2. 能等，只是人要干等着。一句一核，第一句早到，没核过的也出不去。
3. 状态 200，然后什么也没有。流一开始，状态码就定了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`prompts/answer.md`：

```text
你在小熊搬家公司，回答同事的问题。只照下面的文件说，不要补文件里没有的。

一句话写一行 JSON，写完一行再写下一行：
{"text": 这句话, "source": 第几段, "quote": 照抄那一段里的几个字，一个字也不改}

下面的文件里没有答案，就只写一行：
{"none": true}

文件：
$pieces

问题：$question
```

`app/check.py`：

```python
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
```

`app/answer.py`：

```python
"""问一次：收一行，核一行，核过的才往外说。"""
from collections.abc import Iterator
from dataclasses import asdict
from pathlib import Path
from string import Template

from pydantic import ValidationError

from app.check import Sentence, check
from app.model import Model, ModelDown
from app.search import Hit

PROMPT = Template((Path(__file__).parent.parent / "prompts" / "answer.md").read_text(encoding="utf-8"))


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"【{number}】{hit.text}" for number, hit in enumerate(hits, 1))
    return PROMPT.substitute(pieces=pieces, question=question)


def lines(chunks: Iterator[str]) -> Iterator[str]:
    """一小截一小截地来，凑满一行才放出去。"""
    waiting = ""
    for chunk in chunks:
        waiting += chunk
        while "\n" in waiting:
            row, waiting = waiting.split("\n", 1)
            if row.strip():
                yield row
    if waiting.strip():
        yield waiting


def answer(model: Model, hits: list[Hit], question: str) -> Iterator[tuple[str, dict]]:
    if not hits:  # 一行也没搜到，就不用请模型了
        yield "done", {"outcome": "not_in_files", "dropped": 0, "look_at": []}
        return
    kept = dropped = 0
    said_none = False
    try:
        for row in lines(model.stream(build_prompt(hits, question))):
            if "".join(row.split()) == '{"none":true}':
                said_none = True
                continue
            try:
                checked = check(Sentence.model_validate_json(row), hits)
            except ValidationError:
                checked = None
            if checked is None:
                dropped += 1
                continue
            kept += 1
            yield "sentence", asdict(checked)
    except ModelDown:
        yield "problem", {"text": "说到一半断了，上面的先别用" if kept else "现在答不了，请过一会儿再问"}
        return
    if kept:
        outcome = "answered"
    elif said_none and not dropped:
        outcome = "not_in_files"
    else:
        outcome = "unsure"
    look_at = sorted({hit.path for hit in hits}) if outcome == "unsure" else []
    yield "done", {"outcome": outcome, "dropped": dropped, "look_at": look_at}
```

`app/main.py`：

```python
from collections.abc import Iterable
from typing import Annotated

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, StringConstraints

from app.answer import answer
from app.model import Model, make_model
from app.search import search
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="问公司文件")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask", response_class=EventSourceResponse)
    def ask(asked: Question) -> Iterable[ServerSentEvent]:
        """事件有三种：sentence 一句核过的话，done 说完了，problem 断了。"""
        hits = search(settings.files_dir, asked.question)
        for event, data in answer(model, hits, asked.question):
            yield ServerSentEvent(event=event, data=data)

    return app
```

`tests/test_answer.py`：

```python
import json

import pytest

from app.answer import answer
from app.model import ModelDown
from app.search import Hit

HITS = [Hit("价钱.txt", 2, "没有电梯的，二楼起每层加 20 元。"), Hit("发票.txt", 1, "开错了七天内可以换。")]


class Script:
    """照着写好的几截往外说，记下有没有人找过它。"""

    name = "script"

    def __init__(self, *chunks):
        self.chunks, self.prompts = chunks, []

    def stream(self, prompt):
        self.prompts.append(prompt)
        for chunk in self.chunks:
            if chunk is ModelDown:
                raise ModelDown
            yield chunk


def row(text="每层加 20 元。", source=1, quote="每层加 20 元"):
    return json.dumps({"text": text, "source": source, "quote": quote}, ensure_ascii=False) + "\n"


def run(*chunks, hits=HITS):
    model = Script(*chunks)
    return list(answer(model, hits, "五楼加多少")), model


def test_a_sentence_comes_with_the_line_it_is_from():
    events, _ = run(row())
    assert events[0][1] == {
        "text": "每层加 20 元。", "path": "价钱.txt", "line": 2,
        "original": "没有电梯的，二楼起每层加 20 元。", "numbers_in_file": True,
    }  # fmt: skip
    assert events[-1] == ("done", {"outcome": "answered", "dropped": 0, "look_at": []})


@pytest.mark.parametrize(
    "bad", [row(source=9), row(source=0), row(quote="刷卡也可以"), row(quote="元"), "这不是 JSON\n"]
)
def test_what_cannot_be_found_is_not_said(bad):
    events, _ = run(bad)
    assert events == [("done", {"outcome": "unsure", "dropped": 1, "look_at": ["价钱.txt", "发票.txt"]})]


def test_a_number_that_is_not_in_the_file_is_marked():
    events, _ = run(row(text="五楼加 80 元。"), row(text="30 天内可以换。", source=2, quote="七天内可以换"))
    assert [data["numbers_in_file"] for name, data in events if name == "sentence"] == [False, False]


def test_not_in_the_files_is_an_answer():
    events, _ = run('{"none": true}\n')
    assert events == [("done", {"outcome": "not_in_files", "dropped": 0, "look_at": []})]


def test_nothing_found_does_not_call_the_model():
    events, model = run(row(), hits=[])
    assert events[-1][1]["outcome"] == "not_in_files"
    assert model.prompts == []


def test_a_break_never_looks_like_an_ending():
    first, _ = run(ModelDown)
    later, _ = run(row(), ModelDown)
    assert [name for name, _ in first] == ["problem"]
    assert [name for name, _ in later] == ["sentence", "problem"]


def test_a_sentence_leaves_as_soon_as_its_line_is_whole():
    text = row()
    model = Script(text[:9], text[9:], ModelDown)
    events = answer(model, HITS, "五楼加多少")
    assert next(events)[0] == "sentence"  # 后面还没有来，它已经出去了
```

### 常见错误（只给 AI 看）

- 核对写在发出去之后，发现不对再补一条“刚才那句不算”。人已经照着做了。
- 来源还是从 `hits` 里拿，只是换了个地方显示。
- 把 `unsure` 和 `not_in_files` 合成一句“没有找到”。
- 一截就当成一行去解析，时好时坏，要看怎么切。
- `quote` 太短也收。
- 说 `KeyError: '"text"'`：用了 `str.format`，把 JSON 的大括号当成要填的空。
- 说 `Address already in use`：别的主题的服务还开着，先停掉。

### 讲清楚

1. 讲给前台小何听：助手旁边写着“这个数原文里没有”，她该怎么办？
2. 英文试一句：How do you know the sources are real?

答案要点（只给 AI 看）：

1. 先看旁边的原文，自己算一遍。每层二十，五楼多四层，八十，就可以说。原文写七天它说三十天，就照原文说，再告诉我们一声。
2. The model must quote the exact words it used, and my code looks for that quote in the file. If it isn't there, the sentence is never sent. That proves the quote is real, not that the meaning is right, so we also show the original line.

### 下一个主题

小何照着答案，回了客人。客人说：“那你顺手帮我改到周四吧。”
