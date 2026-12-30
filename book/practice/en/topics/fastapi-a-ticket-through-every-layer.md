---
name: Take a ticket from the table to the tests
line: You added one column. Two places you never touched changed as well.
need: Have done “Response models”, “Test your endpoints” and “Change tables with Alembic”
time: 60 min
out: A small change that runs all the way from the table to the tests, and a PR description other people can follow
where: fastapi-signup
checked: 2026-12-31
---
## Explanation

There’s a new line on the order form at the cake shop. Note.

It was Mr Petrakis’s idea. He was ordering a six-inch and asked whether he could leave a word for whoever makes it. Easy, said the owner, and put the line in that same day.

What Mr Petrakis wrote was, “It’s a surprise for my wife. Please don’t let her find out.”

Next morning the screen by the door went through the day’s orders, the way it always does. Petrakis, six-inch, note: It’s a surprise for my wife. Please don’t let her find out. Mrs Petrakis had come in for a loaf of bread.

### One column, and how far it travels

The owner hadn’t touched the screen. The screen has always shown whatever’s on the form. The form got a line longer, so the screen did too.

When you add a column in a program, this is roughly the way it goes:

| Where it’s got to | What to ask |
|---|---|
| The table | What goes in this box on the old orders? |
| Coming in | Can it be left out? How long may it be? |
| Storing | We took it. Did it really get written down? |
| Going out | Who sees it, and who shouldn’t? |
| The log | Will it blurt it out by itself? |
| Tests | What’s keeping an eye on each of the lines above? |

The first three come to you while you’re working. The next two are easy to miss, because not a word of the code there has changed.

So when you pick up a ticket, don’t start writing. Take one order and follow it from the counter to the pick-up shelf, and see whose hands it passes through. Ask at every pair of hands: there’s one more line on this now, so what will you do?

### Whatever’s there, show it

“Whatever’s there, show it” saved some time on the day. From then on, every column you add is a bet on whether people may see it.

Do it the other way round. For anything the public sees, name each thing:

```python
class OnTheScreen(BaseModel):
    number: int
    size: str
```

FastAPI goes by that when it hands things out, and whatever hasn’t been named stays inside. Add ten more columns tomorrow, and the screen still has these two.

It’s the same with the log. Printing the whole order in one line is handy, but that line stays around for a long time, and more people read it than you’d think. An order number’s enough to go on. Anyone who needs the details can use the number to look them up.

### Empty, and never asked

An empty note can mean two things. Yesterday’s order was from before there was a note, and nobody asked. Today’s customer was asked, and said there wasn’t one.

On a cake it hardly matters. If that box said “anything that makes you ill”, it would matter a great deal. The one who was never asked needs a phone call. The one who said no, you can go ahead and bake for.

In Python the first is `None` and the second is an empty string, `""`. Store them both as empty and nobody can ever tell them apart again.

### The old forms are still out there

The shop has its new forms, but the newsagent next door, who takes orders for them, has half a pad of the old ones left. Those don’t have the line for a note. Somebody will bring one in tomorrow all the same.

It’s like that with an API. The old version on people’s phones doesn’t know you’ve added a column and won’t send it. If the new one has to be filled in, then from tomorrow morning those phones can’t order a single cake. So to begin with, let them leave it out.

### Green doesn’t mean nothing’s wrong

After the column went in, not one of the old tests turned red. They check that you can order and you can collect. None of them ever said, “the screen by the door shows these two things and nothing else”.

So every sentence on the ticket is worth a test to stand guard over it, even the one that was only said in passing. Make it go red once, then get it to green. If it’s never been red, you don’t know whether it can see.

These days the screen by the door has the order number and the size. Mr Petrakis did pick up his cake that afternoon. The writing on top had been changed at the last minute. Well, now you know. Happy birthday.

## Topic · Take a ticket from the table to the tests

### Before we start

1. When a small request comes in, which file do you usually open first?
2. Response models, tests, Alembic: which of the three are you least sure of?

### Starting code

Ms Okafor opened the ticket. The school and the people are made up:

```text
SCHOOL-41  Can people put allergies on the signup?
We're baking next week. The teacher needs to see it before the lesson.
Other parents don't need to see it, that's the family's own business.
```

Today's files go in a new folder called `ticket` inside `fastapi-signup`, or another name if there is one already. If you don't have `fastapi-signup`, go to wherever you keep your practice work, not inside another project, and run this:

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12"
```

Go into `fastapi-signup` and install these. It does no harm if they're installed already:

```bash
uv add "fastapi[standard]" sqlmodel alembic
uv add --dev pytest
```

This is a small project that's already in use. Build it as it is here. Inside `ticket` there are three folders, `app`, `tests` and `migrations`, and inside `migrations` there's another one, `versions`. Put an empty `__init__.py` in `app` as well.

`app/db.py`:

```python
import os
from typing import Annotated

from fastapi import Depends
from sqlmodel import Session, create_engine

engine = create_engine(os.environ.get("DATABASE_URL", "sqlite:///school.db"))


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]
```

`app/models.py`, the table:

```python
from sqlmodel import Field, SQLModel


class Signup(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    course: str
    name: str
```

`app/schemas.py`, what comes in:

```python
from typing import Annotated

from pydantic import BaseModel, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]


class SignupIn(BaseModel):
    course: Name
    name: Name
```

`app/main.py`, the endpoints:

```python
import logging
import os
import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException
from sqlmodel import select

from app.db import Db
from app.models import Signup
from app.schemas import SignupIn

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("school")
app = FastAPI(title="Course signup")


def teacher_only(x_teacher_key: Annotated[str, Header()] = ""):
    if not secrets.compare_digest(x_teacher_key.encode(), os.environ["TEACHER_KEY"].encode()):
        raise HTTPException(status_code=403, detail="Teachers only")


@app.post("/signups", status_code=201)
def sign_up(body: SignupIn, session: Db) -> Signup:
    signup = Signup(course=body.course, name=body.name)
    session.add(signup)
    session.commit()
    session.refresh(signup)
    log.info("New signup %r", body)
    return signup


@app.get("/courses/{course}/names")
def names_on_the_door(course: str, session: Db) -> list[Signup]:
    """The list on the classroom door. Anybody can read it."""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()


@app.get("/teacher/courses/{course}", dependencies=[Depends(teacher_only)])
def for_the_teacher(course: str, session: Db) -> list[Signup]:
    """What the teacher reads beforehand."""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()
```

`alembic.ini`:

```text
[alembic]
script_location = migrations
prepend_sys_path = .
path_separator = os
```

`migrations/env.py`:

```python
from alembic import context
from sqlmodel import SQLModel

import app.models  # noqa: F401
from app.db import engine

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=SQLModel.metadata)
    with context.begin_transaction():
        context.run_migrations()
```

`migrations/script.py.mako`, which new migrations are modelled on:

```text
"""${message}"""
import sqlalchemy as sa
import sqlmodel
from alembic import op

revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}


def upgrade():
    ${upgrades if upgrades else "pass"}


def downgrade():
    ${downgrades if downgrades else "pass"}
```

`migrations/versions/001_signups.py`:

```python
"""signups"""
import sqlalchemy as sa
from alembic import op

revision = "001"
down_revision = None


def upgrade():
    signup = op.create_table(
        "signup",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("course", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
    )
    # Old data for practice: two people who signed up before this ticket.
    op.bulk_insert(signup, [{"course": "English", "name": "Lin"}, {"course": "English", "name": "Nadia"}])


def downgrade():
    op.drop_table("signup")
```

`tests/conftest.py`:

```python
import os
import tempfile

# The tests have their own database and key. This comes first, so the program imported below can see it.
os.environ["DATABASE_URL"] = "sqlite:///" + tempfile.mkdtemp() + "/test.db"
os.environ["TEACHER_KEY"] = "test-key"

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    # Start from an empty database every time and run the migrations from the beginning.
    config = Config("alembic.ini")
    command.downgrade(config, "base")
    command.upgrade(config, "head")
    with TestClient(app) as client:
        yield client
```

`tests/test_signups.py`:

```python
TEACHER = {"X-Teacher-Key": "test-key"}


def test_sign_up_and_see_it(client):
    assert client.post("/signups", json={"course": "English", "name": "Joe"}).status_code == 201
    names = [row["name"] for row in client.get("/courses/English/names").json()]
    assert names == ["Lin", "Nadia", "Joe"]


def test_only_the_teacher_gets_in(client):
    assert client.get("/teacher/courses/English").status_code == 403
    assert client.get("/teacher/courses/English", headers=TEACHER).status_code == 200
```

Type these two in `ticket`, where all the later commands go as well:

```bash
uv run python -m pytest -q
uv run alembic upgrade head
```

The first says `2 passed`. The second makes `school.db`, with two people in it who signed up before this ticket.

### Quick checks

1. (Step 2) The old signups have no allergy column. What should be stored for them?
2. (Step 3) You add a column to the table. What happens to an endpoint that returns `list[Signup]`?
3. (Step 4) How do you know there's nothing in the log that shouldn't be there?

### Goals

- Pick up a ticket, follow one piece of data through first, and say which places need to change.
- Add a column while old data and old phones go on working as before.
- Find the places that changed without being touched, and put a test on guard there.

### Leave out

How signing in works, the form on the web page, running tests on Postgres (that's in the last topic), and what the law says about health information in different places.

### References

<https://fastapi.tiangolo.com/tutorial/response-model/>
<https://fastapi.tiangolo.com/tutorial/body/>
<https://fastapi.tiangolo.com/tutorial/testing/>
<https://alembic.sqlalchemy.org/en/latest/autogenerate.html>
<https://docs.pytest.org/en/stable/how-to/logging.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | No code yet. Ask Ms Okafor three questions, then follow “Joe signs up” all the way through and write a `walk.md`: which files it passes through, and whether each has to change | There are at least six places on the list, including the list on the door and the log. Each one says “change” or “no change, because” |
| 2 | Add the column: the table, a migration, coming in, storing | Signing up with an allergy works and the teacher can see it. Signing up without one works too. The two people from before are `null` |
| 3 | Run the original tests, which are all green, then look at the list on the door. Write a test that goes red, then put it right | I've seen the allergy turn up where anybody can read it. Afterwards there's only `id` and `name` there |
| 4 | Look at the server's log and find the other place. Red first, then green, as before | The log still says “New signup”, and not what the allergy is |
| 5 | Add the tests that are missing and write a PR description. Show it to the AI twice, once playing Ms Okafor and once playing a colleague | All green, with at least seven tests. The description covers what happens to old data, who can see it and how to go back |

### Tutor notes and answer key (for the AI only)

Don't tell me about the two places in steps 3 and 4 beforehand, and don't hint with “mind the list”. If I wrote them down in step 1 by myself, say that was well spotted and have me write the tests all the same.

**Step 1**

Play Ms Okafor, who can teach and doesn't know code. Wait for my questions and don't offer anything I haven't asked about. If I ask, these are her answers. Does it have to be filled in? No, some parents have told us on the phone. What about the people who signed up before? I'll ring them one by one, so I need to see who hasn't been asked yet. Who may see it? The teacher taking it. Not the other parents, and that list is on the door. How long is it? A sentence or two.

If I didn't ask about the people from before, remind me once I've walked it through: there are two people in the table already. To check `walk.md` against: `schemas.py` takes it in, `main.py` stores it, `models.py` is the table, a new migration, the teacher's page, the list on the door, the log, the tests. Old phones count as a place too, though they aren't in this folder.

Ask before moving on: Is there a place where not a word of the code may need to change, and the result changes anyway?

Listen for: The two endpoints that hand out `Signup` as it is, and the log line that prints the whole `body`. If I can't say, leave it. I'll walk into it in step 3.

**Step 2**

Give the request only, not how to write it. If I'm stuck, then: in the table, `allergy: str | None = None`. Coming in, `allergy: Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)] | None = None`. Storing, `Signup(course=body.course, name=body.name, allergy=body.allergy)`. For the migration, `uv run alembic revision --autogenerate -m "add allergy"`. Read it: it only adds a column, which may be empty. Then `uv run alembic upgrade head`. To start the server:

```bash
TEACHER_KEY=practice uv run fastapi dev app/main.py
```

Try it at `http://127.0.0.1:8000/docs`. For `x-teacher-key` on the teacher's page, put `practice`. That word is only for practice. A real key doesn't go in a command and isn't sent to the AI. If I change what comes in and forget to store it, the endpoint still answers 201 and the teacher sees `null`. Nothing gives an error, so let me see that for myself.

The essential point: `None` means nobody asked, and `""` means they were asked and there isn't any. Ms Okafor goes by that when she makes her calls.

Ask before moving on: Why not make it required?

Listen for: Parents still have the old page on their phones, and it doesn't send this column. Make it required and they can't sign up from that moment on.

**Step 3**

Run the two original tests first. All green. Ask me: can it be merged now? Then have me look at `/courses/English/names` without a key, and say for myself what I see.

The essential point: that endpoint says `-> list[Signup]`, so it hands out whatever's in the table. It wasn't written wrong this time. This is just the first time you can tell. Hints in order: write a separate model for the door that names two things only. It goes in `response_model`. The test looks at which columns come back, not whether “peanuts” is there, so it still stands guard when the next column is added. Write the test first, see it red, then change the code.

The teacher's page still hands out the whole table. If I'd like to name things there too, good. If there's no time, put it in the PR description for the next ticket.

Ask before moving on: Why not just delete `allergy` before handing it out?

Listen for: Add something else next time and it leaks again. Naming what to give is safer than remembering what not to.

**Step 4**

Have me go back to the terminal and find the line for the signup just now: `New signup SignupIn(course='English', name='Joe', allergy='peanuts')`. The test uses `caplog` from pytest, which catches the log and keeps it in `caplog.text`:

```python
def test_the_log_does_not_say_it(client, caplog):
    with caplog.at_level("INFO"):
        client.post("/signups", json={"course": "English", "name": "Joe", "allergy": "peanuts"})
    assert "New signup" in caplog.text
    assert "peanuts" not in caplog.text
```

The first of those two asserts has to be there. Without it, deleting the whole log line would be green as well. To put it right, log the number: `log.info("New signup, number %s", signup.id)`.

Ask before moving on: A teacher rings to say one of the signups is wrong. The log only has numbers. Is that enough to go on?

Listen for: Yes. Take the number and look in the database. There are rules there about who may see things, and the log hasn't any.

**Step 5**

The ones still missing: signing up without it works, empty and never asked stay apart, and more than 100 characters is a 422. Four short parts will do for the PR description: why, which places changed, what happens to old data and old phones, and how to go back.

The essential point about going back: put the old program back first and leave the column where it is. It does no harm. Rush into a `downgrade` and the allergies people have already filled in are gone.

Play Ms Okafor first, and only ask what can be seen and what can't. Then play a colleague and ask, “Why did you touch the list on the door? The ticket doesn't say to change it.”

Ask before moving on: What do you say to that colleague?

Listen for: It does. It says other parents don't need to see it. The list used to hand out the whole table, so without changing it the allergy would be up on the door.

### Quick check answers (for the AI only)

1. `NULL`, which means nobody asked. Don't fill in “none” on somebody's behalf.
2. It hands out one more column by itself. The code doesn't need to change, and the tests may well not go red.
3. Write a test that catches the log and checks that what should be in it is, and what shouldn't be isn't.

### When it's done (for the AI only)

What's been added at the end of `app/schemas.py`:

```python
class NameOnTheDoor(BaseModel):
    id: int
    name: str
```

The one for the door in `app/main.py`:

```python
@app.get("/courses/{course}/names", response_model=list[NameOnTheDoor])
def names_on_the_door(course: str, session: Db):
    """The list on the classroom door. Anybody can read it."""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()
```

The test that guards the door:

```python
def test_the_door_shows_names_only(client):
    client.post("/signups", json={"course": "English", "name": "Joe", "allergy": "peanuts"})
    rows = client.get("/courses/English/names").json()
    assert [sorted(row) for row in rows] == [["id", "name"]] * 3
```

### Common mistakes (for the AI only)

- `ModuleNotFoundError: No module named 'app'`: I'm not in `ticket`, or I typed plain `pytest`. Written as `python -m pytest`, it counts the current folder in.
- `no such column: signup.allergy`: the class has changed and the migration hasn't been run.
- The tests are green and it breaks when I open it: the tests use another database and run the migrations from the beginning every time. My own `school.db` I have to `upgrade` myself.
- The teacher's page is a 500 with `KeyError: 'TEACHER_KEY'` in the log: the server was started without a key.
- Filling in “none” for the two people from before. Nobody asked them, so I can't answer for them.
- Tidying up other things while I'm there. That goes in another PR, or whoever reads this one can't find the ticket in it.

### Explain it back

You get a small ticket that says “add a column”. How do you estimate how long it takes, and where do you look first? What else might change without you touching it?

For the AI only: follow one piece of data through and count the places: the table, coming in, storing, going out, the log, the tests, and the old versions still out there. Writing the column takes minutes. Most of the time goes on who may see it and what to do about old data. Any endpoint that returns the whole row starts returning the new column too, and a log that prints the whole object leaks it. So name the fields you return, and write a test that checks exactly which ones come back.

### Next

That's the end of this list. To take a few more tickets, go to “Like a day at work”. To put this online, go to the AWS list.
