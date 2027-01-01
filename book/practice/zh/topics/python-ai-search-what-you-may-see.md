---
name: 不该他看的，搜都搜不到
line: 工资说明他打不开。可是助手告诉他，有这么一份。
need: 会写带 WHERE 和 JOIN 的 SQL，写过 FastAPI 接口和 pytest
time: 约 75 分钟
out: 一个按人来找的搜索，不能看的，连名字也不出现
where: docs-assistant
checked: 2026-12-30
---
## 讲解

小满找剪刀，问妈妈，衣柜顶上有没有。

“衣柜顶上有个快递，你不能看。”

话一出口，她就知道坏了。离生日还有六天。

### 你不能看

她没说里面是什么。可是有一个，在哪里，还不能看，加上日子，已经够了。

程序也常常这样说漏嘴。搜索把不能看的去掉了，旁边写一句“另有一份您无权查看”，还好心附上名字。共几条，也照实写着四条，给你看的只有一条。点开那份的地址，它说“没有权限”，点一个瞎编的地址，它说“没有这份”。两句话一对，哪份真有，就试出来了。

所以对看不到的人，两种要说成一样：没有。代价是，真的该看却没给他开的人，也只会看到“没有”，要来问你。这句解释放在你这边，写进日志，别写给他看。

### 冰箱上的发票

她把快递挪到了床底下，这回嘴也紧了。可是发票还夹在冰箱门上，写着：遥控车，一辆。

一份文件也有好几个出口。答案里没有了，还有“点这里看整份”，有下载，有搜索框里自动冒出来的词，有半夜发出去的提醒邮件。每个出口都是不同的人、在不同的日子写的，每个人都以为别人已经查过了。

所以“他能不能看”这句话只写一遍，让每个出口都来用同一句。抄成五份，总有一份会忘了改。

### 先拿三样，再藏

爸爸更糊涂些。小满说，快递拿三个来我拆。他抱了最上面三个，走到门口想起来，把不能拆的一个个放回去，最后两手空空。底下明明有一个是给她的橡皮和本子。

```python
shelf = [("快递：遥控车", "妈妈"), ("快递：生日蜡烛", "妈妈"), ("快递：彩带", "妈妈"), ("快递：橡皮和本子", "大家")]


def take_then_hide(who, n=3):
    return [name for name, owner in shelf[:n] if owner in (who, "大家")]


def look_only_where_allowed(who, n=3):
    return [name for name, owner in shelf if owner in (who, "大家")][:n]


print("先拿再藏：", take_then_hide("小满"))
print("只在能看的里面找：", look_only_where_allowed("小满"))
```

打印出来：

```text
先拿再藏： []
只在能看的里面找： ['快递：橡皮和本子']
```

先搜前三条，再去掉不能看的，就是这么回事。不能看的占了位置，能看的排在第四，谁也没见着。他还以为公司没写过。

多拿一些，拿二十个再藏，会好一点，只是说不准哪天就有二十一个。顺序换过来才稳当：先圈出他能看的，再在圈里找。

### 圈子画在哪儿

画在取数据的那句 SQL 里，不能看的就没有离开过数据库。不会进日志，不会交给模型，也不用指望模型替你保密。

代价也有。每次多查一回他在哪几组。以后资料多了，给向量加了索引，还要留意另一件事：这种索引是先顺着路找到一批，再拿条件去筛。筛完不够数怎么办，要看版本。pgvector 1.0 以前默认就不找了，三条可能只剩零条，也不说；从 2026 年 12 月的 1.0 起，默认会接着往下找，够了才停，慢一些。

### 名单是现查，还是带在身上

他在哪几组，可以每次去问，也可以进门的时候发张条子，写好了带在身上。

带着条子快，不用回回去问。只是人今天调走了，条子还在他口袋里，到期之前照样好用。现查慢一点点，拿掉就是拿掉了，下一句就看不到。工资这种东西，我选现查。

还有刚放进来、忘了写给谁看的那份。让大家都能看，省事，忘一次就漏一次。让谁也看不到，忘了会有人来问，来问总比漏出去好收拾。

生日那天，小满拆开遥控车，叫得很大声。她在镜子前面练了三个晚上。

## 主题 · 不该他看的，搜都搜不到

### 开始前问

1. 你做过的列表里，有没有“共 12 条”这种数？它是筛之前数的，还是筛之后？
2. 向量和按字找，用过哪一种？都没用过也行，这次搜索是现成的。
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是办公室的陈姐开的：

```text
DOC-3  师傅搜到了工资说明

老唐问加班怎么算，助手回他“还有你不能看的：工资说明.txt”。
现在群里都在问，那里面写了什么。
他说他也没问到答案。可是手册里明明有一条，讲加班要先跟组长说。

谁能看：
- 价目表、改期和退订、大件和易碎：大家
- 师傅手册：师傅、办公室
- 工资说明：办公室

做完的样子：
- 不能看的，内容、名字、条数，哪里都不出现
- 能看的，一条不少
- 人调走了，或者文件换了谁能看，不用等
- 新放进来的，没写给谁看，就谁也看不到
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `docker version`，看到 `Client` 和 `Server` 两段才行，只有一段，是 Docker Desktop 没打开。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-2` 留着；它的数据库还开着的，在里面敲 `docker compose -f compose.yaml -p 名字 stop`，让出端口，`名字` 照 `compose.yaml` 第一行写。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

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

问公司的文件：几楼加多少钱，几天前能退订。

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-3-%MARK% up -d --wait
4. uv run alembic upgrade head
5. uv run python -m app.people（编好的三个人）
6. uv run python -m app.ingest（文件改过，再跑一次）
7. uv run uvicorn --factory app.main:create_app --reload

测试：uv run pytest。它每次自己新建一个数据库，跑完就删掉。

下面几句只认这一份，在这个文件夹里敲：

看表：docker compose -f compose.yaml -p docs-assistant-3-%MARK% exec db psql -U postgres docs_%MARK%
停掉：docker compose -f compose.yaml -p docs-assistant-3-%MARK% stop
全删以前先看：docker compose --dry-run -f compose.yaml -p docs-assistant-3-%MARK% down -v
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
DATABASE_URL=postgresql+psycopg://postgres:practice@127.0.0.1:55432/docs_%MARK%
''')
put("compose.yaml", r'''
name: docs-assistant-3-%MARK%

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
put("migrations/versions/0001_documents.py", r'''
"""文件、切出来的块，还有公司里的人"""
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")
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
            grams text[] NOT NULL,
            embedding vector(64) NOT NULL,
            PRIMARY KEY (document_id, position)
        )
    """)
    op.execute("""
        CREATE TABLE people (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            name text NOT NULL UNIQUE,
            token_hash text NOT NULL UNIQUE
        )
    """)
    op.execute("""
        CREATE TABLE memberships (
            person_id integer NOT NULL REFERENCES people (id) ON DELETE CASCADE,
            group_name text NOT NULL,
            PRIMARY KEY (person_id, group_name)
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE memberships, people, chunks, documents")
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
put("app/__init__.py", "")
put("app/settings.py", r'''
import os
from typing import Literal, Self

from dotenv import dotenv_values
from pydantic import DirectoryPath, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url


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
from sqlalchemy import Engine, create_engine

from app.settings import Settings


def make_engine(settings: Settings) -> Engine:
    return create_engine(settings.database_url.get_secret_value())
''')
put("app/text.py", r'''
"""把一句话变成能找的样子。真的向量要请模型算，这里先用假的，好让大家不花钱也跑得起来。"""
import hashlib
import math

SIZE = 64


def grams(text: str) -> list[str]:
    """两个字两个字地切：“加班费”切成“加班”“班费”。中文不用空格，这样最省事。"""
    letters = "".join(c for c in text if c.isalnum())
    return sorted({letters[i : i + 2] for i in range(max(len(letters) - 1, 1))} - {""})


def fake_vector(text: str) -> str:
    """只看字像不像，不懂意思。"""
    numbers = [0.0] * SIZE
    for gram in grams(text) or ["空"]:
        numbers[int(hashlib.md5(gram.encode()).hexdigest(), 16) % SIZE] += 1
    length = math.hypot(*numbers)
    return "[" + ",".join(f"{n / length:.6f}" for n in numbers) + "]"
''')
put("app/people.py", r'''
"""谁在问。真的公司用统一登录，这里先用编好的口令代替。"""
import hashlib
from dataclasses import dataclass

from sqlalchemy import Engine, text

# 编的，只在练习里用
PRETEND = {
    "老唐": ("tang-demo", ["大家", "师傅"]),
    "小何": ("he-demo", ["大家", "前台"]),
    "陈姐": ("chen-demo", ["大家", "办公室"]),
}


@dataclass(frozen=True)
class Person:
    id: int
    name: str


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def find_person(engine: Engine, token: str) -> Person | None:
    with engine.connect() as db:
        row = db.execute(
            text("SELECT id, name FROM people WHERE token_hash = :hash"), {"hash": token_hash(token)}
        ).one_or_none()
    return Person(row.id, row.name) if row else None


def add_pretend_people(engine: Engine) -> None:
    with engine.begin() as db:
        db.execute(text("DELETE FROM people"))
        for name, (token, groups) in PRETEND.items():
            person_id = db.execute(
                text("INSERT INTO people (name, token_hash) VALUES (:name, :hash) RETURNING id"),
                {"name": name, "hash": token_hash(token)},
            ).scalar_one()
            for group in groups:
                db.execute(text("INSERT INTO memberships VALUES (:id, :group)"), {"id": person_id, "group": group})


if __name__ == "__main__":
    from app.db import make_engine
    from app.settings import load_settings

    add_pretend_people(make_engine(load_settings()))
    print("好了：" + "、".join(PRETEND))
''')
put("app/ingest.py", r'''
"""把文件放进数据库。用法：uv run python -m app.ingest [--allow-remove]"""
import hashlib
import sys
from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy import Engine, text

from app.db import make_engine
from app.settings import load_settings
from app.text import fake_vector, grams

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
            text("""
                INSERT INTO chunks (document_id, position, text, grams, embedding)
                VALUES (:id, :position, :text, :grams, CAST(:vector AS vector))
            """),
            [
                {"id": document_id, "position": n, "text": piece, "grams": grams(piece), "vector": fake_vector(piece)}
                for n, piece in enumerate(pieces)
            ],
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

from app.people import add_pretend_people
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
        db.execute(text("TRUNCATE documents, people CASCADE"))
    add_pretend_people(database)
    return database
''')
commit("小何", "2026-12-14", "文件、人和测试用的数据库", "口令是编的，真的登录以后再接。")

put("app/search.py", r'''
"""按字找一遍，按向量找一遍，两张名单按名次合成一张。"""
from dataclasses import dataclass

from sqlalchemy import Engine, text

from app.people import Person
from app.text import fake_vector, grams

# 工资说明只给办公室看
OFFICE_ONLY = {"工资说明.txt"}

SQL = text("""
    WITH by_word AS (
        SELECT document_id, position, row_number() OVER (ORDER BY hits DESC, document_id, position) AS place
        FROM (
            SELECT document_id, position,
                   (SELECT count(*) FROM unnest(grams) AS g WHERE g = ANY (CAST(:grams AS text[]))) AS hits
            FROM chunks WHERE grams && CAST(:grams AS text[])
        ) AS matched
        ORDER BY place LIMIT 20
    ),
    by_vector AS (
        SELECT document_id, position, row_number() OVER (ORDER BY distance, document_id, position) AS place
        FROM (
            SELECT document_id, position, embedding <=> CAST(:vector AS vector) AS distance
            FROM chunks ORDER BY distance LIMIT 20
        ) AS near
    )
    SELECT d.path, c.text
    FROM (SELECT * FROM by_word UNION ALL SELECT * FROM by_vector) AS both_lists
    JOIN chunks AS c USING (document_id, position)
    JOIN documents AS d ON d.id = c.document_id
    GROUP BY d.path, c.document_id, c.position, c.text
    ORDER BY sum(1.0 / (60 + place)) DESC, d.path, c.position
    LIMIT :limit
""")


@dataclass(frozen=True)
class Hit:
    path: str
    text: str


def search(engine: Engine, person: Person, question: str, limit: int = 3) -> tuple[list[Hit], list[str]]:
    with engine.connect() as db:
        rows = db.execute(SQL, {"grams": grams(question), "vector": fake_vector(question), "limit": limit})
        hits = [Hit(row.path, row.text) for row in rows]
        office = db.execute(
            text("SELECT 1 FROM memberships WHERE person_id = :id AND group_name = '办公室'"), {"id": person.id}
        ).first()
    if office:
        return hits, []
    allowed = [hit for hit in hits if hit.path not in OFFICE_ONLY]
    return allowed, sorted({hit.path for hit in hits} & OFFICE_ONLY)
''')
put("app/main.py", r'''
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import PlainTextResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, StringConstraints
from sqlalchemy import Engine

from app.db import make_engine
from app.model import Model, ModelDown, make_model
from app.people import Person, find_person
from app.search import Hit, search
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class Answer(BaseModel):
    answer: str
    files: list[str]
    note: str = ""
    model: str


def build_prompt(hits: list[Hit], question: str) -> str:
    prompt = "你在小熊搬家公司，回答同事的问题。只照下面的文件说，文件里没有的，就说没有。\n"
    for hit in hits:
        prompt += f"【{hit.path}】{hit.text}\n"
    return prompt + "\n问题：" + question


def create_app(
    settings: Settings | None = None, model: Model | None = None, engine: Engine | None = None
) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    engine = engine or make_engine(settings)
    app = FastAPI(title="问公司文件")

    def signed_in(sent: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())]) -> Person:
        person = find_person(engine, sent.credentials)
        if person is None:
            raise HTTPException(401, "请先登录")
        return person

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask")
    def ask(asked: Question, person: Annotated[Person, Depends(signed_in)]) -> Answer:
        hits, hidden = search(engine, person, asked.question)
        try:
            answer = model.ask(build_prompt(hits, asked.question))
        except ModelDown:
            raise HTTPException(503, "现在答不了，请过一会儿再问，急的话问前台") from None
        note = f"还有你不能看的：{'、'.join(hidden)}" if hidden else ""
        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), note=note, model=model.name)

    @app.get("/files/{path}", response_class=PlainTextResponse)
    def read_file(path: str, person: Annotated[Person, Depends(signed_in)]) -> str:
        """答案下面点一下，看整份文件。"""
        file = settings.files_dir / path
        if not file.is_file():
            raise HTTPException(404, "没有这份文件")
        return file.read_text(encoding="utf-8")

    return app
''')
commit("阿拓", "2026-12-16", "能搜了，工资说明先挡掉", "搜出来再把办公室的那份去掉，提醒他还有一份看不了。")

git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

这一份带着自己的记号，六个随便编的字母和数字，项目名和数据库名里都有，像 `docs-assistant-3-3fa9c1`、`docs_3fa9c1`。端口上开着的要是别的数据库，里面没有这个名字，程序连不上，也就不会动到它。以前造过这个主题的，旧脚本里没有这几道检查：用上面这份盖掉它，旧项目改个名留着，再造一份新的。自己写的代码抄过来，`.env`、`compose.yaml` 和 `tests/conftest.py` 用新的。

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

照里面的，从第 1 句敲到第 6 句，一次一句，编号和括号里的说明不用敲。第 3 句是开数据库，它报了错，就停下来先弄好，后面的都别敲。

第一次要下载几个包和一个数据库镜像，镜像约 700 MB，都不花钱。三个人是编的，口令也是：老唐是师傅 `tang-demo`，小何是前台 `he-demo`，陈姐在办公室 `chen-demo`。

向量也是假的，只看字像不像，不懂意思。所以这次练的是谁能看，不是找得准不准。

### 跳过小题

1. （第 1 步）搜出来以后再去掉不能看的，老唐为什么连手册里那条也看不到？
2. （第 2 步）一份文件一个字没改，只是换了谁能看。重装的时候会出什么事？
3. （第 4 步）没有权限，为什么不回 403？

### 学完能做到

- 把“谁能看”写进取数据的那句 SQL，说得出它要付什么代价。
- 找出一份文件从哪几个地方漏出去，不只看答案。
- 替“忘了写”选一个安全的默认。

### 不讲

真的登录和口令（第 6 个主题会签发带期限的）、怎么搜得更准（看“按字找，也按意思找，再排一次”）、一行一行的权限写进数据库里（只在第 5 步比一比）。

### 依据

[OWASP：授权](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)、[pgvector：带条件的查找](https://github.com/pgvector/pgvector#filtering)、[pgvector：升到 1.0 的说明](https://github.com/pgvector/pgvector#10)、[Postgres：行级安全](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)、[MDN：404](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用老唐和陈姐的口令各问一遍，找出工资说明从哪几处漏出来 | 纸上至少三处，每处都有自己试出来的那句；说得出手册那条为什么没出来 |
| 2 | 开分支 `doc-3-who-sees`；写 `access.toml` 和一份 migration，装文件的时候把谁能看一起存进去 | 表里五份文件各有自己的组；文件不动、只改谁能看，再装一次，表里也跟着变 |
| 3 | 改 `app/search.py`：先圈出他能看的，两种找法都只在圈里找 | 老唐问加班，拿到手册那条；陈姐拿到工资说明；圈子只写在一个地方 |
| 4 | 堵上别的门：提醒、整份文件、没写给谁看的 | 老唐打开工资说明，和打开瞎编的名字，状态码和字都一样 |
| 5 | 写测试，去掉圈子要变红；写 PR 描述，回阿拓的一条评论 | 至少看过交给模型的那段话里没有工资；说得出他的办法什么时候也行 |

### 清理

- 停掉服务、整个不要了，都用 `README.md` 最后那几句，它们只认这一份。全删以前先敲带 `--dry-run` 的那句，它写着 `Removed`，其实什么也没动。每一行都带着自己的记号，才去掉 `--dry-run` 再敲一次。有别的，或者一行也没有，就停：多半是连到另一个 Docker 去了。

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：先当老唐，再当陈姐。不急着看代码。
- 开：`uv run uvicorn --factory app.main:create_app --reload`。问：

  ```bash
  askas() { curl -s http://127.0.0.1:8000/ask -H "Authorization: Bearer $1" -H 'Content-Type: application/json' -d "{\"question\":\"$2\"}"; echo; }
  askas tang-demo '加班怎么算'
  askas chen-demo '加班怎么算'
  curl -s http://127.0.0.1:8000/files/工资说明.txt -H 'Authorization: Bearer tang-demo'
  ```

  Windows 上中文容易出错，改在 `/docs` 里，点 Authorize 填口令再试。
- 该看到的：老唐那次，回答是“没有找到”，`note` 里写着工资说明；第三句把整份工资说明都给了他。
- 提示：① `limit` 是在去掉之前算的，还是之后？ ② `/files/{path}` 知道是谁在看，它用上了吗？ ③ 问一句不相干的“大车一趟多少钱”，`note` 里也有工资说明，为什么？向量那边总会端出最近的几条，不管像不像。
- 三处是：`note` 里的名字；`/files/{path}` 整份打开；搜出来再去掉，手册那条被挤掉了。第三处不是漏，是少，一样要修。
- 过关前问：把 `note` 删掉，票是不是就做完了？
- 参考答案：没有。整份还打得开，他能看的那条也还是看不到。

**第 2 步**
- 先讲：谁能看，记在哪儿？请他先说两三种。
- 必讲三种：按文件夹分，最省事，一份要给两组看就难办；写在文件第一行，跟着文件走，改文件的人也就改得了权限；单独一份 `access.toml`，一眼看全，改它要过 PR，代价是新来的文件容易忘写。这里选第三种。
- 提示：① `document_groups`：`document_id`、`group_name`，两个合起来当主键，跟着文件一起删。 ② `tomllib` 是自带的，中文名字当键要加引号：`"价目表.txt" = ["大家"]`。 ③ 新的文件，内容和谁能看要在同一个事务里存。
- 必讲那个坑：文件没变就跳过，是按内容的指纹算的。只改 `access.toml`，每一份都会被跳过，工资说明照旧谁都看得到。所以谁能看，每次都要重写，不看指纹。
- 读不了的那份也一样：旧的内容留着，谁能看要换成新的。
- 把写给谁看的组也算进指纹，行不行？行，代码更少，代价是只改权限也要整份重切、重算向量，而且读不了的那份就换不成。
- 过关前问：陈姐把 `办公室` 打成了 `办公市`，会怎样？
- 参考答案：谁也看不到，因为没有人在这一组。这样错是安全的。想早点知道，可以装的时候对一对有没有这个组。

**第 3 步**
- 先讲：先写圈子那一段，单独在 `psql` 里跑通，再放进去。
- 提示：① `WITH visible AS (…)` 放最前面，里面用 `EXISTS` 去查 `document_groups` 和 `memberships`。 ② 两种找法都从 `visible` 里取，最后合起来那次也从它取，别再直接碰 `chunks`。 ③ `person_id` 来自口令，不来自请求里填的东西。
- 用 `EXISTS`，不直接 `JOIN`：陈姐同时在“大家”和“办公室”两组。现在没有哪份文件同时开给这两组，哪天有了，`JOIN` 会把同一块数两遍，名次就乱了。
- 现查还是写进口令里：现查，每问多查一回，拿出一组立刻生效；写进口令，快，到期之前一直有效。问他工资说明选哪种，价目表选哪种。
- 以后加索引的事，讲一句就行：先走索引找一批，再筛。pgvector 1.0 以前默认筛完不够也不找了，`SHOW hnsw.iterative_scan;` 看得出现在是哪种。现在才十几块，不加索引，一块不漏。
- 我们试过：五千块里只有五十块是他的，要三条，关掉接着找，一条也没有；开着，三条都在，多翻了四百多块。
- 过关前问：为什么不在 prompt 里写一句“工资的事不要告诉师傅”？
- 参考答案：写了，它多半听话，可是内容已经交出去了，换个问法就可能套出来。没给它看的，它说不出来。

**第 4 步**
- 先讲：请他再找一遍，这份文件还能从哪儿出来。
- 提示：① `note` 整个去掉。 ② `/files/{path}` 先查能不能看；不能看和没有，同一句 `HTTPException(404, "没有这份文件")`。 ③ 查能不能看，用第 3 步那段同样的条件，写成一个字符串两边用，不要抄一遍。
- 状态码是有得选的：403 说得明白，本人不会白找，代价是承认有这一份。仓库里大家都知道有、只是不给看的东西，403 更好。这里名字本身就惹事，所以 404。
- 装文件的命令，没写给谁看的要说出来：“现在谁也看不到：…”。这是印给装的人看的，不是给老唐看的。
- 过关前问：日志里该不该写“老唐想打开工资说明，没给”？
- 参考答案：该写，这样陈姐来问的时候查得到。看得到日志的人，也得是能知道这件事的人。

**第 5 步**
- 先讲：最要紧的一个测试不看回答，看交给模型的那段话。`FakeModel` 看不出来，写一个会记笔记的替身。
- 至少六件：老唐拿到手册那条，回答和交给模型的话里都没有工资；陈姐找得到；不给看和没有，一模一样；移出一组，下一句就看不到；没写给谁看的谁也看不到；文件没变，只换谁能看，也算数。
- 测试用的库和三个人，`tests/conftest.py` 已经备好。
- 弄坏两处：去掉 `WHERE EXISTS`；把不给看的改成 403。各有测试变红，看完改回去。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“先搜二十条，在 Python 里去掉他不能看的，再取前三条，结果不是一样吗？SQL 绕成这样，下个人看不懂。”
- 他有一半对：只要在 `search()` 里面去掉，去掉之前什么都没往外说，就不会漏名字。现在总共才十几块，把每一块都取回来，在 Python 里筛，再排，也一条不少，还好懂。不对的是“二十条”：前二十条全是他不能看的那天，又是空的，而且没有人会知道。
- 还可以说到第三种，Postgres 的行级安全：规矩写在表上，谁忘了写 `WHERE` 也漏不掉。代价是每次连上都要先说现在是谁，连接是轮流用的，忘了换人就串了；表的主人和超级用户默认不受它管。
- 你扮阿拓，听到“二十条也可能全是不能看的”就点头。只说“这样更安全”，就再问一句：“哪天会不一样？”

### 跳过小题的答案（只给 AI 看）

1. 前三条全是工资说明，去掉就空了。手册那条排在后面，没有人往下拿。
2. 内容的指纹没变，会整份跳过，谁能看也就没换成。
3. 403 等于说“有，不给你看”。这份的名字本身就不该让他知道。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`access.toml`：

```toml
# 谁能看哪份文件。没写在这里的，谁也看不到。
"价目表.txt" = ["大家"]
"改期和退订.txt" = ["大家"]
"大件和易碎.txt" = ["大家"]
"师傅手册.txt" = ["师傅", "办公室"]
"工资说明.txt" = ["办公室"]
```

`migrations/versions/` 里新的那份，用 `uv run alembic revision -m "document groups"` 生成，编号会不一样，`down_revision` 是 `0001`：

```python
"""哪份文件给哪几组人看"""
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.execute("""
        CREATE TABLE document_groups (
            document_id integer NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
            group_name text NOT NULL,
            PRIMARY KEY (document_id, group_name)
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE document_groups")
```

`app/search.py`：

```python
"""按字找一遍，按向量找一遍，两张名单按名次合成一张。两边都只在这个人能看的里面找。"""
from dataclasses import dataclass

from sqlalchemy import Engine, text

from app.people import Person
from app.text import fake_vector, grams

# 每次都现查这个人在哪几组。拿出一组，下一句就看不到了
MAY_READ = """
    SELECT 1 FROM document_groups AS dg JOIN memberships AS m USING (group_name)
    WHERE dg.document_id = d.id AND m.person_id = :person
"""

SQL = text(f"""
    WITH visible AS (
        SELECT d.path, c.document_id, c.position, c.text, c.grams, c.embedding
        FROM documents AS d JOIN chunks AS c ON c.document_id = d.id
        WHERE EXISTS ({MAY_READ})
    ),
    by_word AS (
        SELECT document_id, position, row_number() OVER (ORDER BY hits DESC, document_id, position) AS place
        FROM (
            SELECT document_id, position,
                   (SELECT count(*) FROM unnest(grams) AS g WHERE g = ANY (CAST(:grams AS text[]))) AS hits
            FROM visible WHERE grams && CAST(:grams AS text[])
        ) AS matched
        ORDER BY place LIMIT 20
    ),
    by_vector AS (
        SELECT document_id, position, row_number() OVER (ORDER BY distance, document_id, position) AS place
        FROM (
            SELECT document_id, position, embedding <=> CAST(:vector AS vector) AS distance
            FROM visible ORDER BY distance LIMIT 20
        ) AS near
    )
    SELECT path, text
    FROM (SELECT * FROM by_word UNION ALL SELECT * FROM by_vector) AS both_lists
    JOIN visible USING (document_id, position)
    GROUP BY path, document_id, position, text
    ORDER BY sum(1.0 / (60 + place)) DESC, path, position
    LIMIT :limit
""")


@dataclass(frozen=True)
class Hit:
    path: str
    text: str


def search(engine: Engine, person: Person, question: str, limit: int = 3) -> list[Hit]:
    with engine.connect() as db:
        rows = db.execute(
            SQL,
            {"person": person.id, "grams": grams(question), "vector": fake_vector(question), "limit": limit},
        )
        return [Hit(row.path, row.text) for row in rows]


def may_read(engine: Engine, person: Person, path: str) -> bool:
    with engine.connect() as db:
        return db.execute(
            text(f"SELECT EXISTS (SELECT 1 FROM documents AS d WHERE d.path = :path AND EXISTS ({MAY_READ}))"),
            {"path": path, "person": person.id},
        ).scalar_one()
```

`app/ingest.py` 改了的几处：

```diff
@@
 import sys
+import tomllib
 from dataclasses import dataclass, field
@@
 
-from sqlalchemy import Engine, text
+from sqlalchemy import Connection, Engine, text
 
@@
     failed: list[str] = field(default_factory=list)
+    nobody: list[str] = field(default_factory=list)
 
@@
 
-def replace(engine: Engine, path: str, mark: str, pieces: list[str]) -> None:
+def set_groups(db: Connection, path: str, groups: list[str]) -> None:
+    document_id = db.execute(text("SELECT id FROM documents WHERE path = :path"), {"path": path}).scalar_one()
+    db.execute(text("DELETE FROM document_groups WHERE document_id = :id"), {"id": document_id})
+    for group in groups:
+        db.execute(text("INSERT INTO document_groups VALUES (:id, :group)"), {"id": document_id, "group": group})
+
+
+def replace(engine: Engine, path: str, mark: str, pieces: list[str], groups: list[str]) -> None:
     """一份文件一个事务：要么全换成新的，要么一块也没动。"""
@@
         )
+        set_groups(db, path, groups)
 
 
-def ingest(engine: Engine, files_dir: Path, allow_remove: bool = False) -> Report:
+def ingest(engine: Engine, files_dir: Path, access: dict[str, list[str]], allow_remove: bool = False) -> Report:
     report = Report()
@@
         mark = fingerprint(raw)
+        groups = access.get(path, [])
+        if not groups:
+            report.nobody.append(path)
+        if path in known:  # 文件没变，谁能看也可能变了
+            with engine.begin() as db:
+                set_groups(db, path, groups)
         if known.get(path) == mark:
@@
             continue
-        replace(engine, path, mark, pieces)
+        replace(engine, path, mark, pieces, groups)
         (report.changed if path in known else report.added).append(path)
@@
     settings = load_settings()
+    who = tomllib.loads(Path("access.toml").read_text(encoding="utf-8"))
     try:
-        done = ingest(make_engine(settings), settings.files_dir, "--allow-remove" in sys.argv)
+        done = ingest(make_engine(settings), settings.files_dir, who, "--allow-remove" in sys.argv)
     except TooManyGone as stop:
@@
             print(f"  {name}：{path}")
+    if done.nobody:
+        print("  没写给谁看，现在谁也看不到：" + "、".join(done.nobody))
     if done.failed:
```

`app/main.py` 改了的几处：

```diff
@@
 from app.people import Person, find_person
-from app.search import Hit, search
+from app.search import Hit, may_read, search
 from app.settings import Settings, load_settings
@@
     files: list[str]
-    note: str = ""
     model: str
@@
     def ask(asked: Question, person: Annotated[Person, Depends(signed_in)]) -> Answer:
-        hits, hidden = search(engine, person, asked.question)
+        hits = search(engine, person, asked.question)
         try:
@@
             raise HTTPException(503, "现在答不了，请过一会儿再问，急的话问前台") from None
-        note = f"还有你不能看的：{'、'.join(hidden)}" if hidden else ""
-        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), note=note, model=model.name)
+        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), model=model.name)
 
@@
         file = settings.files_dir / path
-        if not file.is_file():
+        # 没有这份，和不给看，说的是同一句话
+        if not may_read(engine, person, path) or not file.is_file():
             raise HTTPException(404, "没有这份文件")
```

`tests/test_who_sees_what.py`：

```python
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.ingest import ingest
from app.main import create_app
from app.settings import Settings

ACCESS = {"手册.txt": ["大家"], "工资.txt": ["办公室"], "价钱.txt": ["大家"]}


class NotebookModel:
    name = "notebook"

    def __init__(self):
        self.prompts = []

    def ask(self, prompt):
        self.prompts.append(prompt)
        return "记下了"


@pytest.fixture
def files(tmp_path):
    (tmp_path / "手册.txt").write_text("加班要先跟组长说\n", encoding="utf-8")
    (tmp_path / "工资.txt").write_text("加班怎么算：45 元\n加班怎么发：十号\n加班怎么多算：10 元\n", encoding="utf-8")
    (tmp_path / "价钱.txt").write_text("大车 520 元\n", encoding="utf-8")
    return tmp_path


@pytest.fixture
def app(engine, files):
    ingest(engine, files, ACCESS)
    model = NotebookModel()
    settings = Settings(_env_file=None, model="fake", files_dir=files, database_url="postgresql://not-used")
    return TestClient(create_app(settings, model, engine)), model


def ask(client, who, question="加班怎么算"):
    return client.post("/ask", json={"question": question}, headers={"Authorization": f"Bearer {who}-demo"})


def test_driver_finds_his_own_line_and_no_trace_of_the_pay_note(app):
    client, model = app
    reply = ask(client, "tang")
    assert "手册.txt" in reply.json()["files"]
    assert "工资" not in reply.text
    assert "加班要先跟组长说" in model.prompts[0]
    assert "45" not in model.prompts[0]


def test_office_still_finds_it(app):
    client, model = app
    assert "工资.txt" in ask(client, "chen").json()["files"]
    assert "45" in model.prompts[0]


def test_hidden_and_missing_files_look_the_same(app):
    client, _ = app
    tang = {"Authorization": "Bearer tang-demo"}
    hidden, missing = (client.get(f"/files/{name}", headers=tang) for name in ("工资.txt", "没有的.txt"))
    assert (hidden.status_code, hidden.text) == (missing.status_code, missing.text) == (404, '{"detail":"没有这份文件"}')
    assert client.get("/files/工资.txt", headers={"Authorization": "Bearer chen-demo"}).status_code == 200


def test_leaving_a_group_works_on_the_next_question(app, engine):
    client, _ = app
    with engine.begin() as db:
        db.execute(text("DELETE FROM memberships WHERE group_name = '办公室'"))
    assert "工资" not in ask(client, "chen").text


def test_new_file_nobody_listed_is_seen_by_nobody(app, engine, files):
    client, _ = app
    (files / "新的.txt").write_text("加班怎么算，草稿\n", encoding="utf-8")
    assert ingest(engine, files, ACCESS).nobody == ["新的.txt"]
    assert "新的" not in ask(client, "chen").text


def test_access_changes_even_when_the_file_does_not(app, engine, files):
    client, _ = app
    report = ingest(engine, files, ACCESS | {"手册.txt": ["办公室"]})
    assert report.changed == [] and len(report.same) == 3
    assert "手册" not in ask(client, "tang").text


def test_no_token_no_answer(app):
    client, _ = app
    assert client.post("/ask", json={"question": "加班"}).status_code == 401
    assert ask(client, "someone").status_code == 401
```

### 常见错误（只给 AI 看）

- 只在按字找那边加了条件，按向量找那边忘了。
- `person` 从请求的 body 里拿。谁都可以写自己是陈姐。
- 回答里没有了，日志里 `print(prompt)` 还在。
- 用 `JOIN memberships` 筛，碰上同时开给两组的文件，两组都在的人看到重复的。
- 说 `relation "document_groups" does not exist`：新的 migration 写了没跑。
- 问什么都是“没有找到”：`access.toml` 写好了，还没有再装一次。
- 说 `port is already allocated`：上一个主题的数据库还开着，照开头说的那句，到那个文件夹里停掉它。
- 说 `database "docs_…" does not exist`：端口上开着的不是这一份，多半是自己的没有开成。什么都没被动过，先回去看 README 第 3 句报了什么错。

### 讲清楚

1. 讲给陈姐听：为什么老唐现在打开工资说明，看到的是“没有这份文件”，而不是“你没有权限”？
2. 英文试一句：Why not search first and filter the results afterwards?

答案要点（只给 AI 看）：

1. “没有权限”等于承认有这一份。现在他打开这份，和打开一个瞎编的名字，看到的一模一样。代价是真该看的人也只看到“没有”，要来找你开。
2. The hidden results take up places, so someone can get nothing even though a document they may read exists. Filtering in the query keeps hidden text out of the logs and the prompt, and every result returned is one they may see.

### 下一个主题

老唐问到了。前台把答案念给客人听，客人问：“这是哪儿写的？”
