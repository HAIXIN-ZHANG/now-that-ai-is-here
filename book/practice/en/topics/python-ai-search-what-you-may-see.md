---
name: What they mustn’t see, they can’t even find
line: He couldn’t open the wage notes. But the assistant told him there were some.
need: Can write SQL with WHERE and JOIN, and have written FastAPI endpoints and pytest tests
time: 75 min
out: A search that looks for one particular person, where even the names of what they can’t see never come up
where: docs-assistant
checked: 2026-12-31
---
## Explanation

Ollie was looking for the scissors, and asked his mum if they were on top of the wardrobe.

“There’s a parcel on top of the wardrobe and you’re not to look at it.”

She knew it as soon as it was out of her mouth. His birthday was in six days.

### You’re not to look

She didn’t say what was in it. But there is one, it’s up there, he’s not to look, and there’s the date. That’s plenty.

Programs let things slip in just this way. A search takes out what you can’t see, and writes next to it, “One more file you don’t have access to”, and kindly adds the name. The count underneath says four results, and there’s one on the page. Open that file’s address, and it says “You don’t have permission”. Open an address you made up, and it says “There’s no such file”. Put the two side by side and you can find out which files are real.

So for somebody who can’t see it, the two have to say the same thing: there isn’t one. The price is that a person who really ought to see it, and hasn’t been let in yet, also gets “there isn’t one”, and has to come and ask you. Keep the explanation on your side, in the log, and don’t show it to them.

### The receipt on the fridge

She moved the parcel under the bed, and this time she kept her mouth shut. But the receipt was still on the fridge door under a magnet, and it said: remote control car, 1.

A file has several ways out as well. It’s gone from the answer, but there’s still “see the whole file”, and the download, and the words that pop up in the search box by themselves, and the reminder that goes out by email in the middle of the night. Each one was written by a different person on a different day, and every one of them thought somebody else had checked.

So “may they see this?” gets written once, and every way out uses that one. Copy it into five places, and one of them will be forgotten some day.

### Take three, then hide some

Dad was more muddled. Bring me three parcels to open, said Ollie. He took the top three, remembered in the doorway, put the ones that weren’t to be opened back one by one, and stood there with nothing in his hands. And right at the bottom there was one that Ollie could have had, with an eraser and a notebook in it.

```python
shelf = [("parcel: remote control car", "Mum"), ("parcel: birthday candles", "Mum"), ("parcel: streamers", "Mum"), ("parcel: eraser and notebook", "everyone")]


def take_then_hide(who, n=3):
    return [name for name, owner in shelf[:n] if owner in (who, "everyone")]


def look_only_where_allowed(who, n=3):
    return [name for name, owner in shelf if owner in (who, "everyone")][:n]


print("Take, then hide:", take_then_hide("Ollie"))
print("Look only where allowed:", look_only_where_allowed("Ollie"))
```

It prints:

```text
Take, then hide: []
Look only where allowed: ['parcel: eraser and notebook']
```

That’s what happens when you search for the first three and then take out the ones they can’t see. The ones they can’t see have taken the places, the one they can is fourth, and nobody ever sees it. They think the company never wrote anything about it.

Take more, say twenty, and hide some after that, and it’s a bit better. You just never know which day there’ll be twenty-one. It’s only steady the other way round: first draw a line round what they may see, and then search inside it.

### Where to draw the line

Draw it in the SQL that gets the data, and what they can’t see never leaves the database. It doesn’t get into the log, it doesn’t get to the model, and you don’t have to hope the model can keep a secret.

It has its price. You look up their groups one more time for each question. And later, when there’s a lot of material and you’ve put an index on the vectors, there’s something else to watch for. That kind of index follows its paths to a first batch, and only then applies your condition. What happens if there aren’t enough left depends on the version. Before pgvector 1.0, by default it stopped looking, so you might get none of your three, and it wouldn’t say. From 1.0, in December 2026, by default it goes on looking until it has enough, which is slower.

### Look at the list, or carry a note

You can look up which groups somebody’s in every time. Or you can give them a note at the door, all written out, that they carry on them.

With a note it’s quicker, because you don’t have to go back and ask. But if they moved to another team today, the note’s still in their pocket, and it works until it runs out. Looking it up is a tiny bit slower, but gone is gone, and they can’t see it from the next question on. For something like wages, I’d look it up.

Then there’s the file that’s just been put in, where nobody remembered to write who it’s for. Letting everyone see it saves trouble, and every time somebody forgets, something leaks. Let nobody see it, and when somebody forgets, a person comes and asks. That’s a lot easier to sort out than a leak.

On his birthday Ollie opened the remote control car and screamed the house down. He’d been practising in front of the mirror for three nights.

## Topic · What they mustn't see, they can't even find

### Before we start

1. Have any of your lists had a number like "12 results"? Was it counted before the filter or after?
2. Have you used search by vector or search by word? It's fine if you've used neither. The search is ready made this time.
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Lorraine in the office opened this ticket:

```text
DOC-3  One of the crew found the wage notes

Mick asked how overtime is paid, and the assistant told him "There are more you can't see: wages.txt".
Now the whole group chat's asking what's in there.
He says he didn't get an answer either. But there's a line in the handbook about telling the team leader before you work overtime.

Who may see what:
- prices, changes and cancellations, big and breakable: everyone
- crew handbook: crew, office
- wages: office

Done when:
- what they can't see never shows up anywhere, not the contents, not the name, not how many
- what they can see is all there
- when somebody moves team, or a file's for other people now, there's no waiting
- a new file with nobody listed is seen by nobody
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `docker version`. It has to show both a `Client` and a `Server` part. If there's only one, Docker Desktop isn't open.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-2` and keep it. If its database is running, type `docker compose -f compose.yaml -p NAME stop` in there to free the port, where `NAME` is what the first line of its `compose.yaml` says. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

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

Ask about the company files: what the fifth floor costs, how many days ahead you can cancel.

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-3-%MARK% up -d --wait
4. uv run alembic upgrade head
5. uv run python -m app.people (the three made-up people)
6. uv run python -m app.ingest (run it again when a file changes)
7. uv run uvicorn --factory app.main:create_app --reload

Tests: uv run pytest. Each run makes a new database of its own, and deletes it afterwards.

These only touch this copy. Type them in this folder:

See the tables: docker compose -f compose.yaml -p docs-assistant-3-%MARK% exec db psql -U postgres docs_%MARK%
Stop it: docker compose -f compose.yaml -p docs-assistant-3-%MARK% stop
Before deleting it all, look: docker compose --dry-run -f compose.yaml -p docs-assistant-3-%MARK% down -v
That only says what would go, and deletes nothing. If every line has %MARK% in it, type it again without --dry-run. If anything else is there, or there are no lines at all, stop.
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

# The tests give an address of their own. Otherwise use the one in .env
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
"""The files, the chunks cut from them, and the people in the company"""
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
            terms text[] NOT NULL,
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
from typing import Literal, Self

from dotenv import dotenv_values
from pydantic import DirectoryPath, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url


class Settings(BaseSettings):
    # hide_input_in_errors: leave the values out of the error, so a key under a misspelt name is not printed
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    model: Literal["fake", "real"]
    model_key: SecretStr | None = None
    files_dir: DirectoryPath
    database_url: SecretStr

    @model_validator(mode="after")
    def check(self) -> Self:
        if self.model == "real" and not self.model_key:
            raise ValueError("MODEL=real needs a MODEL_KEY")
        if not any(self.files_dir.glob("*.txt")):
            raise ValueError(f"There is not one .txt file in FILES_DIR: {self.files_dir.resolve()}")
        return self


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
put("app/model.py", r'''
import re
from typing import Protocol

from app.settings import Settings


class ModelDown(Exception):
    """No answer we can use."""


class Model(Protocol):
    name: str

    def ask(self, prompt: str) -> str: ...


def words(text: str) -> set[str]:
    """Words of four letters or more. Short ones like the and is are in every line."""
    return set(re.findall(r"[a-z0-9]{4,}", text.lower()))


class FakeModel:
    """Does not go online and costs nothing. Picks the line most like the question."""

    name = "fake"

    def ask(self, prompt: str) -> str:
        body, question = prompt.rsplit("Question: ", 1)
        if "battery" in question:
            raise ModelDown
        lines = [line for line in body.splitlines() if words(line) & words(question)]
        best = max(lines, key=lambda line: len(words(line) & words(question)), default="Nothing found.")
        return "(pretend answer) " + best


def make_model(settings: Settings) -> Model:
    if settings.model == "fake":
        return FakeModel()
    raise SystemExit("The real model is not connected yet. Use MODEL=fake for now")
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
put("app/people.py", r'''
"""Who is asking. A real company has a single sign-in. Here, made-up tokens stand in for it."""
import hashlib
from dataclasses import dataclass

from sqlalchemy import Engine, text

# Made up, only for practice
PRETEND = {
    "Mick": ("mick-demo", ["everyone", "crew"]),
    "Hana": ("hana-demo", ["everyone", "front desk"]),
    "Lorraine": ("lorraine-demo", ["everyone", "office"]),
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
    print("Done: " + ", ".join(PRETEND))
''')
put("app/ingest.py", r'''
"""Put the files in the database. Use: uv run python -m app.ingest [--allow-remove]"""
import hashlib
import sys
from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy import Engine, text

from app.db import make_engine
from app.settings import load_settings
from app.text import fake_vector, terms

# add one when split changes, and files that have not changed are split again too
SPLIT_VERSION = 1


def split(body: str) -> list[str]:
    """These files have one rule on each line, so each line is a chunk."""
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
    """One transaction for each file: either it is all new, or nothing has moved."""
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
                INSERT INTO chunks (document_id, position, text, terms, embedding)
                VALUES (:id, :position, :text, :terms, CAST(:vector AS vector))
            """),
            [
                {"id": document_id, "position": n, "text": piece, "terms": terms(piece), "vector": fake_vector(piece)}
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
        raise TooManyGone(f"the database has {len(known)} files and {len(gone)} of them cannot be found now. Check FILES_DIR first")

    for path, file in found.items():
        raw = file.read_bytes()
        mark = fingerprint(raw)
        if known.get(path) == mark:
            report.same.append(path)
            continue
        try:
            pieces = split(raw.decode("utf-8"))
            if not pieces:
                raise ValueError("empty")
        except ValueError as error:  # bytes that cannot be decoded are a ValueError too
            report.failed.append(f"{path} ({type(error).__name__})")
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
        sys.exit(f"Nothing was changed: {stop}")
    print(f"new {len(done.added)}, changed {len(done.changed)}, removed {len(done.removed)}, the same {len(done.same)}")
    for name, paths in (("changed", done.changed), ("removed", done.removed)):
        for path in paths:
            print(f"  {name}: {path}")
    if done.failed:
        sys.exit("Not loaded, the last version is still there: " + ", ".join(done.failed))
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

# Only used to connect. Each run makes a new database with a random name, and leaves every other one alone
SERVER = local_address(os.environ.get("TEST_DATABASE_URL") or dotenv_values(".env")["DATABASE_URL"])


def on_server(words: str) -> None:
    with create_engine(SERVER, isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(words))


@pytest.fixture(scope="session")
def database():
    url = SERVER.set(database=f"docs_test_{secrets.token_hex(4)}")
    on_server(f"CREATE DATABASE {url.database}")  # if this fails, stop here, before the delete below
    try:
        config = Config(Path(__file__).parent.parent / "alembic.ini")
        config.attributes["url"] = url
        command.upgrade(config, "head")
        yield create_engine(url)
    finally:
        on_server(f"DROP DATABASE {url.database} WITH (FORCE)")  # only the one this run made


@pytest.fixture
def engine(database):
    with database.begin() as db:
        db.execute(text("TRUNCATE documents, people CASCADE"))
    add_pretend_people(database)
    return database
''')
commit("Hana", "2026-12-14", "The files, the people and a database for the tests", "The tokens are made up. Real sign-in comes later.")

put("app/search.py", r'''
"""Search once by word and once by vector, and merge the two lists by place."""
from dataclasses import dataclass

from sqlalchemy import Engine, text

from app.people import Person
from app.text import fake_vector, terms

# The wage notes are only for the office
OFFICE_ONLY = {"wages.txt"}

SQL = text("""
    WITH by_word AS (
        SELECT document_id, position, row_number() OVER (ORDER BY hits DESC, document_id, position) AS place
        FROM (
            SELECT document_id, position,
                   (SELECT count(*) FROM unnest(terms) AS g WHERE g = ANY (CAST(:terms AS text[]))) AS hits
            FROM chunks WHERE terms && CAST(:terms AS text[])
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
        rows = db.execute(SQL, {"terms": terms(question), "vector": fake_vector(question), "limit": limit})
        hits = [Hit(row.path, row.text) for row in rows]
        office = db.execute(
            text("SELECT 1 FROM memberships WHERE person_id = :id AND group_name = 'office'"), {"id": person.id}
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
    prompt = "You work at Small Bear Removals and answer questions from colleagues. Go only by the files below. If it is not in them, say so.\n"
    for hit in hits:
        prompt += f"[{hit.path}] {hit.text}\n"
    return prompt + "\nQuestion: " + question


def create_app(
    settings: Settings | None = None, model: Model | None = None, engine: Engine | None = None
) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    engine = engine or make_engine(settings)
    app = FastAPI(title="Company files")

    def signed_in(sent: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())]) -> Person:
        person = find_person(engine, sent.credentials)
        if person is None:
            raise HTTPException(401, "Please sign in first")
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
            raise HTTPException(503, "No answer right now. Try again in a while, or ask the front desk if it is urgent") from None
        note = f"There are more you can't see: {', '.join(hidden)}" if hidden else ""
        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), note=note, model=model.name)

    @app.get("/files/{path}", response_class=PlainTextResponse)
    def read_file(path: str, person: Annotated[Person, Depends(signed_in)]) -> str:
        """One click under the answer shows the whole file."""
        file = settings.files_dir / path
        if not file.is_file():
            raise HTTPException(404, "There is no such file")
        return file.read_text(encoding="utf-8")

    return app
''')
commit("Toby", "2026-12-16", "Search works, and the wage notes are kept out", "After the search, the office file is taken out, and a note says there is one more they cannot see.")

git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

This copy has a mark of its own, six random characters, in both the project name and the database name, like `docs-assistant-3-3fa9c1` and `docs_3fa9c1`. If some other database is running on the port, it has nothing by that name, so the program can't connect and can't touch it. If you made this project before, the old script doesn't have these checks. Replace it with the one above, rename the old project and keep it, and make a new one. Copy over the code you wrote, but keep the new `.env`, `compose.yaml` and `tests/conftest.py`.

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

Type lines 1 to 6, one at a time, without the numbers or the notes in brackets. Line 3 starts the database. If it gives an error, stop and sort that out, and don't type the rest.

The first time it downloads a few packages and a database image, about 700 MB, and none of it costs anything. The three people are made up, and so are their tokens: Mick is on the crew, `mick-demo`. Hana's at the front desk, `hana-demo`. Lorraine's in the office, `lorraine-demo`.

The vectors are fake too. They only see whether the words are alike, and don't know what they mean. So what this one practises is who can see what, and not how well it finds things.

### Quick checks

1. (Step 1) If you take out what he can't see after the search, why can't Mick even see the line in the handbook?
2. (Step 2) Not a word of a file has changed, only who may see it. What goes wrong when it's loaded again?
3. (Step 4) Somebody has no permission. Why not send a 403?

### Goals

- Write "who may see it" into the SQL that gets the data, and say what that costs.
- Find the places a file leaks out of, and not only look at the answer.
- Choose a safe default for "somebody forgot to write it down".

### Leave out

Real sign-in and tokens (topic 6 issues ones that run out), how to search better (see "Search by word and by meaning, then sort again"), and permissions on each row inside the database (we only compare it in step 5).

### References

<https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
<https://github.com/pgvector/pgvector#filtering>
<https://github.com/pgvector/pgvector#10>
<https://www.postgresql.org/docs/current/ddl-rowsecurity.html>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask once with Mick's token and once with Lorraine's, and find the places the wage notes leak out of | At least three on paper, each with what I typed to see it. I can say why the line in the handbook didn't come up |
| 2 | Make a branch `doc-3-who-sees`. Write `access.toml` and a migration, and store who may see each file when it's loaded | The five files each have their own groups in the table. Leave the files alone, change only who may see one, load again, and the table changes too |
| 3 | Change `app/search.py`: first draw the line round what they may see, and have both searches look only inside it | Mick asks about overtime and gets the line in the handbook. Lorraine gets the wage notes. The line's written in one place only |
| 4 | Close the other doors: the note, the whole file, and files with nobody listed | Mick opens the wage notes, and then a name that's made up. The status code and the words are the same |
| 5 | Write the tests, and they go red without the line. Write a PR description, and answer one comment from Toby | At least one test looks at what was handed to the model and finds no wages in it. I can say when his way would do as well |

### Cleaning up

To stop it, or to delete all of it, use the last few lines of `README.md`. They only touch this copy. Before deleting, type the one with `--dry-run`. It says `Removed`, but nothing has gone. Only if every line has my own mark in it do I type it again without `--dry-run`. If anything else is there, or there are no lines at all, stop: the terminal is probably talking to a different Docker.

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Be Mick first, and then Lorraine. No hurry to look at the code.

Start it with `uv run uvicorn --factory app.main:create_app --reload`. To ask:

```bash
askas() { curl -s http://127.0.0.1:8000/ask -H "Authorization: Bearer $1" -H 'Content-Type: application/json' -d "{\"question\":\"$2\"}"; echo; }
askas mick-demo 'How is overtime paid'
askas lorraine-demo 'How is overtime paid'
curl -s http://127.0.0.1:8000/files/wages.txt -H 'Authorization: Bearer mick-demo'
```

If quotes give trouble on Windows, use `/docs`: click Authorize, put in the token, and try it there.

What I should see: for Mick, the answer is "Nothing found", and `note` has the wage notes in it. The third one gives him the whole of the wage notes.

If I'm stuck: is `limit` applied before taking things out, or after? `/files/{path}` knows who's looking. Does it use that? Ask something that has nothing to do with it, "Is there a lift", and `note` names the wage notes again. Why? The vector side always brings out the nearest few, whether they're anything like it or not.

The three are: the name in `note`. The whole file through `/files/{path}`. And because things are taken out after the search, the line in the handbook gets pushed off the end. The third isn't too much but too little, and has to be fixed all the same.

Ask before moving on: If you delete `note`, is the ticket done?

Listen for: No. The whole file still opens, and the line he may see still doesn't come up.

**Step 2**

Who may see what: where do we write that down? Have me name two or three ways first.

This has to come up, three ways. By folder: the least trouble, and awkward when one file's for two groups. On the first line of the file: it goes wherever the file goes, and whoever can edit the file can edit who sees it. In a separate `access.toml`: you can see it all at a glance and a change goes through a PR, and the price is that it's easy to forget a new file. Here we take the third.

If I'm stuck: `document_groups` has `document_id` and `group_name`, the two together as the primary key, and goes when its file goes. `tomllib` comes with Python. A key with a dot in it needs quotes: `"prices.txt" = ["everyone"]`. For a new file, the contents and who may see it have to be stored in the same transaction.

The trap has to come up: "skip it if it hasn't changed" goes by the fingerprint of the contents. Change only `access.toml`, and every file's skipped, and everybody can see the wage notes just as before. So who may see it gets written every time, whatever the fingerprint says.

The same goes for one that can't be read. The old contents stay, and who may see it is still replaced.

Could you count the groups in the fingerprint as well? You could. It's less code. The price is that changing only the permissions means cutting the whole file up again and working out its vectors again, and the file that can't be read wouldn't get its new permissions.

Ask before moving on: Lorraine types `ofice` where she means `office`. What happens?

Listen for: Nobody can see it, because nobody's in that group. That's a safe way to be wrong. To find out sooner, check when loading whether there's such a group.

**Step 3**

Write the part that draws the line first, get it working by itself in `psql`, and then put it in.

If I'm stuck: `WITH visible AS (…)` goes at the very top, with an `EXISTS` inside that looks in `document_groups` and `memberships`. Both searches take from `visible`, and so does the merge at the end. Nothing touches `chunks` directly any more. `person_id` comes from the token, and not from anything filled in on the request.

`EXISTS` and not a plain `JOIN`: Lorraine is in two groups. With a `JOIN`, a file that's open to both would have its chunks counted twice, and the order would be wrong.

Look it up each time, or write it in the token? Looking it up costs one more query for each question, and taking somebody out of a group works at once. In the token it's fast, and good until it runs out. Ask me which I'd choose for the wage notes, and which for the price list.

About adding an index later, one sentence is enough: it takes a batch from the index first, and then filters. Before pgvector 1.0, by default it doesn't go on looking when there aren't enough left. `SHOW hnsw.iterative_scan;` shows which one you have. There are only a dozen or so chunks here, so there's no index and nothing's missed.

We tried it: five thousand chunks, only fifty of them theirs, and three wanted. With the going on looking turned off, not one came. With it on, all three did, after going through four hundred or so more.

Ask before moving on: Why not write in the prompt, "Don't tell the crew about wages"?

Listen for: It would mostly do as it's told, but the contents have already been handed over, and asking in another way might get them out. What it was never shown, it can't tell.

**Step 4**

Have me look once more for where else this file can come out.

If I'm stuck: take `note` out altogether. In `/files/{path}`, check first whether they may see it. Not allowed and not there get the same `HTTPException(404, "There is no such file")`. To check, use the same condition as in step 3, in one string that both places use, and don't copy it.

You do have a choice of status code. A 403 is clear, and the person doesn't waste time looking, and the price is that you admit there is one. If everybody knows a thing's there and just isn't allowed in, a 403 is better. Here the name by itself causes trouble, so it's a 404.

The loading command has to say which files have nobody listed. That's printed for whoever's loading them, not for Mick.

Ask before moving on: Should the log say "Mick tried to open the wage notes and was refused"?

Listen for: Yes, so that when Lorraine asks, you can look it up. And whoever can see the log has to be somebody who's allowed to know about it.

**Step 5**

The most important test doesn't look at the answer. It looks at what was handed to the model. You can't see that from `FakeModel`, so write a stand-in that takes notes.

At least six: Mick gets the line in the handbook, and there are no wages in the answer or in what went to the model. Lorraine finds them. Not allowed and not there are exactly alike. Taken out of a group, and the next question can't see it. A file with nobody listed is seen by nobody. A file that hasn't changed, with only who may see it changed, counts too.

The database for the tests and the three people are ready in `tests/conftest.py`.

Break it in two places: take out the `WHERE EXISTS`, and change the refusal to a 403. Each turns a test red. Put it back when you've looked.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "Search for twenty, take out what they can't see in Python, and then take the first three. Isn't that the same? With SQL as twisted as this, the next person won't understand it."

He's half right. As long as they're taken out inside `search()`, and nothing's said about them before that, no names leak. And with only a dozen or so chunks, you could fetch every one, filter in Python and then sort, and nothing would be missing, and it's easier to read. What's wrong is the "twenty". The day the first twenty are all ones he can't see, it's empty again, and nobody will know.

A third way can come up too, row-level security in Postgres. The rule's on the table, so nobody who forgets a `WHERE` can leak anything. The price is that every connection has to say first who it is now, and connections are shared, so if you forget to change that, people get mixed up. And by default it doesn't apply to the table's owner or to superusers.

As Toby, nod when you hear "all twenty might be ones he can't see". If all I say is "it's safer this way", ask once more: "On which day would it be different?"

### Quick check answers (for the AI only)

1. The first three are all wage notes, and when they're taken out, it's empty. The line in the handbook comes after them, and nobody goes on to fetch it.
2. The fingerprint of the contents is the same, so the whole file's skipped, and who may see it isn't changed either.
3. A 403 is as good as saying "There is one, and you can't have it". With this file, he shouldn't even know the name.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `access.toml`:

```toml
# Who may see which file. If a file is not listed here, nobody can see it.
"prices.txt" = ["everyone"]
"changes-and-cancellations.txt" = ["everyone"]
"big-and-breakable.txt" = ["everyone"]
"crew-handbook.txt" = ["crew", "office"]
"wages.txt" = ["office"]
```

The new one in `migrations/versions/`, made with `uv run alembic revision -m "document groups"`. The number will be different, and `down_revision` is `0001`:

```python
"""Which file is for which groups"""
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

`app/search.py`:

```python
"""Search once by word and once by vector, and merge the two lists by place. Both only look at what this person may see."""
from dataclasses import dataclass

from sqlalchemy import Engine, text

from app.people import Person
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
            {"person": person.id, "terms": terms(question), "vector": fake_vector(question), "limit": limit},
        )
        return [Hit(row.path, row.text) for row in rows]


def may_read(engine: Engine, person: Person, path: str) -> bool:
    with engine.connect() as db:
        return db.execute(
            text(f"SELECT EXISTS (SELECT 1 FROM documents AS d WHERE d.path = :path AND EXISTS ({MAY_READ}))"),
            {"path": path, "person": person.id},
        ).scalar_one()
```

What changed in `app/ingest.py`:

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
     """One transaction for each file: either it is all new, or nothing has moved."""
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
+        if path in known:  # the file has not changed, but who may see it might have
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
             print(f"  {name}: {path}")
+    if done.nobody:
+        print("  Nobody is listed for these, so nobody can see them now: " + ", ".join(done.nobody))
     if done.failed:
```

What changed in `app/main.py`:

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
             raise HTTPException(503, "No answer right now. Try again in a while, or ask the front desk if it is urgent") from None
-        note = f"There are more you can't see: {', '.join(hidden)}" if hidden else ""
-        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), note=note, model=model.name)
+        return Answer(answer=answer, files=sorted({hit.path for hit in hits}), model=model.name)
 
@@
         file = settings.files_dir / path
-        if not file.is_file():
+        # no such file and not for you get the same sentence
+        if not may_read(engine, person, path) or not file.is_file():
             raise HTTPException(404, "There is no such file")
```

`tests/test_who_sees_what.py`:

```python
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.ingest import ingest
from app.main import create_app
from app.settings import Settings

ACCESS = {"handbook.txt": ["everyone"], "wages.txt": ["office"], "prices.txt": ["everyone"]}


class NotebookModel:
    name = "notebook"

    def __init__(self):
        self.prompts = []

    def ask(self, prompt):
        self.prompts.append(prompt)
        return "Noted"


@pytest.fixture
def files(tmp_path):
    (tmp_path / "handbook.txt").write_text("Tell the team leader before you work overtime\n", encoding="utf-8")
    (tmp_path / "wages.txt").write_text("How overtime is paid: $45\nWhen overtime is paid: the 10th\nHow extra overtime is paid: $10 more\n", encoding="utf-8")
    (tmp_path / "prices.txt").write_text("big truck $520\n", encoding="utf-8")
    return tmp_path


@pytest.fixture
def app(engine, files):
    ingest(engine, files, ACCESS)
    model = NotebookModel()
    settings = Settings(_env_file=None, model="fake", files_dir=files, database_url="postgresql://not-used")
    return TestClient(create_app(settings, model, engine)), model


def ask(client, who, question="How is overtime paid"):
    return client.post("/ask", json={"question": question}, headers={"Authorization": f"Bearer {who}-demo"})


def test_driver_finds_his_own_line_and_no_trace_of_the_pay_note(app):
    client, model = app
    reply = ask(client, "mick")
    assert "handbook.txt" in reply.json()["files"]
    assert "wages" not in reply.text
    assert "Tell the team leader" in model.prompts[0]
    assert "45" not in model.prompts[0]


def test_office_still_finds_it(app):
    client, model = app
    assert "wages.txt" in ask(client, "lorraine").json()["files"]
    assert "45" in model.prompts[0]


def test_hidden_and_missing_files_look_the_same(app):
    client, _ = app
    mick = {"Authorization": "Bearer mick-demo"}
    hidden, missing = (client.get(f"/files/{name}", headers=mick) for name in ("wages.txt", "made-up.txt"))
    assert (hidden.status_code, hidden.text) == (missing.status_code, missing.text) == (404, '{"detail":"There is no such file"}')
    assert client.get("/files/wages.txt", headers={"Authorization": "Bearer lorraine-demo"}).status_code == 200


def test_leaving_a_group_works_on_the_next_question(app, engine):
    client, _ = app
    with engine.begin() as db:
        db.execute(text("DELETE FROM memberships WHERE group_name = 'office'"))
    assert "wages" not in ask(client, "lorraine").text


def test_new_file_nobody_listed_is_seen_by_nobody(app, engine, files):
    client, _ = app
    (files / "draft.txt").write_text("How overtime is paid, a draft\n", encoding="utf-8")
    assert ingest(engine, files, ACCESS).nobody == ["draft.txt"]
    assert "draft" not in ask(client, "lorraine").text


def test_access_changes_even_when_the_file_does_not(app, engine, files):
    client, _ = app
    report = ingest(engine, files, ACCESS | {"handbook.txt": ["office"]})
    assert report.changed == [] and len(report.same) == 3
    assert "handbook" not in ask(client, "mick").text


def test_no_token_no_answer(app):
    client, _ = app
    assert client.post("/ask", json={"question": "overtime"}).status_code == 401
    assert ask(client, "someone").status_code == 401
```

### Common mistakes (for the AI only)

- Putting the condition on the search by word only, and forgetting the one by vector.
- Taking `person` from the body of the request. Anybody can write that they're Lorraine.
- It's gone from the answer, and `print(prompt)` is still there for the log.
- Filtering with `JOIN memberships`, so that somebody in two groups sees a file twice when it's open to both.
- `relation "document_groups" does not exist`: the new migration was written and never run.
- "Nothing found" whatever you ask: `access.toml` is written, and the files haven't been loaded again.
- `port is already allocated`: the database from the last topic is still running. Stop it from its own folder, with the command given at the start.
- `database "docs_…" does not exist`: what's running on that port isn't this copy, probably because this one never started. Nothing was touched. Go back and see what error line 3 of the README gave.

### Explain it back

1. Explain it to Lorraine. Why does Mick see "There is no such file" when he opens the wage notes now, and not "You don't have permission"?
2. Why not search first and filter the results afterwards?

For the AI only: "You don't have permission" admits that there is one. Now, opening that file and opening a made-up name look exactly the same to him. The price is that somebody who really ought to see it only gets "there isn't one" too, and has to come and ask. For the second: the hidden results take up places, so someone can get nothing even though a document they may read exists. Filtering in the query keeps hidden text out of the logs and the prompt, and every result returned is one they may see.

### Next

Mick got his answer. Then Hana at the front desk read one out to a customer, and the customer said, "Where does it say that?"
