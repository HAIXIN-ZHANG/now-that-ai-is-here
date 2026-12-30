---
name: What to cache, and what goes wrong when you do
line: Is the red panda awake? The board says: I looked at five past ten.
need: Being able to query Postgres from Node.js, with Docker on your computer, and knowing what a cache is
time: about 60 min
out: One page that goes from no answer to an instant one, one you can explain not caching, and something to say when the database is down
where: design-lab
checked: 2026-12-31
---
## Explanation

Reg looks after the door of the red panda house at the zoo.

Red pandas sleep most of the day. So the first thing everybody asks when they get to the door is, is it awake?

Reg gets up, goes round the back to the little window, has a look, comes back and says, no. He sits down.

The next person walks up. Is it awake?

### Is it worth a sign?

On the third day he finds a small blackboard and hangs it by the door. **Asleep. I looked at five past ten.**

Every ten minutes he goes round for a look and changes it.

Should everything have a sign? You can work it out. How many people ask the same thing in an hour, how long the trip takes, and how old can the answer be before anyone minds:

```js
const asks = [
  { what: 'Is the red panda awake', perHour: 200, minutes: 3, oldFor: 10 },
  { what: 'Where are the toilets', perHour: 90, minutes: 0, oldFor: 600 },
  { what: 'Is there a feeding this afternoon', perHour: 4, minutes: 3, oldFor: 60 },
];

for (const { what, perHour, minutes, oldFor } of asks) {
  const trips = Math.min(perHour, 60 / oldFor);
  console.log(`${what}? Going each time: ${perHour * minutes} minutes. With a sign: ${Math.ceil(trips) * minutes} minutes`);
}
```

It prints:

```text
Is the red panda awake? Going each time: 600 minutes. With a sign: 18 minutes
Where are the toilets? Going each time: 0 minutes. With a sign: 0 minutes
Is there a feeding this afternoon? Going each time: 12 minutes. With a sign: 3 minutes
```

There are sixty minutes in an hour, and he can’t walk for six hundred of them. He only got through the first two days because the people further back saw how busy he was and wandered off.

For the second line he can point from his chair. A sign saves nothing. The third one saves nine minutes, and it’s one more board to remember to change. You could argue either way.

Choosing what to cache is the same. Pick out the one or two things that take the most effort. Don’t start by hanging a board on every page.

### When did you look?

The most useful part of the sign is the second half.

A little girl stands on tiptoe, reads it to the end, and turns round to her mum. It was asleep at five past ten, and it’s fourteen minutes past now, so it might be awake.

If it only said “asleep”, that would be a promise. Say when you looked, and people can make up their own minds. It’s the same on a page. “Updated at 10.05” is hardly any words, and it saves a lot of arguments.

### On the wrong door

The otter house next door takes up the idea. One day both boards come down for a wash, and they go back the wrong way round.

The sign at the otters says: likes bamboo, doesn’t like the heat.

In a program, every board has a name, and you fetch it by that name. Leave something out of the name and you’ll fetch the wrong one. Leave out the language, and a visitor from France gets the page in English. Leave out whose it is, and Joe sees Priya’s address. The first is embarrassing. The second is a disaster. So when you’re choosing the name, ask: **what does the answer change with?** Whatever that is goes in the name.

Too much is no good either. If the name has the exact second somebody asked in it, everybody gets a brand-new board, and you may as well not have one.

### He wrote down “don’t know” as well

One morning the little window’s all steamed up and he can’t see. Reg is an honest man, and he writes: **don’t know.** Then somebody asks him to help with a ladder, and he’s gone until lunch.

All morning, everybody who comes reads “don’t know”. The steam had cleared in ten minutes.

When the program went to ask, the network happened to drop, and it came back with an error, or with an empty list. If you write that down as if it were an answer, one second of trouble turns into an hour of it. When something’s gone wrong, don’t write it down, or only for a very short time.

### The day the board’s away being mended

This is the worst kind, because most days you can’t see it.

The little blackboard’s been up for two years, and more people come every year. It’s eight hundred an hour now. Then the frame falls apart, the board goes off to be mended, and Reg has to get up again and go round to look.

He finds he can’t keep up. He couldn’t have kept up two years ago. It’s just that there was a board in the way.

So on the day you hang it up, think: if it’s gone one day, can the thing behind it cope? If it can’t, you need something else, even if it’s only stopping people at the door and asking the later ones to wait. And every so often, on a morning when it’s quiet, take the board down yourself and see.

The frame’s been mended, and the new one’s bigger. Somebody’s added a line in chalk at the very bottom, in nice round letters:

I was awake. He didn’t see me.

## Topic · What to cache, and what goes wrong when you do

### Before we start

1. Have you seen a page that says “updated at” with a time? When there isn't one, do you believe it?
2. Have you ever used a cache? Was it to be quicker, or because the thing behind it couldn't cope any more?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
POST-52  The tracking pages stop opening at four in the afternoon

There are two pages on the site.
One is “How long to each area”. It says how many hours East takes on average,
how many West takes, and so on. It's the same for everybody.
The other is “Where's my parcel”. You put in your number and see just yours.
At four, before people finish work, they all come and look. Both pages slow
down together and some don't open at all.
Kofi says add a cache. But where?
- How long to each area: ten minutes old is fine. Even an hour old is better
  than not opening, as long as it says when it's from
- Where's my parcel: if it says it hasn't come and it's already on the
  doorstep, people ring up and shout at us
Dawn
```

The parcel depot, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22 or newer. Then run `docker version`. You should see a part called Server. On Windows use Git Bash, because PowerShell doesn't understand some of the lines below.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `cache` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/cache
```

```bash
cd design-lab/cache
```

Install the package that connects to Postgres. It's downloaded from the internet, so the AI should ask you first:

```bash
npm init -y && npm install pg
```

See whether anybody's using the name `design-cache-pg`. If there's only a line of headings, nobody is. If there's one already, don't start it and don't delete it. Choose another name, and change it everywhere below:

```bash
docker ps -a --filter name=design-cache-pg
```

Then start a Postgres. The first time it has to be downloaded, a few hundred MB, so the AI should ask about that too. You make up the password now, and only this computer can reach the port. If it says 5544 is in use, first delete the one you've just made that couldn't start, with `docker rm -v design-cache-pg`, then change 5544 to 5545 and do it again:

```bash
printf 'Choose a new password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
export PGHOST=127.0.0.1 PGPORT=5544 PGUSER=postgres PGDATABASE=postgres
POSTGRES_PASSWORD=$PGPASSWORD docker run --name design-cache-pg -e POSTGRES_PASSWORD -p 127.0.0.1:$PGPORT:5432 -d postgres:18-alpine
```

The password only stays in this terminal. Run everything that starts with `node` in this one. In a new terminal you'd have to do the `export` lines again.

Create `parcels.sql`. It makes one and a half million parcels, a bit over a hundred MB:

```sql
DROP TABLE IF EXISTS parcels;

CREATE TABLE parcels (
  id integer PRIMARY KEY,
  area text NOT NULL,
  taken timestamptz NOT NULL,
  delivered timestamptz
);

INSERT INTO parcels
SELECT n, (ARRAY['East', 'West', 'South', 'North', 'Riverside', 'Hills'])[1 + n % 6],
       now() - random() * interval '3 days',
       CASE WHEN n % 5 > 0 THEN now() - random() * interval '1 day' END
FROM generate_series(1, 1500000) AS n;

VACUUM ANALYZE parcels;
```

Wait a few seconds and run it:

```bash
docker exec -i design-cache-pg psql -U postgres < parcels.sql
```

The first time, it mentions that `parcels` doesn't exist. That isn't an error.

Create `db.mjs`. Everything that asks the database is in here:

```js not-run
import pg from 'pg';

const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 3000, query_timeout: 3000 });
export const asked = { areas: 0, parcel: 0 };

// How many hours each area takes on average: goes through one and a half million parcels from the beginning
export async function areas() {
  asked.areas += 1;
  const { rows } = await pool.query(`SELECT area, round(avg(extract(epoch FROM delivered - taken)) / 3600, 1) AS hours
    FROM parcels WHERE delivered > taken GROUP BY area ORDER BY area`);
  return { at: Date.now(), rows };
}

// Where's my parcel: there's a primary key, so it goes straight to it
export async function parcel(id) {
  asked.parcel += 1;
  const { rows } = await pool.query('SELECT area, delivered FROM parcels WHERE id = $1', [id]);
  return { at: Date.now(), rows };
}
```

Create `cache.mjs`. This is the only one to change today:

```js not-run
// Remembers nothing for now, and asks every time. load is the function that asks the database
export async function remember(key, seconds, load) {
  return load();
}
```

Create `knock.mjs`. It pretends to be the people at four in the afternoon, sixty a second on each page, for twelve seconds:

```js not-run
import { areas, asked, parcel } from './db.mjs';
import { remember } from './cache.mjs';

const rate = Number(process.argv[2] ?? 60); // how many people a second, for each page
const seconds = 12;
const pages = {
  areas: () => remember('areas', 3, areas),
  parcel: () => {
    const id = 1 + Math.floor(Math.random() * 1500000);
    return remember('parcel:' + id, 3, () => parcel(id));
  },
};
const came = { areas: [], parcel: [] };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const start = performance.now();
const all = [];

for (let i = 0; i < rate * seconds; i += 1) {
  await wait(Math.max(0, start + (i * 1000) / rate - performance.now()));
  for (const page of ['areas', 'parcel']) {
    const from = performance.now();
    all.push(pages[page]().then(
      (answer) => came[page].push({ ms: performance.now() - from, old: Date.now() - answer.at }),
      () => came[page].push({ failed: true }),
    ));
  }
}
await Promise.all(all);


for (const [page, list] of Object.entries(came)) {
  const good = list.filter((one) => !one.failed);
  const ms = good.map((one) => one.ms).sort((a, b) => a - b);
  const at = (part) => Math.round(ms[Math.floor(ms.length * part)] ?? NaN);
  console.log({ page, came: list.length, 'asked the database': asked[page], 'half wait (ms)': at(0.5), 'slowest twentieth (ms)': at(0.95), 'oldest (s)': Math.round(Math.max(...good.map((one) => one.old)) / 100) / 10, 'no answer': list.length - good.length });
}
process.exit();
```

It only remembers things for three seconds, so that we get to see them expire a few times in twelve. The ticket says ten minutes, so for real use you'd write 600.

### Quick checks

Think of a cinema's website for all of these.

1. (Step 1) The “Now showing” page is very slow, and “My tickets” has got slow as well. Does that mean there's something wrong with “My tickets”?
2. (Step 2) You cache every seating plan. The name has the session in it, and also who's looking. What happens?
3. (Step 3) “Now showing” is remembered for a minute. In the second it expires, two hundred people arrive. What happens?
4. (Step 4) The database is down for ten minutes. Out of “Now showing” and “Seats left”, which one can show something old for now?

### Goals

- Go by numbers you measured to pick the page that should be cached, and say why the other one doesn't need it.
- When something expires, have only one person go and ask.
- When the thing behind is down, give people the old answer where you can, with the time on it, and tell them the truth where you can't.

### Leave out

How to install Redis, caching in the browser and in a CDN, and deleting an entry as soon as something changes. The earlier “Redis and caching” covers how to remember, expire and delete. Today's only about what to choose in the design.

### References

- [AWS: what makes caching hard, and what to do about it](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies)
- [RFC 5861: give out the old one for now](https://www.rfc-editor.org/rfc/rfc5861)
- [Google SRE: when one falls and takes the next one with it](https://sre.google/sre-book/addressing-cascading-failures/)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Don't change anything. Run `knock.mjs` once | You can say which page is slow in itself, which one's being dragged down, and which number tells you |
| 2 | Change `cache.mjs` so it remembers an answer for three seconds, and run it again | You've written down how many times each page asked the database, and decided whether “Where's my parcel” stays in the cache |
| 3 | Look at how many times “How long to each area” asked, compare it with how many it should be, and make them the same | It only asks four or five times in twelve seconds |
| 4 | Stop the database for a bit while it's running. Then change `cache.mjs` again, answer Mei's comment, and clean up | “How long to each area” has 0 without an answer, and you can say how many seconds old the oldest was. “Where's my parcel” says something honest |

### Tutor notes and answer key (for the AI only)

Don't type the files out again. Have me copy it from the prompt I pasted. Only `cache.mjs` changes. Keep a copy of each version, `cache-2.mjs`, `cache-3.mjs`, so we can compare.

**Step 1**

Run:

```bash
node knock.mjs
```

It waits three seconds at most. If there's nothing back by then, it counts as no answer. That's set in `db.mjs`. “Half wait” and “slowest twentieth” are in milliseconds, and only count the ones that got an answer. In the output, `areas` is “How long to each area” and `parcel` is “Where's my parcel”.

These are two runs on a Mac from when this was written. They're a long way apart:

| Run | Page | Asked the database | Half wait | Slowest twentieth | No answer |
|---|---|---|---|---|---|
| One | `areas` | 720 | 1893 | 3305 | 64 |
| One | `parcel` | 720 | 1539 | 3008 | 122 |
| Another | `areas` | 720 | 338 | 663 | 0 |
| Another | `parcel` | 720 | 185 | 514 | 0 |

Be sure to cover: it's right on the edge of coping, and there a small difference makes it several times slower. If my computer isn't slow at all, turn up how many come each second, for example `node knock.mjs 120`, and use the same number in all the steps after this.

Have me measure “Where's my parcel” on its own: in `knock.mjs`, change `['areas', 'parcel']` to `['parcel']` for now, run it, and change it back. By itself it only takes a millisecond or two.

If I'm stuck: what do the two pages share? Look for a number in `db.mjs`. Which SQL statement has to count from the beginning? If all ten windows are dealing with slow jobs, where does somebody with a quick one stand?

Ask before moving on: Would it help to go from 10 connections to 100?

Listen for: Probably not. The slow ones need the database to work something out. If they all squeeze in together, that gets even slower.

**Step 2**

Explain first: `remember` looks at whether it's got the answer written down, and whether that's expired. If it's there, hand it over. If not, go and ask, and then write it down.

Change it and run it again. On that Mac, “How long to each area” asked 19 times, and “Where's my parcel” still asked 720 times. On both pages half of the people now waited a millisecond or two at most, and nobody went without an answer.

Have me say it myself: why did one drop from 720 to 19, when the other didn't ask a single time less and still got quicker?

Listen for: “Where's my parcel” has one and a half million numbers. In three seconds hardly any two people ask for the same one, so nobody ever comes back for what you wrote down. It got quicker because “How long to each area” isn't holding up the windows any more.

So “Where's my parcel” doesn't go in the cache. Remembering it doesn't make it any quicker, and it brings two new troubles: it can say a parcel hasn't come when it has, and numbers go into the `Map` and never come out, so the memory keeps growing. Change that page in `knock.mjs` to `return parcel(id);`.

If I'm stuck: when you write an answer down, what do you have to write next to it, to know later whether it's expired? How different are the two counts of asking the database? How long does it take to look one up by primary key?

Ask before moving on: If we remembered every number for an hour, we'd hit more often. Should we cache it then?

Listen for: Still no. What you save is a one-millisecond lookup, and what you pay is that it may be wrong for a whole hour.

**Step 3**

The sum first: twelve seconds, expiring every three, so it should ask 4 times. Why 19?

If I'm stuck: the first person's gone to ask and isn't back yet. How many more turn up in those few dozen milliseconds? They look, and there's nothing written down. Can they see that somebody's already gone to ask? Can you `await` a Promise that somebody else started?

Once it was right, that Mac asked 4 times.

Be sure to cover: this only works inside one process. With four copies, that's four people going to ask. That's few enough, and usually you can leave it at that.

Ask before moving on: The one who went to ask fails. What about the ones waiting with them?

Listen for: They all fail together. So after a failure you have to take out the “already on the way” entry, or the next one to come won't go and ask again. Have me check that mine does.

**Step 4**

Two terminals. Run `node knock.mjs` in this one, count to five, and go to the other one:

```bash
docker pause design-cache-pg
```

When it's finished, bring the database straight back:

```bash
docker unpause design-cache-pg
```

On that Mac, with the version from step 3, 351 people on “How long to each area” got no answer. It expired, somebody went to ask, waited three seconds and heard nothing, and everybody who came in those three seconds was left with nothing too.

Have me change it: when it's expired, give people the old one first and send one person to ask. Only make people wait if it's too old, over sixty seconds, say. For real use, go by the ticket: ask every ten minutes, and an hour old at the most.

With that in, stop the database again: 0 without an answer, and the oldest was 8.8 seconds. “Where's my parcel” still has 420 without one, and that's right. There's no old one to give.

Be sure to cover: if you give out something old, you have to say when it's from. `answer.at` has been there all along, so the page can say “How long to each area, worked out at 4.03 pm”. “Where's my parcel” should say “We can't look this up right now. Please try again in a few minutes, or ring the depot if it's urgent”. It shouldn't say “There's no such number”.

Play Mei and leave one comment: “Let's cache the tracking page for ten minutes too. It'd take a lot of work off the database.”

If I'm stuck: you've handed over the old one, and the trip to ask fails. Who catches that error? She says a lot of work. How many trips would it save? You've got the number. It's been delivered and the page says it hasn't. Who rings up?

Ask before moving on: Once this is live, which number would tell you that the cache has suddenly stopped working?

Listen for: How many times the database is asked, or the share that hit. The page may not be slow yet. That number moves first.

To finish: only delete the `design-cache-pg` that we made today. It goes together with the data in it, and there's no getting it back. If the name was changed, use that one:

```bash
docker rm -f -v design-cache-pg
```

```bash
unset PGPASSWORD
```

### Quick check answers (for the AI only)

1. Not necessarily. They may share the connections to the database, and the slow page has taken them all. Measure it on its own and you'll know.
2. Everybody has their own copy, and hardly anyone can use what somebody else wrote down. It's as good as no cache, and it takes up memory.
3. They all find it's expired and go to the database together. Let one go, and have the others wait for that one or look at the old answer.
4. “Now showing” can, with the time on it. With seats left, an old number gets people's hopes up. Either say so, or check again at the moment they buy.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `cache.mjs` in step 3:

```js not-run
const notes = new Map();
const going = new Map(); // already on the way to ask. Later people wait for the same trip

export async function remember(key, seconds, load) {
  const note = notes.get(key);
  if (note && note.until > Date.now()) return note.answer;
  if (!going.has(key)) {
    going.set(key, load().then((answer) => {
      notes.set(key, { answer, until: Date.now() + seconds * 1000 });
      return answer;
    }).finally(() => going.delete(key)));
  }
  return going.get(key);
}
```

In step 4:

```js not-run
const notes = new Map();
const going = new Map(); // already on the way to ask. Later people wait for the same trip

export async function remember(key, seconds, load, oldest = 60) {
  const note = notes.get(key);
  const age = note ? (Date.now() - note.answer.at) / 1000 : Infinity;
  if (age < seconds) return note.answer;
  if (!going.has(key)) {
    going.set(key, load().then((answer) => {
      notes.set(key, { answer });
      return answer;
    }).finally(() => going.delete(key)));
  }
  if (age < oldest) {
    going.get(key).catch(() => {}); // didn't get an answer, so use the old one for now
    return note.answer;
  }
  return going.get(key);
}
```

To Mei: “I measured it. At sixty people a second, tracking asked the database seven hundred and twenty times in twelve seconds. With a cache it was still seven hundred and twenty, because everybody has a different number. It only takes a millisecond or two by itself. It was slow because the areas page was holding it up, and that one now asks every ten minutes. I'd keep looking parcels up live, so it says delivered as soon as it is.”

### Common mistakes (for the AI only)

- Seeing that both pages are slow, caching both, finding both are quicker, and believing both caches did something.
- Failing to get an answer and remembering an empty list for three seconds as if it were one.
- Not taking out the “already on the way” entry, so after one failure everybody who comes later waits for that same failure for ever.
- Giving out the old one without the time, so people think it's from now.
- Forgetting `docker unpause` and thinking you've broken something.

### Explain it back

1. Take a minute and tell Dawn: why did both pages get quicker when only one of them has a cache?
2. In your own words: what can go wrong when you add a cache?

For the AI only:

1. There are ten windows at the front of the database. Every time somebody opened “How long to each area”, it counted a million and a half parcels from the beginning, and that took up all ten. Tracking a parcel takes no time at all, but those people still had to stand behind them. Now it's counted once and everybody looks at the same answer, so the windows are free, and tracking is quick again all by itself.
2. Readers can see old data, so I decide how old is acceptable and show the time. When a popular entry expires, many requests can hit the database at once, so I let one refresh it and the others wait or get the old value. A wrong key can show one person's data to another. And if the cache goes away, the database may not cope with the full load, so I test that before it happens.

### Next

Some things can't be written down. Everybody needs a new one made, and they all want it in the same hour. Then all you can do is queue.
