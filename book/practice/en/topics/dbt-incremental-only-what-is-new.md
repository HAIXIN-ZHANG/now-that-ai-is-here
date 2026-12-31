---
name: Only what’s new: when the table keeps growing
line: I’d copied in every new slip. The one from March wasn’t there.
need: Have done “Look it over before you take it”, and can use source and dbt build
time: 60 min
out: A big table that only takes in what’s new, and a check that watches whether it’s missed anything
where: signup-db
checked: 2026-12-31
---
## Explanation

I’m in a birdwatching club. When you see something, you write a slip and hand it in: what day, and what bird.

I’m the one who copies them into the big book. I do it once a month. I start from the day I’d got up to last time, and copy everything after that. I’d done it for two years and never made a mistake.

In May, Keith was leafing through the book. Where’s my frogmouth? he said.

He’d seen it on the seventh of March. The slip had been in his backpack, and he’d only handed it in the week before. I’d sorted the slips by the day the bird was seen, and copied on from the end of April. March came before that, so of course I didn’t get to it.

### Why not copy the lot?

If I copied out all two thousand slips from the beginning each time, I’d never miss one. I’d just be up until midnight.

It’s the same with data. While a table’s small, working it all out from the start every night is best. It’s simple, and it can’t go wrong. Then there are tens of millions of rows, and it takes forty minutes, and thirty-nine of those go on last year, where not one number’s going to change. That’s when you start wondering whether you could only do what’s new.

dbt calls this **incremental**. The first time, it builds the whole table. After that it doesn’t build it again. It only adds the rows you’ve picked out.

### You have to tell it which rows

Here’s the big book, `birds.sql`:

```sql
{{ config(materialized='incremental', unique_key='note') }}
SELECT note, bird, seen_on, handed_in
FROM {{ source('club', 'notes') }}
{% if is_incremental() %}
WHERE handed_in >= (SELECT coalesce(max(handed_in), '1900-01-01') FROM {{ this }})
{% endif %}
```

What’s between the percent signs is meant for dbt. `is_incremental()` asks: is this table there already, and are we only carrying on? If so, it adds the `WHERE` underneath. `{{ this }}` is the table itself, the book as it was when I last put it down.

The `coalesce` is there for an empty book. With nothing copied in yet there isn’t a latest day, and nothing counts as later than a day that doesn’t exist. Not one slip gets picked, the book’s still empty tomorrow, and there’s no error. So when there’s no answer, call it 1900, and they all go in.

There were four slips, and I ran it once. On the tenth of May two more were handed in, one of them Keith’s frogmouth and the other a heron from the day before, and I ran it again. Each run prints one line. With the clock times off the front:

```text
1 of 1 OK created sql incremental model lesson_birds_dbt.birds ................. [SELECT 4 in 0.04s]
1 of 1 OK created sql incremental model lesson_birds_dbt.birds ................. [INSERT 0 3 in 0.08s]
```

The second time it took in three rows and not two. I’ll come to that.

### Pick by the day it was handed in

What the `WHERE` compares is `handed_in`, when the slip arrived, and not the day the bird was seen. If you pick by the day it was seen, the seventh of March is always earlier than where you got to. It never gets picked, and there’s never an error either.

Whenever you only take what’s new, ask what happens to what comes late and what’s been changed. If the raw table hasn’t got a column that says when each row arrived, you can’t do this safely. Go and ask for that column first.

### Picking a few too many does no harm

It says greater than or equal to, not greater than. The last slip from the time before got picked again, and that’s why there are three.

It’s on purpose. Anything that came in at that very moment isn’t missed. Does the extra one end up in there twice? No, because of the `unique_key`. For a slip with the same number, it first takes the old row out of the book and then writes the new one. If somebody says later that it wasn’t a heron after all, and hands the slip in again, it gets swapped in the same way. Leave that out, and it really does go in twice. It only swaps what’s already in the book, though. If one slip turns up twice in the same batch, both get written, and you have to sort that out first.

### If you change your mind, the old ones don’t follow

One day we decide that every bird should have its Latin name as well. I change it and run it again. The new ones have Latin names, and the two years before that still don’t. It only deals with what’s new.

It’s the same when you change the sums in the SQL. You’ve got two ways of working things out in one table, and you can’t see at which row it changed over. So when you’ve changed the sums, build the whole thing again: `dbt run --full-refresh`. That tells you something else, too. You can’t throw the raw ones away. Once the slips are gone, there’s no such thing as starting again.

### When to use it

Not yet. Wait until it’s really slow, find out which table is slow, and change only that one. What it saves is time, and what it costs is worry. Somebody has to keep an eye on whether it still agrees with the raw data.

The frogmouth’s on the last page of the book now, between a boobook from April and a heron from May. Keith found it and drew one next to it in pencil. It looks like a bit of branch. To be fair, so does a frogmouth.

## Topic · Only what’s new: when the table keeps growing

### Before we start

1. Have you done “Look it over before you take it”? Do you remember `source` and `dbt build`?
2. Have you met numbers that come in late, with one time for when a thing happened and another for when it arrived? If you haven't, that's fine, and we'll go over it.

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Rebuilding the check-in table every night is too slow. Change it to only take what's new**
> There are two hundred thousand check-ins from January to May, all worked out again every night, and next term there'll be three times as many on top.
> Some rooms only send in the check-ins from a few days ago the day after, and some teachers change the minutes later.
> Done means: day to day it only deals with what's new. What came late and what was changed is all in there. It agrees with the raw table, and goes red the same night if it doesn't. And if the sums change, we know how to start again.

It's all made up, and the database makes the two hundred thousand rows on the spot.

### Starting code

Carry on with the project you made in “your first dbt model”, in `signup-db/dbt`. If you haven't done that one, do it first. Today needs its `dbt_project.yml`, its `profiles.yml` and the packages.

Open Postgres, go into that folder in a terminal, and connect again:

```bash
source ../pg.sh
```

If you took the Docker way, set `PGHOST`, `PGPORT`, `PGDATABASE` and `PGUSER` in the terminal as you did in the first topic, and type the password yourself. Wherever it says `psql -f file.sql` later, type `psql < file.sql`.

```bash
uv run dbt debug
```

When you see `All checks passed!`, type `psql -Atc 'SELECT current_database()'`. Go on only if both of them name the same database.

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `checkins`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

See whether the name's taken first: `ls models/checkins`. You want `No such file`.

`by_hand/checkins_1.sql`, everything up to the nineteenth of May:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.checkins CASCADE;
CREATE TABLE lesson_raw.checkins (id integer PRIMARY KEY, student text, happened_at timestamp, minutes integer, loaded_at timestamp);
INSERT INTO lesson_raw.checkins
SELECT n, 'Student ' || n % 500, t, 60 + n % 4 * 15, date_trunc('day', t) + interval '1 day 1 hour'
FROM (SELECT n, timestamp '2026-01-01' + n * interval '1 minute' AS t FROM generate_series(1, 200000) AS n) AS made;
```

`by_hand/checkins_2.sql`, the batch that arrived in the small hours of the twenty-first. **Don't tell me yet what kinds of row are in it**:

```sql
INSERT INTO lesson_raw.checkins VALUES
  (200001, 'Student 1', '2026-05-20 09:00', 60, '2026-05-21 01:00'), (200002, 'Student 2', '2026-05-20 09:05', 90, '2026-05-21 01:00'),
  (200003, 'Student 3', '2026-05-20 10:00', 60, '2026-05-21 01:00'), (200004, 'Student 4', '2026-05-02 09:00', 90, '2026-05-21 01:00');
UPDATE lesson_raw.checkins SET minutes = 120, loaded_at = '2026-05-21 01:00' WHERE id = 199000;
```

`models/checkins/checkins_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: checkins
```

`models/checkins/checkins_clean.sql`, the way it's written now:

```sql
{{ config(materialized='table') }}
SELECT id, student, happened_at, minutes, loaded_at
FROM {{ source('raw', 'checkins') }}
```

Type `psql -f by_hand/checkins_1.sql`, then `uv run dbt run --select checkins`, and see that it says `SELECT 200000` in the square brackets.

This is for comparing. Save it as `by_hand/compare.sql` and run it at every step from here on:

```sql
SELECT 'raw' AS which, count(*), sum(minutes) FROM lesson_raw.checkins
UNION ALL
SELECT 'clean', count(*), sum(minutes) FROM lesson_dbt.checkins_clean;
```

### Quick checks

1. (Step 2) If you pick what's new by the time of the check-in, does the one from the day before yesterday that came in late get added?
2. (Step 3) Somebody's written `student` as the `unique_key`, and each student has a lot of check-ins. After the next batch, are their old ones still there?
3. (Step 4) Last year's rows have been cleared out of the raw table. You change the sums and type `--full-refresh`. Does last year get worked out the new way?

### Goals

- Write an incremental model, and say what it does the first time and what it does after that.
- Pick by the time a row arrived, and use `unique_key` to swap the ones that were changed.
- Know when the whole thing has to be built again, and have a check that watches it.

### Leave out

Working it out a day at a time (microbatch), the other ways of adding rows, partitions, and how it's written for Snowflake and BigQuery.

### References

<https://docs.getdbt.com/docs/build/incremental-models>
<https://docs.getdbt.com/docs/build/incremental-strategy>
<https://docs.getdbt.com/reference/dbt-jinja-functions/this>
<https://www.postgresql.org/docs/current/functions-srf.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it again as it is, and see how many rows it works out. Say when this table would be worth changing | It's `SELECT 200000` again. I can say that it isn't really slow, and that we're changing it for practice and for next term |
| 2 | Make it incremental, and pick by the time of the check-in, as you would without thinking. Put in the second batch, run it and compare | It prints `INSERT 0 3`. It's 1 row short, and the total minutes don't agree either |
| 3 | Pick by the time it arrived instead, add a `unique_key`, build it all again once, then run it twice more | 200004 rows, and the minutes are the same on both sides. After that it's `INSERT 0 5` each time, and the number of rows doesn't change |
| 4 | Add a column, `hours`. Only type `run`, and see which rows get it. Then build it all again. Write a check | I can say what happened when I only typed `run`. The check's green, and when I delete one row and run it again, it's red |
| 5 | Write the note about the change and answer a review comment | It says how to run it day to day, when to build it all again, and who decides |

### Tutor notes and answer key (for the AI only)

**Step 1**

Two hundred thousand rows take less than a second. Say so straight out: at work, if it's this quick, leave it alone. Hints in order: once it's changed, what else do you have to keep an eye on? How slow does it have to be to be worth it?

Ask before moving on: What's the best thing about working it all out from the start each night?

Listen for: What came late, what was changed, what's worked out differently now, you don't have to think about any of it, because it starts again anyway. If it only takes what's new, all of that's yours to look after.

**Step 2**

Give the request only: change the settings to `materialized='incremental'`. When it's carrying on, only pick rows whose `happened_at` is later than the latest one in this table. Let me write it like that, and don't warn me.

After the change, run it once first. Nothing new has come yet, and it prints `INSERT 0 0`. Then `psql -f by_hand/checkins_2.sql`, and run it again.

Compare: the raw one has 200004, and this one has 200003. Have me find the one that's missing. Then ask how far apart the minutes are. The missing one's only 90, so where's the rest? Hints in order: the one from the second of May, is that earlier or later than the latest in the table? 199000 was there already, and how much was it changed by?

Listen for: It's 150. The late one is 90 minutes. The changed one still says 60 here and it's 120 in the raw table, so that's another 60. Have me look up 199000 on both sides and see it for myself.

Ask before moving on: Who's going to tell you that something's missing?

Listen for: Nobody. It says it worked, and three rows sounds about right.

**Step 3**

Give the request only: `loaded_at`, greater than or equal to. Leave out the `unique_key` at first, run it, and look at the number of rows. It's taken in the same batch of five again, 200008. Then add it, type `uv run dbt run --select checkins --full-refresh`, and it's 200004.

Run it twice more in the ordinary way. It's `INSERT 0 5` both times, and the number of rows doesn't move. Those five are the last batch, and they're put in afresh each time.

If I've only written `max(loaded_at)`, ask me: suppose the raw table was empty on the first run, and the data came later. What happens? Listen for: `max` has no answer, and comparing with that picks nothing. It's 0 rows every night from then on, and it still says it worked. Put a `coalesce` round it with a date that's early enough.

Look at what it does in `target/run/signup/models/checkins/checkins_clean.sql`: first a `delete`, then an `insert`. Hints in order: once the `unique_key`'s there, why does it all have to be built again? Do the ones that were missed and doubled before put themselves right?

Ask before moving on: Somebody deletes a row from the raw table. Does this one know?

Listen for: No. No new row comes along to say it's been deleted. Either they don't really delete it over there and only mark it, or you build the whole thing again every so often.

**Step 4**

Give the request only: another column, `round(minutes / 60.0, 2) AS hours`. Only type `run` at first, and see whether the column's there. It isn't, and there's no error. Unless you say otherwise, it takes no notice of extra columns.

Then `--full-refresh`, and all two hundred thousand rows have it.

The check goes in `tests/checkins_same_as_raw.sql`, and it's the same idea as the comparing: the number of rows and the minutes on both sides, and only print something if they're different.

To see it red: `DELETE FROM lesson_dbt.checkins_clean WHERE id = 5`, then `uv run dbt test --select checkins_same_as_raw`. Build it all again when you've seen it. Before I delete, have me read the table's name out loud. It's the one in `lesson_dbt`, not the raw one. Hints in order: suppose it wasn't a new column, and you'd changed how an old one's worked out. What happens if you only type `run`?

Ask before moving on: If you count both sides every night, isn't it slow again?

Listen for: Counting and adding up once is a lot cheaper than building it all again. If even that gets slow, compare the last month only, and do the whole thing once a week.

**Step 5**

The note about the change is three to five sentences: day to day it only takes the last batch and what's new. It picks by the time a row arrived, and why. If the sums change, it needs `--full-refresh`, how long that takes, and who presses the button. Which check watches it. And that it still doesn't know about rows that are really deleted over there.

The review comment: “This is good. Let's make all the models incremental, and it'll be quick every night.” Have me answer it. Hints in order: the monthly report has a few dozen rows, so what would you save? With each one you change, how many more things are there to worry about?

Ask before moving on: How do you know which ones to change?

Listen for: Look at the seconds at the end of each line of `dbt run`, start with the slowest, change one, and time it again. Leave the small ones to be built from the start. That's the way that's hardest to get wrong.

### Quick check answers (for the AI only)

1. No. Its check-in time's early, so it doesn't get picked, and there's no error.
2. No, they've all been swapped out, and only the ones in this batch are left. The column you put there really has to tell one row from another.
3. No, it'll be gone. Building it all again starts from the raw table. If it isn't there, it won't be here either.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `models/checkins/checkins_clean.sql`:

```sql
{{ config(materialized='incremental', unique_key='id') }}
SELECT id, student, happened_at, minutes, round(minutes / 60.0, 2) AS hours, loaded_at
FROM {{ source('raw', 'checkins') }}
{% if is_incremental() %}
WHERE loaded_at >= (SELECT coalesce(max(loaded_at), '1900-01-01') FROM {{ this }})
{% endif %}
```

`tests/checkins_same_as_raw.sql`:

```sql
SELECT * FROM (
  SELECT
    (SELECT count(*) FROM {{ source('raw', 'checkins') }}) AS raw_rows,
    (SELECT count(*) FROM {{ ref('checkins_clean') }}) AS clean_rows,
    (SELECT sum(minutes) FROM {{ source('raw', 'checkins') }}) AS raw_minutes,
    (SELECT sum(minutes) FROM {{ ref('checkins_clean') }}) AS clean_minutes
) AS totals
WHERE raw_rows IS DISTINCT FROM clean_rows OR raw_minutes IS DISTINCT FROM clean_minutes
```

### Common mistakes (for the AI only)

- Picking by when it happened, and what comes late never gets in.
- The table's still empty, so `max` has no answer, no row ever gets in, and it stays empty.
- Forgetting `is_incremental()`. The first time, it goes looking for itself and says there's no such table.
- Changing the sums and only typing `run`, so there are two ways of working things out in one table.
- Choosing a column for the `unique_key` that isn't really unique, and taking other rows out along with it.
- Only keeping thirty days in the raw table. The day it all has to be built again, everything before that is gone.

### Explain it back

A colleague asks, “You've changed the sums and you've run it. Why are last year's numbers the same as before?” What do you say? And what can go wrong with an incremental model?

For the AI only: day to day this table only deals with what's new, and leaves alone what's been worked out already. When the sums change, it all has to be built again once, with `--full-refresh`. I'll run that tonight when it's quiet, compare it with the raw table, and then let you know. It can miss rows that arrive late, keep rows that were changed or deleted, and mix old and new logic in one table. So I filter on arrival time, set a unique key, compare totals with the source, and do a full refresh when the logic changes.

### Next

Somebody's changed the price, and nobody remembers what it was before. Take its picture every night.
