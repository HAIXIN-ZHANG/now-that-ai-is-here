---
name: One word, three numbers
line: How many signed up in March? Nine. Six. Seven. All of them are right.
need: Have done “What does one row mean?”, and can use WHERE, count and DISTINCT
time: 50 min
out: Three numbers with a name each, and a sheet that walks from nine to seven
where: signup-db
checked: 2026-12-31
---
## Explanation

Four of us went out for Thai, and when it came to ordering, somebody said, medium’s fine for everybody.

It arrived. One of us grew up on chilli and said, this isn’t hot. One drank three glasses of water. The third said, but that’s what medium is. What is?

There’s a spoon in that kitchen. Medium’s two spoons, and hot’s five. It doesn’t say so on the menu.

### They’re all right, and that’s the trouble

When three people come to a meeting with three numbers, the easiest thing that can happen is that somebody’s made a mistake. You correct it and that’s that.

Much more often, nobody has. After that kind of meeting everybody goes back and looks it up again, gets the number they had before, and next week you have the same meeting.

The ones doing the marketing count who clicked “Enrol” this month. Accounts count who paid this month. The teachers count who’s sitting in the room on the last day of the month. All three numbers are useful, and all three were worked out with care. It’s only that every one of them is called “signups”.

So the meeting spent forty minutes on whose system was broken.

### For one number, you have to say a few things

Between a word and a number there are a few things to settle, and mostly nobody says them out loud:

- **What are you counting?** People, or times. Somebody who signs up for two subjects, is that one or two?
- **Going by which date?** The day they signed up, the day they paid, or the day it started. Signed up at the end of February and paid at the beginning of March. Which month is that?
- **Who doesn’t count?** The ones who cancelled, the ones who haven’t paid, our own people clicking to see if it works.
- **Looking at it when?** On March 31, or today. Somebody cancelled in April. Were they there in March?

The last one’s the easiest to miss. Look up March today, and the one who cancelled in April isn’t there any more, so you get one fewer than you’d have got then.

Try it with one evening at the restaurant, and the question “how many came?”

```sql
WITH tables (table_no, people, sat_at, paid_at, left_without_eating) AS (
  VALUES (1, 4, '18:00'::time, '19:40'::time, false),
         (2, 2, '18:30', NULL, true),
         (3, 6, '20:30', '22:10', false)
)
SELECT count(*) AS tables,
  sum(people) AS sat_down,
  sum(people) FILTER (WHERE NOT left_without_eating) AS ate,
  count(*) FILTER (WHERE paid_at < '22:00') AS paid_by_ten
FROM tables;
```

It prints:

```text
 tables | sat_down | ate | paid_by_ten 
--------+----------+-----+-------------
      3 |       12 |  10 |           1
(1 row)
```

`FILTER` only counts the ones that fit, so you can count several ways in one query. Four numbers. Every one of them answers “how was business today?”, and you could have an argument over any two.

### Give each of them a name

If you don’t say what you mean, people fill in the rest themselves. It comes so naturally that they don’t know they’ve done it.

So don’t fight over which one’s the real “signups”. Let each have a name of its own, with the difference right there in the name: new signups in March, signups paid in March, people enrolled at the end of March. They’re a bit long and they don’t sound nice, but nobody will pick up the wrong one again.

Then write one sentence for each name that says those few things. Put it where everybody looks, and best of all right next to the piece of code that works it out. That code exists once. All eight reports come and get it from there, and nobody makes their own copy.

It’s even better if the sentence also says what the number’s no good for. You can’t multiply the people enrolled at the end of the month by the fee, because some of them have two subjects.

If you change how you count, write that down too. Last year you went by the day they signed up, and this year by the day they paid. There’ll be a step in the chart that came from nowhere, and whoever’s looking at it will think it’s the business.

While you’re writing, you’re bound to run into something nobody’s sure of. If they haven’t paid, are they enrolled? The person writing the code shouldn’t decide that. Go and ask, and write down who decided and when.

### Walking from twenty to seventeen

Even with separate names, somebody will still ask how twenty turned into seventeen. What sets people’s minds at rest isn’t an explanation. It’s walking there, one step at a time. Twenty new signups. Take off the four who cancelled in the same month. Add two who’d signed up earlier and are still here. Then count the one with two subjects as one person, and you’re at seventeen.

At each step you can say who it is. If you get there, both numbers are real. If you don’t, the one that’s left over is most likely where something really is wrong.

Later that evening a fifth person joined us. She wasn’t hungry, she said, and had two prawn crackers. When we went to pay they asked, how many were you? We all looked at each other.

## Topic · One word, three numbers

### Before we start

1. Have you done “What does one row mean?”
2. Where you are, is there a word that two departments count differently?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **How many people did sign up in March?**
> At the weekly meeting marketing said 9, accounts said 6 and the teachers said 7. All three say they got it out of the system. The queries are in `three.sql`.
> The principal only wants to know one thing: why aren't they the same, and which one do we look at from now on?
> Done means: the three numbers each have a name and a sentence to explain them. We can say how you get from 9 to 7, and who it is at each step. And from now on everybody gets them from one place.

The names are all made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_words'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_words` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_words CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `words`. If there's one already, choose another name. All of today's files go in it. `words/seed.sql`:

```sql
SET search_path TO lesson_words;
DROP TABLE IF EXISTS signups CASCADE;
CREATE TABLE signups (id text PRIMARY KEY, student text NOT NULL, subject text NOT NULL, signed_on date NOT NULL, paid_on date, cancelled_on date);
INSERT INTO signups VALUES
  ('01', 'Lin', 'English', '2026-03-01', '2026-03-01', NULL),
  ('02', 'Lin', 'Maths', '2026-03-01', '2026-03-03', NULL),
  ('03', 'Nadia', 'Maths', '2026-03-04', '2026-04-01', NULL),
  ('04', 'Joe', 'Coding', '2026-03-05', NULL, '2026-03-10'),
  ('05', 'Priya', 'English', '2026-03-08', '2026-03-08', NULL),
  ('06', 'Theo', 'Maths', '2026-03-12', NULL, NULL),
  ('07', 'Mina', 'Coding', '2026-03-20', '2026-03-21', '2026-04-02'),
  ('08', 'Colin', 'English', '2026-03-28', '2026-04-02', NULL),
  ('09', 'Asha', 'Maths', '2026-03-31', '2026-03-31', '2026-03-31'),
  ('10', 'Rosa', 'English', '2026-02-27', '2026-03-02', NULL);
```

`words/three.sql`, with one query from each of the three:

```sql
SET search_path TO lesson_words;
SELECT count(*) AS marketing FROM signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01';
SELECT count(*) AS accounts FROM signups WHERE paid_on >= '2026-03-01' AND paid_on < '2026-04-01';
SELECT count(DISTINCT student) AS teachers FROM signups
WHERE signed_on < '2026-04-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01');
```

Run `psql -f words/seed.sql`, then `psql -f words/three.sql`.

There aren't two people with the same name this time, so a name can stand for a person. For real, use a number.

### Quick checks

1. (Step 1) Somebody signs up for two subjects. How many is that for marketing, and how many for the teachers?
2. (Step 2) Somebody cancelled on April 2. Were they enrolled at the end of March?
3. (Step 3) A colleague has read the sentence and written the same sum again in their own spreadsheet. Today both give the same number. Is that all right?

### Goals

- Take a word apart into four things: what you're counting, by which date, who doesn't count, and when you're looking.
- Give each number a name nobody can mix up and a sentence to explain it, and work it out in one place only.
- Write a sheet that walks from one number to another, and say who it is at each step.

### Leave out

Conversion rates, weeks and quarters, charts, and tools made for looking after definitions like these.

### References

<https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES>
<https://www.postgresql.org/docs/current/sql-createview.html>
<https://www.postgresql.org/docs/current/queries-union.html>
<https://www.postgresql.org/docs/current/sql-comment.html>
<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/conformed-fact/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `three.sql`. Put each of the three queries into one plain sentence that covers all four things | 9, 6 and 7. Each sentence says what's counted, by which day, who doesn't count, and when you're looking |
| 2 | Write `bridge.sql`: walk from 9 to 7, and at each step find out the names of who's taken off or added | 9 − 2 + 1 − 1 = 7, with names at every step |
| 3 | Name the three numbers and put them in a `VIEW` with one row for each month. Add the explanations | March is 9, 6 and 7. February is 1, 0 and 1. I can see an explanation for each number |
| 4 | Write four sentences for the principal, and answer a review comment | None of our words are in them. They say which number to look at for which question |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess which one's wrong before running it. None of the three is.

Then I take them one at a time. Marketing counts times, by the day they signed up, and the ones who cancelled are in there. Accounts count times, by the day they paid, and the ones who cancelled are in there too. The teachers count people, and look at who's still there on the last day of March, whether they've paid or not. Hints in order: which of the three has a `DISTINCT` in it? Which date does each of them use? In which one can you see `cancelled_on`?

Ask before moving on: Mina cancelled on April 2. If you run the teachers' query today, does Mina still count?

Listen for: Yes. It asks about the end of March, and the cancelling came after that. If it said `cancelled_on IS NULL`, there'd be one fewer today, and one fewer again next month.

**Step 2**

Give the request only: one query for each step, and each prints the names. Have me walk it on paper first, then write it.

One way to walk it: nine new signups. Take off the ones who cancelled in the same month, Joe and Asha, and 7 signups are left. Add the one who signed up in February and was still here at the end of the month, Rosa, 8. Lin's two subjects become one person, and that's 7 people. Hints in order: who's in both, and who's only in one of them? `EXCEPT` can list them. At the last step, the unit changes from signups to people. Write that down.

If I'm quick, have me do 9 to 6 as well: take off the four who didn't pay in March, Nadia, Joe, Theo and Colin, and add Rosa, who signed up in February and paid in March.

Ask before moving on: When there were 7 signups left, you already had a 7. Could you have stopped there?

Listen for: No, that's an accident. In those 7 signups Lin is there twice and Rosa isn't there at all. They're not the same lot as the teachers' 7 people.

**Step 3**

Have me name them, so that nobody could pick up the wrong one from the name alone. For instance `new_signups` for new signups, `paid_signups` for signups that were paid, and `students_at_month_end` for people enrolled at the end of the month.

Give the request only: `monthly_counts` has one row for each month, and the months come from a list of dates, with February and March written out by `generate_series`. `COMMENT ON COLUMN` puts a sentence on each number. Hints in order: write a small subquery for each of the three, with the first day of this month and the first day of the next in the conditions. Don't join three tables and count afterwards, or it'll count double.

`psql -c '\d+ lesson_words.monthly_counts'` shows the explanations.

Ask before moving on: If they haven't paid, are they enrolled? Who gets to say?

Listen for: The school does, not whoever's writing the query. Write it the way the teachers count it now, put “includes those who haven't paid, to be confirmed” in the explanation, and note who you've asked.

**Step 4**

The four sentences for the principal: what each of the three numbers is, where the difference is, which one to look at for which question, and that there's one thing left for them to decide.

The review comment: “This is too much trouble. Choose one as the standard and delete the others.” Have me answer it. Hints in order: can accounts check the bank with “enrolled at the end of the month”? If only one's left, what will the other two departments do?

Ask before moving on: Next time somebody says “signups”, what do you ask first?

Listen for: What they want it for. If two of them get deleted, both departments will work out their own again in a spreadsheet, and we're back where we are today. We can choose one for the front page and keep the other two, with separate names.

### Quick check answers (for the AI only)

1. Two for marketing, and one for the teachers.
2. Yes, on the last day of March they were still there.
3. Today it's the same. But on the day somebody changes how it's counted, theirs won't change with it. Get it from the one place.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `bridge.sql`:

```sql
SET search_path TO lesson_words;
SELECT 'New signups in March' AS step, count(*) AS signups, string_agg(student, ', ' ORDER BY id) AS who
FROM signups WHERE signed_on >= '2026-03-01' AND signed_on < '2026-04-01'
UNION ALL
SELECT 'Less: cancelled in the same month', -count(*), string_agg(student, ', ' ORDER BY id)
FROM signups WHERE signed_on >= '2026-03-01' AND cancelled_on < '2026-04-01'
UNION ALL
SELECT 'Plus: signed up earlier, still here', count(*), string_agg(student, ', ' ORDER BY id)
FROM signups WHERE signed_on < '2026-03-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01')
UNION ALL
SELECT 'Less: the same person again', -sum(extra), string_agg(student, ', ')
FROM (
  SELECT student, count(*) - 1 AS extra FROM signups
  WHERE signed_on < '2026-04-01' AND (cancelled_on IS NULL OR cancelled_on >= '2026-04-01')
  GROUP BY student HAVING count(*) > 1
) AS twice;
```

`counts.sql`:

```sql
SET search_path TO lesson_words;
CREATE OR REPLACE VIEW monthly_counts AS
SELECT m.month,
  (SELECT count(*) FROM signups WHERE signed_on >= m.month AND signed_on < m.next_month) AS new_signups,
  (SELECT count(*) FROM signups WHERE paid_on >= m.month AND paid_on < m.next_month) AS paid_signups,
  (SELECT count(DISTINCT student) FROM signups
   WHERE signed_on < m.next_month AND (cancelled_on IS NULL OR cancelled_on >= m.next_month)) AS students_at_month_end
FROM (
  SELECT month::date, (month + interval '1 month')::date AS next_month
  FROM generate_series('2026-02-01'::timestamp, '2026-03-01', '1 month') AS month
) AS m;
COMMENT ON COLUMN monthly_counts.new_signups IS 'New signups, by the day they signed up. Two subjects count as two. Includes those who cancelled later';
COMMENT ON COLUMN monthly_counts.paid_signups IS 'Signups that were paid, by the day they paid. Includes those who cancelled later';
COMMENT ON COLUMN monthly_counts.students_at_month_end IS 'People who had not cancelled by the last day of the month. Includes those who have not paid, to be confirmed by the school';
SELECT * FROM monthly_counts ORDER BY month;
```

### Common mistakes (for the AI only)

- Being in a hurry to find out who's wrong. Get the three sentences down first.
- Counting past months with `cancelled_on IS NULL`. Every month quietly gets smaller.
- Putting the explanations in a document nobody opens, where they don't agree with the code.
- Names like “signups (new)” and “signups 2”.
- Adding the three numbers up, or taking the average.

### Explain it back

The principal says, “Just tell me. How many people in March?” What do you say? And when two teams report different numbers for the same thing, what do you do?

For the AI only: seven people were enrolled at the end of March. To see how the marketing did, look at new signups, nine. To check against the bank, look at the ones that were paid, six. All three are right, and they don't answer the same question. In general, I write down what each team counts, which date they go by and what they leave out. Then I walk from one number to the other, give each one its own name, and keep the explanations in one place.

### Next

Put it together: the report's wrong. Where do you start looking?
