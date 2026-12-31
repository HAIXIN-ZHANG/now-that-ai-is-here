---
name: All together: change one number and nobody else’s
line: Dad set the clock in the living room right. The next morning everybody was late.
need: Have done “your first dbt model” and “Look it over before you take it”; it helps to have done the others too
time: 60 min
out: One change, a table of before and after, and a note about it that people can follow
where: signup-db
checked: 2026-12-31
---
## Explanation

The clock in our living room was ten minutes fast. It had been ten minutes fast for years.

One Sunday Dad got up on a chair and set it right. He climbed down, very pleased with himself, and didn’t mention it to anybody.

The next morning three of us ran into each other at the front door, looking for shoes. But the clock says we’ve got ten minutes, said my sister.

### Somebody leans on it even when it’s wrong

The clock was wrong. But everybody in the family knew it was, and took the ten minutes off in their head. As soon as it was right, what we did in our heads was wrong.

Changing how something’s worked out in your data is often like that. Take a canteen, with a monthly report that says how many meals were served. The ticket’s quite clear: meals the staff eat shouldn’t be in there. It’s easy to change, too. You filter out the staff in the layer where the data gets tidied, and everything after it comes right.

What else comes after it? There’s a table that tells the kitchen how much rice to put on tomorrow, and it uses the same number. Staff have to eat as well. There was no error. Only, at half past twelve the next day, there wasn’t any rice.

### Decide first what should change and what shouldn’t

Before you touch anything, write two lists. On the left is what should change: which table, which months, and what it’ll come to, worked out by hand. On the right is what shouldn’t: everything else.

For example, on the left: the monthly report, October, 6100 becomes 5900. On the right: September, November, and the rice table, every row of it. The more exact, the better. You can’t check “more or less the same”.

The list on the right matters more than the one on the left. Whether the left one’s right, whoever wrote the ticket will come and see. Nobody looks at the right one, and if something’s gone wrong there, it’s somebody else who comes asking, next month.

If you can’t think who’s on the right, look at the lineage, and go through the tables one at a time.

### Keep one of the old ones and hold them side by side

Before you change it, build it once more just as it is, in another drawer. When you’ve changed it, compare the two, row by row. That’s how they do it in a watch shop, too, with two of them next to each other.

Here’s what came out of one comparison, with before on the left and after on the right:

```sql
WITH before (month, total) AS (VALUES ('September', 5200), ('October', 6100), ('November', 4800)),
     after (month, total) AS (VALUES ('September', 5200), ('October', 5900), ('November', 4800))
SELECT month, b.total AS before, a.total AS after, a.total - b.total AS diff
FROM before b FULL JOIN after a USING (month)
WHERE b.total IS DISTINCT FROM a.total;
```

It prints:

```text
  month  | before | after | diff 
---------+--------+-------+------
 October |   6100 |  5900 | -200
(1 row)
```

Of the three months only one has changed, and it’s two hundred less. You go and look, and it turns out the staff started tapping their cards in October, two hundred times, and in November they went back to signing a sheet. So for every number that’s changed, you can say why. If there’s one you can’t explain, don’t go any further yet.

With a `FULL JOIN` you see it if either side has a row too many or one too few.

And don’t only look at the grand total. If one counter’s up two hundred and another’s down two hundred, it comes to exactly the same, and both counters will be round to see you. So what you compare is every row, not the last number at the bottom.

You don’t have to keep the old one for long. Once the books have been closed two or three times and nobody’s come to ask, you can take it down.

### Change it another way

You’ve found out that it touches somebody else, and there are two ways to go. One is to get everybody together and agree on a day to change it. The other is to leave the column as it is, and put a new one next to it with another name, that only counts the guests. Whoever wants only the guests can move over to that.

The second one has a column more, and it isn’t as tidy. But you don’t have to wait for anybody, and nobody gets woken up in the middle of the night. When nobody’s really using the old column any more, take it out the proper way.

It isn’t that you can never change the old one. Then you go the first way, get everybody who leans on it together, and agree on one day. The more of them there are, the harder it is to find that day.

The same name with a new meaning is the hardest kind of change to track down, because nothing goes red.

### Say so

When it’s done, the first sentence of the note isn’t which file you changed. It’s which number in which report is going to be different, from which day, and why. Then put in the table that compares them. Whoever’s reading takes a minute, and can say yes or no.

Later on somebody set the clock back again, ten minutes fast. My sister stuck a note underneath. It says: It’s fast. Leave it.

## Topic · All together: change one number and nobody else’s

### Before we start

1. Have you done “your first dbt model” and “Look it over before you take it”?
2. Have you ever changed something in one place, and it went wrong in another?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Take refunds off the fees in the monthly report**
> From accounts: the monthly report says 3000 for March, and 800 of that was really given back. Please take it off from now on. It's urgent, we need it for Friday.
> Done means: the monthly report agrees with the bank. Not one number changes in any other report, and if one has to, ask first. And the note has before and after in it.

The names and the numbers are made up.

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

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `money`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

See whether the name's taken first: `ls models/money`. You want `No such file`. The old version goes in a drawer of its own today, `lesson_before`. Check that one, and it should be 0:

```bash
psql -Atc "SELECT count(*) FROM pg_namespace WHERE nspname = 'lesson_before'"
```

In `profiles.yml`, write another one like `dev` and call it `before`. Line it up with `dev`. Only the `schema` is different:

```yaml
    before:
      type: postgres
      host: "{{ env_var('PGHOST', 'localhost') }}"
      port: "{{ env_var('PGPORT', '5432') | int }}"
      user: "{{ env_var('PGUSER', env_var('USER', 'postgres')) }}"
      password: "{{ env_var('PGPASSWORD', '') }}"
      dbname: "{{ env_var('PGDATABASE') }}"
      schema: lesson_before
      threads: 1
```

`by_hand/money.sql`:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.money CASCADE;
CREATE TABLE lesson_raw.money (id text PRIMARY KEY, paid_on date, teacher text, fee integer, refund integer);
INSERT INTO lesson_raw.money VALUES
  ('01', '2026-02-03', 'Leanne', 480, 0), ('02', '2026-02-10', 'Tom', 1200, NULL),
  ('03', '2026-03-02', 'Leanne', 520, 520), ('04', '2026-03-09', 'Tom', 1200, 280),
  ('05', '2026-03-15', 'Leanne', 1280, 0), ('06', '2026-04-01', 'Tom', 1200, NULL);
```

`models/money/money_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: money
```

`models/money/money_clean.sql`:

```sql
SELECT id, paid_on, teacher, fee, refund FROM {{ source('raw', 'money') }}
```

`models/money/money_by_month.sql`, the monthly report:

```sql
SELECT to_char(paid_on, 'YYYY-MM') AS month, sum(fee) AS fees FROM {{ ref('money_clean') }} GROUP BY 1
```

`models/money/money_by_teacher.sql`. **Copy it as it is, and don't mention yet what it's for**:

```sql
-- Teachers' pay is worked out from this. Agreed with them: on what was paid in, refunds not taken off
SELECT teacher, sum(fee) AS fees FROM {{ ref('money_clean') }} GROUP BY teacher
```

Type `psql -f by_hand/money.sql`, then `uv run dbt run --select money`.

### Quick checks

1. (Step 1) The ticket only talks about the monthly report. Before you touch anything, which other tables do you look at?
2. (Step 3) After the change `dbt build` is all green. Can you say you haven't broken anything for anybody else?
3. (Step 3) You compare, and the month in the ticket is right now, but another month is 50 less. Can it go in, and you look into the 50 later?

### Goals

- Write down what should change and what shouldn't before you touch anything.
- Keep one of the old version, compare row by row, and give a reason for every number that's changed.
- Choose a way of changing it that doesn't disturb anybody else, and put before and after in the note.

### Leave out

How it gets to the real place, how CI can do the comparing, building only what's changed and what comes after it (`state:modified`), and changing dozens of tables at once.

### References

<https://docs.getdbt.com/docs/local/profiles.yml>
<https://docs.getdbt.com/reference/node-selection/syntax>
<https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN>
<https://www.postgresql.org/docs/current/queries-union.html>
<https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/getting-started/helping-others-review-your-changes>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | List what comes after `money_clean`. Work out by hand what each month of the report should be. Write down what should change and what shouldn't | Only March should change, from 3000 to 2200. The list of what shouldn't has February, April and the one by teacher on it |
| 2 | Before the change, build it just as it is into `lesson_before` | The numbers in the two drawers are exactly the same, and comparing gives 0 rows |
| 3 | First change it the handiest way, taking the refund off in `money_clean`. Run it and compare both tables | From the comparison I can spot the ones with an empty refund. Once those are dealt with, the monthly report's right, and the one by teacher has changed as well, 520 less for Leanne and 280 less for Tom |
| 4 | Change it another way, and compare again | Only March changes in the monthly report. The one by teacher gives 0 rows. No month has turned out empty |
| 5 | Write the note about the change, answer a review comment, and add a test | The first sentence says which number has changed. The table of before and after is there. I've seen the test go red with my own eyes |

### Tutor notes and answer key (for the AI only)

**Step 1**

`uv run dbt ls --select money_clean+ --resource-type model`. Hints in order: open each one that comes after, and see what it does with `fee`. Were there any refunds in February and April?

If I haven't noticed the comment in the one by teacher, don't say so yet. I'll run into it in step 3. If I have, say well spotted, and carry on just the same.

Ask before moving on: The ticket says “agrees with the bank”. What else do you want to ask accounts?

Listen for: Something's paid in March and only given back in April. Does it come off March or April? Today's data only says how much was given back, not on which day. For now take it off the month it was paid in, put that in the note, and have accounts say yes to it.

**Step 2**

`uv run dbt run --select money --target before`.

The comparing goes in `by_hand/diff.sql`, one part for each of the two tables, with a `FULL JOIN`, and it only prints what's different. Hints in order: `IS DISTINCT FROM` finds it even when one side's empty. See that it gives 0 rows first, and only then change anything.

Ask before moving on: Why run the comparison before you've changed anything?

Listen for: If they were different to begin with, you couldn't tell afterwards who'd done it.

**Step 3**

Give the request only: get the monthly report right with as little typing as possible. It'll probably be `fee - refund AS fee`.

See first whether I've thought about the empty ones. If I haven't, February and April are each short by a whole 1200, because when you take away something empty, what you get is empty. Let me find that in the comparison.

The one by teacher has changed. Have me open the file and read the comment on the first line. Hints in order: who else is in the comparison, apart from March? It was all green, so why?

Ask before moving on: If you hadn't compared, when would somebody have noticed?

Listen for: On payday, or the month after that, when the teachers came and asked.

**Step 4**

Give the request only: `fee` goes on meaning what it did. Add another column, `net_fee`. The monthly report uses that, and the one by teacher isn't touched. Hints in order: `coalesce(refund, 0)`. The column in the monthly report's still called `fees` and now it means something else, so do the people who read it know?

Compare: one row for the monthly report, March, 3000 to 2200, and 0 rows for the teachers.

Ask before moving on: `fees` in the monthly report means something else now. Isn't that just what we said not to do?

Listen for: Yes, it is. This time it's the people who read the report who asked for it, and no other model leans on it. That's why it goes in the note, so that everybody who reads the report knows from which day it's different.

**Step 5**

The note goes in this order: which number in which report is going to change, and from which day. Why. The table of before and after. What hasn't changed, and how it was compared. What hasn't been decided. And how to go back if it's no good.

The test: `tests/money_teacher_uses_full_fee.sql`. The total of the one by teacher has to be the same as the total with nothing taken off. To see it red, change the one by teacher to use `net_fee` for a moment, run it once, and change it back.

The review comment: “We need it by Friday. Why not just take 800 off in the monthly report's query, and see about the rest later?” Have me answer it. Hints in order: there's a refund in April, so who remembers to go and change it? How much longer does the way you've done it take than theirs?

Ask before moving on: They're in a hurry. Is that unreasonable?

Listen for: No, it really is needed on Friday. So the change is small, and it can go out today: one more column, and one place that uses it. An 800 that's written into the query turns into a number nobody understands by next month.

To finish: I made `lesson_before` myself today. Check the name, and then type `psql -c 'DROP SCHEMA lesson_before CASCADE'`. The part in `profiles.yml` can stay.

### Quick check answers (for the AI only)

1. Every one that comes after `money_clean`. They all use the same column.
2. No. Green only means that no test's gone red. You have to compare it with the old one.
3. No. If you can't say why a number's changed, don't go any further yet.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `by_hand/diff.sql`:

```sql
SELECT month, b.fees AS before, a.fees AS after, a.fees - b.fees AS diff
FROM lesson_before.money_by_month b FULL JOIN lesson_dbt.money_by_month a USING (month)
WHERE b.fees IS DISTINCT FROM a.fees ORDER BY month;

SELECT teacher, b.fees AS before, a.fees AS after, a.fees - b.fees AS diff
FROM lesson_before.money_by_teacher b FULL JOIN lesson_dbt.money_by_teacher a USING (teacher)
WHERE b.fees IS DISTINCT FROM a.fees ORDER BY teacher;
```

`models/money/money_clean.sql`:

```sql
SELECT id, paid_on, teacher, fee, refund, fee - coalesce(refund, 0) AS net_fee FROM {{ source('raw', 'money') }}
```

`models/money/money_by_month.sql`:

```sql
SELECT to_char(paid_on, 'YYYY-MM') AS month, sum(net_fee) AS fees FROM {{ ref('money_clean') }} GROUP BY 1
```

`tests/money_teacher_uses_full_fee.sql`:

```sql
SELECT * FROM (
  SELECT
    (SELECT sum(fees) FROM {{ ref('money_by_teacher') }}) AS by_teacher,
    (SELECT sum(fee) FROM {{ source('raw', 'money') }}) AS full_fee
) AS totals
WHERE by_teacher IS DISTINCT FROM full_fee
```

The beginning of the note, more or less:

```text
From tonight, the fees in the monthly report have refunds taken off. March goes from 3000 to 2200. February and April stay the same.
The table for teachers' pay doesn't change. It still counts the full fee. We compared it, and not one row is different.
Not decided yet: when something is paid in March and given back in April, which month does it come off? For now it's the month it was paid in, until accounts confirm.
```

### Common mistakes (for the AI only)

- Only looking at the table that the ticket mentions.
- Remembering when it's all changed that you didn't keep an old one.
- Taking away something empty and losing the whole amount. The total's smaller, and you think there were a lot of refunds.
- Finding a row in the comparison you don't understand, and saying “it's probably fine”.
- Writing “changed money_clean.sql” in the note. Accounts can't follow that, and don't know whether it's anything to do with them.

### Explain it back

Leanne's heard that the report's been changed and comes to ask, “Am I going to be paid less?” What do you say? And how do you change a calculation without breaking other reports?

For the AI only: no. What's changed is the monthly report for accounts. The one for your pay still counts what was paid in, with no refunds taken off, just as we agreed. We compared before and after, and not one number's changed. We've added a test as well, so if somebody changes it by accident, we'll know the same night. To change a calculation, I list everything that uses the number, build the old version next to the new one, and compare them row by row. Every difference needs a reason. If others rely on the old meaning, I add a new column instead of changing the old one.

### Next

It's all in place. Who types that line every night? Run it on a timer.
