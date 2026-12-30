---
name: What an ORM helps with and what it hides
line: All I wanted was the name of a course. It carried back seventy-six thousand bytes.
need: Have queried Postgres from Node.js, and use JOIN and GROUP BY
time: 45 min
out: The same job done two ways, and a reason for choosing each
where: signup-api
checked: 2026-12-30
---
## Explanation

You’re travelling overseas with an interpreter. You ask the way, order lunch, buy something for a headache. You speak English, they speak the local language, and it all goes like a dream.

On the third day you’d like some soup, not too salty, but not so that it tastes of nothing. The interpreter and the cook talk about this for quite some time. Then the interpreter turns back to you. “He says yes.”

The soup comes. Whatever went wrong with it, you’ll never know where.

### It does the talking for you

An ORM is that sort of interpreter. In your code you talk about objects and functions. It turns them into SQL and goes to speak to the database. The database answers in rows and columns, and the ORM turns those back into objects for you.

The letters stand for Object-Relational Mapping, matching up objects and tables. In Node.js you’ll meet Prisma, Drizzle and TypeORM. Python has SQLAlchemy, and SQLModel, which the FastAPI tutorial uses, is built on top of that.

Take Drizzle. You describe your table to it once, and then you write this.

```js not-run
const found = await db.select().from(books).where(eq(books.title, 'Soup Without Fuss'));
```

What it sends is this.

```sql
select "id", "title", "summary" from "books" where "books"."title" = $1
```

It’s very like SQL, only said in JavaScript.

### What it saves you is real

**Values all go as parameters.** You didn’t have to think about that `$1`. The road to injection is shut unless you open it.

**You hear about a wrong name sooner.** In TypeScript, `books.titel` has a red line under it while you’re still in the editor. SQL you write by hand is a piece of text, and you only find out when it runs.

**The two sides can use different names.** It’s `created_at` in the table and `createdAt` in the code. You match them up once and never think about it again.

**Somebody’s keeping track of the tables.** Most ORMs come with a migration tool. It can see where your description and the database differ, and it drafts the changes for you.

For what you write every day, adding a row, changing one, finding one by its ID, it’s short and hard to get wrong.

### What you can’t hear

The trouble comes from the interpreting too. You don’t hear what was said.

**It fetches too much.** You only wanted the title there, and it brought `summary` along, because you didn’t say not to. With one book it’s nothing. With a hundred, each with a summary that runs to thirty thousand words, the page is slow and nobody can say why. The code still looks lovely and clean.

**It asks too often.** Some ways of writing it look as if you’re reading a property, and behind that it’s gone off to ask the database. In a loop, a hundred books is a hundred trips. This one has a name, N+1, and a topic of its own.

**It changes too much.** You write `db.update(books).set({ price: 1 })`, you forget the `where`, and now every book’s a dollar. You can forget it in SQL as well. But one short line of chained code looks even more as if nothing’s the matter.

So the first thing to do with an ORM is print what it says. They’ve all got a switch for it.

```js not-run
const db = drizzle({ client: pool, logger: true });
```

Leave it on for a few days while you write. You’ll get a feel for which code sends what.

### When it can’t explain, talk to the cook yourself

Everything has something it’s bad at. An ORM is very good at everyday things. When you’re grouping, ranking or working something out in stages, it often comes out more tangled than the SQL would. You have to think of the SQL first and then guess how to make it say that.

When you get there, just write SQL. Every ORM leaves you a door.

```js not-run
const { rows } = await db.execute(sql`
  SELECT author, count(*)::int AS books FROM books WHERE price < ${limit} GROUP BY author
`);
```

It looks like joining strings together, and it isn’t. The `sql` in front is a function. It turns `${limit}` into `$1` and sends the value separately. Write `sql.raw(…)` instead, though, and then you really are joining, no different from a plus sign.

One more thing that’s easy to forget. What comes through this door hasn’t been past the ORM’s description. The column names, and whether something’s a number or text, are just as the database had them.

Lots of projects have both kinds in them. It’s nothing to be embarrassed about.

### Three ways to write it, and how to choose

| | What’s good | What to watch |
|---|---|---|
| Plain SQL (`pg`) | What you see is what’s sent | You only find out about a wrong name when it runs, and the same conversions get written all over the place |
| A query builder (Drizzle leans this way) | It’s like SQL, with types | You still need to know SQL |
| A bigger ORM (Prisma, SQLAlchemy) | It looks after relationships, migrations and types | You have its way of doing things to learn, and when it’s slow you have to go and dig out what it said |

If you don’t know SQL and hope an ORM will get you out of it, it won’t for long. It saves you the typing. The thinking’s still yours.

On somebody else’s project, use what they’re already using. It’s not worth changing over for this.

## Topic · What an ORM helps with and what it hides

### Before we start

1. In the projects you've worked on, did people write SQL directly or use some tool? It's fine not to know.
2. Could you write a query with `JOIN` and `GROUP BY` right now? If not, go back to the SQL list for a look first.

### Starting code

The files for this list go in the same `signup-api` folder as the Node.js and Express ones. Each topic adds its own files there and leaves the others alone. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one.

If you already have `signup-api`, go into it and run `npm install pg drizzle-orm`. Running it again does no harm. If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install pg drizzle-orm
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
psql -c 'CREATE SCHEMA practice_orm'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_orm` in the files below to match. Everything you make or drop from here on is inside this drawer.

This topic uses Drizzle, because it's small and you can see the SQL. What you're learning is how to look at any ORM, not how to write this one from memory. It changes quickly, so when something here doesn't match, go by its official site.

Make three files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`orm.sql`:

```sql
SET search_path TO practice_orm; -- everything below stays in this drawer
DROP TABLE IF EXISTS orm_signups, orm_courses;

CREATE TABLE orm_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  seats integer NOT NULL,
  notes text NOT NULL
);

CREATE TABLE orm_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES orm_courses (id),
  student text NOT NULL,
  people integer NOT NULL
);

INSERT INTO orm_courses (name, seats, notes) VALUES
  ('English', 12, repeat('Planning notes, for the teacher only. ', 2000)),
  ('Maths', 8, repeat('Planning notes, for the teacher only. ', 2000)),
  ('Coding', 10, repeat('Planning notes, for the teacher only. ', 2000));
INSERT INTO orm_signups (course_id, student, people) VALUES
  (1, 'Lin', 2), (1, 'Priya', 1), (3, 'Joe', 4), (3, 'Omar', 1), (3, 'May', 2);
```

`tables.js`, the description you give Drizzle:

```js
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const courses = pgTable('orm_courses', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  seats: integer().notNull(),
  notes: text().notNull(),
});

export const signups = pgTable('orm_signups', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  courseId: integer('course_id').notNull(),
  student: text().notNull(),
  people: integer().notNull(),
});
```

`orm.js`:

```js
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { courses, signups } from './tables.js';

const pool = new pg.Pool({ options: '-c search_path=practice_orm' });
// Print every piece of SQL that really gets sent.
const db = drizzle({ client: pool, logger: { logQuery: (sql, values) => console.log('SQL>', sql, values) } });

const found = await db.select().from(courses).where(eq(courses.name, 'English'));
console.log(found.length + ' found, ' + Buffer.byteLength(JSON.stringify(found)) + ' bytes');

await pool.end();
```

Run `psql -f orm.sql` to make the tables, and again any time you want to go back to the start. Then run `node orm.js`.

### Quick checks

1. (Step 1) The table has a `room` column that isn't in the description. Does `select()` bring it back?
2. (Step 3) With the log on, a page of 10 courses prints 11 lines. How many for 50 courses?
3. (Step 4) In the backticks after `sql` you write `ORDER BY ${column}`, and `column` is the text `price`. Does it sort by price?

### Goals

- Say what an ORM saves you and what it keeps out of sight.
- Turn on its log and see what SQL it really sent.
- When it can't say what you need, write the SQL yourself, and keep it safe.

### Leave out

Everything else Drizzle can do, its migration tool, Prisma, and where the TypeScript types come from.

### References

<https://orm.drizzle.team/docs/select>
<https://orm.drizzle.team/docs/sql>
<https://orm.drizzle.team/docs/goodies>
<https://docs.sqlalchemy.org/en/20/orm/quickstart.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `orm.js` and look at the SQL and the number of bytes. Change it to fetch only the ID, name and seats | It's 76049 bytes first and 38 after the change. There's no `notes` in the SQL any more |
| 2 | Sign somebody called `O'Brien` up for Maths and bring back the new row. In the log, see where the values are and what the column's called | It's saved with no error. The SQL has `$1` and `course_id`, and the code has `courseId` |
| 3 | Use a loop to fetch each course and its signups. Count the queries in the log | Three courses, 4 queries. I can say how many it would be for four hundred courses |
| 4 | Write the SQL yourself first, for how many places are left in each course. Then run it with `db.execute` and `sql`. If you like, try writing the same thing Drizzle's way | English 9, Maths 7, Coding 3. I noticed they came back as text, not numbers. I can say which way I'd rather write this one |
| 5 | Fill in a table. For these five jobs, which way would you use, and why? | All five rows have a reason, and at least one says plain SQL |

The five jobs in step 5: find a course by its ID, add a signup, an end-of-month report by teacher and by month, the list of courses on a page with only three columns, and changing ten thousand or more old signups in one go.

### Tutor notes and answer key (for the AI only)

Go by the version I've installed. Check the official site first and don't write it from memory.

**Step 1**

Hints in order: `db.select({ id: courses.id, name: courses.name, seats: courses.seats })`. An empty `select()` means every column in the description. You can't tell from the code that it fetched more, but you can from the log.

Ask before moving on: `notes` is only for the teacher. Apart from being slow, what else is wrong?

Listen for: Send the whole row out with `res.json`, and the students can read it.

**Step 2**

Hints in order: `db.insert(signups).values({ courseId: 2, student: "O'Brien", people: 1 }).returning()`. The values go as parameters, and the names were matched up once in `tables.js`.

Ask before moving on: The table gets a new column and `tables.js` isn't changed. What happens?

Listen for: It doesn't know the column's there, so it's missing from what comes back. Change both together. That's what a migration tool looks after.

**Step 3**

Hints in order: fetch the ID and name from `courses` first, then inside the `for`, `db.select().from(signups).where(eq(signups.courseId, course.id))`. Four hundred courses is 401 queries. This one you can still see, because there's an `await` in the loop. With some ORMs, reading a property is a query, and that's harder to spot. The fix is in the “N+1 queries” topic.

Ask before moving on: It doesn't feel slow on my own computer. How would I know it has this problem?

Listen for: Look in the log for the same line coming out again and again, and count.

**Step 4**

SQL for reference:

```sql
SELECT c.name, c.seats - coalesce(sum(s.people), 0) AS left
FROM orm_courses c LEFT JOIN orm_signups s ON s.course_id = c.id
GROUP BY c.id ORDER BY c.id
```

Maths is 7 because step 2 added one. If I've rebuilt the tables since, it's 8. Hints in order: `import { sql } from 'drizzle-orm'`, ``await db.execute(sql`…`)``, and the result's in `rows`. Writing it Drizzle's way takes `leftJoin` and `groupBy`. The sum itself still needs `sql`, and it's only a number with `.mapWith(Number)` on the end. A `${value}` in `sql` turns into `$1`. In `sql.raw` it doesn't, and that one is joining.

Ask before moving on: Why is it text when it comes out of `db.execute`?

Listen for: It didn't go through the description. The result of `sum` is a `bigint`, and `pg` passes that on as text.

**Step 5**

There's no single right answer. For reference: finding by ID and adding a row, the ORM. The report, SQL. The list, either, but choose the columns. Changing ten thousand rows, one `UPDATE`, not fetching and changing them one at a time.

Ask before moving on: A new colleague says there's no need to learn SQL, because there's an ORM. What do you say?

Listen for: When it's slow, or the numbers are wrong, what you look at is the SQL it sent.

### Quick check answers (for the AI only)

1. No. It fetches the columns in the description, all of them, and nothing else.
2. 51. One for the courses, and one more for each course.
3. No. It becomes a parameter, which is a value and not a column name.

### Common mistakes (for the AI only)

- Following an old tutorial and writing `drizzle(pool)`. It changes, so see what the official site says now.
- Forgetting `where` on `update` or `delete`. Run a `select` with the same condition first.
- Forcing a complicated report through the ORM to keep things pure, and ending up with forty lines.
- Leaving a log of SQL and values running in production, when the values have people's details in them.

### Explain it back

An interviewer asks “Your project uses an ORM. How would you find out why a page is slow?” And what are the trade-offs of using an ORM?

For the AI only: Turn on its log first, and see how many queries the page sends and which columns each one fetches. Too many is probably a query in a loop. If it fetches too much, choose the columns. If one query is slow, take it to `EXPLAIN`. An ORM saves typing for everyday queries, uses parameters by default and gives me types. But it hides the SQL, so it's easy to fetch too much or run too many queries. I log the queries, and I write SQL myself for complex reports.

### Next

Change tables with migrations. The code's changed, so the tables have to change too, and everybody's do.
