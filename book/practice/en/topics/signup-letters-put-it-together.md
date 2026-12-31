---
name: Put it together: you’re in, and the letter gets there
line: The pen that put the name on the list wrote a letter as well.
need: Know how to use a transaction, know how to make a queue whose jobs can be taken and tried again, and have the version 4 enrolment API that never takes one too many
time: 80 min
out: A small program that posts letters. It waits when the post office is shut, leaves what it can’t deliver for a person, and if it stops halfway, somebody carries on
where: signup-api
checked: 2026-12-30
---
## Explanation

The man at the wood yard presses terribly hard when he writes.

The whole counter shakes. Somebody asked him once who he was so angry with. He lifted the page in his order book and showed them. There’s a sheet of carbon paper underneath.

### Write once, get two

He didn’t always have the carbon paper. When the phone rang, he wrote the order in the book, and then he wrote it out again on a slip for whoever was driving. If the phone rang again in between, the slip got forgotten. In the book it was all perfectly clear, two bags of firewood for number 31. The people at 31 sat there in their coats until bedtime.

Now the top page stays in the book, and the one below gets torn off and clipped to the board by the door. There’s never a moment when one’s been written and the other hasn’t.

There are two parts to an enrolment as well. The name goes on the list, and a letter goes out to say you’re in. If you write the name first and post the letter afterwards, the letter might not go. If you post the letter first, it might arrive for somebody who isn’t on the list.

The letter goes out into the world, and you can’t tie it to your list. What you can tie together is a row on the list, and a row that says “this letter has to go out”. Both are in your own database. Put them in one transaction, and one press of the pen writes the two of them.

### He doesn’t drive the van

The man doesn’t deliver the wood himself. If he jumped in the van for every call, everybody after that would be listening to it ring.

Somebody else comes and takes the slips off the board. They take one and put their name on it, so nobody else goes with the same one. By that time the person who rang has long hung up.

So it’s a different program that posts the letters. It starts by itself and stops by itself. When it’s stopped, people can still enrol, and the slips on the board just get thicker. That has a bad side too. If nobody looks at the board, nobody knows that the driver never turned up today.

### Nobody comes to the door

There’s nobody home at 31. You try again two minutes later, and there’s still nobody. You come back a bit later than that, and the next time you leave it until after dinner. It’s better than standing on the step and knocking without a break.

And then there’s the slip for flat 6, in a building with five flats. Go as often as you like. After a few goes you bring it back and leave it on the counter, so that somebody can ring up and ask.

### It got there, and nobody knows

The wood’s on the step at 31 and the money’s in the driver’s pocket. On the way back, the van dies. At the yard the slip’s still on the board, as if nobody had ever been.

The time’s up and there’s no sign of the driver, so somebody else takes the slip and drives out with another two bags.

```js
const board = []; // slips on the board, waiting for somebody to take them
const taken = new Set(); // the slip numbers this house has had already

function order(no, what) {
  board.push({ no, what });
  console.log('Slip ' + no + ', ' + what + ': written down');
}

function knock({ no, what }) {
  if (taken.has(no)) return 'We’ve had slip ' + no + ', so take these back';
  taken.add(no);
  return 'Slip ' + no + ', ' + what + ', thanks';
}

function drive(vanDies) {
  const slip = board[0];
  console.log(knock(slip));
  if (vanDies) {
    console.log('The van died on the way back, and the slip is still on the board');
    return;
  }
  board.shift();
}

order(708, 'two bags of firewood');
drive(true);
drive(false);
console.log('Still on the board: ' + board.length);
```

Save it as `wood.mjs` and run it with `node wood.mjs`:

```text
Slip 708, two bags of firewood: written down
Slip 708, two bags of firewood, thanks
The van died on the way back, and the slip is still on the board
We’ve had slip 708, so take these back
Still on the board: 0
```

Two trips, and only two bags stayed there, because there’s a number on the slip and the people in the house remembered that they’d had 708.

It’s the same with programs. The place that delivers your letters and your list can’t both write “done” in the same instant. There’s always a little stretch of road between them. So all you can promise is that every letter’s sent at least once. Whether it only arrives once depends on two things, that both trips carry the same number, and that the other end looks at it.

One day there was nobody to drive, and the man took the wood to 31 himself. He held out his hand for the money, and one finger was blue.

## Topic · Put it together: you’re in, and the letter gets there

### Before we start

1. Have you done “Put it together: the last place”? Is the part that enrols somebody between `BEGIN` and `COMMIT`?
2. Have you done “Put slow jobs in a queue”? When you take a job, why do you write down until when it's yours?
3. The enrolment worked, and the letter didn't go. Is this person enrolled or not?

### Starting code

We carry on with `signup-api`. It needs the `desk.ts` and `desk.sql` from the end of “Put it together: the last place”. If you don't have them, do that one first. It doesn't matter if you've done the assistant in version 3 or not.

**No real letters go out this time.** A little file plays the post office outside, and the letters all land in the folder `signup-api/mailbox`. The names are made up, as always.

You need two terminals, both in `signup-api`, both with the database connected the way your `README.md` says. Run `source ../signup-db/pg.sh`, and if you took the Docker way, set those variables that begin with `PG` again too. The first one runs the API. The second one's for typing commands, and later it runs the program that posts the letters.

See first if any of the names are taken: `ls -d post.ts mailman.ts letters.sql mailbox`. It's right when it says `No such file` for all four. If you have one already, see whether you want to keep it, and if you do, give the new one another name.

**`post.ts` plays the post office.** One letter takes 2 seconds. If there's a file called `closed` in `mailbox`, it's shut. If the letter has “Nobody There” in it, it can never be delivered:

```ts
import { existsSync } from 'node:fs';
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const box = new URL('./mailbox/', import.meta.url);

// Plays the post office outside. Nothing real is sent. A letter takes 2 seconds, and for each number only the first one is taken.
export async function send(id: string, text: string, signal?: AbortSignal) {
  await mkdir(box, { recursive: true });
  await sleep(2000, undefined, { signal });
  if (existsSync(new URL('closed', box))) throw new Error('The post office is shut');
  if (text.includes('Nobody There')) throw new Error('No such person');

  let note = 'Taken: ' + text;
  try {
    // wx: if there is a file with this number already, it can't be written
    await writeFile(new URL(id + '.txt', box), text + '\n', { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    note = 'Here again: had this one already, not taken';
  }
  await appendFile(new URL('log.txt', box), id.slice(0, 4) + ' ' + note + '\n');
}
```

**`mailman.ts` posts the letters.** So far all it can do is pick them up one by one, post them, and leave when there aren't any more:

```ts
import pg from 'pg';
import { send } from './post.ts';

const db = new pg.Pool({ options: '-c search_path=practice_desk' });

while (true) {
  const { rows } = await db.query("SELECT id, text FROM desk_letters WHERE status = 'waiting' LIMIT 1");
  const letter = rows[0];
  if (!letter) break;
  await send(letter.id, letter.text);
  await db.query("UPDATE desk_letters SET status = 'sent' WHERE id = $1", [letter.id]);
  console.log(letter.id.slice(0, 4) + ' delivered');
}
await db.end();
```

**Change two things in `desk.sql`.** After `DROP TABLE IF EXISTS`, put `desk_letters,` at the very front. Then put this table before `INSERT INTO desk_courses`:

```sql
CREATE TABLE desk_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signup_id integer NOT NULL UNIQUE REFERENCES desk_signups (id) ON DELETE CASCADE,
  text text NOT NULL,
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'sending', 'sent', 'stuck')),
  tries integer NOT NULL DEFAULT 0,
  free_at timestamptz NOT NULL DEFAULT now(),
  written_at timestamptz NOT NULL DEFAULT now(),
  problem text
);
```

`status` can be four things: waiting, being sent, sent, or stuck and left for a person. `free_at` means “from this time on, it may be taken”.

**`letters.sql` has a look at what's on the board:**

```sql
SET search_path TO practice_desk;

SELECT left(id::text, 4) AS "number", status, tries, problem, text
FROM desk_letters ORDER BY written_at;

SELECT count(*) AS "not sent yet", date_trunc('second', now() - min(written_at)) AS "oldest has waited"
FROM desk_letters WHERE status <> 'sent';
```

In `tsconfig.json`, add `"mailman.ts"` to `include`, and if `compilerOptions` doesn't have `"allowImportingTsExtensions": true` yet, add that too.

In the second terminal, check with `psql -Atc 'SELECT current_database()'` that you're on your practice database, then run `psql -f desk.sql` once (`psql < desk.sql` with Docker, here and further down). The list goes back to how it started, and the letters are cleared out too. Then paste this in. From now on, to enrol somebody, type `sign 1 Nadia`. 1 is English:

```bash
sign() {
  curl -s -w ' %{http_code} %{time_total} seconds\n' -H 'Content-Type: application/json' \
    -d "{\"courseId\":$1,\"name\":\"$2\"}" http://127.0.0.1:3000/api/signups
}
```

It doesn't bring the number for the enrolment from last time. It works without one.

### Quick checks

1. (Step 2) The row on the list and the row for the letter. Why do they have to be in the same transaction?
2. (Step 3) Two programs are posting letters at the same time. How do you keep them from picking up the same one?
3. (Step 5) The letter's gone out, and the program stops before it's written “sent”. What happens next?

### Goals

- Have “enrolled” and “a letter has to go out” both happen or both not happen, without anybody waiting for the letter to be posted.
- Write a program that posts letters and knows by itself when to wait, when to try again and when to stop.
- Say clearly why nobody can promise “sent exactly once”, and how to make the extra one harmless.

### Leave out

Real email (accounts, domain names, letters that bounce, unsubscribing), queues in the cloud, cancelling an enrolment, and signing in.

### References

<https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE>
<https://www.postgresql.org/docs/current/functions-uuid.html>
<https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html>
<https://nodejs.org/docs/latest-v24.x/api/process.html#signal-events>
<https://resend.com/docs/dashboard/emails/idempotency-keys>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write it the way anybody would think of first, and post the letter inside the enrolment request. Put it after the commit, then before the commit, and break each of them once | I've seen all three with my own eyes: somebody's on the list and what they saw was a 500; five enrol at once, there's room for them, and some are turned away with a 503; a letter arrived, and the person isn't on the list |
| 2 | Don't post it in the request any more. Write a row for the letter in the same transaction, and enrol while the post office is shut | It's 201, and it comes back quickly. When I throw an error on purpose before the commit, there's nothing more on the list and no more letters. Enrol the same person again and there's still one letter |
| 3 | Have `mailman.ts` take one letter at a time, with taking it and putting its name on it in one statement. With no letters, it rests for a second and looks again. On Ctrl + C, it finishes what's in its hand and then goes | Two of them post five letters together, and `log.txt` has five lines with “Taken” and none with “Here again”. When I stop it in the middle of one, that one's `sent` and not `sending` |
| 4 | If a letter can't be delivered, try again after a while, with longer and longer waits. After four goes, put it down and leave it for a person | When the post office opens, the letter gets there by itself. “Nobody There” stops at `stuck` with the reason written down, and doesn't hold the others up. Once it's been put right, a person sends it back, and it arrives |
| 5 | Stop the program when the letter's out and “sent” hasn't been written. Let somebody else take over when the time's up | `log.txt` has the same number twice, once with “Taken” and once with “Here again”, and there's only one letter in `mailbox`. `README.md` says which two programs have to be running and how to look at the board. `npx tsc` says nothing at all |

### Clean-up

Do this first when we're finishing, before the chat is closed.

- The errors I threw on purpose in steps 1, 2 and 5, and the line with `CRASH`, are all gone. In `signup-api`, run `grep -nE "throw new Error|CRASH" desk.ts mailman.ts`. For every line that's left, I can say why it stays.
- Both programs are stopped with Ctrl + C. With the one that posts letters, wait until it's had its say before closing the terminal.
- There are names in `mailbox`. If I use Git, put `mailbox/` in `.gitignore`. Everything in there was made up today. If I don't want to keep it, have a look with `ls mailbox` first, and then delete the folder.
- If I took the Docker way, run `unset PGPASSWORD` or close the terminal.

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: write the one that comes to mind first, and see where it breaks.

Be sure to say: posting a letter means dealing with the outside, and a transaction doesn't reach that far. `ROLLBACK` can take back a row on the list. It can't take back a letter that's gone.

Hints in order: at the top of `desk.ts`, `import { send } from './post.ts';`, and for the number use `crypto.randomUUID()` for now. Put it after `COMMIT` and before the answer first, and only post if it's a 201. `mkdir -p mailbox && touch mailbox/closed` shuts the post office, `rm mailbox/closed` opens it. Enrol once while it's shut, then again with the same name. The page that comes with a 500 is long, so only look at the last line.

Then move it inside the transaction, post as soon as the name's written, open the doors, and have five people enrol together: `for n in Ana Ben Cleo Dan Eve; do sign 1 $n & done; wait`. Last, straight after the letter's gone, add `throw new Error('just trying')`, enrol a new name, look at `mailbox/log.txt`, and count the list.

To count the list: `echo "SELECT name FROM practice_desk.desk_signups WHERE course_id = 1" | psql`.

Last time we locked the course, and nobody waits for the lock longer than two seconds. Posting one letter takes two seconds as well. So the lock stays in one person's hand the whole time, the ones behind can't get it, and they're turned away. If I never set the limit, nobody's turned away. The five of them queue up, and the slowest takes ten seconds or so. While something's locked, only do things in the database.

Ask before moving on: The letter couldn't be posted. Should we cross the name off the list too?

Listen for: No. The place is theirs, and the letter only tells them so. A letter can come a bit later, and that's why the two should be kept apart.

**Step 2**

Tell me first: instead of “post the letter”, write a row that says “this letter has to go out”. That's just as quick as writing the list, and it can be taken back in the same way.

Be sure to say: use the `client` that's doing the transaction, not `db`. With `db` it's another connection, and it isn't tied to the rest.

Hints in order: take out `send` and its `import`. The `INSERT` for the enrolment needs `RETURNING id`, because the row for the letter wants it. After the two `INSERT`s, throw an error once and count both tables: `echo "SELECT (SELECT count(*) FROM practice_desk.desk_signups), (SELECT count(*) FROM practice_desk.desk_letters)" | psql`. Take it out again when I've seen it.

`signup_id` has a `UNIQUE` on it, so there's one letter at most for each enrolment. When somebody comes again with the same number, like last time, the API gives them the first answer back. Nothing new goes on the list, so there's no new letter either.

The number for the letter comes from `gen_random_uuid()`, and isn't 1, 2, 3. If `desk.sql` is run again, or the data's brought back from an old backup, 1, 2, 3 would be handed out a second time, and the other end would think it had had those long ago.

Ask before moving on: Can the 201 we give them say “your letter's been sent”?

Listen for: No, it hasn't yet. It can say “you're in”, and at most “a letter will follow”.

**Step 3**

Tell me first: now there are slips on the board, and nobody's come for them. Start two of the ready-made `mailman.ts` first and see: `node mailman.ts & node mailman.ts & wait`, then look at `log.txt`.

Be sure to say: with `SELECT` first and `UPDATE` afterwards there's a gap in between, and two of them get the same letter. Make it one `UPDATE`. Inside, `FOR UPDATE SKIP LOCKED` picks one, and the outside changes it to `sending` at once. If somebody else has their hand on one, skip it and don't stand there waiting.

Hints in order: write a `take()` with `RETURNING id, text, tries`, and add 1 to `tries` when it's taken. If there isn't one, `await sleep(1000)` and look again, with `sleep` from `node:timers/promises`. In `process.on('SIGINT', …)`, only set `stopping` to `true`, and have the loop look at it each time round. After the loop, `await db.end()`. If the two are started on one line, one Ctrl + C may only stop one of them. It's clearest with a terminal for each. The third terminal needs the database connected too.

Once it's taken, that's committed straight away. Don't hold on to a lock while posting. A letter takes 2 seconds, and that's the outside again, for the same reason as in step 1.

If `take()` can't reach the database it throws, and the whole program falls over. Put a `try` around it inside the loop, rest for 3 seconds and go on.

Ask before moving on: The program that posts letters hasn't been running all day. What do the people who enrol see? And how would you know?

Listen for: They still get their 201. They just never get a letter. You have to look at the board: in the last line of `letters.sql`, if “oldest has waited” keeps growing, nobody's posting.

**Step 4**

Tell me first: there are two ways it can fail. If the post office is shut, you only have to wait. If there's no such person, it makes no difference how long you wait.

Be sure to say: when it fails, change it back to `waiting` and push `free_at` further off, here by 2, 4 and 8 seconds, which is `2 ** tries`. Only take letters with `free_at <= now()`. Always ask the database for the time, not your own computer, because the clocks on two computers may not agree.

Hints in order: the third thing `send` takes is `AbortSignal.timeout(5000)`, so that nobody waits too long. In the `catch`, see whether `tries` has got to 4. If it has, write `stuck`, and keep the reason in `problem`. Shut the doors, enrol “Nobody There” first and then Nadia, start `mailman.ts`, and open the doors after eight or nine seconds. For `sign`, put the name in quotes: `sign 1 'Nobody There'`.

We only push it by seconds so that I can see it happen. With real mail it's often minutes or hours. If the other end says plainly that there's no such address, you can stop after one go and don't have to use them all up.

To send it back by hand: change what's in the letter first, then write `status = 'waiting'`, `tries = 0` and `free_at = now()`. Say in the `WHERE` exactly which letter it is, and don't send everything that's `stuck` back at once.

Ask before moving on: What if it never gave up, and simply went on trying?

Listen for: It's there in every round, and the other letters get slower along with it. Somebody keeps knocking on the other end's door. And worst of all, nobody would ever find out that there's something wrong with this one.

**Step 5**

Tell me first: this is the hardest one. The letter arrived, and the power went before “sent” was written. The board still says `sending`, and nobody touches it.

Be sure to say: when a letter's taken, push `free_at` 10 seconds on. That means “for these 10 seconds it's mine”, and it's called a lease. The condition for taking one now includes “`sending`, but its time is up”.

Be sure to say as well: the second time it goes out with the same number. The post office we're pretending with looks at the number, so it only takes one. Some real services do and some don't, and those that do only remember for a while, 24 hours for example. Whichever I use, look it up in their documentation first. If they don't look at the number, I have to accept one too many now and then, and write the letter so that getting it twice doesn't confuse anybody.

Hints in order: after posting and before “sent” is written, add this for now: `if (process.env.CRASH) process.exit(1);`, and then `CRASH=1 node mailman.ts`. Look at `letters.sql`, it's `sending`. Start it again in the ordinary way, wait about ten seconds, and look at `log.txt`.

If it falls over halfway every single time, the `catch` never gets to write anything. So before taking one, tidy up first: anything that's `sending`, whose time is up and which has had its 4 goes becomes `stuck`. It may have arrived already. Ask first, and then decide whether to send it back.

In the statement that writes the result, the condition includes `tries =` the go it was taken on. If it took too long and the time ran out, the letter belongs to somebody else by now, and coming back mustn't wipe out what they wrote.

Ask before moving on: What if the lease were only 1 second?

Listen for: A letter takes 2 seconds, so before it's gone somebody else has taken it, and the same one's posted again and again. After 4 goes it says `stuck`, when in fact it arrived the first time. The lease has to be longer than the slowest go. Here that's 5 seconds at most, so we give it 10.

### Quick check answers (for the AI only)

1. If they're written apart and something breaks in between, there's a name without a letter, or a letter without a name.
2. Take it and put your name on it in one `UPDATE`, with `FOR UPDATE SKIP LOCKED` inside, so that whatever somebody else has locked is skipped.
3. When the time's up, somebody else takes it and posts it again with the same number. If the other end looks at the number, it only counts as one.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `desk.ts` only gets these lines, inside `signUp`, once it's certain that the row on the list has been written, before `return { status: 201, body };`. `added` is what the statement that writes the list gave back. If I called it something else, use my name for it:

```ts
  const text = `${name}, you're in. ${course.name}, ${course.time}.`;
  await client.query('INSERT INTO desk_letters (signup_id, text) VALUES ($1, $2)', [added.rows[0].id, text]);
```

`mailman.ts`:

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import pg from 'pg';
import { send } from './post.ts';

const db = new pg.Pool({ options: '-c search_path=practice_desk' });
db.on('error', (error) => console.log('The database hung up: ' + error.message));

type Letter = { id: string; text: string; tries: number };
const maxTries = 4;

let stopping = false;
process.on('SIGINT', () => {
  stopping = true;
  console.log('I’ll finish the one in my hand and go');
});

// Takes one letter, mine for 10 seconds. If the time is up and there's no result, somebody else may take it.
async function take() {
  await db.query(
    `UPDATE desk_letters SET status = 'stuck', problem = 'went quiet halfway every time'
     WHERE status = 'sending' AND free_at <= now() AND tries >= $1`,
    [maxTries],
  );
  const { rows } = await db.query<Letter>(
    `UPDATE desk_letters
     SET status = 'sending', tries = tries + 1, free_at = now() + interval '10 seconds'
     WHERE id = (
       SELECT id FROM desk_letters
       WHERE status IN ('waiting', 'sending') AND free_at <= now() AND tries < $1
       ORDER BY free_at, written_at LIMIT 1 FOR UPDATE SKIP LOCKED
     )
     RETURNING id, text, tries`,
    [maxTries],
  );
  return rows[0];
}

// Only changes the go I took. If the time ran out and it belongs to somebody else, leave it alone.
async function finish(letter: Letter, status: string, problem: string | null, waitSeconds: number) {
  const { rowCount } = await db.query(
    `UPDATE desk_letters SET status = $3, problem = $4, free_at = now() + $5 * interval '1 second'
     WHERE id = $1 AND tries = $2 AND status = 'sending'`,
    [letter.id, letter.tries, status, problem, waitSeconds],
  );
  return rowCount === 1;
}

async function deliver(letter: Letter) {
  const no = letter.id.slice(0, 4);
  try {
    await send(letter.id, letter.text, AbortSignal.timeout(5000));
  } catch (error) {
    const problem = error instanceof Error ? error.message : String(error);
    const last = letter.tries >= maxTries;
    const wait = 2 ** letter.tries;
    if (!(await finish(letter, last ? 'stuck' : 'waiting', problem, wait))) return;
    console.log(`${no} go ${letter.tries} failed: ${problem}. ${last ? 'Left for a person' : 'Trying again in ' + wait + ' seconds'}`);
    return;
  }
  const mine = await finish(letter, 'sent', null, 0);
  console.log(no + (mine ? ' delivered' : ' went out after the time was up. It is not mine any more, so I leave it alone'));
}

console.log('Posting letters. Ctrl + C to stop');
while (!stopping) {
  try {
    const letter = await take();
    if (letter) await deliver(letter);
    else await sleep(1000);
  } catch (error) {
    console.log(`No answer from the database, resting for 3 seconds: ${error}`);
    await sleep(3000);
  }
}
await db.end();
```

`README.md` needs three more sentences. The API and `mailman.ts` are two programs, and both have to be running. `psql -f letters.sql` shows the board, and somebody has to look at the ones that are `stuck`. The post office here is a pretend one, and not one real letter has gone out.

### Common mistakes (for the AI only)

- The row for the letter was written with `db.query` and not `client.query`. You never notice until you throw an error before the commit. The name isn't on the list, and the letter's there.
- `cannot drop desired object(s) because other objects depend on them`. `desk_letters` is missing from the `DROP` line in `desk.sql`.
- `ECONNREFUSED`, and there's nothing wrong with the API. The second terminal hasn't got the database connected.
- `mailman.ts` is running and the letter stays `waiting`. See whether it's `free_at` yet, and then whether `mailbox/closed` is still there.
- Ctrl + C, and it won't go. It's still posting the one in its hand, 5 seconds at most. If there's no `await db.end()` at the end of the program, it takes a while longer.
- Only counting a failed go in the `catch`. The kind that falls over halfway is never counted at all, and goes on for ever.

### Explain it back

A friend asks, “Can you guarantee that everybody gets exactly one letter?” What do you say? And if the email service was down for an hour, did we lose any enrolments?

For the AI only: No. What I can guarantee is that every letter's sent at least once, and that somebody can see the ones that couldn't be. Now and then one goes out twice, with the same number on it, and if the other end looks at the number it only counts once. And no enrolments are lost. The enrolment and the letter are saved together, and nobody waits for the letter. When the service came back, a separate program sent the ones that were still waiting. Any it gave up on are marked for a person to check.

### Next

The letters get there. But there's only one copy of the list. One day somebody's hand slips and the whole table's gone. How do you get it back?
