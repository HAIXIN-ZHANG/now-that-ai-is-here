---
name: Look at a query with EXPLAIN
line: It knows exactly where it’s slow. Nobody’s asked.
need: Know what an index is, and write a JOIN
time: 50 min
out: One query taken from “it feels slow” to “this step is slow”, then changed and measured again
where: signup-db
checked: 2026-12-30
---
## Explanation

You get into a taxi and say, “The airport, please.” If you’ve been caught before, you add, “Which way were you thinking of going?”

The answer can make you sit up. Over the bridge, he says. The bridge is closed today.

Your SQL only says where you want to go. The database picks the route. `EXPLAIN` is you leaning forward to ask.

### Ask before you set off

Here’s a parcel company with two tables. It has forty depots and two hundred thousand parcels.

```sql
CREATE TABLE depots (id integer PRIMARY KEY, city text NOT NULL);
CREATE TABLE parcels (
  id integer PRIMARY KEY,
  depot_id integer NOT NULL REFERENCES depots (id),
  weight numeric(5, 1) NOT NULL
);

INSERT INTO depots SELECT n, 'city-' || n FROM generate_series(1, 40) AS n;
INSERT INTO parcels SELECT n, 1 + n % 40, 0.5 + n % 20 FROM generate_series(1, 200000) AS n;
ANALYZE depots;
ANALYZE parcels;

EXPLAIN SELECT id FROM parcels WHERE depot_id = 7;
```

It doesn’t run the query. It writes out what it’s planning to do, which is called a query plan. The top line is a step, and so is every line with an arrow. The brackets after it hold a few numbers.

- `cost` is its guess at the effort. There are two numbers with two dots between them, the first for what it takes before the first row comes out and the second for the whole job. The units are its own. They aren’t milliseconds. All you can do with them is compare one route with another.
- `rows` is its guess at how many rows this step hands over.
- `width` is roughly how many bytes there are in a row. You can mostly ignore it.

These change with the data and the version. Yours won’t match anybody else’s exactly, and that’s fine.

### Read from the inside out

The plan’s indented, like a tree lying on its side. The most indented step goes first and passes its rows to the one above. So don’t start reading at the top. Find the innermost step.

You’ll mostly run into these.

| It says | It’s doing this |
|---|---|
| `Seq Scan` | Reading the whole table from start to end |
| `Index Scan` | Using an index, then fetching those rows from the table |
| `Bitmap Heap Scan` | Noting from the index which pages to visit, then fetching them together |
| `Nested Loop` | For each row outside, going inside to look once |
| `Hash Join` | Making a lookup table from one side, then checking the other side against it |
| `Sort` | Putting them in order |

None of those is bad in itself. `Seq Scan` is just right for a small table. It’s also just right when you want most of a big one. What you want to know is how many rows it looked at and how many it kept.

### A plan’s a plan. Now drive it

`EXPLAIN ANALYZE` really runs the query and puts what happened next to what it guessed. `actual time` is in milliseconds, `rows` is how many really came out and `loops` is how many times it did that step.

Look at three things first.

**How much got thrown away.** The number after `Rows Removed by Filter` is what it looked at and didn’t want. If it reads two hundred thousand and keeps two, that step has earned an index. If it reads two hundred thousand and keeps a hundred and ninety, leave it be.

**The time multiplied by the loops.** One step says 0.02 milliseconds. Hardly worth a look. After it there’s `loops=50000`. The time’s an average for one loop, so that comes to a whole second. Slowness likes to hide in something that small.

**How far off the guess was.** It expected 5 rows and fifty thousand turned up. It had picked a route for five, so of course it’s gone wrong. Being out by two or three times doesn’t matter. If it’s hundreds, run `ANALYZE parcels;` and have it take another count of what’s in the table. This happens most right after you’ve tipped in a load of data.

From Postgres 18 on, `EXPLAIN ANALYZE` includes `Buffers` too, which is how many blocks of data it read. `shared hit` was already in memory and `read` had to be fetched. Run the same thing twice and it’s often much faster the second time, because the first run carried it all into memory.

### It really does run it

`EXPLAIN ANALYZE DELETE FROM parcels;` deletes every parcel you have. Then it tells you, very politely, how long that took.

When a statement changes data, ask inside a transaction and undo it afterwards. `BEGIN;`, the statement, `ROLLBACK;`. There’s something else to think about. If a query takes twenty minutes, adding `ANALYZE` on a live database means another twenty minutes of the same. Look at the plan without `ANALYZE` first.

### Change one thing, measure once

When you’ve found the slow step, change one thing and measure. Add an index and rewrite the query in the same go, and when it gets faster you won’t know which to thank.

Use data that’s like the real thing. Look at plans for a table with thirty rows and you’ll see `Seq Scan` everywhere. It’s doing the right thing and you’ve learned nothing.

Finding nothing wrong with the plan is an answer too. If the query takes three milliseconds and the page takes two seconds, stop staring at the database. Go and see whether somebody’s asking it the same thing six hundred times.

## Topic · Look at a query with EXPLAIN

### Before we start

1. When a page is slow, where do you usually look first?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

Make `plan.sql`. It builds two tables that are big enough, with made-up data, and takes up a few dozen MB.

```sql
DROP TABLE IF EXISTS plan_signups, plan_students;

CREATE TABLE plan_students (
  id integer PRIMARY KEY,
  email text NOT NULL
);

CREATE TABLE plan_signups (
  id integer PRIMARY KEY,
  student_id integer NOT NULL REFERENCES plan_students (id),
  status text NOT NULL,
  signed_on date NOT NULL
);

INSERT INTO plan_students
SELECT n, 'student' || n || '@example.com' FROM generate_series(1, 50000) AS n;

INSERT INTO plan_signups
SELECT n, 1 + n % 50000,
       CASE WHEN n % 1000 = 0 THEN 'waiting' ELSE 'confirmed' END,
       date '2024-01-01' + n % 1000
FROM generate_series(1, 300000) AS n;

ANALYZE plan_students;
ANALYZE plan_signups;
```

Then make `slow.sql`. This is the one we're looking into, everything a certain student has signed up for.

```sql
EXPLAIN ANALYZE
SELECT s.id, s.signed_on, s.status
FROM plan_signups AS s
JOIN plan_students AS t ON t.id = s.student_id
WHERE t.email = 'student777@example.com'
ORDER BY s.signed_on;
```

### Quick checks

1. (Step 1) There are two routes. The `cost` of one ends at 900 and the other at 300. Can you say the second is three times as fast?
2. (Step 2) A step runs once, reads 300 rows and throws away 299. Is that the one to fix first?
3. (Step 3) One step says 40 milliseconds and `loops=1`. Another says 0.5 milliseconds and `loops=200`. Which do you look at first?
4. (Step 4) `EXPLAIN DELETE …`, without `ANALYZE`. Does it delete anything?

### Goals

- Read from the innermost step, and say what steps a query has and how many rows each hands over.
- Point to the most expensive step, improve it with one change and measure again.
- Know when the guesses are off and how to have it count again.
- Look at a statement that changes data without leaving any changes behind.

### Leave out

Every type of step, how parallel workers divide things up, tuning server settings and logging slow queries automatically on a live system.

### References

<https://www.postgresql.org/docs/current/using-explain.html>
<https://www.postgresql.org/docs/current/sql-explain.html>
<https://www.postgresql.org/docs/current/planner-stats.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `plan.sql`. Take `ANALYZE` out of `slow.sql` to see only the plan, and draw a small picture from the inside out | The picture shows how each table is read, how they're joined and the sort at the end. I can point to `cost` and the guessed `rows` |
| 2 | Put `ANALYZE` back, run it three times and note the middle `Execution Time`. Find the two steps that look at the most and keep the least | 6 rows come out at the end. I can say both tables were read in full and how much of each was thrown away |
| 3 | Add one index and measure. Add the other and measure again. Each time, write down which step changed | A small table with three rows, no index, one and two, and the time for each. Neither table is read in full any more |
| 4 | Tip in a lot more data and see how far the guess is from the truth. Have it count again and look. Last, look at the plan for a `DELETE` inside a transaction | The guess goes from hundreds to tens of thousands, close to the truth. After looking at the `DELETE`, not one row is missing |

### Tutor notes and answer key (for the AI only)

**Step 1**

I say what I want and it decides how to get it. `EXPLAIN` only asks for the plan and doesn't run anything. The most indented goes first, and each arrow `->` is a step. `cost` is in its own units and only good for comparing. Hints in order: circle the two lines with table names. Which line joins them? `Sort` is on the outside. Plans differ between computers and versions. There may be a `Parallel` or a `Gather`, which is several workers sharing the job, and it still reads from the inside out. Go by what I paste, not by a plan you remember.

Ask before moving on: It guesses about 6 for `rows`. How does it know?

Listen for: `ANALYZE` took a sample, so it knows roughly how many signups each student has. It's a guess and not a count.

**Step 2**

`actual time` is milliseconds, and the real number of rows follows. `Rows Removed by Filter` is what it read and threw away. With parallel workers those are averages per loop, so multiply by `loops`. That's why Postgres 18 and later write the real rows as `6.00`. It doesn't mean six and a bit. Hints in order: look for `Seq Scan`. It read fifty thousand students and kept one. If that step says `loops=2`, two workers each read the whole table. It read three hundred thousand signups and only 6 were any use. The rest may not say `Removed`, because they were dropped when the join found no match.

Ask before moving on: Is a `Seq Scan` a bad thing?

Listen for: No. It depends how much it keeps. Here it reads tens or hundreds of thousands for a few rows, and that's worth fixing.

**Step 3**

Have me say which two columns I'd index and why before I do it. Change one thing at a time to know what helped. A foreign key doesn't bring its own index, so `student_id` needs one. Hints in order: which column is in the `WHERE`? In the `ON`, which column belongs to signups? `CREATE INDEX plan_email ON plan_students (email);` and `CREATE INDEX plan_student ON plan_signups (student_id);`. With both, it usually turns into a `Nested Loop`. The email finds one student, then that ID fetches 6 rows.

Ask before moving on: Adding the `email` one first didn't make it much faster. Was it a mistake?

Listen for: No. Most of the time was in the three hundred thousand signups. When several places are slow, see which takes the biggest share.

**Step 4**

Run this first, as `skew.sql`. The first statement turns off automatic counting for this practice table only, so it doesn't get in before we do.

```sql
ALTER TABLE plan_signups SET (autovacuum_enabled = false);
INSERT INTO plan_signups
SELECT n, 1 + n % 50000, 'waiting', date '2027-01-01'
FROM generate_series(300001, 360000) AS n;

EXPLAIN ANALYZE SELECT * FROM plan_signups WHERE status = 'waiting';
ANALYZE plan_signups;
EXPLAIN ANALYZE SELECT * FROM plan_signups WHERE status = 'waiting';
```

There are really 60,300 rows, the 300 from before and sixty thousand new ones. The first guess still goes by the old picture, a few hundred or so. After counting it's close to sixty thousand. Have me copy down the two numbers I see. If the guess is wrong, it may pick the wrong route. Normally the database recounts by itself every so often. After loading a lot of data, the safe thing is to run `ANALYZE` yourself. Last, have me write `BEGIN;`, `EXPLAIN ANALYZE DELETE FROM plan_signups WHERE status = 'waiting';`, `ROLLBACK;` and count the rows again. Still 360,000. The `Delete` line at the top says `rows=0` because it hands no rows on. The step below it shows how many were deleted, 60,300. Hints in order: compare `rows` in the first and second brackets. `ANALYZE` by itself and `ANALYZE` after `EXPLAIN` are two different things. If I forget the `ROLLBACK`, run `plan.sql` again.

Ask before moving on: A colleague asks you to run `EXPLAIN ANALYZE` on an `UPDATE` in the live database. What do you do first?

Listen for: Look at the plan without `ANALYZE`. If it really has to be measured, find a copy with realistic data. On the live one, even if you undo it, those rows are locked for a while and others have to wait. To finish, `DROP TABLE plan_signups, plan_students;`, after checking the names.

### Quick check answers (for the AI only)

1. No. It's a guess at the effort, not a time. All it says is that the database thinks the second is less work.
2. No. It throws away nearly all of them, but there are only three hundred. Find the step that reads the most.
3. The second. Multiplied out, it's 100 milliseconds.
4. No. It only writes down the plan and doesn't run it.

### Common mistakes (for the AI only)

- Only looking at the total time on the top line, and not at which step it was.
- Comparing the first run with the second and thinking your change worked, when the data had just moved into memory. Run it three times before and three times after.
- Pasting a plan to an AI and only asking how to optimise it. Give it the table structure, the number of rows and the indexes there are, so it needn't guess.
- With real data, the plan includes the email or phone number from the query. Replace those before you paste it anywhere.

### Explain it back

An AI says “It's slow because of the JOIN. Split it into two queries.” How do you tell whether it's right? What do you look for first in EXPLAIN ANALYZE output?

For the AI only: See which step the time goes to. Most likely one step reads a whole table for want of an index, which has nothing to do with the JOIN. Try its suggestion once, measure, and let the numbers decide. Look for the step where most of the time goes: rows read and thrown away, the time multiplied by loops, and estimates that are far from the actual rows.

### Next

Storing dates, times and time zones
