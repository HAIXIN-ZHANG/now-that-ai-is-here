---
name: Connection pools
line: The database says it’s full. Would everyone after the hundredth please go home.
need: Have queried Postgres from Node.js, and written some Express
time: 50 min
out: A back end that keeps its head when the crowd turns up
where: signup-api
checked: 2026-12-30
---
## Explanation

There are ten checkouts at the supermarket. Suppose they did it another way. Every time a customer’s ready to pay, they build a new checkout, run a cable to it, set up the scanner and hire somebody to sit there. One customer pays. Then they take it all down again.

On a quiet day it’s only slow. By Saturday afternoon there’s nowhere left to put them.

Real supermarkets don’t do that, of course. There are so many checkouts and they stay open. People queue, one leaves and the next steps up.

### Getting a line costs more than asking the question

When a program connects to Postgres it says hello, gives its name and has its password checked. The other end starts a whole process just to look after it. When all that’s done, you get to ask your question.

The answer often takes less than a millisecond. Then you hang up, and the next person starts again from hello.

I measured it on my own computer, with the same quick query, 20 people at once, ten rounds. Connecting and hanging up each time took 152 milliseconds. Using a few lines that stayed open took 54. Both ends were on the one computer. With the database somewhere else, the gap would be wider.

### A hundred, and that’s it

Slow is the small problem. There’s a limit to how many Postgres will look after at once. It’s called `max_connections`, and it’s usually 100 unless somebody’s changed it.

Do it the first way again, with a slower query that takes 50 milliseconds, and 150 people at once. A third of them got a 500, and this was in the log.

```text
sorry, too many clients already
```

It’s very nice about it. But by then you may not be able to squeeze in yourself with `psql` to see what’s going on.

### A pool is a few lines that get passed around

A connection pool is those ten checkouts. A few lines stay open. If you need one, you borrow it, and when you’re done you give it back, and nobody hangs up. When they’re all out, the next person queues.

```js not-run
import pg from 'pg';

const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 3000 });

export async function findBook(id) {
  const { rows } = await pool.query('SELECT title FROM books WHERE id = $1', [id]);
  return rows[0];
}
```

`pool.query` does three things in one go. It borrows a line, asks and gives it back. Most of the time that’s all you need.

The whole program has one pool, right at the top of the file. Some people put `new pg.Pool()` inside a route, so everyone who turns up opens a pool of their own. That’s worse than what you started with.

`max` is the most lines it’ll have, and it’s 10 if you don’t say. `connectionTimeoutMillis` is how long anyone waits in the queue. Leave that out and they’ll wait for ever, with the page going round and round until morning. Put a number in, and when time’s up it says so.

### Bigger isn’t better

So why not have 500 lines, and nobody queues?

What does the work at the database end, when you get down to it, is a handful of CPUs and a disk. Let 500 queries in together and every one of them is slow. Keep 490 outside, and the 10 inside are done in no time, and everybody has their answer sooner.

Too small’s no good either, of course. I ran the same slow query through a pool, still with 150 people and ten rounds.

| | Failed | Total time |
|---|---|---|
| A new line each time | 500 of 1500 | 1.1 seconds |
| A pool of 10 | 0 | 8.3 seconds |
| A pool of 50 | 0 | 1.8 seconds |

The top row’s the fastest because a third of the people were turned away at the door. With 10 nobody was turned away, but everybody had a good long queue.

The slow query here is a pretend one. It only waits and doesn’t do any work, so 50 lines suit it very well. Real queries fight over the CPU, and more may not be faster. Start with 10, measure it, then change it.

There’s a sum you need to be able to do, too. The back end’s running in 4 copies and each has a pool of 30. That’s 120 lines, which is more than 100. Look at any one of them and there’s nothing wrong with it.

### If you borrow it, give it back

There’s one thing you can’t use `pool.query` for, and that’s a transaction. `BEGIN`, a change, another change and `COMMIT` all have to be said on the same line. `pool.query` borrows whichever one’s free, so the first part goes down this line and the second goes down that one.

For that you borrow a line yourself, and you give it back yourself.

```js not-run
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // use client for all of these, not pool
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

`release` is giving it back. Forget, and nobody can ever use that line again. Each time you forget, there’s one fewer. When all 10 are gone, everybody’s in the queue together, waiting for a checkout that’s never going to be free.

It’s a maddening kind of fault. It runs beautifully when it starts up and seizes half a day later. A restart puts it right. So everyone says the server must be a bit tired.

That’s why `release` goes in `finally`. Whatever happened, the line goes back.

### Lines go dead by themselves

A line nobody’s using can drop out. The database restarted, or the network blinked. When that happens the pool calls out an `error`. If nobody’s listening, Node.js stops the whole program. So add a `pool.on('error', …)`. Putting it in the log is enough, and the pool gets itself a new line.

Over in FastAPI, SQLAlchemy’s `engine` has a pool inside it, one for the whole program. Each request borrows a `Session`, through `with` or a dependency, and it goes back by itself at the end. `max_connections` is the same number there, and so is the sum.

Some back ends aren’t running all the time. A copy starts up when a request comes in and shuts down afterwards, like functions in the cloud. A pool in each copy isn’t much use then. You put a shared one in front of the database, and there’s software that does just that.

## Topic · Connection pools

### Before we start

1. Have you come across a site that's fine most days, and won't open as soon as there's a sale or tickets to grab? What do you think gives out first?

### Starting code

The files for this list go in the same `signup-api` folder as the Node.js and Express ones. Each topic adds its own files there and leaves the others alone. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one.

If you already have `signup-api`, go into it and run `npm install express pg`. Running it again does no harm. If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express pg
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Then have a look at `package.json`. `express` should start with 5, and `type` should be `module`. The code in this list all uses `import`. If your AI or an old tutorial gives you `require`, ask for `import` instead. The two don't mix.

Now bring in the database. It's the Postgres you installed in the SQL list. If you haven't got it yet, do “Install Postgres and connect” first. Run this in `signup-api`. If `signup-db` isn't next door, use the path to wherever you put it.

```bash
source ../signup-db/pg.sh
```

Then run `psql -Atc 'SELECT current_database()'`, and it tells you which database you're on. If it says `signup`, or the other name you chose back then, you're through. If it's any other name, stop. Today you'll be sending a crowd at it. The `pg` package reads environment variables such as `PGHOST` and `PGDATABASE` by itself, so there's no address in the code, and certainly no password. They only work in this terminal, so a new one needs `source` again.

If you took the Docker way, `pg.sh` only looks after the `psql` inside the container. Node.js is outside and has to be told separately. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, use that number for `PGPORT` below. Otherwise you may reach another Postgres on this computer, and if it has a database of the same name you can't tell them apart. Wherever you see `psql -f file.sql` later, type `psql < file.sql`.

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

If you chose another database name, change `signup` above to that too. The password stays in this terminal. When you finish today, run `unset PGPASSWORD` or close the terminal.

Make two files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`server.js` is a back end with two endpoints, and both connect afresh for everyone who turns up:

```js
import express from 'express';
import pg from 'pg';

async function query(sql) {
  const db = new pg.Client();
  await db.connect();
  const { rows } = await db.query(sql);
  await db.end();
  return rows;
}

const app = express();

app.get('/quick', async (req, res) => {
  res.json(await query('SELECT now()'));
});

// Pretend this is a query that takes 50 milliseconds.
app.get('/slow', async (req, res) => {
  res.json(await query('SELECT now(), pg_sleep(0.05)'));
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Open: http://127.0.0.1:3000/quick');
});
```

`load.js` pretends to be a lot of people arriving together:

```js
// How to use it: node load.js quick 20      20 people at once, ten rounds
const [path = 'quick', people = '20'] = process.argv.slice(2);
const answers = {};
const start = performance.now();
for (let round = 0; round < 10; round++) {
  await Promise.all(Array.from({ length: Number(people) }, async () => {
    const res = await fetch('http://127.0.0.1:3000/' + path);
    await res.arrayBuffer();
    answers[res.status] = (answers[res.status] ?? 0) + 1;
  }));
}
console.log(path, people + ' people, ten rounds', answers, Math.round(performance.now() - start) + ' ms');
```

You need two terminals, and `source` in both. One runs `node server.js`, and you have to stop and restart it yourself when you change the code. The other runs `node load.js quick 20`. There are no tables to make today.

Wait for the back end to say “Open” before you run `load.js`. If it says `EADDRINUSE`, some other program already has port 3000, and running this would send a few thousand requests at it. Find out whose it is first, or change the 3000 in both `server.js` and `load.js` to 3005.

Only do this to the database on your own computer. Never point `load.js` at one at work or one that's live.

### Quick checks

1. (Step 1) A little script runs by itself once a night, asks three questions and finishes. Does it need a pool?
2. (Step 2) With a pool, what happens to the 11th person?
3. (Step 4) `BEGIN`, `UPDATE` and `ROLLBACK` are all sent with `pool.query`. Is the change certain to be undone?

### Goals

- Have the whole back end share one pool, and know how to set `max` and how long to queue.
- Understand `too many clients`, and work out how many lines several copies of the back end add up to.
- Keep a transaction on one line, and always give the line back.

### Leave out

Changing Postgres's own settings, software such as PgBouncer, connecting from cloud functions, and transactions themselves (the SQL list has those).

### References

<https://node-postgres.com/features/pooling>
<https://node-postgres.com/apis/pool>
<https://node-postgres.com/features/transactions>
<https://www.postgresql.org/docs/current/runtime-config-connection.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `load.js quick 20` and `load.js slow 150`. Note the status codes and milliseconds each time, then look at the back end's terminal | The second has a lot of 500s, and the terminal has something like `too many clients already`. The numbers are written down |
| 2 | Change it to one `pg.Pool` for the whole program, with a `max` of 10 and giving up after 2 seconds. Both endpoints use `pool.query`. Run it all again | `quick 20` is faster. `slow 150` has no more 500s, but it's slow, and I can say where everyone's queuing |
| 3 | Try a `max` of 2, 10 and 50, running `slow 150` each time, and fill in a table. Then work out what happens with 4 copies of the back end live and 50 lines each | The table has three rows. The one for `2` has 500s again, with `timeout exceeded` in the log. I get 200 lines, which is over 100 |
| 4 | Add `/leak`. It borrows a line, asks one thing, doesn't give it back, and answers with `pool.totalCount` and `pool.idleCount`. Ask it 11 times in a row. Then change it so the line always goes back | Before the change, the 11th waits 2 seconds and gets a 500, and by then `/quick` doesn't work either. After it, 20 in a row are all 200 |

### Tutor notes and answer key (for the AI only)

**Step 1**

The numbers are different on every computer, so look at how many times bigger, not at the figures. For reference, in a container on one Mac `quick 20` took 152 milliseconds and `slow 150` failed 500 times out of 1500. If nothing fails at all, raise 150 to 300. On Windows or with another kind of install, the error may be `ECONNRESET` or `remaining connection slots are reserved`, and it means the same. Look at `SHOW max_connections`, which is most likely 100.

Ask before moving on: For the ones that failed, was the query wrong?

Listen for: No, they never got in the door. There's nothing wrong with the query, so testing with one person wouldn't show it.

**Step 2**

Hints in order: `const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 2000 });` goes at the top level. All that's left of the `query` function is `(await pool.query(sql)).rows`. Add `pool.on('error', (error) => console.log(error.message));` too. There aren't more lines, they're being taken in turns. The 11th person queues outside the pool and doesn't bother the database. For reference, `quick 20` was 54 milliseconds and `slow 150` was 8.3 seconds with no failures.

Ask before moving on: `slow 150` got slower. Did I break it?

Listen for: No. It was quick before because a third of them were turned away. Now there are 10 lines at 50 milliseconds each, so at most 200 a second, and 1500 take seven or eight seconds.

**Step 3**

With a `max` of 2 it's 40 a second. There are 150 in a round, so the ones at the back run out of their 2 seconds and get a 500. The slowness here is `pg_sleep`, which only waits and uses no CPU, so more lines are always faster. A real query isn't like that and has to be measured.

Ask before moving on: Four copies with 50 each, and most days it's fine. When does it go wrong?

Listen for: When all four are busy at once, or during a release, when the old ones and the new ones are running together. Leave a few for `psql` and migrations as well.

**Step 4**

Put `max` back to 10 and restart the back end first. Hints in order: `const client = await pool.connect();`, ask, and don't give it back yet. To ask 11 times, `for i in $(seq 11); do curl -s -o /dev/null -w '%{http_code} %{time_total}\n' http://127.0.0.1:3000/leak; done`. For the fix, `client.release()` goes in `finally`. Everything from `BEGIN` to `COMMIT` has to use the same `client`. With `pool.query` it ends up on different lines.

Ask before moving on: What's wrong with putting `release` on the line right after the query?

Listen for: As soon as the query fails, it's skipped and the line never goes back. Most days that's fine, and on a day with a lot of errors it locks up.

### Quick check answers (for the AI only)

1. No. Connect once, ask, and hang up. A pool saves all that saying hello for a program that stays open and has a lot of callers.
2. All 10 are in use, so they queue until somebody gives one back. If their time runs out, it's an error.
3. No. The three may go down three different lines, and then the `UPDATE` has already counted by itself. Borrow one line and use it for all three.

### Common mistakes (for the AI only)

- Putting `new pg.Pool()` in a route, or a separate one in every file.
- Seeing there aren't enough connections and raising `max_connections`. First check for lines that aren't given back and code that connects afresh each time.
- Calling `pool.end()` at the end of each request. That's only for when the whole program's closing.
- Leaving out `connectionTimeoutMillis`, so when it goes wrong there's no error, only a page that keeps spinning.

### Explain it back

A colleague says “The database keeps running out of connections. I'll raise the pool from 10 to 200.” What do you say? And what is a connection pool, and why do we need one?

For the AI only: It'll get worse, because several copies of the back end go over the limit even sooner. First look for lines that are borrowed and never returned, or opened afresh each time, then add up the total. A pool is a small set of database connections that stay open and get reused. Opening a new one for every request is slow and can hit the database's limit, so extra requests wait in line instead.

### Next

What an ORM helps with and what it hides. You can query without writing any SQL. What does it cost you?
