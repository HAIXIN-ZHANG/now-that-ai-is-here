---
name: N+1 queries
line: Two hundred names on the page, and two hundred and one trips to the database.
need: Have queried Postgres from Node.js, and use JOIN
time: 40 min
out: Two lists, one that asks once and one that asks twice
where: signup-api
checked: 2026-12-30
---
## Explanation

The bathroom tap drips. You take it apart and it needs a new washer, so you drive to the hardware shop. Back home, washer in, and now you see you haven’t got the right spanner. Back to the shop. Spanner, lovely, tighten it up. There’s no plumber’s tape.

It isn’t far, ten minutes. And every trip made sense. You really did need the thing.

It’s getting dark, and you’re at the lights by the hardware shop.

### Every question is quick

A bookshop’s page lists its books, each with the name of the author. The books are in one table and the authors in another, and all the first one has is an author’s ID. So it’s natural to write this.

```js not-run
const { rows: books } = await query('SELECT id, title, author_id FROM books');
for (const book of books) {
  const found = await query('SELECT name FROM authors WHERE id = $1', [book.author_id]);
  book.author = found.rows[0].name;
}
```

It reads perfectly well. Get the books, then go through them and find each author.

Now count how many times it asked. Once for the books, and once for each book. With 30 books that’s 31. One, and then N more, which is why it’s called N+1.

Take any one of those queries and it’s quick, under a millisecond. Put it through `EXPLAIN` and it uses the index and everything’s as it should be. It isn’t any of the queries that’s slow. It’s the driving.

### Why you don’t see it on your own computer

While you’re writing it there are five books in the table, and the database is on the same machine. A trip takes next to no time.

Once it’s live, the database is on another machine, and every trip has a millisecond or two of road in it. There are more books, too.

```js
const road = 2; // milliseconds on the road for each trip
for (const books of [5, 30, 400]) {
  console.log(books + ' books, on the road: ' + (books + 1) * road + ' ms');
}
```

It prints:

```text
5 books, on the road: 12 ms
30 books, on the road: 62 ms
400 books, on the road: 802 ms
```

Nobody touched the code. The better the shop does, the slower the page. And each trip has to finish before the next one starts, so all that time it’s doing nothing at all but waiting.

It’s sitting on a database connection as well, so other people are queuing behind it.

### Write a list, then make one trip

There are two ways to do it, and it depends what you’re after.

**Each row needs one thing from another table**, like a book with its author’s name. Use `JOIN`, and it all comes back in one go.

```sql
SELECT b.id, b.title, a.name AS author
FROM books b JOIN authors a ON a.id = b.author_id
ORDER BY b.id;
```

**Each row has a string of things under it**, like an author with all their books. You can use `JOIN` here too. But the author’s name comes back again with every book, and you have to take it all apart yourself. Asking twice is tidier. Get the authors, fetch all their books in one grab, then sort them into piles in your code.

```js
const authors = [{ id: 1, name: 'Ruth Adair' }, { id: 2, name: 'Tom Okafor' }, { id: 3, name: 'Still Writing' }];
const books = [
  { author_id: 2, title: 'Knots for Every Boat' },
  { author_id: 1, title: 'Soup Without Fuss' },
  { author_id: 2, title: 'More Knots' },
];

const byAuthor = Map.groupBy(books, (book) => book.author_id);
for (const author of authors) {
  const titles = (byAuthor.get(author.id) ?? []).map((book) => book.title);
  console.log(author.name, titles);
}
```

It prints:

```text
Ruth Adair [ 'Soup Without Fuss' ]
Tom Okafor [ 'Knots for Every Boat', 'More Knots' ]
Still Writing []
```

The query that fetches the books has `WHERE author_id = ANY($1)`, and you hand over all the authors’ IDs together. However many authors there are, it’s two trips.

Don’t leave out the `?? []`. Somebody with no books isn’t in the `Map`, and without it the program falls over.

### Does Promise.all count as fixing it?

Somebody will say you don’t have to wait for each trip. Send all thirty off at once, and isn’t that fast?

It is faster. It’s also still thirty queries. The connection pool has ten lines and this page has just taken all of them, with other customers waiting outside. It’s like ringing three friends and sending each of them to the hardware shop for one thing. Now you can’t get a park.

It’s good for doing a few things together that have nothing to do with each other. It’s no good for covering up an N+1.

### The ones that hide better

- **ORMs.** In some of them you read `book.author.name` and it goes off and asks. There isn’t even an `await` in the code, so it’s harder to see. They all have a way to say “bring the author along”. In Python’s SQLAlchemy it’s `selectinload`, which does it in two trips, just like the one above.
- **A function in a function.** The loop calls `getAuthor(id)`. It’s a nice clean name, and you have to open it up to see that it asks the database.
- **The front end.** The page gets a list and then sends a request for every row. That’s N+1 too, with a longer drive.

### How to catch it

Look in the log. If the same SQL’s going past again and again with only the ID changing, that’s it.

Counting is more reliable. Wrap your query function so it adds one each time it asks. Then write a test. This list may ask twice, whether it has 5 rows or 50. If somebody slips a query back into a loop one day, the test goes red on the spot.

Don’t go the other way and panic at every loop. If there are three courses and there’ll only ever be three, four queries won’t hurt anyone. What matters is whether the number of trips grows with the data.

## Topic · N+1 queries

### Before we start

1. Have you seen a page that was quick when it was new and got slower as the data grew? Did anyone find out why?

### Starting code

The files for this list go in the same `signup-api` folder as the Node.js and Express ones. Each topic adds its own files there and leaves the others alone. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one.

If you already have `signup-api`, go into it and run `npm install pg`. Running it again does no harm. If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install pg
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Then have a look at `package.json`. `type` should be `module`. The code in this list all uses `import`. If your AI or an old tutorial gives you `require`, ask for `import` instead. The two don't mix.

Now bring in the database. It's the Postgres you installed in the SQL list. If you haven't got it yet, do “Install Postgres and connect” first. Run this in `signup-api`. If `signup-db` isn't next door, use the path to wherever you put it.

```bash
source ../signup-db/pg.sh
```

Then run `psql -Atc 'SELECT current_database()'`, and it tells you which database you're on. If it says `signup`, or the other name you chose back then, you're through. If it's any other name, stop. This list drops tables and builds them again, and it mustn't do that in somebody else's database. The `pg` package reads environment variables such as `PGHOST` and `PGDATABASE` by itself, so there's no address in the code, and certainly no password. They only work in this terminal, so a new one needs `source` again.

If you took the Docker way, `pg.sh` only looks after the `psql` inside the container. Node.js is outside and has to be told separately. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, use that number for `PGPORT` below. Otherwise you may reach another Postgres on this computer, and if it has a database of the same name you can't tell them apart. Wherever you see `psql -f file.sql` later, type `psql < file.sql`.

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

If you chose another database name, change `signup` above to that too. The password stays in this terminal. When you finish today, run `unset PGPASSWORD` or close the terminal.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first.

```bash
psql -c 'CREATE SCHEMA practice_many'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_many` in the files below to match. Everything you make or drop from here on is inside this drawer.

Make two files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`many.sql`, with 40 courses and 200 signups:

```sql
SET search_path TO practice_many; -- everything below stays in this drawer
DROP TABLE IF EXISTS many_signups, many_courses;

CREATE TABLE many_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE many_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES many_courses (id),
  student text NOT NULL
);

INSERT INTO many_courses (name) SELECT 'Course ' || n FROM generate_series(1, 40) AS n;
INSERT INTO many_signups (course_id, student) SELECT n % 39 + 1, 'Student ' || n FROM generate_series(1, 200) AS n;
CREATE INDEX many_signups_course ON many_signups (course_id);
```

`list.js`, two lists:

```js
import pg from 'pg';

const pool = new pg.Pool({ options: '-c search_path=practice_many' });
let count = 0;
export function query(sql, values) {
  count++;
  return pool.query(sql, values);
}

// Every signup, with the name of its course.
export async function signupList() {
  const { rows } = await query('SELECT id, course_id, student FROM many_signups ORDER BY id');
  for (const signup of rows) {
    const found = await query('SELECT name FROM many_courses WHERE id = $1', [signup.course_id]);
    signup.course = found.rows[0].name;
  }
  return rows;
}

// Every course, with the people who signed up.
export async function courseList() {
  const { rows } = await query('SELECT id, name FROM many_courses ORDER BY id');
  for (const course of rows) {
    const found = await query('SELECT student FROM many_signups WHERE course_id = $1 ORDER BY id', [course.id]);
    course.students = found.rows.map((row) => row.student);
  }
  return rows;
}

for (const [name, list] of [['Signups', signupList], ['Courses', courseList]]) {
  count = 0;
  const start = performance.now();
  const rows = await list();
  console.log(name, rows.length + ' rows', count + ' queries', (performance.now() - start).toFixed(1) + ' ms', JSON.stringify(rows.at(0)));
}
await pool.end();
```

Run `psql -f many.sql` to make the tables, then `node list.js`.

### Quick checks

1. (Step 1) You fetch 20 books. For each one you look up the author, and then how many are in stock. How many queries is that?
2. (Step 2) You move the program onto the same machine as the database, and the page gets faster. Is the problem still there?
3. (Step 4) Each course comes with a string of people who signed up. How do you do that in two queries?

### Goals

- Spot an N+1 from the count, not from a feeling.
- Use `JOIN` when each row needs one thing, and two queries plus piles when each row has many.
- Write a test that keeps the number of queries down.

### Leave out

How each ORM does it, `json_agg`, caching and pagination.

### References

<https://www.postgresql.org/docs/current/queries-table-expressions.html>
<https://www.postgresql.org/docs/current/functions-comparisons.html>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy>
<https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `list.js` and note how many times each list asks. In the code, point to the line that's the 1 and the line that's the N | 201 and 41. I can say how many it would be with a thousand signups |
| 2 | Really the database is on another machine. In `query`, wait 2 milliseconds each time before asking | The counts haven't changed and the time is about ten times longer, or more. I can say where the extra time goes |
| 3 | Change the list of signups to one `JOIN` | 1 query, still 200 rows. The first is still “Student 1” and “Course 2” |
| 4 | Change the list of courses to two queries. Get the courses, fetch every signup with `= ANY($1)` and sort them into piles in the code | 2 queries, still 40 rows. The first course has 5 people. The 40th has nobody and shows `[]`, not an error |
| 5 | Write a test that lets the list of courses ask only twice. Then put the loop back for a moment | Green first, then red with the loop, and it mentions 41 and 2. Change it back and it's green again |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess the counts before I run it. With a thousand signups it's 1001, and the number of courses doesn't come into it.

Ask before moving on: There are only 40 courses, and the list of signups asks for the same one over and over. What if I remember the ones I've asked about?

Listen for: That takes it from 201 to 40, which is much better. But it still grows with the number of courses. With a `JOIN` it's one.

**Step 2**

Hints in order: make `query` `async`, and add `await new Promise((resolve) => setTimeout(resolve, 2));`. For reference, in a container on one Mac the signups went from about 31 milliseconds to about 600, and the courses from about 4 to about 130. Each wait is often a bit over 2 milliseconds, which is normal. The queries haven't got slower. It's time on the road, and every trip counts.

Ask before moving on: Would adding an index to `many_courses` save it?

Listen for: No. Each query was quick already. It looks by primary key, which has an index.

**Step 3**

For reference, `SELECT s.id, s.course_id, s.student, c.name AS course FROM many_signups s JOIN many_courses c ON c.id = s.course_id ORDER BY s.id`. Keep a copy of the old result before I change it and compare the two afterwards, instead of only looking at the speed.

Ask before moving on: Why is `JOIN` enough here, with no need for `LEFT JOIN`?

Listen for: `course_id` can't be empty and there's a foreign key, so every signup has a course and no rows go missing.

**Step 4**

Hints in order: `rows.map((row) => row.id)` is all the IDs, and the parameter is `[ids]`, two layers. `Map.groupBy(found.rows, (row) => row.course_id)`. `byCourse.get(course.id) ?? []`. `Map.groupBy` needs Node.js 21 or newer, and the version this list asks for is enough. These IDs are `integer`, so both sides are numbers and they match. If one were `bigint` and the other `integer`, one would come back as text and the other as a number, and the `Map` wouldn't find any of them.

Ask before moving on: If I send all 40 together with `Promise.all`, does that count as fixed?

Listen for: No. It's still 40, it fills up the connection pool, and it grows with the data just the same.

**Step 5**

The two functions and the counter have to come out first. `list.js` should only `export`, and the lines that print go in `show.js`, or importing it runs them. For the count, use an `export function takeCount()` that hands over the number and sets it back to zero. Hints in order: `import test, { after } from 'node:test';` and `after(() => pool.end())`, or the test never finishes. Call `takeCount()` to clear it, call `courseList()` once, then `assert.equal(takeCount(), 2)`.

Ask before moving on: Why test the count and not “under 50 milliseconds”?

Listen for: The time's different on every computer, and different when it's busy, so it would go red for no reason. The count is exact.

### Quick check answers (for the AI only)

1. 41. One for the books, and two for each book.
2. Yes. Each trip's shorter, but there are just as many, and there'll be more with every book.
3. Get the courses. Then fetch all their signups in one go with `WHERE course_id = ANY($1)`, and sort them into piles by course in the code.

### Common mistakes (for the AI only)

- Using `JOIN` when each row has many, adding `LIMIT 10` and thinking that's 10 courses. It's 10 signups.
- Forgetting the courses with no signups when sorting into piles.
- Joining five tables in one query to dodge an N+1. The rows multiply and it's slower still.
- Only trying it with five rows.

### Explain it back

The product person says “This page was quick last week, and you say nobody's changed the code.” How do you explain it? And what's an N+1 query problem?

For the AI only: The code's the same and there's more data. It asks the database once more for every extra row. Fetch it all in one go, and however many rows there are it only asks once or twice. An N+1 is when you run one query to get a list, then one more query for every row in it. Each one is fast, but the round trips add up. I fix it with a join, or with a second query that gets all the related rows at once.

### Next

Prepare test data. If you want a test to come out the same every time, look after its data first.
