---
name: Change tables with Alembic
line: Three letters changed on the plans, and the box room was gone.
need: Have done “Connect a database with SQLModel”, and have Postgres installed
time: 60 min
out: A record of table changes that runs the same for everyone, and a column renamed without losing one phone number
where: fastapi-signup
checked: 2026-12-31
---
## Explanation

The owner of an old guesthouse gets out the plans, crosses out the “Box” in “Box Room” and writes “Tea” over it. What she wants is a new sign on the door.

Des, the builder, takes the new plans over and checks them against the house. There’s no box room on the plans and there is one in the house. Knock it down. There’s a tea room on the plans and there isn’t one in the house. Build it.

He’s very good. By evening it’s finished. The new tea room is clean and bright, and there’s nothing in it at all.

### It looks at two things

Add a column to the `Room` class and the table in the database doesn’t change with it. `create_all` only looks after one thing. If there’s no such table, it makes one. If the table’s there already, it doesn’t so much as look inside.

Alembic is Des. The classes are the plans and the database is the house. It goes over the two of them, and whatever’s different it writes down in a Python file, called a migration. It only picks up a hammer once you’ve nodded.

```bash
alembic revision --autogenerate -m "rename note"
alembic upgrade head
```

The first line writes the job sheet and touches nothing. The second one does what’s on it. `head` is the newest sheet.

How far it’s got is kept in the database, in a little table called `alembic_version` that usually has a single row. On another computer, or with another database, it’s the same `upgrade head`. However many sheets are missing, it does that many.

### Read the job sheet yourself

Change `note` in `Room` to `remark`, ask for a job sheet, and this is what you get:

```python
def upgrade() -> None:
    op.add_column('room', sa.Column('remark', sqlmodel.sql.sqltypes.AutoString(), nullable=True))
    op.drop_column('room', 'note')
```

Build a new one, then knock down the old one with everything in it.

It isn’t being lazy. All you can see from the plans is that one’s gone and one’s been added. Nothing on them says it’s the same room. You’re the one who has to say so:

```python
def upgrade() -> None:
    op.alter_column('room', 'note', new_column_name='remark')
```

So a better name for this file is a draft. It even has `please adjust` written in it, asking you to.

### When it says there’s nothing to do

There are a few things it can’t see.

You write in the class that a room can’t cost less than 0. That’s Python’s business, and the database knows nothing about it. Do it properly, as a `CHECK` constraint in the database, and Alembic still doesn’t compare it unless it’s told to. The same goes for default values.

Type `alembic check` now and it says `No new upgrade operations detected`. Nothing to do. What it means is, nothing it can see. If you want a constraint, write that line into the migration yourself.

There’s one time it gets things badly wrong, and it’s a frightening one. Forget to hand it your models and what it’s holding is a blank sheet of paper. Compared with a blank sheet, every room in the house is one too many. The job it writes out for itself is to knock down every table you have.

### The place has been open for years

Plenty of projects had tables first and only thought of Alembic later. The first job sheet says “build three rooms”, but the rooms have been there all along, and there are people in them. Do what it says and you walk straight into a wall.

This is what `stamp` is for. It doesn’t build anything. It makes one note in the book: everything up to this sheet counts as done.

Have a good look before you write that, to see that it’s really true. It won’t look for you. You said it was done, and it believes you.

### In an empty house, anything goes

You add a column for the day each guest moved in, and it mustn’t be empty. On your own computer it goes through at once. At the guesthouse it doesn’t. There are seven guests living there already. What goes in that box for them?

There’s nobody in an empty database, so of course nobody objects. That’s why you try a migration on a database with data in it, best of all a copy that’s close to the real one.

When it’s refused, Postgres puts everything back, as if you’d never been. Fix it and run it again.

### Can you go back?

Every sheet has two halves. `upgrade` goes forward and `downgrade` goes back. It sounds very comforting.

Go back over a column you threw away, and the column does come back. It’s empty. The sheet says how to build the room. It never said what was kept in it. For that you need a backup.

### Two people, one drawing each

You add a column, a colleague adds a column, and both sheets follow on from the same one. Put them together, run `upgrade head`, and it stops: `Multiple head revisions are present`. It doesn’t know which of you to listen to.

`alembic merge heads` adds a sheet that joins the two ends. Before you join them, check whether they both touch the same spot.

They did build the box room again in the end. The sign on the door says “Tea Room”. And when Des takes on a job now, he has a question first. Knock it down, or change the sign?

## Topic · Change tables with Alembic

### Before we start

1. Have you done “Connect a database with SQLModel”? When you added a column to the class and the table didn't change, what did you do?
2. How is Postgres installed: Postgres.app, installed yourself on Windows, or Docker?

### Starting code

Everything in the FastAPI list shares one folder, `fastapi-signup`. Go into it and run this. It does no harm if they're installed already:

```bash
uv add sqlmodel "psycopg[binary]" alembic
```

If there's no `fastapi-signup`, do “Connect a database with SQLModel” first.

Next, bring in the database. In this terminal, `source` the `pg.sh` from the SQL list once. It's in `signup-db`, so use the path to wherever you put that. If you use Docker, Python is outside the container and has to be told separately where to look. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, change the 5432 below to that number.

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

Don't send the password to the AI and don't write it in a file. It stays in this terminal. When you're done, run `unset PGPASSWORD` or close the terminal. A new terminal needs these steps again.

Today you make three databases to practise on. Write their names down, because at the end those are the only ones you delete. Make two of them now:

```bash
createdb alembic_old
createdb alembic_new
```

If either says `already exists`, don't use that name and don't delete it. Choose a new one, and change it in `db.py` below as well.

Make a folder called `tables` inside `fastapi-signup`, or another name if there is one already. `cd tables`. Today's files and commands all belong in there.

`models.py`, the plans:

```python
from sqlmodel import Field, SQLModel


class Course(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    seats_left: int


class Signup(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    course_id: int = Field(foreign_key="course.id")
```

`db.py`, which only knows today's three databases:

```python
from sqlalchemy import create_engine

BOOKS = ("alembic_old", "alembic_new", "alembic_copy")


def open_book(name):
    if name not in BOOKS:
        raise SystemExit(f"I only know {', '.join(BOOKS)}. Not touching {name}")
    # Only the database name goes in the address. The host, user and password come from the PG environment variables.
    return create_engine(f"postgresql+psycopg:///{name}")
```

`old_way.py`, which plays a project that's been in use for six months and has always relied on `create_all`:

```python
from sqlmodel import Session, SQLModel, select

from db import open_book
from models import Course, Signup

engine = open_book("alembic_old")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    if session.exec(select(Course)).first() is None:
        session.add_all([Course(name="English", seats_left=3), Course(name="Maths", seats_left=0)])
        session.flush()
        session.add_all([Signup(name="Lin", course_id=1), Signup(name="Nadia", course_id=2)])
        session.commit()
    for signup in session.exec(select(Signup).order_by(Signup.id)):
        print(signup.model_dump())
```

`look.py`, to see what's in a database:

```python
import sys

from sqlalchemy import inspect, text

from db import open_book

name = sys.argv[1]
with open_book(name).connect() as conn:
    tables = inspect(conn).get_table_names()
    print(name, "has", ", ".join(tables) or "nothing in it")
    if "alembic_version" in tables:
        print("Noted up to", conn.execute(text("SELECT version_num FROM alembic_version")).scalars().all())
    if "signup" in tables:
        for row in conn.execute(text("SELECT * FROM signup ORDER BY id")).mappings():
            print(dict(row))
```

Run `uv run python old_way.py` and you'll see Lin and Nadia. Then run `uv run python look.py alembic_new`, and it says there's nothing in it. That's right. One is in use and one is empty, like the one a new colleague has just made.

If it can't connect, or it wants a password, one of the variables starting with `PG` above isn't set properly.

### Quick checks

1. (Step 2) The tables were made long ago, and the first migration says to make them. What do you do?
2. (Step 4) You add a column that can't be empty to a table with data in it, just like that. What happens?
3. (Step 5) In the class you change `phone` to `mobile`. What will the migration it writes for you do?

### Goals

- Bring a project that relies on `create_all` over to Alembic without touching the data it has.
- Change a class, get a migration written, read it, correct it, and only then run it.
- Say what an automatic migration misses, and where it would lose data.

### Leave out

Renaming without stopping, spread over several releases (that's in “Change tables with migrations”), tables with millions of rows, where in a release migrations run, and changing tables in SQLite.

### References

<https://alembic.sqlalchemy.org/en/latest/tutorial.html>
<https://alembic.sqlalchemy.org/en/latest/autogenerate.html>
<https://alembic.sqlalchemy.org/en/latest/cookbook.html>
<https://alembic.sqlalchemy.org/en/latest/branches.html>
<https://fastapi.tiangolo.com/tutorial/sql-databases/>
<https://www.postgresql.org/docs/current/sql-altertable.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a `phone` column to `Signup`, which may be empty, and run `old_way.py` again. Read the error, then take the column out for now | I've seen `column signup.phone does not exist`, and I can say why `create_all` didn't help |
| 2 | Set up Alembic and write the first migration against the empty `alembic_new`. Run it there. In `alembic_old` only make the note, don't run it | `alembic check` says `No new upgrade operations detected` for both databases, and Lin and Nadia are still there |
| 3 | Put `phone` back, write the second migration, read it and run it on both. Then fill in a number for each of the two people | `look.py` shows both databases noted up to the same one, and both people in `alembic_old` have a number |
| 4 | Add a `signed_on` column, a date that can't be empty. Run the draft as it is on both databases, then correct it | The empty one goes through. The one with people says `contains null values` and nothing is left behind. After the correction both go through, and both people have a date |
| 5 | Rename `phone` to `mobile`. Run the draft on a copy first and see where the numbers go. Correct it, then run it on the other two | In the copy the numbers are gone, and going back doesn't bring them back. In `alembic_old` both numbers are in the `mobile` column |

### Tutor notes and answer key (for the AI only)

If I've changed the database names, change them in the commands below too. Whatever comes after `-x book=` is the database being changed this time. Every command has `uv run` in front.

**Step 1**

It takes one line: `phone: str | None = None`. The last line of the error is the useful one, and the long piece above it can be skipped. `create_all` sees that there's a `signup` table and walks on. It doesn't compare what columns are in it.

Ask before moving on: When you're practising, you can delete the whole database and build it again. Why not this time?

Listen for: There are people in it. Delete it and build it again, and Lin and Nadia are gone.

Make sure I take the `phone` line out after looking. Otherwise the first migration won't match the old database.

**Step 2**

`uv run alembic init migrations` makes a `migrations` folder and an `alembic.ini`. Replace the whole of `migrations/env.py` with this:

```python
from logging.config import fileConfig

from alembic import context
from sqlmodel import SQLModel

import models  # noqa: F401  Without this line it thinks the plans are blank
from db import open_book

fileConfig(context.config.config_file_name)

# Every command says which database to change: alembic -x book=alembic_new upgrade head
book = context.get_x_argument(as_dictionary=True).get("book")
if book is None:
    raise SystemExit("Say which database with -x book=name. I'm not guessing")

with open_book(book).connect() as connection:
    context.configure(connection=connection, target_metadata=SQLModel.metadata)
    with context.begin_transaction():
        context.run_migrations()
```

Then `migrations/script.py.mako`, which every migration is modelled on. Under `import sqlalchemy as sa`, add a line `import sqlmodel`. Without it, running a migration says `name 'sqlmodel' is not defined`. Write the first one and run it:

```bash
uv run alembic -x book=alembic_new revision --autogenerate -m "first tables"
uv run alembic -x book=alembic_new upgrade head
```

The string of `INFO` lines is it talking to itself. Look at `Detected`, `Running upgrade` and the last line. Have me open the file in `migrations/versions` and say which two tables `upgrade` makes and what `downgrade` would do.

Now the old one. First see that the tables and columns `look.py alembic_old` shows are the same as in the first migration. Then `uv run alembic -x book=alembic_old stamp head`, and then `check`. To see what happens without the note, I can run `upgrade head` on it once beforehand. It says the table exists already, and nothing is changed.

The essential points: `stamp` doesn't make tables and doesn't check anything, it only makes a note, so `check` has to come straight after it. And once a real project has been brought over, the `create_all` that ran when the doors opened has to go. From then on only migrations look after the tables.

Ask before moving on: Why write the first one against the empty database? What would you get against `alembic_old`?

Listen for: Against the old one, the plans and the house match, so what gets written is empty. A new colleague would run it and not have a single table.

**Step 3**

Have me run `check` first. It says there's something to change and lists what. `revision --autogenerate -m "add phone"` can be written against either database, as they're the same now. Read it when it's written, then `upgrade head` on both. To fill in the numbers:

```bash
psql -d alembic_old -c "UPDATE signup SET phone = '0400 000 00' || id"
```

The essential point: the class and the migration go in the same commit. Leave one out and a colleague's copy won't match.

Ask before moving on: Run `upgrade head` on `alembic_old` once more. Does it add another column?

Listen for: No. It looks at `alembic_version`, sees it's at the newest one already, and does nothing.

**Step 4**

In the class, `signed_on: date`, with `from datetime import date` at the very top. Run `alembic_new` first. When it goes through, ask whether I'd dare to release it now. Then run `alembic_old`. After it fails, `look.py alembic_old` first: that column isn't there, and it's still noted up to the last one.

Before correcting it, take the empty one back a step with `uv run alembic -x book=alembic_new downgrade -1`. What it ran was the old version. Change `upgrade` to three statements:

```python
    op.add_column('signup', sa.Column('signed_on', sa.Date(), nullable=True))
    op.execute("UPDATE signup SET signed_on = '2026-12-01' WHERE signed_on IS NULL")
    op.alter_column('signup', 'signed_on', nullable=False)
```

The essential points: this file has only run on my own computer, so it may be changed. Once a colleague has run it, leave it alone and write a new one. And `2026-12-01` is made up for practice. For real, I'd have to go and ask which day those people signed up.

Ask before moving on: Leave out the third statement and it runs on both databases. How would you find out?

Listen for: `alembic check`. The class says it can't be empty and the table says it can, so it reports something still to change.

**Step 5**

In the class, change `phone` to `mobile` and write a migration called `rename phone to mobile`. Have me read it and say what those two lines will do before going on. Make the copy with `createdb -T alembic_old alembic_copy`. If it says other users are connected, close any `psql` that's still open and try again.

Run the draft on `alembic_copy` only: `upgrade head`, `look.py`, then `downgrade -1`, `look.py`. When I can say why the numbers didn't come back, correct the draft. Both halves need it:

```python
def upgrade() -> None:
    op.alter_column('signup', 'phone', new_column_name='mobile')


def downgrade() -> None:
    op.alter_column('signup', 'mobile', new_column_name='phone')
```

Then run it on `alembic_new`, then on `alembic_old`, and `check` both. The copy can be left as it is.

Ask before moving on: For practice, one line did the renaming. Can you do that while the site is open?

Listen for: The moment it's renamed, the old program that's still running looks for `phone` and gives errors. If the site can stop for a few minutes, stop it. If it can't, add the new one first, write to both, and take the old one down once everything's been moved.

To finish, delete the three names written down at the start. Check them once more, then `dropdb` them one at a time. If I'm not sure one of them was made today, keep it. The `tables` folder can stay for reading later.

### Quick check answers (for the AI only)

1. See first that the tables match the first migration, then make a note with `stamp` without really running it.
2. There's no value for the rows that are there already, so Postgres refuses. Let it be empty first, fill it in, then say it can't be empty.
3. Add an empty `mobile` column, then throw `phone` away, numbers and all. I have to change it into a rename myself.

### Common mistakes (for the AI only)

- The migration wants to drop every table: `env.py` is missing `import models`. Don't run it. Delete the file, add the line and write it again.
- The migration is empty: the class wasn't saved, or it was the `models.py` in some other folder that got changed.
- `Target database is not up to date`: the last migration hasn't been run. `upgrade head` first, then write the new one.
- `Say which database with -x book=name`: the command doesn't say which database to change. `unrecognized arguments: -x`: it does, but too late. It goes before words like `upgrade` and `revision`.
- `check` finds nothing to change, so I take it that everything's the same. With these settings it doesn't compare `CHECK` constraints or default values.
- Two people's migrations come together and it says `Multiple head revisions are present`: read both, then join them with `alembic merge heads`.
- Changing a table by hand in `psql` while I'm there. The next `check` won't match, and nobody knows who did it.

### Explain it back

A colleague says, “The migration was generated, there's no need to read it. Just merge it.” What do you say? And how do you add a required column to a table that already has data?

For the AI only: show them the rename. What was generated adds a column and drops a column, and the numbers would be gone. It doesn't see constraints or default values either. Reading it takes a minute, and then it runs once on a copy with data in it. For the required column: add it so that it may be empty, fill in the old rows, then set it to NOT NULL, all in one migration. An empty database accepts almost anything, so test on a copy with realistic data. For a huge table, split those steps up.

### Next

The tables can change now, but everything on your computer still gets started one thing at a time. Next, put the API and Postgres into Docker and start them with one command.
