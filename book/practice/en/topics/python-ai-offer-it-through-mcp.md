---
name: Let other AI tools ask as well
line: The tool asked who it was. She typed Lorraine, and out came the wage notes.
need: Know what MCP is and what’s in a JWT, a little SQL, and have written tests with pytest
time: 70 min
out: An MCP server over HTTP that goes by a signed token to know who’s asking
where: docs-assistant
checked: 2026-12-31
---
## Explanation

Half past four in the afternoon, and there’s somebody at the gate of the childcare centre. I’m Daisy’s uncle, he says.

Have you got your card? asks the woman at the gate.

“I left it at home. I really am her uncle.” He calls past her. “Daisy!”

Daisy looks up, thinks about it, and says, “I’ve never seen him before.”

### He says who he is

When you open your search to other AI tools, this is the easiest way to get it wrong: the tool wants two things, what the question is, and who’s asking. It looks thorough. It even asks who you are.

But the one who fills in that box is the model on the other side. It fills in whatever it sees in the chat. Somebody types “I’m Lorraine from the office”, and it faithfully puts Lorraine. There’s no need for bad intentions. It only wants to help.

So “who’s asking” can’t be an argument of the tool. The woman at the gate doesn’t go by what you say. She looks at the card.

### What’s on the card

The card says which child, which centre, and how long it’s good for, and it has a stamp on it.

```python
import hashlib
import hmac

STAMP = "only the office has this".encode()


def make(child, campus, until):
    words = f"{child}/{campus}/{until}"
    return words, hmac.new(STAMP, words.encode(), hashlib.sha256).hexdigest()[:8]


def look(words, mark, campus, today):
    child, its_campus, until = words.split("/")
    if not hmac.compare_digest(mark, make(child, its_campus, until)[1]):
        return "the stamp does not match"
    if its_campus != campus:
        return "this card is for the other centre"
    return "this card has run out" if today > until else f"here for {child}, come in"


words, mark = make("Daisy", "east", "2026-07-10")
print(look(words, mark, "east", "2026-06-30"))
print(look(words, mark, "west", "2026-06-30"))
print(look(words, mark, "east", "2026-09-01"))
print(look(words.replace("Daisy", "Maisie"), mark, "east", "2026-06-30"))
```

It prints:

```text
here for Daisy, come in
this card is for the other centre
this card has run out
the stamp does not match
```

In the last one, somebody’s rubbed out Daisy and written Maisie. The writing’s changed, and the stamp doesn’t match any more.

### Who has the stamp

The way it’s written above, whoever checks the card and whoever stamps it use the same stamp. The woman at the gate needs one of her own to compare with, so she could make cards herself. The more gates, the more stamps, and if one goes missing, none of the cards are any good.

There’s another way, where stamping and checking are kept apart. The office signs with a private key, and the gate only has the public key. It can see whether a card’s real, and it can’t make one. You could pin the public key to the wall, and it wouldn’t matter. The price is one more pair of keys to look after, and when you change them, you have to accept both the old and the new for a while. If it’s only you, on both sides, one shared stamp will do. If it’s open to another team, keep them apart.

### A card for the other centre

There’s another centre across town, and the same office makes the cards. The stamp’s real and it hasn’t run out, and it still won’t get you in over here.

Why so fussy? That card’s been shown at the gate over there. If somebody there made a copy and came over here, you’d be opening the door to them. So a token has to say who it was made for, and everybody only takes the ones with their own name on.

This is the one that’s easiest to miss. The signature’s right, it hasn’t run out, and everything looks perfectly normal. If you forget it, no test goes red either, unless you try one from the other place on purpose.

### After the card, what do you hand over

Being let in doesn’t mean the run of the whole building. If you’ve come for Daisy, take Daisy, and there’s no need to go into the other rooms.

When you open up to another tool, think about what you’re handing over as well. Hand over the original text, and they can use it however they like, and when they get it wrong, it’s your name people remember. Hand over a finished answer and it’s steadier, and every one of them costs you work. Either will do. Just know which it is before you open the door.

### The card’s still good, and Mum’s rung up

Daisy’s mum rang this morning. From today, her aunt’s ex isn’t to pick her up any more. The card in his pocket is good until July.

The more there is on the card, the quicker it goes at the gate, and the harder it is to take back when something changes. If there’s only a name on it, and you look at today’s list every time, it’s a little slower, and stop means stop. Make the dates shorter, and if one’s lost, it’s only lost for a few days, and the price is having to get a new one all the time. It’s the same with tokens. Some are only given ten minutes.

The uncle rang Daisy’s mum, who laughed for quite a while, and had the office print another card.

Daisy came out with her bag and took his hand. “Uncle Sam,” she said, “was I convincing?”

## Topic · Let other AI tools ask as well

### Before we start

1. Have you ever written an MCP server? It's fine if you haven't. The tool's ready made, and what we practise is the part at the door.
2. Of the AI tools you've connected, did any have an argument where you put who the user is?
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Priya in customer support opened this ticket:

```text
DOC-6  We'd like to search the company files from our own AI tool

Customer support has an AI tool of its own, and we don't want to keep switching between two.
Toby opened a way in, and said just fill in who's asking.
I tried putting Lorraine, and out came the wage notes. I don't want to see those. Please close it for now.

Done when:
- the company's sign-in decides who's asking, and nobody can fill it in from the tool
- everybody finds the same things as in the assistant
- one that's run out, one made for another system and one somebody made themselves all stay outside
- when somebody's kept out, we can see why on our side
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `docker version`. It has to show both a `Client` and a `Server` part. If there's only one, Docker Desktop isn't open.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-5` and keep it. If its database is running, type `docker compose -f compose.yaml -p NAME stop` in there to free the port, where `NAME` is what the first line of its `compose.yaml` says. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

```python
"""Makes the project for this topic: the document assistant of Small Bear Removals. The company, the people and the rules are made up."""
import os
import secrets
import subprocess
import sys
from pathlib import Path

root = Path("docs-assistant")
if root.exists():
    sys.exit("There is already a docs-assistant here. Nothing was touched")

# This copy's own mark. It goes in the project name and the database name, so they match nothing else
MARK = secrets.token_hex(3)


def put(name, text):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.lstrip("\n").replace("%MARK%", MARK), encoding="utf-8", newline="\n")


def git(*args, **env):
    subprocess.run(["git", *args], cwd=root, env={**os.environ, **env}, check=True)


def commit(who, day, message, note=""):
    key = {"NAME": who, "EMAIL": "docs@example.com", "DATE": f"{day}T17:20:00+11:00"}
    git("add", "-A")
    git("commit", "-q", "-m", message, *(["-m", note] if note else []),
        **{f"GIT_{role}_{k}": v for role in ("AUTHOR", "COMMITTER") for k, v in key.items()})


root.mkdir()
git("init", "-q", "-b", "main")
git("config", "user.name", "Me")
git("config", "user.email", "practice@example.com")
git("config", "commit.gpgsign", "false")
git("config", "core.autocrlf", "false")

put("README.md", r'''
# docs-assistant

Other teams' AI tools can search the company files too.

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-6-%MARK% up -d --wait
4. uv run python -m app.load (run it again when a file or access.toml changes)
5. uv run python -m app.mcp_server, at http://127.0.0.1:8001/mcp
6. In another terminal: uv run try_it.py "How is overtime paid"

This is a cut-down copy with only the search. The load command makes the tables again every time.
pretend_login.py pretends to be the company's single sign-in, only for practice.

These only touch this copy. Type them in this folder:

See the tables: docker compose -f compose.yaml -p docs-assistant-6-%MARK% exec db psql -U postgres docs_%MARK%
Stop it: docker compose -f compose.yaml -p docs-assistant-6-%MARK% stop
Before deleting it all, look: docker compose --dry-run -f compose.yaml -p docs-assistant-6-%MARK% down -v
That only says what would go, and deletes nothing. If every line has %MARK% in it, type it again without --dry-run. If anything else is there, or there are no lines at all, stop.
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
# Who may see which file. If a file is not listed here, nobody can see it.
"prices.txt" = ["everyone"]
"changes-and-cancellations.txt" = ["everyone"]
"big-and-breakable.txt" = ["everyone"]
"crew-handbook.txt" = ["crew", "office"]
"wages.txt" = ["office"]
''')
put("files/prices.txt", r'''
The small van is $260 a trip and the big truck is $520 a trip, both with two removalists for two hours.
With no lift, add $20 for each floor above the first.
Over two hours, add $60 for every half hour.
''')
put("files/changes-and-cancellations.txt", r'''
Tell us a day ahead to change the date. It is free, twice at most.
If you cancel on the day, the $100 deposit is not refunded.
If it rains, the customer decides whether to change the date. That is free.
''')
put("files/big-and-breakable.txt", r'''
For pianos and fish tanks, send photos first. The team leader gives a price.
Glass and televisions are packed by the crew, for $30 each.
If the customer packed the box, we do not pay for what breaks in it.
''')
put("files/crew-handbook.txt", r'''
Before you set off, check the fuel, the lights and the straps, and sign the run sheet.
Ask the team leader before you work overtime, and write the hours on that day's run sheet. What is not written down does not count.
You may drink the water a customer offers. Do not take tips.
''')
put("files/wages.txt", r'''
Base wages are $5,200 a month for removalists and $6,400 for team leaders.
How overtime is paid: $45 an hour on weekdays, $60 an hour at weekends.
When overtime is paid: with the next month's wages, on the 10th.
How extra overtime is paid: over twenty hours a month, $10 more for each hour above that.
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
    """Practice databases on this computer only. Extra parts after the address, or these variables, lead somewhere else."""
    left = [name for name in ("PGHOSTADDR", "PGSERVICE", "PGSERVICEFILE") if name in os.environ]
    if left:
        raise SystemExit(f"It has not started. Left over in this terminal: {', '.join(left)}. unset them and try again.")
    url = make_url(address)
    at_home = url.host in ("127.0.0.1", "localhost") and url.port
    if url.drivername != "postgresql+psycopg" or not at_home or url.query:
        raise SystemExit("It has not started. The database address has to be postgresql+psycopg://...@127.0.0.1:port/name, with nothing after it.")
    return url


def load_settings() -> Settings:
    try:
        settings = Settings()
    except ValidationError as error:
        raise SystemExit(f"The settings are wrong, so it has not started.\n{error}") from None
    # A variable of the same name left in the terminal overrides .env, and may point at somebody else's database
    if settings.database_url.get_secret_value() != dotenv_values(".env").get("DATABASE_URL"):
        raise SystemExit("It has not started. DATABASE_URL is not the one in .env. It was left over in this terminal.\nType unset DATABASE_URL and try again. If there is no .env yet, cp .env.example .env first.")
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
"""Turns a sentence into something that can be searched. Real vectors come from a model. These are fake, so it runs without costing anything."""
import hashlib
import math
import re

SIZE = 64
SKIP = set("the and are can does for from how much many our that there they this what when which who will with you your".split())


def terms(text: str) -> list[str]:
    """The words, in small letters, without the ones every sentence has. A last s goes, so hour finds hours."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    return sorted({word.rstrip("s") for word in words if len(word) > 2 and word not in SKIP})


def fake_vector(text: str) -> str:
    """Only sees whether the words are alike. It does not know what they mean."""
    numbers = [0.0] * SIZE
    for term in terms(text) or ["empty"]:
        numbers[int(hashlib.md5(term.encode()).hexdigest(), 16) % SIZE] += 1
    length = math.hypot(*numbers)
    return "[" + ",".join(f"{n / length:.6f}" for n in numbers) + "]"
''')
put("app/search.py", r'''
"""Search once by word and once by vector, and merge the two lists by place. Both only look at what this person may see."""
from dataclasses import dataclass

from sqlalchemy import Engine, text

from app.text import fake_vector, terms

# Look up this person's groups every time. Take them out of one, and the next question cannot see it
MAY_READ = """
    SELECT 1 FROM document_groups AS dg JOIN memberships AS m USING (group_name)
    WHERE dg.document_id = d.id AND m.person_id = :person
"""

SQL = text(f"""
    WITH visible AS (
        SELECT d.path, c.document_id, c.position, c.text, c.terms, c.embedding
        FROM documents AS d JOIN chunks AS c ON c.document_id = d.id
        WHERE EXISTS ({MAY_READ})
    ),
    by_word AS (
        SELECT document_id, position, row_number() OVER (ORDER BY hits DESC, document_id, position) AS place
        FROM (
            SELECT document_id, position,
                   (SELECT count(*) FROM unnest(terms) AS g WHERE g = ANY (CAST(:terms AS text[]))) AS hits
            FROM visible WHERE terms && CAST(:terms AS text[])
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
            {"person": person_id, "terms": terms(question), "vector": fake_vector(question), "limit": limit},
        )
        return [Hit(row.path, row.text, row.position) for row in rows]
''')
put("app/load.py", r'''
"""Load the people, the files and who may see them, all at once. It clears everything and starts again each time, in one transaction."""
import tomllib
from pathlib import Path

from sqlalchemy import Connection, Engine, text

from app.db import make_engine
from app.settings import load_settings
from app.text import fake_vector, terms

# made up. In a real company, people and groups come from the single sign-in
PEOPLE = {
    "mick": ("Mick", ["everyone", "crew"]),
    "priya": ("Priya", ["everyone", "support"]),
    "lorraine": ("Lorraine", ["everyone", "office"]),
}

# Left on the people table, so the next run can tell the database is ours
MARK = "Bear Removals practice, load may clear it"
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
        terms text[] NOT NULL, embedding vector(64) NOT NULL, PRIMARY KEY (document_id, position)
    );
    CREATE TABLE document_groups (
        document_id integer REFERENCES documents (id), group_name text, PRIMARY KEY (document_id, group_name)
    );
    COMMENT ON TABLE people IS '{MARK}';
"""


def check_it_is_ours(db: Connection) -> None:
    """The tables get dropped next. If there are tables here without the mark we leave, touch nothing."""
    tables = db.scalar(text("SELECT count(*) FROM pg_tables WHERE schemaname = ANY (current_schemas(false))"))
    mark = db.scalar(text("SELECT obj_description(to_regclass('people'), 'pg_class')"))
    if tables and mark != MARK:
        raise SystemExit(
            f"Nothing was touched. {db.engine.url} already has tables, and nothing says this practice made them.\n"
            "Check whether .env and compose.yaml name the same database. If they differ, stop and find out why, and delete nothing."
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
                    text("INSERT INTO chunks VALUES (:id, :position, :text, :terms, CAST(:vector AS vector))"),
                    {"id": number, "position": position, "text": line, "terms": terms(line), "vector": fake_vector(line)},
                )


if __name__ == "__main__":
    load(make_engine(load_settings()), Path(__file__).parent.parent)
    print("Loaded")
''')
put("pretend_login.py", r'''
"""Pretends to be the company's single sign-in: whoever signs in gets a signed token that runs out. Only for practice.

Use: uv run pretend_login.py lorraine [--for ADDRESS] [--minutes MINUTES]
"""
import argparse
import time
from pathlib import Path

import jwt
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ec import SECP256R1, generate_private_key

ISSUER = "https://login.bear.example"
KEYS = Path("keys")  # not in Git. Only the sign-in service has the private key, and anybody may have the public one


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
commit("Hana", "2026-12-23", "A cut-down copy: the search, the people and groups, and a pretend sign-in", "Only the sign-in service should have the private key. They are together here for practice.")

put("app/mcp_server.py", r'''
"""Lets other AI tools search the company files."""
from mcp.server import MCPServer
from sqlalchemy import Engine

from app.db import make_engine
from app.search import search
from app.settings import load_settings


def create_server(engine: Engine) -> MCPServer:
    server = MCPServer("Company files")

    @server.tool()
    def search_files(question: str, person: str) -> str:
        """Search the company files. For person, put who is asking: mick, priya or lorraine."""
        return "\n".join(f"{hit.path}: {hit.text}" for hit in search(engine, person, question))

    return server


if __name__ == "__main__":
    create_server(make_engine(load_settings())).run(transport="streamable-http", port=8001)
''')
put("try_it.py", r'''
"""Pretends to be another team's AI tool and calls search_files.

Use: uv run try_it.py "How is overtime paid" [person=lorraine] [token=...]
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
            print("Kept out at the door:", plain.status_code, plain.text)
            return
        async with Client(streamable_http_client(URL, http_client=http)) as client:
            for tool in (await client.list_tools()).tools:
                print("label:", tool.name, list(tool.input_schema["properties"]))
            result = await client.call_tool("search_files", {"question": question, **given})
            print("error:" if result.is_error else "got:")
            print("\n".join(block.text for block in result.content))


asyncio.run(main())
''')
commit("Toby", "2026-12-24", "Customer support can search too", "Their tool connects, and just fills in who is asking.")

git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

This copy has a mark of its own, six random characters, in both the project name and the database name, like `docs-assistant-6-3fa9c1` and `docs_3fa9c1`. If some other database is running on the port, it has nothing by that name, so the program can't connect and can't touch it. If you made this project before, the old script doesn't have these checks. Replace it with the one above, rename the old project and keep it, and make a new one. Copy over the code you wrote, but keep the new `.env`, `compose.yaml` and `tests/conftest.py`.

A variable left over in the terminal overrides what's in the files and doesn't mention it. Look first, and again in every new terminal:

```bash
env | cut -d= -f1 | grep -E '^(DATABASE_URL|TEST_DATABASE_URL|COMPOSE_|PGHOSTADDR|PGSERVICE)'
```

It prints only names and no values. `unset` each one it prints, and only go on when it prints nothing.

Run `uv run make_docs_assistant.py`, and then go in and read the instructions:

```bash
cd docs-assistant
cat README.md
```

Type lines 1 to 4, one at a time, without the numbers or the notes in brackets. Line 3 starts the database. If it gives an error, stop and sort that out, and don't type the rest.

The first time it downloads a few packages and a database image, about 700 MB, and none of it costs anything.

This is a cut-down copy with only the search. `pretend_login.py` pretends to be the company's single sign-in, and `uv run pretend_login.py lorraine` prints a token that's good for ten minutes. The keys it makes are in `keys` and don't go into Git. `try_it.py` pretends to be customer support's tool. There are three people: `mick` is on the crew, `priya` is in customer support, and `lorraine` is in the office.

### Quick checks

1. (Step 1) One of the tool's arguments is `person`. Who fills that in?
2. (Step 2) Why do we only have the public key?
3. (Step 3) The signature's real and it hasn't run out. Why might it still have to stay outside?

### Goals

- Take "who's asking" out of the tool's arguments, and put it in a signed token.
- Say what has to be checked in a token, and who gets in when each one's missed.
- Decide whether to give others the search results or a finished answer, and say what each one costs.

### Leave out

MCP from the beginning (see "Write a small MCP server"), JWT from the beginning (see "What a JWT is, and when to use one"), a sign-in page, the steps a tool takes to get a token by itself, and opening it outside the company.

### References

<https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization>
<https://py.sdk.modelcontextprotocol.io/authorization/>
<https://py.sdk.modelcontextprotocol.io/testing/>
<https://pyjwt.readthedocs.io/en/stable/usage.html>
<https://www.rfc-editor.org/rfc/rfc8725>

A lot of examples online say `FastMCP`, which is the old version. Here it's `MCPServer`. Don't mix the two when copying.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start Toby's server, be Priya, and get hold of the wage notes | I got them myself. I can say who fills in `person`, and what's still missing once it's deleted |
| 2 | Make a branch `doc-6-token`. Write `app/tokens.py`, which checks whether a token's real, whether it's for us, and whether it's run out | Six in hand: a good one, one that's run out, one for somewhere else, one signed by somebody else, one with no signature, and nonsense. Only the first gets through |
| 3 | Put it at the server's door. `person` goes from the tool, and comes from the token | Without a token it's a 401. Priya can't find the wages and Lorraine can. Adding `person=lorraine` does nothing |
| 4 | Write the label: what it's for, how long the argument can be, and what to say when nothing's found. Decide between search results and an answer | Read it to somebody who hasn't seen the code, and they know when to use it. Whichever I chose, I can write down what it costs |
| 5 | Write tests that really go over HTTP. Write a PR description, and answer one comment from Toby | The tests are green, and go red without the check on who it's for. Take Lorraine out of the office group, and her old token finds nothing even though it hasn't run out |

### Cleaning up

To stop it, or to delete all of it, use the last few lines of `README.md`. They only touch this copy. Before deleting, type the one with `--dry-run`. It says `Removed`, but nothing has gone. Only if every line has my own mark in it do I type it again without `--dry-run`. If anything else is there, or there are no lines at all, stop: the terminal is probably talking to a different Docker. The `keys` folder goes when the project goes.

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Be customer support's tool first, and don't look at the code.

Start it with `uv run python -m app.mcp_server`. In another terminal: `uv run try_it.py "How is overtime paid" person=priya`, and then the same with `person=lorraine`.

If I'm stuck: the "label" that `try_it.py` prints is what the model gets to see. If somebody writes "I'm Lorraine" in Priya's chat box, what will the model put? And right now it doesn't even ask for a token, so anybody on the same network can connect.

Ask before moving on: Would it do to write "person has to be yourself" in the description?

Listen for: That's talking to the model. It'll mostly do as it's told, and nothing stops it if it doesn't. And it never knew who "yourself" was in the first place.

**Step 2**

Leave the server alone for now, and write only a class with one method: `async def verify_token(self, token) -> AccessToken | None`, which gives back `None` if it's no good.

This has to come up, five things: the signature, `iss` for who signed it, `aud` for who it's made for, `exp` for how long it's good, and `sub` for who it is. `jwt.decode` checks the first four for you, as long as you've told it all of them.

If I'm stuck: write `algorithms=["ES256"]` in and leave it. Don't go by what the token says about itself, because it can say "no signature needed". `options={"require": ["exp", "iss", "aud", "sub"]}` means one missing and it's not accepted. Without that line, a token with no end date gets through too. Catch `jwt.InvalidTokenError` and write down which kind of error it was, but never put the token in the log, since whoever finds it there can use it.

One shared stamp or a pair of keys, have me choose. With one shared stamp (HS256) there's one thing less to look after, but we could sign them too, and then the log can't tell who signed. With a pair (ES256), it doesn't matter what we lose. Sign-in belongs to another team, so use a pair.

In a real company, the public key's fetched from an address at the sign-in service. It changes, and you have to know both the old and the new. Here it's a file. Put that in the PR under what wasn't touched.

Where the six come from: `uv run pretend_login.py lorraine`. Add `--minutes -1`. Add `--for http://127.0.0.1:8000/bookings`. Make another pair of keys in a different empty folder and sign with that. `jwt.encode(…, None, algorithm="none")`. Type a few letters.

Ask before moving on: In the 401 that goes back, should you say whether it had run out or was for somewhere else?

Listen for: The other side only needs to know that it has to get a new one. The exact reason goes in our own log, where we can find it when Priya comes and asks.

**Step 3**

The SDK looks after the door. All we give it is somebody who can read tokens.

If I'm stuck: `MCPServer("Company files", token_verifier=…, auth=AuthSettings(…))`, and the two have to be given together. `issuer_url` is the address of the sign-in, and `resource_server_url` is our own, exactly the same to the letter as the one others connect to, and the same as `aud`. In the tool, use `get_access_token().subject`, and pass it on to `search`. The settings get three more, all required: `LOGIN_ISSUER`, `LOGIN_PUBLIC_KEY` and `MCP_URL`.

The trap has to come up: in `mcp` 2.3, writing `resource_server_url` doesn't mean that it gets checked. Without `validate_token_resource=True`, it only prints a warning and lets it through, and the only thing that really checks is the `audience=` in our own `decode`. Check on both sides, and if one's missed, there's still the other. The documentation says it'll be on by default from 3.0.

The groups don't go into the token, but get looked up every time as before. In the token it would be a little faster, and the price is that if Lorraine moves to another team today, the one in her hand can still search for ten minutes. If they were made for a day, it would be a day.

The difference between 401 and 403: a 401 means we can't tell who you are. If we can, and this token doesn't carry that right, it's a 403. There are no kinds of rights here, so there's no use for a 403.

Ask before moving on: We've got Priya's token now. Can we use it to look something up for her in the booking system while we're at it?

Listen for: No, the specification says it mustn't be passed on. It was made for us, and the booking system shouldn't accept it either. To do something for her there, we'd have to get another one that's made for that system.

**Step 4**

The label's written for the model on the other side, and not for people. Have me read it out loud, and ask: when should it be used, and when shouldn't it?

If I'm stuck: say which kinds of files are in there, or it won't know whether to come. For `question`, use `Annotated[str, Field(min_length=2, max_length=200, description=…)]`, with an example. When nothing's found, say what to do next. Give it an empty string, and it'll make something up. `ToolAnnotations(read_only_hint=True)` says that this tool doesn't change anything. It's only a hint, and not a lock.

The choice has to come up, search results or a finished answer:

- Results: the original text goes to their model. We don't pay for a model, and they can use it as they like. The price is that the checking from topic 4 is gone once it gets to them, and if theirs makes something up, it's still put down to us.
- An answer: we write it and check it before handing it over, so less goes wrong. The price is that we pay for every question, and their model still says it again in its own words.
- Here it's results, with the file name and the line number on each, so that at least they can point to it.

Once the original text is handed over, it's in their chat history. Which files may be opened to other tools? Have me write one sentence about it, and ask Lorraine before settling it.

Ask before moving on: Should there be a tool for changing dates later on?

Listen for: There can be, but over there Amina doesn't get to say yes. The waiting for a yes has to be connected along with it, and not only a hole through which something can be changed.

**Step 5**

The SDK's tests can connect straight to a server in memory. That's quick and handy, but it goes round the door, and nobody looks at the token at all. So here we really start one and go over HTTP.

There's no `tests` folder yet, so I make one.

At least six: the good one gets in. All the bad ones are a 401. Everybody sees their own. Adding `person` does nothing. Somebody the sign-in knows and we don't finds nothing. Taken out of a group, and the old token doesn't help.

If I'm stuck: give `create_server(…).streamable_http_app()` to `uvicorn.Server`, and run it in a thread. Sign the tokens on the spot with `pretend_login.sign_in`, where `minutes=-1` is one that's run out. The tests need another database: make a new one with a random name every time, stop if that fails, and delete only that one afterwards.

Break it once: take out "who it's for" in both places, and see which one slips in.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "Couldn't we just make one fixed key for customer support? It goes in a request header, checking it is one line, and there's no need for all this with public and private keys."

Where he's right: it would know that it's customer support, and keep strangers out. If only the price list were open, which everybody may see anyway, that would be enough, and less work. What's missing is that it can only say which team, and not which person, so Lorraine and Priya could only ever see the same things. When somebody leaves, the whole team has to change it. And if it leaks, it doesn't run out by itself.

As Toby, nod when you hear "it can't say which person". If all I say is "that isn't good practice", ask once more: "On which day does it go wrong?"

If I like, and it costs nothing: if I have a tool that supports remote MCP, connect it by its official documentation, and have it find out how much more the fifth floor is. It has to let me set request headers, or know how to go through the sign-in steps. The pretend sign-in here has no web page, so the second kind won't connect. We haven't tried this part.

### Quick check answers (for the AI only)

1. The model on the other side, from whatever it sees in the chat. Anybody can get it to put somebody else.
2. The public key's enough to see whether it's real. Without the private key, nobody can make a token, whatever gets lost on our side.
3. It was made for another system. If we accepted it, the people over there could come here with somebody else's token.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `.env.example` has three more lines: `LOGIN_ISSUER=https://login.bear.example`, `LOGIN_PUBLIC_KEY=keys/public.pem` and `MCP_URL=http://127.0.0.1:8001/mcp`. The top half of `app/settings.py` (the two functions below it stay the same):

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
    mcp_url: HttpUrl  # whatever address others use to reach us, the token has to say it was made for that one
```

`app/tokens.py`:

```python
"""Is this token signed by the company sign-in, made for us, and still good? We only have the public key, so we cannot sign one."""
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
                algorithms=["ES256"],  # fixed. Never go by what the token says about itself
                issuer=self.issuer,
                audience=self.audience,
                options={"require": ["exp", "iss", "aud", "sub"]},
            )
        except jwt.InvalidTokenError as error:
            log.warning("kept out: %s", type(error).__name__)  # only the reason, never the token
            return None
        return AccessToken(
            token=token, client_id=claims.get("client_id", "unknown"), scopes=[], expires_at=claims["exp"],
            resource=self.audience, subject=claims["sub"],
        )  # fmt: skip
```

`app/mcp_server.py`:

```python
"""Lets other AI tools search the company files. Who is asking goes by the token, and not by what they say."""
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
        "Company files",
        token_verifier=LoginTokens(settings.login_public_key.read_text(), settings.login_issuer, url),
        auth=AuthSettings(issuer_url=settings.login_issuer, resource_server_url=url, validate_token_resource=True),
    )

    @server.tool(annotations=ToolAnnotations(read_only_hint=True))
    def search_files(
        question: Annotated[str, Field(min_length=2, max_length=200, description="One sentence in English, like: how much more is the fifth floor")],
    ) -> str:
        """Search the internal files of Small Bear Removals: prices, changing a date, cancelling, big and breakable things,
        the crew handbook. Gives three lines at most, each with its file name and line number. Only finds what the person
        asking may see. Copy the numbers from the original before answering a customer."""
        hits = search(engine, get_access_token().subject, question)
        if not hits:
            return "Nothing found. Try once more in other words. If there is still nothing, say it is not in the files."
        return "\n".join(f"{hit.path} line {hit.line}: {hit.text}" for hit in hits)

    return server


if __name__ == "__main__":
    settings = load_settings()
    create_server(settings, make_engine(settings)).run(transport="streamable-http", port=8001)
```

`tests/test_mcp.py`:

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
# Only used to connect. Each run makes a new database with a random name, and leaves every other one alone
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
    on_server(f"CREATE DATABASE {url.database}")  # if this fails, stop here, before the delete below
    try:
        engine = create_engine(url)
        load(engine, Path(__file__).parent.parent)
        yield engine
    finally:
        on_server(f"DROP DATABASE {url.database} WITH (FORCE)")  # only the one this run made


@pytest.fixture(scope="module", autouse=True)
def running(keys, engine):
    """Really start it, and really go over HTTP. Connecting to a server in memory would go round the door."""
    settings = Settings(
        _env_file=None, database_url="postgresql://not-used", login_issuer=ISSUER,
        login_public_key=keys / "public.pem", mcp_url=HERE,
    )  # fmt: skip
    app = create_server(settings, engine).streamable_http_app()
    server = uvicorn.Server(uvicorn.Config(app, port=PORT, log_level="warning"))
    thread = threading.Thread(target=server.run)
    thread.start()
    while not server.started:
        assert thread.is_alive(), f"did not start. Is something else using {PORT}?"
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
                result = await client.call_tool("search_files", {"question": "How is overtime paid"} | given)
                return "\n".join(block.text for block in result.content)

    return asyncio.run(go())


def test_a_good_token_gets_past_the_door(keys):
    assert knock(sign_in("lorraine", HERE, folder=keys)) not in (401, 403)


def test_everything_else_stops_at_the_door(keys, tmp_path):
    make_keys(tmp_path)  # a pair of keys somebody else made
    bad = {
        "none": "",
        "nonsense": "abc",
        "run out": sign_in("lorraine", HERE, minutes=-1, folder=keys),
        "for another system": sign_in("lorraine", "http://127.0.0.1:8000/bookings", folder=keys),
        "signed by somebody else": sign_in("lorraine", HERE, folder=tmp_path),
        "from another sign-in": sign_in("lorraine", HERE, folder=keys, iss="https://login.other.example"),
        "no signature": jwt.encode({"sub": "lorraine", "aud": HERE, "iss": ISSUER, "exp": 9999999999}, None, algorithm="none"),
    }
    assert {why: knock(token) for why, token in bad.items()} == dict.fromkeys(bad, 401)


def test_each_person_sees_their_own(keys):
    assert "wages.txt" in ask(sign_in("lorraine", HERE, folder=keys))
    assert "wages" not in ask(sign_in("priya", HERE, folder=keys))


def test_saying_you_are_someone_else_does_nothing(keys):
    assert "wages" not in ask(sign_in("priya", HERE, folder=keys), person="lorraine")


def test_a_good_token_for_someone_unknown_finds_nothing(keys):
    assert "Nothing found" in ask(sign_in("nobody", HERE, folder=keys))


def test_leaving_a_group_works_before_the_token_runs_out(keys, engine):
    token = sign_in("lorraine", HERE, folder=keys)
    with engine.begin() as db:
        db.execute(text("DELETE FROM memberships WHERE person_id = 'lorraine' AND group_name = 'office'"))
    assert "wages" not in ask(token)
```

### Common mistakes (for the AI only)

- `person` is gone from the arguments, and then an "optional" one is put back to make testing easier.
- `verify_signature: False` in `jwt.decode`, to "get it running first".
- No `audience` was given, it says `InvalidAudienceError`, and so that check gets turned off. The mistake is that we didn't say who we are.
- One side's address says `localhost` and the other `127.0.0.1`, or there's one slash too many, and even a good token doesn't get in.
- `LOGIN_PUBLIC_KEY … Path does not point to a file`: `pretend_login.py` hasn't been run yet.
- Committing `keys` to Git. This pair's only for practice, so delete it and make another. If a real private key has been in Git, count it as lost and change it.
- `port is already allocated`: the database of another topic is still running. Stop it from its own folder, with the command given at the start.
- `database "docs_…" does not exist`: what's running on that port isn't this copy, probably because this one never started. Nothing was touched. Go back and see what error line 3 of the README gave.

### Explain it back

1. Explain it to Priya. She writes "I'm Lorraine" in the tool. Why does that do nothing now?
2. Why check the audience if the signature is already valid?

For the AI only: The tool used to ask who you were, and believed whatever you said. Now, when you sign in, the company gives you a slip with your name on it, and if a single letter's changed, it doesn't match any more. There's nowhere left in the tool to put a name. For the second: a valid signature only proves who issued the token. It may have been issued for another system. If I accept it, anyone who sees a user's token over there could use it here, so I only accept tokens made for my server.

### Next

With more people connected, somebody said its answers were too long. Toby said, I'll just change one sentence in the prompt.
