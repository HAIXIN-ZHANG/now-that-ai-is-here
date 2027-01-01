---
name: 要动手的事，先停下来等人点头
line: 她点头的时候，客人已经又改过一次了。助手照着旧的改了回去。
need: 会一点 SQL 和事务，写过 FastAPI 接口，知道工具调用是模型说、代码做
time: 约 75 分钟
out: 一个会停下来等组长的助手，重启了记得，点两次只做一次
where: docs-assistant
checked: 2026-12-30
---
## 讲解

老葛给人剪院子里的树。东边有一根大枝，压着屋檐了，他把梯子架好，锯子拿上去，又下来，给主人家打了个电话。

小枝他不问，剪错了明年还长。这一根，锯下来就接不回去了。

主人在外地开会，说，晚上回你。

### 哪些要问

样样都问，主人一天接二十个电话，到后来不听就说“行行行”。那样问了跟没问一样。

所以分一分。看一看、量一量，不用问。做错了马上能改回来的，做了再说一声。接不回去的，花别人钱的，会惊动客人的，先停下来。

停下来问的时候，要把打算做的事说死：哪一根，锯到哪儿。只问一句“东边的我弄一下可以吧”，对方点的头，不知道点给了什么。

### 晚上才回话

天黑了，老葛回家了。第二天来的是他徒弟。

要是这件事只记在老葛脑子里，徒弟站在树下，什么也不知道，主人打电话来说“锯吧”，他问，锯什么？

程序也会换班。发一个新版本，它就关掉重开，记在内存里的，全没了。等人点头，可能等一夜，等一个周末。做到哪一步了，要记在本子上，也就是存进数据库。

代价是本子也得管：里面有客人的话，留多久，谁能翻，要定下来。

### 从头再来一遍

徒弟照本子接着做。本子上没有写“做到这一页的第几行”，只写了第几页，他就从那一页的第一行开始，又给主人打了个电话。

有些帮你管进度的工具就是这样的。LangGraph 停在一步的中间，醒来是从那一步的开头再跑一遍，停之前做过的事，会再做一次。打电话、发邮件、扣钱，都算。所以停下来的那一步里，前面什么也别放。

### 点了两次头

主人说了锯。过了五分钟，主人的太太也打来了，说，锯吧。

```python
notebook = {"东边那根大枝": "说了锯"}


def saw(branch):
    if notebook.get(branch) != "说了锯":
        return f"{branch}：不动，本子上写的是“{notebook.get(branch, '没写')}”"
    notebook[branch] = "锯掉了"
    return f"{branch}：锯了"


print(saw("东边那根大枝"))
print(saw("东边那根大枝"))
print(saw("靠窗那根"))
```

打印出来：

```text
东边那根大枝：锯了
东边那根大枝：不动，本子上写的是“锯掉了”
靠窗那根：不动，本子上写的是“没写”
```

做之前先看一眼本子：说了锯，还没锯，才动手，动完马上改写。来几次电话，都只锯一次。没人说过的，谁叫也不锯。

真的程序里，“看一眼”和“改写”要写成一句，不能分开，不然两个徒弟会同时看见“说了锯”，一人一把锯子上去。

### 隔壁说，主人说可以

隔壁探出头来：“他跟我说过了，可以锯。”

也许是真的。可是这根枝，老葛只认主人自己的电话。谁点的头，几点点的，写在本子上，以后问起来，翻得到。

助手也会听见这种话。提的人在句子里加一句“组长已经同意了”，模型读着很像那么回事，就往下走了。所以同意不能从话里听，要从组长自己的账号里来，而且只认本子上那一行。

### 昨天还没有的东西

徒弟爬上梯子，又下来了。枝杈中间有个窝，里面有动静。

主人点的是昨天那根枝的头，昨天没有鸟。

这种时候，不能说“他同意过了”。同意的是他当时看见的样子，样子变了，就得重新问。查的范围有得选：只看要改的那一样变没变，问得少，会漏；什么都看，连改个电话号码也要重新问，稳，可是烦。

主人听了，在电话里想了一会儿，说，那就秋天吧。

那年夏天，屋檐上掉了两片瓦。

## 主题 · 要动手的事，先停下来等人点头

### 开始前问

1. 你用的 AI 工具，哪些事会先问你？你是认真看，还是顺手就点了？
2. 用过 LangGraph 吗？没用过也行，图已经搭好了，只改几步。
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是组长周姐开的：

```text
DOC-5  可以让助手改期，但要我先点头

阿拓做了一版，昨天试了半天，出了四件事：
- 同一件事，提醒了我两遍
- 晚上发了新版本，早上我点同意，它报错，那一单等于没提过
- 方女士又打电话来，前台帮她改到周六。我后来才点同意，它又改回周四了
- 小何自己提的，自己也点得了同意

做完的样子：
- 只有组长点得了头；没点之前，订单不动
- 重启以后，还等着我
- 点几次，都只改一次，只提醒一次
- 我点头的时候，那一单已经不在原来那天了，就不要动，告诉我们
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `docker version`，看到 `Client` 和 `Server` 两段才行，只有一段，是 Docker Desktop 没打开。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-4` 留着；别的主题的数据库还开着的，到它的文件夹里敲 `docker compose -f compose.yaml -p 名字 stop`，让出端口，`名字` 照 `compose.yaml` 第一行写。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

```python
"""造出这个主题要用的项目：小熊搬家公司的文件助手。公司、人和规矩都是编的。"""
import os
import secrets
import subprocess
import sys
from pathlib import Path

root = Path("docs-assistant")
if root.exists():
    sys.exit("这里已经有一个 docs-assistant，什么都没动")

# 这一份自己的记号，项目名和数据库名都带着它，不会和别的撞上
MARK = secrets.token_hex(3)


def put(name, text):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.lstrip("\n").replace("%MARK%", MARK), encoding="utf-8", newline="\n")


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

前台说一句话，助手找到那一单，请组长点头，再改日子。

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-5-%MARK% up -d --wait
4. uv run alembic upgrade head
5. uv run uvicorn --factory app.main:create_app --reload

这一份是缩小的：只有改期这一件事，查文件的那半先拿掉了。
测试：uv run pytest。它每次自己新建一个数据库，跑完就删掉。

下面几句只认这一份，在这个文件夹里敲：

看表：docker compose -f compose.yaml -p docs-assistant-5-%MARK% exec db psql -U postgres docs_%MARK%
停掉：docker compose -f compose.yaml -p docs-assistant-5-%MARK% stop
全删以前先看：docker compose --dry-run -f compose.yaml -p docs-assistant-5-%MARK% down -v
它只说会删什么，不动手。每一行都带着 %MARK%，才去掉 --dry-run 再敲一次。有别的，或者一行也没有，就停。
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "alembic>=1.13",
    "fastapi[standard]>=0.115",
    "langgraph>=1.0",
    "langgraph-checkpoint-postgres>=3.0",
    "psycopg[binary,pool]>=3.2",
    "pydantic-settings>=2.6",
    "sqlalchemy>=2.0",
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
put(".env.example", "DATABASE_URL=postgresql+psycopg://postgres:practice@127.0.0.1:55432/docs_%MARK%\n")
put("compose.yaml", r'''
name: docs-assistant-5-%MARK%

services:
  db:
    image: pgvector/pgvector:pg18
    environment:
      POSTGRES_PASSWORD: practice
      POSTGRES_DB: docs_%MARK%
    ports: ["127.0.0.1:55432:5432"]
    volumes: ["db:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "docs_%MARK%"]
      interval: 1s
      retries: 30
volumes:
  db:
''')
put("alembic.ini", r'''
[alembic]
script_location = migrations
prepend_sys_path = .
path_separator = os
''')
put("migrations/env.py", r'''
from alembic import context
from sqlalchemy import create_engine

from app.settings import load_settings

# 测试会自己给一个地址；平时用 .env 里的
url = context.config.attributes.get("url") or load_settings().database_url.get_secret_value()

with create_engine(url).connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()
''')
put("migrations/script.py.mako", r'''
"""${message}"""
from alembic import op

revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
''')
put("migrations/versions/0001_bookings.py", r'''
"""订单，还有发给组长的提醒"""
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.execute("""
        CREATE TABLE bookings (
            code text PRIMARY KEY,
            customer text NOT NULL,
            slot text NOT NULL
        )
    """)
    op.execute("""
        INSERT INTO bookings VALUES
            ('B-101', '林先生', '周二上午'),
            ('B-102', '方女士', '周三下午'),
            ('B-103', '高先生', '周四上午')
    """)
    op.execute("""
        CREATE TABLE notices (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            text text NOT NULL
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE notices, bookings")
''')
put("app/__init__.py", "")
put("app/settings.py", r'''
import os

from dotenv import dotenv_values
from pydantic import SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    database_url: SecretStr


def local_address(address: str) -> URL:
    """只认这台电脑上的练习库。地址后面多带一截，或者终端里留着这几个变量，真正连到的会是别处。"""
    left = [name for name in ("PGHOSTADDR", "PGSERVICE", "PGSERVICEFILE") if name in os.environ]
    if left:
        raise SystemExit(f"先不开。终端里留着 {'、'.join(left)}，先 unset 再来。")
    url = make_url(address)
    at_home = url.host in ("127.0.0.1", "localhost") and url.port
    if url.drivername != "postgresql+psycopg" or not at_home or url.query:
        raise SystemExit("先不开。数据库的地址只能是 postgresql+psycopg://…@127.0.0.1:端口/库名，后面不带别的。")
    return url


def load_settings() -> Settings:
    try:
        settings = Settings()
    except ValidationError as error:
        raise SystemExit(f"设置不对，先不开。\n{error}") from None
    # 终端里留着的同名变量会盖过 .env，指到的可能是别人的数据库
    if settings.database_url.get_secret_value() != dotenv_values(".env").get("DATABASE_URL"):
        raise SystemExit("先不开。DATABASE_URL 不是 .env 里写的那个，是终端里留着的。\n敲 unset DATABASE_URL 再来。还没有 .env 的，先 cp .env.example .env。")
    local_address(settings.database_url.get_secret_value())
    return settings
''')
put("app/db.py", r'''
from sqlalchemy import Engine, create_engine

from app.settings import Settings


def make_engine(settings: Settings) -> Engine:
    return create_engine(settings.database_url.get_secret_value())
''')
put("app/people.py", r'''
"""谁在说话。口令是编的，只在练习里用。"""
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

PRETEND = {"he-demo": ("小何", "前台"), "zhou-demo": ("周姐", "组长")}


def signed_in(sent: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())]) -> tuple[str, str]:
    """返回名字和组。"""
    if sent.credentials not in PRETEND:
        raise HTTPException(401, "请先登录")
    return PRETEND[sent.credentials]
''')
put("app/model.py", r'''
"""假的模型，不联网，不花钱。它看完前面说过的，决定下一步：叫一个工具，或者说一句话。"""
import re


def decide(messages: list[dict]) -> dict:
    asked = messages[0]["text"]
    code = re.search(r"B-\d+", asked)
    slot = re.search(r"周[一二三四五六日][上下]午", asked)
    last = messages[-1]
    if last["role"] == "user":
        if not code:
            return {"text": "要改哪一单？把单号告诉我，像 B-102。"}
        return {"tool": "find_booking", "code": code[0]}
    if last["role"] == "tool" and last["name"] == "find_booking":
        if not last["found"]:
            return {"text": f"没有 {code[0]} 这一单。"}
        if not slot:
            return {"text": f"{code[0]} 现在是{last['slot']}。"}
        return {"tool": "move_booking", "code": code[0], "from_slot": last["slot"], "to_slot": slot[0]}
    return {"text": last["text"]}
''')
put("tests/conftest.py", r'''
import os
import secrets
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from dotenv import dotenv_values
from sqlalchemy import create_engine, text

from app.settings import local_address

# 只借这个地址连上去。库每次新建一个，名字随机，原来有的一个也不碰
SERVER = local_address(os.environ.get("TEST_DATABASE_URL") or dotenv_values(".env")["DATABASE_URL"])


def on_server(words: str) -> None:
    with create_engine(SERVER, isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(words))


@pytest.fixture(scope="session")
def database():
    url = SERVER.set(database=f"docs_test_{secrets.token_hex(4)}")
    on_server(f"CREATE DATABASE {url.database}")  # 建不成就停在这里，后面的删也轮不到
    try:
        config = Config(Path(__file__).parent.parent / "alembic.ini")
        config.attributes["url"] = url
        command.upgrade(config, "head")
        yield create_engine(url)
    finally:
        on_server(f"DROP DATABASE {url.database} WITH (FORCE)")  # 只删这一次刚建成的


@pytest.fixture
def engine(database):
    with database.begin() as db:
        db.execute(text("TRUNCATE notices"))
        db.execute(text("UPDATE bookings SET slot = '周三下午' WHERE code = 'B-102'"))
    return database
''')
commit("小何", "2026-12-21", "三张编的订单，还有测试用的数据库")

put("app/agent.py", r'''
"""想一步，做一步。查订单可以直接查；改日子，先停下来等组长。"""
import operator
from typing import Annotated, TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt
from sqlalchemy import Engine, text

from app.model import decide


class State(TypedDict):
    messages: Annotated[list[dict], operator.add]


def build_agent(engine: Engine):
    def think(state: State) -> dict:
        return {"messages": [{"role": "assistant", **decide(state["messages"])}]}

    def find(state: State) -> dict:
        code = state["messages"][-1]["code"]
        with engine.connect() as db:
            slot = db.execute(text("SELECT slot FROM bookings WHERE code = :code"), {"code": code}).scalar()
        return {"messages": [{"role": "tool", "name": "find_booking", "found": slot is not None, "slot": slot}]}

    def move(state: State) -> dict:
        call = state["messages"][-1]
        with engine.begin() as db:
            db.execute(
                text("INSERT INTO notices (text) VALUES (:text)"),
                {"text": f"请组长看一下：{call['code']} 从{call['from_slot']}改到{call['to_slot']}"},
            )
        agree = interrupt({"code": call["code"], "from_slot": call["from_slot"], "to_slot": call["to_slot"]})
        if not agree:
            said = f"组长没同意，{call['code']} 没有动。"
        else:
            with engine.begin() as db:
                db.execute(
                    text("UPDATE bookings SET slot = :slot WHERE code = :code"),
                    {"slot": call["to_slot"], "code": call["code"]},
                )
            said = f"改好了，{call['code']} 改到{call['to_slot']}。"
        return {"messages": [{"role": "tool", "name": "move_booking", "text": said}]}

    def next_step(state: State) -> str:
        return {"find_booking": "find", "move_booking": "move"}.get(state["messages"][-1].get("tool"), END)

    graph = StateGraph(State)
    graph.add_node("think", think)
    graph.add_node("find", find)
    graph.add_node("move", move)
    graph.add_edge(START, "think")
    graph.add_conditional_edges("think", next_step, ["find", "move", END])
    graph.add_edge("find", "think")
    graph.add_edge("move", "think")
    return graph.compile(checkpointer=InMemorySaver())
''')
put("app/main.py", r'''
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends, FastAPI
from langgraph.types import Command
from pydantic import BaseModel
from sqlalchemy import Engine

from app.agent import build_agent
from app.db import make_engine
from app.people import signed_in
from app.settings import load_settings

Who = Annotated[tuple[str, str], Depends(signed_in)]


class Asked(BaseModel):
    text: str


class Decision(BaseModel):
    agree: bool


def create_app(engine: Engine | None = None) -> FastAPI:
    engine = engine or make_engine(load_settings())
    agent = build_agent(engine)
    app = FastAPI(title="改期助手")

    def run(what, request_id: UUID) -> dict:
        state = agent.invoke(what, {"configurable": {"thread_id": str(request_id)}})
        if "__interrupt__" in state:
            return {"id": request_id, "state": "等组长点头", "change": state["__interrupt__"][0].value}
        return {"id": request_id, "state": "完了", "reply": state["messages"][-1]["text"]}

    @app.post("/ask")
    def ask(asked: Asked, who: Who) -> dict:
        return run({"messages": [{"role": "user", "text": asked.text}]}, uuid4())

    @app.post("/waiting/{request_id}")
    def decide(request_id: UUID, decision: Decision, who: Who) -> dict:
        return run(Command(resume=decision.agree), request_id)

    return app
''')
commit("阿拓", "2026-12-22", "助手能改期了，改之前先问组长", "我点了一次同意，真的改了。")

git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

这一份带着自己的记号，六个随便编的字母和数字，项目名和数据库名里都有，像 `docs-assistant-5-3fa9c1`、`docs_3fa9c1`。端口上开着的要是别的数据库，里面没有这个名字，程序连不上，也就不会动到它。以前造过这个主题的，旧脚本里没有这几道检查：用上面这份盖掉它，旧项目改个名留着，再造一份新的。自己写的代码抄过来，`.env`、`compose.yaml` 和 `tests/conftest.py` 用新的。

终端里留着的变量，会盖过文件里写的，也不说。先看一眼，每开一个新终端都再看一次：

```bash
env | cut -d= -f1 | grep -E '^(DATABASE_URL|TEST_DATABASE_URL|COMPOSE_|PGHOSTADDR|PGSERVICE)'
```

它只打名字，不打值。打出来的，一个一个 `unset`，什么都不打了才往下做。

运行 `uv run make_docs_assistant.py`，再进去看说明：

```bash
cd docs-assistant
cat README.md
```

照里面的，从第 1 句敲到第 4 句，一次一句，编号和括号里的说明不用敲。第 3 句是开数据库，它报了错，就停下来先弄好，后面的都别敲。

第一次要下载几个包和一个数据库镜像，镜像约 700 MB，都不花钱。

这一份是缩小的：只有改期这一件事。模型是假的，照规矩决定下一步叫哪个工具，它只认得“把 B-102 改到周四下午”这样的话。小何的口令是 `he-demo`，周姐是 `zhou-demo`，都是编的。

### 跳过小题

1. （第 1 步）停下来等之前发了提醒，醒来为什么又发了一次？
2. （第 3 步）进度已经存进数据库了，为什么还要另外一张表，记着谁点了头？
3. （第 4 步）点头以后，改订单的那句 `UPDATE`，`WHERE` 里除了单号，还要写什么？

### 学完能做到

- 把一个会动手的助手，拆成“提、等、做”三步，说得出每一步重跑一遍会怎样。
- 让等待的事重启以后还在，点两次也只做一次。
- 说得出什么时候一张表就够，什么时候才用得上图。

### 不讲

Agent 是什么（看“手写一个 Agent 循环”）、LangGraph 从头学（看“什么时候该用框架”）、真的登录、发短信、待办放几天算过期。

### 依据

[LangGraph：停下来等人](https://docs.langchain.com/oss/python/langgraph/interrupts)、[LangGraph：存进度](https://docs.langchain.com/oss/python/langgraph/persistence)、[Postgres：UPDATE](https://www.postgresql.org/docs/current/sql-update.html)、[Postgres：行锁](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装成小何提一件，再装成周姐点头，把票上四件事一件一件弄出来 | 四件都亲眼看到；每件指得出是哪几行 |
| 2 | 开分支 `doc-5-approval`；进度从内存换到 Postgres | 提一件，停掉服务再开，点头，订单真的改了 |
| 3 | 加一张 `proposals` 表；把一步拆成三步：提、等、做 | 提醒只有一条；没点头的在 `/waiting` 里看得到；小何点头，回 403 |
| 4 | 点几次都只做一次；那一单不在原来那天了就不动；先说不行再说行，以先说的为准 | 三种各试一次，订单、`proposals` 和回话，三处说的是同一件事 |
| 5 | 写测试，专门试“记下点头以后断了”和“改完订单以后断了”；写 PR 描述，回阿拓的一条评论 | 测试全绿，去掉 `slot = :from_slot` 会变红；说得出这个项目不用 LangGraph 行不行 |

### 清理

- 停掉服务、整个不要了，都用 `README.md` 最后那几句，它们只认这一份。全删以前先敲带 `--dry-run` 的那句，它写着 `Removed`，其实什么也没动。每一行都带着自己的记号，才去掉 `--dry-run` 再敲一次。有别的，或者一行也没有，就停：多半是连到另一个 Docker 去了。

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：两个人，两个口令。先走一遍顺的。
- 开：`uv run uvicorn --factory app.main:create_app --reload`。说话和看表：

  ```bash
  say() { curl -s http://127.0.0.1:8000$2 -H "Authorization: Bearer $1" -H 'Content-Type: application/json' -d "$3"; echo; }
  sql() { docker compose -f compose.yaml exec -T db psql -U postgres "$(grep -o 'docs_[0-9a-f]*$' .env)" -c "$1"; }
  say he-demo /ask '{"text":"把 B-102 改到周四下午"}'
  say zhou-demo /waiting/把上面的id贴在这里 '{"agree":true}'
  sql 'SELECT * FROM bookings'
  sql 'SELECT * FROM notices'
  ```

  Windows 上中文容易出错，改在 `/docs` 里，点 Authorize 填口令再试。
- 四件怎么弄出来：看 `notices` 有两行；提一件，停掉服务再开，再点头，是 500；提一件，用 `sql "UPDATE bookings SET slot = '周六上午' WHERE code = 'B-102'"` 当作前台改过，再点头；用 `he-demo` 去点头。
- 注意 `--reload`：存一次代码，服务就重开，也会忘光。第一件和第三件要在没存代码的时候试。
- 提示：① `move` 里，`interrupt` 前面有一句 `INSERT`。 ② `InMemorySaver` 这个名字说了什么？ ③ `UPDATE` 的 `WHERE` 里只有单号。 ④ `who` 接到了，用了吗？
- 必讲：官方说明里写着，醒来是从这一步的开头再跑，不是从 `interrupt` 那一行接着跑。
- 过关前问：把 `INSERT` 挪到 `interrupt` 后面，提醒就只有一条了。对不对？
- 参考答案：是只有一条，可是点完头才发，周姐一直不知道有事等她。要拆成前后两步。

**第 2 步**
- 先讲：`checkpointer` 就是记进度的本子，换一本就行，图不用动。
- 提示：① `ConnectionPool(url, kwargs={…}, open=True)`，三样设置照官方说明抄：`autocommit=True`、`prepare_threshold=0`、`row_factory=dict_row`。 ② SQLAlchemy 的地址开头是 `postgresql+psycopg://`，它要的是 `postgresql://`，用 `engine.url.set(drivername="postgresql")` 换；`render_as_string(hide_password=False)`，不然密码是三个星号。 ③ `PostgresSaver(pool).setup()` 建它自己的四张表，重跑没事。 ④ 关的时候 `pool.close()`，放在 `lifespan` 里。
- 它的表不归 Alembic 管，升级这个包，表的样子也由它自己改。放同一个数据库，备份一次都有；分开放，它出事不连累订单。这里放一起。
- 过关前问：这四张表里，有没有客人说过的话？
- 参考答案：有，整段对话都在。所以什么时候删、谁能查，跟订单一样要管。

**第 3 步**
- 先讲：先在纸上写三步，每一步问一句：这步从头再跑一遍，会不会多做一次？
- 必讲：`ask_manager` 存一行 `proposals`，再发提醒；`wait` 里只有 `interrupt`；`move` 才动订单。`proposals` 的 `id` 就用 `thread_id`，`ON CONFLICT (id) DO NOTHING`，真的多了一行，才发提醒，两句在一个事务里。
- 提示：① 状态有五种：`waiting`、`agreed`、`refused`、`done`、`stale`，用 `CHECK` 管住。 ② `/waiting` 从 `proposals` 里查，不去翻 LangGraph 的表，那是它的，说不定哪天换样子。 ③ 谁提的要带进 `State`，`asked_by`。
- 只有组长能看 `/waiting`，也只有组长能点头。这里回 403，不用 404：大家都知道有这回事，只是轮不到他。
- 要不要不许“自己提、自己点”？周姐自己提的，让她自己点，省事，少一双眼睛。钱多的就该两个人。请他定，写进 PR。
- 过关前问：醒来的时候，`Command(resume=…)` 里可以带一句“同意”。为什么不靠它？
- 参考答案：谁都叫得醒它。点没点头、谁点的，以表里那一行为准，查得到，也只写得进去一次。

**第 4 步**
- 先讲：每一句改动，都写成“还是那个样子，才改”。
- 提示：① 点头：`UPDATE proposals SET status = … WHERE id = :id AND status = 'waiting'`，晚来的那次一行也改不到。 ② 动手：先 `SELECT … FOR UPDATE` 锁住这一行，是 `agreed` 才往下走。 ③ 改订单：`WHERE code = :code AND slot = :from_slot`，一行也没改到，就是 `stale`。 ④ 改订单和写 `done`，在同一个事务里。
- 顺序要紧：先把点头记进表里，再叫醒图。反过来，图醒了去看表，还没有人点头。
- 查得多宽，让他选：只比日子，客人换了地址也照改；什么都比，改个电话也要重新问。搬家改期，地址变了也许派的车就不一样，所以两种都说得通，写进 PR。
- 还有一种它看不出来：客人改到周六，又改回周三。日子对得上，照改。这里改了也没错，她点头的就是从周三改到周四。要是中间动过一次就得重新问，给订单加一格 `version`，每改一次加一，提的时候记下，动手时比它。
- 同一个答案再来一次，照样回 200 和同一句话；相反的答案，回 409。
- 过关前问：周姐点了头，刚记进表里，程序就断了。这一单现在是什么样，谁会来接着做？
- 参考答案：表里是 `agreed`，订单没动，`/waiting` 里也没有它了。她再点一次就接上了，可是她不知道要再点。所以要有人隔一阵子查一次“`agreed` 了很久还没 `done`”的，叫醒它们。这张票先不做，写进 PR。

**第 5 步**
- 先讲：断在哪儿，就在测试里只做到哪儿。不用真的去关程序。
- 至少八件：没点头不动；提醒一条；提的人点不了；换一个新的 `create_app` 还记得；不在原来那天的不动；先不行后行是 409；记下点头以后断了，再点一次接得上；改完订单以后断了，再来也不多改。
- 最后那件要造得刁一点：改完以后，客人又改回了原来那天，周姐再点一次。这时日子又对得上了，只有“已经是 `done`”拦得住它。随便改到周六来测，去掉状态那道检查，测试照样绿。
- 两个人同时点：`ThreadPoolExecutor(2)`，两次都是 200，订单只改一次。
- `tests/conftest.py` 里要加上 `proposals`，每次清空。
- 弄坏一次：去掉 `AND slot = :from_slot`，看哪几个红。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“现在点没点头、改没改，全在 `proposals` 里。那 LangGraph 还留着干什么？提的时候写一行，点头的时候改一行，两个接口就完了。”
- 他说得对，就这一件事，两个接口、一张表就够了，少四张表，少一个包，也没有“从头再跑”这种坑。留着它的理由，要等到真的有：点完头，助手还要接着想下一步，比如改完日子再去查有没有车，没有车，再回头问客人。那时候“做到哪儿了”就不止一格。
- 所以两种回答都可以：现在就拿掉，或者留着，说清楚是为了哪一件排在后面的事。只说“以后可能用得到”，就再问一遍：“哪一件？”

### 跳过小题的答案（只给 AI 看）

1. 醒来是从那一步的开头再跑，停之前的那几句又做了一遍。
2. 进度是框架的，记的是做到哪儿。谁、什么时候、点了什么头，是公司的事，要查得到，也要挡得住第二次。
3. 原来的日子。现在不是那天了，就一行也改不到，不会盖掉别人改的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`migrations/versions/` 里新的那份，编号会不一样，`down_revision` 是 `0001`：

```python
"""等组长点头的改动，一件一行"""
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.execute("""
        CREATE TABLE proposals (
            id uuid PRIMARY KEY,
            code text NOT NULL REFERENCES bookings (code),
            from_slot text NOT NULL,
            to_slot text NOT NULL,
            asked_by text NOT NULL,
            status text NOT NULL DEFAULT 'waiting'
                CHECK (status IN ('waiting', 'agreed', 'refused', 'done', 'stale')),
            decided_by text,
            created_at timestamptz NOT NULL DEFAULT now()
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE proposals")
```

`app/proposals.py`：

```python
"""点没点头，以这张表为准。每一步都写成“还是那个样子，才改”。"""
from uuid import UUID

from sqlalchemy import Engine, text


def propose(engine: Engine, id: UUID, code: str, from_slot: str, to_slot: str, asked_by: str) -> None:
    """同一件事再来一遍，不会多一行，也不会多提醒一次。"""
    with engine.begin() as db:
        new = db.execute(
            text("""
                INSERT INTO proposals (id, code, from_slot, to_slot, asked_by)
                VALUES (:id, :code, :from_slot, :to_slot, :asked_by)
                ON CONFLICT (id) DO NOTHING
            """),
            {"id": id, "code": code, "from_slot": from_slot, "to_slot": to_slot, "asked_by": asked_by},
        ).rowcount
        if new:
            db.execute(
                text("INSERT INTO notices (text) VALUES (:text)"),
                {"text": f"请组长看一下：{code} 从{from_slot}改到{to_slot}，{asked_by}提的"},
            )


def waiting(engine: Engine) -> list[dict]:
    with engine.connect() as db:
        rows = db.execute(text("""
            SELECT id, code, from_slot, to_slot, asked_by FROM proposals
            WHERE status = 'waiting' ORDER BY created_at
        """))
        return [dict(row) for row in rows.mappings()]


def decide(engine: Engine, id: UUID, agree: bool, by: str) -> str | None:
    """记下组长怎么说。已经说过的，不改，把当时的说法还回去。"""
    with engine.begin() as db:
        db.execute(
            text("UPDATE proposals SET status = :status, decided_by = :by WHERE id = :id AND status = 'waiting'"),
            {"status": "agreed" if agree else "refused", "by": by, "id": id},
        )
        return db.execute(text("SELECT status FROM proposals WHERE id = :id"), {"id": id}).scalar()


def carry_out(engine: Engine, id: UUID) -> str:
    """真的去改。来几次都只改一次；那一单现在不在原来那天，就不动。"""
    with engine.begin() as db:
        row = db.execute(text("SELECT * FROM proposals WHERE id = :id FOR UPDATE"), {"id": id}).one()
        status = row.status
        if status == "agreed":
            moved = db.execute(
                text("UPDATE bookings SET slot = :to_slot WHERE code = :code AND slot = :from_slot"),
                {"to_slot": row.to_slot, "code": row.code, "from_slot": row.from_slot},
            ).rowcount
            status = "done" if moved else "stale"
            db.execute(text("UPDATE proposals SET status = :status WHERE id = :id"), {"status": status, "id": id})
    return {
        "waiting": f"{row.code} 还没有人点头，没有动。",
        "refused": f"组长没同意，{row.code} 没有动。",
        "done": f"改好了，{row.code} 改到{row.to_slot}。",
        "stale": f"{row.code} 后来有人改过，不是{row.from_slot}了，这次没有动。请重新提一次。",
    }[status]
```

`app/progress.py`：

```python
"""助手做到哪一步，存在同一个 Postgres 里，重启也还在。"""
from langgraph.checkpoint.postgres import PostgresSaver
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from sqlalchemy import Engine


def open_progress(engine: Engine) -> tuple[ConnectionPool, PostgresSaver]:
    url = engine.url.set(drivername="postgresql").render_as_string(hide_password=False)
    # 后面三样是它的文档要求的
    pool = ConnectionPool(url, kwargs={"autocommit": True, "prepare_threshold": 0, "row_factory": dict_row}, open=True)
    saver = PostgresSaver(pool)
    saver.setup()  # 建它自己的几张表，建过了就什么也不做
    return pool, saver
```

`app/agent.py` 改了的几处：

```diff
@@
 from typing import Annotated, TypedDict
+from uuid import UUID
 
-from langgraph.checkpoint.memory import InMemorySaver
+from langchain_core.runnables import RunnableConfig
+from langgraph.checkpoint.base import BaseCheckpointSaver
 from langgraph.graph import END, START, StateGraph
@@
 from app.model import decide
+from app.proposals import carry_out, propose
 
@@
     messages: Annotated[list[dict], operator.add]
+    asked_by: str
 
 
-def build_agent(engine: Engine):
+def build_agent(engine: Engine, checkpointer: BaseCheckpointSaver):
     def think(state: State) -> dict:
@@
 
-    def move(state: State) -> dict:
+    def ask_manager(state: State, config: RunnableConfig) -> dict:
         call = state["messages"][-1]
-        with engine.begin() as db:
-            db.execute(
-                text("INSERT INTO notices (text) VALUES (:text)"),
-                {"text": f"请组长看一下：{call['code']} 从{call['from_slot']}改到{call['to_slot']}"},
-            )
-        agree = interrupt({"code": call["code"], "from_slot": call["from_slot"], "to_slot": call["to_slot"]})
-        if not agree:
-            said = f"组长没同意，{call['code']} 没有动。"
-        else:
-            with engine.begin() as db:
-                db.execute(
-                    text("UPDATE bookings SET slot = :slot WHERE code = :code"),
-                    {"slot": call["to_slot"], "code": call["code"]},
-                )
-            said = f"改好了，{call['code']} 改到{call['to_slot']}。"
+        id = UUID(config["configurable"]["thread_id"])
+        propose(engine, id, call["code"], call["from_slot"], call["to_slot"], state["asked_by"])
+        return {}
+
+    def wait(state: State) -> dict:
+        # 醒来的时候，这一步会从头再跑，所以停下来之前什么也不做
+        call = state["messages"][-1]
+        interrupt({"code": call["code"], "from_slot": call["from_slot"], "to_slot": call["to_slot"]})
+        return {}
+
+    def move(state: State, config: RunnableConfig) -> dict:
+        said = carry_out(engine, UUID(config["configurable"]["thread_id"]))
         return {"messages": [{"role": "tool", "name": "move_booking", "text": said}]}
@@
     def next_step(state: State) -> str:
-        return {"find_booking": "find", "move_booking": "move"}.get(state["messages"][-1].get("tool"), END)
+        return {"find_booking": "find", "move_booking": "ask_manager"}.get(state["messages"][-1].get("tool"), END)
 
@@
     graph.add_node("find", find)
+    graph.add_node("ask_manager", ask_manager)
+    graph.add_node("wait", wait)
     graph.add_node("move", move)
     graph.add_edge(START, "think")
-    graph.add_conditional_edges("think", next_step, ["find", "move", END])
+    graph.add_conditional_edges("think", next_step, ["find", "ask_manager", END])
     graph.add_edge("find", "think")
+    graph.add_edge("ask_manager", "wait")
+    graph.add_edge("wait", "move")
     graph.add_edge("move", "think")
-    return graph.compile(checkpointer=InMemorySaver())
+    return graph.compile(checkpointer=checkpointer)
```

`app/main.py`：

```python
from contextlib import asynccontextmanager
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends, FastAPI, HTTPException
from langgraph.types import Command
from pydantic import BaseModel
from sqlalchemy import Engine

from app import proposals
from app.agent import build_agent
from app.db import make_engine
from app.people import signed_in
from app.progress import open_progress
from app.settings import load_settings

Who = Annotated[tuple[str, str], Depends(signed_in)]


def manager(who: Who) -> str:
    name, group = who
    if group != "组长":
        raise HTTPException(403, "要组长来点头")
    return name


class Asked(BaseModel):
    text: str


class Decision(BaseModel):
    agree: bool


def create_app(engine: Engine | None = None) -> FastAPI:
    engine = engine or make_engine(load_settings())
    pool, saver = open_progress(engine)
    agent = build_agent(engine, saver)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        yield
        pool.close()

    app = FastAPI(title="改期助手", lifespan=lifespan)

    def run(what, request_id: UUID) -> dict:
        state = agent.invoke(what, {"configurable": {"thread_id": str(request_id)}})
        if "__interrupt__" in state:
            return {"id": request_id, "state": "等组长点头", "change": state["__interrupt__"][0].value}
        return {"id": request_id, "state": "完了", "reply": state["messages"][-1]["text"]}

    @app.post("/ask")
    def ask(asked: Asked, who: Who) -> dict:
        return run({"messages": [{"role": "user", "text": asked.text}], "asked_by": who[0]}, uuid4())

    @app.get("/waiting")
    def waiting(name: Annotated[str, Depends(manager)]) -> list[dict]:
        return proposals.waiting(engine)

    @app.post("/waiting/{request_id}")
    def decide(request_id: UUID, decision: Decision, name: Annotated[str, Depends(manager)]) -> dict:
        status = proposals.decide(engine, request_id, decision.agree, name)
        if status is None:
            raise HTTPException(404, "没有这件事")
        if decision.agree == (status == "refused"):
            raise HTTPException(409, "这件事已经定过了，跟你这次说的不一样")
        # 先记下来，再叫醒它。叫醒的那句话不算数，算数的是表里那一行
        return run(Command(resume="看表"), request_id)

    return app
```

`tests/test_approval.py`：

```python
from concurrent.futures import ThreadPoolExecutor
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app import proposals
from app.main import create_app

HE = {"Authorization": "Bearer he-demo"}
ZHOU = {"Authorization": "Bearer zhou-demo"}


@pytest.fixture
def client(engine):
    with TestClient(create_app(engine)) as client:
        yield client


def ask(client):
    reply = client.post("/ask", json={"text": "把 B-102 改到周四下午"}, headers=HE).json()
    assert reply["state"] == "等组长点头"
    return reply["id"]


def say(client, id, agree=True, who=ZHOU):
    return client.post(f"/waiting/{id}", json={"agree": agree}, headers=who)


def one(engine, sql):
    with engine.connect() as db:
        return db.execute(text(sql)).scalar()


def slot(engine):
    return one(engine, "SELECT slot FROM bookings WHERE code = 'B-102'")


def test_nothing_moves_until_the_manager_agrees(client, engine):
    id = ask(client)
    assert slot(engine) == "周三下午"
    assert [row["id"] for row in client.get("/waiting", headers=ZHOU).json()] == [id]
    assert say(client, id).json()["reply"] == "改好了，B-102 改到周四下午。"
    assert slot(engine) == "周四下午"
    assert client.get("/waiting", headers=ZHOU).json() == []


def test_the_manager_is_told_once(client, engine):
    say(client, ask(client))
    assert one(engine, "SELECT count(*) FROM notices") == 1


def test_the_one_who_asks_cannot_agree(client, engine):
    assert say(client, ask(client), who=HE).status_code == 403
    assert slot(engine) == "周三下午"


def test_it_still_remembers_after_a_restart(client, engine):
    id = ask(client)
    with TestClient(create_app(engine)) as after:
        say(after, id)
    assert slot(engine) == "周四下午"


def test_a_booking_that_changed_meanwhile_is_left_alone(client, engine):
    id = ask(client)
    with engine.begin() as db:
        db.execute(text("UPDATE bookings SET slot = '周六上午' WHERE code = 'B-102'"))
    assert "没有动" in say(client, id).json()["reply"]
    assert slot(engine) == "周六上午"


def test_no_means_no_even_if_yes_comes_later(client, engine):
    id = ask(client)
    assert "没同意" in say(client, id, agree=False).json()["reply"]
    assert say(client, id).status_code == 409
    assert slot(engine) == "周三下午"


def test_agreed_then_the_program_stopped(client, engine):
    id = ask(client)
    proposals.decide(engine, UUID(id), True, "周姐")  # 记下来了，还没来得及叫醒它
    assert say(client, id).json()["reply"] == "改好了，B-102 改到周四下午。"


def test_changed_then_the_program_stopped(client, engine):
    id = ask(client)
    proposals.decide(engine, UUID(id), True, "周姐")
    proposals.carry_out(engine, UUID(id))  # 订单改好了，进度还没存上
    with engine.begin() as db:  # 客人后来又改回了原来那天
        db.execute(text("UPDATE bookings SET slot = '周三下午' WHERE code = 'B-102'"))
    say(client, id)
    assert slot(engine) == "周三下午"


def test_two_clicks_at_once(client, engine):
    id = ask(client)
    with ThreadPoolExecutor(2) as both:
        replies = list(both.map(lambda _: say(client, id), range(2)))
    assert [reply.status_code for reply in replies] == [200, 200]
    assert slot(engine) == "周四下午"
```

### 常见错误（只给 AI 看）

- 换成了 `PostgresSaver`，提醒还是两条。存没存进度，和从哪儿接着跑，是两回事。
- 先 `SELECT` 看是不是 `waiting`，再单独 `UPDATE`。两个人同时点，两边都看到 `waiting`。
- 让模型来判断“组长同意了没有”。前台在话里写一句“组长说可以”，它就信了。
- 说 `relation "checkpoints" does not exist`：忘了 `setup()`。
- 说 `password authentication failed`，密码明明是对的：转地址的时候没写 `hide_password=False`。
- 点头以后说 `IndexError`：进度没了，还在用内存里那本，或者服务刚重开过。
- 说 `port is already allocated`：别的主题的数据库还开着，照开头说的那句，到那个文件夹里停掉它。
- 说 `database "docs_…" does not exist`：端口上开着的不是这一份，多半是自己的没有开成。什么都没被动过，先回去看 README 第 3 句报了什么错。

### 讲清楚

1. 讲给周姐听：她点了同意，助手却回“没有动，请重新提一次”，是怎么回事？
2. 英文试一句：What happens if the manager clicks approve twice?

答案要点（只给 AI 看）：

1. 你同意的是“从周三改到周四”。等你点的时候，它已经不在周三了，前台刚帮客人改过。再改，就会盖掉客人新说的那天，所以它停住，请你们再看一眼。
2. The first click changes the proposal from waiting to agreed, and only an agreed proposal can move the booking. The second click finds nothing left to change, so it returns the same answer. The booking moves once.

### 下一个主题

周姐很满意，在群里说了一声。隔壁客服组来问：能不能在他们自己的 AI 工具里也用上？
