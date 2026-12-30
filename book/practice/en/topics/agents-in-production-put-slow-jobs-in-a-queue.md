---
name: Put slow jobs in a queue
line: Two of them grabbed the same job, and there’s one that nobody did.
need: A little SQL, can write a loop
time: 60 min
out: A small queue where nobody grabs the same job twice, a crash is picked up, and a hopeless job stops
checked: 2026-12-30
---
## Explanation

When photos still had to be printed, you took your film to a shop, and they gave you a ticket and said, tomorrow afternoon.

Nobody made you stand at the counter and watch.

### First, give them a ticket

Some things can’t be done in a few seconds. Reading a contract with two hundred pages, writing a separate letter to each of three thousand people. If you make a web page wait for that, the browser loses patience after a couple of minutes and hangs up. The user clicks again, and it all starts from the beginning.

The photo shop’s way is this. **Take it, write it on a list, and hand over a ticket straight away.** Somebody in the back works through the list at their own pace and writes “ready” when it’s done. You come with your ticket and ask, and can see at any time how far it’s got.

That list’s called a queue, and whoever does the work in the back is a worker. The list can simply be a table in your database, with one row for each job: what it is, how far it’s got, how many times it’s been tried.

### Two people, one film

There’s more to do, so you get two people in. The first looks at the list, sees that nobody’s doing film number 5, and turns round to fetch it. In that very moment the second one looks at the list too, and nobody’s doing film number 5.

With photos, you’ve got them printed twice, and never mind. With other things you might mind.

The trouble is that “look” and “put my name on it” are two things. They have to be made into one. In Postgres it’s usually written like this:

```sql
UPDATE prints
SET status = 'doing', tries = tries + 1, lease_until = now() + interval '5 minutes'
WHERE id = (
  SELECT id FROM prints
  WHERE status = 'waiting' OR (status = 'doing' AND lease_until < now())
  ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED
)
RETURNING id, file, tries;
```

The inside picks one, the outside writes “being done” on it at once, and at the end it hands back what you’ve got. `SKIP LOCKED` means that if somebody’s just reaching for one, you skip it and take the next, and don’t stand there waiting.

We let ten workers loose on fifty jobs at once with this, and each job was taken exactly once.

### Somebody’s gone home in the middle

Whoever took the job has had a power cut. The list says “being done”, so nobody else touches it. And it goes on saying so.

That’s why you write down a time when you take one: until then, it’s mine. That’s called a lease, and it’s the `lease_until` up there. If it’s past that time and still not finished, take it that they’ve gone, and somebody else can have it.

Are five minutes right? If it’s too long and they really have gone, it’ll be a while before anyone takes over. If it’s too short, there’s trouble as well, and you can have a guess what kind. The safest way is to measure how long that sort of job normally takes.

### There’s one film that can’t be printed

If it fails, it goes back on the list and gets tried again. But some jobs are broken in themselves. The file won’t open, whoever tries. Put it back, take it, broken, put it back again. All night long nothing gets done but that one.

So count how often it’s been tried. If the third time’s no good either, put it to one side with the reason written on it, and leave it for a person.

Those with a power cut have to count as well. Some jobs take the worker down with them, and each time it’s halfway through and then there’s silence. It never gets as far as writing the word “failed”. So the number has to go up **when the job’s taken** and not when it breaks.

Somebody has to look at the pile on the side. If nobody does, it’s only a quiet rubbish bin.

### Doing it twice mustn’t matter

The letter’s been posted, and just as “done” was about to be written, the power went. The lease runs out, somebody else takes over, doesn’t know it’s already gone, and posts it again.

It’s very hard to close that gap completely. What a queue can usually promise you is that each job’s done at least once. Don’t count on exactly once.

So make sure that doing it twice comes to the same as doing it once. The word for that’s idempotent. Mostly it’s done with a number. This job’s number 5, and before you post it, you note down “number 5 posted”, and when the same number turns up again, you don’t.

If you **set** a figure to 10, it’s 10 however often you do it. If you **add** 10, then after doing it twice it’s 20. Write it the first way, and you’ll save yourself a lot of bother.

### A table, or one in the cloud?

If there aren’t many people, a table in your database will do nicely, and there’s one thing less to look after. The job’s in the same place as your other data, so you can even put them in one transaction, and either both happen or neither.

When there’s a lot, or several systems want to put things in, take something that’s made for it, such as SQS from AWS. When you change over, you’ll see plenty of familiar faces. The names are different, and it’s still the same photo shop.

## Topic · Put slow jobs in a queue

### Before we start

1. You click “Make the report”, and the page goes round and round for two minutes. How would you change that?
2. Can you write UPDATE? What does `node -v` print? It has to be 24 or later.

### Starting code

Have me make a new folder called agent-queue, or another name if there is one already, open it in VS Code and create three files.

queue.mjs:

```js
import { DatabaseSync } from 'node:sqlite'; // a small database that comes with Node

export const db = new DatabaseSync('queue.db', { timeout: 5000 });
db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'waiting',
    tries INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS sent (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL, text TEXT NOT NULL);
`);
```

add.mjs:

```js
import { db } from './queue.mjs';

const add = db.prepare('INSERT INTO jobs (text) VALUES (?)');
for (const text of process.argv.slice(2)) add.run(text);
console.log(db.prepare('SELECT id, text, status, tries FROM jobs').all());
```

worker.mjs:

```js
import { setTimeout as wait } from 'node:timers/promises';
import { db } from './queue.mjs';

const me = process.argv[2] ?? 'Amy';
while (true) {
  const job = db.prepare("SELECT * FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1").get();
  if (!job) break;
  console.log(me, 'is doing', job.id, job.text);
  await wait(500);
  db.prepare('INSERT INTO sent (job_id, text) VALUES (?, ?)').run(job.id, job.text);
  db.prepare("UPDATE jobs SET status = 'done' WHERE id = ?").run(job.id);
}
console.log(me, 'has nothing left to do. Sent so far:', db.prepare('SELECT COUNT(*) AS n FROM sent').get().n);
```

Put four in first: `node add.mjs summary weekly reminder tidy`. To start afresh, stop the programs and delete queue.db in this folder.

### Quick checks

1. (Step 2) Look first and then change. What happens when two come at once?
2. (Step 3) Whoever took the job has had a power cut. How does it get back into the queue?
3. (Step 5) Can a queue promise that each job is done exactly once?

### Goals

- Use a table in a database as a queue where two workers never grab the same job.
- Deal with three things: a crash, a job that keeps failing, and a job that's done twice.

### Leave out

How to open a queue in the cloud, scheduled jobs, and giving some jobs priority.

### References

<https://sqlite.org/lang_returning.html>
<https://www.postgresql.org/docs/current/sql-select.html>
<https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put in four jobs, open two terminals, and run `node worker.mjs Amy` and `node worker.mjs Ben` at almost the same time | I've seen the same job done twice, and more than 4 were sent |
| 2 | Take a job in one go: looking and changing in the same `UPDATE` | Once more, and they share the four. The terminal that finishes last shows exactly 4 sent |
| 3 | Add a lease: if it isn't finished within 3 seconds, somebody else can take it | I press Ctrl + C halfway, and after 3 seconds the other one finishes it |
| 4 | Put it back when it fails, 3 times at most, then leave it at `failed` | The one called `broken` is tried 3 times and stops, and the others get done as usual |
| 5 | Make sure the same job is only sent once even if it's done twice | I take one again on purpose that's been sent already, and there's still only one in `sent` |

### Tutor notes and answer key (for the AI only)

**Step 1**

For something slow, the web page says “Got it” first and puts it on a list, and somebody in the back does it in their own time. That somebody is called a worker. Between looking and changing there's a gap. If two look at the same time, they see the same job. Hints: Type both commands in the two terminals first and then press Enter in both. Or write them on one line: `node worker.mjs Amy & node worker.mjs Ben`. How often does “is doing 1” appear? How many were sent?

Ask before moving on: What if these four were refunds?

Listen for: The same person would get the money twice.

**Step 2**

Turn looking and changing into one thing, and the database lets them come one after the other. Show me this first and explain its three parts: the brackets pick one, the outside changes the status, and RETURNING * hands back what was taken. `UPDATE jobs SET status = 'running' WHERE id = (SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1) RETURNING *`. Hints: Get the one that was taken with .get(), and if there's none it's undefined. Put it in place of the old SELECT. Delete queue.db, put the four in again and run both together.

Ask before moving on: In Postgres, FOR UPDATE SKIP LOCKED is usually added to the inside. If you only write FOR UPDATE without the last two words and lots of workers grab at once, what happens?

Listen for: They don't get the same job, but each has to wait for the one before. Only when that one lets go can the next take a job, so however many there are, handing out jobs doesn't get faster. With SKIP LOCKED they skip what somebody else has locked and take the next one straight away.

**Step 3**

Whoever took it has had a power cut, the list still says it's being done, and nobody will ever touch it again. So when taking one, write “mine until such and such a time”, which is called a lease. If it's past that and not finished, take it that they've gone. Hints: Add `lease_until = ?` when taking it, with `Date.now() + 3000`. The condition inside becomes: waiting, or being done but past the time. Make the work take 2 seconds for now, so there's time to press Ctrl + C. Only start the one who takes over after 3 seconds, because a worker ends when there's nothing to do.

Ask before moving on: A job takes 10 seconds anyway, and the lease is only 3. What happens?

Listen for: Somebody else takes it while it's still being done, and it's done twice. Make the lease longer, or renew it while working.

**Step 4**

Some jobs fail whatever you do. If they always go back, they keep somebody busy for ever. Add 1 to tries when a job's taken. If it fails and it hasn't been 3 times yet, set it back to waiting. If it has, leave it at failed for a person to see. Hints: Put the work in a try...catch, and throw if the text is broken. Look at job.tries. Store error.message too. That's another column, so the table has to be made again, and for practice deleting the file is enough.

Ask before moving on: Should there be a pause between the three tries?

Listen for: Yes. The other side may just be busy, and trying again at once most likely fails again. The time when it can next be taken can be moved further away.

A crash counts as a try as well, or a job that brings the program down would be taken for ever. But with a crash, catch never gets its turn and nobody sets it to failed. So taking a job needs two additions. The first tidies up before each job is taken: `UPDATE jobs SET status = 'failed' WHERE status = 'running' AND lease_until < ? AND tries >= 3`, with Date.now() for the ?. Without it, one that's had its 3 tries says “being done” for ever, and nobody knows to look. The second adds tries < 3 to the condition for picking one, with brackets round the two cases from before: `WHERE tries < 3 AND (status = 'waiting' OR (status = 'running' AND lease_until < ?))`. Without it, a job whose time runs out just after the tidying gets taken once too often. To see it with my own eyes: if the text is crash, call process.exit(1). Put in crash and summary, and run it again every time a good 3 seconds have passed. The first three times it stops at crash. The fourth time that one has become failed, and summary gets done. `node add.mjs` with nothing after it only shows the list.

**Step 5**

It's been sent, and the power went before “done” could be written. Whoever takes it next doesn't know. So doing it twice has to come to the same as doing it once, which is called idempotent. The way is to give each job a number, and the same number is accepted only once. When the shape of a table changes, stop the programs, delete queue.db and put the jobs in again. CREATE TABLE IF NOT EXISTS doesn't change a table that's already there. Hints: Add UNIQUE to job_id in sent and delete queue.db. Insert with INSERT OR IGNORE. Set one that's done back to waiting and run it again. That can be a small reset.mjs: first `import { db } from './queue.mjs'`, then `db.exec("UPDATE jobs SET status = 'waiting', tries = 0 WHERE id = 1")`.

Ask before moving on: What if it's a real email that gets sent, and not something in your own database?

Listen for: See whether the other side accepts a number for this request, and if so, send one along. If not, note first that it's going to be sent and then send it, and if something goes wrong, a person has a look.

Quick checks: 1. Both see the same one and do it twice. 2. When the lease has run out, somebody else can take it. 3. Don't count on it. Mostly it's “at least once”, so doing it twice mustn't matter.

Watch for setting the status to running and forgetting that expired ones can be taken too, for a catch that only prints and doesn't change the status, so the job's stuck, for adding UNIQUE without deleting the old queue.db, so there are still two of the same, and for users who have nowhere to see the result and don't know whether it's finished.

### Explain it back

Which ideas are the same in SQS and in your table? And what happens if a worker crashes in the middle of a job?

For the AI only: What's been taken is hidden for a while, and comes back if nobody says it's finished in time. What's been tried too often is put to one side. Doing it twice mustn't matter. Its lease runs out and another worker picks up the job. The job is safe to run twice, so nothing gets sent again.

### Next

What to remember, and when to bring it up
