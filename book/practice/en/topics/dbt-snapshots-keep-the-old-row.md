---
name: Take its picture: snapshots remember how it used to be
line: The price had changed. Asked for the old one, three people gave three numbers.
need: Have done “Look it over before you take it”, and it helps to have met valid_from and valid_to
time: 55 min
out: A price history that grows by itself, and amounts worked out at the price of the day
where: signup-db
checked: 2026-12-31
---
## Explanation

The shop on the corner sells bubble tea now.

Before that, I said, it was a shoe repairer. The neighbour across the hall said it was a video shop. Mum said we were both wrong, and they’d sold fish tanks.

Later I found a photo on an old phone. It was of a hailstorm. On the left you could see half a sign, and it said QUATICS. There was a date underneath. Mum didn’t say anything. She just put the kettle on.

### The old one isn’t there any more

There are shops like that in our systems, too. A price list has one row for each subject, and English is 480. Somebody changes it to 520, and the 480 is gone. Nobody’s done anything wrong. A price list’s only there to say what it costs now.

The trouble comes when you ask about before. That signup in March, what price was that at? Whoever changed it doesn’t remember, and you can’t tell from the table that it was ever changed.

If the table’s yours, you can look after that yourself. When something changes you start a new row, and write from which day to which day. But the price list belongs to somebody else. They change it their own way, and they aren’t going to keep the old one for you. Then there’s only one thing left, and that’s to go and take a picture of it every so often.

### The one with the camera

dbt calls this a **snapshot**. You tell it which table to photograph, which column says who’s who, and which columns to watch. Each time you type `dbt snapshot`, it compares what’s there now with last time. If it’s the same, it does nothing. If it’s different, it writes “until now” on the old row and adds a new one.

For the shop, it’s written like this:

```yaml
snapshots:
  - name: shop_history
    relation: source('street', 'shops')
    config:
      unique_key: corner
      strategy: check
      check_cols: [shop]
```

I took three pictures, and the sign changed once in between. These are the two rows that came out, with only the date part of the times:

```text
   corner   |    shop    |    from    |     to     
------------+------------+------------+------------
 south-east | fish tanks | 2026-12-30 | 2026-12-30
 south-east | bubble tea | 2026-12-30 | 
(2 rows)
```

Three pictures and only two rows, because one of the times nothing had changed. The one with nothing under “to” is how it is now. In the real table those two columns are called `dbt_valid_from` and `dbt_valid_to`, and they go down to the second and beyond. There are two more that it uses for its own bookkeeping.

### Which day does it write down?

This is an easy one to get wrong. Those two times are when it **saw** it, not when the shop really changed its sign. If it changed on Monday and you didn’t go past with the camera until Wednesday, the photo says Wednesday.

Some tables have a column of their own for when a row was last changed. If you can trust it, you can have the snapshot watch that column with `strategy: timestamp`, and the dates are a lot closer. If there isn’t one, take pictures more often. Once a night, and you’re out by a day at most.

That’s also why you should say what it is when you use it: this is the history as we saw it.

### Between two photos

You take one a day. In the morning the price goes up to 520, and in the afternoon it’s put back, and there’s nothing in the photos at all. Whatever was sold at 520 in those few hours doesn’t match any row.

Our photo of the hailstorm has two years with nothing on either side of it. There may well have been a video shop, and nobody took its picture. The neighbour still says so.

If you can’t afford to miss any, photos won’t do. Whoever makes the change has to leave a row behind every time. If you can get them to, ask. If you can’t, take pictures in the meantime.

### You can’t afford to lose it

Delete any other model, run it again, and it’s back, because the raw data’s still there. Not this one. What it remembers isn’t anywhere else any more, and if you delete it, it’s really gone. So give it a drawer of its own, away from everything else, back it up, and go round it when you’re clearing out.

And start early. The photos only go back to the day you began, and you can’t fill in what came before. So if you think somebody might ask one day, start taking them today, even if you don’t know yet what you’ll use them for.

Last week there was a sheet of paper up in the bubble tea shop: LEASE FOR SALE. I took a photo on my way past.

## Topic · Take its picture: snapshots remember how it used to be

### Before we start

1. Have you done “Look it over before you take it”?
2. Have you kept old versions of a row before? What do `valid_from` and `valid_to` mean? If you haven't, we'll take longer today over the bit that joins by the day it happened.

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Every time the price list changes, last month's fees change too**
> The price list belongs to the enrolments office. It only has the prices as they are now, and they change them right there in the row. The monthly report multiplies by it, so with every change all the earlier months go up or down as well.
> The office says their system isn't going to change, and if we want a history we'll have to keep it ourselves.
> Done means: from today on, every change of price we see is kept. Fees are worked out at the price on the day of the signup. And we can say from which day this history starts, and what it can miss.

The prices are all made up.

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

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `prices` or `price_signups`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

See whether any names are taken first: `ls models/prices snapshots`. You want `No such file` for both. The history goes in a drawer of its own called `lesson_history_dbt`. Check that one too, and it should be 0:

```bash
psql -Atc "SELECT count(*) FROM pg_namespace WHERE nspname = 'lesson_history_dbt'"
```

`by_hand/prices.sql`:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.prices, lesson_raw.price_signups CASCADE;
CREATE TABLE lesson_raw.prices (subject text PRIMARY KEY, price integer NOT NULL);
INSERT INTO lesson_raw.prices VALUES ('English', 480), ('Maths', 520), ('Coding', 1200);
CREATE TABLE lesson_raw.price_signups (id text PRIMARY KEY, subject text NOT NULL, signed_at timestamp NOT NULL);
INSERT INTO lesson_raw.price_signups VALUES ('01', 'English', now()), ('02', 'Coding', now());
```

`models/prices/prices_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: prices
      - name: price_signups
```

`models/prices/signup_amounts.sql`, the way it's worked out now:

```sql
SELECT s.id, s.subject, s.signed_at, p.price
FROM {{ source('raw', 'price_signups') }} s
JOIN {{ source('raw', 'prices') }} p ON p.subject = s.subject
```

Type `psql -f by_hand/prices.sql`, then `uv run dbt run --select prices`, and look at `lesson_dbt.signup_amounts`. It's 480 and 1200.

We're pretending today that time goes by very quickly. Every change of price and every signup in the steps happens there and then, a few seconds apart, so the order matters.

### Quick checks

1. (Step 1) The price list only has today's prices. Can you find out what was charged last month?
2. (Step 3) You've taken a picture every night for six months, and there are three rows for English in the history. How many times did you see it change?
3. (Step 4) Somebody deletes the history table. If you run it again, does it come back?

### Goals

- Take pictures of a table that belongs to somebody else, and read the extra columns.
- Join to the row that was true at the time, by when a thing happened.
- Say what a snapshot can miss, and why you mustn't delete it.

### Leave out

How to write the `timestamp` kind, how to record rows deleted from the raw table, how other databases write it, and picking up the changes one by one as they're made (CDC).

### References

<https://docs.getdbt.com/docs/build/snapshots>
<https://docs.getdbt.com/reference/commands/snapshot>
<https://docs.getdbt.com/reference/resource-configs/hard-deletes>
<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change English to 520, look at `signup_amounts`, and change it back to 480 | 01 turned into 520 and nobody touched it. I can say why |
| 2 | Write `snapshots/price_history.yml` and take the first picture. Change nothing, and take another | 3 rows, and `dbt_valid_to` is empty in all of them. After the second picture there are still 3 |
| 3 | Change English to 520 and take a picture. Add another signup for English. Then try a price that's changed and changed back | Two rows for English, and the old one has a time when it ended. The one that was changed and changed back left no trace |
| 4 | Have `signup_amounts` join to the history. Deal with the ones who signed up before the first picture | 01 is 480, and the new one, 03, is 520. Not one's been lost |
| 5 | Write the note about the change and two sentences for the enrolments office, and answer a review comment | It says from which day there's a history, what it can miss, and that nobody's to delete that drawer |

### Tutor notes and answer key (for the AI only)

**Step 1**

`UPDATE lesson_raw.prices SET price = 520 WHERE subject = 'English';` goes in `by_hand/price_520.sql`, because it's needed again later. The one that puts it back goes in `price_480.sql`. Hints in order: is there a price in the signups table? Then where does `signup_amounts` get it from?

Ask before moving on: If you wrote the price of the day into the signup's own row when they signed up, wouldn't that settle it?

Listen for: Yes, that's the best way. If you can get the signup system to keep it like that, ask for it. Today they won't change it, so all we can do is keep it on our side.

**Step 2**

Give me the smallest shape: `snapshots`, `name`, `relation`, `config`. Have me fill in `schema: lesson_history_dbt`, `unique_key`, `strategy: check` and `check_cols`.

If you don't write a `schema`, it ends up in the same drawer as everything else. If you do, dbt puts the name of your own drawer in front of it, and it turns into `lesson_dbt_lesson_history_dbt`. Look at the line it prints and see where it was built. Add the small macro from “What it looks like when it's done”, and it uses the name just as it's written. If I've never seen a macro, just give it to me and say one thing: this changes how dbt makes up names, for the whole project.

The drawer that got built before the macro was there is one I made myself. Check the name, and then delete it.

Type `uv run dbt snapshot --select price_history`. Hints in order: what's different between what it printed the two times? The second time it's `INSERT 0 0`.

Ask before moving on: Why can't it go in `lesson_dbt` like the other models?

Listen for: You can delete all of `lesson_dbt` at any time and build it again, and that's just what we did in the first topic. If you delete this one, it's gone.

**Step 3**

The order is: `price_520.sql`, take a picture, then add `INSERT INTO lesson_raw.price_signups VALUES ('03', 'English', now());`.

Look at the table: `SELECT subject, price, dbt_valid_from, dbt_valid_to FROM lesson_history_dbt.price_history ORDER BY subject, dbt_valid_from`. Four rows.

Try what it misses: change Maths to 999, change it back to 520, and take a picture. There's still one row for Maths.

Have a look at the clocks on both sides. Neither `dbt_valid_from` nor `signed_at` has a time zone written on it. Today both go by the time zone of this connection to the database, so they agree. A real signup system might write UTC, hours apart, and you have to ask before you join them.

And mention that `dbt build` takes pictures too, so you don't have to type it separately.

Ask before moving on: The price was changed at ten in the morning, and the picture isn't taken until two at night. What do the ones who signed up in between get?

Listen for: The old price, which is wrong. So either take pictures more often, or ask the office to say when they're changing a price, and take one there and then.

**Step 4**

Give the request only: join to the row that was true at the time. Use a left join, and don't lose anybody.

01 and 02 signed up before the first picture, so they don't match anything, and the price is empty. Have me say what to do about it.

One way: anything before the first picture counts as the earliest row, so you treat the earliest `dbt_valid_from` for each subject as “since always”. That's our guess. It has to go in the note, and we ask the office whether the prices were changed before that. Hints in order: use `row_number()` or `min() OVER` to find the earliest row for each subject. Count them after the join, three, and none of the prices empty.

Ask before moving on: Can somebody reading the report tell what we guessed from what we saw?

Listen for: No, unless you write it down. You could add a column that says “before the first picture”, or only say in the note from which day it's exact.

**Step 5**

The two sentences for the office: please tell us on the day you change a price. And were any changed before this year, and is there an old price list?

The note about the change is three to five sentences: from which day there's a history. Before that it's a guess from the earliest picture. If something's changed and changed back in one day, we don't see it. `lesson_history_dbt` mustn't be deleted, it has to be backed up, and who looks after it.

The review comment: “Now that we've got snapshots, let's take one of every raw table, just in case.” Have me answer it. Hints in order: comparing two hundred thousand check-ins every night, what's that for? Which tables get changed right there in the row, and have people asking about them afterwards?

Ask before moving on: Is there anything in what they're worried about?

Listen for: Yes. You can't fill in history afterwards, and each day you wait is a day less. So it isn't none of them, it's choosing. The ones that get changed in place, where the change affects money, take those first, and start now. The ones that only ever get added to, like check-ins, don't need it.

### Quick check answers (for the AI only)

1. No, it's been written over.
2. Twice. The first row was there when you started, and after that there's one more for each change.
3. No. You can only start taking pictures again from now.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `snapshots/price_history.yml`:

```yaml
snapshots:
  - name: price_history
    relation: source('raw', 'prices')
    description: One row is the price of one subject over a stretch of time, counted from when we saw it. Don't delete this. It can't be filled in again
    config:
      schema: lesson_history_dbt
      unique_key: subject
      strategy: check
      check_cols: [price]
```

`macros/generate_schema_name.sql`, which uses the `schema` just as it's written, with nothing in front:

```sql
{% macro generate_schema_name(custom_schema_name, node) -%}
  {{ custom_schema_name | trim if custom_schema_name else target.schema }}
{%- endmacro %}
```

`models/prices/signup_amounts.sql`:

```sql
WITH history AS (
  SELECT subject, price, dbt_valid_to,
    CASE WHEN dbt_valid_from = min(dbt_valid_from) OVER (PARTITION BY subject)
      THEN '-infinity'::timestamp ELSE dbt_valid_from END AS valid_from
  FROM {{ ref('price_history') }}
)
SELECT s.id, s.subject, s.signed_at, h.price
FROM {{ source('raw', 'price_signups') }} s
LEFT JOIN history h
  ON h.subject = s.subject
  AND s.signed_at >= h.valid_from
  AND (s.signed_at < h.dbt_valid_to OR h.dbt_valid_to IS NULL)
```

The small macro's for practice. When several people share a database, there's a reason for putting something in front: yours and mine don't run into each other.

### Common mistakes (for the AI only)

- Thinking `dbt_valid_from` is when the price was changed.
- Joining only on the subject and not on the dates, so for the one that changed price, one signup turns into two.
- Clocks in different time zones, a few hours apart, and the ones from the day the price changed come out wrong.
- Clearing up the practice tables, and deleting the drawer with the history while you're at it.
- Remembering three months later that you wanted a history, and only then starting to take pictures.

### Explain it back

Accounts ask, “When exactly did English go up to 520?” What do you say? And what does a dbt snapshot give you, and what can it miss?

For the AI only: we saw it today, when we took this picture. The time before, it was still 480, so it was changed somewhere between the two. For the exact moment you'd have to ask the enrolments office. Whether it was ever changed before that, we have no record. A snapshot checks a table on a schedule and keeps a new row each time something changes, with the dates we saw it. It misses changes that happen and revert between two runs, and it can't recover anything from before the first run.

### Next

There's a column nobody can explain, and nobody dares to delete it. Write down what it is, and find out who's using it.
