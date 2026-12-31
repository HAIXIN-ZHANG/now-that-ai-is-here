---
name: 文件放进来，改过的只换那一份
line: 价目表改成 520 了。它还在跟客人说 480。
need: 会一点 SQL 和事务，用 Compose 开过数据库，写过 pytest
time: 约 75 分钟
out: 一条跑几次都一样的命令：改过的换掉，拿走的拿走，坏的那份留着旧的
where: docs-assistant
checked: 2026-12-30
---
## 讲解

外婆家的米缸，从来没有见过底。

新米买回来，袋子剪个口，往上一倒。盖子盖上，看着满满的。吃到过年，有一天煮出来的饭发黄，她说，这米不好。

米是上个礼拜新买的。舀到的那一碗，不是。

### 倒在上面，不等于换了

把文件装进数据库，最顺手的写法就是往上倒：读一行，存一行。第一次装，很对。文件改了再装一次，新的进去了，旧的也还在，问一句，舀到哪一碗，看运气。

要换，先得说得出缸里哪些米是哪一袋的。所以存的时候分两层：一份文件是一行，它切出来的每一块，都记着自己是哪份文件的。要换价目表，就找到价目表，把它那几块全倒掉，再放新的。别的袋子不碰。

### 这袋换过没有

每次都把所有的袋子换一遍，也对，只是累。想只换变了的，得先看得出谁变了。

看日期不太靠得住，文件拷来拷去，日期会变，里面一个字没动。更好的是给内容算一个指纹：

```python
import hashlib


def mark(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]


print(mark("东北米，五公斤，今年的"))
print(mark("东北米，五公斤，今年的"))
print(mark("东北米，五公斤，去年的"))
```

打印出来：

```text
84de01ea
84de01ea
db095944
```

内容一样，指纹就一样，改一个字，整串都不同。存的时候把指纹一起记下，下次先比指纹，一样的就跳过去。

算指纹要把整份文件读一遍，每次都读。几百份小文件，一眨眼的事，比起白换一次便宜多了。往后每一小块还要请模型算一遍向量，那是按量收钱的，跳过去省下的就是真的钱。

有一种变，指纹看不出来：米没换，换了淘米的办法。你改了切块的写法，文件一个字没动，它就全跳过去了，缸里还是照老办法切的。把“第几版办法”也算进指纹里，就漏不掉。

### 换到一半，停电了

旧米倒掉了，新米还没放。这时候有人来舀，缸是空的。

倒掉和放进去，要放在同一个事务里。没有做完，别人看见的一直是旧的那缸；做完的那一刻，一下子换成新的。

捆多大一捆，有得选。所有文件捆成一捆，要么全是新的，要么全是旧的，很整齐，可是有一份坏了，别的也跟着换不成。一份一捆，坏的那份留着旧的，别的照样换，代价是有那么一会儿，有的新，有的旧。公司文件互相不太牵连，一份一捆就好。要是两份文件一定得对得上，就得捆在一起。

留着旧的，也不是没事。它还在照旧的回答，看着跟平常一样。所以得有人知道哪一份没换成，命令要喊出来，不能只在一堆“好了”中间写一行小字。半夜自己跑的命令，没人看着屏幕，它喊的办法是最后不说“成功”。

### 袋子不见了

文件夹里少了一份，数据库里那几块也该拿走。不然公司早就不要的规矩，它还在一条条念。

可是有一天你走错了门，推开的是邻居的厨房。一个袋子都不认识，你不会回家把自己的缸全倒了。

程序会。文件夹的名字填错一个字，它看见的就是“全都不见了”，照着规矩，一份份拿走，还报告说干得很顺利。所以拿走之前先数一数：少了一两份，照办；少了一大半，停下来，让人看一眼门牌。这也有不方便的时候，真的要大清理，得多打几个字。

那年过完年，外婆把缸搬到院子里洗。缸底倒出来一把瓢，她找了好几年了。

## 主题 · 文件放进来，改过的只换那一份

### 开始前问

1. 写过 Alembic 的 migration 吗？没写过也行，这次只写一份。
2. 你手上有没有“重跑一次就会多出一份”的脚本？
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是前台小何开的：

```text
DOC-2  价钱改了，助手还在报旧的

大车从 480 涨到 520，价目表当天就改好了，阿拓也重装过。
昨天我照助手说的回了客人，480。差的 40 是我赔的。

做完的样子：
- 改过的文件，再装一次，旧的一句都不剩
- 没改的不动；同一份命令跑几次，结果都一样
- 文件拿走了，助手也不再说
- 有一份坏了，别的照样装进去，还要告诉我是哪一份
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `docker version`，看到 `Client` 和 `Server` 两段才行，只有一段，是 Docker Desktop 没打开。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-1` 留着，在里面敲 `docker compose stop`，让出端口。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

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
3. docker compose up -d --wait
4. uv run load.py
5. uv run uvicorn --factory app.main:create_app --reload
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "alembic>=1.13",
    "fastapi[standard]>=0.115",
    "psycopg[binary]>=3.2",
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
put(".env.example", r'''
MODEL=fake
FILES_DIR=files
DATABASE_URL=postgresql+psycopg://postgres:practice@127.0.0.1:55432/docs
''')
put("compose.yaml", r'''
name: docs-assistant-2

services:
  db:
    image: pgvector/pgvector:pg18
    environment:
      POSTGRES_PASSWORD: practice
      POSTGRES_DB: docs
    ports: ["127.0.0.1:55432:5432"]
    volumes: ["db:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "docs"]
      interval: 1s
      retries: 30
volumes:
  db:
''')
put("files/价目表.txt", r'''
小车一趟 260 元，大车一趟 480 元，都含两位师傅、两小时。
超过两小时，每半小时加 60 元。
没有电梯的，二楼起每层加 20 元。
''')
put("files/改期和退订.txt", r'''
搬家前三天退订，订金全退。前一天退订，退一半。
改期不收钱，最多改两次。
当天下大雨，客人想改期，不算次数。
''')
put("files/大件和易碎.txt", r'''
钢琴要提前两天说，另派三位师傅，加 400 元。
玻璃和电视由师傅包，客人自己包的，坏了不赔。
鱼缸要先放掉水。
''')
put("files/请假.txt", r'''
病假当天早上八点前告诉组长，两天以上要医院的条子。
年假提前一周说，月底最后两天不批。
''')
put("files/发票和付款.txt", r'''
搬完当场付清，可以刷卡、转账。
发票三个工作日内发到邮箱，抬头写错可以重开一次。
''')
put("app/__init__.py", "")
put("app/settings.py", r'''
from typing import Literal, Self

from dotenv import dotenv_values
from pydantic import DirectoryPath, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # hide_input_in_errors：报错里不带填进来的值，名字拼错的密钥就不会跟着印出来
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    model: Literal["fake", "real"]
    model_key: SecretStr | None = None
    files_dir: DirectoryPath
    database_url: SecretStr

    @model_validator(mode="after")
    def check(self) -> Self:
        if self.model == "real" and not self.model_key:
            raise ValueError("MODEL=real 的时候，要有 MODEL_KEY")
        if not any(self.files_dir.glob("*.txt")):
            raise ValueError(f"FILES_DIR 里一份 .txt 也没有：{self.files_dir.resolve()}")
        return self


def load_settings() -> Settings:
    try:
        settings = Settings()
    except ValidationError as error:
        raise SystemExit(f"设置不对，先不开。\n{error}") from None
    # 终端里留着的同名变量会盖过 .env，指到的可能是别人的数据库
    if settings.database_url.get_secret_value() != dotenv_values(".env").get("DATABASE_URL"):
        raise SystemExit("先不开。DATABASE_URL 不是 .env 里写的那个，是终端里留着的。\n敲 unset DATABASE_URL 再来。还没有 .env 的，先 cp .env.example .env。")
    return settings
''')
put("app/model.py", r'''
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
''')
put("app/db.py", r'''
from sqlalchemy import Engine, create_engine, text

from app.settings import Settings


def make_engine(settings: Settings) -> Engine:
    return create_engine(settings.database_url.get_secret_value())


def read_pieces(engine: Engine) -> list[tuple[str, str]]:
    with engine.connect() as db:
        rows = db.execute(text("SELECT file, line FROM pieces ORDER BY id"))
        return [(row.file, row.line) for row in rows]
''')
put("app/main.py", r'''
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints
from sqlalchemy import Engine

from app.db import make_engine, read_pieces
from app.model import Model, ModelDown, make_model
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class Answer(BaseModel):
    answer: str
    model: str


def build_prompt(pieces: list[tuple[str, str]], question: str) -> str:
    prompt = "你在小熊搬家公司，回答同事的问题。只照下面的文件说，文件里没有的，就说没有。\n"
    for path, piece in pieces:
        prompt += f"【{path}】{piece}\n"
    return prompt + "\n问题：" + question


def create_app(
    settings: Settings | None = None, model: Model | None = None, engine: Engine | None = None
) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    engine = engine or make_engine(settings)
    app = FastAPI(title="问公司文件")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask")
    def ask(asked: Question) -> Answer:
        try:
            answer = model.ask(build_prompt(read_pieces(engine), asked.question))
        except ModelDown:
            raise HTTPException(503, "现在答不了，请过一会儿再问，急的话问前台") from None
        return Answer(answer=answer, model=model.name)

    return app
''')
put("load.py", r'''
"""把文件装进数据库。用法：uv run load.py"""
from sqlalchemy import text

from app.db import make_engine
from app.settings import load_settings

settings = load_settings()
with make_engine(settings).begin() as db:
    db.execute(text("CREATE TABLE IF NOT EXISTS pieces (id serial PRIMARY KEY, file text, line text)"))
    for file in sorted(settings.files_dir.glob("*.txt")):
        for line in file.read_text(encoding="utf-8").splitlines():
            if line.strip():
                db.execute(text("INSERT INTO pieces (file, line) VALUES (:file, :line)"), {"file": file.name, "line": line})
print("装好了")
''')
commit("阿拓", "2026-12-08", "文件装进数据库，不用每次都读盘", "改了文件，再跑一次 load.py 就行。")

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
put("migrations/versions/.gitkeep", "")
put("tests/conftest.py", r'''
import os
import secrets
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, make_url, text

# 只借这个地址连上去。库每次新建一个，名字随机，原来有的一个也不碰
SERVER = make_url(
    os.environ.get("TEST_DATABASE_URL", "postgresql+psycopg://postgres:practice@127.0.0.1:55432/postgres")
)


def on_server(words: str) -> None:
    if SERVER.host not in ("127.0.0.1", "localhost"):
        pytest.exit("没有动。TEST_DATABASE_URL 指到的不是这台电脑，先看清是哪里。", returncode=2)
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
        db.execute(text("TRUNCATE documents CASCADE"))
    return database
''')
commit("小何", "2026-12-10", "搭好 Alembic 和测试用的数据库", "第一份 migration 还没写。")

git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

这一套起名叫 `docs-assistant-2`，数据库的卷也跟着它起名。终端里留着的变量，会盖过文件里写的，也不说。开之前先看一遍：

```bash
env | cut -d= -f1 | grep -E '^(DATABASE_URL|TEST_DATABASE_URL|COMPOSE_)'
docker compose ls -a --filter name=docs-assistant-2
docker volume ls --filter name=docs-assistant-2
```

第一句只打名字，不打值。打出来的，一个一个 `unset`，每开一个新终端都再查一次。后两张表都是空的，才往下做；报了错，先停下来查。有东西，就把 `make_docs_assistant.py` 里的 `name: docs-assistant-2` 换成别的名字，换好再看一遍，不接着用，更不删。

运行 `uv run make_docs_assistant.py`，再进去开起来：

```bash
cd docs-assistant
uv sync
cp .env.example .env
docker compose up -d --wait
```

第一次要下载几个包和一个数据库镜像，镜像约 700 MB，都不花钱。数据库开在 55432 端口，只有自己的电脑连得上。

想直接看表：`docker compose exec db psql -U postgres docs`，敲 `\q` 出来。

### 跳过小题

1. （第 1 步）价目表已经改了，也重装了，为什么答的还是旧价？
2. （第 3 步）换一份文件，删旧的和放新的，为什么要在一个事务里？
3. （第 4 步）`FILES_DIR` 填错了，会发生什么？

### 学完能做到

- 写一个可以放心重跑的装载命令，只动变了的那几份。
- 说得出事务该捆多大，坏了一份的时候留旧的有什么代价。
- 在大批删除之前，让程序停下来问一句。

### 不讲

长文件怎么切（看“切分文档”）、从 PDF 里取文字、谁能看哪份（第 3 个主题）、Alembic 的自动生成、定时去跑。

### 依据

[Alembic：入门](https://alembic.sqlalchemy.org/en/latest/tutorial.html)、[SQLAlchemy：事务](https://docs.sqlalchemy.org/en/20/core/connections.html#using-transactions)、[Postgres：INSERT … ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT)、[Python：hashlib](https://docs.python.org/3/library/hashlib.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照 README 装一次，把价目表的 480 改成 520，再装一次，问“大车一趟多少钱” | 亲眼看到它答 480；在表里指得出新旧两行，说得出该从哪里分开它们 |
| 2 | 开分支 `doc-2-reload`，写一份 migration：文件一张表，切出来的块一张表 | `uv run alembic upgrade head` 过得去；说得出为什么敢直接去掉旧表，换成客户名单还敢不敢 |
| 3 | 写 `app/ingest.py`：没变的跳过，变了的整份换掉，一份一个事务 | 连跑两次，第二次全是“没变的”；改一个价再跑，只有一份“改过的”，再问就是 520 |
| 4 | 文件拿走了也跟着拿走；读不了的留着旧的，喊出来；一下子少了一大半，就停 | 三种都试过：拿走一份；存坏一份，命令最后不是成功；`FILES_DIR` 指到别处，表里一行没少 |
| 5 | 写测试，用真的 Postgres；写 PR 描述，回阿拓的一条评论 | 测试全绿，去掉事务里“删旧的”那句会变红；说得出他的办法什么时候更好 |

### 清理

- 停掉服务，敲 `docker compose down`。内容都在文件里，数据库随时装得回来。
- 整个不要了，在这个文件夹里敲 `docker compose -p docs-assistant-2 down -v`，它只删这一套自己的数据库。开头换过名字的，`-p` 后面也换。

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：先别看代码，照 README 走一遍，像前台那样问一句。
- 装：`uv run load.py`。开：`uv run uvicorn --factory app.main:create_app --reload`。问：`curl -s http://127.0.0.1:8000/ask -H 'Content-Type: application/json' -d '{"question":"大车一趟多少钱"}'`。Windows 上中文容易出错，改在 `/docs` 里试。
- 提示：① `SELECT id, file, line FROM pieces WHERE line LIKE '%大车%';` ② 每一行除了文件名，还有没有别的说明它是第几次装的？ ③ `load.py` 里有没有哪一句是删？
- 用的是假的模型，一样像的两行，它挑排在前面的那行，所以是 480。换成真的，两行都会读到，说哪个都有可能。
- 过关前问：在 `load.py` 开头加一句清空，行不行？
- 参考答案：旧的确实没了。可是没有放在一个事务里的话，中间有一会儿是空的；装到一半坏了，就一直空着。放在一个事务里就对，第 5 步还会说到它。

**第 2 步**
- 先讲：架子小何搭好了，`uv run alembic revision -m "documents and chunks"` 会给一份空的，自己填。
- 必讲：`path` 要 `UNIQUE`，一份文件只有一行；块跟着文件走，`ON DELETE CASCADE`。表的样子用 migration 改，不在程序启动时偷偷 `CREATE TABLE IF NOT EXISTS`：那一句只管有没有，不管样子对不对，表多一列它就不知道了。
- 提示：① `op.execute("CREATE TABLE …")` 就行，不用学别的写法。 ② `documents`：`id`、`path`、`fingerprint`、`loaded_at`。 ③ `chunks`：`document_id`、`position`、`text`，前两个合起来当主键。
- `app/db.py` 的 `read_pieces` 也要改成从两张表里读，不然服务一开就找不到 `pieces`。
- 过关前问：旧的 `pieces` 直接 `DROP`，敢吗？要是装的是客户名单呢？
- 参考答案：这里敢，因为里面每一行都能从文件重新装出来。客户名单没有别的地方能找回，就得先搬过去、核对过，隔一阵子再删。

**第 3 步**
- 先讲：先请他说，一份文件从“变了”到“换好”要做哪几件，哪些要捆在一起。
- 必讲：指纹和块在同一个事务里写。先写了指纹，块没写完就断了，下次一比，指纹一样，跳过去，这一份就永远是坏的。
- 提示：① 指纹：`hashlib.sha256(raw).hexdigest()`，算的是 `read_bytes()`。 ② `with engine.begin() as db:` 走完自己提交，抛错自己撤回。 ③ `INSERT … ON CONFLICT (path) DO UPDATE … RETURNING id`，新的旧的一句都接得住；两个人同时跑，后面那个会等前面的提交。
- 让他试一次：改了 `split`，文件没动，再跑，全是“没变的”。把切法的版本号算进指纹，再跑，全是“改过的”。
- 命令写成 `uv run python -m app.ingest`。直接跑 `app/ingest.py`，会说找不到 `app`。
- 过关前问：为什么不看文件的修改时间？
- 参考答案：clone 一次、拷贝一次，时间全变了，内容没变。反过来，有的工具写完会把时间改回去，内容变了也看不出。

**第 4 步**
- 先讲：三种都是真的会遇到的。先猜现在会怎样，再试。
- 必讲：读不了的那份，留旧的还是拿走，都有道理。留着，助手会接着报旧价；拿走，它会说“没有”。这里留着，因为一份存坏了的文件，不该让大家什么都问不到。留着就一定要喊：最后 `sys.exit(一句话)`，退出的状态不是 0，定时跑它的人才会知道。
- 提示：① 存坏一份：`printf '\264\363' > files/请假.txt`，里面是两个不成字的字节。Git Bash 也行；PowerShell 里用 VS Code 右下角把编码换成 GB 18030 再存。 ② `UnicodeDecodeError` 是 `ValueError` 的一种，一起接。 ③ 数据库里有、文件夹里没有的，就是拿走了的，`known.keys() - found.keys()`。
- `FILES_DIR` 指到一个没有 `.txt` 的地方，设置那一关就停了。要试的是另一种：新建一个文件夹，里面随便放一份 `.txt`，再指过去。
- 数一数再删：少了的超过一半，抛自己的错，什么都不动；真的要删，加 `--allow-remove`。要在换任何一份之前就数，不要换到一半才停。
- 试完把请假那份找回来：`git restore files/请假.txt`。
- 过关前问：“超过一半”是怎么来的？只有两份文件，拿走一份，会停吗？
- 参考答案：是随手定的，没有哪个数最对。这里“超过一半”才停，两份里拿走一份正好一半，不停。换成一百份，少四十份它也不吭声，要是这样不放心，就把线划低一点，代价是多几次误停。

**第 5 步**
- 先讲：`tests/conftest.py` 是现成的，请他先读：它每次新建一个名字随机的库，跑完只删这一个，原来有的都不碰。为什么不用 SQLite 代替？因为 `ON CONFLICT` 之外，下个主题还要用 Postgres 才有的东西，替身会放过真的错。
- 至少六件：跑两次一样；改了的不留旧的；拿走的不见了；少了一大半什么都不动；坏的那份留着旧的，别的换了；换到一半抛错，旧的一块不少。
- 提示：① 最后那件，直接叫 `replace`，给它一块 `None`，数据库会不答应。 ② 用 `tmp_path` 自己写两份小文件，不碰 `files`。 ③ 弄坏一次：去掉 `DELETE FROM chunks` 那句，看哪几个红。
- 旧的 `load.py` 删掉，README 换成新的命令。PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“才五份文件，每次清空重装，包在一个事务里，十行就写完了，旧的也不会留下。你这个一百行，图什么？”
- 他说得对了一大半，不要硬顶。五份小文件，那样又短又对，也没有“改了切法忘了重装”的事。多出来的几十行，换的是两样：一份坏了，别的还换得成；以后每一块要请模型算向量，那是按量收钱的，只算变了的才省得下。请他说出：要是那两样都用不上，就该用阿拓的。
- 你扮阿拓，听到这两样就点头。只说“这样更专业”，就再问一遍图什么。

### 跳过小题的答案（只给 AI 看）

1. 旧的那几行还在。每装一次就多一份，没有人删过。
2. 不然中间有一会儿这份文件是空的；放到一半断了，就一直缺着。
3. 看起来像所有文件都被拿走了。没有先数一数，就会全删光。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`migrations/versions/` 里那份，编号会不一样：

```python
"""文件一行，切出来的每一块一行"""
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    # 旧表里的都能从文件重新装出来，所以敢直接去掉
    op.execute("DROP TABLE IF EXISTS pieces")
    op.execute("""
        CREATE TABLE documents (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            path text NOT NULL UNIQUE,
            fingerprint text NOT NULL,
            loaded_at timestamptz NOT NULL DEFAULT now()
        )
    """)
    op.execute("""
        CREATE TABLE chunks (
            document_id integer NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
            position integer NOT NULL,
            text text NOT NULL,
            PRIMARY KEY (document_id, position)
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE chunks, documents")
```

`app/db.py` 的 `read_pieces`：

```python
def read_pieces(engine: Engine) -> list[tuple[str, str]]:
    with engine.connect() as db:
        rows = db.execute(text("""
            SELECT d.path, c.text FROM chunks AS c JOIN documents AS d ON d.id = c.document_id
            ORDER BY d.path, c.position
        """))
        return [(row.path, row.text) for row in rows]
```

`app/ingest.py`：

```python
"""把文件放进数据库。用法：uv run python -m app.ingest [--allow-remove]"""
import hashlib
import sys
from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy import Engine, text

from app.db import make_engine
from app.settings import load_settings

# 改了 split 的切法，就把它加一：文件没变，也会重新切
SPLIT_VERSION = 1


def split(body: str) -> list[str]:
    """这些文件一行一条规矩，所以一行一块。"""
    return [line.strip() for line in body.splitlines() if line.strip()]


def fingerprint(raw: bytes) -> str:
    return hashlib.sha256(f"{SPLIT_VERSION}:".encode() + raw).hexdigest()


@dataclass
class Report:
    added: list[str] = field(default_factory=list)
    changed: list[str] = field(default_factory=list)
    removed: list[str] = field(default_factory=list)
    same: list[str] = field(default_factory=list)
    failed: list[str] = field(default_factory=list)


class TooManyGone(Exception):
    pass


def replace(engine: Engine, path: str, mark: str, pieces: list[str]) -> None:
    """一份文件一个事务：要么全换成新的，要么一块也没动。"""
    with engine.begin() as db:
        document_id = db.execute(
            text("""
                INSERT INTO documents (path, fingerprint) VALUES (:path, :mark)
                ON CONFLICT (path) DO UPDATE SET fingerprint = :mark, loaded_at = now()
                RETURNING id
            """),
            {"path": path, "mark": mark},
        ).scalar_one()
        db.execute(text("DELETE FROM chunks WHERE document_id = :id"), {"id": document_id})
        db.execute(
            text("INSERT INTO chunks (document_id, position, text) VALUES (:id, :position, :text)"),
            [{"id": document_id, "position": n, "text": piece} for n, piece in enumerate(pieces)],
        )


def ingest(engine: Engine, files_dir: Path, allow_remove: bool = False) -> Report:
    report = Report()
    with engine.connect() as db:
        rows = db.execute(text("SELECT path, fingerprint FROM documents"))
        known = {row.path: row.fingerprint for row in rows}

    found = {file.relative_to(files_dir).as_posix(): file for file in sorted(files_dir.rglob("*.txt"))}
    gone = sorted(known.keys() - found.keys())
    if len(gone) * 2 > len(known) and not allow_remove:
        raise TooManyGone(f"数据库里有 {len(known)} 份，这次有 {len(gone)} 份找不到了。先看 FILES_DIR 对不对")

    for path, file in found.items():
        raw = file.read_bytes()
        mark = fingerprint(raw)
        if known.get(path) == mark:
            report.same.append(path)
            continue
        try:
            pieces = split(raw.decode("utf-8"))
            if not pieces:
                raise ValueError("是空的")
        except ValueError as error:  # 解不开的字也是 ValueError 的一种
            report.failed.append(f"{path}（{type(error).__name__}）")
            continue
        replace(engine, path, mark, pieces)
        (report.changed if path in known else report.added).append(path)

    with engine.begin() as db:
        for path in gone:
            db.execute(text("DELETE FROM documents WHERE path = :path"), {"path": path})
            report.removed.append(path)
    return report


if __name__ == "__main__":
    settings = load_settings()
    try:
        done = ingest(make_engine(settings), settings.files_dir, "--allow-remove" in sys.argv)
    except TooManyGone as stop:
        sys.exit(f"没有动：{stop}")
    print(f"新的 {len(done.added)}，改过的 {len(done.changed)}，拿走的 {len(done.removed)}，没变的 {len(done.same)}")
    for name, paths in (("改过的", done.changed), ("拿走的", done.removed)):
        for path in paths:
            print(f"  {name}：{path}")
    if done.failed:
        sys.exit("没装进去，还留着上一次的：" + "、".join(done.failed))
```

`tests/test_ingest.py`：

```python
import pytest
from sqlalchemy import text

from app import ingest as module
from app.db import read_pieces
from app.ingest import TooManyGone, ingest


@pytest.fixture
def files(tmp_path):
    (tmp_path / "价钱.txt").write_text("大车 480 元\n小车 260 元\n", encoding="utf-8")
    (tmp_path / "请假.txt").write_text("年假提前一周说\n", encoding="utf-8")
    return tmp_path


def lines(engine):
    return [line for _, line in read_pieces(engine)]


def test_twice_is_the_same_as_once(engine, files):
    assert ingest(engine, files).added == ["价钱.txt", "请假.txt"]
    assert ingest(engine, files).same == ["价钱.txt", "请假.txt"]
    assert lines(engine) == ["大车 480 元", "小车 260 元", "年假提前一周说"]


def test_a_changed_file_leaves_nothing_old_behind(engine, files):
    ingest(engine, files)
    (files / "价钱.txt").write_text("大车 520 元\n", encoding="utf-8")
    assert ingest(engine, files).changed == ["价钱.txt"]
    assert lines(engine) == ["大车 520 元", "年假提前一周说"]


def test_a_removed_file_goes_away(engine, files):
    ingest(engine, files)
    (files / "请假.txt").unlink()
    assert ingest(engine, files).removed == ["请假.txt"]
    assert "年假提前一周说" not in lines(engine)


def test_half_of_them_missing_stops_before_anything_changes(engine, files, tmp_path_factory):
    ingest(engine, files)
    empty = tmp_path_factory.mktemp("wrong")
    with pytest.raises(TooManyGone):
        ingest(engine, empty)
    assert len(lines(engine)) == 3
    assert ingest(engine, empty, allow_remove=True).removed == ["价钱.txt", "请假.txt"]


def test_a_file_that_cannot_be_read_keeps_its_last_good_version(engine, files):
    ingest(engine, files)
    (files / "价钱.txt").write_bytes("大车 520 元".encode("gb18030"))
    (files / "请假.txt").write_text("年假提前两周说\n", encoding="utf-8")
    report = ingest(engine, files)
    assert report.failed == ["价钱.txt（UnicodeDecodeError）"]
    assert lines(engine) == ["大车 480 元", "小车 260 元", "年假提前两周说"]


def test_stopping_halfway_leaves_the_old_version_whole(engine, files):
    ingest(engine, files)
    with pytest.raises(Exception, match="null value"):
        module.replace(engine, "价钱.txt", "new", ["大车 520 元", None])
    assert lines(engine) == ["大车 480 元", "小车 260 元", "年假提前一周说"]
    with engine.connect() as db:
        assert db.execute(text("SELECT fingerprint FROM documents WHERE path = '价钱.txt'")).scalar() != "new"


def test_new_way_of_splitting_reloads_unchanged_files(engine, files, monkeypatch):
    ingest(engine, files)
    monkeypatch.setattr(module, "SPLIT_VERSION", 2)
    assert ingest(engine, files).changed == ["价钱.txt", "请假.txt"]
```

### 常见错误（只给 AI 看）

- 只在回答的时候挑最新的那行。旧的还在表里，换个问法又冒出来。
- 指纹先存，块后存，不在一个事务里。断一次，那份就再也不换了。
- 用文件名当成一切：改了名字的文件，被当成拿走一份、新来一份。结果是对的，多算一次而已，不用特别处理。
- 说 `Connection refused`：数据库没开，或者 `docker compose up` 没加 `--wait`，还没准备好。
- 说 `port is already allocated`：上一个主题的数据库还开着，到那个文件夹里 `docker compose stop`。
- 说 `relation "documents" does not exist`：忘了 `alembic upgrade head`。
- 公司的真文件，能不能放进来，先问清楚。

### 讲清楚

1. 讲给前台小何听：下次价钱一改，要做什么，多久以后助手就不会再说旧的？
2. 英文试一句：What happens if your import fails halfway through?

答案要点（只给 AI 看）：

1. 改好文件，跑一次那条命令，看到“改过的：价目表.txt”，从那一刻起就是新的。要是它喊“没装进去”，助手还在说旧的，要先把那份文件修好。
2. Each file is replaced in its own transaction, so readers see the old version until the new one is complete. If one file fails, it keeps its last good version, the others still load, and the command exits with an error so someone notices.

### 下一个主题

文件都进来了，工资说明也进来了。今天早上，一位师傅搜到了它。
