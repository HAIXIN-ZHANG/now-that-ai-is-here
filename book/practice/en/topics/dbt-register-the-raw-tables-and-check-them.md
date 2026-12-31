---
name: Look it over before you take it: sources and tests
line: The condition report said there was a scorch mark on the bench. Three years later it saved some of the bond.
need: Have done “your first dbt model”, and can use ref and dbt run
time: 60 min
out: A registered raw table, a few tests, and a bad file that got stopped at the door
where: signup-db
checked: 2026-12-31
---
## Explanation

The day I got the keys to the flat, the agent took out a sheet of paper and had me go through it line by line. Taps, two, not dripping. Curtains, one pair. Kitchen bench, scorch mark on the left.

Do we have to put that? I said. Write it down now, said the agent, and it’s the flat’s. Write it down when you leave, and it’s yours.

### Who brought the damage in?

Data gets handed to you as well. The system in the rooms exports a file, it goes into the database, and we start tidying from there. One day there’s a row in it twice, or a name missing, and nobody’s going to come and mention it. It gets in with the good ones and goes all the way to the report. If you ask then, nobody can say any more whether it arrived like that or we broke it.

So look it over when you take it, and write it down.

### Register it first

You point at the tables dbt builds with `ref`. It didn’t build the raw ones, so it doesn’t know them, and they have to be registered first. You write it in a `.yml` file: which drawer, and which table. That’s called a **source**. From then on you write `{{ source('flat', 'items') }}`, and don’t write out the table’s name any more.

You get two things for that. When the raw table moves, you only change the line where it’s registered. And if you ask, this table’s broken, what else does that affect, it can tell you, because now it’s all connected from one end to the other.

### Then write down how it ought to be

While you’re registering it, write a few lines about how it ought to be. Here’s the sheet for that flat:

```yaml
sources:
  - name: flat
    schema: lesson_flat
    tables:
      - name: items
        columns:
          - name: item
            data_tests: [not_null, unique]
          - name: state
            data_tests:
              - accepted_values:
                  name: state_is_known
                  arguments:
                    values: ['good', 'marked', 'broken']
```

`not_null` means it can’t be empty, `unique` means it can’t be there twice, and `accepted_values` means only these are allowed. There’s one more, `relationships`, which says that the number in this box has to be found in another table. Those four are all that dbt brings along, and they’ll last you a long time.

Put four rows in the table, with the curtains in there twice and one thing down as “OK”, and type `dbt test`. Take the clock times off the front, and the lines in the middle are:

```text
1 of 3 START test source_not_null_flat_items_item .............................. [RUN]
1 of 3 PASS source_not_null_flat_items_item .................................... [PASS in 0.02s]
2 of 3 START test source_unique_flat_items_item ................................ [RUN]
2 of 3 FAIL 1 source_unique_flat_items_item .................................... [FAIL 1 in 0.01s]
3 of 3 START test state_is_known ............................................... [RUN]
3 of 3 FAIL 1 state_is_known ................................................... [FAIL 1 in 0.02s]
```

### A test is just a query

There’s nothing mysterious about it. dbt turns each of them into a `SELECT` that goes looking for rows that aren’t right. It finds none, and it passes. It finds one, and it’s `FAIL 1`. The SQL is in `target`. Take it out and run it yourself, and you’ll know what it didn’t like. Then go back to the original table and find the row.

There’s one thing to watch for. `accepted_values` doesn’t mind an empty box. It asks whether what’s been written is right. For what hasn’t been written you need `not_null`. The two of them often go together.

### Where does it get stopped?

If you type `dbt test` by itself, everything’s been built already and it goes back to look. By the time it tells you, the report’s wrong.

`dbt build` checks as it builds. It looks at the raw table first, and only builds the tidied one if that passes. Then it checks that, and so on. If anything doesn’t pass, whatever depends on it doesn’t get done, and yesterday’s report stays where it is, in good order. Day to day, this is the one you’ll mostly run.

### When it goes red

A red test doesn’t mean we’ve written something wrong. See which kind it is first.

The row that’s in there twice, both the same to the letter: we asked, and it’s the export. We take it out when we tidy. Something spelled two ways is ours as well, and we bring them together. An empty name we don’t know and can’t make up, so it goes back to the rooms for them to fill in.

The least trouble of all is to delete the test, and it’s green straight away. You could leave the bench off the condition report, too.

When I moved out, the agent bent down to look at the bench, got out the sheet and read it. Oh, they said. That’s the flat’s.

## Topic · Look it over before you take it: sources and tests

### Before we start

1. Have you done “your first dbt model”? Have you still got the `dbt_project.yml`?
2. Have you ever been given some data and used it for a long time before finding out that it was broken when it came?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **March's fees went up by two thousand two hundred overnight**
> Yesterday the monthly report had 2720 for March. This morning it's 4920. Nobody's changed the code. The rooms did another export last night.
> Done means: the bad one's stopped at the door and yesterday's report stays. We can say how many things are wrong with it, which ones we mend and which go back to the rooms. And if another bad one comes, it stops there and then.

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

Today `lesson_raw.signups` gets dropped and made again, so look at what's in there as well: `psql -c '\dt lesson_raw.*'`. Go on only if that `signups` is the one you made in the first topic. If you don't know whose it is, stop.

`by_hand/export_1.sql`, the one from the day before. It takes the place of the raw table you had:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.signups CASCADE;
CREATE TABLE lesson_raw.signups (id text, signed_on text, student text, subject text, fee text);
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-03-01', 'Lin', 'English', '480'), ('02', '2026-03-05', 'Nadia', 'Maths', '520'),
  ('03', '2026-03-05', 'Joe', 'Coding', '1,200'), ('04', '2026-03-08', 'Priya', 'Maths', '520');
```

`by_hand/export_2.sql`, last night's. **Copy it as it is, and don't tell me yet what's wrong with it**:

```sql
TRUNCATE lesson_raw.signups;
INSERT INTO lesson_raw.signups VALUES
  ('01', '2026-03-01', 'Lin', 'English', '480'), ('02', '2026-03-05', 'Nadia', 'Maths', '520'),
  ('03', '2026-03-05', 'Joe', 'Coding', '1,200'), ('03', '2026-03-05', 'Joe', 'Coding', '1,200'),
  ('04', '2026-03-08', 'Priya', 'Mths', '520'), ('05', '2026-03-21', NULL, 'English', '480'),
  ('06', '2026-03-28', 'Colin', 'Maths', '520');
```

`by_hand/export_3.sql`, what they sent after we'd asked them. Keep it for step 3:

```sql
UPDATE lesson_raw.signups SET student = 'Mina' WHERE id = '05';
```

The two models should look like this. If yours are different, change them. `models/stg_signups.sql`:

```sql
SELECT id, signed_on::date AS signed_on, student, trim(subject) AS subject, replace(fee, ',', '')::integer AS fee
FROM lesson_raw.signups
```

`models/fees_by_month.sql`:

```sql
{{ config(materialized='table') }}
SELECT to_char(signed_on, 'YYYY-MM') AS month, sum(fee) AS fees, count(*) AS signups
FROM {{ ref('stg_signups') }}
GROUP BY 1
```

Type `psql -f by_hand/export_1.sql`, then `uv run dbt run --select +fees_by_month`. When March is 2720 with four signups, you're ready. Don't put `export_2` in yet.

### Quick checks

1. (Step 2) It prints `FAIL 3`. Did three tests not pass?
2. (Step 2) A box has to be filled in, and only two values are allowed. Is one `accepted_values` enough?
3. (Step 3) The only test is on the last report. If you change to `dbt build`, does that stop a bad report?

### Goals

- Register a raw table and point at it with `source`.
- Write down that it can't be empty, can't be there twice and only these are allowed, and read the SQL of one that's gone red.
- Stop what's bad at the door with `dbt build`, and tell which ones to mend yourself and which to send back.

### Leave out

Tests you write yourself, tests that only warn, checking how long it is since new data came, and how to write `relationships`.

### References

<https://docs.getdbt.com/docs/build/sources>
<https://docs.getdbt.com/docs/build/data-tests>
<https://docs.getdbt.com/reference/resource-properties/data-tests>
<https://docs.getdbt.com/reference/commands/build>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `models/raw.yml` and register the raw table. In `stg_signups`, change the table's name to `source` | Run it again, and it's still 2720. `dbt ls` can say what comes after the raw table |
| 2 | Write four tests, all green on the good one first. Put in `export_2`, type `dbt test`, and take out the SQL of the red ones and run it | Three red, one green. I can say which three signup numbers are wrong |
| 3 | Go back to the good one, then put in the bad one, and this time use `dbt build`. Then mend them one at a time | When the bad one comes, the report's still 2720. Afterwards it's all green, 3720 with six signups |
| 4 | Write the note about the change and three sentences for the rooms, and answer a review comment | The note says who looks after which. No test went green by being deleted |

### Tutor notes and answer key (for the AI only)

**Step 1**

A `.yml` file shows its levels by indenting, with spaces and not tabs. Give me the smallest shape first, `sources`, `name`, `schema`, `tables`, and let me fill in the names. The `name` is `raw`, and the `schema` is `lesson_raw`. Hints in order: `source` takes two names, whose drawer and which table. If it says `was not found`, check the spelling and the indenting.

To see how they're connected: `uv run dbt ls --select source:raw.signups+`. The plus sign after it means “and everything that comes after”.

Ask before moving on: The raw table moves to another drawer. How many places do you change?

Listen for: Only the `schema` in `raw.yml`.

**Step 2**

Give the request only: `id` can't be empty and can't be there twice, and `student` can't be empty. Those go in `raw.yml`. The subject can only be English, Maths or Coding. That goes in `models/stg.yml`, and checks the tidied one. That's four. Give `accepted_values` a `name` such as `subject_is_known`, or dbt makes one up out of everything in it, and it's very long.

Run `uv run dbt test` on the good one first. It has to be all green, or you don't know that the tests themselves are right. Then `psql -f by_hand/export_2.sql`, and test again.

The three red ones: `student` is empty in 1 row, `id` is there twice for 1, and the subject is wrong in 1. Under the error it says `compiled code at target/…`, and that's the file to run with `psql -f`. `unique` prints `03` and 2, the subject prints `Mths` and 1, and the one for `student` only prints an empty box, because that's the only column it selects.

To find out which signup number it is, I write my own `SELECT * FROM lesson_raw.signups WHERE …`. They're 03, 04 and 05. Hints in order: where do the two rows for 03 differ? It's `student IS NULL`, not `= NULL`.

Ask before moving on: Suppose the subject were empty as well. Which test would go red?

Listen for: None of the four we have. `accepted_values` doesn't mind an empty one, so the subject needs a `not_null` too. Have me add it, and now there are five.

**Step 3**

Run `export_1` first and `uv run dbt build`, all green, 2720. The old view gets dropped along with the table, and `build` makes it again. Then `export_2` and `build` again.

Look at what it prints. The two tests on the raw table are red, and everything after them is `SKIP`. Look at the report. It's still yesterday's. It stays because the report's built as a table. If it were a view, it would change the moment the raw data did, and nothing would stop it.

Then mend them. The one that's there twice: both rows are the same to the letter, and the rooms say somebody clicked export twice. Put `SELECT DISTINCT` in `stg_signups`, and move `unique` from the raw table to `stg.yml`, because the raw one will have doubles again. `Mths`: turn it into `Maths` in `stg_signups`. No name: I'm not allowed to get past it by filling in “unknown”. Run `export_3`, as if the rooms had filled it in. Hints in order: when an earlier one doesn't pass, the later ones only say `SKIP`. That doesn't mean they're fine, it means nobody's looked yet. Change one thing at a time, and run it each time.

Ask before moving on: Next time the same number comes in two rows with different amounts. Does `DISTINCT` take one out?

Listen for: No, and `unique` goes red, which is just as well. We don't know which row's right, so we have to ask.

**Step 4**

The three sentences for the rooms: which number has no name. That 03 was in the same export twice. And please write Maths from now on, or let us know what other spellings there'll be. We don't write “there's something wrong with your data”.

The review comment: “When a test goes red there's no new report, and in the morning nobody can see anything. Let's delete the one on `student`. There aren't any names in the report anyway.” Have me answer it. Hints in order: there are no names in the report. So does the money for the one without a name count? Who else is using `stg_signups`?

Ask before moving on: In what way are they right?

Listen for: This report really doesn't need the names, and it isn't worth stopping it for a whole day over that. It could warn instead of stopping, and that's the next topic. If you delete it, nobody will ever know again. First find out who's using it.

### Quick check answers (for the AI only)

1. No. This one test's query found three rows. Only no rows is a pass.
2. No, it lets the empty ones through. Add a `not_null`.
3. No, it can only check it once it's been built. The test has to go on the ones before it.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `models/raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: signups
        columns:
          - name: id
            data_tests: [not_null]
          - name: student
            data_tests: [not_null]
```

`models/stg.yml`:

```yaml
models:
  - name: stg_signups
    description: One row is one signup. Doubles from the export are taken out, and each subject has one spelling
    columns:
      - name: id
        data_tests: [unique]
      - name: subject
        data_tests:
          - not_null
          - accepted_values:
              name: subject_is_known
              arguments:
                values: ['English', 'Maths', 'Coding']
```

`models/stg_signups.sql`:

```sql
SELECT DISTINCT
  id, signed_on::date AS signed_on, student,
  CASE trim(subject) WHEN 'Mths' THEN 'Maths' ELSE trim(subject) END AS subject,
  replace(fee, ',', '')::integer AS fee
FROM {{ source('raw', 'signups') }}
```

In step 2, `unique` is still under `id` in `raw.yml`.

### Common mistakes (for the AI only)

- Indenting one level wrong, so `data_tests` ends up under the table. dbt doesn't always give an error, and the test just isn't there. Count whether it prints as many as you wrote.
- Only running `dbt test` and thinking it's been stopped.
- Seeing `FAIL 1` and taking it for one test. It's one row.
- Forgetting the `ELSE` in a `CASE`, and all the other subjects turn out empty.
- Adding `Mths` to the ones that are allowed, to make it green.

### Explain it back

Accounts ask, “Why aren't last night's numbers out?” What do you say? And what does a dbt test actually do?

For the AI only: there were three things wrong with what the rooms sent last night. One row was in there twice, one subject was spelled another way, and one signup had no name. We stopped it, so what you're looking at is the day before, 2720, and that's right. It's been put in order now, and the new number is 3720. A dbt test is a query that looks for bad rows. If it finds none, it passes. With `dbt build`, a failed test also stops everything after it, so yesterday's report stays in place.

### Next

There are rules the four built-in ones can't say. Write one yourself. Some should stop it, and some should only warn.
