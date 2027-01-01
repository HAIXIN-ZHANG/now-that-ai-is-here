---
name: Load the files, and swap only the one that changed
line: The truck’s gone up to $520. It’s still telling customers $480.
need: Know a little SQL and transactions, have started a database with Compose, and written tests with pytest
time: 75 min
out: One command that you can run as often as you like: what’s changed is swapped, what’s gone goes, and a broken file keeps its old version
where: docs-assistant
checked: 2026-12-31
---
## Explanation

Nobody’s ever seen the bottom of Gran’s rice bin.

When there’s a new bag, she cuts off the corner and tips it in on top. Lid on, and it looks nice and full. Some time around New Year the rice came out of the pot yellow, and she said, this rice is no good.

The rice was a week old. The bowl she’d scooped out wasn’t.

### Tipping it in on top isn’t swapping it

When you put files in a database, the handiest way to write it is to tip them in on top. Read a line, store a line. The first time, that’s quite right. Change a file and load it again, and the new lines are in there, and so are the old ones. Ask a question, and which bowl you get is a matter of luck.

To swap something, you first have to be able to say which rice came out of which bag. So store it in two layers. A file’s one row, and each piece that was cut from it remembers whose piece it is. To swap the price list, find the price list, tip out all its pieces and put the new ones in. Leave the other bags alone.

### Has this bag been swapped already?

You could change every bag every time. That’s right too, just tiring. To change only the ones that are different, you have to be able to see which ones are.

Dates aren’t much good for this. Copy a file about and its date changes, and not a letter inside has moved. It’s better to work out a fingerprint of what’s in it:

```python
import hashlib


def mark(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]


print(mark("jasmine rice, 5 kg, this year's"))
print(mark("jasmine rice, 5 kg, this year's"))
print(mark("jasmine rice, 5 kg, last year's"))
```

It prints:

```text
b329acdd
b329acdd
fdc44990
```

The same contents give the same fingerprint. Change one letter, and the whole thing’s different. Store the fingerprint with the file, and next time compare that first. If it’s the same, skip it.

To work out a fingerprint you have to read the whole file, every time. With a few hundred small files that’s the blink of an eye, and a lot cheaper than swapping one for nothing. Later on, a model will have to turn every piece into a vector, and you pay for that by the amount. Then what you skip is real money.

There’s one kind of change a fingerprint can’t see. The rice is the same, and you’ve changed how you wash it. You’ve rewritten the way files are cut into pieces, not a letter in any of them has moved, and it skips them all. What’s in the bin is still cut the old way. Count “which way of cutting this is” in the fingerprint as well, and it can’t slip by.

### Halfway through, the power goes

The old rice is out and the new rice isn’t in. Somebody comes to fill a bowl, and the bin’s empty.

Tipping out and putting in belong in the same transaction. Until it’s finished, everybody else sees the old bin. The moment it’s finished, it’s the new one, all at once.

How much to tie together is up to you. Tie all the files into one bundle, and they’re either all new or all old. It’s very tidy, but if one of them’s broken, none of the others can be swapped either. With one bundle for each file, the broken one keeps its old version and the rest are swapped, and the price is that for a while some are new and some are old. Company files don’t have much to do with each other, so one each is fine. If two files absolutely have to agree, tie those together.

Keeping the old one isn’t nothing, either. It’s still giving the old answer, and it looks the same as any other day. So somebody has to know which one didn’t get swapped. The command has to shout. One small line in the middle of a pile of “done” won’t do. If it runs by itself at night, there’s nobody looking at the screen. Then the way to shout is not to say “success” at the end.

### The bag’s gone

One file’s missing from the folder. Its pieces in the database should go too. Otherwise it’ll go on reciting a rule that the company threw out ages ago.

But say you’d walked in at the wrong door one day and it was next door’s kitchen. You don’t recognise a single bag. You wouldn’t go home and empty your own bin.

A program would. Get one letter of the folder’s name wrong, and what it sees is “everything’s gone”. It does what it’s been told, takes them out one by one, and reports that it all went very smoothly. So count before you take anything out. If there are one or two missing, go ahead. If it’s most of them, stop, and let somebody have a look at the number on the door. Sometimes that’s a nuisance. When you really do want a big clear-out, you have to type a few more letters.

After New Year, Gran dragged the bin out into the yard to wash it. A ladle fell out of the bottom. She’d been looking for it for years.

## Topic · Load the files, and swap only the one that changed

### Before we start

1. Have you written an Alembic migration before? It's fine if you haven't. There's only one this time.
2. Have you got a script that leaves you with one more copy each time you run it again?
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Hana at the front desk opened this ticket:

```text
DOC-2  The price changed, and the assistant's still giving the old one

The big truck went up from $480 to $520. The price list was changed the same day, and Toby loaded it again.
Yesterday I told a customer what the assistant told me, $480. The other $40 came out of my pocket.

Done when:
- after a changed file's loaded again, not one old line is left
- what hasn't changed isn't touched, and running the same command again always ends the same
- when a file's taken away, the assistant stops saying what was in it
- if one's broken, the others still go in, and it tells me which one
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `docker version`. It has to show both a `Client` and a `Server` part. If there's only one, Docker Desktop isn't open.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-1` and keep it. If its database is running, type `docker compose -f compose.yaml -p NAME stop` in there to free the port, where `NAME` is what the first line of its `compose.yaml` says. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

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
3. docker compose -f compose.yaml -p docs-assistant-2-%MARK% up -d --wait
4. uv run load.py
5. uv run uvicorn --factory app.main:create_app --reload

These only touch this copy. Type them in this folder:

See the tables: docker compose -f compose.yaml -p docs-assistant-2-%MARK% exec db psql -U postgres docs_%MARK%
Stop it: docker compose -f compose.yaml -p docs-assistant-2-%MARK% stop
Before deleting it all, look: docker compose --dry-run -f compose.yaml -p docs-assistant-2-%MARK% down -v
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
name: docs-assistant-2-%MARK%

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
put("files/prices.txt", r'''
The small van is $260 a trip and the big truck is $480 a trip, both with two removalists for two hours.
Over two hours, add $60 for every half hour.
With no lift, add $20 for each floor above the first.
''')
put("files/changes-and-cancellations.txt", r'''
Cancel three days before the move and you get the whole deposit back. The day before, half of it.
Changing the date is free, twice at most.
If it pours on the day and the customer wants to change, it does not count.
''')
put("files/big-and-breakable.txt", r'''
Tell us two days ahead about a piano. It takes three extra removalists and costs $400 more.
Glass and televisions are packed by the crew. If the customer packed it, we do not pay for breakages.
Fish tanks have to be emptied first.
''')
put("files/leave.txt", r'''
If you are sick, tell your team leader by eight that morning. More than two days needs a medical certificate.
Ask for annual leave a week ahead. No leave on the last two days of the month.
''')
put("files/invoices-and-payment.txt", r'''
Payment is due when the move is finished, by card or bank transfer.
Invoices are emailed within three working days. If the name is wrong, we reissue it once.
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
    prompt = "You work at Small Bear Removals and answer questions from colleagues. Go only by the files below. If it is not in them, say so.\n"
    for path, piece in pieces:
        prompt += f"[{path}] {piece}\n"
    return prompt + "\nQuestion: " + question


def create_app(
    settings: Settings | None = None, model: Model | None = None, engine: Engine | None = None
) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    engine = engine or make_engine(settings)
    app = FastAPI(title="Company files")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask")
    def ask(asked: Question) -> Answer:
        try:
            answer = model.ask(build_prompt(read_pieces(engine), asked.question))
        except ModelDown:
            raise HTTPException(503, "No answer right now. Try again in a while, or ask the front desk if it is urgent") from None
        return Answer(answer=answer, model=model.name)

    return app
''')
put("load.py", r'''
"""Load the files into the database. Use: uv run load.py"""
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
print("Loaded")
''')
commit("Toby", "2026-12-08", "Files go in the database, no more reading the disk every time", "When a file changes, just run load.py again.")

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
put("migrations/versions/.gitkeep", "")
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
        db.execute(text("TRUNCATE documents CASCADE"))
    return database
''')
commit("Hana", "2026-12-10", "Set up Alembic and a database for the tests", "The first migration is not written yet.")

git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

This copy has a mark of its own, six random characters, in both the project name and the database name, like `docs-assistant-2-3fa9c1` and `docs_3fa9c1`. If some other database is running on the port, it has nothing by that name, so the program can't connect and can't touch it. If you made this project before, the old script doesn't have these checks. Replace it with the one above, rename the old project and keep it, and make a new one. Copy over the code you wrote, but keep the new `.env`, `compose.yaml` and `tests/conftest.py`.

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

Type lines 1 to 3, one at a time, without the numbers or the notes in brackets. Line 3 starts the database. If it gives an error, stop and sort that out, and don't type the rest.

The first time it downloads a few packages and a database image, about 700 MB, and none of it costs anything. The database is on port 55432, and only your own computer can reach it.

To look at the tables directly, use the line in `README.md`, and type `\q` to get out.

### Quick checks

1. (Step 1) The price list was changed and loaded again. Why's the answer still the old price?
2. (Step 3) When you swap a file, why do deleting the old and putting in the new have to be in one transaction?
3. (Step 4) What happens if `FILES_DIR` is wrong?

### Goals

- Write a loading command that's safe to run again and only touches the files that changed.
- Say how much to tie into one transaction, and what it costs to keep the old version of a broken file.
- Have the program stop and ask before it deletes a lot.

### Leave out

How to cut up long files (see "Split documents into chunks"), getting text out of a PDF, who can see which file (topic 3), Alembic's autogenerate, and running it on a schedule.

### References

<https://alembic.sqlalchemy.org/en/latest/tutorial.html>
<https://docs.sqlalchemy.org/en/20/core/connections.html#using-transactions>
<https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT>
<https://docs.python.org/3/library/hashlib.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Load it as the README says, change the 480 in the price list to 520, load it again, and ask "How much is the big truck" | I see it answer $480 with my own eyes. I can point to the old and the new row in the table, and say what would be needed to tell them apart |
| 2 | Make a branch `doc-2-reload` and write a migration: one table for files, one for the pieces cut from them | `uv run alembic upgrade head` goes through. I can say why I dare drop the old table, and whether I still would if it were a list of customers |
| 3 | Write `app/ingest.py`: what hasn't changed is skipped, what has is swapped whole, one transaction for each file | Run it twice, and the second time everything's "the same". Change one price and run it again, and only one is "changed". Ask, and it's $520 |
| 4 | When a file's gone, take it out. One that can't be read keeps its old version and shouts. If most of them are missing at once, stop | I've tried all three: taken one away. Broken one, and the command didn't end in success. Pointed `FILES_DIR` somewhere else, and not a row went missing |
| 5 | Write the tests against a real Postgres. Write a PR description, and answer one comment from Toby | The tests are green, and one goes red when I take out the line that deletes the old rows. I can say when his way is better |

### Cleaning up

To stop it, or to delete all of it, use the last few lines of `README.md`. They only touch this copy. Before deleting, type the one with `--dry-run`. It says `Removed`, but nothing has gone. Only if every line has my own mark in it do I type it again without `--dry-run`. If anything else is there, or there are no lines at all, stop: the terminal is probably talking to a different Docker. Everything's in the files, so the database can be loaded again at any time.

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Don't look at the code yet. Follow the README, and ask a question the way the front desk would.

To load: `uv run load.py`. To start: `uv run uvicorn --factory app.main:create_app --reload`. To ask: `curl -s http://127.0.0.1:8000/ask -H 'Content-Type: application/json' -d '{"question":"How much is the big truck"}'`. Or use `/docs`.

If I'm stuck: `SELECT id, file, line FROM pieces WHERE line LIKE '%truck%';` Besides the file name, does anything in a row say which time it was loaded? Is there a line anywhere in `load.py` that deletes?

The model's a fake. When two lines are equally alike, it picks the one that comes first, so it's $480. A real one would read both, and could say either.

Ask before moving on: Could you just clear the table at the top of `load.py`?

Listen for: The old rows really would be gone. But if it isn't in one transaction, it's empty for a moment in between, and if loading breaks halfway, it stays empty. In one transaction it would be right, and we'll come back to that in step 5.

**Step 2**

Hana has set up the frame. `uv run alembic revision -m "documents and chunks"` gives me an empty one to fill in.

This has to come up: `path` needs `UNIQUE`, so that a file only has one row. The pieces go with their file, `ON DELETE CASCADE`. Change what the tables look like with a migration, and don't slip in a `CREATE TABLE IF NOT EXISTS` when the program starts. All that asks is whether the table's there, not whether it's right. When it needs one more column, it doesn't know.

If I'm stuck: `op.execute("CREATE TABLE …")` is enough, no need to learn another way. `documents` has `id`, `path`, `fingerprint` and `loaded_at`. `chunks` has `document_id`, `position` and `text`, with the first two together as the primary key.

`read_pieces` in `app/db.py` has to read from the two tables too, or the service can't find `pieces` when it's asked.

Ask before moving on: Do you dare `DROP` the old `pieces`? What if it held a list of customers?

Listen for: Here, yes, because every row can be loaded again from the files. A list of customers can't be got back from anywhere else. Move it over first, check it, and delete it some time later.

**Step 3**

Have me say first what has to happen between "this file's changed" and "it's been swapped", and which of those have to be tied together.

This has to come up: the fingerprint and the pieces are written in the same transaction. If the fingerprint goes in first and it breaks off before the pieces are done, then next time the fingerprints match, the file's skipped, and it stays broken for good.

If I'm stuck: for the fingerprint, `hashlib.sha256(raw).hexdigest()`, over what `read_bytes()` gives. `with engine.begin() as db:` commits by itself at the end and rolls back by itself on an error. `INSERT … ON CONFLICT (path) DO UPDATE … RETURNING id` takes new and old in one statement. If two people run it at once, the second waits for the first to commit.

Have me try this once: change `split`, leave the files alone, run it, and everything's "the same". Count a version number for the cutting in the fingerprint, run it again, and everything's "changed".

The command is `uv run python -m app.ingest`. If I run `app/ingest.py` directly, it says it can't find `app`.

Ask before moving on: Why not go by when the file was last modified?

Listen for: After a clone or a copy, every time's different and the contents are the same. And the other way round, some tools put the time back when they've finished writing, and then you can't see that the contents changed.

**Step 4**

All three really happen. Guess first what it does now, and then try it.

This has to come up: when one can't be read, there's a case for keeping the old version and a case for taking it out. If it stays, the assistant goes on giving the old price. If it goes, it says there isn't any. We keep it here, because one badly saved file shouldn't mean nobody can ask anything. If it stays, it has to shout: `sys.exit(a sentence)` at the end, so that the exit status isn't 0. Otherwise whoever runs it on a schedule will never know.

If I'm stuck: to break one, `printf 'Ask for leave a week ahead \226 two at Christmas\n' > files/leave.txt`. That's a dash saved the old Windows way, and it isn't UTF-8. In VS Code, type a long dash (–), click the encoding at the bottom right, and save it as Windows 1252. `UnicodeDecodeError` is a kind of `ValueError`, so catch them together. What's in the database and not in the folder is what's gone: `known.keys() - found.keys()`.

If `FILES_DIR` points to a place with no `.txt` files, the settings already stop it. What I want to try is the other case: make a new folder, put any one `.txt` in it, and point there.

Count before deleting. If more than half are missing, raise an error of my own and don't touch anything. If I really mean it, add `--allow-remove`. The counting has to come before any file's swapped, not halfway through.

When that's done, get the leave file back with `git restore files/leave.txt`.

Ask before moving on: Where does "more than half" come from? With only two files and one taken away, does it stop?

Listen for: We made it up, and no number's the right one. It only stops at more than half, and one out of two is exactly half, so it doesn't stop. With a hundred files, forty could go and it wouldn't say a word. If that's worrying, draw the line lower, and the price is that it stops for nothing a few more times.

**Step 5**

`tests/conftest.py` is there already. Have me read it first. Every run makes a new database with a random name and deletes only that one afterwards, so whatever was there before is left alone. Why not use SQLite in its place? Because besides `ON CONFLICT`, the next topic needs things that only Postgres has, and a stand-in would let real mistakes through.

At least six: running it twice is the same as once. A changed one leaves nothing old behind. One that's taken away is gone. With most of them missing, nothing's touched. The broken one keeps its old version and the others are swapped. If it fails halfway through a swap, every old piece is still there.

If I'm stuck: for the last one, call `replace` directly and give it a piece that's `None`. The database won't have it. Write two small files of my own in `tmp_path`, and leave `files` alone. Break it once: take out the `DELETE FROM chunks` line and see which go red.

Delete the old `load.py`, and put the new command in the README. The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "It's five files. Empty it and load it all again every time, inside one transaction, and that's ten lines. Nothing old stays behind either. Yours is a hundred. What for?"

He's mostly right, so don't fight it. For five small files, that's short and correct, and there's no forgetting to load again after changing the cutting. What the extra lines buy is two things. When one file's broken, the others can still be swapped. And later a model has to turn every piece into a vector, which costs money by the amount, and only doing what changed is what saves it. Have me say it: if neither of those matters, we should use Toby's.

As Toby, nod when you hear those two. If all I say is "it's more professional", ask again what for.

### Quick check answers (for the AI only)

1. The old rows are still there. Every load adds another set, and nobody ever deleted any.
2. Otherwise the file's empty for a moment in between, and if it breaks off halfway, something stays missing.
3. It looks as if every file had been taken away. If it doesn't count first, it deletes the lot.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The one in `migrations/versions/`, where the number will be different:

```python
"""One row for each file, and one for each chunk cut from it"""
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    # everything in the old table can be loaded from the files again, so it is safe to drop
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

`read_pieces` in `app/db.py`:

```python
def read_pieces(engine: Engine) -> list[tuple[str, str]]:
    with engine.connect() as db:
        rows = db.execute(text("""
            SELECT d.path, c.text FROM chunks AS c JOIN documents AS d ON d.id = c.document_id
            ORDER BY d.path, c.position
        """))
        return [(row.path, row.text) for row in rows]
```

`app/ingest.py`:

```python
"""Put the files in the database. Use: uv run python -m app.ingest [--allow-remove]"""
import hashlib
import sys
from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy import Engine, text

from app.db import make_engine
from app.settings import load_settings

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
```

`tests/test_ingest.py`:

```python
import pytest
from sqlalchemy import text

from app import ingest as module
from app.db import read_pieces
from app.ingest import TooManyGone, ingest


@pytest.fixture
def files(tmp_path):
    (tmp_path / "prices.txt").write_text("big truck $480\nsmall van $260\n", encoding="utf-8")
    (tmp_path / "time-off.txt").write_text("ask a week ahead\n", encoding="utf-8")
    return tmp_path


def lines(engine):
    return [line for _, line in read_pieces(engine)]


def test_twice_is_the_same_as_once(engine, files):
    assert ingest(engine, files).added == ["prices.txt", "time-off.txt"]
    assert ingest(engine, files).same == ["prices.txt", "time-off.txt"]
    assert lines(engine) == ["big truck $480", "small van $260", "ask a week ahead"]


def test_a_changed_file_leaves_nothing_old_behind(engine, files):
    ingest(engine, files)
    (files / "prices.txt").write_text("big truck $520\n", encoding="utf-8")
    assert ingest(engine, files).changed == ["prices.txt"]
    assert lines(engine) == ["big truck $520", "ask a week ahead"]


def test_a_removed_file_goes_away(engine, files):
    ingest(engine, files)
    (files / "time-off.txt").unlink()
    assert ingest(engine, files).removed == ["time-off.txt"]
    assert "ask a week ahead" not in lines(engine)


def test_half_of_them_missing_stops_before_anything_changes(engine, files, tmp_path_factory):
    ingest(engine, files)
    empty = tmp_path_factory.mktemp("wrong")
    with pytest.raises(TooManyGone):
        ingest(engine, empty)
    assert len(lines(engine)) == 3
    assert ingest(engine, empty, allow_remove=True).removed == ["prices.txt", "time-off.txt"]


def test_a_file_that_cannot_be_read_keeps_its_last_good_version(engine, files):
    ingest(engine, files)
    (files / "prices.txt").write_bytes("big truck $520 – from January".encode("cp1252"))
    (files / "time-off.txt").write_text("ask two weeks ahead\n", encoding="utf-8")
    report = ingest(engine, files)
    assert report.failed == ["prices.txt (UnicodeDecodeError)"]
    assert lines(engine) == ["big truck $480", "small van $260", "ask two weeks ahead"]


def test_stopping_halfway_leaves_the_old_version_whole(engine, files):
    ingest(engine, files)
    with pytest.raises(Exception, match="null value"):
        module.replace(engine, "prices.txt", "new", ["big truck $520", None])
    assert lines(engine) == ["big truck $480", "small van $260", "ask a week ahead"]
    with engine.connect() as db:
        assert db.execute(text("SELECT fingerprint FROM documents WHERE path = 'prices.txt'")).scalar() != "new"


def test_new_way_of_splitting_reloads_unchanged_files(engine, files, monkeypatch):
    ingest(engine, files)
    monkeypatch.setattr(module, "SPLIT_VERSION", 2)
    assert ingest(engine, files).changed == ["prices.txt", "time-off.txt"]
```

### Common mistakes (for the AI only)

- Picking the newest line only when answering. The old one's still in the table, and another way of asking brings it back.
- Storing the fingerprint first and the pieces afterwards, not in one transaction. If it breaks off once, that file will never be swapped again.
- A renamed file is taken for one gone and one new. The result's right, it's only worked out once more, so there's nothing special to do.
- `Connection refused`: the database isn't running, or `docker compose up` was missing its `--wait` and it isn't ready yet.
- `port is already allocated`: the database from the last topic is still running. Stop it from its own folder, with the command given at the start.
- `database "docs_…" does not exist`: what's running on that port isn't this copy, probably because this one never started. Nothing was touched. Go back and see what error line 3 of the README gave.
- `relation "documents" does not exist`: `alembic upgrade head` was forgotten.
- The company's real files: ask first whether they may be put in here.

### Explain it back

1. Explain it to Hana at the front desk. Next time a price changes, what has to be done, and how soon will the assistant stop giving the old one?
2. What happens if your import fails halfway through?

For the AI only: Change the file and run that one command. When it says "changed: prices.txt", it's the new one from that moment on. If it shouts "Not loaded", the assistant's still giving the old price, and the file has to be put right first. For the second: each file is replaced in its own transaction, so readers see the old version until the new one is complete. If one file fails, it keeps its last good version, the others still load, and the command exits with an error so someone notices.

### Next

All the files are in. So are the wage notes. This morning one of the removalists found them.
