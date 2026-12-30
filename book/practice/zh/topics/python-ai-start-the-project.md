---
name: 一个人用的脚本，要给全公司用
line: 他先问了病假。下一个人问车钱，答出来的是他那句病假。
need: 写过带依赖和测试的 FastAPI 接口，会开 Git 分支、提交
time: 约 70 分钟
out: 一个少填设置就不开、换得了模型、没有密钥也测得动的小服务
where: docs-assistant
checked: 2026-12-30
---
## 讲解

油表指着一半，老赵说，那是没油了。

这辆车他开了九年。右后门要从外面开，雨刷打到第二档才动，空调不凉，拍一下。他一样也没写下来，也不觉得是毛病，反正开车的是他。

后来公司跟他商量，晚上接送加班的人，这辆车也算一辆，谁有空谁开。

第二天晚上，小何坐进去，看了一眼油表，一半，就上路了。

### 指着一半的油表

坏的油表，比没有油表麻烦。没有，会下车去看。指着一半，就没人问了。

设置里的默认值，也是替人答了一句话：

```python
def fuel(dashboard):
    return dashboard.get("油", "半箱")


print("量过，空的：" + fuel({"油": "空"}))
print("没人量过：" + fuel({}))
```

打印出来：

```text
量过，空的：空
没人量过：半箱
```

第二行没有报错，它只是猜了一个，还猜得很像样。

默认值不是不能有。猜错了，人马上看得出来，或者怎么猜都不要紧，就给一个，大家省事。端口被占了，它自己会喊。猜错了却跟平常一样的，就别猜，停下来问。用哪个模型是这一种：假的模型也会好好回话，全公司问了一个星期，才有人说，怎么老答得怪怪的。

停下来也有代价。每个新来的人，头一回都要被它拦一下。所以旁边放一份样子，照抄就能走。这一下花半分钟，换的是那个星期。

### 座位上有别人的东西

老赵的体检单、充电线、半包饼干，都在副驾驶上。他自己开，这叫顺手。

```python
seat = []


def ride(who, item):
    seen = "、".join(seat) or "什么也没有"
    seat.append(item)
    return f"{who}上车，座位上有：{seen}"


print(ride("小何", "体检单"))
print(ride("老秦", "雨伞"))
```

打印出来：

```text
小何上车，座位上有：什么也没有
老秦上车，座位上有：体检单
```

`seat` 写在函数外面，程序开着，它就一直在，谁上车都是同一个座位。脚本一次只有一个人坐，看不出来。放到接口后面，人人都坐上来了。

最省事的办法是座位上什么也不留，每次都干干净净。代价是，它不记得你刚才说过什么。想让它记得，就得先认得你是谁，每人一个柜子。那是另一件事，要登录，要存起来，还要想好存多久。

### 先在空地上开一圈

教人开这辆车，不用一上来就进高速。后院空地转一圈，门开不开得了，灯亮不亮，刹车灵不灵，都知道了。油钱也没花多少。

模型也可以先换成假的。这里其实有两种假的，别混在一起：

- **给人跑着看的：** 不联网，照简单的规矩回话。没有密钥的同事，也能把整个服务开起来。
- **给测试用的：** 像坐在旁边拿着本子的人，把交到它手里的话一字不差记下来，再照你说的回一句。

测试要看的，多半是我们交过去什么：文件带上了没有，问题带上了没有，有没有夹着别人的话。它回得好不好，空地上看不出来。那要用真的模型，拿一组真的问题去问，要花钱，隔一阵子做一回。

要换得动，就不能让每个函数自己去找模型。开门的时候交给它一个，它用着就是了，不打听是真是假。多写的只是一行参数。

### 灯亮着，不等于到得了

仪表盘上还该有一盏灯：车开着，用的是哪个模型。

有人想做得周到些，让这盏灯每亮一次，就真的去问模型一句，看它通不通。看灯的常常是机器，十秒看一次，一天八千六百四十次，每次都要付钱。模型那头歇一会儿，灯灭了，机器还以为是车坏了，把好好的车也重启一遍。

所以灯只说自己的事。模型通不通，看最近几次真的提问答上来没有。

车还回来那天，方向盘上贴了一张纸，是小何的字：油表坏的，看里程。右后门从外面开。

空调那行是老赵后来添的，就两个字：拍它。

## 主题 · 一个人用的脚本，要给全公司用

### 开始前问

1. 写过 `create_app()` 这样的函数吗，还是一直用文件最上面的 `app = FastAPI()`？
2. 你的项目里，设置少填了一样，是一开就停，还是用到那里才报错？
3. 用的是 Mac 还是 Windows？

### 起始代码

这一组八个主题，做的是同一个项目：小熊搬家公司的文件助手。公司、人和规矩都是编的。你刚接到一张票：

```text
DOC-1  问公司文件，让全公司都能用

阿拓写了个小脚本，问价目和规矩，他天天用。前台和师傅们也想用。
他上周包了一层接口，说自己试了一下午，都能答。

做完的样子：
- 谁问了什么，别人看不到
- 少填一样设置，一开就停，说得出少了哪样
- 现在用的是真模型还是假模型，看得出来
- 没有密钥、不联网，也跑得了测试

网页以后再做。
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `git --version`，有版本号就行。

到平时放练习的地方，不要在别的项目里。新建 `make_docs_assistant.py`，把下面这段原样存进去，它替你造出项目，连以前的提交一起。先别细看：

```python
"""造出这一组要用的项目：小熊搬家公司的文件助手。公司、人和规矩都是编的。"""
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


def commit(day, message, note):
    when = f"{day}T17:20:00+08:00"
    who = {"NAME": "阿拓", "EMAIL": "tuo@example.com", "DATE": when}
    git("add", "-A")
    git("commit", "-q", "-m", message, "-m", note,
        **{f"GIT_{role}_{key}": value for role in ("AUTHOR", "COMMITTER") for key, value in who.items()})


put("files/价目表.txt", """
小车一趟 260 元，大车一趟 480 元，都含两位师傅、两小时。
超过两小时，每半小时加 60 元。
没有电梯，从三楼起，每层加 30 元。
""")
put("files/改期和退订.txt", """
搬家前三天退订，订金全退。前一天退订，退一半。
改期不收钱，最多改两次。
当天下大雨，客人想改期，不算次数。
""")
put("files/大件和易碎.txt", """
钢琴要提前两天说，另派三位师傅，加 400 元。
玻璃和电视由师傅包，客人自己包的，坏了不赔。
鱼缸要先放掉水。
""")
put("files/请假.txt", """
病假当天早上八点前告诉组长，两天以上要医院的条子。
年假提前一周说，月底最后两天不批。
""")
put("files/发票和付款.txt", """
搬完当场付清，可以刷卡、转账。
发票三个工作日内发到邮箱，抬头写错可以重开一次。
""")
put("pretend.py", '''
"""假的模型。不联网，不花钱：从给它的字里，挑一行和问题最像的。"""


def pairs(text):
    return {text[i : i + 2] for i in range(len(text) - 1)}


def call_model(prompt):
    body, question = prompt.rsplit("问题：", 1)
    if "没电" in question:
        return ""  # 真的模型偶尔也会这样，没有报错，也没有话
    lines = [line for line in body.splitlines() if pairs(line) & pairs(question)]
    best = max(lines, key=lambda line: len(pairs(line) & pairs(question)), default="没有找到。")
    return "（假的回答）" + best
''')
put("ask.py", '''
"""问公司的文件。用法：uv run ask.py"""
import sys
from pathlib import Path

from pretend import call_model

asked = []


def ask(question):
    asked.append(question)
    prompt = "你在小熊搬家公司，回答同事的问题。只照下面的文件说，文件里没有的，就说没有。\\n"
    for file in sorted(Path("files").glob("*.txt")):
        prompt += f"\\n【{file.stem}】\\n" + file.read_text(encoding="utf-8")
    prompt += "\\n刚才聊到：" + " / ".join(asked[:-1])
    prompt += "\\n问题：" + question
    Path("last.txt").write_text(prompt, encoding="utf-8")  # 答得怪的时候看一眼

    answer = call_model(prompt)
    if not answer:
        sys.exit("模型没有回话")
    return answer


if __name__ == "__main__":
    while question := input("问："):
        print(ask(question))
''')
put(".gitignore", "__pycache__/\n.venv/\n.env\nlast.txt\n")
put("README.md", """
# docs-assistant

问公司的文件：几楼加多少钱，几天前能退订。

运行：uv run ask.py
""")
put("pyproject.toml", """
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["fastapi[standard]>=0.115"]
""")

git("init", "-q", "-b", "main")
git("config", "user.name", "你")
git("config", "user.email", "practice@example.com")
git("config", "commit.gpgsign", "false")
git("config", "core.autocrlf", "false")
commit("2026-11-18", "问公司文件的小脚本", "密钥拿掉了，换了个假的模型，省得提交进去。我电脑上那份是真的。")
put("api.py", '''
from fastapi import FastAPI

from ask import ask

app = FastAPI(title="问公司文件")


@app.get("/ask")
def ask_api(q: str):
    return {"answer": ask(q)}
''')
commit("2026-12-04", "包了一层接口", "我自己试了一下午，都能答。")
git("tag", "doc-1-start")
print("好了，进去看看：cd docs-assistant")
```

运行 `uv run make_docs_assistant.py`，再 `cd docs-assistant`，敲 `uv sync`。第一次要联网装 FastAPI，不花钱。它说“这里已经有一个 docs-assistant”，是以前造过，什么都没动：是上次练的，就进去看做到哪儿了；想从头来，换个空的地方再造。

用 VS Code 打开这个文件夹。Windows 上，后面带中文的 `curl` 容易出错，改在 `http://127.0.0.1:8000/docs` 里试。

### 跳过小题

1. （第 1 步）`asked = []` 写在函数外面，为什么脚本里没事，接口里就出事？
2. （第 2 步）用哪个模型，要不要给默认值？端口呢？
3. （第 4 步）用假模型的测试全绿，说明回答是对的吗？

### 学完能做到

- 在别人的脚本里，找出只有一个人用时才没事的地方。
- 决定哪些设置给默认值，哪些少了就不开，说得出各要付什么代价。
- 把模型交到接口手里，测试时换成替身，不要密钥，也不联网。

### 不讲

接真的模型（第 4 个主题）、存进数据库（第 2 个主题）、谁能看哪份文件（第 3 个主题）、登录、网页、一人一份的聊天记录。

### 依据

[Pydantic：从环境里读设置](https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/)、[FastAPI：设置](https://fastapi.tiangolo.com/advanced/settings/)、[FastAPI：测试时换掉依赖](https://fastapi.tiangolo.com/advanced/testing-dependencies/)、[Uvicorn：--factory](https://uvicorn.dev/settings/)、[Python：Protocol](https://typing.python.org/en/latest/spec/protocol.html)、[uv：开发时才用的包](https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把阿拓包的接口开起来，装成两个人轮着问，再问一句“没电”的；换个文件夹再开一次 | 纸上至少四条：在哪一行，一个人用为什么没事，大家用会怎样 |
| 2 | 开分支 `doc-1-service`；写 `app/settings.py`，决定哪些必填，哪些有默认值 | 少填、填错、名字拼错，都是一开就停，说得出是哪一样；拼错名字的那个密钥，终端里一个字也没印出来 |
| 3 | 写 `app/model.py` 和 `app/main.py`：设置和模型从外面交进来，问题走 POST，不留上一个人的话 | 照第 1 步再问一遍：病假那句不再出现，日志里看不到问题；“没电”是 503 和一句人话 |
| 4 | 写测试，模型换成会记笔记的替身 | 把 `.env` 先改名放一边，测试照样全绿；故意弄坏三处，每处都有一个变红 |
| 5 | 加 `/health`，改 README 和 `.env.example`，提交；写 PR 描述，回阿拓的一条评论 | `/health` 说得出现在是哪个模型；只照 README 从头开得起来；评论里有道理的认了，没道理的说清楚了 |

### 每步怎么带（只给 AI 看）

对方会写 FastAPI，路由、`Depends`、Pydantic 不用从头讲。每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：阿拓没说错，他一个人试，是都能答。今天要装成两个人。
- 开起来：`uv run fastapi dev api.py`。问的时候，中文要转一下：

  ```bash
  ask() { curl -sG http://127.0.0.1:8000/ask --data-urlencode "q=$1"; echo; }
  ask '我发烧了想请两天病假'
  ask '大车一趟多少钱'
  ask '是不是没电了'
  ask '大车一趟多少钱'
  ```

- 看三个地方：回答、终端里的日志、`last.txt` 的倒数第二行。
- 该看到的：最后一次问车钱，答出来的是“刚才聊到：我发烧了想请两天病假”。“没电”那次是 500，网页上只有 `Internal Server Error`。
- 提示：① `asked` 是谁的？ ② 日志里那一长串 `%E6…` 是什么？转回来就是问题原文。 ③ 停掉，到上一层文件夹，敲 `uv run --project docs-assistant fastapi dev docs-assistant/api.py`，再问车钱。
- 换了文件夹那次，回的是“没有找到”，状态码还是 200：`Path("files")` 是从敲命令的地方算的，那里没有这个文件夹，`glob` 一份也没找到，也不出声。
- 四条是：`ask.py` 里的 `asked`；`api.py` 用 GET，问题写进了地址和日志；`sys.exit`，脚本里是说一声就走，接口里成了 500；`Path("files")`。`last.txt` 也算：每个人问的都落在盘上。每次把所有文件都带上，文件多了会又慢又贵，也对，记下来，不在这张票里。
- 过关前问：哪一条最急？
- 参考答案：`asked`。别的是难用，这条是把一个人的话说给了另一个人听。

**第 2 步**
- 先讲：`uv add pydantic-settings`。先不写代码，请他列一张表：模型用哪个、密钥、文件放哪儿，每样要不要默认值，没填会怎样。
- 必讲，分法是：猜错了马上看得出来的，可以有默认值；猜错了还跟平常一样的，必填。`MODEL` 默认成 `fake`，正式的那台忘了填，全公司收到的都是假的回答，状态码一路 200。
- 提示：① `MODEL` 用 `Literal["fake", "real"]`，密钥用 `SecretStr | None`，文件夹用 `DirectoryPath`。 ② 两样连着看的，例如“用真的就要有密钥”“文件夹里至少有一份 `.txt`”，放进 `model_validator(mode="after")`。 ③ 写 `load_settings()`，接住 `ValidationError`，改成 `raise SystemExit(…) from None`，一屏红字就剩几行。
- 试一次拼错名字：`.env` 里写 `MODEL_KYE=made-up-123`，这个值是编的，不要用真的密钥试。先不加 `hide_input_in_errors`，报错里会有 `input_value='made-up-123'`，整串印出来，真的时候就进了日志。再加上，看它不见了。
- 只有 `.env` 里多出来的名字会被拦。直接写在终端环境里的，拼错了它不说话，因为环境里本来就有一大堆别人的东西。
- 另一种常见写法：`Depends(get_settings)` 加 `lru_cache`。好处是和别的依赖一个样子，`fastapi dev` 也能直接用；代价是第一个人来问的时候才读设置，少填了也照样“开了”，然后给第一个人一个 500。用它，就要在启动时自己先调一次。
- 过关前问：`FILES_DIR` 填的是 `files`，换个文件夹去开，会怎样？
- 参考答案：连 `.env` 也是从敲命令的地方找的，所以一样也读不到，直接停下来，说少了什么。比起回一句“没有找到”，这样好得多。

**第 3 步**
- 先讲：`ask.py` 自己 `import` 了模型，想换就得改它。改成由外面交进来。
- 必讲：写一个 `create_app(settings=None, model=None)`，两样都没给，才自己去读设置、挑模型。开的命令换成 `uv run uvicorn --factory app.main:create_app --reload`。`--factory` 是说，给你的是造 `app` 的函数，不是 `app`。
- 提示：① `Model` 用 `Protocol`，只说好有 `name` 和 `ask(prompt)`，假的不用继承它。 ② 没有回话就抛自己的 `ModelDown`，接口里翻成 503，不再 `sys.exit`。 ③ 问题放进 POST 的 body，1 到 200 个字。 ④ 回答里带上 `model`，看得出是谁答的。
- `asked` 和 `last.txt` 都不要了。请他先说少了什么：不能接着问“那五楼呢”。换一种，每人记一份，先要知道来的是谁，这张票里没有登录，所以这次不做，写进 PR。
- `MODEL=real` 现在还没有接，`make_model` 就说一声再停，不要悄悄换成假的。
- 旧的 `ask.py`、`api.py`、`pretend.py`，等第 4 步测试绿了再 `git rm`，留两份会越走越不一样。历史里还找得到。
- 再问一遍：`curl -s http://127.0.0.1:8000/ask -H 'Content-Type: application/json' -d '{"question":"大车一趟多少钱"}'`。
- 过关前问：换成 POST，问题就绝对不会进日志了吗？
- 参考答案：不会自己进，地址里没有了。以后谁写一句 `print(prompt)`，它又进去了。所以日志里要写什么，得专门定。

**第 4 步**
- 先讲：`uv add --dev pytest`，`pyproject.toml` 里加 `[tool.pytest.ini_options]` 和 `pythonpath = ["."]`。
- 必讲：测试不用 `FakeModel`，另写一个替身，把收到的 `prompt` 都记下来。拿 `FakeModel` 的回答来断言，测的是那几行假模型自己。替身也不要拿去跑服务：它什么都记着，越跑越大，还记着每个人的问题。
- 至少五件：文件和问题都交过去了；第二个人的 `prompt` 里没有第一个人的话；模型没回话是 503，下一句照常；设置少了、错了，说得出是哪样；拼错名字的密钥不在报错里。
- 提示：① `create_app(Settings(_env_file=None, model="fake", files_dir=tmp_path), model)`，不碰自己的 `.env`。 ② 测设置的那几个，用 `monkeypatch.chdir(tmp_path)`，再 `monkeypatch.delenv(…, raising=False)`。 ③ 等着它停：`with pytest.raises(SystemExit) as stop`，再看 `str(stop.value)`。
- 弄坏三处，一处一处来，看完就改回去：`build_prompt` 里不带文件；把上一个问题记在函数外面，再拼进去；去掉 `hide_input_in_errors=True`。
- 过关前问：全绿了，能说它答得对吗？
- 参考答案：不能。只能说该交的都交了，该停的会停，该藏的藏住了。答得对不对，要用真的模型和一组问题去看，那是第 7 个主题。

**第 5 步**
- 先讲：`/health` 只说自己开着、用的是哪个模型，不去问模型。
- README 要有：`uv sync`、`cp .env.example .env`、开的命令、测试的命令、`MODEL` 两种各是什么意思。`.env.example` 里写 `MODEL=fake`，不写密钥，只写要有它。
- 提交前看 `git status`：`.env` 不在里面，`uv.lock` 在里面。提交以后，到旁边 `git clone docs-assistant docs-assistant-check`，只照 README 走一遍；看完对准名字，把这份删掉。
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“MODEL 给个默认的 fake 吧，我刚拉下来第一次跑就停了。还有，以前我能接着问‘那五楼呢’，现在不行了，这个我天天用。”
- 前半句，办法不对，难处是真的：他没看到要先抄 `.env.example`，README 里那一行要更显眼。后半句他说得对，这是一样真的少掉的东西，不能说“没影响”。讲清楚为什么拿掉，再答应另开一张票。
- 你扮阿拓，听到理由就点头。只回“这样更安全”，就再问一句：“安全在哪儿？”
- 过关前问：这张票做完了，哪些事你看见了，没有动？
- 参考答案：每次都带上全部文件；谁都能来问，没有登录；真的模型还没接；接着问那件事。说得出两件就够。

### 跳过小题的答案（只给 AI 看）

1. 它跟着程序活，不跟着人。脚本一次一个人；接口一直开着，大家共用那一份。
2. 模型不给：猜错了看起来一切正常。端口可以给：错了马上打不开。
3. 不说明。只说明该交给模型的都交了，没说好不好、对不对。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。做法不同，四条验收都过，就算对。`app/__init__.py` 是空的。`app/settings.py`：

```python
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
```

`app/model.py`：

```python
from typing import Protocol

from app.settings import Settings


class ModelDown(Exception):
    """没有拿到能用的回答。"""


class Model(Protocol):
    name: str

    def ask(self, prompt: str) -> str: ...


def pairs(text: str) -> set[str]:
    return {text[i : i + 2] for i in range(len(text) - 1)}


class FakeModel:
    """不联网，不花钱：挑一行和问题最像的。"""

    name = "fake"

    def ask(self, prompt: str) -> str:
        body, question = prompt.rsplit("问题：", 1)
        if "没电" in question:
            raise ModelDown
        lines = [line for line in body.splitlines() if pairs(line) & pairs(question)]
        best = max(lines, key=lambda line: len(pairs(line) & pairs(question)), default="没有找到。")
        return "（假的回答）" + best


def make_model(settings: Settings) -> Model:
    if settings.model == "fake":
        return FakeModel()
    raise SystemExit("真的模型还没有接，先用 MODEL=fake")
```

`app/main.py`：

```python
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints

from app.model import Model, ModelDown, make_model
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class Answer(BaseModel):
    answer: str
    model: str


def build_prompt(files_dir: Path, question: str) -> str:
    prompt = "你在小熊搬家公司，回答同事的问题。只照下面的文件说，文件里没有的，就说没有。\n"
    for file in sorted(files_dir.glob("*.txt")):
        prompt += f"\n【{file.stem}】\n" + file.read_text(encoding="utf-8")
    return prompt + "\n问题：" + question


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="问公司文件")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask")
    def ask(asked: Question) -> Answer:
        try:
            answer = model.ask(build_prompt(settings.files_dir, asked.question))
        except ModelDown:
            raise HTTPException(503, "现在答不了，请过一会儿再问，急的话问前台") from None
        return Answer(answer=answer, model=model.name)

    return app
```

`tests/test_app.py`：

```python
import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.model import ModelDown
from app.settings import Settings, load_settings


class NotebookModel:
    """测试用的替身：记下每次收到什么，回什么由测试说。"""

    name = "notebook"

    def __init__(self):
        self.prompts = []
        self.down = False

    def ask(self, prompt):
        self.prompts.append(prompt)
        if self.down:
            raise ModelDown
        return "好的"


@pytest.fixture
def model():
    return NotebookModel()


@pytest.fixture
def client(tmp_path, model):
    (tmp_path / "钥匙.txt").write_text("仓库钥匙在前台。", encoding="utf-8")
    settings = Settings(_env_file=None, model="fake", files_dir=tmp_path)
    return TestClient(create_app(settings, model))


def test_model_gets_the_files_and_the_question(client, model):
    reply = client.post("/ask", json={"question": "钥匙在哪"})
    assert reply.json() == {"answer": "好的", "model": "notebook"}
    assert "仓库钥匙在前台。" in model.prompts[0]
    assert "钥匙在哪" in model.prompts[0]


def test_next_person_does_not_carry_the_last_question(client, model):
    client.post("/ask", json={"question": "我想请病假"})
    client.post("/ask", json={"question": "钥匙在哪"})
    assert "病假" not in model.prompts[1]


def test_model_down_is_503_and_the_next_question_still_works(client, model):
    model.down = True
    assert client.post("/ask", json={"question": "钥匙在哪"}).status_code == 503
    model.down = False
    assert client.post("/ask", json={"question": "钥匙在哪"}).status_code == 200


@pytest.fixture
def env_file(tmp_path, monkeypatch):
    """换到一个空的地方，那里的 .env 由测试来写。"""
    for name in ("MODEL", "MODEL_KEY", "FILES_DIR"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.chdir(tmp_path)
    (tmp_path / "files").mkdir()
    (tmp_path / "files" / "钥匙.txt").write_text("仓库钥匙在前台。", encoding="utf-8")
    return tmp_path / ".env"


@pytest.mark.parametrize(
    ("lines", "says"),
    [
        ("FILES_DIR=files", "model"),
        ("MODEL=real\nFILES_DIR=files", "MODEL_KEY"),
        ("MODEL=fake\nFILES_DIR=nowhere", "files_dir"),
        ("MODEL=fake\nFILES_DIR=.", ".txt"),
    ],
)
def test_wrong_settings_stop_it_and_say_which(env_file, lines, says):
    env_file.write_text(lines, encoding="utf-8")
    with pytest.raises(SystemExit) as stop:
        load_settings()
    assert says in str(stop.value)


def test_a_misspelt_key_is_not_printed(env_file):
    env_file.write_text("MODEL=real\nFILES_DIR=files\nMODEL_KYE=made-up-123", encoding="utf-8")
    with pytest.raises(SystemExit) as stop:
        load_settings()
    assert "made-up-123" not in str(stop.value)
```

`.env.example`：

```text
# fake 不联网、不花钱；real 要有 MODEL_KEY
MODEL=fake
FILES_DIR=files
```

PR 描述：

```text
DOC-1 问公司文件，从脚本改成服务

为什么：原来的接口把上一个人的问题也交给模型，下一个人会在回答里看到。
改了：问题走 POST，不留记录；设置少了或错了，一开就停；模型从外面交进来，回答和 /health 都写着是哪个。
试过：两个人轮着问，互相看不到；测试 8 个全过，没有密钥，也没联网；重新 clone 一份，照 README 开得起来。
没动：不能接着上一句问了，要先有登录才能一人记一份，另开票。真的模型还没接。现在谁都能来问，先别放到公司外面。
```

### 常见错误（只给 AI 看）

- 看到“病假”那句冒出来，只在回答里把它滤掉。它还是交给了模型，换个问法又出来。
- `asked` 改成用一个字典，按 IP 分开。一间办公室常常是同一个 IP，还是混在一起。
- `Settings()` 写在 `app/settings.py` 最外面，一 `import` 就读，测试还没换地方，就先停了。
- 把 `SecretStr` 当成锁。打印的时候它是星号，`get_secret_value()` 一拿就出来，拿出来再放进日志，一样漏。
- `/health` 里去问模型。
- 说 `Error loading ASGI app`：开的命令里忘了 `--factory`，或者写成了 `app.main:app`。
- 公司的真文件，能不能放进来，能不能贴给 AI，先问清楚。

### 讲清楚

1. 一分钟讲给办公室主任听：阿拓说能用，为什么还不能直接给大家用？
2. 英文试一句：Why does your service refuse to start when a setting is missing?

答案要点（只给 AI 看）：

1. 他一个人用是好的。两个人用，后一个会看到前一个问过什么，日志里也留着。现在每次都从空白开始，代价是不能接着上一句问。
2. Because the wrong default would look normal. If it quietly used the fake model, everyone would get answers and nobody would notice. Stopping costs a new teammate half a minute, and the error says which setting is missing.

### 下一个主题

助手开起来了，价目表上个月改过一次。它还在报旧的。
