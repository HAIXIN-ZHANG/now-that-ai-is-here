---
name: Parameterised queries keep injection out
line: Anyone called O’Brien can never find themselves.
need: Have queried Postgres from Node.js, and write WHERE and ORDER BY
time: 40 min
out: A search nobody can break, whatever they type
where: signup-api
checked: 2026-12-30
---
## Explanation

There are a lot of O’Briens about, and that little mark in the middle has been in the family a good while.

Filling in forms online with it can be a trial. One site says the name contains illegal characters. Another goes completely white when you press the button. A third is very polite. Something went wrong at our end, please try again later.

Later, they’re still called O’Brien.

### One little mark ends the sentence

In SQL, a piece of text has a single quote at each end. The quick way to get a name in there is with a plus sign.

```js
const find = (name) => "SELECT * FROM guests WHERE name = '" + name + "'";
console.log(find('Murphy'));
console.log(find("O'Brien"));
```

It prints:

```text
SELECT * FROM guests WHERE name = 'Murphy'
SELECT * FROM guests WHERE name = 'O'Brien'
```

In the second one, the database gets as far as `'O'` and thinks the name’s over. Then there’s a `Brien'` it can’t make head or tail of, and it gives up.

This guest meant no harm. But they’ve shown you something. **What they type can change your SQL.** If theirs can, so can anybody’s. Give it to someone who knows SQL, and what comes after the quote won’t be half a surname.

So injection and O’Brien are the same fault. Fix one and you’ve fixed the other.

### Hand over the form and the answers separately

The way out is not to join them up. Leave a gap in the SQL and send the value along on its own.

```js not-run
await db.query('SELECT * FROM guests WHERE name = $1', ["O'Brien"]);
```

It looks like another way of writing the same thing, but the two go by different roads. The database gets the SQL with `$1` in it first. It reads that, understands it and settles it. Look in `guests` for rows where `name` equals some value. By now the sentence is finished and all its punctuation’s in place. Only then does the value turn up, and the gap is the one place it can go.

If there’s a quote in it, or a semicolon, or an entire `DROP TABLE`, it’s still only a name. The database will go and look, in all seriousness, for a guest who’s called that. There isn’t one.

This is a parameterised query. It doesn’t swap the bad characters for you. It makes it so there’s no such thing as a bad character.

### One string, two jobs

Joined-up SQL is a bit more dangerous than it looks. When you give `pg` SQL with no parameters, there can be several statements in it with semicolons between them. It’ll run every one.

So somebody can type a semicolon in your search box, then a line that drops a table, and the table really goes. With parameters it’s only ever one statement at a time. Any more and you get an error.

### A gap takes a value, not a name

People trip here when they’re starting out. You want users to choose how the list is sorted, so you write this.

```js not-run
await db.query('SELECT name FROM guests ORDER BY $1', ['age']);
```

There’s no error, and it doesn’t work either. The order hasn’t changed a bit. Here `$1` is a value. It’s the three letters “age”, not the column called `age`. Every row gets sorted by the same word, which is as good as not sorting at all.

Table names, column names, `ASC` and `DESC` are the bones of the sentence, and a parameter can’t stand in for them. If people get to choose, write your own list for them to choose from.

```js
const sorts = { name: 'name ASC', newest: 'visited_at DESC' };
const pick = (asked) => (Object.hasOwn(sorts, asked) ? sorts[asked] : sorts.name);
console.log(pick('newest'));
console.log(pick('name; DROP TABLE guests'));
```

It prints:

```text
visited_at DESC
name ASC
```

All that ever goes into the SQL is words you wrote in the code yourself. The user’s only picking from what you put on the menu.

### Looking for several at once

Say you want the three guests with IDs 3, 8 and 15. You can’t push an array into `IN ($1)`, because it only takes one value.

In Postgres you write `= ANY($1)`. That’s one gap, and the whole array goes in it.

```js not-run
await db.query('SELECT name FROM guests WHERE id = ANY($1)', [[3, 8, 15]]);
```

See the two pairs of square brackets. The outer pair is all the parameters, and the inner pair is this one array. An empty array’s fine too. It finds nobody and doesn’t complain.

### What it stops and what it doesn’t

Parameters stop a value from turning into SQL. They don’t look after anything else.

- **A `%` in a search.** `LIKE` reads `%` as “anything at all”. Somebody searches for `%` and everyone still comes up. That isn’t injection, it’s how the search works, and you decide whether you mind.
- **Whether they may see it.** The ID’s filled in perfectly well, but the record isn’t theirs. They’ll get it all the same. That’s a matter of permissions.
- **ORMs.** Mostly an ORM uses parameters for you. But it leaves a door open for raw SQL, and if you join strings together in there, it leaks just the same.

Over in FastAPI there’s `psycopg`, with `%s` for the gap and the values after it in a tuple. Never build it with an f-string. It looks tidier, and it’s a plus sign in a nicer shirt.

One more thing to fall back on. Give the account your site uses only the permissions it needs. Reading and changing, yes. Dropping tables, no. If something does get through one day, there’s less it can wreck.

### Finding the old ones

When you take over an old project, search for `query(` and `execute(` and look inside the brackets for a plus sign or a `${`. They aren’t all dangerous. But for every one, you should be able to say who wrote the words that go in.

As for that O’Brien, I hear they book restaurants under Obrien now. It wasn’t their idea. Last time they got to the door and there was no such person.

## Topic · Parameterised queries keep injection out

### Before we start

1. Have you ever seen a site that won't allow some symbol in a name? Why do you think it won't?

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
psql -c 'CREATE SCHEMA practice_safe'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_safe` in the files below to match. Everything you make or drop from here on is inside this drawer.

Make two files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`safe.sql`:

```sql
SET search_path TO practice_safe; -- everything below stays in this drawer
DROP TABLE IF EXISTS safe_students;

CREATE TABLE safe_students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  joined date NOT NULL
);

INSERT INTO safe_students (name, phone, joined) VALUES
  ('Lin', '0400 000 001', '2026-11-03'),
  ('Priya', '0400 000 002', '2026-10-12'),
  ('O''Brien', '0400 000 003', '2026-12-01');
```

`find.js`:

```js
import pg from 'pg';

// How to use it: node find.js Lin
const name = process.argv[2] ?? 'Lin';
const sort = process.argv[3] ?? 'id';

const db = new pg.Client({ options: '-c search_path=practice_safe' });
await db.connect();
try {
  const sql = "SELECT id, name, phone, joined::text FROM safe_students WHERE name = '" + name + "' ORDER BY " + sort;
  console.log(sql);
  const { rows } = await db.query(sql);
  console.table(rows);
} catch (error) {
  console.log('Something went wrong: ' + error.message);
} finally {
  await db.end();
}
```

Run `psql -f safe.sql` to make the table, and again whenever the table's been wrecked. Then run `node find.js Lin`. The word after the name is what to sort by, as in `node find.js Lin joined`.

Only try this on your own database here. Trying it on somebody else's site may be against the law, even if nothing breaks.

### Quick checks

1. (Step 1) You take every single quote out of what people type, and then join it on. Can `O'Brien` find their own name?
2. (Step 2) It's `WHERE name = $1`, and the value is `Lin' OR '1'='1`. Does everybody come up?
3. (Step 3) Can you write `ORDER BY price $1` and give it `DESC`?

### Goals

- Send every value as a parameter, and say why that keeps injection out.
- Choose column names and sort order from my own list.
- Find several at once with `= ANY($1)`.

### Leave out

XSS and CSRF (a later topic covers them with injection), how to divide up a database account's permissions, and whether prepared statements are faster.

### References

<https://node-postgres.com/features/queries>
<https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html>
<https://www.postgresql.org/docs/current/functions-comparisons.html>
<https://www.postgresql.org/docs/current/protocol-flow.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Search for `Lin`, then `O'Brien`, then `x' OR true --`, and look at the SQL it prints each time | The second gives an error and the third lists all three phone numbers. In the printed SQL I can point to where the name ends and where it starts being SQL |
| 2 | Search for `x'; DROP TABLE safe_students; --` and then for Lin again. Rebuild the table and change the name to use `$1` | Before the change the table really is gone. After it, none of the four gives an error. `O'Brien` finds themselves, and the last two find nobody |
| 3 | First try making the sort order `$2` as well. Then use your own list, which only allows `joined` and `name` | When it lists everyone, `$2` leaves the order as it was. With the list, `joined` gives Priya, Lin, O'Brien. Anything else sorts by ID |
| 4 | Add a `findByIds(ids)` and find numbers 1 and 3 together. Then give it an empty array | I get Lin and O'Brien. The empty array finds nobody and gives no error. Nowhere in the file does a plus sign put a user's words into the SQL |

To see the order in step 3, take the `WHERE` part out for now and list everybody.

### Tutor notes and answer key (for the AI only)

**Step 1**

There's a single quote in the text, so wrap it in double quotes, `node find.js "O'Brien"` and `node find.js "x' OR true --"`. Everything after `--` is a comment, which hides the leftover quote and the `ORDER BY`.

Ask before moving on: Couldn't I just swap each single quote for two?

Listen for: That fixes this one, but I'd have to remember it everywhere, and one miss is enough. Numbers have no quotes round them, and you don't need a quote to inject there.

**Step 2**

First look at the connection line in `find.js`. It says `search_path=practice_safe`, so the table that goes is the practice one, and `psql -f safe.sql` brings it back. When the table's dropped, the terminal prints `undefined`. Several statements ran at once, so `pg` gives back an array of results instead of one. Hints in order: write `WHERE name = $1` in the SQL, with no quotes. `db.query(sql, [name])`. The sort is still joined on at this point, and that's the next step. The SQL arrives first and is understood, and only then does the value come, so it can only sit in its gap. With parameters, only one statement is allowed at a time as well.

Ask before moving on: Do I need quotes on each side of `$1`?

Listen for: No. With them it's just the two characters `'$1'`.

**Step 3**

`ORDER BY $2` gives no error, and that's what fools people. It sorts by the word “joined”, which is the same for every row, so nothing's sorted. Hints in order: `const sorts = { joined: 'joined', name: 'name' };`. `Object.hasOwn(sorts, sort) ? sorts[sort] : 'id'`. Joining it on is fine here, because the words going in are my own.

Ask before moving on: What if I take the semicolons and spaces out of whatever the user sends, and then join it on?

Listen for: No. You can name another column or write an expression without a semicolon, and the order gives away things they shouldn't see. Only what's on the list.

**Step 4**

Hints in order: `WHERE id = ANY($1)`. The parameter is `[ids]`, two layers. `IN ($1)` gives `22P02`, saying that whole string isn't a `bigint`. Let me see that first if I like.

Ask before moving on: The IDs come from the command line. What happens if somebody types `abc`?

Listen for: The database gives `22P02`. It isn't injection. For a web page, check it first and answer 400.

### Quick check answers (for the AI only)

1. No, they've become `OBrien`. And where there are no quotes in the SQL, around an ID for example, people can still add whatever they like.
2. No, nobody does. The whole thing's taken as one name, and nobody's called that.
3. No, it's a syntax error. `DESC` is one of the bones of the sentence too. Choose it from a list you wrote yourself.

### Common mistakes (for the AI only)

- Joining with backticks and `${name}`, and thinking that's different from a plus sign.
- Using parameters for the values while the table name comes from the URL.
- Filtering out “dangerous words” and then joining, which also locks out somebody whose name is Drop.
- Sending the database's own error message to the front end, which tells people what the tables look like.

### Explain it back

A colleague says “Only people in the company use this endpoint, so joining the string is fine.” What do you say? And how do parameterised queries prevent SQL injection?

For the AI only: There are O'Briens in the company too, and it'll break for them just the same. Endpoints get moved and accounts get leaked, and a parameter costs nothing extra to type. The SQL and the values are sent separately. The database reads the query first, so a value can never change what the query does. It's only ever treated as data.

### Next

Connection pools. One person turns up and you run a line. What about a hundred?
