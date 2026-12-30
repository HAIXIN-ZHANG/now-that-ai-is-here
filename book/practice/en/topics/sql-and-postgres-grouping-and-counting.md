---
name: Grouping and counting
line: Nobody’s in it. It counted one.
need: Join two tables with LEFT JOIN
time: 40 min
out: A table of how many people are in each course and how many places are left, with numbers that add up
where: signup-db
checked: 2026-12-30
---
## Explanation

The café has closed and there’s a heap of receipts on the table. The owner wants to know what sold best today. Anybody could tell you how. Lattes in one pile, long blacks in another, hot chocolates in a third. Then you count each pile and add up the money.

Nobody works out the total first and then wonders what it was a total of. People do it in SQL all the time, though, until an error stops them.

### Make the piles, then count

```sql
CREATE TABLE tickets (
  id integer PRIMARY KEY,
  drink text NOT NULL,
  cups integer NOT NULL,
  paid numeric(6, 2) NOT NULL,
  tip numeric(6, 2)
);

INSERT INTO tickets VALUES
  (1, 'latte', 2, 11.00, 1.00),
  (2, 'long black', 1, 4.50, NULL),
  (3, 'latte', 1, 5.50, NULL),
  (4, 'hot chocolate', 3, 18.00, 2.00),
  (5, 'long black', 4, 18.00, 0.00);

SELECT drink, count(*) AS receipts, sum(cups) AS total_cups, sum(paid) AS taken
FROM tickets
GROUP BY drink
ORDER BY total_cups DESC, taken;
```

`GROUP BY drink` is the piles. Same name, same pile. `count(*)` counts the rows in a pile and `sum` adds things up. There’s also `avg` for the average, `min` for the smallest and `max` for the biggest. Each pile ends up as a single row.

| drink | receipts | total_cups | taken |
|---|---|---|---|
| long black | 2 | 5 | 22.50 |
| latte | 2 | 3 | 16.50 |
| hot chocolate | 1 | 3 | 18.00 |

You can use `sum` without `GROUP BY` as well. Then the whole table’s one pile and you get one row.

### A pile gets one answer

While you’re there you ask for the `id` in the `SELECT` too, and it won’t have it. `column "tickets.id" must appear in the GROUP BY clause or be used in an aggregate function`.

It’s a mouthful, but there’s nothing fancy behind it. The latte pile has receipts 1 and 3 in it, and there’s room for one number. Which? It’s not going to choose for you. So once you’ve grouped, there are two sorts of thing you can ask for. The column you grouped by, and something worked out from the pile.

If you want to see everything in there, `string_agg(id::text, ', ')` strings them together. That counts as worked out.

### Rows, or boxes that were filled in?

`count(*)` counts rows. `count(tip)` counts the rows where `tip` isn’t empty. Out of five receipts it says 3. The ones with no tip written down are `NULL` and don’t count. The one that says 0.00 does. Somebody filled that in.

The others skip empty ones too. `avg(tip)` is the average of three receipts, 1.00, not of five. Which is right depends on the question. Do you want what people who wrote something down gave on average, or what it comes to per receipt? Somebody will want each of those. Ask before you write it.

If they’re all empty, `sum` gives you `NULL`, not 0. For a 0, write `coalesce(sum(tip), 0)`.

### The one that didn’t sell

There’s matcha on the menu too, and nobody bought one today. You’d never find that out from the receipts. No receipts, no pile. To make it show up you have to start from the menu and bring in the receipts with a `LEFT JOIN`.

There’s a trap here that gets nearly everyone. The matcha row found no receipt, so everything on its right is `NULL`. It’s still a row, though, and `count(*)` says 1. Use `count(tickets.id)`. The ID is empty, so that one says 0.

One and nothing aren’t far apart. But if the owner sees an order for matcha today, they’ll get in another batch for tomorrow.

### Before the piles or after

`WHERE` comes before the piles. It asks each receipt whether it’s for two cups or more, and only those get sorted. `HAVING` comes after. It asks each pile whether it adds up to more than $15.

```sql
SELECT drink, sum(paid) AS taken
FROM tickets
WHERE cups >= 2
GROUP BY drink
HAVING sum(paid) > 15;
```

The two receipts for a single cup go first. The other three make three piles, latte on 11, hot chocolate on 18 and long black on 18. Then out goes anything that isn’t over 15, and you’re left with hot chocolate and long black.

Put a total in the `WHERE` and it says `aggregate functions are not allowed in WHERE`. There aren’t any piles yet. What would it be the total of?

### Check it before you show anybody

| What you see | Take a look at |
|---|---|
| The total’s bigger than it should be | Did you join another table, so the same row came out twice? |
| A group that ought to be there isn’t | It has no rows. Start from the full list and `LEFT JOIN` |
| Something that should be 0 says 1 | Swap `count(*)` for a count of the ID on the right |
| The average looks high | The empty ones weren’t included |

Before you hand it over, pick one group and count it by hand. It’s slow. But a wrong report is exactly as neat as a right one.

## Topic · Grouping and counting

### Before we start

1. Have you ever made subtotals or a pivot table in a spreadsheet?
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

1. (Step 1) Once you've grouped by course, can you still put a student's name straight in the `SELECT`?
2. (Step 2) For a course nobody's in, what does `count(*)` say after joining the signups?
3. (Step 3) If `sum` had no rows to add, does it give 0?
4. (Step 4) “Courses with more than 3 people in total.” Is that `WHERE` or `HAVING`?

### Goals

- Group by a column, count the rows and add up a total.
- Make a group with no records show up, and show 0.
- Say when `WHERE` filters and when `HAVING` does.

### Leave out

Window functions, totals by month or week, several groupings at once and making it fast on a lot of data.

### References

<https://www.postgresql.org/docs/current/tutorial-agg.html>
<https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUP>
<https://www.postgresql.org/docs/current/functions-aggregate.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `count.sql`. Use only `signups`, group by course number and show how many signups there are and how many people. Then ask for `student` as well and see | Courses 1, 2 and 3 have 2 signups each, and 3, 4 and 4 people. I've seen `must appear in the GROUP BY clause` and can say why it refuses |
| 2 | Show course names instead, with all four there. Count with `count(*)` first, then put it right | Physics says 1 to begin with and 0 once it's right. The others say 2 |
| 3 | Make `left_seats.sql`. For each course, show its name, seats, people signed up and places left, with the fewest left first | Maths 0, Coding 1, English 3, Physics 6, and no empty boxes |
| 4 | Among Saturday's courses, which have more than 3 people in total? Then count how many signups left a phone number | The first gives only Coding, with 4 people. The second gives 4. I can point to the condition that works before grouping and the one that works after |

### Tutor notes and answer key (for the AI only)

**Step 1**

`GROUP BY` makes piles, and each pile hands in one row. If I've never written one, show another example: `SELECT city, count(*) FROM shops GROUP BY city;`. `count(*)` is how many signups there are. `sum(people)` is how many people are coming, since one signup can bring several. Hints in order: put the column you group by in the `SELECT` too, or you can't tell which is which. Use `sum(people)` for people. English has Lin and Joe and only one box. Whose name goes in it?

Ask before moving on: The manager asks how many have signed up for English. Is it 2 or 3?

Listen for: Ask what they mean. There are 2 signups for 3 people, and those take 3 places.

**Step 2**

Start from the courses with `courses LEFT JOIN signups`. A row with no match has `NULL` all down the right, and `count(*)` counts rows, so it says 1. `count(signups.id)` only counts what isn't empty. Hints in order: whichever mustn't go missing goes first. Take the grouping out and look at the Physics row. Which column would you count to get 0? If I group by `courses.id`, I can put `courses.name` straight in the `SELECT`. The ID is the primary key, so there's only one name for each, and Postgres knows it. Grouping by `courses.id, courses.name` is right too.

Ask before moving on: Why not use `count(signups.phone)`?

Listen for: A phone can be empty, so signups without one wouldn't be counted. Count a column on the right that can't be empty.

**Step 3**

Give the request and not the syntax. With no rows to add, `sum` is `NULL`, and seats minus `NULL` is `NULL` as well. Use `coalesce(sum(signups.people), 0)`. Hints in order: get the column for people signed up working, then subtract. Why is Physics empty? `courses.seats - coalesce(sum(signups.people), 0)`. One way to write it:

```sql
SELECT courses.name, courses.seats,
       coalesce(sum(signups.people), 0) AS taken,
       courses.seats - coalesce(sum(signups.people), 0) AS remaining
FROM courses
LEFT JOIN signups ON signups.course_id = courses.id
GROUP BY courses.id
ORDER BY remaining, courses.id;
```

Don't name a column `left`. SQL uses that word itself and it causes trouble.

Ask before moving on: Why not keep a “places left” column in `courses`?

Listen for: You can, but every signup and cancellation has to remember to change it. Miss one and it no longer matches the list. A number you work out always follows the list. Making sure nobody goes over when people are racing for places is in the topic on transactions.

**Step 4**

Give the request and not the syntax. The day belongs to the course, so you can filter before grouping, with `WHERE`. The total only exists after grouping, so that's `HAVING`. Hints in order: `WHERE courses.day = 'sat'`. `HAVING sum(signups.people) > 3`. The second question only needs `count(phone)` and no grouping. Saturday has English with 3 and Coding with 4, so only Coding is left.

Ask before moving on: What if you put `day = 'sat'` in the `HAVING`?

Listen for: Grouped by ID you get the same answer, but Sunday's courses are added up first and then thrown away. Filter as early as you can. It's easier to read as well.

### Quick check answers (for the AI only)

1. No. There are several students in a group and it won't choose one for you.
2. 1. Everything on the right is empty, but it's still a row.
3. No, it's `NULL`.
4. `HAVING`. You don't know until you've added up.

### Common mistakes (for the AI only)

- Adding `student` to the `GROUP BY` to stop the error. Now each person is a group and every number is 1.
- Taking `count(people)` for the number of people. It counts rows where that box is filled in.
- Using a name from `AS` in the `HAVING`, which says there's no such column. You can use it in `ORDER BY`.
- Handing over an average without saying the empty ones were left out.

### Explain it back

The dashboard says “Physics: 1 signup” but the list is empty. Where do you look? What's the difference between WHERE and HAVING?

For the AI only: See whether it joined signups with a `LEFT JOIN` and counted rows with `count(*)`. A course with nobody in it still takes up a row, so count the ID from signups. WHERE filters rows before they are grouped. HAVING filters the groups afterwards, so it can use totals.

### Next

Subqueries and WITH
