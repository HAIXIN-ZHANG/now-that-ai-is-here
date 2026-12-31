---
name: Which numbers to measure: the monitor’s green and customers can’t book
line: Once a minute it’s asked how it’s going. Good as gold, it says, every time.
need: Can start a small server with node and read an async function. Know what a database connection is
time: 60 min
out: A small site that can say how busy it is, and a page of “when it goes wrong, look at these first”
where: courts-watch
checked: 2026-12-31
---
## Explanation

Jess rings Pop every week. How are you going, Pop?

“Good as gold.”

Last winter he slipped in the kitchen and was in bed for two days. Jess rang on one of them. Good as gold, he said.

### He says he’s good, but is he?

A lot of sites have an address for this, often called `/health`. Once a minute somebody asks, are you there? It says yes. If there’s no answer a few times running, somebody gets called.

It’s worth asking. When a program’s stopped altogether, that’s how you find out.

But if it can hear you and answer you, then all you know is that it can hear you and answer you. People can’t pay. People are trying to book a table and watching something go round and round. And it still says yes. It isn’t lying to you. We’re asking too little.

### Four boxes on the fridge

In the holidays Jess goes to stay. Pop lives on the fourth floor with no lift, and he goes down every morning for a carton of milk. She doesn’t ask how he’s going any more. She sticks a sheet of paper on the fridge and draws four boxes on it.

**How long was he gone.** There and back is usually twelve minutes.

**How many times did he go.** One week there’s nothing on the paper at all. He isn’t unwell, he isn’t slow, there’s no bad news of any sort. That’s when you go and knock on the door. It’s the same with a site. No errors at all may mean that nobody got in.

**Did he get the right thing.** One day he comes back very pleased with himself, says he’s got it, and he’s carrying a bottle of vinegar. Programs do that too. The status code’s 200, and open it up and it says “try again later”. So to count mistakes, look at what he’s got in his hand, and don’t only go by what he says.

**How much has he got left.** He used to do four floors in one go. Then he had to stop on the third. Later on it was the second as well. The milk still came home every day. There was nothing wrong in the other three boxes, and this one changed first.

What a program’s got left is whatever there’s only so much of. The database only gives it four connections: how many are taken, and how many are waiting behind them? The disk has 100 GB: how far has it got? Until it runs out, customers don’t feel a thing. The moment it does, they all feel it together.

The people at Google who look after its sites call these the four golden signals: latency, traffic, errors and saturation. Get these four first, and then think about the rest.

### The average trip

Here are ten days, and how many minutes he was gone:

```js
const trips = [12, 11, 13, 12, 70, 12, 11, 65, 12, 13];
const average = trips.reduce((a, b) => a + b, 0) / trips.length;
const sorted = trips.toSorted((a, b) => a - b);

console.log('average', average);
console.log('quick to slow, fifth trip', sorted[4]);
console.log('quick to slow, ninth trip', sorted[8]);
```

It prints:

```text
average 23.1
quick to slow, fifth trip 12
quick to slow, ninth trip 65
```

Twenty-three minutes. But not one of the ten trips took twenty-three minutes. Eight of them were around twelve, and two were over an hour. Mash them together and you can’t see either.

So for how quick something is, line them all up and look at the one standing in a certain place. The one at nine tenths is called p90, and here it’s 65. Nine trips out of ten were no slower than that. The people who ring up to complain are mostly standing behind it.

### Write it down like an electricity meter

A program doesn’t need to write down every trip. It does what an electricity meter does, and only ever goes up. Today it says 8120 and yesterday it said 8112, so that’s eight since yesterday. Whoever’s reading it does the taking away. When the program restarts, it starts again from nought. If the number’s suddenly a lot smaller, it hasn’t gone backwards. Somebody’s put in a new meter.

How quick it was gets written down like that too. Set out a few boxes first, within a quarter of an hour, within half an hour, within an hour, and for every trip add one. It doesn’t take up much room, because there are only those few numbers however many thousand trips there are. What it costs you is that you only know which box it fell in, and not exactly how many minutes. So put the edges of the boxes where you care about them.

You can also stick a label on each number to say which page it was and how it went. Don’t put on who it was. If ten thousand people come, that’s ten thousand more rows, and the machine’s the first to give up. Besides, it’s their business.

### The paper’s in his own kitchen

There’s one thing there isn’t a box for. If one day Pop isn’t well enough to write anything down himself, the paper just stops at the day before.

A program that measures itself has the same trouble. When it falls over, the numbers go with it. So there has to be somebody outside as well, who really comes by every so often the way a customer would, clicks through, buys something, and looks at what they’ve been handed. Only asking how it’s going doesn’t count.

The owner of the corner shop said she’d do it. If he hasn’t come down by ten, she rings upstairs.

Jess did find out about those two trips of over an hour in the end. They were both Wednesdays, when somebody sets up a chessboard outside the shop.

The longer one was the day he lost.

## Topic · Which numbers to measure: the monitor’s green and customers can’t book

### Before we start

1. When something I've made is running, how do I know whether it's all right?
2. Do I know why there's a limit on database connections? If not, one thing's enough to remember: there are only so many, you give them back after using them, and if they're all taken, people queue.
3. Am I on a Mac or on Windows?

It's all on my own computer, with nothing extra to install, nothing to pay, and no real database needed.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Omar (front desk): from a bit after three to four this afternoon,
several people said they couldn't book. It went round and round, and
then it said "try again later". After four it was fine again.

Lou: I've looked at the monitoring, and it's been green all day. It
asks /health once a minute, and it wasn't down once.
Is it their internet at home?

Priti: what I'd like to know is which numbers to look at first next
time, so that nobody says "it's all green" again.
```

First run `node -v`. It has to be 22.18 or later. `cd` to wherever you keep your practice folders, make a file called `make-watch.mjs`, and save this in it exactly as it is:

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-watch';
mkdirSync(root); // If the folder is there already, stop here and overwrite nothing

writeFileSync(root + '/server.mjs', `import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// The database is pretend. There are four connections. If they're all taken you queue, and after two seconds you give up
const size = 4;
let inUse = 0;
const line = [];
const take = () => {
  if (inUse < size) { inUse += 1; return; }
  return new Promise((ok, no) => {
    const one = { ok, timer: setTimeout(() => { line.splice(line.indexOf(one), 1); no(new Error('busy')); }, 2000) };
    line.push(one);
  });
};
const give = () => {
  const next = line.shift();
  if (next) { clearTimeout(next.timer); next.ok(); } else inUse -= 1;
};
async function askDatabase(ms) {
  await take();
  try { await sleep(ms); } finally { give(); }
}

let booked = 0;
const routes = {
  'GET /health': async () => ({ ok: true }),
  'GET /courts': async () => ({ courts: 8 }),
  'POST /book': async () => {
    await askDatabase(40);
    booked += 1;
    return booked % 10 === 0 ? { ok: false, say: 'That court was just taken' } : { ok: true };
  },
  'GET /report': async () => { await askDatabase(3000); return { booked }; },
};

createServer(async (req, res) => {
  const route = req.method + ' ' + req.url.split('?')[0];
  let body;
  try {
    body = routes[route] ? await routes[route]() : { ok: false, say: 'No such page' };
  } catch {
    body = { ok: false, say: 'Try again later' };
  }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}).listen(3200, '127.0.0.1', () => console.log('Open: http://127.0.0.1:3200'));
`);

writeFileSync(root + '/visitors.mjs', `import { setTimeout as sleep } from 'node:timers/promises';

// That hour in the afternoon, squeezed into 24 seconds
const url = 'http://127.0.0.1:3200';
const ask = async (path, method = 'GET') => (await fetch(url + path, { method })).json();
const seen = { booked: 0, 'just taken': 0, 'try again later': 0 };
let slow = 0;
let green = 0;
const all = [];

async function visitor() {
  await ask('/courts');
  const start = performance.now();
  const answer = await ask('/book?who=m' + Math.floor(Math.random() * 900 + 100), 'POST');
  if (performance.now() - start > 1000) slow += 1;
  seen[answer.ok ? 'booked' : answer.say === 'Try again later' ? 'try again later' : 'just taken'] += 1;
}

for (let i = 0; i < 240; i += 1) {
  all.push(visitor());
  if (i % 10 === 0) all.push(ask('/health').then((a) => { if (a.ok) green += 1; }));
  if (i >= 80 && i < 160 && i % 5 === 0) all.push(ask('/report'));
  await sleep(100);
}
await Promise.all(all);
console.log('240 customers came', seen);
console.log('Waited more than a second: ' + slow);
console.log('The monitor asked /health 24 times. Green: ' + green);
`);

writeFileSync(root + '/look.mjs', `// Look at /metrics every two seconds. For names with _total, _count, _sum or _bucket, print how much was added in those two seconds. For the rest, print what it is now
const read = async () => new Map((await (await fetch('http://127.0.0.1:3200/metrics')).text())
  .split('\\n').filter((l) => l && !l.startsWith('#')).map((l) => [l.slice(0, l.lastIndexOf(' ')), Number(l.slice(l.lastIndexOf(' ') + 1))]));
const grows = /_(total|count|sum|bucket)(\\{|$)/;
let before = await read();
let seconds = 0;
setInterval(async () => {
  const now = await read();
  seconds += 2;
  console.log('\\nSecond ' + seconds);
  for (const [name, value] of now) {
    const shown = grows.test(name) ? value - (before.get(name) ?? 0) : value;
    if (shown) console.log('  ' + name + '  ' + Number(shown.toFixed(2)));
  }
  before = now;
}, 2000);
`);
console.log('Done. Now: cd ' + root);
```

Run `node make-watch.mjs`, then `cd courts-watch`. There are three files in it. `server.mjs` is the site. `visitors.mjs` plays that hour in the afternoon again, squeezed into 24 seconds. `look.mjs` isn't needed until step 3. Every two seconds it goes and looks at the numbers you're measuring.

Open two terminals, both in this folder. In one, run `node server.mjs`, and in the other `node visitors.mjs`, and wait 24 seconds. After changing `server.mjs` you have to stop it and start it again. If it says 3200 is taken, change 3200 to something else in all three files.

### Quick checks

1. (Step 1) An online shop's front page opens, and paying keeps failing. What does a monitor say that only watches the front page?
2. (Step 2) When something goes wrong, an address answers with 200, and inside it says “system busy”. Count by status code, and how many errors do you get?
3. (Step 3) At this time of day there are usually three hundred people. Today it's nought, and there isn't a single error. Do you go and look?

### Goals

- Say what `/health` answers, and what it doesn't.
- For one address, record how many came, whether it worked and how long it took, going by what was said and not only by the status code.
- Find one thing that can run out, and measure how much of it's in use and how many are queuing.

### Leave out

Installing Prometheus and Grafana, who gets the alerts, and OpenTelemetry. What's printed here follows the Prometheus text format, but it hasn't really been connected and tried.

### References

<https://sre.google/sre-book/monitoring-distributed-systems/>
<https://prometheus.io/docs/instrumenting/exposition_formats/>
<https://prometheus.io/docs/practices/naming/>
<https://prometheus.io/docs/practices/histograms/>
<https://nodejs.org/api/perf_hooks.html#performancenow>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it as it is, and put what the customers say next to what the monitor says | You can say how many people couldn't book, how many waited more than a second, and how often `/health` was green. You can say why it's always green |
| 2 | Write `measure.mjs`. For every request, record which page, how it went and how long it took. Add a `GET /metrics` that prints the numbers | Run it again, and the three results of `POST /book` add up to 240. As many got “try again later” as on the customers' side |
| 3 | Measure the database connections too: how many there are, how many are taken and how many are queuing. Run it again with `look.mjs` open | You can say in which second the queue started, in which second people first failed, and who was holding on to them |
| 4 | Write a one-page `WATCH.md` with four rows, and one more for looking from outside. Answer Lou in a sentence or two | Every row says what's usual, from where it's wrong, and where to look first when it is |

### Tutor notes and answer key (for the AI only)

**All the way through**

- The numbers are a few different every time. “Twenty-something” is good enough, and they needn't match to the last one.
- Who's holding on to the connections is something I should see for myself in step 3. Don't say it before then.
- Have me copy `make-watch.mjs` without reading it. `server.mjs` does have to be read. Before step 2, have me tell you which lines a booking goes through.

**Step 1**

Say first: don't guess yet whose internet it is. What did each side say? Put them next to each other.

I should see: 240 customers, around 190 booked, twenty or so “just taken”, and twenty-something “try again later”. More than seventy waited over a second. `/health` was green all 24 times.

Always do: the `/health` line answers `ok: true` straight away, and doesn't touch the database. There can be a long queue for the database, and it doesn't know.

“Just taken” isn't an error. It happens every day, and has to be counted separately from “try again later”.

Hints in order: open `server.mjs`, and see what's written after `GET /health`. The twenty-something who couldn't book, what status code did they get? Apart from them, who else isn't happy?

Ask before moving on: Couldn't we just have `/health` ask the database as well?

Listen for: We'd know a bit earlier, but it has a price. It only asks once a minute, so it can't see what happens in between. And if it's connected to something that restarts things automatically, then as soon as the database is slow, a perfectly good site gets restarted along with it, and that's worse. Leave it to answer whether it's there, and measure how busy it is some other way.

**Step 2**

Say first: when a request gets to the end, it leaves three things behind: which page, how it went, and how long it took.

Give the request only: `record(route, result, seconds)` adds things up. `GET /metrics` prints them as text, one to a line, with a name, labels in curly brackets and a number. Like this:

```text
courts_requests_total{route="POST /book",result="ok"} 192
courts_request_seconds_bucket{route="POST /book",le="0.5"} 156
```

Always do:

- There are three results, `ok`, `taken` and `busy`, and they go by what was said. Here the status code's 200 whether it worked or not. Count by that, and there are never any errors.
- `le` means within this many seconds, each one bigger than the last. The quick ones count in every box. The last is `+Inf`, and that's all of them.
- `/metrics` doesn't count itself. Pages that don't exist all go down as `other`, or anybody typing addresses at random could make ten thousand rows.
- `who` doesn't go in the labels.

Hints in order: `performance.now()` gives milliseconds, so divide by a thousand. Use a `Map`, with the name and the labels together as the key. The way it goes when there's an error has to get to `record` as well.

I should see: around 150 within 0.1 seconds, and a bit over 210 within 2 seconds. Divide `_sum` by `_count`, and the average's six or seven hundred milliseconds.

Ask before moving on: If you tell Lou that on average it takes less than a second, what will Lou think?

Listen for: That there's nothing wrong. Really more than six in ten waited less than 0.1 seconds, and about three in ten waited more than a second. Look at the boxes: of the 240, which box is the one at ninety-five per cent in? The one from 2 to 5 seconds.

One more to ask: Why does one of the boxes have to have its edge at 2?

Listen for: After queuing for two seconds, they give up. That's the line customers run into. Put the edges where you care, and you can tell the two sides apart.

**Step 3**

Say first: everything we've measured so far is something customers have already run into. Is there anything that changes before they do?

Always do: `courts_db_size`, `courts_db_in_use` and `courts_db_waiting`. These three are how things are this minute. They go up and down, and don't only add up. Look when somebody asks.

Start `node look.mjs` first, and straight after that `node visitors.mjs`.

I should see: for the first 8 seconds, 0 or 1 taken. At second 10, all four taken and a few queuing, and nobody's failed yet. At second 12 there are a dozen or more in the queue. Only at second 14 do the first few `busy` turn up. Around second 20 it goes down again.

Who it is: `GET /report`, which turns up around second 12 and isn't usually there. It's only written down when it's finished, and each one takes three seconds or more, so they started coming in second 8 or 9. There's one every so often, and between them they've got all four connections. Have me find it in what `look.mjs` prints, and then check it in `server.mjs`.

Hints in order: which page isn't usually there, and only turned up then? How long does one take? That's `_sum` divided by `_count`. It only looks every two seconds, so anything that comes up and goes away in between gets missed.

Ask before moving on: If we go from 4 connections to 40, is it fixed?

Listen for: Here it would be, because the database is pretend. A real one can run out of strength as well. Give it too many, and it's the database that falls over. First ask why the report takes three seconds and why it keeps coming, and whether it can have a connection of its own, or be worked out ahead and stored.

Once I've said it's the report, play Lou: “Oh. That's the new big screen. I turned it on a bit after three. It refreshes by itself. I turned it off at four.”

**Step 4**

Say first: if you measure and don't look, you may as well not measure. So write only five rows, and for each one be able to say what you'd do when you see it.

What it can look like, with my own numbers in it:

| What to look at | Usual | Wrong | Look here first |
|---|---|---|---|
| Bookings per minute | About the same as this time last week | Half of that, or nought | Whether the front page opens |
| `busy` when booking | 0 | Some for five minutes running | Whether the connections are all taken |
| Booking, ninety-five per cent within how many seconds | 0.1 seconds | More than 1 second | Which page suddenly has more, or got slower |
| Waiting for a connection | 0 | Not 0, and still not after a minute | Who's held one the longest |
| Really book once from outside and cancel it, every five minutes | It works | It failed twice | The four rows above |

It doesn't matter if my numbers are different from these, as long as I can say why I put them there. Choose one, look at it for two weeks, and then change it.

For Lou, something like: “It wasn't their internet. In those 24 seconds, twenty-something out of 240 people couldn't book, and more than seventy waited over a second. The green light asks whether it's there, not whether you can book. The report on the big screen holds a connection for three seconds each time. It had all four, so the bookings had to queue. Please leave it off until we've changed it. From now on, look at these five rows.”

Ask before moving on: If all five rows are fine, can you say nothing's wrong?

Listen for: No, only that nothing's wrong with these. If an email didn't go out or a price was worked out wrong, you can't see it here. Every time something happens that nobody saw, think about whether there should be another row, and which one could go.

Once it's really online, `/metrics` is only for ourselves. It mustn't open from outside.

### Quick check answers (for the AI only)

1. That everything's fine.
2. None.
3. Yes. If nobody's coming, it may be that nobody can get in.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `measure.mjs`:

```js
const counts = new Map(); // These only ever go up
const steps = [0.1, 0.5, 1, 2, 5]; // seconds

const add = (name, labels, by = 1) => {
  const key = name + '{' + Object.entries(labels).map(([k, v]) => k + '="' + v + '"').join(',') + '}';
  counts.set(key, (counts.get(key) ?? 0) + by);
};

export function record(route, result, seconds) {
  add('courts_requests_total', { route, result });
  for (const le of steps) if (seconds <= le) add('courts_request_seconds_bucket', { route, le });
  add('courts_request_seconds_bucket', { route, le: '+Inf' });
  add('courts_request_seconds_sum', { route }, seconds);
  add('courts_request_seconds_count', { route });
}

// now is how things are this minute, like { courts_db_in_use: 3 }, and only looked at when somebody asks
export const show = (now) =>
  [...counts, ...Object.entries(now)].map(([name, value]) => name + ' ' + value).join('\n') + '\n';
```

At the top of `server.mjs` there's one more line, `import { record, show } from './measure.mjs';`, and the last part turns into:

```js
createServer(async (req, res) => {
  const route = req.method + ' ' + req.url.split('?')[0];
  if (route === 'GET /metrics') {
    res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    return res.end(show({ courts_db_size: size, courts_db_in_use: inUse, courts_db_waiting: line.length }));
  }
  const start = performance.now();
  let result = 'ok';
  let body;
  try {
    body = routes[route] ? await routes[route]() : { ok: false, say: 'No such page' };
  } catch {
    body = { ok: false, say: 'Try again later' };
    result = 'busy';
  }
  if (body.say === 'That court was just taken') result = 'taken';
  record(routes[route] ? route : 'other', result, (performance.now() - start) / 1000);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}).listen(3200, '127.0.0.1', () => console.log('Open: http://127.0.0.1:3200'));
```

### Common mistakes (for the AI only)

- Counting `/metrics` and `/health` in “how many people came”, so that on a day nobody comes, you can't see it.
- Only recording the way it goes when it works. The failures never get to `record`.
- Starting the clock once it's got a connection, and then the two seconds in the queue are gone.
- Looking at the total and not at how much was added in these two seconds. It only gets bigger, and you can't see anything change.
- Adding thirty numbers at once, and not one where you can say what you'd do when you see it.

### Explain it back

1. Tell Lou: the monitoring was green the whole time, so how could there be people who couldn't book?
2. What would you monitor first on a web service, and why?

For the AI only: That light only asks one thing a minute, are you there? The site was there, so it was green. Nobody was asking for the customers, can you book? Now we look at a few more things: how many came, how many couldn't book, how long they waited, and whether there are enough connections. For the second: I start with how many requests come in, how many fail, how long they take, and how full the limited parts are, like database connections. I count failures by what the user actually got, not only by status code. I look at the slowest few percent instead of the average, and I also run a real booking from outside, because the service can't report that it's gone.

### Next

These numbers can say where something's wrong. They can't say who it happened to, or why. For that you go through the log, and the next topic's about writing one that can be searched.
