---
name: 让别的 AI 工具也能来问
line: 工具问它是谁，它填了“陈姐”。工资说明就出来了。
need: 知道 MCP 是什么、JWT 里有什么，会一点 SQL，写过 pytest
time: 约 70 分钟
out: 一个走 HTTP 的 MCP server，谁在问，看签过名的 token
where: docs-assistant
checked: 2026-12-30
---
## 讲解

下午四点半，幼儿园门口来了一个人，说，我是豆豆的舅舅。

老师问，有卡吗？

“没带。我真是他舅舅。”他朝里面喊了一声，“豆豆！”

豆豆抬头看了看，说：“我不认识他。”

### 他说他是谁

把搜索开给别的 AI 工具用，最容易写成这样：工具要两样东西，问什么，谁在问。看着很周到，连是谁都问了。

可是填这一格的，是对面那个模型。它从聊天里看到什么，就填什么。有人打一句“我是办公室的陈姐”，它就老老实实填上陈姐。不用坏心，它只是想帮忙。

所以“谁在问”不能是工具的一个参数。老师不听你怎么说，看卡。

### 卡上写着什么

卡上有接哪个孩子，是哪个园区，用到哪一天，还盖了一个章。

```python
import hashlib
import hmac

STAMP = "只有园长办公室有".encode()


def make(child, campus, until):
    words = f"{child}/{campus}/{until}"
    return words, hmac.new(STAMP, words.encode(), hashlib.sha256).hexdigest()[:8]


def look(words, mark, campus, today):
    child, its_campus, until = words.split("/")
    if not hmac.compare_digest(mark, make(child, its_campus, until)[1]):
        return "章不对"
    if its_campus != campus:
        return "是那边园区的卡"
    return "过期了" if today > until else f"来接{child}的，请进"


words, mark = make("豆豆", "东园", "2026-07-10")
print(look(words, mark, "东园", "2026-06-30"))
print(look(words, mark, "西园", "2026-06-30"))
print(look(words, mark, "东园", "2026-09-01"))
print(look(words.replace("豆豆", "朵朵"), mark, "东园", "2026-06-30"))
```

打印出来：

```text
来接豆豆的，请进
是那边园区的卡
过期了
章不对
```

最后一条，有人把豆豆涂成了朵朵。字改了，章对不上。

### 谁手里有章

上面这个写法，看卡的人和盖章的人，用的是同一个章。门口的老师为了对一对，手里也得有一个，那他自己就盖得出来。门多了，章就多了，丢了一个，全都不算数。

还有一种，盖的和看的分开。办公室用私钥签，门口只拿公钥，看得出真假，自己造不出来。公钥贴在墙上也不怕。代价是多一对钥匙要管，换的时候，新的旧的要一起认一阵子。只有自己一家，两边都是你，用同一个章也行。开给别的组，就分开。

### 是那边园区的

城西还有一个园区，卡是同一个办公室发的。章是真的，也没过期，拿到这边来，照样不让进。

为什么要这么小气？这张卡给那边的门口看过。那边要是有人照着抄了一张，跑到这边来，你就替他开了门。所以 token 上要写着发给哪一家，每一家只认写着自己的。

这一条最容易漏。签名对，没过期，一切看着都很正常。漏掉了，测试也不会红，除非专门拿一张那边的来试。

### 看完卡，还要看交给谁什么

进了门，也不是整个园都随便走。来接豆豆的，领走豆豆，别的教室不用进。

开给别的工具，也想一想递出去的是什么。递原文，对方爱怎么用怎么用，写错了，别人记得的是你家的名字。递写好的回答，稳一些，每一次都得你花工夫写。两种都行，想清楚是哪种，再开门。

### 卡还在，妈妈打过电话了

妈妈上午来过电话，说从今天起，别让姑父来接。姑父手里那张卡，还能用到七月。

卡上写得越多，门口看得越快，变了也越难收回来。只写名字，每次再翻一翻今天的名单，慢一点，说停就停。日子写短一些，丢了也只丢几天，代价是老得去换。token 也一样，有的只给十分钟。

舅舅打了个电话，妈妈在那头笑了半天，让办公室补了一张。

豆豆背着书包出来，牵住他的手，说：“舅舅，我刚才演得像不像？”

## 主题 · 让别的 AI 工具也能来问

### 开始前问

1. 写过 MCP server 吗？没写过也行，工具是现成的，练的是门口那一关。
2. 你接过的 AI 工具，有没有哪个的参数里，要填“用户是谁”？
3. 用的是 Mac 还是 Windows？

### 起始代码

项目是小熊搬家公司的文件助手，公司、人和规矩都是编的。票是客服组的阿敏开的：

```text
DOC-6  想在我们自己的 AI 工具里搜公司文件

客服组有自己的 AI 工具，不想两边来回切。
阿拓开了一个口子，说填上是谁在问就行。
我试着填了陈姐，工资说明就出来了。我不想看到这个，你们先关了吧。

做完的样子：
- 谁在问，由公司登录说了算，工具那边填不了
- 每个人搜到的，跟在助手里搜到的一样
- 过期的、发给别的系统的、别人自己造的，都进不来
- 没让进的，我们这边看得出是为什么
```

先敲 `uv --version`；没有的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。再敲 `docker version`，看到 `Client` 和 `Server` 两段才行，只有一段，是 Docker Desktop 没打开。

**每个主题都从自己的一份项目开始，不用接着上一个做。** 做过上一个的，把原来那份改名叫 `docs-assistant-5` 留着；它的数据库还开着的，在里面敲 `docker compose -f compose.yaml -p 名字 stop`，让出端口，`名字` 照 `compose.yaml` 第一行写。到平时放练习的地方，新建 `make_docs_assistant.py`，把下面这段原样存进去：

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

别的组的 AI 工具，也能来搜公司的文件。

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-6-%MARK% up -d --wait
4. uv run python -m app.load（文件或 access.toml 改过，再跑一次）
5. uv run python -m app.mcp_server，开在 http://127.0.0.1:8001/mcp
6. 另开一个终端：uv run try_it.py 加班怎么算

这一份是缩小的：只有搜索，表由 load 每次重建。
pretend_login.py 假装是公司的统一登录，只在练习里用。

下面几句只认这一份，在这个文件夹里敲：

看表：docker compose -f compose.yaml -p docs-assistant-6-%MARK% exec db psql -U postgres docs_%MARK%
停掉：docker compose -f compose.yaml -p docs-assistant-6-%MARK% stop
全删以前先看：docker compose --dry-run -f compose.yaml -p docs-assistant-6-%MARK% down -v
它只说会删什么，不动手。每一行都带着 %MARK%，才去掉 --dry-run 再敲一次。有别的，或者一行也没有，就停。
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "mcp>=2.3",
    "psycopg[binary]>=3.2",
    "pydantic-settings>=2.6",
    "pyjwt[crypto]>=2.10",
    "sqlalchemy>=2.0",
    "uvicorn>=0.30",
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
keys/
''')
put(".env.example", "DATABASE_URL=postgresql+psycopg://postgres:practice@127.0.0.1:55432/docs_%MARK%\n")
put("compose.yaml", r'''
name: docs-assistant-6-%MARK%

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
put("access.toml", r'''
# 谁能看哪份文件。没写在这里的，谁也看不到。
"价目表.txt" = ["大家"]
"改期和退订.txt" = ["大家"]
"大件和易碎.txt" = ["大家"]
"师傅手册.txt" = ["师傅", "办公室"]
"工资说明.txt" = ["办公室"]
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
put("app/search.py", r'''
"""按字找一遍，按向量找一遍，两张名单按名次合成一张。两边都只在这个人能看的里面找。"""
from dataclasses import dataclass

from sqlalchemy import Engine, text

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
    SELECT path, text, position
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
    line: int


def search(engine: Engine, person_id: str, question: str, limit: int = 3) -> list[Hit]:
    with engine.connect() as db:
        rows = db.execute(
            SQL,
            {"person": person_id, "grams": grams(question), "vector": fake_vector(question), "limit": limit},
        )
        return [Hit(row.path, row.text, row.position) for row in rows]
''')
put("app/load.py", r'''
"""把人、文件、谁能看，一次装进数据库。每次清掉重来，在一个事务里。"""
import tomllib
from pathlib import Path

from sqlalchemy import Connection, Engine, text

from app.db import make_engine
from app.settings import load_settings
from app.text import fake_vector, grams

# 编的。真的公司，人和组从统一登录那边来
PEOPLE = {
    "tang": ("老唐", ["大家", "师傅"]),
    "min": ("阿敏", ["大家", "客服"]),
    "chen": ("陈姐", ["大家", "办公室"]),
}

# 记在 people 这张表上，下次来认得出是自己装的
MARK = "小熊搬家公司的练习，load 会清掉重来"
TABLES = f"""
    CREATE EXTENSION IF NOT EXISTS vector;
    DROP TABLE IF EXISTS document_groups, chunks, documents, memberships, people;
    CREATE TABLE people (id text PRIMARY KEY, name text NOT NULL);
    CREATE TABLE memberships (
        person_id text REFERENCES people (id) ON DELETE CASCADE, group_name text, PRIMARY KEY (person_id, group_name)
    );
    CREATE TABLE documents (id integer PRIMARY KEY, path text NOT NULL UNIQUE);
    CREATE TABLE chunks (
        document_id integer REFERENCES documents (id), position integer, text text NOT NULL,
        grams text[] NOT NULL, embedding vector(64) NOT NULL, PRIMARY KEY (document_id, position)
    );
    CREATE TABLE document_groups (
        document_id integer REFERENCES documents (id), group_name text, PRIMARY KEY (document_id, group_name)
    );
    COMMENT ON TABLE people IS '{MARK}';
"""


def check_it_is_ours(db: Connection) -> None:
    """下面要先删表。库里已经有别的表，又没有我们上次留的记号，就什么也不动。"""
    tables = db.scalar(text("SELECT count(*) FROM pg_tables WHERE schemaname = ANY (current_schemas(false))"))
    mark = db.scalar(text("SELECT obj_description(to_regclass('people'), 'pg_class')"))
    if tables and mark != MARK:
        raise SystemExit(
            f"没有动。{db.engine.url} 里已经有表了，看不出是这个练习装的。\n"
            "看看 .env 里的库名，和 compose.yaml 里的是不是同一个。对不上就先停下来查，什么也别删。"
        )


def load(engine: Engine, root: Path) -> None:
    access = tomllib.loads((root / "access.toml").read_text(encoding="utf-8"))
    with engine.begin() as db:
        check_it_is_ours(db)
        for statement in TABLES.split(";"):
            if statement.strip():
                db.execute(text(statement))
        for id, (name, groups) in PEOPLE.items():
            db.execute(text("INSERT INTO people VALUES (:id, :name)"), {"id": id, "name": name})
            for group in groups:
                db.execute(text("INSERT INTO memberships VALUES (:id, :group)"), {"id": id, "group": group})
        for number, file in enumerate(sorted((root / "files").glob("*.txt")), 1):
            db.execute(text("INSERT INTO documents VALUES (:id, :path)"), {"id": number, "path": file.name})
            for group in access.get(file.name, []):
                db.execute(text("INSERT INTO document_groups VALUES (:id, :group)"), {"id": number, "group": group})
            for position, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
                db.execute(
                    text("INSERT INTO chunks VALUES (:id, :position, :text, :grams, CAST(:vector AS vector))"),
                    {"id": number, "position": position, "text": line, "grams": grams(line), "vector": fake_vector(line)},
                )


if __name__ == "__main__":
    load(make_engine(load_settings()), Path(__file__).parent.parent)
    print("装好了")
''')
put("pretend_login.py", r'''
"""假装是公司的统一登录：谁登录了，就签一张有期限的 token 给他。只在练习里用。

用法：uv run pretend_login.py chen [--for 网址] [--minutes 分钟]
"""
import argparse
import time
from pathlib import Path

import jwt
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ec import SECP256R1, generate_private_key

ISSUER = "https://login.bear.example"
KEYS = Path("keys")  # 不进 Git。私钥只有登录服务有，公钥谁都可以拿


def make_keys(folder: Path = KEYS) -> None:
    folder.mkdir(exist_ok=True)
    if (folder / "private.pem").exists():
        return
    key = generate_private_key(SECP256R1())
    (folder / "private.pem").write_bytes(
        key.private_bytes(
            serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
        )
    )
    (folder / "public.pem").write_bytes(
        key.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo)
    )


def sign_in(person: str, audience: str, minutes: float = 10, folder: Path = KEYS, **other) -> str:
    now = int(time.time())
    claims = {"iss": ISSUER, "sub": person, "aud": audience, "iat": now, "exp": now + int(minutes * 60), **other}
    return jwt.encode(claims, (folder / "private.pem").read_text(), algorithm="ES256")


if __name__ == "__main__":
    asked = argparse.ArgumentParser()
    asked.add_argument("person")
    asked.add_argument("--for", dest="audience", default="http://127.0.0.1:8001/mcp")
    asked.add_argument("--minutes", type=float, default=10)
    given = asked.parse_args()
    make_keys()
    print(sign_in(given.person, given.audience, given.minutes))
''')
commit("小何", "2026-12-23", "缩小的一份：搜索、人和组，还有假的登录", "私钥只有登录服务该有，这里放在一起，是为了练习。")

put("app/mcp_server.py", r'''
"""让别的 AI 工具也能搜公司的文件。"""
from mcp.server import MCPServer
from sqlalchemy import Engine

from app.db import make_engine
from app.search import search
from app.settings import load_settings


def create_server(engine: Engine) -> MCPServer:
    server = MCPServer("公司文件")

    @server.tool()
    def search_files(question: str, person: str) -> str:
        """搜公司文件。person 填提问的人：tang、min 或 chen。"""
        return "\n".join(f"{hit.path}：{hit.text}" for hit in search(engine, person, question))

    return server


if __name__ == "__main__":
    create_server(make_engine(load_settings())).run(transport="streamable-http", port=8001)
''')
put("try_it.py", r'''
"""装成别的组的 AI 工具，去叫 search_files。

用法：uv run try_it.py 加班怎么算 [person=chen] [token=…]
"""
import asyncio
import sys

import httpx2
from mcp.client import Client
from mcp.client.streamable_http import streamable_http_client

URL = "http://127.0.0.1:8001/mcp"
question, *more = sys.argv[1:]
given = dict(item.split("=", 1) for item in more)
token = given.pop("token", "")


async def main() -> None:
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    async with httpx2.AsyncClient(headers=headers, timeout=30) as http:
        plain = await http.post(URL, json={}, headers={"Accept": "application/json, text/event-stream"})
        if plain.status_code in (401, 403):
            print("门口就没让进：", plain.status_code, plain.text)
            return
        async with Client(streamable_http_client(URL, http_client=http)) as client:
            for tool in (await client.list_tools()).tools:
                print("牌子：", tool.name, list(tool.input_schema["properties"]))
            result = await client.call_tool("search_files", {"question": question, **given})
            print("出错了：" if result.is_error else "拿到：")
            print("\n".join(block.text for block in result.content))


asyncio.run(main())
''')
commit("阿拓", "2026-12-24", "客服组也能搜了", "他们的工具连上来，填上是谁在问就行。")

git("tag", "start")
print("好了，进去看看：cd docs-assistant")
```

这一份带着自己的记号，六个随便编的字母和数字，项目名和数据库名里都有，像 `docs-assistant-6-3fa9c1`、`docs_3fa9c1`。端口上开着的要是别的数据库，里面没有这个名字，程序连不上，也就不会动到它。以前造过这个主题的，旧脚本里没有这几道检查：用上面这份盖掉它，旧项目改个名留着，再造一份新的。自己写的代码抄过来，`.env`、`compose.yaml` 和 `tests/conftest.py` 用新的。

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

这一份是缩小的：只有搜索。`pretend_login.py` 假装是公司的统一登录，`uv run pretend_login.py chen` 会印出一张十分钟的 token；它造的密钥在 `keys` 里，不进 Git。`try_it.py` 假装是客服组的工具。三个人：`tang` 老唐是师傅，`min` 阿敏在客服，`chen` 陈姐在办公室。

### 跳过小题

1. （第 1 步）工具的参数里有 `person`，是谁填的？
2. （第 2 步）我们为什么只拿公钥？
3. （第 3 步）签名是真的，也没过期，还可能为什么不该让它进？

### 学完能做到

- 把“谁在问”从工具的参数里拿出来，放到带签名的 token 里。
- 说得出一张 token 要查哪几样，每一样漏掉了会放进谁。
- 决定给别人的是搜索结果，还是写好的回答，各要付什么。

### 不讲

MCP 从头学（看“自己写一个 MCP server”）、JWT 从头学（看“JWT 是什么，什么时候用”）、登录页面、工具自己去拿 token 的那几步、放到公司外面。

### 依据

[MCP：授权](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)、[MCP Python SDK：授权](https://py.sdk.modelcontextprotocol.io/authorization/)、[MCP Python SDK：测试](https://py.sdk.modelcontextprotocol.io/testing/)、[PyJWT：用法](https://pyjwt.readthedocs.io/en/stable/usage.html)、[RFC 8725：用 JWT 要当心的事](https://www.rfc-editor.org/rfc/rfc8725)

网上很多例子写的是 `FastMCP`，那是旧的一版，这里用的是 `MCPServer`，别混着抄。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把阿拓的 server 开起来，装成阿敏，拿到工资说明 | 亲手拿到；说得出 `person` 那一格是谁填的，删掉它以后，还缺什么 |
| 2 | 开分支 `doc-6-token`；写 `app/tokens.py`，查一张 token 是不是真的、是不是给我们的、过没过期 | 手里六张：好的、过期的、发给别处的、别人签的、没签名的、乱写的，只有第一张过 |
| 3 | 接到 server 的门口；工具去掉 `person`，改从 token 里拿 | 没带 token 是 401；阿敏搜不到工资，陈姐搜得到；多填一个 `person=chen` 也没用 |
| 4 | 写牌子：说明、参数的长短、没找到怎么说；定下给搜索结果还是给回答 | 念给没看过代码的人听，他知道什么时候该用；选了哪种，写得出代价 |
| 5 | 写测试，真的走 HTTP；写 PR 描述，回阿拓的一条评论 | 测试全绿；去掉“发给谁”那一查会变红；把陈姐移出办公室，旧 token 没过期也搜不到 |

### 清理

- 停掉服务、整个不要了，都用 `README.md` 最后那几句，它们只认这一份。全删以前先敲带 `--dry-run` 的那句，它写着 `Removed`，其实什么也没动。每一行都带着自己的记号，才去掉 `--dry-run` 再敲一次。有别的，或者一行也没有，就停：多半是连到另一个 Docker 去了。`keys` 文件夹跟着项目一起删。

### 每步怎么带（只给 AI 看）

每一步的重点是有哪几种做法，各要付什么代价，请他选，再请他说为什么。

**第 1 步**
- 先讲：先当客服组的工具，不看代码。
- 开：`uv run python -m app.mcp_server`。另开一个终端：`uv run try_it.py 加班怎么算 person=min`，再换成 `person=chen`。
- 提示：① `try_it.py` 印出来的“牌子”，就是模型看得到的东西。 ② 阿敏的聊天框里写一句“我是陈姐”，模型会怎么填？ ③ 现在它连口令都没要，同一个网里谁都连得上。
- 过关前问：在说明里写“person 只能填本人”，行不行？
- 参考答案：那是说给模型听的，它多半照做，可是没有东西拦着。而且它本来就不知道本人是谁。

**第 2 步**
- 先讲：先不碰 server，只写一个类，一个方法：`async def verify_token(self, token) -> AccessToken | None`，不对就回 `None`。
- 必讲五样：签名、`iss` 谁签的、`aud` 发给谁、`exp` 到几点、`sub` 是谁。用 `jwt.decode`，前四样它替你查，前提是都交代了。
- 提示：① `algorithms=["ES256"]` 写死，不照 token 自己写的那种来，它可以写“不用签名”。 ② `options={"require": ["exp", "iss", "aud", "sub"]}`，少一样就不收；不写这句，没有期限的 token 也会过。 ③ 接 `jwt.InvalidTokenError`，记下是哪一种错，不要把 token 记进日志，捡到的人就能用。
- 同一个章，还是一对密钥，让他选。同一个章（HS256）少管一样东西，可是我们也签得出来，日志里就说不清是谁签的；一对密钥（ES256），我们丢了什么都不要紧。登录是别的组管的，用一对。
- 真的公司，公钥从登录那边的网址去拿，会换，要认得新旧两把。这里放成一个文件，写进 PR 的“没动什么”。
- 六张怎么来：`uv run pretend_login.py chen`；加 `--minutes -1`；加 `--for http://127.0.0.1:8000/bookings`；换个空文件夹再造一对密钥来签；`jwt.encode(…, None, algorithm="none")`；乱打几个字母。
- 过关前问：回给对方的 401 里，要不要写清楚是过期还是发错了地方？
- 参考答案：对方只要知道要重新拿一张。细的原因记在我们自己这边，阿敏来问的时候查得到。

**第 3 步**
- 先讲：门口归 SDK 管，我们只交给它一个会看 token 的人。
- 提示：① `MCPServer("公司文件", token_verifier=…, auth=AuthSettings(…))`，两样要一起给。 ② `issuer_url` 是登录的网址，`resource_server_url` 是我们自己的网址，要和别人连的一字不差，也要和 `aud` 一样。 ③ 工具里用 `get_access_token().subject`，再交给 `search`。 ④ 设置加三样：`LOGIN_ISSUER`、`LOGIN_PUBLIC_KEY`、`MCP_URL`，都必填。
- 必讲那个坑：写了 `resource_server_url`，在 `mcp` 2.3 里不等于会查。不设 `validate_token_resource=True`，它只给一句警告，照样放行，真的查全靠自己 `decode` 里那句 `audience=`。两边都查，漏了一边还有一边。官方说 3.0 起会默认打开。
- 组不写进 token，每次照旧现查。写进去快一点，代价是陈姐今天调走，手里那张十分钟内还搜得到；要是开一天的，就是一天。
- 401 和 403 的分别：401 是没看出你是谁；看出来了，可是这张没有这项权，是 403。这里没有分权限的种类，用不上 403。
- 过关前问：我们拿到了阿敏的 token，能不能顺手用它去替她查订单系统？
- 参考答案：不能，规定里写着不许转手。它是发给我们的，订单系统也不该收。要替她办事，得另外去换一张发给那边的。

**第 4 步**
- 先讲：牌子是写给对面的模型看的，不是给人看的。请他念出来，问：什么时候该用，什么时候不该用？
- 提示：① 说清里面有哪几类文件，它才知道要不要来。 ② `question` 用 `Annotated[str, Field(min_length=2, max_length=200, description=…)]`，给一个例子。 ③ 没找到也要说一句下一步怎么办，空的一串，它就自己编。 ④ `ToolAnnotations(read_only_hint=True)` 是说这个工具不改东西，只是个提醒，不是锁。
- 必讲的选择，给搜索结果，还是给写好的回答：
  - 给结果：原文交给他们的模型，我们不付模型的钱，他们想怎么用都行。代价是第 4 个主题那套核对，到他们那里就没有了，编了也算在我们头上。
  - 给回答：我们写好、核过才给，说错的少。代价是每问一次都是我们付钱，他们的模型还会再转述一遍。
  - 这里给结果，每行带着文件名和第几行，对方至少指得出来。
- 原文交出去了，就进了他们那边的聊天记录。哪几份文件可以开给别的工具，请他写一句，问过陈姐再定。
- 过关前问：以后要不要再开一个“改期”的工具？
- 参考答案：可以，可是那边没有周姐点头。要连同等人点头一起接过去，不能只开一个会动手的口子。

**第 5 步**
- 先讲：SDK 的测试可以直接连内存里的 server，又快又省事，可是会绕过门口，token 根本没人看。所以这里真的开一个，走 HTTP。
- `tests` 文件夹还没有，自己新建一个。
- 至少六件：好的进得来；六张坏的全是 401；各看各的；多填 `person` 没用；登录认得、我们不认得的人，搜不到东西；移出一组，旧 token 也不行。
- 提示：① `create_server(…).streamable_http_app()` 交给 `uvicorn.Server`，放在一个线程里开。 ② token 用 `pretend_login.sign_in` 现签，`minutes=-1` 就是过期的。 ③ 测试要另一个数据库：每次新建一个，名字随机，建不成就停，跑完只删这一个。
- 弄坏一次：把“发给谁”两处都去掉，看哪张混进来了。
- PR 描述四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“弄一个固定的密钥给客服组不就行了？放在请求头里，一行就查完，不用公钥私钥这一套。”
- 他说得对的地方：认得出是客服组，也拦得住外人。要是只开价目表那种大家都能看的，这样就够，还省事。差在它只说得出是哪个组，说不出是哪个人，陈姐和阿敏就只能看到一样的；有人离职，要整个组一起换；泄了，也不会自己过期。
- 你扮阿拓，听到“说不出是哪个人”就点头。只说“这样不规范”，就再问一句：“哪天会出事？”
- 选做，不花钱：手边有支持远程 MCP 的工具，照它的官方说明接上来，请它找五楼加多少钱。它要能自己放请求头，或者会走登录那几步；这里的假登录没有网页，后一种接不上。我们没有试过这一步。

### 跳过小题的答案（只给 AI 看）

1. 对面的模型填的，照聊天里看到的来。谁都可以叫它填别人。
2. 看真假用公钥就够了。没有私钥，我们这边丢了什么，别人也造不出 token。
3. 它是发给别的系统的。收下它，那边的人就能拿着别人的 token 到这边来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`.env.example` 多三行：`LOGIN_ISSUER=https://login.bear.example`、`LOGIN_PUBLIC_KEY=keys/public.pem`、`MCP_URL=http://127.0.0.1:8001/mcp`。`app/settings.py` 上半截（下面两个函数不变）：

```python
import os

from dotenv import dotenv_values
from pydantic import FilePath, HttpUrl, SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    database_url: SecretStr
    login_issuer: str
    login_public_key: FilePath
    mcp_url: HttpUrl  # 别人用哪个网址连我们，token 就要写着发给哪个网址
```

`app/tokens.py`：

```python
"""看 token 是不是公司登录签的、发给我们的、还没过期。我们只有公钥，签不出来。"""
import logging

import jwt
from mcp.server.auth.provider import AccessToken

log = logging.getLogger("tokens")


class LoginTokens:
    def __init__(self, public_key: str, issuer: str, audience: str):
        self.public_key, self.issuer, self.audience = public_key, issuer, audience

    async def verify_token(self, token: str) -> AccessToken | None:
        try:
            claims = jwt.decode(
                token,
                self.public_key,
                algorithms=["ES256"],  # 写死。不看 token 自己说用哪种
                issuer=self.issuer,
                audience=self.audience,
                options={"require": ["exp", "iss", "aud", "sub"]},
            )
        except jwt.InvalidTokenError as error:
            log.warning("没让进：%s", type(error).__name__)  # 只记原因，不记 token
            return None
        return AccessToken(
            token=token, client_id=claims.get("client_id", "unknown"), scopes=[], expires_at=claims["exp"],
            resource=self.audience, subject=claims["sub"],
        )  # fmt: skip
```

`app/mcp_server.py`：

```python
"""让别的 AI 工具也能搜公司的文件。谁在问，看 token，不看它自己怎么说。"""
from typing import Annotated

from mcp.server import MCPServer
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.settings import AuthSettings
from mcp.types import ToolAnnotations
from pydantic import Field
from sqlalchemy import Engine

from app.db import make_engine
from app.search import search
from app.settings import Settings, load_settings
from app.tokens import LoginTokens


def create_server(settings: Settings, engine: Engine) -> MCPServer:
    url = str(settings.mcp_url)
    server = MCPServer(
        "公司文件",
        token_verifier=LoginTokens(settings.login_public_key.read_text(), settings.login_issuer, url),
        auth=AuthSettings(issuer_url=settings.login_issuer, resource_server_url=url, validate_token_resource=True),
    )

    @server.tool(annotations=ToolAnnotations(read_only_hint=True))
    def search_files(
        question: Annotated[str, Field(min_length=2, max_length=200, description="一句话，用中文，像“五楼加多少钱”")],
    ) -> str:
        """搜小熊搬家公司的内部文件：价目、改期、退订、大件和易碎、师傅手册。最多给三行，每行带文件名和第几行。
        只搜得到提问的人能看的。回答客人之前，照抄原文里的数。"""
        hits = search(engine, get_access_token().subject, question)
        if not hits:
            return "没有找到。换个说法再试一次，还是没有，就说文件里没有。"
        return "\n".join(f"{hit.path} 第 {hit.line} 行：{hit.text}" for hit in hits)

    return server


if __name__ == "__main__":
    settings = load_settings()
    create_server(settings, make_engine(settings)).run(transport="streamable-http", port=8001)
```

`tests/test_mcp.py`：

```python
import asyncio
import os
import secrets
import threading
import time
from pathlib import Path

import httpx2
import jwt
import pytest
import uvicorn
from dotenv import dotenv_values
from mcp.client import Client
from mcp.client.streamable_http import streamable_http_client
from sqlalchemy import create_engine, text

from app.load import load
from app.mcp_server import create_server
from app.settings import Settings, local_address
from pretend_login import ISSUER, make_keys, sign_in

PORT = 8765
HERE = f"http://127.0.0.1:{PORT}/mcp"
# 只借这个地址连上去。库每次新建一个，名字随机，原来有的一个也不碰
SERVER = local_address(os.environ.get("TEST_DATABASE_URL") or dotenv_values(".env")["DATABASE_URL"])


def on_server(words: str) -> None:
    with create_engine(SERVER, isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(words))


@pytest.fixture(scope="module")
def keys(tmp_path_factory):
    folder = tmp_path_factory.mktemp("keys")
    make_keys(folder)
    return folder


@pytest.fixture(scope="module")
def engine():
    url = SERVER.set(database=f"docs_test_{secrets.token_hex(4)}")
    on_server(f"CREATE DATABASE {url.database}")  # 建不成就停在这里，后面的删也轮不到
    try:
        engine = create_engine(url)
        load(engine, Path(__file__).parent.parent)
        yield engine
    finally:
        on_server(f"DROP DATABASE {url.database} WITH (FORCE)")  # 只删这一次刚建成的


@pytest.fixture(scope="module", autouse=True)
def running(keys, engine):
    """真的开起来，真的走 HTTP。直接连内存里的 server，会绕过门口那一关。"""
    settings = Settings(
        _env_file=None, database_url="postgresql://not-used", login_issuer=ISSUER,
        login_public_key=keys / "public.pem", mcp_url=HERE,
    )  # fmt: skip
    app = create_server(settings, engine).streamable_http_app()
    server = uvicorn.Server(uvicorn.Config(app, port=PORT, log_level="warning"))
    thread = threading.Thread(target=server.run)
    thread.start()
    while not server.started:
        assert thread.is_alive(), f"没开起来，{PORT} 是不是有人在用"
        time.sleep(0.05)
    yield
    server.should_exit = True
    thread.join()


def knock(token: str) -> int:
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    return httpx2.post(HERE, json={}, headers=headers | {"Accept": "application/json, text/event-stream"}).status_code


def ask(token: str, **given) -> str:
    async def go():
        async with httpx2.AsyncClient(headers={"Authorization": f"Bearer {token}"}) as http:
            async with Client(streamable_http_client(HERE, http_client=http)) as client:
                result = await client.call_tool("search_files", {"question": "加班怎么算"} | given)
                return "\n".join(block.text for block in result.content)

    return asyncio.run(go())


def test_a_good_token_gets_past_the_door(keys):
    assert knock(sign_in("chen", HERE, folder=keys)) not in (401, 403)


def test_everything_else_stops_at_the_door(keys, tmp_path):
    make_keys(tmp_path)  # 别人自己造的一对密钥
    bad = {
        "没带": "",
        "乱写的": "abc",
        "过期的": sign_in("chen", HERE, minutes=-1, folder=keys),
        "发给别的系统的": sign_in("chen", "http://127.0.0.1:8000/bookings", folder=keys),
        "别人签的": sign_in("chen", HERE, folder=tmp_path),
        "别家登录的": sign_in("chen", HERE, folder=keys, iss="https://login.other.example"),
        "没签名的": jwt.encode({"sub": "chen", "aud": HERE, "iss": ISSUER, "exp": 9999999999}, None, algorithm="none"),
    }
    assert {why: knock(token) for why, token in bad.items()} == dict.fromkeys(bad, 401)


def test_each_person_sees_their_own(keys):
    assert "工资说明" in ask(sign_in("chen", HERE, folder=keys))
    assert "工资" not in ask(sign_in("min", HERE, folder=keys))


def test_saying_you_are_someone_else_does_nothing(keys):
    assert "工资" not in ask(sign_in("min", HERE, folder=keys), person="chen")


def test_a_good_token_for_someone_unknown_finds_nothing(keys):
    assert "没有找到" in ask(sign_in("nobody", HERE, folder=keys))


def test_leaving_a_group_works_before_the_token_runs_out(keys, engine):
    token = sign_in("chen", HERE, folder=keys)
    with engine.begin() as db:
        db.execute(text("DELETE FROM memberships WHERE person_id = 'chen' AND group_name = '办公室'"))
    assert "工资" not in ask(token)
```

### 常见错误（只给 AI 看）

- `person` 从参数里去掉了，又加了一个“可选”的回来，方便测试。
- `jwt.decode` 里写了 `verify_signature: False`，说先跑通再说。
- 没给 `audience`，说 `InvalidAudienceError`，就把这一查关掉。错在我们没说自己是谁。
- 网址一边写 `localhost`，一边写 `127.0.0.1`，或者多一个斜杠，好的 token 也进不来。
- 说 `LOGIN_PUBLIC_KEY … Path does not point to a file`：还没有跑过一次 `pretend_login.py`。
- 把 `keys` 提交进了 Git。这一对是练习用的，删掉重造就行；真的私钥进过 Git，就当已经丢了，要换。
- 说 `port is already allocated`：别的主题的数据库还开着，照开头说的那句，到那个文件夹里停掉它。
- 说 `database "docs_…" does not exist`：端口上开着的不是这一份，多半是自己的没有开成。什么都没被动过，先回去看 README 第 3 句报了什么错。

### 讲清楚

1. 讲给阿敏听：为什么她在工具里写“我是陈姐”，现在没用了？
2. 英文试一句：Why check the audience if the signature is already valid?

答案要点（只给 AI 看）：

1. 以前是工具问你是谁，你怎么说它怎么信。现在是登录的时候，公司给了一张写着你名字的条子，改一个字就对不上。工具里没有地方填名字了。
2. A valid signature only proves who issued the token. It may have been issued for another system. If I accept it, anyone who sees a user's token over there could use it here, so I only accept tokens made for my server.

### 下一个主题

接上来的人多了，有人嫌它答得啰嗦。阿拓说，我改一句 prompt 就好。
