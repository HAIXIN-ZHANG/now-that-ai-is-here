---
name: Put it together: the report’s wrong, so where do you look?
line: Two thousand in the report, five thousand four hundred in the bank, and three pairs of hands in between.
need: Have done the earlier ones in this list, at least “What does one row mean?” and “What happened, and who it was”
time: 60 min
out: Three faults you’ve found, a check that stops by itself, and one page about what happened
where: signup-db
checked: 2026-12-31
---
## Explanation

The week before Christmas we got the lights down from the top of the wardrobe, wound them round the balcony rail and plugged them in. The first stretch lit up. After that it was dark.

Dad started at the far end, giving each bulb a twist. By the ninth one his fingertips were red.

Mum came out, went to about the middle, felt one and said, this one’s still warm. So nobody had to look at anything before that.

### Ask it one stretch at a time

Between the file and the report, a number goes through several pairs of hands. Put it in as it came, tidy it up, join on the descriptions, add it all up. If the number at the end’s wrong, the fault could be in any of them, and there could be more than one.

The most tiring way to look is to stare at the last query. You see something, change it, run it, and it’s still wrong. By midnight you’ve changed five things and couldn’t say yourself which one helped.

The easy way is not to look at the code at first, and to ask every pair of hands the same two things: **how many rows have you got, and what do they add up to?** Where that changes between one and the next, that’s where the fault is. You don’t have to look anywhere else yet.

```sql
WITH layers (step, name, rows, total) AS (
  VALUES (1, 'as received', 120, 58400), (2, 'tidied', 120, 58400), (3, 'joined', 131, 63700), (4, 'report', 131, 63700)
)
SELECT name, rows, total, rows - lag(rows) OVER (ORDER BY step) AS more_rows,
  total - lag(total) OVER (ORDER BY step) AS more_money
FROM layers ORDER BY step;
```

It prints:

```text
    name     | rows | total | more_rows | more_money 
-------------+------+-------+-----------+------------
 as received |  120 | 58400 |           |           
 tidied      |  120 | 58400 |         0 |          0
 joined      |  131 | 63700 |        11 |       5300
 report      |  131 | 63700 |         0 |          0
(4 rows)
```

`lag` looks at the number in the row above. Look at both the rows and the money. Sometimes one row’s been lost and another’s in there twice, so the number of rows hasn’t moved and the money has. And sometimes it’s the other way round, and the row that got lost was for nought dollars.

You can take this one in at a glance. Eleven rows turned up when the descriptions were joined on. When a join gives you more rows, it’s mostly because there are two the same on the description side. You haven’t opened the code yet, and you’re already most of the way there.

### While you’re looking, don’t change anything

First put a copy of the wrong one aside. The report runs again tonight. Tomorrow morning it might be wrong in a different way, and then you’ve got nothing to compare with.

If you look and change things at the same time, then after a while what you’re holding isn’t the one that went wrong any more. Write down what you see first: between which two, how many rows, which rows. When you can point to the rows, you’ve found it. If all you can say is “probably in the join”, you haven’t.

And when you’ve found one, don’t pack up yet. Work out how much that one accounts for, and hold it against the whole difference. The bank has nine hundred more, and this explains five hundred of it. Then there’s another one further on.

### Mend it where it broke

A row got lost in the tidying up. The quickest way to put that right is to add five hundred in the report. This month it’s right, next month it’s wrong again, and now there’s a five hundred in there that nobody understands.

So walk back to where it first went wrong, and change it there. Then run everything from there on again.

Sometimes the first place it went wrong isn’t yours. The file that was sent in was a day short to begin with. Don’t make that up on your own side either. Go and ask whoever sent it, and in the meantime let the report say which day’s missing.

### Next time, let it shout by itself

This time we only found out because accounts rang up. Next time it had better say so itself.

Take the two things you’ve just been asking and turn them into a check, and put it before the report’s made each night. If the rows don’t agree, it stops, there’s no new report, and yesterday’s stays up. Having no new one is always better than having a wrong one. The wrong one gets taken into meetings.

You don’t need many checks either. Three or four, each for something that’s really happened, are better than fifty nobody looks at. If one goes off and nobody does anything about it, then within a month everybody’s learnt not to hear it.

### Write one page

Last of all, write a page for the people who weren’t there when you looked. What happened, who it affected, from which day to which, how you found out, how you mended it, and how it won’t happen again. You don’t write whose mistake it was. Everybody who writes things makes mistakes. If one got all the way into the report without anybody stopping it, there was a gate missing on the way.

The lights came on in the end. It was the fourteenth, it had worked loose. While Dad was screwing it in, there was somebody on the balcony next door, twisting bulbs.

## Topic · Put it together: the report’s wrong, so where do you look?

### Before we start

1. Which of the earlier ones in this list have you done? Joining tables can lose rows, and it can make more of them. Why, in each case?
2. Have you ever chased a wrong number and in the end forgotten what you'd changed?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Fees for March: 2000 in the report, 5400 in the bank, and the meeting's tomorrow**
> Accounts found out this afternoon. The report runs every night in three goes: `1_clean.sql` tidies up, `2_fact.sql` joins on the subjects, and `3_report.sql` adds up the month.
> There's never been an error.
> Done means: we can say which signups make up the missing 3400, and where each of them got lost. It's changed where it ought to be changed. And if a row ever gets lost again, it stops that same night, and there's no report.

The money and the names are made up, and we take the bank's number as right.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_hunt'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_hunt` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_hunt CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `hunt`. If there's one already, choose another name. All of today's files go in it. **Don't change them yet, and don't tell me how many faults there are.** `hunt/0_raw.sql`, as it was received:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS report_month, fact_signup, clean_signups, raw_signups, dim_subject;
CREATE TABLE raw_signups (id text PRIMARY KEY, signed_on text, student text, subject text, fee text);
INSERT INTO raw_signups VALUES
  ('01', '2026-03-01', 'Lin', 'English', '480'), ('02', '2026-03-02', 'Nadia', 'Maths', '520'),
  ('03', '2026-03-05', 'Joe', 'Coding', '1,200'), ('04', '2026-03-08', 'Priya', 'English', '480'),
  ('05', '2026-03-12', 'Theo', 'Physics', '520'), ('06', '2026-03-20', 'Mina', 'Maths', '520'),
  ('07', '2026-03-31', 'Colin', 'English', '480'), ('08', '2026-03-31', 'Asha', 'Coding', '1200'),
  ('09', '2026-04-02', 'Rosa', 'English', '480');
CREATE TABLE dim_subject (subject_id integer PRIMARY KEY, name text NOT NULL UNIQUE);
INSERT INTO dim_subject VALUES (0, 'unknown'), (1, 'English'), (2, 'Maths'), (3, 'Coding');
```

`hunt/1_clean.sql`:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS clean_signups;
CREATE TABLE clean_signups AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, fee::integer AS fee
FROM raw_signups
WHERE fee ~ '^[0-9]+$';
```

`hunt/2_fact.sql`:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup AS
SELECT c.id, c.signed_on, s.subject_id, c.fee
FROM clean_signups c JOIN dim_subject s ON s.name = c.subject;
```

`hunt/3_report.sql`:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS report_month;
CREATE TABLE report_month AS
SELECT '2026-03' AS month, sum(fee) AS fees, count(*) AS signups
FROM fact_signup
WHERE signed_on >= '2026-03-01' AND signed_on < '2026-03-31';
SELECT * FROM report_month;
```

Run them one by one with `psql -f`, in the order 0, 1, 2, 3.

### Quick checks

1. (Step 1) The rows and the money are the same at every step, and accounts still say there's too little. Who do you ask first?
2. (Step 2) It's 900 short altogether. You've found two faults. One loses 1200, and one adds 300 too much. Do you need to keep looking?
3. (Step 3) You've mended the tidying up, and run only that one again. Is the report right?

### Goals

- Count the rows and the total one step at a time, and mark where between two of them the fault is.
- Point to the rows that got lost, with the faults together making up exactly the difference.
- Write a check that stops it, and then a page about what happened that doesn't blame anybody.

### Leave out

Running it on a timer and wiring up alerts, tests in dbt, how to spot-check when the data's very big, and what to do if it's the bank that's wrong.

### References

<https://www.postgresql.org/docs/current/functions-window.html>
<https://www.postgresql.org/docs/current/sql-do.html>
<https://www.postgresql.org/docs/current/plpgsql-errors-and-messages.html>
<https://www.postgresql.org/docs/current/app-psql.html>
<https://sre.google/sre-book/postmortem-culture/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without looking at the code, write `layers.sql` and count how many rows March has at each step, and how much money | 8, 7, 6 and 4 rows. 5400, 4200, 3680 and 2000. I can say how many rows went missing between each two |
| 2 | Find out for each place which signups they are. Only then look at the code there and say why | Four signups: 03, 05, 07 and 08. 1200, 520 and 1680 make exactly 3400 |
| 3 | Change it where it ought to be changed, and run everything from there on again | The report says 5400, with 8 signups. The one from April hasn't got in. Physics points at “unknown”, or has been added to the subjects |
| 4 | Write `check.sql`, which stops if they don't agree. Put in a bad row on purpose and watch it get caught | When all's well it says they agree. When the bad row comes in, it can say which one, and the report's still the last one |
| 5 | Write a page about what happened, and answer a review comment | It has the start and end, who it affected, the causes, how they were mended and what stops it next time. It doesn't say whose fault it was |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask first: you've got an hour. What do you do first? If I say look at the code, ask me not to just yet.

Give the request only: count March at all four steps, and put them in one table with `UNION ALL`. In the first one everything's text, so I have to turn the money into numbers somehow. Do that in this query only, and don't change the table. Hints in order: `replace(fee, ',', '')::integer`. The date's still text as well, and `signed_on LIKE '2026-03-%'` will do. For the report, take `signups` and `fees` as they are.

Ask before moving on: What was received adds up to exactly 5400, the same as the bank. What does that tell you?

Listen for: The files are complete. The faults are all in our own three goes, and we don't need to ask the rooms for anything.

**Step 2**

Give the request only: take two steps next to each other, and list what's in the first and not in the second. Hints in order: `WHERE id NOT IN (SELECT id FROM …)`. The number's never empty, so it's safe to use here. Once you know who it is, look in the code for the line that kept them out.

The answer: in the tidying up, `1,200` has a comma, and the `WHERE` kept it out. In the join, there's no Physics in the table of subjects, and the `JOIN` dropped it. In the report, it says earlier than the 31st, so the two on the last day weren't counted.

The essential point: you can only stop when the three together make 3400. If I run off to mend the first one I find, I'll miss the other two.

Ask before moving on: Suppose next month's report comes out right. Does that show that all three are mended?

Listen for: No. The comma and the new subject only matter in a month that has one, and the last day only matters if somebody signs up on it. “This month's right” isn't the same as mended.

**Step 3**

Give the request only: each of the three gets changed where it is. Money that can't be read mustn't get lost without a word any more. Hints in order: in the tidying up, take out the comma. Then either drop the `WHERE`, so that whatever can't be turned into a number gives an error and stops, or put those in a table of their own. In the join, `LEFT JOIN` and then `coalesce(s.subject_id, 0)`. In the report, earlier than `2026-04-01`.

Ask before moving on: Physics. Do you add it to the subjects, or leave it under “unknown”?

Listen for: Count the money first and point it at “unknown”, and tonight's total is right. Then ask whether it's a new subject, and add the row when you know.

**Step 4**

If I've never seen `DO`, just give me the piece and explain it: there's a small program inside, and if what it counts isn't right, it does `RAISE EXCEPTION`, and nothing after that runs. Have me fill in what gets compared.

Give the request only: the check goes between 2 and 3. Run it with `psql -v ON_ERROR_STOP=1 -f`, and if it stops, don't go on to number 3.

Try it once: add the row `('10', '2026-03-15', 'Finn', 'English', '')`, and run from number 1 again. With the version under “What it looks like when it's done”, the tidying up puts it aside first, and the check says that 1 row didn't get in. The report's still the last one, 5400. Delete that row when I've seen it. Hints in order: what gets compared is the number of rows received and the number after the join. Say in the error how many are missing, so whoever reads it knows where to look.

Ask before moving on: Why doesn't the check compare with the bank?

Listen for: It'd be best if it could. That number comes from outside, so you can't fool yourself. But the bank's comes a few days later. Stop it the same night with our own rows, and compare once more when the bank's arrives.

**Step 5**

The page about what happened: one page at most, and in this order. What happened, which days' reports it affected and who's used them. How we found out. The three causes. How they were mended. Which check was added. What hasn't been done yet.

The review comment: “When the check goes off there's no report. In the morning the teachers can't see the numbers, and they'll be furious. Write a line in a log instead, and don't stop.” Have me answer it. Hints in order: who reads the log? When it's stopped, what do the teachers see?

Ask before moving on: Stopping, or putting out a wrong one as usual. Which is worse?

Listen for: It depends what it's for. This one's for checking money and for meetings, so a wrong one's worse. When it stops, the teachers see yesterday's, with “as of yesterday” on it, and somebody gets a message at the same time. The half they're worried about is right: it mustn't stop without anybody knowing.

### Quick check answers (for the AI only)

1. Whoever sent the file. There was too little when it came in, and none of these steps lost it.
2. Not for now. Too little and too much together make exactly 900.
3. No. The later ones were worked out from the old one. Run everything again from there on.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `layers.sql`:

```sql
SET search_path TO lesson_hunt;
WITH layers AS (
  SELECT 0 AS step, 'as received' AS name, count(*) AS rows, sum(replace(fee, ',', '')::integer) AS total
  FROM raw_signups WHERE signed_on LIKE '2026-03-%'
  UNION ALL
  SELECT 1, 'tidied', count(*), sum(fee) FROM clean_signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
  UNION ALL
  SELECT 2, 'joined', count(*), sum(fee) FROM fact_signup WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
  UNION ALL
  SELECT 3, 'report', signups, fees FROM report_month
)
SELECT name, rows, total, total - lag(total) OVER (ORDER BY step) AS difference FROM layers ORDER BY step;
```

The new `1_clean.sql`, with what it can't read in a table of its own:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS clean_signups, rejected_signups;
CREATE TABLE rejected_signups AS
SELECT * FROM raw_signups WHERE replace(fee, ',', '') !~ '^[0-9]+$';
CREATE TABLE clean_signups AS
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM raw_signups WHERE replace(fee, ',', '') ~ '^[0-9]+$';
```

The new `2_fact.sql`:

```sql
SET search_path TO lesson_hunt;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup AS
SELECT c.id, c.signed_on, coalesce(s.subject_id, 0) AS subject_id, c.fee
FROM clean_signups c LEFT JOIN dim_subject s ON s.name = c.subject;
```

`check.sql`, which goes between 2 and 3:

```sql
SET search_path TO lesson_hunt;
DO $$
DECLARE
  got integer := (SELECT count(*) FROM raw_signups);
  kept integer := (SELECT count(*) FROM fact_signup);
  who text := (SELECT string_agg(id, ', ') FROM raw_signups WHERE id NOT IN (SELECT id FROM fact_signup));
BEGIN
  IF got <> kept THEN
    RAISE EXCEPTION 'Received % rows, % got in. Missing signup: %', got, kept, who;
  END IF;
  RAISE NOTICE 'They agree, % rows', got;
END $$;
```

In `3_report.sql`, only `'2026-03-31'` changes, to `'2026-04-01'`.

### Common mistakes (for the AI only)

- Starting with the report's query and changing things there. The number comes out right and nobody knows which change did it.
- Finding one and announcing that it's mended.
- Writing the check as “more than nought will do”. If one row's left out of nine, that's more than nought too.
- Writing “so-and-so forgot the comma” in the page about what happened. After that nobody writes them any more.
- Running the seed again and covering up what it looked like. Then nobody can say what the numbers were when it was wrong. Write them down first.

### Explain it back

At the meeting tomorrow accounts ask, “So can we still trust last month's numbers?” What do you say? And when a total in a report is wrong, how do you find the cause?

For the AI only: don't just say yes. We've found the four from March, and it agrees with the bank now. The months before used the same code, so tonight they'll be run again in the same way and compared with the bank, and then there'll be a proper answer. To find the cause, I count the rows and add up the total at each step, from what was received to the report. The first place where they change tells me where to look. I mend it at that step, run what comes after it again, and add a check, so it can't go wrong without a word next time.

### Next

Three goes, in order, every night, and checked as well. Leave that to dbt.
