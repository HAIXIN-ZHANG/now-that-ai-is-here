---
name: Remember what it used to be
line: Only one box was changed. Last year’s report changed too.
need: Have done “What happened, and who it was”, and can write UPDATE and a transaction
time: 60 min
out: A table of teachers that knows from which day to which day, and a report for last year that stays the same however often you run it
where: signup-db
checked: 2026-12-31
---
## Explanation

The envelope said 12 King Street. King Street has been Banksia Street for five years.

It got there anyway. The postie looked at the postmark, looked at the street sign, and turned in.

They’ve done this round for twenty years. They know which bit used to be called what, and until when.

### Change one box, and you’ve changed the past

Most systems have a single box that says how things are now. The name changes, you do an `UPDATE`, and what it used to be called is gone. Most of the time that’s fine. If you’re sending a parcel, it’s today’s address you want.

The trouble starts when you look back. A report isn’t a sheet of paper that’s been put away. It’s worked out again every time. Last year’s money is still last year’s money, but what’s written next to it is what’s true today.

There’s a family who lived east of the river last year, and this year they’ve moved to the west side. Somebody changes the address in the address book. Now run last year’s report again, the one on how many letters went to each side, and there are fewer for the east and more for the west. Not one of the letters sent last year has changed.

Somebody’s got last year’s printout in a drawer. They hold the two next to each other, and they come and ask you which one’s right.

### From this day to that day

The way to do it is the postie’s way. Don’t rub out the old one. Start a new row, and write on each of them which stretch it covers. The old row gets “until this day”, and the new one gets “from this day”. There’s a trade name for it, type 2 of the slowly changing dimensions, or SCD type 2, and you’ll meet it in interviews. Type 1 is just changing it.

When you look something up, matching the name isn’t enough. You have to match the date as well. The day it happened, which stretch does that fall in?

```sql
WITH streets (street_id, name, valid_from, valid_to) AS (
  VALUES (7, 'King St', '1980-01-01'::date, '2021-05-01'::date), (7, 'Banksia St', '2021-05-01', NULL)
), letters (letter, street_id, sent_on) AS (
  VALUES ('from Nan', 7, '2019-02-04'::date), ('from the bank', 7, '2021-05-01'), ('yesterday''s', 7, '2026-12-30')
)
SELECT l.letter, l.sent_on, s.name
FROM letters l JOIN streets s
  ON s.street_id = l.street_id AND l.sent_on >= s.valid_from AND (l.sent_on < s.valid_to OR s.valid_to IS NULL)
ORDER BY l.sent_on;
```

It prints:

```text
    letter     |  sent_on   |    name    
---------------+------------+------------
 from Nan      | 2019-02-04 | King St
 from the bank | 2021-05-01 | Banksia St
 yesterday's   | 2026-12-30 | Banksia St
(3 rows)
```

The middle one was sent on the very day the name changed. It only matched one row, because what we wrote was “from this day on, and before that day”. The first day counts and the last one doesn’t. If both ends counted, there’d be two names on that day. One letter would turn into two, and if it were money, there’d be twice as much.

In the row for Banksia Street, the end is empty. That means it’s still called that. To find out what the street’s called today, look for the row with the empty box.

### One day can only be one way

So there are two rules for a table like this. Two stretches can’t overlap, and there can’t be a gap between them. If they overlap, your numbers get bigger. If there’s a gap, whatever happened on those days doesn’t match anything, and your numbers get smaller.

You can look for both with one query. It isn’t about who’s careful and who isn’t. After a few changes by hand, there’s nearly always a mistake somewhere. Running the check after each change costs less than trusting yourself.

The change itself is two things: write the end on the old row, and add a new one. Put them in one transaction. If it breaks in the middle, it’s as if nobody had touched it.

### Has it changed, or was it wrong?

Somebody comes in and says, this family’s address needs changing. Ask one thing first. Have they moved, or was it put in wrong to begin with?

If they’ve moved, add a row and keep the old one. If it was put in wrong, change that row where it stands, and last year’s report should change along with it, because it was wrong all the time. People call both of those “can you change it”, and a computer can’t tell them apart. You have to ask.

And not every box is worth remembering. Each one you keep a history of is another place where a join has to match the dates, and if you forget it once, the numbers quietly get bigger. When a phone number changes, nobody’s ever going to ask which one they had in March. Keep the history of what you sort by and will look back on.

### Finding out late

There’s one more twist. They moved on the first of March, and nobody told you until April. Then the new row starts on the first of March, not today. The March report has already been handed in, and if you run it again it’ll be different, and this time the different one’s right. Say so before you hand it over. It’s better than waiting for them to come and ask.

The postmark says what day the letter was sent. Inside there was a line that said, I suppose the banksias will be out in your street by now.

## Topic · Remember what it used to be

### Before we start

1. Have you done “What happened, and who it was”? What's a dimension table for?
2. Have you ever run last year's report again today and found that the numbers had changed?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Last year's report has changed all by itself**
> The principal has a printout. For 2025, North is 1960 and South is 1040. Run it again today, and North's become 480 and South's become 2520.
> We've found out that somebody changed one box last week. Ms Chen moved from North to South in January this year.
> Done means: run 2025 again and it's the old numbers. In 2026, Ms Chen counts for South. And next time somebody moves, there's a written list of steps to follow.

The names and the money are made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_history'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_history` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_history CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `history`. If there's one already, choose another name. All of today's files go in it. `history/seed.sql`:

```sql
SET search_path TO lesson_history;
DROP TABLE IF EXISTS signups, teachers, teacher_history;
CREATE TABLE teachers (teacher_id integer PRIMARY KEY, name text NOT NULL, building text NOT NULL);
INSERT INTO teachers VALUES (1, 'Ms Chen', 'South'), (2, 'Mr Lindsay', 'North'), (3, 'Ms Khoury', 'South');

CREATE TABLE signups (id text PRIMARY KEY, signed_on date NOT NULL, teacher_id integer NOT NULL, fee integer NOT NULL);
INSERT INTO signups VALUES
  ('01', '2025-03-01', 1, 480), ('02', '2025-09-10', 1, 520), ('03', '2025-12-31', 1, 480),
  ('04', '2025-04-02', 2, 480), ('05', '2025-05-06', 3, 1040),
  ('06', '2026-01-05', 1, 480), ('07', '2026-02-11', 1, 520), ('08', '2026-03-03', 2, 480);
```

`history/by_building.sql`. Don't change it yet:

```sql
SET search_path TO lesson_history;
SELECT extract(year FROM s.signed_on) AS year, t.building, sum(s.fee) AS fees
FROM signups s JOIN teachers t USING (teacher_id)
GROUP BY 1, 2 ORDER BY 1, 2;
```

Run `psql -f history/seed.sql`, then `psql -f history/by_building.sql`.

### Quick checks

1. (Step 1) The table of teachers only has the building they're in now. Can last year's report come out right?
2. (Step 2) One stretch says “to January 5” and the next says “from January 5”. Will a signup on that day be counted twice?
3. (Step 3) You heard that a teacher had moved buildings, and added a row. Then it turns out you heard wrong, and they never moved. How do you change it?

### Goals

- Change “what it is now” into “what it was from which day to which day”, and join on the day it happened.
- Find overlaps and gaps with one query.
- Tell whether something really changed or was wrong from the start, and say how to change each.

### Leave out

Keeping both “when it happened” and “when we found out”, having the database block overlaps for you, which needs an extension, dbt snapshots, and how to compare a few thousand changed rows at once.

### References

<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/>
<https://www.postgresql.org/docs/current/functions-datetime.html>
<https://www.postgresql.org/docs/current/functions-window.html>
<https://www.postgresql.org/docs/current/tutorial-transactions.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `by_building.sql` and compare it with the principal's printout. Find out which teacher it is, and which three signups | I can say that what moved is Ms Chen's 1480 for 2025, and that not one signup has been changed |
| 2 | Make `history.sql`: create `teacher_history`, write Ms Chen as two stretches, and join on the day it happened | 2025 has North 1960 and South 1040. 2026 has North 480 and South 1000 |
| 3 | Make `move.sql`: Mr Lindsay moves to South on April 1. Then write a query that looks for overlaps and gaps | Mr Lindsay has two stretches, and the signup from March 3 still counts for North. The check gives 0 rows. When I make an overlap on purpose, it finds it |
| 4 | Write three sentences for the principal and a list of steps for a move, and answer a review comment | Somebody else could follow the steps. The first one asks whether they moved or it was put in wrong |

### Tutor notes and answer key (for the AI only)

**Step 1**

It prints four rows: 2025 with South 2520 and North 480, and 2026 with South 1000 and North 480. Which building comes first may differ from computer to computer. Hints in order: 2025 comes to 3000, and it's 3000 on both sheets. The total hasn't changed, so what does that tell you? Which teacher's signups add up to 1480?

The essential point: nobody touched the signups. What changed is the description beside them. A report's worked out again every time, so when the description changes, the past changes with it.

Ask before moving on: If we saved last year's report as a PDF, wouldn't that stop it changing?

Listen for: That sheet won't change. But tomorrow the principal asks for “North, month by month, 2025”, and it has to be worked out again, and again it doesn't agree.

**Step 2**

Give the request only: `teacher_history` has the teacher's number, the building, `valid_from` and `valid_to`, and for the stretch that's going on now, `valid_to` is empty. Ms Chen moved on 2026-01-01.

What day does the first stretch start? The earliest day there could be a signup, and here we write `2020-01-01`. Start it too late, and the early signups won't match anything.

Hints in order: the join has three conditions, the same number, not before `valid_from`, and before `valid_to` unless `valid_to` is empty. Which side does the signup on December 31 go to? And one on January 1? Use `LEFT JOIN`, so whatever doesn't match shows up. Count it afterwards. It's only right if there are still 8 rows, 4480 altogether.

Ask before moving on: Why “before”, and not “on or before”?

Listen for: The two stretches share a date. The first runs up to it and the second starts on it, so each day belongs to exactly one side. If it counted on both sides, a signup on that day would turn into two rows.

**Step 3**

Give the request only: there are two statements in `move.sql`, in one transaction. Write `valid_to` on Mr Lindsay's present stretch first, then add a row for South.

For the check: `lead(valid_from) OVER (PARTITION BY teacher_id ORDER BY valid_from)` gets you the day the next stretch starts. Compare that with this one's `valid_to`, and if they're different, there's an overlap or a gap. If I've never seen it, just give it to me and explain: `lead` looks one row down, and `PARTITION BY` keeps it to the same teacher.

Have me start the new row on March 1 on purpose, run the check and watch it get caught, then change it back. Hints in order: the last stretch has no next row, so `lead` is empty, and `valid_to` ought to be empty too. You can't compare empty with empty using `=`. Use `IS DISTINCT FROM`.

Ask before moving on: Two people change the same teacher at the same moment. What happens?

Listen for: They might both write the date on the old one and each add a new row, and then two stretches overlap. The check would find it. If it really does get changed a lot, have the database stop it.

**Step 4**

The three sentences for the principal use none of our words: which sheet's right, why it changed, and whether it'll happen again.

The steps for a move, at least four: ask first whether they've moved or it was put in wrong. Ask what day they moved. Change it the way `move.sql` does. Run the check, and look once more at whether last year's numbers have moved.

The review comment: “Just write the building into every row of the signups as well. Isn't that simpler?” Have me answer it. Hints in order: if it turns out one was put in wrong, how many rows do you have to change? And next year, when they want it by the teacher's grade, do you add another box?

Ask before moving on: When is their way actually the better one?

Listen for: With one or two boxes that will never change, it's very handy to write them in the row of what happened. The price that was charged, for instance, belongs there anyway. The building can be put in wrong and can change, and more than one report needs it, so it goes beside, with the dates.

### Quick check answers (for the AI only)

1. No. It sorts the old money by the building they're in now.
2. That depends on how you write the condition. With “from this day on, and before that day”, it's counted once.
3. Take out the row you added, and make the end of the old one empty again. You don't need to keep something that never happened.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `history.sql`:

```sql
SET search_path TO lesson_history;
DROP TABLE IF EXISTS teacher_history;
CREATE TABLE teacher_history (
  teacher_id integer NOT NULL REFERENCES teachers, building text NOT NULL,
  valid_from date NOT NULL, valid_to date,
  PRIMARY KEY (teacher_id, valid_from), CHECK (valid_to > valid_from)
);
COMMENT ON TABLE teacher_history IS 'One row: one teacher in one building for one stretch. From valid_from, and before valid_to';
INSERT INTO teacher_history VALUES
  (1, 'North', '2020-01-01', '2026-01-01'), (1, 'South', '2026-01-01', NULL),
  (2, 'North', '2020-01-01', NULL), (3, 'South', '2020-01-01', NULL);

SELECT extract(year FROM s.signed_on) AS year, h.building, sum(s.fee) AS fees, count(*) AS signups
FROM signups s LEFT JOIN teacher_history h
  ON h.teacher_id = s.teacher_id AND s.signed_on >= h.valid_from
  AND (s.signed_on < h.valid_to OR h.valid_to IS NULL)
GROUP BY 1, 2 ORDER BY 1, 3;
```

`move.sql`:

```sql
SET search_path TO lesson_history;
BEGIN;
UPDATE teacher_history SET valid_to = '2026-04-01' WHERE teacher_id = 2 AND valid_to IS NULL;
INSERT INTO teacher_history VALUES (2, 'South', '2026-04-01', NULL);
COMMIT;

SELECT * FROM (
  SELECT *, lead(valid_from) OVER (PARTITION BY teacher_id ORDER BY valid_from) AS next_from
  FROM teacher_history
) AS spans
WHERE valid_to IS DISTINCT FROM next_from;
```

The old `teachers` table is still there, and says how things are now. The present building doesn't have to be kept in it at all, as you can take it from the row where `valid_to IS NULL`. If it's written in both, both have to be changed together.

### Common mistakes (for the AI only)

- Joining with `BETWEEN`, where both ends count, so the day of the move is counted twice.
- Writing `valid_to` as `9999-12-31` in some places and leaving it empty in others. Choose one for the whole table.
- Starting the new stretch today, when they really moved last month.
- Keeping a history of every box, with another row each time a phone number changes. The table grows quickly and nobody looks at it.

### Explain it back

The principal holds up two sheets of paper and asks, “So what was it last year?” What do you say? And why did last year's report change when nobody touched last year's data?

For the AI only: last year's printout is right, North is 1960. The signups didn't change. Ms Chen moved this year, and the report always used the building a teacher's in now, so it sorted last year's money by this year's building. Now we keep a row for each stretch and join on the date of the signup. Run it again, and it's the same as the one in your hand.

### Next

Numbers that arrive late: yesterday's signups that only turn up today.
