---
name: Everybody lost: write a check of your own
line: Four people played cards for money. All four said they’d lost.
need: Have done “Look it over before you take it”, and can use dbt build
time: 60 min
out: Three checks you wrote yourself, two that stop things and one that only warns
where: signup-db
checked: 2026-12-31
---
## Explanation

We were settling up after cards. Mum said she’d lost twenty. Uncle Ray said he’d lost five. Auntie Di said she’d come out even, and Grandpa said, I lost a bit too.

Nobody thought there was anything odd about it. All four of them were very sincere.

So who won? I said.

### There’s nothing wrong with any box

Take them one at a time and you can’t fault anybody. Lost twenty, could be. Lost five, could be. It isn’t empty, it isn’t there twice, and it’s a number. What’s wrong isn’t in any of the boxes. It’s in the four of them added up. If somebody wins at cards, somebody else loses, and it ought to come to zero.

The tests that come with dbt mostly look at one box at a time. They don’t know what a game of cards is. A rule like that is in the head of whoever does the job, and somebody has to say it out loud and then write it as a query.

### How to write one

Put a `.sql` file in the `tests` folder, with one `SELECT` that goes looking for what **breaks the rule**. If it finds no rows, it passes. That’s called a singular test, one that stands by itself. For example, `tests/every_round_adds_up.sql`:

```sql
SELECT round_no, sum(points) AS should_be_zero
FROM {{ ref('rounds') }}
GROUP BY round_no
HAVING sum(points) <> 0
```

The name of the file is the name of the test, and that’s what gets printed when it goes red, so choose one that other people can make sense of.

The easiest mistake is to write it the wrong way round. You’re thinking “it should be zero”, your hand writes `= 0`, and it finds all the good ones. So when you’ve written it, put in one bad row first and see it go red. Take that out, and see it go green. If a test has never been red, you don’t know that it can find anything.

### There are only a few kinds worth writing

If you can’t think what to write, look at what’s gone wrong before. Most of it’s one of these:

- **Between two boxes.** Nobody gets off the bus before they got on. There aren’t more copies of a book out on loan than the library owns.
- **Between two tables.** After a join, the total’s the same as before it.
- **A pile that adds up.** A round of cards comes to zero, and the shares of a bill come to the whole bill.

The second one’s worth the most. Joins lose rows and gain rows, and never make a sound. This one counts them for you every night.

### Where does it come in line?

A test comes after whichever tables it uses. So when the one that checks the total goes red, the table it’s looking at has been built already, and it’s wrong. What it can still stop is whatever leans on that table further along, and the person who sends it out.

If you want to stop it earlier, check an earlier table. If you can catch it in the tidied one, don’t leave it for the report.

### Some stop it, some just mention it

When a test’s red, nothing after it gets done. If they’re all like that, it won’t be long before people come to find you, because one book had no picture of its cover and the whole library went without its list all morning.

So decide, as you write it, what’s to happen when it goes red. The same copy of the same book, on the same day, lent to two people: stop it, and better to have no list. No picture of the cover: just say so, and let the list go out. For that kind, put a line at the top of the file:

```sql
{{ config(severity='warn') }}
```

Then it doesn’t write `FAIL`. It writes `WARN`, and carries on.

There’s a kind in between. A few covers missing is normal, and half of them missing all at once means something’s broken. You can give it a number, so that up to a few it only warns, and beyond that it stops. Don’t pull the number out of the air. Go and see how many it usually is.

### A warning needs somebody to read it

`WARN` is very polite, so polite that nobody takes any notice. It’s yellow every morning, and in a fortnight nobody sees it any more. One day there’s a new one, and it’s lost among the others.

So for each warning you should be able to write down who reads it, and what they do then. If you can’t, don’t keep it. More tests isn’t better. You only really have the ones where somebody puts down what they’re doing and goes to look.

Later on, Grandpa found twenty-five dollars in his pocket. He had a look at it. Oh, he said, that’s not mine.

## Topic · Everybody lost: write a check of your own

### Before we start

1. Have you done “Look it over before you take it”? Can you name two of the four tests that come with dbt?
2. In the work you do, are there two numbers where one can never be bigger than the other?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Holiday camp refunds came to more than the fees, and we only found out at the end of the month**
> The camp fees by teacher add up to less than what's in the bank. And there's one parent who paid 600 and got 900 back. All the checks are green.
> Done means: from now on both of these go red the same night and nothing's sent out. No phone number only gets a warning, and stops it if there are more than two. And somebody's seen each check go red with their own eyes.

The names and the money are made up.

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

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `camp_signups`, `camp_refunds` or `camp_teachers`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

The camp has a place of its own, and the models you made before don't change. See whether any names are taken first: `ls models/camp tests`. If there's something in `tests` already, that doesn't matter, as long as the names are different.

`by_hand/camp.sql`. Copy it as it is, and **don't tell me yet what's wrong with it**:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.camp_signups, lesson_raw.camp_refunds, lesson_raw.camp_teachers CASCADE;
CREATE TABLE lesson_raw.camp_signups (id text, student text, camp text, fee integer, phone text);
CREATE TABLE lesson_raw.camp_refunds (signup_id text, amount integer);
CREATE TABLE lesson_raw.camp_teachers (camp text, teacher text);
INSERT INTO lesson_raw.camp_signups VALUES
  ('C1', 'Lin', 'Art', 600, 'yes'), ('C2', 'Nadia', 'Art', 600, 'yes'), ('C3', 'Joe', 'Robotics', 1500, NULL),
  ('C4', 'Priya', 'Robotics', 1500, 'yes'), ('C5', 'Theo', 'Swimming', 900, 'yes'), ('C6', 'Mina', 'Swimming', 900, 'yes');
INSERT INTO lesson_raw.camp_refunds VALUES ('C2', 900), ('C4', 500);
INSERT INTO lesson_raw.camp_teachers VALUES ('Art', 'Leanne'), ('Robotics', 'Tom');
```

The phone column only says “yes”. There are no real numbers in it, and no made-up ones either.

`models/camp/camp_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: camp_signups
      - name: camp_refunds
      - name: camp_teachers
```

`models/camp/camp_net.sql`, one row for each signup, what was paid less what was given back:

```sql
SELECT s.id, s.student, s.camp, s.phone, s.fee, coalesce(r.amount, 0) AS refund, s.fee - coalesce(r.amount, 0) AS net
FROM {{ source('raw', 'camp_signups') }} s
LEFT JOIN {{ source('raw', 'camp_refunds') }} r ON r.signup_id = s.id
```

`models/camp/camp_by_teacher.sql`, the one that gets handed over:

```sql
{{ config(materialized='table') }}
SELECT t.teacher, sum(n.net) AS net, count(*) AS signups
FROM {{ ref('camp_net') }} n
JOIN {{ source('raw', 'camp_teachers') }} t ON t.camp = n.camp
GROUP BY t.teacher
```

Type `psql -f by_hand/camp.sql`, then `uv run dbt build --select camp`. `--select camp` means only what's in the `camp` folder, and the tests that belong to it.

### Quick checks

1. (Step 1) A dress is 35% cotton, 30% linen, 25% silk and 20% wool, says the label. Look at each of them by itself. Can you find anything wrong?
2. (Step 2) The rule is “never give back more than was paid”. In the test, does the `WHERE` say `refund <= fee` or `refund > fee`?
3. (Step 4) There's no phone number. Should that stop the report?

### Goals

- Write a rule as a query that looks for whatever breaks it.
- Use one test to keep an eye on rows that get lost in a join.
- Tell what should stop things from what should only warn, and give the warning a number.

### Leave out

One test shared by several tables, storing the bad rows, sending somebody a message, and packages of tests that other people have written.

### References

<https://docs.getdbt.com/docs/build/data-tests#singular-data-tests>
<https://docs.getdbt.com/reference/resource-configs/severity>
<https://docs.getdbt.com/reference/node-selection/syntax>
<https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUP>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build it, look at the one by teacher, and compare it with the total of `camp_net`. Don't write code yet. Write three rules, one plain sentence each | 2800 against 4600, and they don't agree. Of the three rules, two stop things and one only warns |
| 2 | Write `tests/camp_refund_within_fee.sql`, see it go red, and find out who it is. Put the number right and run it again | One red row, C2. After the fix, green |
| 3 | Write `tests/camp_teacher_total_matches.sql`, see it go red, then change the join | The one by teacher has a new row now, 1800 with no teacher, and both sides come to 5100 |
| 4 | Write `tests/camp_phone_missing.sql`, which warns for up to two and stops for more. Put in two more rows and try it | With one, it says `WARN 1` and the report goes out. With three, `FAIL 3` |
| 5 | Write the note about the change and a small table of who to go to when each test's red, and answer a review comment | For all three I can write down who reads it and what they do |

### Tutor notes and answer key (for the AI only)

**Step 1**

By teacher: Leanne 300, Tom 2500, 2800 in all. `SELECT sum(net) FROM lesson_dbt.camp_net` is 4600. Hints in order: which camp has no teacher? How come Leanne only has 300?

Ask before moving on: Of the four tests that come with dbt, which would notice that C2 isn't right?

Listen for: None of them. 900 is a perfectly good number. You only see it when it's next to the 600.

**Step 2**

Give the request only: pick from `camp_net`, and print the number, what was paid and what was given back. Hints in order: write what breaks the rule. The file goes in `tests`, not in `models`. No semicolon at the end.

To run only this one: `uv run dbt test --select camp_refund_within_fee`.

It finds C2. We've asked accounts, and it was a typing mistake. It should be 400. Put `UPDATE lesson_raw.camp_refunds SET amount = 400 WHERE signup_id = 'C2';` in `by_hand/camp_fix.sql`, as if accounts had corrected it.

Ask before moving on: If you write `<=` instead of `>`, what do you see?

Listen for: All the good rows come out, in red. The count looks wrong straight away, so you know it's the wrong way round. If you'd written an equals sign, there might be no rows at all and it'd be green, which is worse. That's why you want to see it go red once, for the right reason.

**Step 3**

Give the request only: compare the totals of the two tables, and only print a row if they're different. Hints in order: two subqueries in one `SELECT`. Another one around the outside, with `WHERE a IS DISTINCT FROM b`. With `<>`, it finds nothing if one side's empty.

Look at what `dbt build` prints. This test comes after `camp_by_teacher`, because it uses it. So the wrong table's been built already by the time the test goes red. What it can stop is anything further along.

Change the join: `LEFT JOIN`, and `coalesce(t.teacher, 'no teacher yet')`.

Ask before moving on: The totals agree. Does that mean no row's been lost and none's been added?

Listen for: Not for certain. If you lose one and gain one for exactly the same money, it doesn't show. That's rare. You could compare the number of rows as well.

**Step 4**

Give the request only: at the top of the file, `severity='error'`, `warn_if='>0'` and `error_if='>2'`. That means warn if it's more than zero, and stop if it's more than two. Hints in order: there's still only one `SELECT` in the file, and dbt does the counting. There's one at the moment, Joe.

Try the stopping: in `by_hand/camp_more.sql`, add two more people with no phone number, 600 each, for Art. Run it and see `FAIL 3`. Then put things back with `camp.sql`, and run `camp_fix.sql` again.

Ask before moving on: Why two?

Listen for: Today somebody just wrote it down. For real, you'd look at how many are missing each time, decide, and put that in a comment, or nobody will dare to change it.

**Step 5**

The small table has three rows: the name of the test, who to go to when it's red, and what they do. If you can't write who for the phone number, don't keep that one yet.

The note about the change is three to five sentences: how each of the two things came about, which three tests were added, how each was seen to go red, and where the 1800 with no teacher shows up now.

The review comment: “The more tests the better. Let's put not empty, not twice and a range on every column, fifty of them in one go.” Have me answer it. Hints in order: three of the fifty are red. Which do you look at first? Which of them have really gone wrong before?

Ask before moving on: Are there any you should add without waiting for something to go wrong?

Listen for: Yes. The key of every table, not empty and not twice, because everybody leans on that. For the rest, add one when you can say who'll go and look when it's red.

### Quick check answers (for the AI only)

1. No, each of them looks fine. They come to 110%, and you only see that when they're together.
2. `refund > fee`. You're looking for what breaks the rule.
3. No, a warning's enough. Stop it if a lot are missing all at once.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `tests/camp_refund_within_fee.sql`:

```sql
SELECT id, fee, refund FROM {{ ref('camp_net') }} WHERE refund > fee
```

`tests/camp_teacher_total_matches.sql`:

```sql
SELECT * FROM (
  SELECT
    (SELECT sum(net) FROM {{ ref('camp_net') }}) AS before_join,
    (SELECT sum(net) FROM {{ ref('camp_by_teacher') }}) AS after_join
) AS totals
WHERE before_join IS DISTINCT FROM after_join
```

`tests/camp_phone_missing.sql`:

```sql
{{ config(severity='error', warn_if='>0', error_if='>2') }}
SELECT id, student FROM {{ ref('camp_net') }} WHERE phone IS NULL
```

The changed `models/camp/camp_by_teacher.sql`:

```sql
{{ config(materialized='table') }}
SELECT coalesce(t.teacher, 'no teacher yet') AS teacher, sum(n.net) AS net, count(*) AS signups
FROM {{ ref('camp_net') }} n
LEFT JOIN {{ source('raw', 'camp_teachers') }} t ON t.camp = n.camp
GROUP BY 1
```

### Common mistakes (for the AI only)

- Putting the rule in the `WHERE` just as it's said, and finding the good ones.
- Never having seen it red, when really the file's in the wrong place and it doesn't run at all. Count how many it prints.
- Squeezing three rules into one test, and not knowing which it is when it goes red.
- Getting tired of the red, changing it to `warn`, and nobody ever looking again.
- Comparing the report with itself. Compare it with the layer before it.

### Explain it back

A colleague asks, “All of dbt's own tests are green. Why are the numbers still wrong?” What do you say? And when should a failed check stop the pipeline, and when should it only warn?

For the AI only: the ones that come with it mostly look at one box, whether it's empty, whether it's there twice. When more's given back than was paid, or a whole camp gets lost in a join, every box is fine. It doesn't know rules like that, so we have to write them. We've added two, and both of those will go red the same night. If the number would be wrong, I stop it, because no report is better than a wrong one. If something is only incomplete, like a missing phone number, I warn, and I set a limit that turns the warning into an error.

### Next

What about things that haven't turned up in the real data yet? Take a few made-up rows and see whether it gets them right.
