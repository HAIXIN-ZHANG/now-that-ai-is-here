---
name: Load the files into Postgres: run it twice, still one copy
line: You can’t tell whether it worked just now. So you run it again.
need: Have done “A messy file: read it as it is first”, can write `CREATE TABLE`, and know what a transaction is
time: 60 min
out: A loading script that doesn’t mind where it breaks, and that you can run again at any time
where: python-practice
checked: 2026-12-31
---
## Explanation

They’re two streets away when she asks whether he turned the gas off.

He thinks about it and says yes. Another street, and he says, I’m fairly sure.

The car turns round. He runs upstairs and opens the door, and the gas is off. He still puts his hand out and gives the knob another turn, towards off.

Turning it twice is the same as turning it once. That’s what’s so good about it.

### What happens if you do it again?

Loading the files you’ve been sent into a database every day is about as ordinary as work gets, and sooner or later it’ll break. The network drops, the laptop gets shut, there’s one bad row in the third file. Afterwards nobody can say how much of it went in. The most natural thing to do is run it again.

Then it matters whether this is something you can do again. The gas is. A light switch isn’t. Press it twice and the light’s back on.

Adding rows to a table is like the switch. Every time it runs, there’s one more copy. The files that had already gone in are now in there twice, and there’s twice as much money. There’s no error. Every row’s real. There are just two of each.

The word for something you can safely do again is idempotent, and it comes up in interviews. What it means is very homely. Do it once or do it five times, and it ends up the same.

### Swap it, don’t add to it

The least trouble is to replace the whole lot every time. First delete what this file put in last time, then put it in again.

For that, each row has to remember which file it came from. If it doesn’t, you won’t know which ones to delete.

Try it with a book of recipes. Python comes with a very small database, `sqlite3`, and it’s just right for looking at this, with no need to connect to Postgres:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE dishes (book text, dish text)")
page = [("Nan's notebook", "Lamb roast"), ("Nan's notebook", "Rice pudding")]


def add():
    with db:
        db.executemany("INSERT INTO dishes VALUES (?, ?)", page)


def replace(break_halfway=False):
    with db:
        db.execute("DELETE FROM dishes WHERE book = ?", ["Nan's notebook"])
        if break_halfway:
            raise RuntimeError("The power went off.")
        db.executemany("INSERT INTO dishes VALUES (?, ?)", page)


def count():
    return db.execute("SELECT count(*) FROM dishes").fetchone()[0]


add()
add()
print("Added twice:", count())
replace()
replace()
print("Replaced twice:", count())
try:
    replace(break_halfway=True)
except RuntimeError as error:
    print(error, "Still there:", count())
```

It prints:

```text
Added twice: 4
Replaced twice: 2
The power went off. Still there: 2
```

Look at that last line a second time. It broke in the worst possible place, with the old ones deleted and the new ones not in yet. Without `with db`, Nan’s notebook would be empty.

`with db` wraps the lines inside it into one piece of work, called a transaction. Only when all of it has worked does it count. If something goes wrong in the middle, it’s as if it had never started. The deleting and the putting in have to be in the same one.

### How much do you swap at once?

Choose a size that fits. One file at a time is the easiest to follow. If January’s file is sent again, January’s copy gets replaced. If the numbers come from an API every day and there are no files, do it by the day. You can also empty the whole table and start over, and that’s safe to do again too. For a small table it’s very handy. A big one takes a while, and anybody looking at the report just then sees nothing in it.

There’s another way, which goes row by row and matches the numbers. If that number’s there, change it, and if it isn’t, add it. In Postgres that’s `ON CONFLICT`. You can run that again as well, but there’s one thing it can’t deal with. If a row was taken out of the file, it doesn’t know, and the old one stays.

### Put it in as it is, tidy it afterwards

In the first table you load into, you don’t change a word, and everything’s stored as text. Tidying is the next job. You do it inside the database and put the result in another table.

It looks wasteful to keep it twice. But one day you’ll find that a rule was wrong and eight hundred dollars went in as eighty, and you have to go back and do it over. Then the original’s right there, and you don’t have to ask anybody for the file again.

While you’re at it, note two more things: which line of which file it was, and when it went in. When somebody asks where a number came from, you can take them all the way back to that line.

### When it’s in, count it

There should be as many rows in the table as there are in the file. It takes one `count(*)`. If it doesn’t match, have it stop there and go no further.

He comes downstairs and gets back in the car. Off? she says. Off, he says. Two streets later she says, and the door?

## Topic · Load the files into Postgres: run it twice, still one copy

### Before we start

1. Can you say what a transaction is? If you're not sure, go to “Transactions: all of it or none of it” first.
2. Have you written a script that runs every day? Has it ever broken, and how did you make up for it?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **There are twice as many signups for January**
> `load.py` puts the files in `inbox` into the database every morning. Yesterday it broke when it got to March, and somebody ran it again. Now there are two copies of January and February.
> Done means: it's the same however many times it runs. If it breaks in the middle, the database looks the way it did before. For every row we can say which file and which line it came from.

The names and the money are made up.

### Starting code

You need two things: the Python practice folder, and the Postgres you installed in the SQL list. If you haven't installed that yet, do “Install Postgres and connect” first.

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Then see whether any names are taken: `ls inbox load.py load_again.py test_load.py`. You want `No such file` for all of them. If you already have one, give the new one another name and change it further down too.

Install the packages. This needs the internet, and it does no harm if they're installed already:

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

And the package that connects to Postgres, called psycopg:

```bash
uv add "psycopg[binary]"
```

Run this in `python-practice`. If `signup-db` isn't next door, use the path to wherever you put it:

```bash
source ../signup-db/pg.sh
```

Type `psql -Atc 'SELECT current_database()'`. If it says `signup`, or the other name you chose back then, you're through. If it's any other name, stop. You mustn't make tables in somebody else's database. psycopg reads environment variables such as `PGHOST` and `PGDATABASE` by itself, so there's no address in the code, and certainly no password. A new terminal needs `source` again.

If you took the Docker way, `pg.sh` only looks after the `psql` inside the container. Python is outside and has to be told separately. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, use that number below:

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

Today's tables get a compartment of their own, called `lesson_load`:

```bash
psql -c 'CREATE SCHEMA lesson_load'
```

If it says `already exists` and you remember making it for this topic, carry on with it. If you don't remember, choose another name and change it in the code below too.

Open `python-practice` in VS Code and make a folder `inbox` with three files in it. **Copy them as they are, and don't tell me yet what's wrong with them.** `inbox/2026-01.csv`:

```text
id,name,subject,fee
00101,Lin,English,480
00102,Nadia,Maths,520
```

`inbox/2026-02.csv`:

```text
id,name,subject,fee
00201,Joe,Coding,1200
```

`inbox/2026-03.csv`:

```text
id,name,subject,fee
00301,Priya,English,480
00302,Theo,Maths,520,cash
```

`load.py`, written by a colleague. Don't change it yet:

```python
import csv
from pathlib import Path

import psycopg

with psycopg.connect(autocommit=True) as db:
    db.execute("CREATE TABLE IF NOT EXISTS lesson_load.signups (id text, student text, subject text, fee text)")
    for path in sorted(Path("inbox").glob("*.csv")):
        with path.open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.reader(file))[1:]
        for row in rows:
            db.execute("INSERT INTO lesson_load.signups VALUES (%s, %s, %s, %s)", row)
        print(path.name, "loaded")
```

Run it with `uv run python load.py`.

### Quick checks

1. (Step 1) It breaks halfway, and you run it again from the beginning. What happens to what had already gone in?
2. (Step 2) You've written the delete and the insert, each in a transaction of its own. It breaks right after the delete. Are the old rows still there?
3. (Step 3) You use `ON CONFLICT` to update by number. In the file that's sent again, one row's number has changed from 07 to 08. How many rows are there in the database?

### Goals

- Say whether a script can be run again safely, and which line is the trouble.
- Replace a whole file at once, with the delete and the insert in one transaction.
- Note where every row came from, and check the number of rows after loading.

### Leave out

Loading millions of rows quickly, running it every day on a timer, several people running it at once, where to download files from, and how to look after passwords.

### References

<https://www.psycopg.org/psycopg3/docs/basic/transactions.html>
<https://www.psycopg.org/psycopg3/docs/basic/copy.html>
<https://www.psycopg.org/psycopg3/docs/basic/params.html>
<https://www.postgresql.org/docs/current/sql-copy.html>
<https://www.postgresql.org/docs/current/sql-insert.html>
<https://docs.python.org/3/library/csv.html>
<https://docs.python.org/3/library/sqlite3.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `load.py` twice and see where it breaks. Count the rows for each signup number with one line of SQL | It stops at March both times. January, February and the first row of March are each there twice |
| 2 | Make `load_again.py`: every row notes its file and line, each file is one transaction, delete first and then insert | After three runs January and February are still 3 rows. March stops, and not one row of it goes in |
| 3 | Correct March's file and run it again. Then January is sent again with a row fewer. Run it again | March has 2 rows. January has 1, not 2. The row counts match the files |
| 4 | Write two tests, then the note about the change, and answer a review comment | Both pass. The note says how to clear up the extra rows that are there already |

### Tutor notes and answer key (for the AI only)

If I haven't seen some piece of psycopg before, just give me that line and explain it. If I can't connect, have me go back to `pg.sh`, and don't let me write the password in the code.

**Step 1**

The error is `ProgrammingError: the query has 4 placeholders but 5 parameters were passed`. Have me say it in my own words: four places, and five things turned up. To count: `psql -c 'SELECT id, count(*) FROM lesson_load.signups GROUP BY id ORDER BY id'`.

The essential point: with `autocommit=True` every statement counts by itself. It broke on the second row of March, and everything before that stayed. Run it again and it starts adding from the top. Hints in order: does the script know which files have gone in already? Looking at the table, of two identical rows, which is the one from the second run?

Ask before moving on: What if you kept a list of files already loaded and skipped those?

Listen for: It would deal with running it again. But the one that broke halfway, is that loaded or not? And when January is sent again, does that get skipped too? So it still has to replace the whole file.

**Step 2**

Give the request only: a new table `lesson_load.signups_raw` with three more columns, `file`, `line` and `loaded_at`. Write `load(db, path)`, with one transaction for each file. Hints in order: keep `autocommit=True` when connecting, and wrap each file in `with db.transaction():`. Without it, the first SQL statement outside quietly opens one big transaction, and the three files are tied together again. Line numbers start at 2, as line 1 is the header. Check first that every row has four boxes, and if it hasn't, `raise ValueError` with the file and the line. Count once it's in, and stop if that isn't the number of rows in the file.

Ask before moving on: What if the `DELETE` were outside `with db.transaction()`?

Listen for: Usually you wouldn't notice. With a bad file like March's, the old rows would be deleted and the new ones wouldn't go in, and the month would be empty.

**Step 3**

The extra “cash” in March's second row: pretend you've asked, it was a note, and they've sent the file again without it. Have me change `inbox/2026-03.csv` and run it again. Then delete Nadia's row from `inbox/2026-01.csv`, as if they'd corrected it, and run it again.

The essential point: this is what's good about replacing whole files. It keeps up with what's been taken out too.

Ask before moving on: If January's file disappeared altogether, would the copy in the database go too?

Listen for: No, the script only sees files that are there. And that's right. A file missing from a folder isn't a reason to delete things from a database. If it really has to go, that's done separately, and somebody has to say yes.

**Step 4**

The two tests: load the same file twice and the number of rows doesn't change. A bad file doesn't go in, and the old copy's still there. The tests use another schema, `lesson_load_test`, which they make and remove themselves. It's under “What it looks like when it's done”, and you can give it to me. Run `uv run pytest test_load.py`. Then move the `DELETE` outside the transaction and run it again. The second should go red. Put it back.

The note about the change is three to five sentences: why there were twice as many, how it replaces them now, and what happens if it breaks. The extra rows in the old table don't get picked out one by one. Load everything again from the files, check the counts, and then switch over to the new table.

The review comment: “Just put a unique constraint on the signup number. It'll refuse the duplicates by itself.” Have me answer it. Hints in order: once a repeated row's been refused, do the ones after it still go in? Can an amount that's been corrected get in?

Ask before moving on: Which half of that should you take?

Listen for: A constraint is a good thing. Put it on the table that's been tidied, where it stops accidents. This one holds things as they came, so it doesn't get one. The original file may have duplicates in it already, and you have to keep them as they are to find them.

### Quick check answers (for the AI only)

1. It goes in once more, so there are two copies, and there's no error.
2. No, the delete already counts. The two have to be in the same transaction.
3. Two. 08 has been added, and the old 07 is still there.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `load_again.py`:

```python
import csv
from pathlib import Path

import psycopg

SCHEMA = "lesson_load"


def prepare(db, schema=SCHEMA):
    db.execute(f"""
        CREATE TABLE IF NOT EXISTS {schema}.signups_raw (
          file text NOT NULL, line integer NOT NULL,
          id text, student text, subject text, fee text,
          loaded_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (file, line)
        )""")


def load(db, path, schema=SCHEMA):
    with path.open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.reader(file))[1:]
    with db.transaction():
        db.execute(f"DELETE FROM {schema}.signups_raw WHERE file = %s", [path.name])
        for line, row in enumerate(rows, start=2):
            if len(row) != 4:
                raise ValueError(f"{path.name} line {line} has {len(row)} boxes and should have 4")
            db.execute(
                f"INSERT INTO {schema}.signups_raw (file, line, id, student, subject, fee)"
                " VALUES (%s, %s, %s, %s, %s, %s)",
                [path.name, line, *row],
            )
        found = db.execute(f"SELECT count(*) FROM {schema}.signups_raw WHERE file = %s", [path.name]).fetchone()[0]
        if found != len(rows):
            raise ValueError(f"{path.name} has {len(rows)} rows, and {found} went in")
    return len(rows)


if __name__ == "__main__":
    with psycopg.connect(autocommit=True) as db:
        prepare(db)
        for path in sorted(Path("inbox").glob("*.csv")):
            print(path.name, "loaded, rows:", load(db, path))
```

`{schema}` is a name written in our own code, and that's the only reason it may be put in like this. Anything that comes from outside always goes through `%s`.

`test_load.py`:

```python
import psycopg
import pytest

from load_again import load, prepare

TEST = "lesson_load_test"


@pytest.fixture
def db():
    with psycopg.connect(autocommit=True) as db:
        db.execute(f"CREATE SCHEMA {TEST}")
        try:
            prepare(db, TEST)
            yield db
        finally:
            db.execute(f"DROP SCHEMA {TEST} CASCADE")


def count(db):
    return db.execute(f"SELECT count(*) FROM {TEST}.signups_raw").fetchone()[0]


def test_loading_twice_changes_nothing(db, tmp_path):
    path = tmp_path / "2026-01.csv"
    path.write_text("id,name,subject,fee\n00101,Lin,English,480\n00102,Nadia,Maths,520\n", encoding="utf-8")
    load(db, path, TEST)
    load(db, path, TEST)
    assert count(db) == 2


def test_a_broken_file_leaves_the_old_rows(db, tmp_path):
    path = tmp_path / "2026-01.csv"
    path.write_text("id,name,subject,fee\n00101,Lin,English,480\n", encoding="utf-8")
    load(db, path, TEST)
    path.write_text("id,name,subject,fee\n00101,Lin,English,480\n00102,Nadia,Maths,520,cash\n", encoding="utf-8")
    with pytest.raises(ValueError):
        load(db, path, TEST)
    assert count(db) == 1
```

With a lot of rows, one `INSERT` after another gets slow. Change that part to psycopg's `copy` and leave the rest. If I don't want to keep any of this afterwards: `psql -c 'DROP SCHEMA lesson_load CASCADE'`.

### Common mistakes (for the AI only)

- After it breaks, going into the database to delete the “extra” ones by hand, and deleting the wrong copy.
- Wrapping all three files in one big transaction. March is bad, so January and February don't go in either. Decide whether they belong together. Here they don't.
- Turning the fee into a number while loading. One row that says `not yet` keeps the whole file out. Store it as text first.
- The same file arrives again under another name, `2026-01 (1).csv`. Replacing goes by file name, so that makes it a second copy. Keep an eye on the names as files come in.

### Explain it back

The script broke this morning and the teacher wants the numbers at nine. Would you dare to just run it again, and why? What does it mean that a job is safe to run again?

For the AI only: yes. Each file is replaced as a whole, and the delete and the insert are one piece of work. What had gone in goes in again and is still the same, and the one that broke might as well never have started. Check the row counts once more afterwards. A job that's safe to run again leaves the same result after one run or five: no duplicates, and after a failure the old rows are still in place.

### Next

There's a year of signups in the database. Before anything else, ask one question: what does one row of this table mean?
