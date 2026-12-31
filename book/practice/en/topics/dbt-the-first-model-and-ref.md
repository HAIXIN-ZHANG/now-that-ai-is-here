---
name: Wash, dry, fold: your first dbt model
line: The washing was folded beautifully. It was wet.
need: Can write SELECT and GROUP BY, have met a VIEW, and have Postgres and uv installed
time: 60 min
out: A small dbt project that runs, with two models, and nobody has to remember which goes first
where: signup-db
checked: 2026-12-31
---
## Explanation

I got home, and there was a pile of washing on my bed. It was folded beautifully, with all the edges lined up.

I picked it up to put it in the drawer, and it was heavy. I felt it. It was wet.

Mum had washed it and Dad had folded it. There’s supposed to be something in between, and each of them thought the other one had done it.

### Nobody did anything wrong

Reports get wet in the same way.

Behind a monthly report there’s often a handful of SQL files. Tidy up first, then add up, then work out the percentages. Whoever wrote them knows the order. It’s in the file names, 1, 2, 3, or it’s in some instructions, or it’s only in their head.

One day they’re on leave, and somebody else runs 3 first and then 1. There isn’t a single error. The table that 3 needs is there. It’s yesterday’s, so 3 works with yesterday’s. The numbers look beautiful, with all the edges lined up.

Make it twenty-odd files, let them branch, have two reports needing the same tidied table, and nobody can tell you any more which ones have to be run again after you’ve changed this one.

### Write down who needs whom

That’s the stretch dbt looks after. It won’t tidy your data for you. You still write the SQL, and the database still does the work. You write one `SELECT` that says what the table should look like, and put it in a file. All the talk of making tables, the `CREATE` and getting rid of the old one first, it wraps around that for you. A file like this is called a **model**, and the name of the file is the name of what gets built.

When one model needs another, you don’t write the table’s name. You write `ref`. Here are two from a laundry. The first is called `bags_weighed.sql`:

```sql
SELECT bag, washed_on, grams / 1000.0 AS kg FROM lesson_shop.bags
```

The second is called `kg_by_day.sql`:

```sql
SELECT washed_on, sum(kg) AS kg FROM {{ ref('bags_weighed') }} GROUP BY washed_on
```

What’s inside the double curly brackets isn’t SQL. It’s meant for dbt. When it reads that, it knows two things: the real name of the table goes here, and `kg_by_day` has to come after `bags_weighed`. Type `dbt run` once, take the clock times off the front, and this is what it prints:

```text
1 of 2 START sql view model lesson_shop_dbt.bags_weighed ....................... [RUN]
1 of 2 OK created sql view model lesson_shop_dbt.bags_weighed .................. [CREATE VIEW in 0.05s]
2 of 2 START sql view model lesson_shop_dbt.kg_by_day .......................... [RUN]
2 of 2 OK created sql view model lesson_shop_dbt.kg_by_day ..................... [CREATE VIEW in 0.02s]
```

Nobody ever told it which goes first. It looked at the `ref` in every file and put them in order itself. If the first one doesn’t work out, it doesn’t do the ones after it, and writes `SKIP`. Nobody’s going to fold wet washing.

### What if you just write the table’s name?

That runs too, and says it worked. Put `lesson_shop_dbt.bags_weighed` in place of the `ref`, and the table was built yesterday, so it’s still there. It’s just that dbt doesn’t know any more that the two have anything to do with each other, and which comes first is a matter of luck. If it’s the wrong way round, either you get last time’s numbers, or the whole thing’s gone, and it still says it worked. On an empty database, or when a new colleague runs it for the first time, it says there’s no such table.

Running it somewhere else depends on it as well. When you’re trying things out, the tables get built in your own drawer, and the real ones are in another. You don’t change a word of the SQL, and `ref` turns into whichever drawer it should be. A name that’s written out doesn’t. You think you’re trying it on your own side, and you’re reading the real one.

### Does it build a table, or a sentence?

Unless you say otherwise, dbt builds a view. A view doesn’t store numbers. It stores the `SELECT`, and works it out when somebody looks. That saves space and it’s always up to date, but if the query’s slow, it’s slow every time anybody looks.

One line at the top of the file has it build a real table instead. A table’s worked out at the moment you run it, and it’s quick to look at. If the raw data changes afterwards, it doesn’t know, and has to wait until the next run. Views for the tidying up at the front and a table for the one that people look at is a common way to start. It isn’t a rule.

### What it doesn’t do

Getting the data into the database from somewhere else isn’t its job. Nor is running at a certain time every night. Something else has to call it. And if there are two or three queries, one person using them, and they get run once a year, then one file, from top to bottom, is fine as well.

The washing went back out on the line. You could still see the crease across the collar that evening.

## Topic · Wash, dry, fold: your first dbt model

### Before we start

1. Have you ever written `CREATE VIEW`? What does a view store, the numbers or the `SELECT`?
2. Have you installed a package with `uv add`?
3. Do you know of some scripts that have to run in a certain order, and only one person knows it?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The monthly report was run in the wrong order, and a payment's missing**
> For the monthly report you run `1_clean.sql` and then `2_month.sql`. Yesterday somebody else was on duty and ran them the wrong way round. There was no error. March was 520 short, and we only noticed in the afternoon.
> Done means: it's in dbt, and one command runs all of it. Which goes first is written in the code, not in the instructions. Somebody new can follow along and have it running the first time. And there's no password in any file.

The names and the money are made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Today you'll make a dbt project inside it, and the later dbt topics carry on with that. Go into `signup-db` first. If you haven't got that folder, or haven't installed Postgres, do “Install Postgres and connect” first.

```bash
source ./pg.sh
```

If you took the Docker way, `pg.sh` only looks after the `psql` inside the container. dbt is outside and has to be told separately. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, use that number below:

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

I type the password in the terminal myself, and I don't send it to you. Wherever it says `psql -f file.sql` later, with Docker that's `psql < file.sql`.

See which database this is, and whether any names are taken:

```bash
psql -Atc "SELECT current_database(), (SELECT count(*) FROM pg_namespace WHERE nspname IN ('lesson_raw', 'lesson_dbt'))"
```

Go on only when you see `signup|0`. If you gave the database another name back then, that's what comes first. If the second part isn't 0, there's already a drawer with that name. If you don't remember making it for this topic, stop and choose another name, and change it in the files below too.

Then see whether the folder's name is taken: `ls dbt`. You want `No such file`. If there is one, use another name below. Now make the project folder and go into it:

```bash
uv init --bare dbt
```

```bash
cd ./dbt
```

Install two packages. This needs the internet, and brings a few dozen others along:

```bash
uv add dbt-core dbt-postgres
```

On 31 December 2026 this topic was run with Python 3.15, dbt-core 1.12.0 and dbt-postgres 1.11.0. If they won't install, see first whether the error's about the version of Python, then look up which ones dbt's own site says it supports.

Open the folder `dbt` in VS Code. `dbt_project.yml`, which says what the project's called:

```yaml
name: signup
version: "1.0"
profile: signup
flags:
  send_anonymous_usage_stats: false
```

The last two lines stop it from sending out information about how it's used. If you don't write them, dbt does.

`profiles.yml`, which says how to reach the database. The address and the password both come from the environment variables you've just set, and neither is in the file:

```yaml
signup:
  target: dev
  outputs:
    dev:
      type: postgres
      host: "{{ env_var('PGHOST', 'localhost') }}"
      port: "{{ env_var('PGPORT', '5432') | int }}"
      user: "{{ env_var('PGUSER', env_var('USER', 'postgres')) }}"
      password: "{{ env_var('PGPASSWORD', '') }}"
      dbname: "{{ env_var('PGDATABASE') }}"
      schema: lesson_dbt
      threads: 1
```

`.gitignore`:

```text
.venv/
target/
logs/
```

Then make a folder `by_hand` with three files, which is how it's done now. `by_hand/0_raw.sql`, the raw data:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.signups CASCADE;
CREATE TABLE lesson_raw.signups (id text PRIMARY KEY, signed_on text, student text, subject text, fee text);
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-02-11', 'Lin', 'English', '480'), ('02', '2026-02-20', 'Nadia', ' Maths', '520'),
  ('03', '2026-03-05', 'Joe', 'Coding', '1,200'), ('04', '2026-03-08', 'Priya', 'English ', '480'),
  ('05', '2026-03-21', 'Theo', 'Maths', '520');
```

`by_hand/1_clean.sql`:

```sql
DROP TABLE IF EXISTS lesson_raw.clean;
CREATE TABLE lesson_raw.clean AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM lesson_raw.signups;
```

`by_hand/2_month.sql`:

```sql
DROP TABLE IF EXISTS lesson_raw.month;
CREATE TABLE lesson_raw.month AS
SELECT to_char(signed_on, 'YYYY-MM') AS month, sum(fee) AS fees, count(*) AS signups
FROM lesson_raw.clean GROUP BY 1;
SELECT * FROM lesson_raw.month ORDER BY month;
```

If you don't want to keep it afterwards, type `psql -Atc 'SELECT current_database()'` first. If it's still the database you started with, type `psql -c 'DROP SCHEMA lesson_raw, lesson_dbt CASCADE'`. If you're going to do more of the dbt topics, leave it for now.

### Quick checks

1. (Step 1) The monthly report has exactly the same numbers as yesterday, and there was no error. Can you say that nobody signed up today?
2. (Step 3) You rename a model's file so that it comes first in the alphabet. Will dbt run it first?
3. (Step 4) A tidied table takes a long time to work out, and a few people open it dozens of times a day. Do you make it a view or a table?

### Goals

- Set up a dbt project and connect it to the database, with no password in any file.
- Turn a `SELECT` into a model, connect another with `ref`, and watch it work out the order by itself.
- Say how a view and a table differ, and what goes wrong when you write out the table's name.

### Leave out

Sources, which register the raw tables, the built-in tests, incremental models that only work out what's new, packages other people have written, and dbt in the browser.

### References

<https://docs.getdbt.com/docs/build/sql-models>
<https://docs.getdbt.com/reference/dbt-jinja-functions/ref>
<https://docs.getdbt.com/docs/build/materializations>
<https://docs.getdbt.com/docs/local/connect-data-platform/postgres-setup>
<https://docs.getdbt.com/reference/node-selection/syntax>
<https://docs.getdbt.com/reference/global-configs/usage-stats>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run 0, 1 and 2 in order. Add a new row, run 2 before 1 on purpose, and look at the report | March is 2200 at first. After adding 520, the report still says 2200, and there's no error |
| 2 | Type `uv run dbt debug`. Write the first model, `models/stg_signups.sql`, and run it | I see `All checks passed!`. There's a view in `lesson_dbt` now with 6 rows, and the money's a number |
| 3 | Write the second, `models/fees_by_month.sql`, with `ref`. Then put the table's name instead of the `ref` and watch it break | February 1000, March 2720. With the table's name, both say they worked, and the report's gone. Clear it out and run again, and it says `does not exist`. Put it back and it's fine |
| 4 | Make the report a table. Add another row, don't run anything, see what each of them says, then run it | Before the run, the view has 7 rows and the report has the old numbers. After it, March is 3920 |
| 5 | Write the note about the change and four lines for somebody new, and answer a review comment | There's no “run this one first” in the instructions. The password isn't in any file that Git keeps |

### Tutor notes and answer key (for the AI only)

**Step 1**

In `dbt`, run `psql -f by_hand/0_raw.sql`, then 1, then 2. February's 1000 with two signups, and March is 2200 with three.

Add a row: put `INSERT INTO lesson_raw.signups VALUES ('06', '2026-03-28', 'Colin', 'Maths', '520');` in `by_hand/add_6.sql` and run it once. Then 2 first and 1 after. Hints in order: when 2 ran, how many rows were in `clean`? What happens if you run 2 once more now, by itself?

Ask before moving on: The file names say 1 and 2. Doesn't that make the order clear?

Listen for: It's written for people, and people miss things. And when you've changed 1, the names don't say whether 2 has to be run again.

**Step 2**

If `dbt debug` can't connect, check first whether it's a new terminal and I haven't done `source ../pg.sh`.

Give the request only: take the `SELECT` out of `1_clean.sql` and put it in `models/stg_signups.sql`. Leave out the `DROP` and the `CREATE`, and don't put a semicolon at the end. `stg` stands for staging, for what's been tidied and not added up yet, and a lot of people start the names like that.

Type `uv run dbt run`, and then look at `target/run/signup/models/stg_signups.sql`, which is what it really hands to the database. Hints in order: if the error's near a semicolon, take that out. Where does the name come from? The name of the file.

Ask before moving on: Who made the drawer `lesson_dbt`?

Listen for: dbt did, from the `schema` in `profiles.yml`. Somebody else puts another name there, and it all gets built in their own drawer, and nobody touches anybody else's.

**Step 3**

Give the request only: move the report's `SELECT` over too, with `{{ ref('stg_signups') }}` after the `FROM`. Run it once and look at the order it prints. By the alphabet, `fees` comes before `stg`, but it runs `stg` first.

To break it: change the `ref` to `lesson_dbt.stg_signups` and run it once. This time `fees_by_month` goes first, and both say `OK`, `PASS=2`. Then look at the report. `does not exist`. It's gone.

The essential point: the report got built first, and it leaned on last time's `stg_signups`. Then `stg_signups` was built again. dbt drops the old one, and does it with `CASCADE`, so the view that leaned on it went too. When there's a `ref`, it knows the report has to be built again afterwards, and then it doesn't matter.

Now clear it out: type `psql -c 'DROP SCHEMA lesson_dbt CASCADE'`, check that the name's `lesson_dbt` before pressing Enter, and run it again to see what a new colleague sees the first time. Hints in order: compare the order it prints with the one before. What's changed? In a new colleague's database, is there a `stg_signups` from last time?

To see how they're connected: `uv run dbt ls --select +fees_by_month` prints it and what it needs. The plus sign in front means “and everything before it”.

Ask before moving on: After that error, with everything cleared out, would it be all right if you just typed `dbt run` again?

Listen for: There's no error any more, but it isn't all right. It's back to both saying they worked, and no report. Try it once and see. Put the `ref` back and run it, and then it really is.

**Step 4**

Give the request only: put `{{ config(materialized='table') }}` on the first line of `fees_by_month.sql` and run it once. Then add a seventh row, `('07', '2026-03-30', 'Asha', 'Coding', '1200')`, don't run dbt, and look at both of them. Hints in order: what does a view store? And when was the table worked out?

Ask before moving on: Then why not make them all views, and they'd always be up to date?

Listen for: They would be, but they get worked out every time anybody looks, and that's slow when the tables are big. And in a meeting, two people open it five minutes apart and get different numbers. The one people look at gets worked out at a set time, and says as of when.

**Step 5**

The four lines for somebody new: install Postgres and uv, `uv sync`, `source ../pg.sh`, `uv run dbt run`. Have me read it through from the top as if I'd just arrived, and see what's missing.

The note about the change is three to five sentences: how it went wrong before, where the order's written now, how to run it, and that it's been compared with the one by hand and both months are the same. What hasn't been done is running it on a timer, and checks on the raw table.

Type `git status` and see whether `target` or `logs` has got in there. If I'm not using Git, looking at `.gitignore` will do.

The review comment: “Write a script that runs the two SQL files one after the other, and that's that. Why install dozens of packages?” Have me answer it. Hints in order: there are two now. How many in six months? If you've only changed the report, which ones does the script run again?

Ask before moving on: When would they be right?

Listen for: When it's just these two and there won't be more, a script's enough. The reasons to change are these: once the order starts to branch, nobody has to sort it out. Only what's affected gets run again. Everybody has a drawer of their own. And the checks and explanations go in the same place later on. If you can't say where it's going to grow, use a script for now.

### Quick check answers (for the AI only)

1. No. Maybe the step before it didn't run, and it's still working with yesterday's.
2. No. It doesn't go by file names. It looks at who uses whom in a `ref`.
3. A table. It's worked out once and kept, so looking at it takes no work. It's only as fresh as the last run, though.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `models/stg_signups.sql`:

```sql
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM lesson_raw.signups
```

`models/fees_by_month.sql`:

```sql
{{ config(materialized='table') }}
SELECT to_char(signed_on, 'YYYY-MM') AS month, sum(fee) AS fees, count(*) AS signups
FROM {{ ref('stg_signups') }}
GROUP BY 1
```

In the first one, `lesson_raw.signups` is written out, because dbt didn't build it and there's no `ref` to write. Only the ones that start with `stg_` may do that, and everything after them uses `ref`. There's another way to register the raw tables, and that's the next topic.

### Common mistakes (for the AI only)

- Writing `CREATE TABLE` in a model, or leaving a semicolon at the end.
- Opening another terminal, forgetting `source ../pg.sh`, and getting `Env var required but not provided: 'PGDATABASE'`.
- Putting the password in `profiles.yml`, “just to try”, and then saving it in Git.
- Changing a model, not running it, looking in the database and saying it doesn't work.
- Deleting a model's file and thinking the table's gone too. dbt won't delete it. You have to.

### Explain it back

The colleague on duty asks, “So do I have to remember which one to run first?” What do you say? And why use `ref` instead of writing the table name?

For the AI only: no. You type one line a night, `uv run dbt run`. Which goes first is written in the files, and it works out the order itself. If an earlier one doesn't work out, the later ones don't carry on with old numbers, and it tells you where it stopped. `ref` tells dbt that one model depends on another, so it can run them in the right order. It also points to the right schema, so the same SQL works on my laptop and in the real place.

### Next

We didn't make the raw tables. Register them, and add the first check.
