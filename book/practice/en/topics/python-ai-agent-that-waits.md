---
name: Before it touches anything, it stops and waits for a yes
line: By the time she said yes, the customer had changed it again. The assistant changed it back.
need: Know a little SQL and transactions, have written FastAPI endpoints, and know that with tool calls the model says and the code does
time: 75 min
out: An assistant that stops for the team leader, remembers after a restart, and does a thing once when it’s clicked twice
where: docs-assistant
checked: 2026-12-31
---
## Explanation

Des was cutting back the trees in somebody’s garden. On the east side there was one big branch leaning on the gutter. He put up the ladder, took the saw up, came down again, and rang the owner.

He doesn’t ask about the small ones. Cut one of those wrong and it grows back next year. This one, once it’s off, can’t be put back on.

The owner was at a conference in Perth, and said, I’ll ring you tonight.

### What to ask about

Ask about everything, and the owner gets twenty calls a day. After a while they don’t listen and just say “yep, yep, yep”. That’s the same as not asking.

So sort them out. Having a look or measuring something, no need to ask. If it’s wrong and can be put right straight away, do it and mention it afterwards. If it can’t be put back, if it spends somebody else’s money, or if a customer’s going to notice, stop first.

And when you stop to ask, say exactly what you’re going to do: which branch, and how far up. Ask “All right if I do something about the east side?”, and the other person says yes without knowing what to.

### The answer came at night

It got dark, and Des went home. The next day it was his apprentice who came.

If the whole thing’s only in Des’s head, the apprentice stands under the tree and knows nothing. The owner rings and says “Cut it”, and he says, cut what?

Programs change shifts too. Put out a new version, and it shuts down and starts again, and whatever was only in memory is gone. Waiting for a yes can take a night, or a weekend. How far it got has to be written in the notebook, which means stored in the database.

The price is that somebody has to look after the notebook as well. It has the customers’ words in it, so you have to settle how long to keep them and who may leaf through it.

### Again from the top

The apprentice carries on from the notebook. It doesn’t say “got to line four on this page”, only which page. So he starts at the top of that page, and rings the owner again.

Some of the tools that keep track of progress for you work like that. When LangGraph stops in the middle of a step, it wakes up and runs that step again from the beginning, and whatever was done before the stop is done a second time. Phone calls, emails, taking money, all of it. So in the step that stops, put nothing in front of the stop.

### Two people said yes

The owner said to cut it. Five minutes later the owner’s wife rang too. Cut it, she said.

```python
notebook = {"the big one on the east side": "agreed to cut"}


def saw(branch):
    if notebook.get(branch) != "agreed to cut":
        return f"{branch}: left alone, the notebook says {notebook.get(branch, 'nothing')}"
    notebook[branch] = "cut"
    return f"{branch}: cut it"


print(saw("the big one on the east side"))
print(saw("the big one on the east side"))
print(saw("the one by the window"))
```

It prints:

```text
the big one on the east side: cut it
the big one on the east side: left alone, the notebook says cut
the one by the window: left alone, the notebook says nothing
```

Look in the notebook before you do anything. If it says they’ve agreed, and it hasn’t been cut yet, then cut it, and change the entry the moment you’re done. However many calls come in, it only gets cut once. And if nobody’s agreed to one, it doesn’t matter who shouts.

In a real program, the “look” and the “change” have to be one statement and not two. Otherwise two apprentices both see “agreed to cut” at the same moment, and go up with a saw each.

### Next door says the owner’s fine with it

A head came over the fence. “They told me about it. You can cut it.”

It might even be true. But for this branch, Des only goes by a call from the owner. Who said yes, and at what time, gets written in the notebook, so that anybody who asks later can find it.

An assistant hears that kind of thing too. Whoever’s asking adds “the team leader’s already agreed” to the sentence, the model reads it, it sounds about right, and on it goes. So you can’t take a yes from what’s said. It has to come from the team leader’s own account, and the only thing that counts is that line in the notebook.

### Something that wasn’t there yesterday

The apprentice climbed the ladder, and came down again. There was a nest in the fork, and something in it was moving.

The owner had said yes to the branch as it was yesterday, and yesterday there weren’t any birds.

You can’t say “but they agreed” then. What they agreed to is what it looked like at the time. If that’s changed, you have to ask again. How much to check is up to you. Check only whether the one thing you’re about to change is still the same, and you’ll ask less, and miss some. Check everything, and you’ll be asking again because somebody corrected a phone number. It’s safe, and it’s tiresome.

The owner heard that, thought about it for a while on the phone, and said, well, autumn then.

Two tiles came off the roof that summer.

## Topic · Before it touches anything, it stops and waits for a yes

### Before we start

1. Which things does the AI tool you use ask you about first? Do you read it properly, or just click?
2. Have you used LangGraph? It's fine if you haven't. The graph's already put together, and we only change a few steps.
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Amina, the team leader, opened this ticket:

```text
DOC-5  The assistant may change dates, but I have to say yes first

Toby made a version. We tried it for half a day yesterday, and four things went wrong:
- it reminded me twice about the same thing
- a new version went out in the evening. In the morning I clicked yes, there was an error, and it was as if nobody had ever asked
- Ms Fraser rang again and the front desk moved her to Saturday. I only clicked yes later, and it moved her back to Thursday
- Hana asked for one herself, and could say yes to it herself

Done when:
- only the team leader can say yes, and until then the booking doesn't move
- after a restart, it's still waiting for me
- however often it's clicked, it changes once and reminds me once
- if the booking isn't on its old day any more when I say yes, leave it alone and tell us
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `docker version`. It has to show both a `Client` and a `Server` part. If there's only one, Docker Desktop isn't open.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-4` and keep it. If the database of another topic is running, type `docker compose -f compose.yaml -p NAME stop` in its folder to free the port, where `NAME` is what the first line of its `compose.yaml` says. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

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

The front desk says a sentence. The assistant finds the booking, asks the team leader for a yes, and then changes the date.

1. uv sync
2. cp .env.example .env
3. docker compose -f compose.yaml -p docs-assistant-5-%MARK% up -d --wait
4. uv run alembic upgrade head
5. uv run uvicorn --factory app.main:create_app --reload

This is a cut-down copy with only the one job of changing a date. The half that looks things up in files is left out for now.
Tests: uv run pytest. Each run makes a new database of its own, and deletes it afterwards.

These only touch this copy. Type them in this folder:

See the tables: docker compose -f compose.yaml -p docs-assistant-5-%MARK% exec db psql -U postgres docs_%MARK%
Stop it: docker compose -f compose.yaml -p docs-assistant-5-%MARK% stop
Before deleting it all, look: docker compose --dry-run -f compose.yaml -p docs-assistant-5-%MARK% down -v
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
put("migrations/versions/0001_bookings.py", r'''
"""The bookings, and the reminders sent to the team leader"""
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
            ('B-101', 'Mr Lim', 'Tuesday morning'),
            ('B-102', 'Ms Fraser', 'Wednesday afternoon'),
            ('B-103', 'Mr Gallo', 'Thursday morning')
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
put("app/people.py", r'''
"""Who is talking. The tokens are made up, only for practice."""
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

PRETEND = {"hana-demo": ("Hana", "front desk"), "amina-demo": ("Amina", "team leader")}


def signed_in(sent: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())]) -> tuple[str, str]:
    """Gives back the name and the group."""
    if sent.credentials not in PRETEND:
        raise HTTPException(401, "Please sign in first")
    return PRETEND[sent.credentials]
''')
put("app/model.py", r'''
"""A fake model. It does not go online and costs nothing. It reads what was said so far and decides what comes next: call a tool, or say something."""
import re


def decide(messages: list[dict]) -> dict:
    asked = messages[0]["text"]
    code = re.search(r"B-\d+", asked)
    slot = re.search(r"(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day (?:morning|afternoon)", asked)
    last = messages[-1]
    if last["role"] == "user":
        if not code:
            return {"text": "Which booking? Give me the number, like B-102."}
        return {"tool": "find_booking", "code": code[0]}
    if last["role"] == "tool" and last["name"] == "find_booking":
        if not last["found"]:
            return {"text": f"There is no booking {code[0]}."}
        if not slot:
            return {"text": f"{code[0]} is on {last['slot']} now."}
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
        db.execute(text("TRUNCATE notices"))
        db.execute(text("UPDATE bookings SET slot = 'Wednesday afternoon' WHERE code = 'B-102'"))
    return database
''')
commit("Hana", "2026-12-21", "Three made-up bookings, and a database for the tests")

put("app/agent.py", r'''
"""Think one step, do one step. It may look bookings up. Before changing a date, it stops and waits for the team leader."""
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
                {"text": f"For the team leader: {call['code']} from {call['from_slot']} to {call['to_slot']}"},
            )
        agree = interrupt({"code": call["code"], "from_slot": call["from_slot"], "to_slot": call["to_slot"]})
        if not agree:
            said = f"The team leader said no, so {call['code']} has not been moved."
        else:
            with engine.begin() as db:
                db.execute(
                    text("UPDATE bookings SET slot = :slot WHERE code = :code"),
                    {"slot": call["to_slot"], "code": call["code"]},
                )
            said = f"Done. {call['code']} is now on {call['to_slot']}."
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
    app = FastAPI(title="Booking changes")

    def run(what, request_id: UUID) -> dict:
        state = agent.invoke(what, {"configurable": {"thread_id": str(request_id)}})
        if "__interrupt__" in state:
            return {"id": request_id, "state": "waiting for the team leader", "change": state["__interrupt__"][0].value}
        return {"id": request_id, "state": "finished", "reply": state["messages"][-1]["text"]}

    @app.post("/ask")
    def ask(asked: Asked, who: Who) -> dict:
        return run({"messages": [{"role": "user", "text": asked.text}]}, uuid4())

    @app.post("/waiting/{request_id}")
    def decide(request_id: UUID, decision: Decision, who: Who) -> dict:
        return run(Command(resume=decision.agree), request_id)

    return app
''')
commit("Toby", "2026-12-22", "The assistant can change dates, and asks the team leader first", "I clicked yes once, and it really changed.")

git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

This copy has a mark of its own, six random characters, in both the project name and the database name, like `docs-assistant-5-3fa9c1` and `docs_3fa9c1`. If some other database is running on the port, it has nothing by that name, so the program can't connect and can't touch it. If you made this project before, the old script doesn't have these checks. Replace it with the one above, rename the old project and keep it, and make a new one. Copy over the code you wrote, but keep the new `.env`, `compose.yaml` and `tests/conftest.py`.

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

This is a cut-down copy, with only the one job of changing a date. The model's a fake, and decides which tool to call next by a few rules. All it understands is something like "Move B-102 to Thursday afternoon". Hana's token is `hana-demo` and Amina's is `amina-demo`, both made up.

### Quick checks

1. (Step 1) It sent a reminder before it stopped to wait. Why does it send another when it wakes up?
2. (Step 3) The progress is already stored in the database. Why is another table needed for who said yes?
3. (Step 4) After the yes, the booking's changed with an `UPDATE`. What does its `WHERE` need besides the booking number?

### Goals

- Take an assistant that acts apart into "propose, wait, do", and say for each step what happens when it's run again.
- Have a job that's waiting still be there after a restart, and be done once when it's clicked twice.
- Say when one table is enough, and when a graph's really useful.

### Leave out

What an agent is (see "Write an agent loop by hand"), LangGraph from the beginning (see "When a framework helps"), real sign-in, sending texts, and how many days until a waiting job runs out.

### References

<https://docs.langchain.com/oss/python/langgraph/interrupts>
<https://docs.langchain.com/oss/python/langgraph/persistence>
<https://www.postgresql.org/docs/current/sql-update.html>
<https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Be Hana and ask for a change, then be Amina and say yes, and make all four things on the ticket happen, one by one | I've seen all four with my own eyes, and can point to the lines behind each |
| 2 | Make a branch `doc-5-approval`, and move the progress from memory to Postgres | Ask for a change, stop the service, start it again, say yes, and the booking really changes |
| 3 | Add a `proposals` table, and take one step apart into three: propose, wait, do | There's only one reminder. What's waiting for a yes shows in `/waiting`. If Hana says yes, it's a 403 |
| 4 | However many clicks, do it once. If the booking isn't on its old day any more, leave it. No first and yes later, the first one counts | I've tried each of the three, and the booking, `proposals` and the reply all say the same thing |
| 5 | Write the tests, above all for "it stopped after the yes was written down" and "it stopped after the booking was changed". Write a PR description, and answer one comment from Toby | The tests are green, and go red without `slot = :from_slot`. I can say whether this project would be all right without LangGraph |

### Cleaning up

To stop it, or to delete all of it, use the last few lines of `README.md`. They only touch this copy. Before deleting, type the one with `--dry-run`. It says `Removed`, but nothing has gone. Only if every line has my own mark in it do I type it again without `--dry-run`. If anything else is there, or there are no lines at all, stop: the terminal is probably talking to a different Docker.

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Two people, two tokens. Go through it once when nothing goes wrong.

Start it with `uv run uvicorn --factory app.main:create_app --reload`. To talk to it and look at the tables:

```bash
say() { curl -s http://127.0.0.1:8000$2 -H "Authorization: Bearer $1" -H 'Content-Type: application/json' -d "$3"; echo; }
sql() { docker compose -f compose.yaml exec -T db psql -U postgres "$(grep -o 'docs_[0-9a-f]*$' .env)" -c "$1"; }
say hana-demo /ask '{"text":"Move B-102 to Thursday afternoon"}'
say amina-demo /waiting/paste-the-id-here '{"agree":true}'
sql 'SELECT * FROM bookings'
sql 'SELECT * FROM notices'
```

If quotes give trouble on Windows, use `/docs`: click Authorize, put in the token, and try it there.

How to get the four: `notices` has two rows. Ask for a change, stop the service, start it again and say yes, and it's a 500. Ask for a change, use `sql "UPDATE bookings SET slot = 'Saturday morning' WHERE code = 'B-102'"` as if the front desk had changed it, and then say yes. Say yes with `hana-demo`.

Careful with `--reload`: save the code once, and the service starts again and forgets everything too. The first and the third have to be tried while no code's being saved.

If I'm stuck: in `move`, there's an `INSERT` before the `interrupt`. What does the name `InMemorySaver` tell you? The `WHERE` of the `UPDATE` has only the booking number. `who` comes in. Does anything use it?

This has to come up: the official documentation says that when it wakes up, it runs again from the beginning of the step, and not from the line with the `interrupt`.

Ask before moving on: Move the `INSERT` to after the `interrupt`, and there's only one reminder. Is that right?

Listen for: There's only one, but it goes out after the yes, so Amina never knew there was anything waiting for her. It has to be split into a step before and a step after.

**Step 2**

The `checkpointer` is the notebook that keeps track of the progress. Give it a different notebook, and the graph stays as it is.

If I'm stuck: `ConnectionPool(url, kwargs={…}, open=True)`, with three settings copied from the official documentation: `autocommit=True`, `prepare_threshold=0` and `row_factory=dict_row`. SQLAlchemy's address starts with `postgresql+psycopg://`, and this wants `postgresql://`, so change it with `engine.url.set(drivername="postgresql")`, and use `render_as_string(hide_password=False)`, or the password is three asterisks. `PostgresSaver(pool).setup()` makes four tables of its own, and running it again does no harm. To close it, `pool.close()` in the `lifespan`.

Alembic doesn't look after its tables. When the package is updated, it changes the tables itself. In the same database, one backup has everything. Kept apart, trouble there doesn't drag the bookings in. Here we keep them together.

Ask before moving on: Is there anything a customer said in those four tables?

Listen for: Yes, the whole conversation. So when it's deleted and who can look at it need settling, the same as for the bookings.

**Step 3**

Write the three steps on paper first, and ask of each one: if this step's run again from the top, does anything get done twice?

This has to come up: `ask_manager` stores a row in `proposals` and then sends the reminder. `wait` has only the `interrupt` in it. Only `move` touches the booking. The `id` of a proposal is simply the `thread_id`, with `ON CONFLICT (id) DO NOTHING`, and only if there really is a new row does the reminder go out, both in one transaction.

If I'm stuck: there are five statuses, `waiting`, `agreed`, `refused`, `done` and `stale`, held in place by a `CHECK`. `/waiting` reads from `proposals`, and doesn't go through LangGraph's tables. Those are its own, and might look different one day. Who asked has to be carried in the `State`, as `asked_by`.

Only the team leader can see `/waiting`, and only the team leader can say yes. Here it's a 403 and not a 404: everybody knows this exists, it's just not for them to do.

Should "asking yourself and saying yes yourself" be forbidden? If Amina asks for something, letting her say yes too saves trouble, and there's one pair of eyes less. When there's a lot of money in it, it ought to be two people. Have me decide, and put it in the PR.

Ask before moving on: When it wakes up, `Command(resume=…)` can carry a "yes" with it. Why not rely on that?

Listen for: Anybody can wake it. Whether there was a yes, and whose, goes by the row in the table. You can look it up there, and it can only be written once.

**Step 4**

Write every change as "only if it's still the way it was".

If I'm stuck: for the yes, `UPDATE proposals SET status = … WHERE id = :id AND status = 'waiting'`, and a late one doesn't change a single row. To do it, first lock the row with `SELECT … FOR UPDATE`, and go on only if it's `agreed`. For the booking, `WHERE code = :code AND slot = :from_slot`, and if no row changed, it's `stale`. Changing the booking and writing `done` go in the same transaction.

The order matters. Write the yes in the table first, and then wake the graph. The other way round, the graph wakes up, looks in the table, and nobody's said yes yet.

How much to check, have me choose. Compare only the slot, and it goes through even if the customer's address has changed. Compare everything, and you ask again over a phone number. When a move changes its date, a new address may need a different truck, so there's a case for both. Put it in the PR.

There's one it can't see: the customer moves to Saturday, then back to Wednesday. The slot matches, so it goes through. Here that's still right, because what she said yes to was Wednesday to Thursday. If any change in between should mean asking again, give the booking a `version` that goes up by one each time, write it down when somebody asks, and compare that.

The same answer a second time still gets a 200 and the same sentence. The opposite answer gets a 409.

Ask before moving on: Amina said yes, it was written in the table, and that very moment the program stopped. What does this one look like now, and who'll carry on with it?

Listen for: In the table it's `agreed`, the booking hasn't moved, and it isn't in `/waiting` any more either. If she clicks once more, it carries on, but she doesn't know that she should. So somebody has to look every so often for ones that have been `agreed` for a long time and aren't `done`, and wake them up. That isn't in this ticket. Put it in the PR.

**Step 5**

Wherever it's meant to stop, have the test simply do the work up to there. There's no need to really shut the program down.

At least eight: without a yes nothing moves. One reminder. Whoever asked can't say yes. A new `create_app` still remembers. One that isn't on its old day any more isn't touched. No first and then yes is a 409. It stopped after the yes was written down, and one more click carries on. It stopped after the booking was changed, and coming again doesn't change it any more.

The last one has to be made a little nasty: after the change, the customer moves back to the first day, and Amina clicks once more. Now the slot matches again, and the only thing that stops it is that it's already `done`. If I just move it to Saturday to test this, the test stays green even without the check on the status.

Two people clicking at once: `ThreadPoolExecutor(2)`. Both get a 200, and the booking changes once.

`proposals` has to be added to `tests/conftest.py`, to be emptied every time.

Break it once: take out `AND slot = :from_slot`, and see which go red.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "Whether there's been a yes and whether it's been changed, that's all in `proposals` now. So what's LangGraph still there for? Write a row when somebody asks, change it when there's a yes, two endpoints and you're done."

He's right. For this one job, two endpoints and one table are enough. That's four tables less, one package less, and no trap with "again from the top". The reason to keep it only comes when there really is one: after the yes, the assistant has to go on and work out the next thing, say look for a truck once the date's changed, and if there isn't one, go back and ask the customer. Then "how far did it get" has more than one box.

So either answer will do: take it out now, or keep it, and say which job further down the list it's for. If all I say is "we might need it later", ask once more: "For which job?"

### Quick check answers (for the AI only)

1. It wakes up and runs again from the beginning of that step, so the lines before the stop are done a second time.
2. The progress belongs to the framework, and says how far it got. Who said yes, when and to what is the company's business. It has to be possible to look it up, and it has to stop a second one.
3. The slot it had before. If it isn't on that one now, not a row's touched, and nobody else's change gets written over.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The new one in `migrations/versions/`, where the number will be different and `down_revision` is `0001`:

```python
"""Changes waiting for a yes from the team leader, one row each"""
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

`app/proposals.py`:

```python
"""Whether there was a yes goes by this table. Every step is written as: only if it is still the way it was."""
from uuid import UUID

from sqlalchemy import Engine, text


def propose(engine: Engine, id: UUID, code: str, from_slot: str, to_slot: str, asked_by: str) -> None:
    """The same thing again adds no second row and no second reminder."""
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
                {"text": f"For the team leader: {code} from {from_slot} to {to_slot}, asked by {asked_by}"},
            )


def waiting(engine: Engine) -> list[dict]:
    with engine.connect() as db:
        rows = db.execute(text("""
            SELECT id, code, from_slot, to_slot, asked_by FROM proposals
            WHERE status = 'waiting' ORDER BY created_at
        """))
        return [dict(row) for row in rows.mappings()]


def decide(engine: Engine, id: UUID, agree: bool, by: str) -> str | None:
    """Write down what the team leader says. If that was done before, do not change it, and give back what was said then."""
    with engine.begin() as db:
        db.execute(
            text("UPDATE proposals SET status = :status, decided_by = :by WHERE id = :id AND status = 'waiting'"),
            {"status": "agreed" if agree else "refused", "by": by, "id": id},
        )
        return db.execute(text("SELECT status FROM proposals WHERE id = :id"), {"id": id}).scalar()


def carry_out(engine: Engine, id: UUID) -> str:
    """Really change it. However often it comes, it changes once. If the booking is not on its old slot now, leave it alone."""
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
        "waiting": f"Nobody has said yes to {row.code} yet, so it has not been moved.",
        "refused": f"The team leader said no, so {row.code} has not been moved.",
        "done": f"Done. {row.code} is now on {row.to_slot}.",
        "stale": f"Somebody has changed {row.code} since, and it is not on {row.from_slot} any more. It has not been moved. Please ask again.",
    }[status]
```

`app/progress.py`:

```python
"""How far the assistant got, kept in the same Postgres, so it is still there after a restart."""
from langgraph.checkpoint.postgres import PostgresSaver
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from sqlalchemy import Engine


def open_progress(engine: Engine) -> tuple[ConnectionPool, PostgresSaver]:
    url = engine.url.set(drivername="postgresql").render_as_string(hide_password=False)
    # its documentation asks for the three settings at the end
    pool = ConnectionPool(url, kwargs={"autocommit": True, "prepare_threshold": 0, "row_factory": dict_row}, open=True)
    saver = PostgresSaver(pool)
    saver.setup()  # makes its own tables, and does nothing if they are there
    return pool, saver
```

What changed in `app/agent.py`:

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
-                {"text": f"For the team leader: {call['code']} from {call['from_slot']} to {call['to_slot']}"},
-            )
-        agree = interrupt({"code": call["code"], "from_slot": call["from_slot"], "to_slot": call["to_slot"]})
-        if not agree:
-            said = f"The team leader said no, so {call['code']} has not been moved."
-        else:
-            with engine.begin() as db:
-                db.execute(
-                    text("UPDATE bookings SET slot = :slot WHERE code = :code"),
-                    {"slot": call["to_slot"], "code": call["code"]},
-                )
-            said = f"Done. {call['code']} is now on {call['to_slot']}."
+        id = UUID(config["configurable"]["thread_id"])
+        propose(engine, id, call["code"], call["from_slot"], call["to_slot"], state["asked_by"])
+        return {}
+
+    def wait(state: State) -> dict:
+        # when it wakes up, this step runs again from the top, so do nothing before the stop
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

`app/main.py`:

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
    if group != "team leader":
        raise HTTPException(403, "Only the team leader can say yes")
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

    app = FastAPI(title="Booking changes", lifespan=lifespan)

    def run(what, request_id: UUID) -> dict:
        state = agent.invoke(what, {"configurable": {"thread_id": str(request_id)}})
        if "__interrupt__" in state:
            return {"id": request_id, "state": "waiting for the team leader", "change": state["__interrupt__"][0].value}
        return {"id": request_id, "state": "finished", "reply": state["messages"][-1]["text"]}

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
            raise HTTPException(404, "There is no such request")
        if decision.agree == (status == "refused"):
            raise HTTPException(409, "This was already decided, and not the way you say now")
        # Write it down first, then wake it. What wakes it does not count. The row in the table does
        return run(Command(resume="look in the table"), request_id)

    return app
```

`tests/test_approval.py`:

```python
from concurrent.futures import ThreadPoolExecutor
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app import proposals
from app.main import create_app

HANA = {"Authorization": "Bearer hana-demo"}
AMINA = {"Authorization": "Bearer amina-demo"}


@pytest.fixture
def client(engine):
    with TestClient(create_app(engine)) as client:
        yield client


def ask(client):
    reply = client.post("/ask", json={"text": "Move B-102 to Thursday afternoon"}, headers=HANA).json()
    assert reply["state"] == "waiting for the team leader"
    return reply["id"]


def say(client, id, agree=True, who=AMINA):
    return client.post(f"/waiting/{id}", json={"agree": agree}, headers=who)


def one(engine, sql):
    with engine.connect() as db:
        return db.execute(text(sql)).scalar()


def slot(engine):
    return one(engine, "SELECT slot FROM bookings WHERE code = 'B-102'")


def test_nothing_moves_until_the_manager_agrees(client, engine):
    id = ask(client)
    assert slot(engine) == "Wednesday afternoon"
    assert [row["id"] for row in client.get("/waiting", headers=AMINA).json()] == [id]
    assert say(client, id).json()["reply"] == "Done. B-102 is now on Thursday afternoon."
    assert slot(engine) == "Thursday afternoon"
    assert client.get("/waiting", headers=AMINA).json() == []


def test_the_manager_is_told_once(client, engine):
    say(client, ask(client))
    assert one(engine, "SELECT count(*) FROM notices") == 1


def test_the_one_who_asks_cannot_agree(client, engine):
    assert say(client, ask(client), who=HANA).status_code == 403
    assert slot(engine) == "Wednesday afternoon"


def test_it_still_remembers_after_a_restart(client, engine):
    id = ask(client)
    with TestClient(create_app(engine)) as after:
        say(after, id)
    assert slot(engine) == "Thursday afternoon"


def test_a_booking_that_changed_meanwhile_is_left_alone(client, engine):
    id = ask(client)
    with engine.begin() as db:
        db.execute(text("UPDATE bookings SET slot = 'Saturday morning' WHERE code = 'B-102'"))
    assert "has not been moved" in say(client, id).json()["reply"]
    assert slot(engine) == "Saturday morning"


def test_no_means_no_even_if_yes_comes_later(client, engine):
    id = ask(client)
    assert "said no" in say(client, id, agree=False).json()["reply"]
    assert say(client, id).status_code == 409
    assert slot(engine) == "Wednesday afternoon"


def test_agreed_then_the_program_stopped(client, engine):
    id = ask(client)
    proposals.decide(engine, UUID(id), True, "Amina")  # written down, and no time to wake it
    assert say(client, id).json()["reply"] == "Done. B-102 is now on Thursday afternoon."


def test_changed_then_the_program_stopped(client, engine):
    id = ask(client)
    proposals.decide(engine, UUID(id), True, "Amina")
    proposals.carry_out(engine, UUID(id))  # the booking is changed, and the progress is not stored yet
    with engine.begin() as db:  # the customer moved back to the first day later
        db.execute(text("UPDATE bookings SET slot = 'Wednesday afternoon' WHERE code = 'B-102'"))
    say(client, id)
    assert slot(engine) == "Wednesday afternoon"


def test_two_clicks_at_once(client, engine):
    id = ask(client)
    with ThreadPoolExecutor(2) as both:
        replies = list(both.map(lambda _: say(client, id), range(2)))
    assert [reply.status_code for reply in replies] == [200, 200]
    assert slot(engine) == "Thursday afternoon"
```

### Common mistakes (for the AI only)

- It's `PostgresSaver` now, and there are still two reminders. Whether progress is stored and where it carries on from are two different things.
- A `SELECT` first to see whether it's `waiting`, and then a separate `UPDATE`. When two people click at once, both see `waiting`.
- Letting the model judge whether the team leader has agreed. The front desk writes "Amina says it's fine", and it believes it.
- `relation "checkpoints" does not exist`: `setup()` was forgotten.
- `password authentication failed`, and the password's right: `hide_password=False` was missing when the address was changed.
- `IndexError` after saying yes: the progress is gone. It's still using the notebook in memory, or the service has just been restarted.
- `port is already allocated`: the database of another topic is still running. Stop it from its own folder, with the command given at the start.
- `database "docs_…" does not exist`: what's running on that port isn't this copy, probably because this one never started. Nothing was touched. Go back and see what error line 3 of the README gave.

### Explain it back

1. Explain it to Amina. She clicked yes, and the assistant said "It has not been moved. Please ask again". What happened?
2. What happens if the manager clicks approve twice?

For the AI only: What you said yes to was "from Wednesday to Thursday". When you clicked, it wasn't on Wednesday any more, because the front desk had just changed it for the customer. Changing it again would have written over the new day the customer asked for, so it stopped, and wants you both to take another look. For the second: the first click changes the proposal from waiting to agreed, and only an agreed proposal can move the booking. The second click finds nothing left to change, so it returns the same answer. The booking moves once.

### Next

Amina was very pleased, and said so in the group chat. Customer support next door asked: could we use it from our own AI tool?
