---
name: Put it together: the last place
line: Twenty people clicked “Enrol” together. There were two places, and all twenty got in.
need: Have locked a row in a transaction, know how to borrow a connection from a pool, and have the finished enrolment API and page from version 2
time: 90 min
out: Enrolment that never takes one too many, however many people rush it, and a lost reply you can click through again without going down twice
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s a small caravan park by the sea with six cabins. Each cabin has a card, and the cards live in an ice-cream tub on the counter. Whoever’s staying gets written on that cabin’s card.

On Friday evening the only one left is the one with the view. The owner has the phone wedged against her shoulder. She glances into the tub, sees an empty card and says yes. Her son’s looking after the people at the counter. He glances in too, sees an empty card and says yes.

They both turn round to look for a pen.

### Look first, write after

Save this as `cabins.mjs` and run it with `node cabins.mjs`. `checkIn` does three things. It looks at the card, finds a pen and writes the name.

```js
import { setTimeout as sleep } from 'node:timers/promises';

async function checkIn(card, guest) {
  const left = card.cabins - card.guests.length;
  await sleep(10); // turn round and look for a pen
  if (left > 0) card.guests.push(guest);
}

const seaView = { cabins: 1, guests: [] };
await Promise.all([checkIn(seaView, 'the one on the phone'), checkIn(seaView, 'the one at the counter')]);
console.log('Each had a look: ' + seaView.guests.join(' and '));
```

It prints:

```text
Each had a look: the one on the phone and the one at the counter
```

One cabin, and two lots of people unpacking in it. Nobody misread anything. When they looked, it really was empty.

Somebody suggests tying the pen to the tub, so there’s no hunting for it. That’s quicker, sure. The two of them can still look at the same empty card at the same moment, it just doesn’t happen as often. You try it ten times on a quiet Tuesday and it’s fine. Then it’s the first day of the long weekend.

The owner did have one rule already. The same name never goes on the same card twice. It’s a good rule, and it stops you writing somebody down twice when the phone’s ringing. These are two different people, though, so it doesn’t make a sound.

### Keep the card in your hand

So they changed how it’s done. If you’re going to write on a card, you take it out of the tub first. You hold on to it while you look and while you write, and only then does it go back. If somebody else comes for it and it isn’t there, they stand and wait.

When it’s their turn, they have to look again. The glance they had before doesn’t count any more.

Add this to the end of `cabins.mjs` and run it again:

```js continues
let free = Promise.resolve();
function holdCard(work) {
  const mine = free.then(work);
  free = mine;
  return mine;
}

const garden = { cabins: 1, guests: [] };
await Promise.all([
  holdCard(() => checkIn(garden, 'the one on the phone')),
  holdCard(() => checkIn(garden, 'the one at the counter')),
]);
console.log('Card in hand: ' + garden.guests.join(' and '));
```

There’s one more line:

```text
Card in hand: the one on the phone
```

Nobody’s touched `checkIn`. It still turns round and looks for a pen. The only difference is that while it’s looking, it’s got the card.

In Postgres, taking the card out is `SELECT … FOR UPDATE`, and what you lock is that one row in the courses table. Putting it back is `COMMIT`, or `ROLLBACK`. If the son wants the cabin by the garden, he takes a different card, and neither of them waits for the other.

The `free` in this code is inside one program’s head. Open a second counter upstairs and each one has a `free` of its own. A lock on a row in the database is the same card, however many counters you open.

It does only work if everybody sticks to it. If somebody can’t be bothered, has a glance and writes, you’re back to one name too many.

### He’s gone to dinner with it

The son takes a card out, hears that dinner’s on the table, puts the card in his pocket and goes.

His mother goes through the whole tub and can’t find it. The person on the phone’s still waiting. How long should they? There has to be a number. Once it’s up, you tell them honestly that you can’t look just now, and could they ring back. It beats ten minutes of listening to somebody breathe.

It’s the same for the card in his pocket. While you’ve got one in your hand, don’t do anything else. Posting a letter, making a call, asking somebody else’s computer, that all waits until the card’s back in the tub.

### The phone goes dead on “yes”

Somebody rings to book. The owner writes it down and says, “Yes.” Right then, the line drops.

All they hear is beeping. They don’t know if they’ve got the cabin, so what can they do? They ring again.

“You’re already booked in,” she says.

They have to think about that one. Was it the call just now that did it? Or did somebody with the same name get in first?

So these days the park asks you to make up a number of your own and say it first. If the line drops, you ring back and give the same number. The owner finds it on a card, knows it’s you again, and says what she said the first time. “Yes, the one with the view.”

The number goes with the booking, and not with the dialling. If you made up a new one every time you picked up the phone, you might as well not have one.

And once there’s a number, somebody else can do the ringing for you. They try, they wait a bit, they try again after a bit longer, and after three goes they come back and tell you there’s nobody there. Before there was a number, nobody would have dared.

## Topic · Put it together: the last place

### Before we start

1. Have you still got the API and the page from version 2? When you start them, do you see three courses on both sides?
2. Have you done “Transactions: all of it or none of it” and “Connection pools”? When you've borrowed a connection, when does it go back?
3. Have a guess. Maths has 2 places left, and 20 people click “Enrol” at the same moment. How many get in? Write it down before we go on.

### Starting code

We carry on with the two folders from version 2. `signup-api` has the finished `desk.ts` and `desk.sql`, and `react-signup` has the finished enrolment page. If you don't have them, do “Put it together: the enrolment API” and “Put it together: another browser, the same list” first. It doesn't matter if you've done version 3 or not. If you have, leave those files where they are. We don't touch them today.

**See first that it still starts.** Open a terminal, go into `signup-api` and bring in the database the way your `README.md` says. Run `source ../signup-db/pg.sh`, and if you took the Docker way, set those variables that begin with `PG` again too. Check with `psql -Atc 'SELECT current_database()'` that you're on your practice database, then run `psql -f desk.sql` once (`psql < desk.sql` with Docker), and the list goes back to how it started. Then run `node --watch desk.ts`. If `curl http://127.0.0.1:3000/api/courses` shows you English 10, Maths 2 and Coding 0, carry on.

Open another terminal, go into the same folder and connect it the same way. From now on, whenever it says “put the list back”, this is where you run `desk.sql`. The names in it are all made up. You can't throw a list away like that when real people are on it.

**Then add two files.** They both go in `signup-api`. If you already have one by the same name, see first whether you want to keep it, and if you do, use another name.

`rush.ts` pretends to be a lot of people clicking “Enrol” together:

```ts
// How to use it: node rush.ts 2 20      20 people go for course 2 at the same time
const [course = '2', people = '20'] = process.argv.slice(2);
const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;

async function left(): Promise<string> {
  const courses: { id: number; name: string; left: number }[] = await (await fetch(api + '/courses')).json();
  return courses.map((c) => c.name + ' ' + c.left).join(', ');
}

console.log('Left before: ' + (await left()));
const count: Record<number, number> = {};
await Promise.all(
  Array.from({ length: Number(people) }, async (_, i) => {
    const response = await fetch(api + '/signups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: Number(course), name: 'Person ' + (i + 1) }),
    });
    count[response.status] = (count[response.status] ?? 0) + 1;
  }),
);
console.log(people + ' people enrolled together. Status codes:', count);
console.log('Left after: ' + (await left()));
```

`flaky.ts` pretends to be a bad connection. You won't need it until step 4:

```ts
// Pretends to be a bad connection. It listens on 3001, passes things on to the API, and loses the first few replies to an enrolment.
// How to use it: node flaky.ts 1      loses 1 reply, and the rest arrive as usual
import { createServer } from 'node:http';

const api = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
let toLose = Number(process.argv[2] ?? 1);

createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = req.method === 'POST' ? Buffer.concat(chunks) : undefined;
  const answer = await fetch(api + req.url, { method: req.method, headers: { 'Content-Type': 'application/json' }, body });
  const text = await answer.text();

  if (req.method === 'POST' && toLose > 0) {
    toLose -= 1;
    console.log('Lost: ' + answer.status + ' ' + text);
    res.destroy();
    return;
  }
  if (req.method === 'POST') console.log('Delivered: ' + answer.status + ' ' + text);
  res.writeHead(answer.status, { 'Content-Type': 'application/json' }).end(text);
}).listen(3001, '127.0.0.1', () => console.log('The bad connection is up: http://127.0.0.1:3001'));
```

If your API is on another port, run both files like this: `PORT=3005 node rush.ts 2 20`. Only ever point them at the API on your own computer, never at somebody else's site.

In `tsconfig.json`, add `"rush.ts", "flaky.ts"` to `include`.

### Quick checks

1. (Step 1) The table has `UNIQUE (course_id, name)`. Why doesn't that stop too many people getting in?
2. (Step 2) You count what's left, then write it down, and put `BEGIN` and `COMMIT` around the two. Is that enough?
3. (Step 4) No reply came, and the page tries again by itself. What has to be there first, before you'd trust it to do that?

### Goals

- Make it take too many with your own hands, then change it until no rush can do it.
- Say which row is locked, who has to wait, how long at most, and what they hear when the time's up.
- Lose a reply, click again, and get the answer from the first time, with only one row on the list.

### Leave out

Other isolation levels, tracking down deadlocks, waiting lists, signing in, and the kind of queue a ticket site needs for tens of thousands of people.

### References

<https://www.postgresql.org/docs/current/explicit-locking.html>
<https://www.postgresql.org/docs/current/transaction-iso.html>
<https://www.postgresql.org/docs/current/runtime-config-client.html>
<https://node-postgres.com/features/transactions>
<https://node-postgres.com/apis/pool>
<https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Maths has 2 places left. Run `node rush.ts 2 20` and count the list | More than 2 got in, and the places left are below zero. I can say what the rule on the table looks after, and what it doesn't |
| 2 | Put the counting and the writing into one transaction, then lock that course's row as well. Put the list back and rush it again | With only the transaction, it still takes too many. With the lock, 20 people and 200 people both give exactly two 201s, and 0 left |
| 3 | Hold on to the Maths row in `psql`, and meanwhile enrol in English and in Maths. Then put a limit on the waiting | English gets 201 straight away. Maths waits about two seconds and comes back with 503 and a sentence a person understands. Once I let go, Maths works again |
| 4 | Give every enrolment a number, and when the same number comes again, answer what was answered the first time. Lose a reply with `flaky.ts` and try it | The first time nothing arrives, the second time it's 201, and there's one row on the list. With a new number and the same name it's still 409 |
| 5 | Have the page make up the number itself, and try again by itself when no reply comes, three times at most | With two replies lost, the page gets it done by itself. With three lost, it takes one more click. Both times there's only one row on the list. `npx tsc` says nothing on either side |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: guess, then run it. Ask me for the number I wrote down before we started.

Be sure to say: the `UNIQUE` on the table compares names. With 20 different names, it doesn't stop a single one. The rule about how many is only in the code so far. It counts, then it writes, and there's a gap between the two.

Hints in order: to count the rows, `psql -Atc 'SELECT count(*) FROM practice_desk.desk_signups WHERE course_id = 2'`. If I run `rush.ts` again and get a pile of 409s, those are the same names coming back, so put the list back first.

What I should see: when we tried it, all 20 got in and there were -18 left. If I get a few fewer, that's normal. More than two is all it takes. If it doesn't go over, try a few more times, or make the 20 a 50.

Ask before moving on: I've clicked around in this for ages. Why have I never seen it go over?

Listen for: When one person clicks, the last enrolment was written down long before the next one starts counting. Two have to squeeze in between the counting and the writing before you see it.

**Step 2**

Tell me first: put only the transaction around it, without the lock, and run it for me to see. Then ask, if something hasn't been committed yet, can the others see it?

Be sure to say: `BEGIN` and `COMMIT` alone aren't enough. While each one's counting, the rows the others have written aren't committed, so it can't see them. The row in the courses table has to be locked before the counting. Whoever comes later stops there and waits, and only counts when it's their turn, so what they count is up to date. The lock and the count have to be two separate statements.

Hints in order: borrow a connection with `const client = await db.connect();`, and use `client` for `BEGIN`, the lock, the count, the write and `COMMIT`, without a single `db` in between. The lock is `SELECT name FROM desk_courses WHERE id = $1 FOR UPDATE`, and if no row comes back, there's no such course. Commit in the `try`, `ROLLBACK` in the `catch`, and `client.release()` in the `finally`. Move the counting and writing into a function `signUp(client, …)` that hands back a status code and what to say, and the outer part becomes easy to read.

One more thing to say: `db.on('error', …)` only looks after connections that are lying idle. If one that's been lent out breaks and nobody's listening for it, the whole server stops. Add a line underneath: `db.on('connect', (client) => client.on('error', () => {}));`. The query that was running fails by itself, and ends up in the `catch`.

In the topic on transactions it was better to say it in one statement if you can, with the check and the taking away together. Here nothing stores how many are left. It's counted from the list, so it can't be said in that one statement, and that's why we lock a row.

Ask before moving on: If you forget `client.release()`, will the first few people notice?

Listen for: No. The pool has 10 connections. The first ten times it's fine, and from the eleventh on everything hangs, even looking at the courses.

**Step 3**

Tell me first: ask me to play the one who's gone to dinner with the card.

In a third terminal, connect the database, start `psql` and type these one at a time: `BEGIN;`, then `SELECT id FROM practice_desk.desk_courses WHERE id = 2 FOR UPDATE;`, and leave it there. In the other terminal, change `desk.json` to enrol in English, and then in Maths, with names that aren't on the list yet. While there's no limit, the Maths one waits for ever. When I've seen enough, type `ROLLBACK;` in `psql`.

Be sure to say: after `BEGIN`, add `SET LOCAL lock_timeout = '2s'`. It only counts for this one transaction. When the time's up, Postgres gives an error with the code `55P03`. Catch it and answer 503. This one definitely wasn't written down, so we can safely say so and ask them to click again. Any other error gets thrown on as before.

Hints in order: `error instanceof pg.DatabaseError && error.code === '55P03'`. After the error this transaction is broken, so `ROLLBACK` first and answer afterwards.

Be clear about how far this goes: the lock is on one course, but everybody who's waiting has a connection in their hand. There are 10 in the pool. If ten people are waiting for Maths, somebody who wants English has to wait until one's handed back. We tried it, and it took over a second longer. So keep the limit short.

Looking at the courses doesn't have to wait. An ordinary `SELECT` doesn't touch this lock. It sees things the way they were at the last commit.

Ask before moving on: Once somebody's in, we want to send them a letter. Could the line that sends it go before `COMMIT`?

Listen for: No. Sending means waiting for somebody else's computer, and all that time nobody else can enrol in this course. What to do about the letter is what the next “Put it together” is about.

**Step 4**

Tell me first: don't change the API yet. Run `node flaky.ts 1` in one terminal, change the port in the `curl` for enrolling to 3001, enrol once, then enrol again, and read out loud what comes back the second time.

What I should see: the first time `curl` says `Empty reply from server`, and the second time it's “is already enrolled”. Ask me to put myself in Lin's place. Does that sound like good news or bad news?

Be sure to say: no reply doesn't mean nothing was done. So every enrolment brings a number, it's written in the same row as the name, and the first answer is kept in that row too. When the same number comes again, for the same person and the same course, nothing more is written, and they get the answer that was kept, word for word.

Only tell me what's needed: the table for the list in `desk.sql` gets two more columns, `request_key uuid UNIQUE` and `reply json`. `Signup` gets a `key`. It can be left out, but if it's there it has to be a UUID. Lock the course first, then look for the number, and only then check for already enrolled and for full.

Hints in order: the order matters. If this person took the last place, the course is full when they come back, and if you check for full first, that's what you'd tell them. In Zod it's `z.uuid('That enrolment number is not right').optional()`. To make up a number, `node -p 'crypto.randomUUID()'`, and put it in `desk.json` as one more line, `"key"`. The same number with another name or another course is a mistake, so answer 409 and say the number's been used.

After changing `desk.sql`, run it once. Then stop `flaky.ts` and start it again, and it loses one more reply.

The answer that's kept says how many places were left, and that's the number from back then. The page fetches the courses again anyway, so it doesn't matter.

Ask before moving on: Two people called Lin, with two different numbers, both enrol in English. What does the second one hear?

Listen for: Still “already enrolled”. The number can tell if it's the same go. It can't tell if it's the same person. For that you'd need signing in.

**Step 5**

Tell me first: move over to `react-signup`. Ask me first which answers are worth trying again, and which would be the same after a hundred goes.

Be sure to say: only no reply, or a five hundred and something, gets tried again by itself. 400, 404 and 409 are clear answers, and there's no point asking twice. The number's made up when somebody clicks “Enrol”, and every new try brings the same one. It only gets a new one when the name or the course has changed, or when there's been a clear answer.

Hints in order: the number never has to be shown, so keep it in a `useRef`, together with the name and the course, to see whether this is still the same go. The trying again goes in `desk-api.ts`: if the first one fails, wait about half a second, if that fails, about a second and a half, and if that fails too, throw. Multiply the wait by `0.5 + Math.random()`, so that when a server's just come back, they aren't all knocking again at the same moment. Never wait more than 6 seconds for one try, `AbortSignal.timeout(6000)`, which is longer than the two seconds the API waits for the lock.

Change the 3000 in `vite.config.js` to 3001 for now, so the page goes over the bad connection. Run `node flaky.ts 2` and enrol once. Stop it, run `node flaky.ts 3`, and enrol with another name. Change it back to 3000 when you're done.

What the page says when there's still no reply should change too: we can't tell if it went in, and if you click again it still counts as the same go.

Ask before moving on: What if the API didn't have that number, and the page tried again by itself?

Listen for: The first one did go in, and the second hears “already enrolled”. They're on the list, and the page says they aren't. If it were a payment, they'd have paid twice.

### Quick check answers (for the AI only)

1. It compares names. If they're all different, it lets them all through. How many there may be has to be guarded separately.
2. No. Each one does its own counting and can't see what the others haven't committed. Lock that course's row first, then count.
3. A number for each enrolment, and the same one on every try, so that the API recognises it and doesn't write it down twice.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The table for the list in `desk.sql`:

```sql
CREATE TABLE desk_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES desk_courses (id),
  name text NOT NULL,
  request_key uuid UNIQUE,
  reply json,
  UNIQUE (course_id, name)
);
```

In `desk.ts`, two more lines under `db.on('error', …)`:

```ts
// The line above only looks after idle connections. If a borrowed one breaks and nobody is listening, the whole server stops.
db.on('connect', (client) => client.on('error', () => {}));
```

In `Signup`, one more line under `name`:

```ts
  key: z.uuid('That enrolment number is not right').optional(),
```

The whole of `app.post('/api/signups', …)` becomes:

```ts
// The counting and the writing are both in here, on the same connection. It hands back a status code and what to say.
async function signUp(client: pg.PoolClient, { courseId, name, key }: z.infer<typeof Signup>) {
  const locked = await client.query('SELECT name FROM desk_courses WHERE id = $1 FOR UPDATE', [courseId]);
  if (locked.rows.length === 0) return { status: 404, body: { error: 'There is no such course' } };

  if (key) {
    const before = await client.query('SELECT course_id, name, reply FROM desk_signups WHERE request_key = $1', [key]);
    const row = before.rows[0];
    if (row?.course_id === courseId && row.name === name) return { status: 201, body: row.reply };
    if (row) return { status: 409, body: { error: 'That number has already been used for another enrolment' } };
  }

  const { rows } = await client.query(coursesWithLeft + ' HAVING c.id = $1', [courseId]);
  const course = rows[0];
  const same = await client.query('SELECT id FROM desk_signups WHERE course_id = $1 AND name = $2', [courseId, name]);
  if (same.rows.length > 0) return { status: 409, body: { error: name + ' is already enrolled in ' + course.name } };
  if (course.left <= 0) return { status: 409, body: { error: course.name + ' is full. Have a look at the other courses' } };

  const body = { course: course.name, left: course.left - 1 };
  const added = await client.query(
    `INSERT INTO desk_signups (course_id, name, request_key, reply) VALUES ($1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING id`,
    [courseId, name, key, body],
  );
  if (added.rows.length === 0) return { status: 409, body: { error: 'That name, or that number, was used a moment ago' } };
  return { status: 201, body };
}

app.post('/api/signups', async (req, res) => {
  const checked = Signup.safeParse(req.body);
  if (!checked.success) {
    res.status(400).json({ error: checked.error.issues[0].message });
    return;
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '2s'");
    const { status, body } = await signUp(client, checked.data);
    await client.query('COMMIT');
    res.status(status).json(body);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {}); // if the connection is gone this fails too, and the database undoes it by itself
    if (!(error instanceof pg.DatabaseError && error.code === '55P03')) throw error;
    res.status(503).json({ error: 'Other people are enrolling in this course, and two seconds was not enough. Nothing was written down, so click again' });
  } finally {
    client.release();
  }
});
```

In `react-signup`, `signUp` in `src/desk-api.ts` becomes:

```ts
// Enrolled: gives back empty text. Turned away: gives back the API's reason. No answer: throws.
async function signUpOnce(courseId: number, name: string, key: string): Promise<string> {
  const response = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, name, key }),
    signal: AbortSignal.timeout(6000),
  });
  if (response.ok) return '';
  if (response.status >= 500) throw new Error('No answer, status code ' + response.status);
  const answer: { error: string } = await response.json();
  return answer.error;
}

const waits = [500, 1500]; // no answer: wait about this long before the next try, in milliseconds

// Every try brings the same number, so it's safe to try again.
export async function signUp(courseId: number, name: string, key: string): Promise<string> {
  for (let turn = 0; ; turn += 1) {
    try {
      return await signUpOnce(courseId, name, key);
    } catch (error) {
      if (turn === waits.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, waits[turn] * (0.5 + Math.random())));
    }
  }
}
```

In `src/SignupPage.tsx`, bring in `useRef` from `react` at the top as well, and add a line under the one with `message`:

```tsx
  const attempt = useRef({ what: '', key: '' }); // this enrolment, and its number
```

In `handleSubmit`, the line with `const problem = …` becomes:

```tsx
      const what = courseId + ' ' + name.trim();
      if (attempt.current.what !== what) attempt.current = { what, key: crypto.randomUUID() };
      const problem = await signUp(courseId, name, attempt.current.key);
      attempt.current = { what: '', key: '' }; // a clear answer, so this one is finished
```

The sentence for no answer becomes: `No answer came back, so we can’t tell if that went in. Click again. It still counts as the same go, and it won’t go down twice.`

### Common mistakes (for the AI only)

- There's a lock and it still takes too many. It counts first and locks afterwards, or the lock and the count are in one statement. The lock goes first, in a statement of its own.
- `rush.ts` hangs as soon as it starts, or gives a pile of 503s once there's a limit. A `db.query` has got into the transaction. All ten connections are out, that one can't get another, and the one holding the lock can't go on either. Change them all to `client`.
- After ten or so enrolments everything hangs, and a restart fixes it. One of the ways out doesn't `release`. Put it in `finally`.
- `column "request_key" does not exist`. `desk.sql` was changed and not run again.
- It says “already enrolled” every time, and the number does nothing. It's being made up inside the retry, so it's a new one each time.
- Once it's online, the page says `crypto.randomUUID is not a function`. The browser only offers it on an `https` address, or on `localhost` and `127.0.0.1` on your own computer. The machine from version 3 used `http`, so it needs a certificate first.
- Forgetting to change `vite.config.js` back to 3000. Once `flaky.ts` is stopped, the page says it couldn't get the courses.

### Explain it back

Take a minute. Two people go for the last place. What happens between the two clicks and the moment when one's in and the other hears “full”? And what if the reply gets lost?

For the AI only: The two requests each borrow a connection, and both go to lock that course's row. The first to get there holds it, counts 1 left, writes the name down and commits. The other has been waiting at the lock. It only counts once it gets it, counts 0 and answers “full”. I can say why the lock has to come before the count. Each enrolment also has its own number. If the reply gets lost, the page sends the same number again and gets the first answer back.

### Next

The place is safe. Next, the person who got it should get a letter. The letter may be late, or get lost, and the list mustn't get muddled either way.
