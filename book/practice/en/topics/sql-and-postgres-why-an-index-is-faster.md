---
name: Why an index is faster
line: Three hundred thousand rows and it goes straight to one phone number. How?
need: Write SELECT, WHERE and ORDER BY
time: 45 min
out: The same query timed with and without an index, and your own reasons for when not to add one
where: signup-db
checked: 2026-12-30
---
## Explanation

There’s an eight-hundred-page cookbook on the kitchen shelf. You’ve got some fennel to use up. You could start at page one and keep turning. By page eight hundred, dinner’s a midnight snack.

Or you could turn to the last few pages. Everything’s in alphabetical order there. Eggplant, 40, 212. Fennel, 96, 371. Two flips and you’ve found it.

Those pages are called the index. The database uses the same word for the same thing.

### Without one, it turns every page

When you put a phone number in a `WHERE`, the database has no idea which row it’s in. Rows aren’t kept in any useful order, so all it can do is start at the beginning and check each one. That’s a sequential scan.

With a hundred rows nobody can tell. Make the table a hundred times longer and there’s a hundred times as much to look at. What’s nasty is how quietly it happens. While you’re building it there are a few dozen rows you made up and everything’s quick. A year after it goes live, there’s a page where the little wheel has started going round twice.

### If it’s in order, you don’t have to look at everything

An index is kept separately. It holds only the column you asked for, sorted, and next to each value is where to find its row. The usual kind in Postgres is called a B-tree, and it’s shaped like a short, fat tree. At the root it tells you that anything bigger than this is over to the right. On the next level it tells you again.

If each question only cut a million phone numbers in half, you’d need about twenty questions. A B-tree can split hundreds of ways at each level, so three or four levels will do. With ten times the rows, it may not even need one more.

```sql
CREATE TABLE recipes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  cuisine text NOT NULL,
  minutes integer NOT NULL
);

CREATE INDEX recipes_cuisine_minutes ON recipes (cuisine, minutes);
```

You don’t change a letter of your query. It’s the same `SELECT` as before, and the database makes up its own mind whether to use the index. The answer doesn’t change either. Only how long it takes.

### It’s already sorted, so you get that for nothing

Because an index is in order, it’s good for more than equals. For a range, it goes to the start and reads along. If your `ORDER BY` wants that same order, there’s nothing left to sort. Add `LIMIT 10` and it takes ten and knocks off.

The one above has two columns, like a phone book. It goes by surname, and where the surnames match, by first name. “Thai dishes under half an hour” is easy. So is “Thai dishes”. “Anything under half an hour” isn’t. That’s like taking a phone book and looking for everybody called Sam. You have to check under every surname.

So with several columns, the order matters. The ones you’ll ask for with equals go first, and the one with a range goes last.

### It’s there and it isn’t being used

Sometimes there’s an index sitting right there and the database ignores it. It usually has a point.

- **You want too much.** If half the book is Thai, hopping from the index to page after page is slower than reading it straight through.
- **The table’s tiny.** With six rows, looking at them all is less bother than opening the index.
- **You asked about something else.** The index is on `title` and you wrote `WHERE lower(title) = …`. It was never sorted by the lowercase version. You can make one for `lower(title)`.
- **You only know the middle.** `LIKE '%fennel%'` is like using a dictionary to find words with an “nn” in them. Being in alphabetical order doesn’t help.

### Nobody updates the back pages for free

Every new recipe means writing the recipe, and then going to those pages at the back and adding it there too, in the right place. Five indexes, five more places. So each one makes looking things up a bit faster and writing a bit slower, and takes up some disk.

Some of it’s done for you. A primary key or a unique constraint brings its own index, since otherwise it couldn’t quickly tell whether something’s a repeat. A foreign key column doesn’t get one. If the course number in your signups is a foreign key, finding the signups for a course still means reading from the top. So does deleting a course. It has to go through the signups to see whether any still point at it.

Before you add one, find the query that’s really slow and really gets run a lot, and make an index for its condition. Measure again. If it isn’t faster, take it out. Give every column its own and you’ll end up with a cookbook whose index is thicker than the recipes.

On a live table, a plain `CREATE INDEX` blocks writing until it’s built. For a big one use `CREATE INDEX CONCURRENTLY`. It’s slower, and nobody has to wait for it.

## Topic · Why an index is faster

### Before we start

1. Have you worked on something that got slower the longer it was used? How did you find out which part was slow?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

You can't see fast or slow in a table with a few rows, so make a big one. Save this as `big.sql`. It invents three hundred thousand old signups, doesn't use the internet and takes up a few dozen MB.

```sql
DROP TABLE IF EXISTS big_signups;

CREATE TABLE big_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  signed_on date NOT NULL
);

INSERT INTO big_signups (course_id, phone, email, signed_on)
SELECT 1 + n % 4,
       '0400' || lpad(n::text, 6, '0'),
       'Student' || n || '@example.com',
       date '2024-01-01' + n % 1000
FROM generate_series(1, 300000) AS n;

ANALYZE big_signups;
```

`generate_series` counts from 1 to 300,000 and each number becomes a row. `ANALYZE` has the database take a rough count of what's in there, so it can decide how to look things up.

Then make `find.sql`. `\timing on` makes it report the time. With `EXPLAIN` in front of a query it doesn't go and look, it only says how it would.

```sql
\timing on
EXPLAIN SELECT id, email FROM big_signups WHERE phone = '0400123456';
SELECT id, email FROM big_signups WHERE phone = '0400123456';
SELECT id, email FROM big_signups WHERE phone = '0400123456';
```

### Quick checks

1. (Step 1) The phone number you want happens to be in the very first row. With no index, does it stop there?
2. (Step 2) The index is made, and then another signup's added. Do you have to build the index again to find it?
3. (Step 3) There's an index on `email`. Can `WHERE lower(email) = …` use it?
4. (Step 4) A table's written to all day and hardly ever searched, and it has four indexes. Should they all stay?

### Goals

- Say what an index is and why ten times the rows hardly slows it down.
- Add the right index for a query that's really slow, and measure the difference.
- Recognise a few conditions that can't use an index, and say what adding one costs.

### Leave out

Every number in `EXPLAIN`, which is the next topic, indexes other than B-trees, and searching for part of a text.

### References

<https://www.postgresql.org/docs/current/indexes-intro.html>
<https://www.postgresql.org/docs/current/indexes-multicolumn.html>
<https://www.postgresql.org/docs/current/indexes-expressional.html>
<https://www.postgresql.org/docs/current/sql-createindex.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `big.sql`, then `find.sql`. Note how it plans to look and how long the second search takes | I see `Seq Scan`, the number it finds is 123456 and I've written down the milliseconds |
| 2 | Add an index on `phone` and run `find.sql` again without changing a letter | It's now `Index Scan`, the number is still 123456 and the time is clearly shorter. I have both times written down |
| 3 | Add one on `email` too and try three conditions, equals, lowercase first, and only the middle. Then see whether `course_id = 1` uses an index once it has one | The first uses it and the other two don't. For `course_id` I can say how many rows it wants and why the database chose as it did |
| 4 | Measure the cost. Time adding 100,000 rows with no extra index, then another 100,000 with three. See how much room the indexes take | I have both times and the one with indexes is longer. I can say which index this table should keep, which should go and why |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess how many rows it looks at for one number. Rows aren't sorted by phone. Finding one isn't a reason to stop, since there may be another further on, so it looks at all 300,000. `Seq Scan` is reading from start to end. `Parallel Seq Scan` is a few workers sharing the reading, and they still read all of it. Hints in order: just look for the words `Seq` and `Index` in the `EXPLAIN` and leave the numbers for now. Times vary, so run it three times and take the middle one. The first may be slower because the data isn't in memory yet.

Ask before moving on: It only takes a few milliseconds, or a few dozen. Nobody would notice. Does it matter?

Listen for: It depends how often it runs. At several hundred times a second the database can't keep up. And the table will keep growing.

**Step 2**

`CREATE INDEX big_phone ON big_signups (phone);`. The index keeps a separate, sorted copy of the phone numbers, each with where its row is. Hints in order: put it in its own `index.sql`, not in `big.sql`. Run `find.sql` again and look at the first query. Two lines starting with `Bitmap` also mean the index was used. There's no correct time, as every computer's different. If it isn't shorter, first check that it really used the index.

Ask before moving on: With three million rows, how much slower would each of them get, the `Seq Scan` and the index?

Listen for: Reading everything takes about ten times as long. The index hardly changes, one more level at most.

**Step 3**

Give the request only. Look at all three with `EXPLAIN`, no timing needed: `email = 'Student777@example.com'`, `lower(email) = 'student777@example.com'` and `email LIKE '%777@%'`. The index is sorted by `email` as it is. The lowercase version is a different thing and needs its own, `CREATE INDEX ON big_signups (lower(email));`. If you only know the middle, sorted order doesn't help. `course_id = 1` is 75,000 rows, a quarter of the table. The database may read from the start, or use a `Bitmap Heap Scan`, which notes the pages to visit from the index and then fetches them together. Don't call either one wrong. See whether I can say that it wants so much the index doesn't save a lot. Hints in order: is there an index name in each plan? Could the index of a cookbook help you find words with an “nn” in them? `SELECT count(*) FROM big_signups WHERE course_id = 1;`.

Ask before moving on: You often look up “signups for one course after a certain day”. What index would you make?

Listen for: `(course_id, signed_on)`. The one with equals goes first and the range goes after.

**Step 4**

Run `big.sql` to go back to no extra indexes, then run this as `cost.sql`.

```sql
\timing on
INSERT INTO big_signups (course_id, phone, email, signed_on)
SELECT 1, '0500' || n, 'more' || n || '@example.com', date '2027-01-01'
FROM generate_series(1, 100000) AS n;

CREATE INDEX big_phone ON big_signups (phone);
CREATE INDEX big_email ON big_signups (email);
CREATE INDEX big_course ON big_signups (course_id);

INSERT INTO big_signups (course_id, phone, email, signed_on)
SELECT 1, '0600' || n, 'extra' || n || '@example.com', date '2027-01-01'
FROM generate_series(1, 100000) AS n;

SELECT pg_size_pretty(pg_table_size('big_signups')) AS table_size,
       pg_size_pretty(pg_indexes_size('big_signups')) AS index_size;
```

Every new row means a change in every index. The primary key has an index of its own, so neither run is with none at all. Hints in order: only compare the times after the two `INSERT`s. In the last line, how do the indexes compare with the table? Which query runs most often?

Ask before moving on: Which one would you drop?

Listen for: There's no set answer, but there should be a reason. If people are often looked up by phone, keep `big_phone`. `big_course` isn't much use alone, so it could go first, with `DROP INDEX big_course;`. To finish, `DROP TABLE big_signups;` takes the indexes with it. It's only practice and takes up nearly 100 MB with them. Have me check the name first.

### Quick check answers (for the AI only)

1. No. There may be another one further on, so it reads to the end. With `LIMIT 1` it would stop early.
2. No. The index is kept up to date with every row that's added.
3. No. It's sorted by the unchanged `email`. It needs one on `lower(email)`.
4. No. Every new row means four more places to change, and they take up room. Keep the ones that come with the primary key and unique constraints, and take out those nobody uses.

### Common mistakes (for the AI only)

- Measuring with a few dozen rows, seeing no difference and deciding indexes don't work.
- Making one and never checking. Use `EXPLAIN` to see that the query really uses it.
- Choosing indexes from made-up data. How many real rows there are and how often values repeat can change what the database chooses.
- Running a plain `CREATE INDEX` on a big live table, so all writing stops and waits. Use `CONCURRENTLY`, which can't be inside a transaction.

### Explain it back

An AI suggests an index on each of a table's eight columns, “so everything's fast”. What do you say to it? Why not put an index on every column?

For the AI only: Ask which queries are slow and how often they run. Add indexes only for those, measure, then decide whether to keep them. Every insert and update has to maintain every index, and each one takes space. Some of the eight would probably never be used.

### Next

Look at a query with EXPLAIN
