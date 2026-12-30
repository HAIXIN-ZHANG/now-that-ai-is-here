---
name: Three nights missed: make them up one day at a time
line: On the last of January he wrote thirty days of diary. It was sunny on every one of them.
need: Have done “your first cron”, and can write a transaction. “Numbers that arrive late” helps too
time: 60 min
out: A script you can tell which day to make up, and that carries on from where it broke
where: signup-db
checked: 2026-12-31
---
## Explanation

It’s the last day of the summer holidays, and my cousin’s at the kitchen table catching up on his holiday diary. Thirty pages, all of them due tomorrow.

It goes quickly. January 3, sunny, today I went for a swim. January 4, sunny, today I went for a swim. At the nineteenth he looks up and says, did it rain on the nineteenth?

Nobody can remember. He puts sunny.

### You’re making up that day, not today

The machine was off for three nights. Now it’s fixed, and there are three rows missing. The most obvious thing is to run the nightly script three more times.

You get three rows, and all three have the same number in them.

That’s because the script says “today”. How many people are enrolled today, write it down. It had always been run on the night itself, so it had never been wrong. Run it three days late, and what it counts is still today, but what it writes at the top is the nineteenth. Sunny.

So a nightly job shouldn’t say “today” in the first place. It should say “which day”, and be told from outside. On an ordinary night, tell it yesterday. To make one up, tell it the nineteenth. **It’s the same job either way, only the date’s different.** Going back and filling in like this is called a backfill.

### What was it like on that day?

It isn’t enough to get the date right. The number has to be that day’s number too. Some you can look up again, and some you can’t.

A beach house has a guest book, and it says who arrived when, and who left when. To find out how many people were there on the tenth, count the ones who arrived by the tenth and left after it:

```sql
WITH guests (name, came_on, left_on) AS (
  VALUES ('Hugo', '2026-01-01'::date, '2026-01-12'::date), ('Bea', '2026-01-09', NULL), ('Walt', '2026-01-15', NULL)
)
SELECT day::date, count(name) AS there
FROM generate_series('2026-01-10'::timestamp, '2026-01-16', '3 days') AS day
LEFT JOIN guests ON came_on <= day AND (left_on IS NULL OR left_on > day)
GROUP BY day ORDER BY day;
```

It prints:

```text
    day     | there 
------------+-------
 2026-01-10 |     2
 2026-01-13 |     1
 2026-01-16 |     2
(3 rows)
```

If the book only said who’s here now, and people got crossed out as they left, you could never find out how many there were on the tenth. With that kind, all you can do is be honest and write “no record”. An empty box beats sunny.

### One day at a time

Three days, so run it three times, and let each run look after one day. Don’t be in a hurry and write a single statement that does all three.

With three days there’s not much in it. Make it three hundred, all in one statement. It’s been going for forty minutes, it breaks in the last five, and the first thirty-five were for nothing.

One day at a time, it stops at the day that broke. The ones before it are done, and you carry on from there. If one day comes out wrong, you only do that day over. Each day’s a piece of its own. Either it’s there or it isn’t.

And doing it over has to be safe. Delete that day’s row first, then put the new one in, and do both of them together. Make up the same day twice, and there’s still one row.

### Let it say who’s missing

Don’t try to remember which days are missing. Every night, when it’s done, it makes a note: this date, finished. When there’s catching up to do, hold the calendar against the notebook. Whatever isn’t in the notebook is missing.

Only finished days go in the notebook. One that started and didn’t finish doesn’t count, and it gets its turn again next time.

That way you don’t even have to know how many days it was off. Run the catching-up script once, and it finds them itself and does them itself, one day at a time. If none are missing, it does nothing.

### Somebody else is running while you catch up

You’re in the middle of catching up at night, two o’clock comes round, and the ordinary one gets up too. Now there are two of them writing the same day. So you need a lock. Whoever gets there first goes first, and the other one waits. The database has one ready, and it takes one line.

And the ordinary night and the catching up had better be the same script. If there are two versions, then half a year on, one of them hasn’t been changed.

When you’ve caught up, say so. Those days were empty and now they’ve got numbers in them, and people who read the report will wonder.

My cousin’s diary came back with a tick on every page. There was one with a question mark next to it, January 26. It said, sunny, today I went to school.

## Topic · Three nights missed: make them up one day at a time

### Before we start

1. Have you done “your first cron”? It's fine if you haven't. We won't put anything on a real timer today. It's all typed by hand.
2. Is there a number you know of that nobody can ever find out again once the day's gone?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The number of people enrolled is empty from March 3 to 5**
> Every night we count how many people are still enrolled. The machine was off for three nights and wasn't fixed until the sixth. Somebody ran the script again to make up for it, and now there's a row for the third with the same number as the sixth. The school says that's wrong, because one of them hadn't left yet on the third.
> Done means: all three missing days are there, with the numbers of those days. If it breaks halfway, running it again carries on. And if the machine's ever off again, typing one line makes it all up.

The names are all made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_catch'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_catch` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_catch CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `catch`. If there's one already, choose another name. `catch/seed.sql`:

```sql
SET search_path TO lesson_catch;
DROP TABLE IF EXISTS signups, daily_active, runs;
CREATE TABLE signups (id text PRIMARY KEY, student text NOT NULL, signed_on date NOT NULL, cancelled_on date);
INSERT INTO signups VALUES
  ('01', 'Lin', '2026-02-20', NULL), ('02', 'Nadia', '2026-02-25', '2026-03-04'), ('03', 'Joe', '2026-03-01', '2026-03-06'),
  ('04', 'Priya', '2026-03-02', NULL), ('05', 'Theo', '2026-03-03', NULL), ('06', 'Mina', '2026-03-05', '2026-03-06'),
  ('07', 'Colin', '2026-03-06', NULL);
CREATE TABLE daily_active (day date PRIMARY KEY, students integer NOT NULL);
CREATE TABLE runs (day date PRIMARY KEY, finished_at timestamptz NOT NULL);
INSERT INTO daily_active VALUES ('2026-03-01', 3), ('2026-03-02', 4);
INSERT INTO runs VALUES ('2026-03-01', '2026-03-02 02:00+00'), ('2026-03-02', '2026-03-03 02:00+00');
```

`catch/nightly.sql`, the one that runs every night now. Don't change it yet:

```sql
SET search_path TO lesson_catch;
INSERT INTO daily_active SELECT :'day', count(*) FROM signups WHERE cancelled_on IS NULL;
SELECT * FROM daily_active ORDER BY day;
```

What's been agreed: on the day somebody cancels, they no longer count as enrolled. If `cancelled_on` is March 6, they count on the fifth and not on the sixth. Today we're pretending it's the morning of March 7, so the last day to count is the sixth.

Run `psql -f catch/seed.sql`, then look at what it makes of the third:

```bash
psql -v day=2026-03-03 -f catch/nightly.sql
```

If you use Docker, that's `psql -v day=2026-03-03 < catch/nightly.sql`, and the same goes for the ones after it.

### Quick checks

1. (Step 1) The script says `cancelled_on IS NULL`, and you go back today to make up the third. Is somebody who cancelled on the fourth in the count?
2. (Step 2) You delete the third's row and then insert the new one, without tying them together in a transaction. It breaks in between. How many rows are left for the third?
3. (Step 3) You've got a year to make up, one day at a time, and it breaks on day 200. How much was for nothing?

### Goals

- Change a nightly job so that it does whichever day you give it.
- Have the catching-up script find what's missing by itself, do one day at a time, and carry on after a break.
- Say which numbers can be made up later and which can't.

### Leave out

Making up several jobs that depend on each other, splitting up hundreds of days between several workers, backfill in Airflow, and saving on computing you pay for.

### References

<https://www.postgresql.org/docs/current/functions-srf.html>
<https://www.postgresql.org/docs/current/app-psql.html#APP-PSQL-VARIABLES>
<https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS>
<https://www.postgresql.org/docs/current/sql-insert.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Count by hand how many there should be on each day from the third to the sixth, and compare with what it made up | By hand it's 5, 4, 5, 4. It put 4 for the third. I can say who's missing, and why |
| 2 | Write `day.sql`: it does whichever day you give it, deletes first and then inserts, makes a note, and it's all in one transaction | The third is 5. The same day run three times is still one row. Doing the first and the second again changes nothing |
| 3 | Write `missing.sql` to find what's missing, then `catch_up.sh` to make it up one day at a time | It prints four days, the 3rd, 4th, 5th and 6th. Run again, it says nothing's missing |
| 4 | Make it break on the fifth on purpose, see whether the ones before are there, mend it and run it again. Then add the lock and try it with two terminals | When it breaks, the third and fourth are already in. Run again, it only does the fifth and sixth. With two at once, the later one waits |
| 5 | Write the note about the change, and answer a review comment | It says which days were made up and how they differ from before. The ordinary night uses the same `day.sql` |

### Tutor notes and answer key (for the AI only)

**Step 1**

The third: Lin, Nadia, Joe, Priya, Theo, 5. On the fourth Nadia cancels, 4. On the fifth there's Mina as well, 5. On the sixth Joe and Mina cancel and Colin comes, 4. Hints in order: was Nadia still there on the third? And `IS NULL` is asking about which moment?

Ask before moving on: For the sixth, if the old script had run that night, would it have been right?

Listen for: Yes, 4. On the night itself, “now” is that day. That's why it was right all year and nobody noticed.

**Step 2**

Leave the wrong row where it is for now. `day.sql` ought to replace it by itself.

Give the request only: who was enrolled on `:'day'`, meaning they'd signed up by that day, and either haven't cancelled or cancelled later than that day. Hints in order: `DELETE` that day first, then `INSERT`. The note in `runs` uses `ON CONFLICT (day) DO UPDATE`. All three statements go between `BEGIN` and `COMMIT`.

Run the first and the second once each as well. They're still 3 and 4, and that's what shows that the new way of counting agrees with what was counted on the night.

Ask before moving on: What if somebody had deleted Nadia's whole row?

Listen for: Then it can't be made up. The third would be one short, and there'd be no sign of it. You'd have to rely on what was counted that night, or on having kept the history all along.

**Step 3**

Run the seed again first, so we're back to four days missing.

`missing.sql`: from the earliest day in `runs` to `:'until'`, the ones that are on the calendar and not in `runs`, in order of date.

`catch_up.sh` is given a date and makes up everything to that day: `./catch/catch_up.sh 2026-03-06`. Hints in order: `psql -At` prints the data and nothing else, which is just what a loop wants. `for day in $days`. For each day print one line, which day and how many.

Ask before moving on: Do you need another script for an ordinary night?

Listen for: No. Run this one every night, up to yesterday. If nothing was missed, there's only yesterday to do. If three days were, it makes them up itself tonight.

**Step 4**

To make it break: run the seed again, and then `psql -c "ALTER TABLE lesson_catch.daily_active ADD CONSTRAINT no_fifth CHECK (day <> '2026-03-05')"`. Run it, and it stops at the fifth. Look at the table. The third and fourth are there, and the sixth isn't yet.

To mend it: `psql -c 'ALTER TABLE lesson_catch.daily_active DROP CONSTRAINT no_fifth'`. Run it again, and it only does two days.

The lock: under `BEGIN`, add `SELECT pg_advisory_xact_lock(7001);`. We make the number up ourselves, and it only has to be the same on both sides. When the transaction ends, the lock lets go by itself.

To try it: in one terminal go into `psql`, type `BEGIN; SELECT pg_advisory_xact_lock(7001);` and don't finish it. In another terminal run `day.sql`, and it just sits there. Go back to the first and type `COMMIT;`, and the other one's off at once.

Ask before moving on: It broke at the fifth. Should it skip that one and do the sixth first?

Listen for: Each day in this job works out its own number, so skipping's possible, but it has to say so, and it mustn't call itself a success at the end. If a day depended on the number of the day before, it couldn't skip. Today we choose to stop, because it's simple.

**Step 5**

The note about the change is three to five sentences: on which day the third to the fifth were made up, that the third was wrongly put down as 4 and should be 5, which line runs every night from now on, and in what case it can't be made up.

The review comment: “You don't have to look for missing ones. Just work out the last seven days again every night. Isn't that less trouble?” Have me answer it. Hints in order: it was off for three days. Does their way make that up? And for ten? Things that arrive late or get corrected, which way deals with those along the way?

Ask before moving on: Which would you choose?

Listen for: Theirs is good, and very common, and it takes care of what arrives late too. What it costs is six more days of work every night. The two go together: make up everything that's missing, and work out the last seven days again on top. This table's tiny, so seven days cost next to nothing. If the numbers belong to accounts that have been closed and mustn't change, you can't redo them like that.

### Quick check answers (for the AI only)

1. No. By now they've cancelled. So the third is one short.
2. None. The old one's deleted and the new one isn't in yet.
3. Only the day that broke. The 199 before it are all noted as finished, so carry on from day 200.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `catch/day.sql`:

```sql
SET search_path TO lesson_catch;
BEGIN;
SELECT pg_advisory_xact_lock(7001);
DELETE FROM daily_active WHERE day = :'day';
INSERT INTO daily_active
SELECT :'day', count(*) FROM signups
WHERE signed_on <= :'day' AND (cancelled_on IS NULL OR cancelled_on > :'day');
INSERT INTO runs VALUES (:'day', now()) ON CONFLICT (day) DO UPDATE SET finished_at = excluded.finished_at;
COMMIT;
SELECT day || ' ' || students FROM daily_active WHERE day = :'day';
```

`catch/missing.sql`:

```sql
SELECT day::date FROM generate_series((SELECT min(day) FROM lesson_catch.runs)::timestamp, :'until', '1 day') AS day
WHERE day::date NOT IN (SELECT day FROM lesson_catch.runs)
ORDER BY day;
```

`catch/catch_up.sh`:

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
until_day=${1:?Up to which day? For example 2026-03-06}
days=$(psql -At -v ON_ERROR_STOP=1 -v until="$until_day" < catch/missing.sql)
if [ -z "$days" ]; then
  echo "Nothing missing"
  exit 0
fi
for day in $days; do
  psql -qAt -v ON_ERROR_STOP=1 -v day="$day" < catch/day.sql
done
```

The line with the lock in `day.sql` prints an extra empty line. It doesn't matter.

### Common mistakes (for the AI only)

- There's a `now()` or a `current_date` in the script, so whichever day you make up, it's today.
- Getting the date right and nothing else. The number's still the one for now.
- Three days in one statement. When it breaks, nobody knows how far it got.
- Catching up without saying so. The people reading the report think somebody's been changing the numbers.
- When a day can't be found out, copying in the one before.

### Explain it back

A teacher asks, “For the third it said 4 the other day, and now it says 5. How come?” What do you say? And how do you backfill missing days safely?

For the AI only: the 4 was made up wrongly. It put how things stood on the sixth into the third. On the third Nadia hadn't cancelled yet, so it should be 5. Now it's been counted again from the day each person signed up and the day they cancelled. The first and second were worked out again too, and they match what was counted on the night. In general, the job takes a date and only uses what was true on that date. Each day runs in its own transaction and replaces that day's rows, so I can run it again. A small table shows which days are done, and the script fills in the rest.

### Next

It didn't run, and there was no error, because nobody was there to give one. Who finds out about the night it didn't run?
