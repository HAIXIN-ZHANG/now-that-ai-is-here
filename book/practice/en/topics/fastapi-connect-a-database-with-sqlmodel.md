---
name: Connect a database with SQLModel
line: You saved the file, and everybody who’d signed up was gone.
need: A POST endpoint of your own, and having used Depends with `yield`
time: 50 min
out: Courses and signups that are still there after a restart, and a last place that only one person can have
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

The watch repairer on the corner has a very good memory. Whose watch it is, what’s wrong with it, which day they’re coming back, it’s all in his head. In thirty years he hasn’t written down a word.

Last week he had a cold and slept for two days. When he opened up again there were twenty-odd watches lying in the cabinet. He looked at the watches, and the watches looked at him.

A list in a program has that sort of memory. While it’s running it remembers everything. Restart it and it starts life over again.

### Out of your head and into the book

The book is a database. The least trouble of them all is SQLite, where the whole database is a file on your computer. There’s nothing to install and nobody has to keep it running.

To write in a database you speak SQL. In Python you don’t have to write it yourself. Leave it to SQLModel. You write a class and it does the translating. It’s by the same author as FastAPI, so the way it’s written will look familiar.

First `uv add sqlmodel`, then save this as `watches.py`:

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlmodel import Field, Session, SQLModel, create_engine, select

engine = create_engine("sqlite:///shop.db")


class Watch(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    owner: str
    problem: str


def open_shop():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]

app = FastAPI(dependencies=[Depends(open_shop, scope="lifespan")])


@app.post("/watches", status_code=201)
def take_in(owner: str, problem: str, session: Db):
    watch = Watch(owner=owner, problem=problem)
    session.add(watch)
    session.commit()
    session.refresh(watch)
    return watch


@app.get("/watches")
def find_watches(owner: str, session: Db):
    return session.exec(select(Watch).where(Watch.owner == owner)).all()
```

`table=True` says this class matches a table in the book. One `Watch` object is one row in it. You don’t fill in the `id`. The database numbers it when it’s stored, which is why it may be `None`.

`engine` knows where the book is kept, and a program needs only one. `open_shop` runs once, when the doors open. It looks to see whether the table’s there and makes it if it isn’t.

To find watches, use `select(Watch)`, with `.where(…)` to say which rows. `Watch.owner == owner` looks as if it’s comparing two values. Really it’s putting together a piece of SQL, and the comparing is left to the database.

Take in a watch, shut the program down and open it again. It’s still there. He can catch cold whenever he likes.

### Pencil and pen

A `Session` is opening the book to do one job. Each request opens it once and shuts it when it’s done, so it’s a dependency with `yield`.

The three lines in the middle have to stay in order:

- `add`: written in pencil.
- `commit`: gone over in pen. It only counts from here.
- `refresh`: read it back once more. What number did it get? This is when you can see.

Leaving out `commit` is the infuriating one. The endpoint answers 201 as usual, there’s nothing in the book, and `id` is `null`. Leaving out `refresh` is odd too. It was stored all right, but what you hand back is a pair of empty curly brackets. After a `commit`, the object in your hand considers itself out of date and waits to be read again.

Pencil has its good side. If one job changes two places, and something goes wrong after the first, there’s been no `commit`. Shut the book and it’s as if neither was ever written.

### The counter and the book each have their own form

`Watch` is a model as well, so can you use it directly to take what customers hand in? It runs, but it isn’t a good idea.

A class with `table=True` doesn’t check the values you give it. Write 99 for the number of people and it accepts that. And if the form a customer hands in has an `id` on it, you wouldn’t want to go by that either.

So it’s still two classes. One takes the form and minds the rules, and one matches the table and does the storing. It looks a bit repetitive, but they never promised the same thing in the first place.

### The last battery

The shop has taken on an apprentice, and the two of them each look after a counter. There’s one battery left in the drawer.

He has a look. There is one. The apprentice has a look. There is one. They both nod, and both customers pay.

Nobody told a lie. What went wrong is the little gap between looking and taking.

Endpoints are the same. First you read that there’s 1 left and decide that’s enough, then you write back 0. If two requests come close enough together, both of them read 1. Clicking about by yourself, you’ll never see it. Open a popular course for signups and it’ll be there within the first second.

The answer is not to split it in two. Write “take one, if there’s enough” as one sentence and give the whole thing to the database:

```sql
UPDATE battery SET left_over = left_over - 1
WHERE id = 1 AND left_over >= 1;
```

When people change the same row, the database lets only one at a time do it. By the time it’s the second person’s turn, the condition isn’t true any more, and 0 rows are changed. 0 rows means they didn’t get it.

### When to move to a bigger book

SQLite lets only one person write at a time. For yourself or a small tool that’s plenty. With more people, or when the program has to run on several machines, change to something like Postgres. It runs by itself, and anybody can connect to it.

You hardly have to touch the code. What changes is the address in `create_engine`. But the two books have different tempers. If a signup points at a course that doesn’t exist, SQLite normally says nothing, and Postgres refuses on the spot. So whichever one you really use, test with that one.

There’s another thing SQLModel doesn’t look after. If the table’s been made and you add a column to the class, it won’t go and change the old table. For practice, delete it and make it again. When there’s something real in it, you use a tool made for changing tables, and the usual one is Alembic.

He did buy a book in the end. On the first page it says: write it down first, then mend it.

## Topic · Connect a database with SQLModel

### Before we start

1. Have you used a database before? Have you written SQL, or only clicked around in a program?
2. Do you still have the `fastapi-signup` folder? Is Postgres installed on this computer? It's fine if it isn't, as the first three steps don't need it.

### Starting code

Everything in the FastAPI list shares one folder, `fastapi-signup`, and the `main.py` in it grows step by step. Type `uv --version` first. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again.

If you already have `fastapi-signup`, go into it and run `uv add "fastapi[standard]"`. It does no harm if it's installed already. If you don't have the folder, go to wherever you keep your practice work, not inside another project, and run this:

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12" &&
uv add "fastapi[standard]"
```

If your computer doesn't have Python 3.12 or later, uv downloads one itself. If the terminal says `File exists`, there's already a `fastapi-signup` here. The commands after that didn't run and nothing inside was touched. Look at what's in it with `ls fastapi-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change `fastapi-signup` in both places above.

Open the folder in VS Code and install one more thing:

```bash
uv add sqlmodel
```

This time use a separate file and leave `main.py` alone. Save this as `school.py`:

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "seats_left": 3},
    {"id": 2, "name": "Maths", "seats_left": 0},
    {"id": 3, "name": "Coding", "seats_left": 1},
]
signups = []


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


@app.get("/courses")
def list_courses():
    return courses


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    for course in courses:
        if course["id"] == signup.course_id:
            break
    else:
        raise HTTPException(status_code=404, detail="No such course")
    if signup.people > course["seats_left"]:
        raise HTTPException(status_code=409, detail=f"Not enough places, {course['seats_left']} left")
    course["seats_left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved
```

Run `uv run fastapi dev school.py`, leave it running and try things at `http://127.0.0.1:8000/docs`.

Step 3 needs this. Save it as `rush.py` now. It has two people go for the last place in Coding at the same moment:

```python
import json
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

URL = "http://127.0.0.1:8000/signups"


def sign_up(name):
    body = json.dumps({"name": name, "course_id": 3, "people": 1}).encode()
    try:
        with urlopen(Request(URL, body, {"Content-Type": "application/json"})) as answer:
            print(name, answer.status)
    except HTTPError as error:
        print(name, error.code, json.load(error).get("detail"))


for name in ["Lin", "Nadia"]:
    Thread(target=sign_up, args=[name]).start()
```

### Quick checks

1. (Step 1) You've done `session.add(…)` and no `commit`. Is it in the database?
2. (Step 2) Why not use the `table=True` class directly to take the signup somebody sends?
3. (Step 3) Look up how many are left, and take one if there's enough. Two people come at the same time. What goes wrong?

### Goals

- Describe a table with a class, then read, write and find by a condition.
- Use one `Session` for each request, and say what `add`, `commit` and `refresh` each do.
- Make “take it if there's enough” and “write the name down” succeed together or fail together.

### Leave out

SQL itself (it has its own list of topics), `Relationship` and joins, changing tables that already hold data (Alembic), async database connections and tuning a connection pool.

### References

<https://fastapi.tiangolo.com/tutorial/sql-databases/>
<https://sqlmodel.tiangolo.com/tutorial/create-db-and-table/>
<https://sqlmodel.tiangolo.com/tutorial/fastapi/multiple-models/>
<https://www.sqlite.org/foreignkeys.html>
<https://www.postgresql.org/docs/current/transaction-iso.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Move the courses into a database. Write a `Course` table and an `engine`, make the table and put in the three courses when the doors open, and write `get_session`. `/courses` and signing up both use it. Leave the signups in the list for now | There's a `signups.db` in the folder, and the terminal shows `CREATE TABLE course`. Sign 1 person up for Coding and save so it restarts. Coding still has 0, and `/signups` is empty |
| 2 | Write a `Signup` table as well and move the signups in. Leave `SignupIn`, which takes the form, as it is | The signups are still there after a restart. Put `"id": 77` in what you send, and the id that's stored isn't 77. Signing up for course `9` is a 404 |
| 3 | Sleep 0.5 seconds between “is there enough” and “take the places”, and run `uv run rush.py`. See what went wrong, then change it to take them in one sentence | Before, both are 201. Coding has 0 left and there are two people in the list. After, one 201 and one 409, with one person in the list |
| 4 | Optional, if you have Postgres: change only the address, not the code, and rush again | The data has gone into Postgres. It's still one 201 and one 409 |

### Tutor notes and answer key (for the AI only)

From step 1 to step 3, to start over, stop the server, delete `signups.db` and start again. It only holds practice data. Before deleting it, have me look and make sure it's the one in this folder.

**Step 1**

Have me sign 1 person up for Coding first, add an empty line somewhere, save, and look at `/courses`. The places are back and the people are gone. The essential point: one class for one table, one object for one row. One `engine` for the program and one `Session` for each request. `add` is what you mean to do, and it only counts after `commit`. If I've never written it, show me the watch repairs from the explanation first. Don't give me the one for courses.

Hints in order: `engine = create_engine("sqlite:///signups.db", echo=True)`. `echo=True` prints the SQL it has translated, so have me find `CREATE TABLE`. In `prepare`, first `SQLModel.metadata.create_all(engine)`, then see whether `session.exec(select(Course)).first()` is `None`. Only if it is, put in the three courses, or every restart adds three more. Hang it on `FastAPI(dependencies=[Depends(prepare, scope="lifespan")])` so that it runs once when the doors open. To find one row use `session.get(Course, the_id)`, which is `None` if there isn't one. For all of them, `session.exec(select(Course).order_by(Course.id)).all()`. SQLModel's `Field` comes from `sqlmodel`, not the one from `pydantic`. Either will do for the `Field(ge=1, le=4)` in `SignupIn`. `course.seats_left -= signup.people` can stay as it is, with `session.commit()` after it.

Ask before moving on: Coding still has 0 and the list of signups is empty. If a real site stopped at this moment, what sort of phone call would you get?

Listen for: Somebody says they signed up, and there's no trace of them here. But there really is one place fewer. Half's in the book and half's in somebody's head, which is harder to put right than losing the lot.

**Step 2**

Give the request only, not how to write it. The essential point: `course_id: int = Field(foreign_key="course.id")` says this number has to exist in the courses table. `course` is the table's name. SQLModel turns the class name into lower case. Hints in order: `saved = Signup(**signup.model_dump())`. Take the places and `session.add(saved)` with the same `session`, and `commit` only once at the end, so that both succeed together. After `commit`, `session.refresh(saved)`, then hand it back.

When it's done, have me comment out the `refresh` line, sign up once and see `{}`. Then comment out `commit` too and see a 201 with `"id": null` and nothing in the list. Then put both back. If I want to add a column to the class, I'll see `no such column`. The old table doesn't change by itself. For practice, delete `signups.db` and start again.

Ask before moving on: The places have been taken, then something goes wrong while storing the signup. Do the places come back?

Listen for: Yes. There was no `commit`, so when the `Session` closes it's as if neither was written.

**Step 3**

Have me guess what each of the two people gets before running it. The essential point: what's wrong is that looking and taking are two steps. The 0.5 seconds of sleep only makes it happen every time. Take that line out and the trouble's still there, it just turns up rarely. A lock in Python won't do. When you run two programs later on, each has its own lock.

Hints in order: `update` comes from `sqlmodel`: `update(Course).where(first_condition, second_condition).values(seats_left=Course.seats_left - signup.people)`. The two conditions are that it's this course, and that `Course.seats_left >= signup.people`. `session.exec(that_statement).rowcount` is how many rows were changed. 0 means you didn't get it, so raise a 409. To say correctly how many are left, read it again with `session.refresh(course)` before raising, because the one in your hand is old. After changing it, leave the sleep in and rush once more. Only then does it count. Delete the sleep once it has passed.

Ask before moving on: Why not `UPDATE` first and add it back if it goes below zero?

Listen for: Somebody else would see the -1 in between and act on it. And if the program broke off before adding it back, it would stay at -1.

**Step 4**

If there's no Postgres on the computer, skip this step and write that on the progress card. Don't install it now. The first topic in the SQL list goes through installing it later.

If I have Postgres.app, or installed it myself on Windows: have it running, open a new terminal in `fastapi-signup`, and `source` `pg.sh` once as in the SQL list. Before making a database, see where it would go. Type `env | cut -d= -f1 | grep -E '^PG(HOSTADDR|SERVICE)'` and `unset` whatever it prints. Then type `psql -c '\conninfo'`. The address should be `localhost`, and the port the one my own Postgres uses, normally `5432`. If it's wrong or can't connect, stop and don't make anything. If it's right, run this. Use a new name and don't touch a database that's already there:

```bash
uv add "psycopg[binary]" &&
createdb fastapi_signup &&
export PGDATABASE=fastapi_signup
```

If it says `already exists`, don't use that name, whether or not it's mine. Choose a new one, change it in both places above and run the whole piece again.

If I use Docker: have the container running, and `source` that same `pg.sh` first. The database is made inside the container, so the place to look is `docker port signup-pg`. To the right of the arrow it should say `127.0.0.1:5432`. If it does, run the piece above. If the port's a different one, also type `export PGPORT=that-number` below. Then in this terminal type `export PGHOST=localhost PGUSER=postgres`, type the password with `read -rs PGPASSWORD`, and then `export PGPASSWORD`. Don't send the password to the AI and don't write it in the code.

Either way, before starting the server, use Python to see where it has connected:

```bash
uv run python -c 'import psycopg; c = psycopg.connect(); print(c.info.host, c.info.port, c.info.dbname, "tables in here:", len(c.execute("SELECT 1 FROM pg_tables WHERE schemaname = current_schema()").fetchall()))'
```

Only go on if the address and port are the ones I just looked at, the name is the database that was just made, and there are 0 tables in it. If it can't connect, any of those is wrong or there are tables already, stop. There may be more than one Postgres on the computer, with `createdb` going into one and Python connecting to another. When it's all right, start it in the same terminal:

```bash
SIGNUPS_DB=postgresql+psycopg:// uv run fastapi dev school.py
```

The essential point: there's nothing in the address, so `psycopg` looks at the environment variables `PGHOST`, `PGDATABASE` and `PGPASSWORD`. Only one line of the code changes: `create_engine(os.environ.get("SIGNUPS_DB", "sqlite:///signups.db"), echo=True)`. Another: wherever you list signups there has to be an `order_by`. Without it, in Postgres a row that's been changed often moves to the end, and SQLite doesn't show that. Stop the other server before the rush, as both want 8000.

Ask before moving on: Every test passes on SQLite. Can you go to Postgres with an easy mind?

Listen for: No. Foreign keys, the order when you don't ask for one, and the rules for writing at the same time are all different. Test with whichever one you'll go live with.

Here's `create_signup` when it's done. It's for checking against if I'm stuck, so don't give it to me at the start:

```python
@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn, session: Db):
    course = session.get(Course, signup.course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="No such course")
    time.sleep(0.5)
    take = (
        update(Course)
        .where(Course.id == signup.course_id, Course.seats_left >= signup.people)
        .values(seats_left=Course.seats_left - signup.people)
    )
    if session.exec(take).rowcount == 0:
        session.refresh(course)
        raise HTTPException(status_code=409, detail=f"Not enough places, {course.seats_left} left")
    saved = Signup(**signup.model_dump())
    session.add(saved)
    session.commit()
    session.refresh(saved)
    return saved
```

### Quick check answers (for the AI only)

1. No. When the request ends, what was in pencil is rubbed out, and the endpoint may well answer 201 all the same.
2. It doesn't check values, and the other side could write in things that aren't theirs to decide, like the `id`.
3. Both read that there's 1 left and both get signed up. One place has been sold twice.

### Common mistakes (for the AI only)

- A 201, and when you look again it isn't there: `commit` is missing. What comes back is `{}`: `refresh` is missing.
- `no such column`: the class changed and the old table didn't. For practice, delete `signups.db` and start again.
- Three courses turn into six: they're put in each time the doors open. Look first to see whether there are any.
- Forgetting `table=True`. `create_all` doesn't make the table, and the error only comes when you look something up.
- `Address already in use`: another server's still running.
- Committing `signups.db` to Git. Add it to `.gitignore`. It has other people's names in it.

### Explain it back

Two people have signed up for the last place at the same time. How do you explain it to a colleague, and how do you fix it? Why use one session per request?

For the AI only: looking and taking are two steps, and both requests found 1 left before either had taken it. Change it to one `UPDATE` with a condition, which takes it only if there's enough, and answer 409 when 0 rows change. Writing the name and taking the place go in the same `commit`. A session is one unit of work. With one per request, the changes in that request are saved together or not at all, and one person's half-finished work never gets into another's. A dependency with yield opens it and always closes it.

### Next

Sign in: get the current user. There's a list of names now, so you need to know who's come through the door.
