---
name: Into Docker: change the tables, then open the doors
line: On the carpet in town, he never fell over once.
need: Have done “Run an app and its database with Compose” and “Change tables with Alembic”
time: 60 min
out: A `compose.yaml` that changes the tables first and then opens the doors, and one command that runs the tests on a real Postgres
where: fastapi-signup
checked: 2026-12-31
---
## Explanation

It’s nine in the morning up at the snow, and the chairlift isn’t moving. There’s a queue at the bottom, hugging their boards, watching the groomer crawl down the hill.

Somebody asks why they can’t start the lift. There’s nothing wrong with it, is there?

“Nothing at all,” says the old bloke who runs it. “I can take you up now if you like. Getting down’s your own affair.”

### Groom first, then start the lift

The API’s in a container, the database is on, and both of them are fine. You open the page and it’s a 500. In the log it says there’s no such table.

Somebody has to make the tables. It has to be finished before the doors open, it’s done once, and whoever does it goes home. In Compose you can write a service just for that:

```yaml
services:
  groomer:
    build: .
    command: ["alembic", "upgrade", "head"]
    depends_on:
      snow:
        condition: service_healthy

  lift:
    build: .
    depends_on:
      groomer:
        condition: service_completed_successfully
```

`snow` is the database. The groomer only goes up once the snow says it’s ready. The groomer and the lift come from the same image. They just do different work when they get there.

That last line isn’t waiting for “it’s running”. It’s waiting for “it’s finished, and nothing went wrong”. The groomer stops at `Exited (0)`. It looks broken. It’s knocked off for the day.

### Why the lift doesn’t groom

There’s another way that comes to mind very easily. Have each copy of the API run `alembic upgrade head` as it opens, and start serving when that’s done.

With one copy, that’s fine every single day. Then comes a busy one and you start two. They wake up together, both see that the run hasn’t been groomed, and both drive up it. They meet on the way, and one of them ends up on its side.

What’s really maddening is that it doesn’t happen every time. Half a second’s difference and they miss each other.

So you send one groomer.

### If the grooming goes wrong, change nothing else today

Changing tables can fail. In the last topic, that “mustn’t be empty” went through on the empty database and didn’t on the one with people in it.

The trouble is that `docker compose up --build` swaps things as it goes along. It may have taken the old copy of the API away already before it finds out that the tables didn’t change. The old one’s gone, the new one won’t open, and the mountain’s closed.

It’s steadier as two commands. Change the tables first, by themselves. If that works, swap the API. If it doesn’t, stop there. The old one’s still taking people up, and you can fix it in your own time.

That asks something of the change as well. It has to be gentle enough for the old copy to still know its way around afterwards. Throw away a column the old one’s using, and it won’t.

### He learned on the carpet

One of the young ones in the queue had practised all winter in town, on a slope made of carpet. He never fell over once. On real snow he was gone at the first bend.

Running your tests on SQLite is the carpet. It’s quick, there’s nothing to install, and it’s green all the way down. But it has its own ways. Ask it for a list without saying what order, and it hands it over by number. In Postgres, the row that was changed last often turns up at the very end.

Whichever one you go live with, test with that one. Now that there’s Compose, one more Postgres is only a few more lines.

The one for testing doesn’t have to last. Put its files in memory with `tmpfs`, and when the container goes they go too. Next time it’s brand new. Give it a different name from the real one, and have the tests look at the name before anything else. If it doesn’t end in `_test`, they don’t lift a finger. Tests empty tables. That one look is not the place to save time.

### Test gear stays at the bottom

Only the people writing the code need `pytest`. A Dockerfile can be cut into two stages. The first is the API. The second carries on from the first and adds what the tests need. You build as far as the one you want.

At five to ten the groomer comes down, parks at the side and turns its engine off. The old bloke pushes the lever up and looks round at the queue. Right, he says. Off you go.

## Topic · Into Docker: change the tables, then open the doors

### Before we start

1. Have you done “Run an app and its database with Compose”? Do you remember what `service_healthy` waits for?
2. Have you done “Change tables with Alembic”? What happens when you run `alembic upgrade head` a second time?

### Starting code

Type `docker version` first. If you see both a `Client` and a `Server` part, it works. If there's only the first, Docker Desktop isn't open.

Today's files all go in a new folder called `boxed` inside `fastapi-signup`. If you don't have `fastapi-signup`, make one where you keep your practice work. If there's a `boxed` already, choose another name. All of today's Python runs in containers, so there's nothing to install on the computer.

This set is called `signup-boxed`, which is the first line of `compose.yaml`. See first whether anything else on this computer has that name:

```bash
docker compose ls -a --filter name=signup-boxed
docker volume ls --filter name=signup-boxed
docker info --format '{{.ID}}'
```

Only go on if both tables are empty. If there's something in them, change `signup-boxed` to another name everywhere below. Don't carry on with what's there, and certainly don't delete it. The last line is the ID of this Docker. Write it in your notes, to compare before you take anything down.

It downloads the Python and Postgres images and a few packages, all free. If you've done the Compose topic, you probably have most of them.

`requirements.txt`, what the API needs:

```text
fastapi==0.170.3
uvicorn==0.58.0
sqlmodel==0.0.57
alembic==1.20.1
psycopg[binary]==3.3.11
```

`requirements-test.txt`, what only the tests need:

```text
pytest==9.2.0
httpx2==2.18.4
```

`Dockerfile`, in two stages. The second carries on from the first:

```dockerfile
FROM python:3.14-slim AS app
WORKDIR /app
RUN useradd --create-home app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER app
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

FROM app AS test
USER root
RUN pip install --no-cache-dir -r requirements-test.txt
USER app
CMD ["pytest", "-q", "-p", "no:cacheprovider"]
```

`.dockerignore` has three lines: `.env`, `__pycache__` and `.venv`.

`main.py`:

```python
import os
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Field, Session, SQLModel, create_engine, select, update

# There's nothing in the address. The host, user, password and database name come from the PG environment variables.
engine = create_engine(os.environ.get("DATABASE_URL", "postgresql+psycopg://"))
app = FastAPI(title="Course signup")


class Course(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    seats_left: int


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/courses")
def list_courses(session: Db):
    return session.exec(select(Course)).all()


@app.post("/courses/{course_id}/signups", status_code=201)
def sign_up(course_id: int, session: Db):
    take = update(Course).where(Course.id == course_id, Course.seats_left >= 1).values(seats_left=Course.seats_left - 1)
    if session.exec(take).rowcount == 0:
        raise HTTPException(status_code=409, detail="It's full, or there's no such course")
    session.commit()
    return session.get(Course, course_id)
```

`alembic.ini`:

```text
[alembic]
script_location = migrations
prepend_sys_path = .
```

Make a `migrations` folder with an `env.py` in it. You write all of today's migrations yourself and don't need it to draft them, so this is shorter than in the last topic:

```python
from alembic import context

from main import engine

with engine.connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()
```

Inside `migrations`, make another folder, `versions`, and put `001_courses.py` in it:

```python
"""courses"""
import sqlalchemy as sa
from alembic import op

revision = "001"
down_revision = None


def upgrade():
    courses = op.create_table(
        "course",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("seats_left", sa.Integer(), nullable=False),
    )
    op.bulk_insert(courses, [
        {"name": "English", "seats_left": 3},
        {"name": "Maths", "seats_left": 0},
        {"name": "Coding", "seats_left": 1},
    ])
    print("001 is built", flush=True)


def downgrade():
    op.drop_table("course")
```

`test_api.py`:

```python
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, delete

from main import Course, app, engine


@pytest.fixture
def client():
    # This empties the table every time, so it only touches the SQLite practice file or a database ending in _test.
    if engine.dialect.name == "sqlite":
        SQLModel.metadata.create_all(engine)
    else:
        with engine.connect() as connection:
            name = connection.exec_driver_sql("SELECT current_database()").scalar_one()
        if not name.endswith("_test"):
            pytest.exit(f"{name} isn't a test database. Not touching it")
    with Session(engine) as session:
        session.exec(delete(Course))
        session.add_all([
            Course(id=1, name="English", seats_left=3),
            Course(id=2, name="Maths", seats_left=0),
            Course(id=3, name="Coding", seats_left=1),
        ])
        session.commit()
    with TestClient(app) as client:
        yield client


def test_last_seat(client):
    assert client.post("/courses/3/signups").status_code == 201
    assert client.post("/courses/3/signups").status_code == 409


def test_order_stays(client):
    client.post("/courses/1/signups")
    assert [course["name"] for course in client.get("/courses").json()] == ["English", "Maths", "Coding"]
```

`compose.yaml`. There's somebody missing from it, on purpose:

```yaml
name: signup-boxed

services:
  api:
    build:
      context: .
      target: app
    environment: &where
      PGHOST: db
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    ports:
      - "127.0.0.1:8000:8000"
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    volumes:
      - db-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
      interval: 3s
      retries: 20

volumes:
  db-data:
```

First write a line `.env` in `.gitignore`, and then make the `.env`. Make up a new password, letters and digits only, and don't send it to the AI:

```text
POSTGRES_PASSWORD=
```

If this terminal still has a variable of the same name, it beats what's in the file. Type `env | cut -d= -f1 | grep -E '^(POSTGRES_PASSWORD|COMPOSE_)'`. It prints only names, not values. Whatever it prints, `unset` them one by one. In every new terminal, type this line and the one for the ID again, and only carry on if there are no names and the ID is the same.

### Quick checks

1. (Step 2) Every copy of the API runs `alembic upgrade head` as it opens. You start two copies. What happens?
2. (Step 3) The service that changes the tables has stopped at `Exited (0)`. Is it broken?
3. (Step 5) The tests are all green on SQLite. Can you go to Postgres with an easy mind?

### Goals

- Have the tables changed first, once, and open the API only if that worked.
- When changing the tables fails, still have the old copy serving people.
- Run the tests with one command on a Postgres that's thrown away afterwards.

### Leave out

How to write Compose in the first place, pushing images to a registry, releasing to several machines, having migrations drafted for you, and test coverage.

### References

<https://docs.docker.com/compose/how-tos/startup-order/>
<https://docs.docker.com/build/building/multi-stage/>
<https://docs.docker.com/compose/how-tos/profiles/>
<https://docs.docker.com/engine/storage/tmpfs/>
<https://fastapi.tiangolo.com/deployment/docker/>
<https://alembic.sqlalchemy.org/en/latest/tutorial.html>
<https://www.postgresql.org/docs/current/queries-order.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | `docker compose up -d --build`, try `/health` and `/courses`, and look for the reason in the log | `/health` is fine and `/courses` is a 500. I can point to `relation "course" does not exist` in the log |
| 2 | Have two commands change the tables at the same time and watch them collide | One says `001 is built` and the other gives an error. I can say why only one gets sent |
| 3 | Take it all down and start again, with a `migrate` service that `api` waits for | Started from nothing, `migrate` stops at `Exited (0)` and `/courses` has three courses. After another `up`, it hasn't made the table again |
| 4 | Write a `002` that will fail. Change the tables first, by themselves, then swap the API. See that the old one's still there, then correct it | While changing the tables fails, `/courses` is still a 200. After the correction, `alembic current` is `002 (head)` |
| 5 | Add a `test` service. Run it on SQLite first, then on a Postgres that's thrown away, and fix the red one | On SQLite both are green. On Postgres one's red and one's green. After one change both are green, and there's no `pytest` in the `api` image |

### Tutor notes and answer key (for the AI only)

**Step 1**

The two to try are `curl http://127.0.0.1:8000/health` and `curl http://127.0.0.1:8000/courses`. For the log, `docker compose logs api`. Have me look from the bottom up for the first line that says what's the matter. If something else is using 8000, change the number to the left of the last colon in `compose.yaml`, and the addresses after that too.

Ask before moving on: `/health` is fine. Does that mean the site is fine?

Listen for: Only that the program's awake. It never went near the database, so it doesn't know there's a table missing.

**Step 2**

At the very start of `upgrade` in `001_courses.py`, add `op.execute("SELECT pg_sleep(2)")` to slow it down by two seconds. They collide without it too, but then it's down to luck. Run `docker compose build` first, then paste these lines in together so that both run at once:

```bash
docker compose run --rm api alembic upgrade head &
docker compose run --rm api alembic upgrade head &
wait
```

The error has `duplicate key value violates unique constraint "pg_type_typname_nsp_index"` in it. Have me guess what that means first. Both are making the same thing, and the slower one finds it's there already.

The essential point: this is what it looks like when you start two copies of the API and each changes the tables as it opens. Normally they're half a second apart and you don't see it.

Ask before moving on: Does the one that crashed leave the table half broken?

Listen for: No. In Postgres this is all in one transaction, and the whole of it goes back. But that copy of the API didn't open either.

Take the `pg_sleep` line out when it's done.

**Step 3**

Before taking it down, look at what would go:

```bash
docker info --format '{{.ID}}'
docker compose ls -a --filter name=signup-boxed
docker compose --dry-run -f compose.yaml -p signup-boxed down -v
```

The ID is the one I wrote down at the start, the path is this folder of mine, and everything the third line lists starts with `signup-boxed`. Only then type the third line again without `--dry-run`. With it, it says `Removed`, but nothing has gone. If one of them is wrong, or there's an error, stop. The `-v` deletes this set's data, and there's nothing worth keeping yet. For checking against: `migrate` goes between `api` and `db`, and the `depends_on` of `api` changes:

```yaml
  # the last lines of api become
    depends_on:
      migrate:
        condition: service_completed_successfully

  migrate:
    build:
      context: .
      target: app
    command: ["alembic", "upgrade", "head"]
    environment: *where
    depends_on:
      db:
        condition: service_healthy
```

`*where` uses the four lines marked `&where` under `api` again, so there's no copying. Hints in order: `docker compose ps -a`, as only `-a` shows the ones that have stopped. `docker compose logs migrate` has `001 is built` in it. After another `up`, there isn't a second one of those.

While I'm there, have me sign up for English once and look at `/courses` again. The order of the list has changed. Make a note of that for step 5.

Ask before moving on: `api` doesn't say it waits for `db`. Could it open too early?

Listen for: No. It waits for `migrate`, and `migrate` waits for `db`, one after the other.

**Step 4**

The new one is `002_teacher.py`, modelled on `001`, with `down_revision = "001"`. In `upgrade`, one line: `op.add_column("course", sa.Column("teacher", sa.String(), nullable=False))`. In `downgrade`, `op.drop_column("course", "teacher")`. Have me guess first what will happen. There are three courses in there already, so it says `contains null values`. It takes two commands. If the first one fails, don't type the second:

```bash
docker compose build && docker compose run --rm migrate
```

```bash
docker compose up -d
```

Try `/courses` straight after it fails. The three courses are still there, because nobody touched the old copy. Then have me think what would have happened with `docker compose up -d --build`. If I want to see it, I can really try it once: the old API has been taken away, the new one is stuck at `Created`, and the address doesn't open. Correct the migration, run `up` again, and it's back.

To correct it, `nullable=True`, or as in the last topic: add it, fill it in, then say it can't be empty. `002` has never succeeded, so I can change this file directly. To see which one it's at: `docker compose run --rm migrate alembic current`.

Ask before moving on: The tables have changed and the API hasn't been swapped yet. In those few seconds, does the old copy break?

Listen for: Not this time. There's one more column it doesn't know, and it takes no notice. Drop a column it's using and it would break, so dropping things comes later, in the next release.

**Step 5**

Add this service first. `profiles` means that an ordinary `up` leaves it at home:

```yaml
  test:
    build:
      context: .
      target: test
    profiles: ["test"]
    environment:
      DATABASE_URL: sqlite:////tmp/test.db
```

To run it: `docker compose run --rm --build test`. Both are green. Ask whether I'd dare to release it. Then on to Postgres. Change `test` to this and add a `test-db` below it:

```yaml
  test:
    build:
      context: .
      target: test
    profiles: ["test"]
    command: ["sh", "-c", "alembic upgrade head && pytest -q -p no:cacheprovider"]
    environment:
      PGHOST: test-db
      PGUSER: postgres
      PGDATABASE: signup_test
      PGPASSWORD: only-for-tests
    depends_on:
      test-db:
        condition: service_healthy

  test-db:
    image: postgres:18
    profiles: ["test"]
    environment:
      POSTGRES_DB: signup_test
      POSTGRES_PASSWORD: only-for-tests
    tmpfs:
      - /var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup_test"]
      interval: 3s
      retries: 20
```

This password may be in the file, because this database has no port open to the outside, there's nothing real in it, and it's gone as soon as it's taken down. The real one's may not.

The red one is `test_order_stays`: `['Maths', 'Coding', 'English']`. Have me remember what I saw in step 3, and then look in `main.py` for the line that didn't say enough. Hints in order: it isn't the test that needs changing. Does the query say what order it wants? `select(Course).order_by(Course.id)`.

One good thing comes with it for free: the migrations have run from the beginning on an empty database, so if one's wrong, it stops before the tests start.

To see what's in the image: `docker compose up -d --build`, then `docker compose exec api pip list`. There's no `pytest`.

Ask before moving on: The first thing the tests do is look at the name of the database. Take that look away, and what's the worst that could happen?

Listen for: One day an environment variable's wrong, it connects to the real database, and the first thing it does is delete every course.

To finish, look first and then delete, as in step 3, with the third line changed to `docker compose --dry-run -f compose.yaml -p signup-boxed --profile test down -v --rmi local`. Without `--profile test`, `test-db` gets left behind. Other topics use the Postgres and Python images, so keep those.

### Quick check answers (for the AI only)

1. Both go to make the same table, one of them fails, and that copy doesn't open. When they're half a second apart nothing happens, so it's very hard to track down.
2. No. It's finished its work, and 0 means nothing went wrong. 1 would be broken.
3. No. The order when you don't ask for one, foreign keys, and changing the same row at the same time are all different.

### Common mistakes (for the AI only)

- `No module named 'main'`: `prepend_sys_path = .` is missing from `alembic.ini`.
- A changed migration still runs the old way: the image hasn't been built again. `docker compose build` first, or add `--build` to `run`.
- `service "migrate" didn't complete successfully: exit 1`: the reason is in `docker compose logs migrate`, not here.
- `condition` says `service_started`: the tables have only begun to change and the API's already open.
- It keeps saying the password's wrong: the password is set the first time the database starts, so changing `.env` does nothing. For practice, look first as in step 3, take it down and start again. A real one has to be changed in the database.
- Changing `test_order_stays` so that it ignores the order, to get it green. Ask first whether the order matters to the parents who read the list.

### Explain it back

A colleague says, “Let the app change the tables itself when it starts. It's so much less trouble.” What do you say? And how do you run database migrations when you deploy?

For the AI only: with one copy it's fine, with two they race. If the change fails, the app doesn't start either. Run migrations as a separate step, once, before the new version starts. If it fails, stop there, and the old version keeps running. That also means each migration has to work with the old code, so columns get dropped in a later release.

### Next

The whole set is packed. Next, pick up a ticket the way you would at work: one new column, all the way through to the API, the tests and the write-up.
