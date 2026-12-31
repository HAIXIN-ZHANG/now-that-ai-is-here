---
name: Fire drill: try it on made-up rows first
line: The back stairs were on fire. It said so on a sheet of paper.
need: Have done “your first dbt model”, and can write CASE
time: 60 min
out: Three unit tests, two mistakes mended, and a new rule with its test written before the code
where: signup-db
checked: 2026-12-31
---
## Explanation

On Tuesday at ten we had a fire drill. The back stairs were on fire. You could tell, because there was a sheet of paper sticky-taped to the door that said FIRE.

Everybody was supposed to see it, turn round, and go down the front way. Most of us did. Gary from the second floor read the sheet of paper, lifted it out of the way, and went down the back stairs, because that’s where his bike was.

The woman with the clipboard wrote something down.

### Not today doesn’t mean never

You’ve written some SQL that works out money. You run it on the real data, compare it with the few bills you’ve got, and they’re all right. So it goes in.

Real data only has what’s already happened. The rule says “eight hours or more is charged as a day”, but so far every van’s been out for five hours or for ten, and nobody’s had one for exactly eight. If you’ve written “more than eight”, nobody notices. By the time the first one comes back after exactly eight hours, the bill’s in the post.

The checks on the data don’t notice either. Six hundred and forty isn’t empty, it isn’t there twice, and it’s a perfectly good number.

### Make up a few rows

So don’t wait for it. Make up a row: one van, eight hours. What it ought to cost you work out by hand from the contract, and it’s six hundred. You write that in a `.yml` file, and it’s called a **unit test**:

```yaml
unit_tests:
  - name: eight_hours_is_a_day
    model: van_fees
    given:
      - input: source('depot', 'trips')
        rows:
          - {van: white, hours: 5}
          - {van: black, hours: 8}
    expect:
      rows:
        - {van: white, fee: 400}
        - {van: black, fee: 600}
```

`given` pretends that these two rows are all there is in the raw table, and `expect` is what they should come to by the rules. It doesn’t read a single row of the real table. This is the SQL:

```sql
SELECT van, CASE WHEN hours > 8 THEN 600 ELSE hours * 80 END AS fee
FROM {{ source('depot', 'trips') }}
```

Type `dbt test`, and it puts what it should be and what it came to next to each other:

```text
actual differs from expected:

@@,van  ,fee
→ ,black,600→640
  ,white,400
```

On the left of the arrow is what was agreed, and on the right is what it worked out. After the greater-than sign, there’s an equals sign missing.

### The two kinds of test look at different things

dbt has another kind of test, the one you write next to a table, and that checks **the data**: whether anything in today’s batch is empty or in there twice. The data’s different every day, so you check it every day.

This kind checks **the sums you’ve written**. The data’s made up, and it’s always the same few rows. If the sums don’t change, the result won’t either, and there’s no point in running it every day. Run it when you change the code, and if it doesn’t pass, the change doesn’t go in. For the real run each night you can add `--exclude-resource-type unit_test`, and it leaves these out.

When both are green, all it says is that the things you wrote down weren’t broken today.

### Which rows to make up

Not many. Go along the rule and find where it turns a corner. For “eight hours or more”, that’s just before, exactly on it, and just after. Then think what happens when two rules meet, and what happens when there’s nothing there. Nothing means a price of zero, a date that wasn’t filled in, or somebody with only one row. You don’t usually think of those, and they’re the least trouble to make up. You write a 0.

Each test’s there for one thing, and that thing’s its name. When it goes red, the name should be enough to tell you which rule’s broken.

Work out `expect` by hand, from the contract, or ask whoever made the rule. The least trouble would be to run the SQL and copy down what it says. Then it’s sure to be green, and all it’s telling you is that what I get now is what I get now.

Not every model needs one, either. If it only changes some names and picks some columns, it doesn’t need a drill. If it has a `CASE`, or dates, or a few rules on top of one another, then it’s worth it.

### When the rule changes

It’s most use six months from now. There’s a rule to add, whoever wrote the code has moved on, and nobody knows why it was written like that. Write the new rule as a few made-up rows first, and they’re red. Then change the code until they’re green. If the old ones are still green as well, you know you haven’t knocked anything else over.

In November somebody’s toast really did catch fire. Everybody went down the front stairs, quietly, in single file, and stood in the car park. Gary had his bike with him.

## Topic · Fire drill: try it on made-up rows first

### Before we start

1. Have you done “your first dbt model”? If you haven't done “Look it over before you take it”, that's all right, and we'll talk about `source` when we get to it.
2. Have you written a `CASE WHEN`? What's the difference between “thirty days or more” and “more than thirty days”?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Check the spring discounts once more before they go live**
> The notice says: sign up 30 days or more before the start and get ten percent off. From the second subject on, the same person gets another 50 off each. And however much comes off, it's never less than zero.
> A colleague's written it and compared it with the four signups we have now, and they're all right. They said that last year too, and then we had to give three parents their money back.
> Done means: each of the three rules has a test. From now on, whoever changes this knows straight away which one they've broken. And there's a new discount to add next week.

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

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `autumn_signups`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

Spring has a place of its own. See whether the name's taken first: `ls models/spring`. You want `No such file`.

`by_hand/spring.sql`:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.spring_signups CASCADE;
CREATE TABLE lesson_raw.spring_signups (id text, student text, subject text, price integer, signed_on date, starts_on date);
INSERT INTO lesson_raw.spring_signups VALUES
  ('S1', 'Lin', 'English', 1000, '2026-07-10', '2026-09-01'),
  ('S2', 'Nadia', 'Maths', 1000, '2026-08-20', '2026-09-01'),
  ('S3', 'Joe', 'Coding', 2000, '2026-07-15', '2026-09-01'),
  ('S4', 'Joe', 'English', 1000, '2026-08-25', '2026-09-01');
```

`models/spring/spring_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: spring_signups
```

`models/spring/spring_fees.sql`, which the colleague wrote. Copy it as it is, and **don't tell me yet how many things are wrong with it**:

```sql
WITH numbered AS (
  SELECT *,
    starts_on - signed_on AS days_early,
    row_number() OVER (PARTITION BY student ORDER BY signed_on, id) AS nth
  FROM {{ source('raw', 'spring_signups') }}
)
SELECT id, student, subject,
  (CASE WHEN days_early > 30 THEN price * 0.9 ELSE price END
   - CASE WHEN nth > 1 THEN 50 ELSE 0 END)::integer AS fee
FROM numbered
```

`row_number()` numbers the rows for each person, and the first one they signed up for is 1.

Type `psql -f by_hand/spring.sql`, then `uv run dbt build --select spring`, and look at `SELECT * FROM lesson_dbt.spring_fees ORDER BY id`.

### Quick checks

1. (Step 1) The rule is “every third coffee's half price”, and on the real bills nobody's bought a third one yet. Which row do you make up first?
2. (Step 2) It's red. There's 75 on the left of the arrow and 80 on the right. Which side do you change first?
3. (Step 4) You've just written the test for a new rule, you haven't touched the SQL, and it's green. Can you go on?

### Goals

- Go along a rule and make up the few rows that sit right on its corners.
- Write a unit test, and read what it prints when something's different.
- Write the test first and see it red, then change the code, and run the old ones along with it.

### Leave out

Keeping made-up data in files of its own, pretending what time it is, what other databases don't allow, and how to hook it up to CI.

### References

<https://docs.getdbt.com/docs/build/unit-tests>
<https://docs.getdbt.com/reference/resource-properties/unit-tests>
<https://docs.getdbt.com/reference/node-selection/syntax>
<https://www.postgresql.org/docs/current/functions-conditional.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out the four real ones by hand and compare. Then go through the notice and list what hasn't turned up yet | All four are right: 900, 1000, 1800 and 950. I have at least three that haven't turned up |
| 2 | Write the first unit test: exactly 30 days, 29 days and 31 days. See it go red, then mend it | It prints `900→1000`. After the change it's green |
| 3 | Write the other two: a second subject, and a second subject that's free. Then mend it | The second subject's green straight away. The free one prints `0→-50`, and after the change all three are green |
| 4 | Here's the new rule: 60 days or more, twenty percent off. Write the test first, then change the code | Red first, then green, and the three old ones still hold. Not one of the four real ones has changed |
| 5 | Write the note about the change and answer a review comment | The note has a small table of which rule is watched by which test |

### Tutor notes and answer key (for the AI only)

**Step 1**

Lin's 53 days early, ten percent off, 900. Nadia's 12 days, 1000. Joe's Coding is 48 days, 1800. Joe's English is a second subject and 7 days, so 50 off, 950.

What hasn't turned up: exactly 30 days. A second subject that's also early, where the two discounts meet. A free trial that's somebody's second subject. Let me find them, and don't say them first. Hints in order: there are three rules, so where does each of them turn a corner? Which two can meet?

Ask before moving on: Ten percent off and 50 off. Which comes first?

Listen for: The notice doesn't say, and it makes a difference of five dollars. At the moment the ten percent comes first. You have to ask, and put the answer in the note. It isn't up to whoever writes the code.

**Step 2**

It goes in `models/spring/spring_tests.yml`. Give me the smallest shape, `unit_tests`, `name`, `model`, `given`, `input`, `rows`, `expect`, and let me fill it in.

Three people need three names, or you run into the rule about the second subject. Write dates as `'2026-08-02'`, in quotes. Thirty days before the first of September is the second of August. Have me work it out with `SELECT date '2026-09-01' - 30`, not in my head.

You don't have to write every column. The ones you leave out are empty. In `expect`, only write the columns you want to look at.

To run only these: `uv run dbt test --select spring,test_type:unit`. Hints in order: if it says it can't find the table, the raw one hasn't been made yet, and a unit test goes and looks at what types its columns are. On the left of the arrow is what it should be, and on the right is what it came to.

Ask before moving on: Change the 900 in `expect` to 1000, and it's green too. Is that all right?

Listen for: No. The 900 was worked out from the notice. If you change it, you're making the test follow the wrong answer.

**Step 3**

The second subject: the same person twice, neither of them 30 days early, 1000 and 1000. It should be 1000 and 950.

The free one: the same person, first 1000, then a trial at a price of 0. It should be 1000 and 0. Hints in order: there's a function that picks the bigger of it and 0, `greatest`. Run all three together when you've changed it.

The one for the second subject is green straight away, and I still want to see it red once. Change `nth > 1` to `nth > 2`, run it, and change it back.

Ask before moving on: There are no trials in the real data yet. Why write it now?

Listen for: The notice says “never less than zero”, so somebody's thought of it. If you wait for one to come along, that parent's already been sent a bill for less than nothing.

**Step 4**

Only write the test first: exactly 60 days, 1000, should be 800. 59 days is still 900. Run it, and it's red.

Then change the SQL. Hints in order: a `CASE` goes from the top and stops at the first one that's true. For 60 days, the one for 30 is true as well, so which has to come first? Write them the wrong way round once on purpose, and see what the test says.

The earliest of the four real ones is 53 days, so none of them changes. Have me look before I say so.

Ask before moving on: Next month there's one that's 70 days early. Which kind of test tells you whether it's right?

Listen for: Whether it's worked out properly, that's these made-up rows, and they've been tried already. Whether the price that came in is empty, or the dates are the wrong way round, that's the kind that runs every day.

**Step 5**

The note about the change is three to five sentences: the two things that were mended and who each would have affected, that the four we have now are the same, the new twenty percent, and that ten percent first and then 50 off hasn't been confirmed by anybody. Then the small table.

The review comment: “It's been checked against the real data, and you've still made up all these rows. The yml's longer than the SQL.” Have me answer it. Hints in order: is there one at exactly 30 days in the real data? The three who got their money back last year, how did that come to light?

Ask before moving on: For which models are they right?

Listen for: The ones that only change names and pick columns. There you'd just be copying it out, and it isn't needed. This one has four rules running into each other, and if it's wrong we give money back, so it's worth it.

### Quick check answers (for the AI only)

1. The one who buys three, with what they should pay worked out by hand from the rule. If it hasn't happened yet, the real data can't try it out for you.
2. Neither yet. Go and see what the rule says. If 75 is right by the rule, change the SQL. If somebody got it wrong, only then change the test.
3. Stop for a moment. Either the rule was there all along, or the test doesn't touch it. If it's never been red, you don't know whether it can find anything.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `models/spring/spring_tests.yml`:

```yaml
unit_tests:
  - name: thirty_days_gets_ten_percent_off
    model: spring_fees
    given:
      - input: source('raw', 'spring_signups')
        rows:
          - {id: a, student: Ann, price: 1000, signed_on: '2026-08-01', starts_on: '2026-09-01'}
          - {id: b, student: Bo, price: 1000, signed_on: '2026-08-02', starts_on: '2026-09-01'}
          - {id: c, student: Cy, price: 1000, signed_on: '2026-08-03', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 900}
        - {id: b, fee: 900}
        - {id: c, fee: 1000}

  - name: second_subject_is_fifty_less
    model: spring_fees
    given:
      - input: source('raw', 'spring_signups')
        rows:
          - {id: a, student: Ann, price: 1000, signed_on: '2026-08-20', starts_on: '2026-09-01'}
          - {id: b, student: Ann, price: 1000, signed_on: '2026-08-21', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 1000}
        - {id: b, fee: 950}

  - name: fee_is_never_below_zero
    model: spring_fees
    given:
      - input: source('raw', 'spring_signups')
        rows:
          - {id: a, student: Ann, price: 1000, signed_on: '2026-08-20', starts_on: '2026-09-01'}
          - {id: b, student: Ann, price: 0, signed_on: '2026-08-21', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 1000}
        - {id: b, fee: 0}

  - name: sixty_days_gets_twenty_percent_off
    model: spring_fees
    given:
      - input: source('raw', 'spring_signups')
        rows:
          - {id: a, student: Ann, price: 1000, signed_on: '2026-07-03', starts_on: '2026-09-01'}
          - {id: b, student: Bo, price: 1000, signed_on: '2026-07-04', starts_on: '2026-09-01'}
    expect:
      rows:
        - {id: a, fee: 800}
        - {id: b, fee: 900}
```

The second half of `models/spring/spring_fees.sql`, after the changes:

```sql
SELECT id, student, subject,
  greatest(0,
    CASE WHEN days_early >= 60 THEN price * 0.8 WHEN days_early >= 30 THEN price * 0.9 ELSE price END
    - CASE WHEN nth > 1 THEN 50 ELSE 0 END)::integer AS fee
FROM numbered
```

### Common mistakes (for the AI only)

- Copying what it came to into `expect`.
- Putting eight rows in one test for five different things, and having to guess when it's red.
- Using the same name in all three rows, running into another rule, and making more of a mess with each change.
- Testing exactly 30 days and not 29, so “ten percent off for everybody” is green too.
- Taking them along on the real run every night. They're only any use when you change the code.

### Explain it back

The principal asks, “The discounts won't be wrong again this time, will they?” What do you say? And what's the difference between a data test and a unit test in dbt?

For the AI only: for each rule in the notice I've made up a few examples that sit right on the line, worked them out by hand from the notice, and now the code gets the same. There's one thing I need you to decide: when somebody gets ten percent off and 50 off, which comes first? It makes a difference of five dollars, and the notice doesn't say. A data test checks the real rows that arrived today. A unit test checks my SQL with a few made-up rows, so I can cover cases that haven't happened yet. I run data tests every night and unit tests when the code changes.

### Next

The table gets longer and longer, and working it all out from the start each night takes too long. Only do what's new.
