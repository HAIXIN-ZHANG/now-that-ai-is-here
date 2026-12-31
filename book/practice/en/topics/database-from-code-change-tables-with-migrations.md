---
name: Change tables with migrations
line: “It works on my computer.” It would. That’s the only one with the column.
need: Know what a transaction is, and have connected to Postgres from Node.js
time: 55 min
out: A record of table changes that runs the same for everyone, and a column renamed without stopping
where: signup-api
checked: 2026-12-30
---
## Explanation

Open the switchboard in an old house and there’s often a card stuck inside the door. March 2014, new circuit for the kitchen. July 2018, heavier cable for the air conditioner. A date and a signature.

When the next electrician comes, they read the card before they touch anything. If there isn’t one, they have to knock a hole in the wall and look.

The tables in a database got to where they are one change at a time as well.

### Changing it by hand is quick

You’re about to go live and you notice the members table has no email column. You open `psql`, type one `ALTER TABLE`, and it’s done. Two seconds. That’s the statement for changing a table that already has data in it, to add a column, say. The rows that were there stay, and the new box starts out empty.

The next day a colleague pulls your code and runs it. `column "email" does not exist`. Oh, you say, I added a column. So they type it in too, and type `e_mail`.

A month later it’s time for the next release. Did that column ever get added to the live one? What about the one for testing? Nobody can say.

Code has Git. It knows who changed which line and when. Tables have nothing like that.

### One file for each change

A migration is that card. You don’t type the change straight in. You write it in a file, number the files in order and commit them with the code.

```text
migrations/
  001_create_readers.sql
  002_add_email.sql
  003_add_card_number.sql
```

Then there’s a little program that runs them. It keeps a table in the database of which ones it’s already run. Each time, it has a look, runs only the ones it hasn’t, in order, and notes them down.

What it does fits in a few lines.

```js
const files = ['001_create_readers.sql', '002_add_email.sql', '003_add_card_number.sql'];
const history = { mine: ['001_create_readers.sql', '002_add_email.sql'], teammate: [] };

for (const [who, done] of Object.entries(history)) {
  console.log(who, files.filter((file) => !done.includes(file)).length + ' to run');
}
```

It prints:

```text
mine 1 to run
teammate 3 to run
```

The two of them are missing different things. They run the same command and end up with the same tables. Somebody new, the database for testing, the live one, it’s that one command for all of them.

On a real project you don’t write this program yourself. Most ORMs bring one along, and in Python it’s usually Alembic. They all do the same job.

### Once it’s run, leave it alone

002 has already run on your colleague’s computer when you spot a typo in it. So you go back and fix 002. You rebuild your own database and it’s right. Theirs has a note that 002’s been done, so it won’t run again, and it’s still wrong. From then on the two are different, and nobody can see it.

So here’s the rule. A file that’s been run doesn’t change. If something needs fixing, write 004. Nobody goes over the old lines on the card. You add another one underneath.

### When it breaks in the middle

There are two statements in a file. The first works and the second doesn’t. Now the table’s stopped halfway, not the old one and not the new one.

Postgres has something very good here. You can change tables inside a transaction. `BEGIN`, run them all together, note that it’s been done, `COMMIT`. If it breaks anywhere in there, the whole lot goes back as if you’d never been.

A few statements aren’t allowed in a transaction, `CREATE INDEX CONCURRENTLY` for one. Any good tool has a way to mark those separately. And other databases may not do this at all, so if you change to one, look it up again.

### A table with data in it is another animal

You can do what you like to an empty table. Take one with ten thousand members in it and add a column that can’t be empty, and you’ll be refused. What’s supposed to go in that box for those ten thousand people? The database won’t make something up for you.

So you go in steps. Add the column and let it be empty. Fill it in for the people who were already there. Then say it can’t be empty from now on.

On your own computer there are usually about three rows, so you’d never see this coming. That’s why a migration should first run against some decent data, and only then go anywhere near the live one.

### Renaming is the hard one

You want `phone` to be called `mobile`. That’s one line.

```sql
ALTER TABLE readers RENAME COLUMN phone TO mobile;
```

The moment it’s done, the version of the program that’s still running asks for `phone` in every query, and all of it breaks. The new version isn’t up yet. So put the new program up first? That one asks for `mobile`, which isn’t in the table yet, and it breaks too.

You can’t swap the table and the program in the same instant. There’s always a little while when the old and the new are both about. If it’s an old app on people’s phones, that little while could be six months.

The way through is to do it in stages, where both can live with each one.

| Step | Table | Program |
|---|---|---|
| 1 | Add `mobile`, and `phone` stays | The old one runs as before |
| 2 | Copy the old data across | The new one goes up. It writes to both columns, reads `mobile`, and reads `phone` if that’s empty |
| 3 | Fill in any that got missed in between | Once you’re sure there’s no old version left, write only to `mobile` |
| 4 | Drop `phone` | |

First you add, then you move things over, and only at the end do you take the old one down. It’s called expand and contract.

It’s slower, and it takes several releases. What you get for that is a way back from any step that goes wrong. Except the last. Drop a column and what was in it really is gone. So that one goes at the end, a few days later, with a backup made.

Sometimes you might ask yourself whether the new name’s worth all this. Plenty of projects have a few columns with names nobody likes. Nobody ever changed them, and everyone’s got used to it.

### When to run it

Usually when you release, before you swap the program, and it’s the release pipeline that runs it, once. Don’t have every copy of the back end run its own when it starts. Several start together and they’ll be fighting over it. If you really have to do it that way, use a lock, so that one runs and the rest wait.

With a big live table there’s one more thing to think about. Some changes lock the entire table, and how long depends on how big it is. Nobody else can even read it in the meantime. Before you start, look up which lock that statement takes.

## Topic · Change tables with migrations

### Before we start

1. In your project now, how do the tables get changed? When somebody else takes the code, how do they know what to change?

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
psql -c 'CREATE SCHEMA practice_move'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_move` in the files below to match. Everything you make or drop from here on is inside this drawer.

Make a small folder called `move` inside `signup-api`. If there's already one, use another name. All of today's files go in it, and it has another folder inside called `migrations`.

`move/migrations/001_create_members.sql`:

```sql
CREATE TABLE move_members (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL
);
INSERT INTO move_members (name, phone) VALUES ('Lin', '0400 000 001'), ('Priya', '0400 000 002');
```

`move/migrate.js`, the little program that runs migrations:

```js
import { readdirSync, readFileSync } from 'node:fs';
import pg from 'pg';

// Say which database every time, after the command: node migrate.js name
const wanted = process.argv[2];
if (!wanted) throw new Error('Add the name of the database');

const db = new pg.Client({ database: wanted, options: '-c search_path=practice_move' });
await db.connect();
try {
  // Ask this line who it's connected to. Only start if the database and the drawer are both right.
  const { rows: [here] } = await db.query('SELECT current_database() AS name, current_schema() AS box');
  if (here.name !== wanted || here.box !== 'practice_move') throw new Error('Wanted practice_move in ' + wanted + ', but this is ' + here.name + ' and the drawer is ' + here.box + '. Not running');
  // Only one person at a time. Anyone else waits here.
  await db.query('SELECT pg_advisory_lock(20270101)');
  await db.query('CREATE TABLE IF NOT EXISTS move_history (name text PRIMARY KEY, ran_at timestamptz NOT NULL DEFAULT now())');
  const { rows } = await db.query('SELECT name FROM move_history');
  const done = new Set(rows.map((row) => row.name));
  for (const name of readdirSync('migrations').filter((file) => file.endsWith('.sql')).sort()) {
    if (done.has(name)) continue;
    await db.query('BEGIN');
    try {
      await db.query(readFileSync('migrations/' + name, 'utf8'));
      await db.query('INSERT INTO move_history (name) VALUES ($1)', [name]);
      await db.query('COMMIT');
      console.log('Ran ' + name);
    } catch (error) {
      await db.query('ROLLBACK');
      throw new Error(name + ' failed and was rolled back: ' + error.message);
    }
  }
  console.log('Up to date: ' + here.name);
} finally {
  await db.end();
}
```

`move/old-app.js` pretends to be the version that hasn't been updated yet:

```js
import pg from 'pg';

// Pretend this is the version that hasn't been updated. It only knows name and phone.
const db = new pg.Client({ options: '-c search_path=practice_move' });
await db.connect();
try {
  await db.query('INSERT INTO move_members (name, phone) VALUES ($1, $2)', ['Newcomer', '0400 000 009']);
  const { rows } = await db.query('SELECT name, phone FROM move_members ORDER BY id');
  console.table(rows);
} catch (error) {
  console.log('The old version broke: ' + error.message);
} finally {
  await db.end();
}
```

Run `cd move`, then make “a colleague's database” with `createdb signup_teammate`. If it says there's one already, don't use it and don't delete it. Make one with another name and use that name below. Your colleague needs the drawer too, `psql -d signup_teammate -c 'CREATE SCHEMA practice_move'`.

Write down the names of the two databases, and which of them you made today. At the end, that's the only one you delete. To run the migrations, type `node migrate.js` with one of the two after it.

Today you only touch these two databases on your own computer. If you want to start over, first check that `psql -c '\dt practice_move.*'` shows only `move_members` and `move_history`, then drop those two. Put `practice_move.` in front of each name.

### Quick checks

1. (Step 1) A colleague makes a new, empty database that should match yours. There are three migration files by now. Which one do they start from?
2. (Step 3) A file has three statements, in one transaction with the note that says it's been run. The third gives an error. Is the note there?
3. (Step 4) The old data's been copied to `mobile`, and the new program's in place. Why copy once more before you drop `phone`?

### Goals

- Write table changes as files in order that run the same for everyone, and do no harm the second time.
- Add a column that can't be empty to a table with data in it, and go back if it fails.
- Rename a column in several steps, with the old version and the new one both still running.

### Leave out

How to use any particular migration tool, changing tables with millions of rows, running migrations automatically on release, and scripts for going backwards.

### References

<https://www.postgresql.org/docs/current/sql-altertable.html>
<https://www.postgresql.org/docs/current/explicit-locking.html>
<https://orm.drizzle.team/docs/migrations>
<https://alembic.sqlalchemy.org/en/latest/tutorial.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `migrate.js` once on each database. Then, only in your own, add `email` by hand in `psql`. Look for `email` in your colleague's, then take the hand-made column off again | The two start the same and are different after the change by hand. Your colleague's says `column "email" does not exist` |
| 2 | Write the `email` change as `002_add_email.sql` and run it once on each, then once more on your own | Both have it. The extra run did nothing. `move_history` has two rows in each |
| 3 | Write `003_add_joined.sql`, for a `joined` column that's a date and can't be empty. First write it straight out and watch it fail. Then change it to add, fill in, forbid empty, and make today the default | The failure said which file, and the `joined` column isn't there at all. After the change it runs, and `node old-app.js` still works |
| 4 | First try a straight rename. Change `phone` to `mobile` in `psql`, run `old-app.js`, then change it back. Then write `004`, which adds `mobile` and copies the old data over. Run `old-app.js` again and look at the table | The straight rename breaks the old version. With `004` it still works, but in the row it has just added, `mobile` is empty |
| 5 | Write `005`. Fill in the empty ones, don't let `mobile` be empty, and drop `phone`. Try the old version once more, then bring your colleague's database up to date in one go | The old version breaks, and I can say why this step has to wait until there isn't one. Your colleague's runs all three in one go, and the two match |

### Tutor notes and answer key (for the AI only)

The name after `migrate.js` has to be one of the two I wrote down. The ones below are the defaults. If I chose others, use mine.

**Step 1**

By hand it's `psql -c 'ALTER TABLE practice_move.move_members ADD COLUMN email text'`, and to take it off, end with `DROP COLUMN email`. In `psql`, put `practice_move.` in front of table names. The migration files don't need it, because `migrate.js` has already said which drawer. To look in the colleague's, `psql -d signup_teammate -c 'SELECT email FROM practice_move.move_members'`. Have me read through `migrate.js` and say how it decides which files to run.

Ask before moving on: What happens in step 2 if I forget to take off the column I added by hand?

Listen for: Mine says `column "email" already exists`, and my colleague's is fine. That's the trouble with changing things by hand.

**Step 2**

There's one line in the file, `ALTER TABLE move_members ADD COLUMN email text;`. The file name decides the order, which is why it starts with zeros. The file's committed along with the code.

Ask before moving on: I find a typo in 002. Can I change 002?

Listen for: If it's only run on my computer and nobody else has it, I can start over. Once somebody else has run it, no, so I write a new one.

**Step 3**

Straight out, it's `ADD COLUMN joined date;` and then `ALTER COLUMN joined SET NOT NULL;`, which says `contains null values`. The version that works has four parts: add the column, `UPDATE move_members SET joined = '2026-12-01';`, `SET NOT NULL`, and `SET DEFAULT current_date`. The 003 that failed isn't in `move_history`, so I can edit that file. The first statement had worked. The second failed and everything went back, because they're in one transaction. When the older members really joined is something you'd go and ask, not make up. It's only fixed here because this is practice.

Ask before moving on: What would happen to the old version without a default?

Listen for: It doesn't know about `joined`, so it saves a row without one, and that fails because it can't be empty.

**Step 4**

The straight rename is `psql -c 'ALTER TABLE practice_move.move_members RENAME COLUMN phone TO mobile'`, and to change it back, `… RENAME COLUMN mobile TO phone`. If I don't change it back, 004 fails. 004 is `ADD COLUMN mobile text;` and `UPDATE move_members SET mobile = phone;`. The old version is still writing `phone` and knows nothing about `mobile`, so for anyone who arrives in the meantime `mobile` is empty. On a real project this is when you'd put up the new version that writes both.

Ask before moving on: Why not say in 004 that `mobile` can't be empty?

Listen for: The old version would fail as soon as it saved. Wait until there's no old version left.

**Step 5**

005 has three parts: `UPDATE move_members SET mobile = phone WHERE mobile IS NULL;`, `ALTER COLUMN mobile SET NOT NULL` and `DROP COLUMN phone`. For the colleague's, `node migrate.js signup_teammate` runs 003, 004 and 005. One more thing to try is running `migrate.js` from two terminals at the same time against a new database that has `practice_move` in it. Only one of them really runs and the other waits, which is what `pg_advisory_lock` is for. Skip it if there's no time.

Ask before moving on: 005 has run, and then the new version turns out to have a fault. Can I go back to the old one?

Listen for: No, `phone` is gone. That's why the step that throws something out comes last, a few days later, with a backup first.

To tidy up, have me find the names I wrote down at the start. Only the one I made today with `createdb` may be deleted, and that's the name that goes after `dropdb`. If I didn't write it down or can't be sure, leave it.

### Quick check answers (for the AI only)

1. The first, and then all of them in order. The new database has no note of any.
2. No, it went back with the rest. Once it's fixed, the file runs again from its first statement.
3. Between the copy and the end of the swap, the old program was still writing only `phone`. Those rows have an empty `mobile`.

### Common mistakes (for the AI only)

- Letting an ORM change the tables to match the code each time the program starts. It's handy for practice, and in production it may quietly drop a column.
- Changing a file that's already been run.
- Seven things in one file, so when it breaks you don't know which.
- Running a migration a tool drafted without reading it. To the tool, a rename often looks like dropping one column and adding another.

### Explain it back

A colleague says “It's only a column name. I'll just run a `RENAME` during the release.” What do you say? And how would you rename a column without downtime?

For the AI only: The program and the table don't change at the same moment, and in between, everything the old version does gives an error. Add the new column, write to both, and remove the old one once everything's moved. For something really small that can be off for a few minutes, you could also agree on a time and just change it. I'd add the new column first and copy the data over. Then I'd deploy code that writes to both columns and reads from the new one. Once nothing uses the old column, I'd drop it in a later migration.

### Next

N+1 queries. The tables are right and so is the code, and one page asks the database two hundred times.
