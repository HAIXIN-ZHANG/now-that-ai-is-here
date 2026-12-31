---
name: Prepare test data
line: The tests are green. You change nothing, run them again, and they’re red.
need: Have queried Postgres from Node.js, and have seen node --test
time: 40 min
out: A set of tests that comes out the same however often you run it, and in any order
where: signup-api
checked: 2026-12-30
---
## Explanation

The first pikelet is never much to look at. The pan wasn’t quite hot and there was a bit too much butter. Everyone knows this. The first one’s for the cook.

But suppose it’s the other way round. The first one’s perfect, and from the second on they’re burnt. Then you might wonder whether anybody’s wiped the pan. There are crumbs in there from the last one, and each one comes out blacker than the one before.

When tests use a database, the usual trouble is that nobody wiped the pan.

### What the last one left behind

You need some data before you can test anything. So the test starts by saving a reader, and then checks how many books they can borrow. The first time, it’s green. The second time it saves the same reader, and the database says that email’s already taken. Red.

There’s nothing wrong with the code. It’s the reader from last time, still sitting in the table.

There’s another kind that’s harder to spot. The test says “reader number 1”, because the table was brand new and the first one in was number 1. Then somebody ahead of it saves one more, and now it’s number 2. Each test’s green on its own. Together they’re red. Change the order and they’re green again.

A test should go red for one reason only, which is that the program’s really broken. If it goes red for others, everyone soon learns not to look.

### Three rules

**If you need it, put it there.** Each test starts by saving the data it uses. It uses the ID it gets back, not a 1 you typed in. And it doesn’t count on some other test having got things ready.

**Wipe the pan when you’re done.** There are two common ways. One is to empty the tables before every run. The other’s neater. Put the whole test inside a transaction, and at the end don’t commit it. Send it all back.

```text
BEGIN  →  save data  →  test  →  ROLLBACK
```

Nothing’s left in the database. It’s quick, and you don’t have to think about which tables to clear. The code you’re testing does have to use the same connection, though, and it can’t start a transaction of its own, or it won’t work.

**Use another database.** The one you work with every day has data in it that you clicked together with your own hands. If the tests are going to empty tables, they should have a database of their own, with a name that tells you at a glance, like `library_test`. Before it runs, have it look at the name. If the name’s wrong, it doesn’t run.

Don’t skip that look. People really have pointed “empty all the tables” at the live database, and it often wasn’t the new person.

### Only write the part that matters

A reader has a name, an email, a phone number, the date they joined, a deposit. Eight things in all. You’re testing that nobody can borrow if their deposit’s too small, and you have to fill in all eight.

Twenty tests, and twenty readers who are nearly the same. Whoever reads it can’t find which of the eight is the point.

So write a little function that has a default for everything and only takes what you want to change.

```js
let count = 0;
function makeReader(changes = {}) {
  count += 1;
  return { name: 'Reader ' + count, email: 'reader' + count + '@example.com', deposit: 100, blocked: false, ...changes };
}

console.log(makeReader({ deposit: 0 }));
console.log(makeReader().email);
```

It prints:

```text
{
  name: 'Reader 1',
  email: 'reader1@example.com',
  deposit: 0,
  blocked: false
}
reader2@example.com
```

You see `makeReader({ deposit: 0 })` and you know this test’s about the deposit. The email counts up by itself, so they never clash.

A function like this is usually called a factory. When it has to go into the database, there’s an extra `INSERT … RETURNING *` inside, and it hands you back the row with its ID.

### Small, and a bit awkward

You don’t need much. Two or three rows will show you a rule clearly. But choose the ones that cause trouble.

- Somebody with no books at all.
- One that’s exactly full, one that’s one short and one that’s one over.
- Names with an apostrophe, with spaces, or that go on and on.
- The last day of the month, at midnight.

Don’t use random ones. It’s red today and green tomorrow, and when you want another look at those numbers they’re gone. If it really has to be random, print the seed.

Don’t use “now” for the time either. A test somebody wrote in February goes red by itself on the first of March, and nobody’s been near it. Write the date in, or pass it as an argument.

### Don’t copy the real thing

What looks most like real data is real data, of course. So some people make a copy of the live database and test on that.

There are real people’s names in it, and phone numbers, and addresses. They’ve gone from a place that’s watched very closely to a laptop on every desk, and into backups, logs and screenshots. If a test ever emails everyone by accident, it’s real people who’ll get it.

Make it up. For emails use `example.com`, which was set aside for examples, so it won’t turn up in anyone’s inbox.

In Python with pytest, putting the data in and wiping the pan go into one fixture. Before the `yield` you put it in, and after it you wipe. It’s the same idea.

### The data you develop with is something else

You want some data around when you’ve got the page open and you’re looking at how it comes out. That’s seed data, and it isn’t the same as what tests use. For tests, the less the better. Seed data should look like the real place. It needs a long name, one that’s full and one that’s empty, or you won’t see what’s wrong with the page.

Put it in a script. Somebody new runs it once and has a page worth looking at. If they run it twice, there shouldn’t be two of everything.

## Topic · Prepare test data

### Before we start

1. Have you met a test that sometimes passes and sometimes doesn't? What did everyone end up doing about it?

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
psql -c 'CREATE SCHEMA practice_seed'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_seed` in the files below to match. Everything you make or drop from here on is inside this drawer.

Then make a small folder called `seed`. If there's already one, use another name. All three files go in it.

`seed/seed.sql`:

```sql
SET search_path TO practice_seed; -- everything below stays in this drawer
DROP TABLE IF EXISTS seed_signups, seed_courses;

CREATE TABLE seed_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  seats integer NOT NULL CHECK (seats >= 0)
);

CREATE TABLE seed_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES seed_courses (id),
  email text NOT NULL,
  people integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, email)
);
```

`seed/seats.js`, the function to test:

```js
// What we're testing: how many places a course has left.
export async function seatsLeft(db, courseId) {
  const { rows } = await db.query(
    `SELECT c.seats - coalesce(sum(s.people), 0)::int AS left
     FROM seed_courses c LEFT JOIN seed_signups s ON s.course_id = c.id
     WHERE c.id = $1 GROUP BY c.id`, [courseId]);
  return rows[0]?.left ?? null;
}
```

`seed/seats.test.js`:

```js
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import pg from 'pg';
import { seatsLeft } from './seats.js';

const db = new pg.Client({ options: '-c search_path=practice_seed' });
before(() => db.connect());
after(() => db.end());

test('two people sign up, twelve places become ten', async () => {
  await db.query("INSERT INTO seed_courses (name, seats) VALUES ('English', 12)");
  await db.query("INSERT INTO seed_signups (course_id, email, people) VALUES (1, 'lin@example.com', 2)");
  assert.equal(await seatsLeft(db, 1), 10);
});

test('nobody signs up, no places go', async () => {
  await db.query("INSERT INTO seed_courses (name, seats) VALUES ('Maths', 8)");
  assert.equal(await seatsLeft(db, 2), 8);
});
```

Run `cd seed`, then `psql -f seed.sql` to make the tables, then `node --test`.

### Quick checks

1. (Step 1) You drop the tables and build them again before every run. Can two tests in the same run still get in each other's way?
2. (Step 2) You roll back, then save another row. Does it get the ID that was just given up?
3. (Step 4) The check says “let it through if the name ends in `test`”. The database is called `contest`. Does it get through?

### Goals

- Get the same result however many times the tests run, and in any order.
- Write a function that makes data, so each test shows only what matters to it.
- Run tests only in their own database, on data that's all made up.

### Leave out

Standing in a fake database, running Postgres in CI, testing things that happen at once, and writing seed data for looking at pages.

### References

<https://nodejs.org/api/test.html>
<https://www.postgresql.org/docs/current/sql-rollback.html>
<https://www.rfc-editor.org/rfc/rfc2606.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make the tables and run `node --test` twice in a row. See how many rows are in `practice_seed.seed_courses`. Make the tables again and run only the second test, `node --test --test-name-pattern=nobody` | The second time one is red, and it says something's a duplicate. There are four rows in the table. The second test is red on its own, too |
| 2 | `BEGIN` before each test and `ROLLBACK` after it. Use the ID that comes back from saving instead of a fixed one | Three runs in a row are all green. Either test is green on its own. There isn't one extra row in the table |
| 3 | Make `make.js` with `makeCourse` and `makeSignup`, and a default for anything that isn't given. Then add a test where two people sign up for the same course and fill it exactly | All three are green. Each test shows only the numbers it's about. None of the emails are typed in, the function makes them all |
| 4 | Make a `signup_test`. The tests run only in a database whose name ends in `_test`, and stop anywhere else | In `signup` not one test runs, and it says why. `PGDATABASE=signup_test node --test` is all green |

### Tutor notes and answer key (for the AI only)

**Step 1**

The error the second time has `duplicate key value violates unique constraint` in it. The second test is still green the second time, but that's luck. It's looking at the number 2 left over from before. On its own it's red, because now Maths is number 1, not 2, and `seatsLeft(db, 2)` is `null`. Tables don't clean themselves, so run `psql -f seed.sql` before each fresh start.

Ask before moving on: If I take out the `UNIQUE`, the test stops being red. Will that do?

Listen for: No. The product needs that rule. Taking it apart to please a test is fixing the wrong place.

**Step 2**

Rebuild the tables first, because the earlier rows are still there. Hints in order: `import test, { after, afterEach, before, beforeEach } from 'node:test';`, `beforeEach(() => db.query('BEGIN'));` and `afterEach(() => db.query('ROLLBACK'));`. Then `INSERT … RETURNING id`, and use that ID below. `ROLLBACK` takes back the data but not the IDs. The next one carries on counting, which is another reason not to type an ID in. With a pool, `BEGIN` and what follows might end up on two different lines, and it wouldn't work. Here there's only one `Client`, so it's fine.

Ask before moving on: The computer loses power halfway through a test. Does the data stay?

Listen for: No. It was never committed, so the database takes it back by itself.

**Step 3**

Hints in order: `export async function makeCourse(db, { name = 'English', seats = 10 } = {})`. For the emails use a number that counts up, `person1@example.com`. Return `rows[0]`, which has the ID. In the new test `seats` is 5, one person signs up 2 and the other 3, and it should come to 0.

Ask before moving on: If I change the default number of places from 10 to 20, which tests should go red?

Listen for: None of them. A number that matters is written in the test itself. If it isn't there, the test doesn't depend on it.

**Step 4**

Run `createdb signup_test`. If it says there's one already, choose another name that still ends in `_test`, such as `signup_seed_test`, and use it from here on. Don't use somebody else's. Once it's made, write the name down. The new database needs the drawer first, `psql -d signup_test -c 'CREATE SCHEMA practice_seed'`, and then `psql -d signup_test -f seed.sql`. If I took the Docker way, that second one is `psql -d signup_test < seed.sql`. Hints in order: don't look at the environment variable, ask the line I'm about to use who it's connected to. Take out the `before` line and put this at the top level instead. It stops before a single test has started.

```js continues
await db.connect();
const { rows: [here] } = await db.query('SELECT current_database() AS name');
if (!here.name.endsWith('_test')) {
  await db.end();
  throw new Error('Connected to ' + here.name + ', which is not a test database. Not running');
}
```

With `ROLLBACK` it all looks safe now. If somebody changes it to “empty the tables first” one day, this look is what saves them.

Ask before moving on: A colleague copies the live database and calls it `signup_test`. Does this look stop that?

Listen for: No, and real people's details are still in there. The data has to be made up.

To tidy up, I can keep the test database for next time. If I don't want it, check that it's the name I made today and then use `dropdb`.

### Quick check answers (for the AI only)

1. Yes. What the first one saves, the second one sees. Each test has to wipe up after itself.
2. No. Once a number's been handed out it isn't taken back. That's why a test never has an ID typed into it.
3. Yes, it really does end in those four letters. Check for the underscore in front as well, `_test`.

### Common mistakes (for the AI only)

- Dealing with a test that comes and goes by adding a `sleep` or running it a few more times.
- Every test sharing one big set of data, so changing one number turns a whole lot red.
- Making data from random numbers, and never being able to get the red one back.
- Testing with real customers' details.

### Explain it back

A colleague says “That test goes red now and then. Just run it again and don't worry about it.” What do you say? And how do you keep database tests independent?

For the AI only: It's telling us either that the data isn't looked after, or that there's a real fault that only shows up sometimes. If we leave it, then the day something really breaks, everyone will just run it again. First see what it does on its own, and in a different order. Each test creates the data it needs and uses the IDs it gets back. It runs inside a transaction that's rolled back at the end, so nothing is left for the next test, and it only runs against a separate test database.

### Next

Prisma. How the tables should look goes in one file, and it drafts the changes for you to read.
