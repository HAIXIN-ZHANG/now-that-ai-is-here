---
name: How far along are the dumplings? Move the morning run into Airflow
line: Nan rang to ask if they were ready. Nobody could tell her.
need: Have done “your first cron”, can write SQL, and can use Compose
time: 70 min
out: A morning run in three steps, where you can see which one broke
where: docker-signup
checked: 2026-12-31
---
## Explanation

The afternoon before Lunar New Year, our family makes dumplings. Mum does the dough, Dad chops the filling, I roll out the skins, my cousin wraps, and at the end Uncle Wei boils them.

At five Nan rang. Are they ready?

Nearly, I said. Not even close, said Mum. I was finished ages ago, said Dad. Uncle Wei was on the sofa, and said nobody had called him.

The pot had boiled dry once already.

### A script is either fine or it isn’t

You put the night’s work in one script, line after line, and it writes to one log. Most days nothing happens. The day it doesn’t work, you open the log and it’s four hundred lines. You start at the top. Did it break while it was moving the data, or while it was working out the report? You have to find that by eye. Once it’s mended, you also have to work out where to carry on from. The first half’s been done already. Is it all right to do it again?

What Nan was really asking was three things: which steps are there, who’s waiting for whom, and how far along are we?

### Write down the steps and their order

**Airflow** is a program that calls people when it’s their turn, and keeps track of how far along things are. In Python, you write it a picture: which steps there are, and which comes after which. The picture’s called a **DAG**, and each step’s called a task. Written down, our family looks like this:

```python
with DAG("dumplings", schedule="0 15 * * *", start_date=datetime(2026, 2, 1), catchup=False):
    dough = BashOperator(task_id="dough", bash_command="echo the dough is done")
    filling = BashOperator(task_id="filling", bash_command="echo the filling is chopped")
    wrap = BashOperator(task_id="wrap", bash_command="echo a skin has torn; exit 1")
    boil = BashOperator(task_id="boil", bash_command="echo into the pot")
    [dough, filling] >> wrap >> boil
```

The last line’s the order. Dough and filling have nothing to do with each other, so they can go on at the same time. Wrapping waits for both of them, and boiling waits for the wrapping. Read `>>` as “and then”.

What’s in this file is the picture, not the work. Airflow reads the file through every so often, to see whether the picture’s changed. So whatever does the real work goes inside a step and never outside one. Otherwise it gets done every time the file’s read.

### You can see where it broke

A skin tore that day, and this is how it came out:

```text
dough     success
filling   success
wrap      failed
boil      upstream_failed
```

The last word’s one to know. `upstream_failed` doesn’t mean Uncle Wei boiled them badly. Something before that wasn’t finished, and he was never called. When you see a row of red and orange, look first for the earliest `failed`.

Every step has its own log. Open “wrap”, and there are only the few lines about wrapping. When it’s mended, you only have to carry on from “wrap”. The dough and the filling don’t get made again.

### Which day is it for?

Each time it runs, it carries a date with it, called the logical date. That’s the day this run counts as. When you write SQL, you get it with `{{ ds }}`, and it looks like `2026-02-16`.

Don’t write “today” in there. If you run it today, or make it up next month, “today” is two different days, and `{{ ds }}` is the same one.

Be careful here, because the old and the new aren’t the same. In Airflow 3, written the way it is above, the `{{ ds }}` of the six o’clock run is the day it runs. In the older 2, written the same way, you get the day before. Examples online mostly don’t say which one they’re for. If you copy one, print it once first and see.

If a time doesn’t say where, it’s taken as UTC. What the page shows you, though, is the time where your computer is, and you can change that with the little clock in the bottom left. If six in the morning’s turned into the afternoon, that’s usually why.

### It doesn’t do the work

Airflow doesn’t move the data itself, and it doesn’t do the sums. It calls people, keeps watch, and writes things down. The moving and the adding up are still done by the database. If you carry a few gigabytes of data into its own head, it falls over, and then there’s nobody to call anybody.

You don’t have to move everything over, either. If it’s one script, it’s done in ten seconds, and when it breaks you can just run it again, then cron’s enough. When there are more steps, and some have to wait, and some have to be made up later, and several people want to see, then ask it in. It needs looking after as well: a database of its own, and several programs running at once.

## Topic · How far along are the dumplings? Move the morning run into Airflow

### Before we start

1. Have you done “Run an app and its database with Compose”? Is there at least 4 GB of memory on your computer for Docker to use?
2. Is there a script you look after where you have to go through the log from the top when it breaks?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **There's a row missing from the morning report again, and it took an hour to find out where it broke**
> At six every day, cron runs `morning.sh`: move yesterday's signups, check them, write the report. The row for the fourth of March isn't there. The log is one long book with the three steps mixed together.
> Done means: you can see at a glance which day it broke and at which step. If a step hasn't worked, the one after it doesn't start. And once it's mended, it carries on from where it broke.

The names and the money are made up.

### Starting code

Type `docker version` first. If you see both `Client` and `Server`, it's ready to use. On Windows, type these in Git Bash.

This goes in `docker-signup`. Make a new folder `airflow` in it, and in `airflow` make three more: `dags`, `sql` and `db`. If you haven't got a `docker-signup`, make one wherever you keep your practice things.

The whole set's called `signup-airflow`. See whether the name's taken, and whether anybody's using 8080:

```bash
docker compose ls -a --filter name=signup-airflow
docker ps --filter publish=8080
```

Go on only when both are empty. If there's something there, use another name, in the first line of `compose.yaml` and after every `-p`, and leave what's there alone. This downloads the images for Airflow and Postgres. When we looked in December 2026, the one for Airflow was about 300 MB compressed and 1.4 GB unpacked.

`Dockerfile`, the official image with one package added for talking to Postgres. The address at the end is an official list of versions. Install by the list, and they won't fight with one another:

```dockerfile
FROM apache/airflow:slim-3.4.1-python3.13
RUN pip install --no-cache-dir "apache-airflow==3.4.1" "apache-airflow-providers-postgres==7.1.2" \
  --constraint "https://raw.githubusercontent.com/apache/airflow/constraints-3.4.1/constraints-3.13.txt"
```

`compose.yaml`:

```yaml
name: signup-airflow

services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: school
      POSTGRES_HOST_AUTH_METHOD: trust
    tmpfs: /var/lib/postgresql
    volumes:
      - ./db/setup.sql:/docker-entrypoint-initdb.d/setup.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d school"]
      interval: 2s
      retries: 30

  airflow:
    build: .
    command: standalone
    environment:
      AIRFLOW__CORE__LOAD_EXAMPLES: "False"
      AIRFLOW__CORE__SIMPLE_AUTH_MANAGER_ALL_ADMINS: "True"
      AIRFLOW_CONN_SCHOOL: postgresql://postgres@db:5432/school
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - ./dags:/opt/airflow/dags:ro
      - ./sql:/opt/airflow/sql:ro
    depends_on:
      db:
        condition: service_healthy
```

There's no password here and you don't sign in to the page. That's because only this computer can get to it, and everything in it is made up. You can't do that with a real one. `standalone` is the official way of running it for practice, with everything in one container, and that isn't for work either.

`db/setup.sql`, which runs the first time the database starts:

```sql
CREATE TABLE online (id text PRIMARY KEY, course text NOT NULL, fee integer, signed_on date NOT NULL);
INSERT INTO online VALUES
  ('01', 'English', 480, '2026-03-01'), ('02', 'Maths', 520, '2026-03-02'), ('03', 'English', 480, '2026-03-02'),
  ('04', 'Coding', 1200, '2026-03-03'), ('05', 'English', 480, '2026-03-04'), ('06', 'Coding', NULL, '2026-03-04'),
  ('07', 'Maths', 520, '2026-03-05'), ('08', 'Maths', 520, '2026-03-05'), ('09', 'English', 480, '2026-03-05');
CREATE TABLE signups (id text, course text, fee integer, signed_on date);
CREATE TABLE report (day date, signups integer, fees integer);
```

`online` belongs to the signup system, `signups` is what's been moved over, and `report` is for the principal.

The old `morning.sh`. Only read it, don't run it:

```bash
#!/bin/bash
psql -f sql/load.sql >> morning.log 2>&1
psql -f sql/check.sql >> morning.log 2>&1
psql -f sql/report.sql >> morning.log 2>&1
```

The three pieces of SQL have been changed already. When they run at six, they deal with yesterday. `sql/load.sql`:

```sql
DELETE FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
INSERT INTO signups SELECT id, course, fee, signed_on FROM online WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

`sql/check.sql`, which should say true, and says false if there's a signup with no fee:

```sql
SELECT count(*) = 0 AS every_row_has_a_fee FROM signups
WHERE signed_on = '{{ macros.ds_add(ds, -1) }}' AND fee IS NULL;
```

`sql/report.sql`:

```sql
INSERT INTO report SELECT '{{ macros.ds_add(ds, -1) }}', count(*), coalesce(sum(fee), 0)
FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

Type `docker compose up -d --build`. The first time takes a few minutes. Open `http://127.0.0.1:8080`. If you can see Airflow and there's no DAG yet, it's right. To look in the database, use this:

```bash
docker compose exec db psql -U postgres -d school -c 'SELECT * FROM report ORDER BY day'
```

### Quick checks

1. (Step 2) Is `check << load` the same as `load >> check`?
2. (Step 3) All three steps are green, and the report has 0 signups for that day. Which step's log do you look at first, and what do you look for?
3. (Step 4) The checking step went red because a row that was moved over had no fee. That's been filled in now in the signup system. If you only carry on from “check”, will it be green?

### Goals

- Take a script apart into steps, write them as a DAG, and say who waits for whom.
- Find out from the page which day it broke and at which step, and read that step's log.
- Once it's mended, choose the right step to carry on from.

### Leave out

Retrying by itself and making up several days (that's the next topic), telling people when it goes wrong, how to install Airflow for real, and passing things from one step to another.

### References

<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html>
<https://airflow.apache.org/docs/apache-airflow/stable/templates-ref.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html>
<https://airflow.apache.org/docs/apache-airflow-providers-common-sql/stable/operators.html>
<https://airflow.apache.org/docs/docker-stack/build.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read `morning.sh` and draw the three steps in order. Say what the third one does now if the second one's gone wrong | I can say that it runs all the same, and the report has a number that's too small |
| 2 | Write `dags/morning.py`, three steps, at six o'clock | There's a `morning` on the page, and the picture has three boxes and two lines |
| 3 | Switch it on, run the ones for the fourth and the fifth of March, and find out where it broke | The fourth is green in all three, and the report has `2026-03-03`. On the fifth, “check” is red, “report” never started, and I can see the SQL in the log |
| 4 | Fill in the fee, and carry on from the right step | The fifth is green in all three. The report has one more row, `2026-03-04`, 2 signups, 1680 |
| 5 | Write the note about the change and answer a review comment | It says where to look, what to click first when it's red, and where to carry on from |

### Tutor notes and answer key (for the AI only)

**Step 1**

There's no `set -e` in the script, and `psql` hasn't been told to stop at an error either, so all three lines run to the end. Hints in order: the second line only prints a false, so who's looking? What will the fees be in that row of the report?

Ask before moving on: What if you put a `set -e` in the script?

Listen for: Then it stops, and that's better. But you still have to go through the log to see where it broke, and you still have to start from the top once it's mended. If this is all there is to it, that's enough.

**Step 2**

Give the request only: three tasks, called `load`, `check` and `report`, all connected to `school`, at six every day. The data only goes up to March, so put in an `end_date`, or it'll go on running from today. Hints in order: use `SQLExecuteQueryOperator` for moving and writing, and `SQLCheckOperator` for checking, which goes red when the first box says false. With `template_searchpath="/opt/airflow/sql"`, you only have to write the file names after that. `catchup=False` means it doesn't make up the old ones when you switch it on.

A new file takes a while to turn up, anything from half a minute to a few minutes. You don't have to wait. Read it through yourself first:

```bash
docker compose exec airflow python dags/morning.py
```

If it prints nothing, it can be read.

Ask before moving on: What happens if you take out `load >> check >> report`?

Listen for: All three start together. The report's most likely written before the moving's done, so it's empty, and all three are green.

**Step 3**

The switch is the one at the top right of the page, or `docker compose exec airflow airflow dags unpause morning`.

To run the two of them:

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-04T06:00:00+00:00
docker compose exec airflow airflow dags trigger morning -l 2026-03-05T06:00:00+00:00
```

Hints in order: the run on the fourth, which day is it dealing with? Which box do you click first for the fifth? In the log there's a `Test failed`, and after it the SQL with the date filled in already, so you can copy that and run it in the database.

Have me copy it out, change `count(*) = 0` to `*`, and see who it is. It's 06, Coding, with no fee.

Ask before moving on: The box for “report” says `upstream_failed`. What's in its log?

Listen for: Nothing. It never started.

**Step 4**

Fill it in on the signup system's side:

```bash
docker compose exec db psql -U postgres -d school -c "UPDATE online SET fee = 1200 WHERE id = '06'"
```

Have me choose first which step to carry on from. If I say “check”, let me try, and it's still red. Hints in order: which table does “check” look at? Who wrote that one?

Carrying on is called clear. Click `load`, and use the button at the top right with the arrow going round, together with the ones after it. Or:

```bash
docker compose exec airflow airflow tasks clear morning -s 2026-03-05T06:00:00 -e 2026-03-05T06:00:00 -y
```

Ask before moving on: Is there still a record of the time it went red?

Listen for: Yes. Open “check”, and there's another number for each time it ran. The last one's green, and the red ones before it are all still there, with their logs.

**Step 5**

The note about the change is three to five sentences: why it was hard to track down before. What the three steps are now. When it's red, how to look and where to carry on from. And six o'clock, where?

The review comment: “Three steps is too fiddly. Put it all in one task, run one file from top to bottom, and the picture's nice and clean.” Have me answer it. Hints in order: all in one, how is that different from `morning.sh`? Then is it always better to have more pieces?

Ask before moving on: Where should you cut?

Listen for: Wherever you'd want to carry on from after it's broken, cut there. Two pieces of SQL that have to work together or not at all go in one step.

Tidying up: keep it if you're doing the next topic. If you're not, run `docker compose ls -a --filter name=signup-airflow` first. If the path is this folder, `docker compose -f compose.yaml -p signup-airflow down --rmi local` takes away this set and the image you built yourself.

### Quick check answers (for the AI only)

1. Yes, `load` comes first in both. Choose one way of writing it and use that all through the file.
2. “load”, and look at which day has been filled in in the SQL. With no rows at all, “check” is green too. It only cares whether a fee's missing.
3. No. “check” looks at the copy that's been moved over, so you have to carry on from “load”.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `dags/morning.py`:

```python
from datetime import datetime

from airflow.providers.common.sql.operators.sql import SQLCheckOperator, SQLExecuteQueryOperator
from airflow.sdk import DAG

with DAG(
    "morning",
    schedule="0 6 * * *",
    start_date=datetime(2026, 3, 1),
    end_date=datetime(2026, 3, 31),
    catchup=False,
    template_searchpath="/opt/airflow/sql",
):
    load = SQLExecuteQueryOperator(task_id="load", conn_id="school", sql="load.sql")
    check = SQLCheckOperator(task_id="check", conn_id="school", sql="check.sql")
    report = SQLExecuteQueryOperator(task_id="report", conn_id="school", sql="report.sql")
    load >> check >> report
```

### Common mistakes (for the AI only)

- Connecting to a database or reading a big file outside the steps in a DAG file. It gets done every time the file's read.
- Copying an example for Airflow 2, with `schedule_interval` and `execution_date`, which are gone in 3.
- Thinking `{{ ds }}` is yesterday. In 3, written the way we did today, it's the day it runs.
- Seeing an orange one, and setting off to mend the orange one.
- Writing `current_date` in the SQL. Whichever day you make up, it's always today.

### Explain it back

The principal asks, “Why isn't there a row for the fourth of March?” How do you answer, in two sentences? And what does Airflow give you that one cron script doesn't?

For the AI only: one signup that day had no fee, and the checking step stopped it there, so nothing went into the report with money missing from it. The fee's been filled in, and the row's there now. With Airflow I can see every step and every day, and a step doesn't start until the one before it has worked. When something fails, I read the log of that one step and carry on from there instead of starting over.

### Next

Will it try again by itself? How do you make up the days that were missed? And if you run it again, does it count anything twice?
