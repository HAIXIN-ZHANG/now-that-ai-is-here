---
name: Subqueries and WITH
line: You can’t ask this one until you know the answer to that one.
need: Use JOIN, GROUP BY and sum
time: 45 min
out: A query split into steps that you’ll still be able to read in six months
where: signup-db
checked: 2026-12-30
---
## Explanation

Somebody in the running group asks, “Who’s gone further than average this week?”

The organiser puts down her water bottle and works out the average. Five kilometres. She writes it on the back of her hand, goes through the runs from the top and circles everything over five.

By next morning there are two more runs. The five is still on her hand. It isn’t the average any more.

### A question inside a question

```sql
CREATE TABLE runners (name text PRIMARY KEY);
CREATE TABLE runs (id integer PRIMARY KEY, runner text, km numeric(4, 1) NOT NULL);

INSERT INTO runners VALUES ('Tess'), ('Marcus'), ('Dev'), ('Ingrid');
INSERT INTO runs VALUES
  (1, 'Tess', 3), (2, 'Tess', 5), (3, 'Marcus', 10), (4, 'Dev', 2),
  (5, 'Marcus', 6), (6, 'Tess', 4), (7, NULL, 5);
```

Somebody forgot to put their name on number 7. Leave it for now. It’s got a part to play later.

If you write it the way you’d say it, you get `WHERE km > avg(km)`, and that’s refused. `WHERE` goes a row at a time. When it’s on the first row, where’s an average going to come from? Something else has to work it out first.

```sql
SELECT runner, km FROM runs WHERE km > (SELECT avg(km) FROM runs);
```

The part in brackets is a subquery. It gets to 5 first, and then the outside compares everything with 5. That leaves Marcus’s two runs. When there are more runs tomorrow, run it again and the average moves with them. Nobody needs to write on their hand.

A subquery after a greater-than sign can only hand back one value. If it hands back several you get `more than one row returned by a subquery used as an expression`. There’s one number on this side and a whole column on that side. You can’t compare those.

### Are they on the list?

Sometimes the question’s about a list. Who ran this week? The brackets give you a column of names and the outside checks against it with `IN`. `WHERE name IN (SELECT runner FROM runs)`. Tess, Marcus and Dev.

And who didn’t? Just put `NOT` in front, surely. You run it and there isn’t a single row. Ingrid hasn’t run once all week.

It was number 7. There’s a `NULL` on the list. To prove Ingrid isn’t on it, you have to prove she’s different from every name there. Then you come to the one with no name. For all anyone knows, that was her. So nothing gets proved about anybody.

Ask it another way and it’s fine.

```sql
SELECT name FROM runners
WHERE NOT EXISTS (SELECT 1 FROM runs WHERE runs.runner = runners.name);
```

`EXISTS` only asks whether there’s anything there. One row will do. The brackets take the name from the row outside and look through the runs for it. There’s nothing for Ingrid, so she stays. `SELECT 1` in there is just a habit. You could select anything. It doesn’t look.

If you get used to `NOT EXISTS` whenever you’re after the ones that aren’t there, you won’t have to check each time whether that column can be empty.

### Too many brackets and you’re reading from the middle

Go one deeper. Who’s run more in total this week than the average person’s total? You add up each person, average those totals, then compare. That’s three layers of brackets. Whoever reads it has to find the innermost one and climb out from there. By the time they reach the door they’ve forgotten what they came in to ask.

`WITH` takes the inside out, gives it a name and puts it at the front.

```sql
WITH totals AS (
  SELECT runner, sum(km) AS km
  FROM runs
  WHERE runner IS NOT NULL
  GROUP BY runner
)
SELECT runner, km
FROM totals
WHERE km > (SELECT avg(km) FROM totals)
ORDER BY km DESC;
```

You read it from the top. First there’s a small table called `totals`, one row per person. Then you pick the ones in it that are above average. The three are on 16, 12 and 2, and the average’s 10, so Marcus and Tess are left.

The small table only lives as long as this statement. It isn’t kept in the database. You can go on with more of them, `WITH a AS (…), b AS (…)`. Later ones can use earlier ones. There’s a comma in between, and you only write `WITH` once.

It has another good side that you don’t find out about until something’s wrong. Swap the last part for `SELECT * FROM totals` and you can see what the middle step looks like. If it were buried in brackets you’d have to dig it out first.

### Whose average is it?

The 10 just now is the average of the three people who ran. Ingrid ran 0. Count her and it’s 30 divided by 4, which is 7.5. There’s nothing wrong with either sum. They’re about two different things.

Once the steps are apart, questions like that come up by themselves. How many rows are in `totals`? How many should there be? Each step has a name, and you can count what’s in it.

### Which one, when?

| What you want | How to write it |
|---|---|
| Compare with a number you have to work out | A subquery after the comparison |
| Is it on another list or not? | `EXISTS` or `NOT EXISTS` |
| You need columns from the other table | `JOIN`, as before |
| It takes two or three steps to say | `WITH`, a name for each step |

Plenty of questions can be answered more than one way. Pick the one you can read. `WITH` isn’t there to be fast, and you needn’t avoid it to be fast either. If it really is slow, measure it then.

## Topic · Subqueries and WITH

### Before we start

1. Have you ever written, or been handed, a query so long you were scared to touch it? If not, how would you find “courses that cost more than average”?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

The topics in this list use the same two tables. If the folder has no `seed.sql` yet, make one and save this in it. If it has one, compare them and switch to this version if they differ.

```sql
DROP TABLE IF EXISTS signups, courses;

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  day text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0),
  price numeric(8, 2) NOT NULL
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES courses (id),
  student text NOT NULL,
  people integer NOT NULL DEFAULT 1 CHECK (people > 0),
  phone text
);

INSERT INTO courses (name, day, seats, price) VALUES
  ('English', 'sat', 6, 80),
  ('Maths', 'sun', 4, 90),
  ('Coding', 'sat', 5, 120),
  ('Physics', 'sun', 6, 90);

INSERT INTO signups (course_id, student, people, phone) VALUES
  (1, 'Lin', 1, '0400 000 001'),
  (1, 'Joe', 2, NULL),
  (2, 'Priya', 2, '0400 000 003'),
  (2, 'Lin', 2, '0400 000 001'),
  (3, 'May', 3, NULL),
  (3, 'Omar', 1, '0400 000 006');
```

Run `psql -f seed.sql`. It throws away the old `signups` and `courses` first and builds them fresh, so whenever you've made a mess, run it again. If you keep anything of your own under those two names, stop and say so before you run it.

### Quick checks

1. (Step 1) Why won't `WHERE price > avg(price)` work?
2. (Step 2) The list after `NOT IN` hasn't got a single row in it. How many rows do you get?
3. (Step 3) In `WITH a AS (…), b AS (…)`, can `a` use `b`?
4. (Step 4) For “average income per course”, do you count a course nobody's in?

### Goals

- Use the result of one query in the condition of another.
- Find the missing ones with `NOT EXISTS`, whether or not the list has an empty one in it.
- Split a long query into steps with `WITH`, and look at each step by itself.

### Leave out

Recursive `WITH`, `LATERAL`, window functions and which way is faster.

### References

<https://www.postgresql.org/docs/current/functions-subquery.html>
<https://www.postgresql.org/docs/current/queries-with.html>
<https://www.postgresql.org/docs/current/sql-expressions.html#SQL-SYNTAX-SCALAR-SUBQUERIES>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `above.sql`. Which courses cost more than average? Put `avg` straight in the `WHERE` first, see what it says, then put it right | I've seen `aggregate functions are not allowed in WHERE`. Once it's right there's only Coding, and I can say the average is 95 |
| 2 | Make `missing.sql`. Among the signups for Maths and Coding, whose phone number never appears in English? Try `NOT IN`, then `NOT EXISTS` | The first gives 0 rows and the second gives 3, Priya, May and Omar. I can point to who in English emptied the first one |
| 3 | Make `nearly_full.sql`. Use `WITH` to work out how many people are in each course, then pick the ones with 1 to 3 places left | English has 3 left and Coding has 1. I can print only the middle step and see four rows, with 0 for Physics |
| 4 | Add another step in the same style. A course's income is its price times its people. Which are above the average income? | Maths 360 and Coding 480, against an average of 270. I can say what the average would become without Physics, and how the answer would change |

### Tutor notes and answer key (for the AI only)

**Step 1**

`WHERE` goes a row at a time, and there's no average yet. Another query has to have it ready. Run what's in the brackets by itself first, see 95, then put it in. A subquery after a comparison can only give one value. If I've never written one, show another example: `SELECT title FROM books WHERE pages > (SELECT avg(pages) FROM books);`. Hints in order: you can already write the one for the average price. Put all of it in brackets, without the semicolon. The brackets go after `>`.

Ask before moving on: Why not write `price > 95` and be done?

Listen for: That works today. Change a price or add a course and the average moves. The 95 doesn't.

**Step 2**

Have me guess the number of rows for each way first. This is the `NOT IN` one.

```sql
SELECT student FROM signups
WHERE course_id IN (2, 3)
  AND phone NOT IN (SELECT phone FROM signups WHERE course_id = 1);
```

Joe left no phone in English, so there's a `NULL` on the list. To prove a number isn't on it you compare with every entry, and against that one the answer is unknown. `NOT EXISTS` only asks whether a matching row exists. If the same table is used twice, give each a nickname. Hints in order: run the part in brackets alone and look at the list. Call the outside `s` and the inside `e`. `NOT EXISTS (SELECT 1 FROM signups AS e WHERE e.course_id = 1 AND e.phone = s.phone)`. May left no phone either. It's true that hers doesn't appear in English, and also not much use. Have me say whether I'd add another condition if I really had to use this list.

Ask before moving on: If you add `phone IS NOT NULL` inside the brackets, does `NOT IN` come right?

Listen for: You get 2 rows, Priya and Omar. May's own phone is empty, so she still doesn't pass. Decide first whether you want her.

**Step 3**

`WITH name AS (…)` makes a small temporary table, and what follows uses it like any other. It has one row per course and all four must be there, so start from courses and `LEFT JOIN`. It only exists in this statement. Hints in order: write the inside first, four rows with an ID and a number of people. `WITH taken AS (…)`, then `FROM courses JOIN taken ON …`. The condition is `seats - people BETWEEN 1 AND 3`. One way to write it:

```sql
WITH taken AS (
  SELECT courses.id AS course_id, coalesce(sum(signups.people), 0) AS people
  FROM courses
  LEFT JOIN signups ON signups.course_id = courses.id
  GROUP BY courses.id
)
SELECT courses.name, courses.seats - taken.people AS remaining
FROM courses
JOIN taken ON taken.course_id = courses.id
WHERE courses.seats - taken.people BETWEEN 1 AND 3
ORDER BY courses.id;
```

Ask before moving on: How do you check the `taken` step?

Listen for: Swap the last part for `SELECT * FROM taken` and see that there are four rows and Physics is 0.

**Step 4**

Give the request and not the syntax. Have me write the three steps in plain words first. People in each course, income of each course, compare with the average. The second small table goes after the first with a comma, and `WITH` is written once. Later ones can use earlier ones. Hints in order: `WITH taken AS (…), income AS (…)`. `income` uses `courses.price * taken.people`. The last part is like step 1, only the average comes from `income`. The four are 240, 360, 480 and 0, with an average of 270. Without Physics the average is 360. Maths isn't above that, so only Coding is left.

Ask before moving on: Which of the two averages is right?

Listen for: It depends on the question. For every course on offer, Physics counts. For courses people have signed up for, it doesn't. Ask before you write it.

### Quick check answers (for the AI only)

1. While `WHERE` is going through the rows there's no average yet. Work it out first in a subquery.
2. All of them. There's nothing to keep out, so every row counts as not on the list.
3. No. Only a later one can use an earlier one.
4. It depends what's being asked, so find out. Counting it brings the average down.

### Common mistakes (for the AI only)

- A semicolon inside the subquery, which gives `syntax error at or near ";"`.
- A misspelt column inside that happens to exist in the table outside. There's no error, just an answer to another question. Put the nickname in front of every column inside.
- `ORDER BY` inside the `WITH`, expecting the final result to follow it. The order goes in the last part.
- Trusting a long query from an AI as it is. Print each step separately and count the rows.

### Explain it back

An AI gives you a sixty-line query and the numbers look reasonable. How do you make sure it's right? Why break a query into WITH steps?

For the AI only: Print the small tables one at a time. For each, see what a row stands for and how many there should be, then work one course out by hand. If it can't be taken apart, have the AI rewrite it with `WITH` first. It reads from top to bottom, each step has a name, and you can run any step on its own to check it.

### Next

Primary keys, foreign keys and unique constraints
