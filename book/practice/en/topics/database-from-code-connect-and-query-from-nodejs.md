---
name: Connect and query from Node.js
line: The price is eighty. Add ten and you get 80.0010.
need: Write async and await, and have queried a table in psql
time: 40 min
out: A little program that looks things up, saves them and tells you why it couldn’t connect
where: signup-api
checked: 2026-12-30
---
## Explanation

The old city library doesn’t put its best books on the shelves. They’re out the back. You go up to a little window, write what you want on a slip and pass it through. Then you wait. After a bit a hand comes out with a book in it.

You’ve never been in there. You don’t know which row it was or which shelf. Writing slips and taking books is all you have to do.

A program asking a database for something does it through a window like that.

### Two programs, one on each side

Postgres is a program that’s always running, and your Node.js is another. There’s a line between them. One side writes some SQL and sends it over. The other side looks it up and sends back what it found.

That’s how `psql` does it too. The only thing that changes is who writes the slips. It was you, and now it’s your code.

Node.js doesn’t speak Postgres on its own, so you install an interpreter. The one most people use is just called `pg`.

### Connect, ask, hang up

For this one you need `pg` installed and a Postgres that’s running.

```js not-run
import pg from 'pg';

const db = new pg.Client();
await db.connect();
try {
  const { rows } = await db.query('SELECT id, title, price FROM books ORDER BY id');
  console.log(rows);
} finally {
  await db.end();
}
```

There’s no address in there, no database name and no password. `pg` goes and reads `PGHOST`, `PGDATABASE` and `PGPASSWORD` from the environment, the same names `psql` uses. So you can show the code to anyone, and when it moves to a server you only change the environment.

Every step has an `await`. Pass a slip through and the book doesn’t come out that second. Forget the `await` and what you’re holding is a receipt that says “still looking”. It isn’t a book.

The `end` at the bottom is hanging up. Leave it out and the program prints its result and then just sits there. The line’s still open, so it thinks you’ve got more to ask. Put it in `finally` and it hangs up even when something goes wrong in the middle.

### You get back a row of objects

`rows` is an array. Each row of the table is an object, and the column names are its keys.

```text
[ { id: '1', title: 'Knots for Every Boat', price: '42.00' } ]
```

If nothing matches you get an empty array, `[]`. It isn’t an error. So when you’re after just one, it’s up to you to check whether `rows[0]` is there.

Have another look at that line. `id` and `price` both have quotes round them.

### How the numbers turned into text

`id` is a `bigint` and `price` is a `numeric`, and both come back as text. That’s not laziness. It’s being careful.

When a number gets big enough, JavaScript can’t keep hold of it exactly.

```js
console.log(9007199254740993);
console.log(0.1 + 0.2);
```

It prints:

```text
9007199254740992
0.30000000000000004
```

The first one’s out by 1. The second has grown a tail. An ID that’s out by 1 is somebody else. Money with a tail won’t add up at the end of the month. Postgres has it exactly right, and `pg` doesn’t want to be the one who loses it. So it hands it over as text and lets you decide.

Here’s how the common ones arrive.

| In Postgres | In JavaScript |
|---|---|
| `integer` | a number |
| `text` | text |
| `boolean` | `true` or `false` |
| `bigint`, `count(*)` | text |
| `numeric` | text |
| `timestamptz` | a `Date` |

If you’re not watching, this happens.

```js
const price = '42.00';
console.log(price + 8);
console.log(Number(price) + 8);
```

It prints:

```text
42.008
50
```

No error. The book costs forty-two dollars and eight tenths of a cent.

IDs you only compare and send back, so they can stay as text. When there’s sums to do with a price, you can do them in SQL and fetch the answer. If the amounts are small, `Number()` is fine too. `count(*)` can be written `count(*)::int`, and then it comes back as a number.

### Leave a gap when you save

When you save something, the values don’t go in the SQL. You leave a gap and send them along separately.

```js not-run
const made = await db.query(
  'INSERT INTO books (title, price) VALUES ($1, $2) RETURNING id',
  ['Soup Without Fuss', 28],
);
```

`$1` and `$2` match the array after them, in order. Why you can’t just stick the values in has a topic to itself, coming up. For now, get into the habit. SQL has `$1` in it, never a plus sign.

`RETURNING id` has it bring the new ID back on the way out, so you don’t have to go and ask what number that last one got.

### When it won’t connect

The first time you try, it probably won’t. The error looks long, but you only need its `code`.

| `code` | What it means |
|---|---|
| `ECONNREFUSED` | It found the computer, but nobody answered on that port. Postgres isn’t running, or the port’s wrong |
| `ENOTFOUND` | There’s no such computer. The name’s wrong |
| `28P01` | Wrong password |
| `3D000` | There’s no database by that name |

There’s an odd one as well, `client password must be a string`. It means the password’s empty. Most likely you’re in a new terminal and the environment variables didn’t come with you.

In Python the usual one is `psycopg`. It connects, asks and hangs up the same way, and writes its gaps as `%s`. It gives you a `numeric` as a `Decimal`, so you needn’t worry about doing sums with money.

### One call at a time suits a small script

For a little program like this one, connecting, asking and hanging up is just right. A website’s back end can’t work that way. If every visitor needs a new line put in, it’s slow, and you’ll run out of lines. For that there’s a connection pool. It comes with `pg`, and it has its own topic.

## Topic · Connect and query from Node.js

### Before we start

1. You've queried a table in `psql`. Now a program has to do it. What's the least it needs to know, do you think?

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
psql -c 'CREATE SCHEMA practice_conn'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_conn` in the files below to match. Everything you make or drop from here on is inside this drawer.

Make two files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`conn.sql`:

```sql
SET search_path TO practice_conn; -- everything below stays in this drawer
DROP TABLE IF EXISTS conn_signups, conn_courses;

CREATE TABLE conn_courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  price numeric(8, 2) NOT NULL,
  seats integer NOT NULL,
  starts_at timestamptz NOT NULL
);

CREATE TABLE conn_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES conn_courses (id),
  student text NOT NULL
);

INSERT INTO conn_courses (name, price, seats, starts_at) VALUES
  ('English', 80.00, 12, '2027-02-06 10:00+11'),
  ('Maths', 95.50, 8, '2027-02-06 14:00+11'),
  ('Coding', 120.00, 10, '2027-02-07 10:00+11');
```

`conn.js`:

```js
import pg from 'pg';

const db = new pg.Client({ options: '-c search_path=practice_conn' });
await db.connect();

const result = await db.query('SELECT version()');
console.log(result.rows);
```

Run `psql -f conn.sql` to make the tables. You can run it again whenever you want to go back to the start, and it only throws out those two tables in `practice_conn`. Then run `node conn.js`. Once you see the result it won't stop by itself, so press Ctrl and C.

### Quick checks

1. (Step 1) `const result = db.query(…)`, with the `await` left out. What do you see when you print `result.rows`?
2. (Step 2) `count(*)` comes back as `'10'`. Compare it with `'9'`. Which is bigger?
3. (Step 4) You move to another server and the error is `ENOTFOUND`. Will changing the password help?

### Goals

- Connect with `pg`, ask and hang up, with no password in the code.
- Know which types come back as text, and deal with them before doing sums.
- Save a row with `$1` and bring back its new ID, and use the `code` to find out why it won't connect.

### Leave out

Connection pools, why injection happens (that's the next topic), ORMs and where this goes in Express.

### References

<https://node-postgres.com/>
<https://node-postgres.com/features/queries>
<https://node-postgres.com/features/types>
<https://www.postgresql.org/docs/current/errcodes-appendix.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `conn.js` and watch it sit there. Add `try` and `finally`, and hang up | It shows the version and then finishes by itself, with no Ctrl and C |
| 2 | Change it to fetch the three courses and print the first one. Use `typeof` to see what each of the five columns is. Add 10 to the price of English | First I see `80.0010`, and after the fix `90`. I can say which columns come back as text, and `starts_at` is a `Date` |
| 3 | Take a name from the command line and sign it up for English with `$1` and `$2`. Print the new ID. Then look up a course that doesn't exist | `node conn.js Priya` prints an ID, and `psql` shows the row in `practice_conn.conn_signups`. The missing course comes back empty and the program doesn't crash |
| 4 | Get one thing wrong at a time. Call the database `nope`, then use port `5999` | The two codes are `3D000` and `ECONNREFUSED`, and I can say what to check for each. The mistake is only in that one command, so the next run works again |

### Tutor notes and answer key (for the AI only)

The password stays in my own terminal. Don't ask me to paste the output of `env` or `echo $PGPASSWORD`.

**Step 1**

Hints in order: everything after `connect` goes inside `try { … }`, then `finally { await db.end(); }`. The file uses `import`, so `await` works at the top level.

Ask before moving on: If the query itself has a mistake in it, does the part in `finally` still run?

Listen for: Yes. So the line's hung up even after an error, and the program doesn't hang.

**Step 2**

Have me guess what `rows[0].price + 10` gives before I run it. The five columns are `id` text, `name` text, `price` text, `seats` a number and `starts_at` a `Date`. `typeof` calls that one `object`, so check with `instanceof Date`. JavaScript may not hold a `bigint` or a `numeric` exactly, so `pg` gives them as text, just as they are. `starts_at` prints as `2027-02-05T23:00:00.000Z`. It's the same moment as the `2027-02-06 10:00+11` that went in, only in UTC.

Ask before moving on: Is `rows[0].id === 1` true?

Listen for: No, because one side is the text `'1'`. Compare text with text, or turn both into numbers.

**Step 3**

The name comes from `process.argv[2]`. For the missing course, use `SELECT … WHERE id = $1` with `[9]` and look at `rows[0]`. Hints in order: put the values in the array in order. With `RETURNING id`, the ID is in `rows[0].id`. When there's nothing, `rows` is `[]` and `rows[0]` is `undefined`. Signing somebody up for course 9 gives `23503`. The foreign key won't allow it, which is the database helping. Mention it only if I run into it.

Ask before moving on: Without `RETURNING`, could I save it and then look up the highest ID?

Listen for: It's not safe. If two people save at the same time, the highest may be somebody else's.

**Step 4**

Change it only at the front of the one command, `PGDATABASE=nope node conn.js` and `PGPORT=5999 node conn.js`. Nothing else is affected. On Docker or Windows I can also try `PGPASSWORD=wrong node conn.js`, which gives `28P01`. Postgres.app on a Mac doesn't check a password by default, so that one won't show up there, and that's normal.

Ask before moving on: A colleague says the code works fine for them, and for me it's `3D000`. What's different?

Listen for: The code's the same and the environment isn't. They have that database. Check the environment variables first, then whether the database was ever created.

### Quick check answers (for the AI only)

1. `undefined`. You're still holding the receipt that says “still looking”, and there are no `rows` on it.
2. `'9'`. They're both text, so they're compared from the first character. Turn them into numbers first.
3. No, it hasn't even found the computer. See whether `PGHOST` is right.

### Common mistakes (for the AI only)

- Putting the whole `postgres://user:password@…` string in the code and committing it. It belongs in the environment.
- Forgetting `await` and printing `Promise { <pending> }`.
- `import { Client } from 'pg'` gives an error with an older `pg`. `import pg from 'pg'` and then `pg.Client` works in both.
- Connecting to the database from front-end code. Anyone can read what's in the browser, so there has to be a back end in between.

### Explain it back

A colleague adds two prices together and gets `80.0095.50`. What do you tell them? And why does my count come back as a string?

For the AI only: `numeric` comes back as text, so the plus sign joins the two. Add them up with `sum` in the SQL, or turn them into numbers first. COUNT returns a bigint, and JavaScript numbers can't hold every bigint exactly, so the driver gives you a string. If it's small, you can cast it to int in the query.

### Next

Parameterised queries keep injection out. What does that `$1` actually do?
