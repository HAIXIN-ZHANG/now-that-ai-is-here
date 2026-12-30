---
name: Numbers that arrive late
line: Yesterday’s number is different again today. Nobody’s touched it.
need: Have done “What does one row mean?”, and can write a transaction
time: 60 min
out: A nightly summary that goes back and corrects itself, and catches up even after missing three days
where: signup-db
checked: 2026-12-31
---
## Explanation

The postcard came on Tuesday. The person who’d sent it had been home for three weeks by then, and was sitting across the table from me peeling a mandarin.

There was sea on the front. On the back it said, Got here, it’s so hot. It was dated the sixth of last month.

I got your card, I said. Which card? said Gus.

### Two dates

Everything has two dates, the day it happened and the day you found out. Mostly they’re close together, so close that you forget there are two.

The program that does the summary gets up in the middle of the night, adds up yesterday, and writes one row. The third, two thousand three hundred. Then it goes back to bed.

Two days later one of the rooms gets its internet fixed, and sends in a few payments from the afternoon of the third. It says the third on them, but the row for the third’s already been written. When the program gets up tonight, it adds up the fifth. So those few just stay there in the database, and nobody ever adds them in.

Nothing’s wrong, and there’s no error. It’s only that at the end of every month, it all adds up to a bit less than the bank has. It isn’t much. Whoever looks into it usually suspects the bank first, and then the rooms, and only at the very end thinks of the one who gets up at night. It’s always on time, and it’s never had a day off.

### Look at it from the day they arrived

The reason is that the program’s asking the wrong question. It asks, what happened yesterday? What it ought to ask is, **what’s arrived since I was last up, and which days is that about?** Then it does those days over again, the whole day each time.

So every row that comes in gets a stamp for when it arrived, on top of the date it happened. It’s often called `loaded_at`. The post office stamps things for the same reason.

Look at a few postcards. The last time you counted was the twentieth. You’re up again now. Which days have to be counted over?

```sql
WITH cards (who, written_on, arrived_on) AS (
  VALUES ('Gus', '2026-05-06'::date, '2026-05-27'::date),
         ('Nan', '2026-05-19', '2026-05-20'),
         ('Walt', '2026-05-20', '2026-05-22'),
         ('Bea', '2026-05-06', '2026-05-09')
), touched AS (
  SELECT DISTINCT written_on FROM cards WHERE arrived_on > '2026-05-20'
)
SELECT written_on, count(*) AS cards FROM cards
WHERE written_on IN (SELECT written_on FROM touched)
GROUP BY written_on ORDER BY written_on;
```

It prints:

```text
 written_on | cards 
------------+-------
 2026-05-06 |     2
 2026-05-20 |     1
(2 rows)
```

For the sixth it counts two. Bea’s came long ago, and it gets counted again along with the other. Don’t just add the new one on top. If you do, and then run it again, it goes on top twice. Do the whole day over, and it’s the same number however many times you run it.

### Remember how far you’d counted

“Since I was last up” can’t be a guess. Write it down, one row: counted up to such and such a time. When it gets up it looks at that first, and when it’s done it changes it. Doing the summary and changing that row go together as one piece of work. If it breaks halfway, it’s as if it had never got up, and next time it starts from the same place.

There’s another good thing about writing it like this. Say the machine’s been broken for three days, and nobody got up to count. Once it’s mended, one run is enough. It counts from where it was three days ago right up to now, and you don’t have to make up the days one by one.

When you count, it doesn’t hurt to look back a little further, an hour more, say. Some rows get their stamp at one fifty-nine, and by the time they’re really in, it’s two minutes past two. They slip through exactly between two runs. Seeing them twice does no harm. You’re doing the whole day over anyway, so nothing gets counted double.

### So when does the number count?

When late numbers come in, the report you read yesterday is different today. People who read reports don’t like that.

There’s no way round it. All you can do is say so beforehand. You could put “as of two this morning” next to it. Or you agree on a day: on the fifth of each month the books are closed, and whatever comes after that doesn’t change last month, but goes on a line of its own, “late from last month”. Accounts mostly prefer the second.

Closing the books doesn’t say the number can’t be wrong any more. It says that from that day on, nobody changes it without somebody knowing.

Agree on whatever you like. Before you do, look at how late the late ones usually are. If nine out of ten are in within two days, you can tell people that anything from the last three days may still move, and if anything older than that moves, they should ask.

And don’t keep everybody waiting for the sake of the last one. Give them what you have and write down what’s still missing. That’s more use than a complete one at the end of the month.

Gus had finished with the mandarin and gave me half. I put the postcard in the calendar, at the sixth of last month.

## Topic · Numbers that arrive late

### Before we start

1. Have you done “What does one row mean?”
2. In the reports you've seen, does yesterday's number ever change a couple of days later? Has anybody ever told you why?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The daily numbers add up to 1680 less than the bank**
> At two every night, `nightly.sql` adds up the fees for the day before and writes one row. For March 1 to 3 the daily rows come to 3680, and the bank has 5360.
> Some of the rooms have bad internet, and a day's signups only come through on the second or third day after.
> Done means: the daily rows add up to the same as the bank. If it misses a few days, one run makes it all up. Two runs on the same night don't change the numbers. And the people who read it know which days have just changed.

The money and the dates are made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_late'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_late` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_late CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `late`. If there's one already, choose another name. All of today's files go in it. `late/seed.sql`:

```sql
SET search_path TO lesson_late;
DROP TABLE IF EXISTS raw_signups, daily_fees, runs;
CREATE TABLE raw_signups (id text PRIMARY KEY, signed_on date NOT NULL, fee integer NOT NULL, loaded_at timestamp NOT NULL);
INSERT INTO raw_signups VALUES
  ('01', '2026-03-01', 480, '2026-03-02 01:00'), ('02', '2026-03-01', 520, '2026-03-02 01:00'),
  ('03', '2026-03-01', 480, '2026-03-02 01:00'), ('04', '2026-03-02', 520, '2026-03-03 01:00'),
  ('05', '2026-03-02', 1200, '2026-03-03 01:00'), ('06', '2026-03-01', 1200, '2026-03-04 01:00'),
  ('07', '2026-03-03', 480, '2026-03-04 01:00'), ('08', '2026-03-02', 480, '2026-03-05 01:00');
CREATE TABLE daily_fees (day date PRIMARY KEY, fees integer NOT NULL, signups integer NOT NULL);
```

To keep it simple, none of the times have a time zone. Take them as local time at the school.

`late/nightly.sql` is what runs every night now. Don't change it yet. `:'day'` and `:'now'` are handed in from outside when it runs. `now` stands in for the clock that night, so it can't see signups that haven't arrived yet:

```sql
SET search_path TO lesson_late;
INSERT INTO daily_fees
SELECT signed_on, sum(fee), count(*) FROM raw_signups
WHERE signed_on = :'day' AND loaded_at < :'now'
GROUP BY signed_on;
SELECT * FROM daily_fees ORDER BY day;
```

Run `psql -f late/seed.sql`, and then pretend three nights go by:

```bash
psql -v day=2026-03-01 -v now='2026-03-02 02:00' -f late/nightly.sql
```

```bash
psql -v day=2026-03-02 -v now='2026-03-03 02:00' -f late/nightly.sql
```

```bash
psql -v day=2026-03-03 -v now='2026-03-04 02:00' -f late/nightly.sql
```

### Quick checks

1. (Step 1) A signup from March 1 only comes through on March 4. Will a program that adds up “yesterday” ever add it in?
2. (Step 2) One of March 2's amounts has been corrected to something smaller, with a new stamp. You only add the new row on top. What happens?
3. (Step 3) “How far you'd counted” has been written down wrongly as next week. What happens when it runs tomorrow night?

### Goals

- Tell the day something happened from the day you found out.
- Start from what's just arrived, find the days it's about, and do those whole days over.
- Write down how far you've counted, and catch up in one go after missing some runs.

### Leave out

Data that comes in every minute, setting up the timer, Airflow, how to redo only a small part of millions of rows, and time zones.

### References

<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/late-arriving-fact/>
<https://www.postgresql.org/docs/current/app-psql.html#APP-PSQL-VARIABLES>
<https://www.postgresql.org/docs/current/sql-createtable.html>
<https://www.postgresql.org/docs/current/tutorial-transactions.html>
<https://www.postgresql.org/docs/current/sql-insert.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run the three nights, compare with adding up `raw_signups` directly, and find the two that were missed | I can say it's 06 and 08, and how many days late each was. When I run the same night again, I see `duplicate key` |
| 2 | Make `nightly_again.sql`: remember how far it's counted, find out which days the new ones are about, and do those whole days over | Run the seed again, then four nights, the last at two o'clock on March 5: 2680, 2200 and 480, 5360 altogether |
| 3 | Pretend it was missed: run the seed again, and then only the run on March 5. Then the same one once more | Exactly the same as running all four nights. The second time, no day changes |
| 4 | Have it print which days changed this time, from what to what. Write the note about the change, and answer a review comment | The fourth night prints March 2, from 1720 to 2200. The note says for how many days the numbers may still move |

### Tutor notes and answer key (for the AI only)

**Step 1**

The daily rows: 1480 for the first, 1720 for the second, 480 for the third, 3680 altogether. Added up directly with `SELECT signed_on, sum(fee) FROM lesson_late.raw_signups GROUP BY 1 ORDER BY 1`, it's 2680, 2200 and 480. Hints in order: which two days are different? Look at the signups for those days. What's special about `loaded_at`?

The essential point: 06 is from the first and only arrived in the early hours of the fourth. What the program added up that night was the third. 08 is from the second and only arrived on the fifth.

Ask before moving on: What if it added up the last three days every night?

Listen for: Much better, and very common, and enough as long as nothing's more than three days late. Whatever comes on the fourth day still gets missed. And you wouldn't know whether anything had been.

**Step 2**

Give the request only: another table, `runs`, where one row is one run and says how far it counted. The script finds what's new first, works out which days that is, deletes the daily rows for those days, does the whole days over, and writes a row in `runs` at the end. All in one transaction.

Hints in order: new means `loaded_at >=` how far it got last time, and `loaded_at <` now. The first time there is no last time, so use `coalesce(max(upto), '-infinity')`. Put the days into a temporary table first, as both the deleting and the adding need it. When it does a whole day over, it adds up everything for that day, whether it's just come in or came long ago, as long as it's not later than `now`.

The clock on the four nights: two o'clock on March 2, 3, 4 and 5. `-v day=` isn't needed any more.

Ask before moving on: Why not write `UPDATE daily_fees SET fees = fees + the new ones`?

Listen for: If it breaks and you run it again, it gets added twice. And if an amount's been corrected, the sum comes out wrong as well. If you do the whole day over, you don't have to think about what it was before.

**Step 3**

Run `seed.sql` again, and then only the night of March 5. All three days have their numbers. Run it once more, and nothing changes.

Have me imagine moving the `INSERT` into `runs` to after the `COMMIT`. If it breaks in between, what happens? And if it were written the other way round, first of all? Hints in order: it writes down how far it's counted, then goes to add up, and breaks in the middle. Will anybody ever look at those rows again?

Ask before moving on: One of the new rows says 1:59 in `loaded_at`, and it wasn't really saved until 2:01. What happens?

Listen for: The two o'clock run can't see it, and the next one starts from two, so it's missed. When you look for new ones, go back an hour more. It does whole days over anyway, so seeing something twice doesn't count it twice. Have me add that and run it again. The numbers are the same.

**Step 4**

Give the request only: before deleting, keep the old numbers for those days, and at the end print which day, from what, to what, and only the ones that changed. Hints in order: put one more column in the temporary table for the old number. If the old one's empty, that day has a number for the first time, so compare with `IS DISTINCT FROM`.

The note about the change is three to five sentences: which two signups the 1680 is and why they kept getting missed, how it finds them now, how to make up for missed runs, and for how many days the numbers may still move.

The review comment: “Just empty the whole daily table every night and work it all out again. All this code!” Have me answer it. Hints in order: there are eight rows now. How many in a year? And the months where the books are closed, would they change too?

Ask before moving on: When would they be right?

Listen for: Right now, very much so. With a few tens of thousands of rows, doing it all over takes seconds, and it's short and hard to get wrong. If you want to keep this version, you have to be able to say why: the table's very big, or you need to know which days changed. If you can't, use theirs.

### Quick check answers (for the AI only)

1. No. That night it's adding up the third.
2. The old one hasn't been taken off, and the new one goes on top, so there's too much for that day. It only comes out right if you do the whole day over.
3. Whatever arrives in the next few days, it takes as counted already. It doesn't look at any of it, and there's no error.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `nightly_again.sql`:

```sql
SET search_path TO lesson_late;
CREATE TABLE IF NOT EXISTS runs (upto timestamp PRIMARY KEY);
BEGIN;
CREATE TEMP TABLE touched ON COMMIT PRESERVE ROWS AS
SELECT days.day, d.fees AS before
FROM (
  SELECT DISTINCT signed_on AS day FROM raw_signups
  WHERE loaded_at >= (SELECT coalesce(max(upto), '-infinity') - interval '1 hour' FROM runs)
    AND loaded_at < :'now'
) AS days
LEFT JOIN daily_fees d USING (day);

DELETE FROM daily_fees WHERE day IN (SELECT day FROM touched);
INSERT INTO daily_fees
SELECT signed_on, sum(fee), count(*) FROM raw_signups
WHERE signed_on IN (SELECT day FROM touched) AND loaded_at < :'now'
GROUP BY signed_on;
INSERT INTO runs VALUES (:'now') ON CONFLICT DO NOTHING;
COMMIT;

SELECT t.day AS changed_day, t.before AS was, d.fees AS now_is
FROM touched t JOIN daily_fees d USING (day) WHERE t.before IS DISTINCT FROM d.fees ORDER BY 1;
SELECT * FROM daily_fees ORDER BY day;
```

In real use, the database stamps `loaded_at` itself with `DEFAULT now()`, and it doesn't come from the file. `now` doesn't have to be handed in from outside either.

### Common mistakes (for the AI only)

- Going by `signed_on` to decide what's new. What's late is never new.
- Writing down how far it's counted before doing the work. If it breaks in the middle, nobody ever looks at those rows again.
- Only adding the new ones on top.
- There's no daily row at all for the day that arrived late, so the `UPDATE` changes nought rows, and there's no error.
- The numbers changed and nobody said so. The people who read the report find out for themselves.

### Explain it back

A teacher asks, “Yesterday the second was 1720, and now it's 2200. How come?” What do you say? And how do you handle data that arrives late?

For the AI only: one of the rooms has bad internet. A signup for 480 from the second only came through in the early hours of today, and it's been added to the second. The money was taken on the second, so that's where it belongs. Anything from the last three days may still move, and when it does, the report says so. In general, I store when each row arrived as well as when it happened. Each run looks at what's arrived since the last one, finds the days it belongs to and does those whole days over, so running it again is safe.

### Next

One word, three numbers: how many people did sign up in March?
