---
name: One machine first: how long until you need a second?
line: There’s only one dentist. Now there are two chairs.
need: Being able to write a simple API in Node.js and use a terminal
time: about 55 min
out: A bend you measured yourself, and one clear sentence that says when you need a second machine
where: design-lab
checked: 2026-12-31
---
## Explanation

There’s one dentist on our street, Dr Moss. One room, one chair.

An injection takes ten minutes to work. For those ten minutes the patient lies there looking at the ceiling, and Dr Moss sits next to them, looking at the ceiling as well. There are six people in the waiting room.

Then Dr Moss buys another chair and puts it in the storeroom next door. Injection in here, off to look at a tooth in there.

It’s still one dentist. There are two people in the waiting room.

### First see whether anybody’s standing about

When one machine isn’t fast enough, the first thing you think of is buying another. Before you do, have a look at the one you’ve got. Is it really busy, or is it looking at the ceiling?

Computers these days have more than one core. It’s like a practice with several dentists in it. But when an ordinary Node.js program is working something out, it only uses one of them. The others aren’t being lazy. Nobody’s called them.

Run several copies of the same program on the same machine, have them share one front door, and give each new arrival to one of them. That’s the cheapest way there is to take on staff. Most languages and frameworks have a ready-made way to do it, and they all call it something else: workers, processes, instances.

### It isn’t a line, it’s a bend

So how busy is full?

Most people would say a hundred per cent. Ninety-nine’s still fine, and it only falls over after that.

But people don’t arrive neatly. There’s nobody for a while, and then there are three. One’s in and out with a filling, and the next one needs a wisdom tooth pulled. Once you allow for that kind of bad luck, the waiting goes something like this. Say one patient takes twenty minutes on average:

```js
const each = 20; // minutes for one patient, on average

for (const busy of [50, 80, 90, 95]) {
  console.log(busy + '% busy, average wait ' + Math.round((each * busy) / (100 - busy)) + ' minutes');
}
```

It prints:

```text
50% busy, average wait 20 minutes
80% busy, average wait 80 minutes
90% busy, average wait 180 minutes
95% busy, average wait 380 minutes
```

From fifty to eighty you can put up with it. From ninety to ninety-five they’re only a tiny bit busier, and people sit there for another three hours and more. It’s a line that bends upwards, and it bends a long way before a hundred.

That’s the simplest kind of queue in the textbook, and a real practice won’t match it to the minute. The shape’s right, though: **when you’re nearly full, a little bit more makes it a lot slower**.

So when you measure how much a machine can take, you go as far as the bend and then come back a good way. You leave that for rainy days, and for the day the practice round the corner is shut.

### Take somebody on, and you find out what was only in one head

Dr Moss has a lot in there. Don’t touch Mrs Webb’s left side. Tell Callum a joke first, because he’s frightened. How many patients we’ve had today. When there’s only one of you, that’s the quickest way. You never have to look anything up.

Then Dr Nguyen joins the practice. On the first morning Dr Nguyen asks, what number’s next?

They both call out fourteen.

Programs are the same. Whatever’s in a variable, or in a folder on that machine, is in this one copy’s head. As long as there’s one copy, it’s always right. The day you start a second one, you find out what should have belonged to everybody.

It has to go somewhere they can all see it. A database will do, or Redis. When that’s done, how many copies you run, and on how many machines, is entirely up to you.

### The second one often isn’t because you’re slow

One day it’s Dr Moss who’s got toothache, and a jaw too swollen to open. This is before Dr Nguyen came. The practice was shut for three days.

There wasn’t a single person waiting in those three days. It wasn’t busy. It wasn’t busy at all.

So there are two different reasons for wanting a second machine. One is that you’re busy: you’re using every core, and you’ve still reached the bend. The other is that when this one goes, everything stops, and you can’t afford that. The second one’s got nothing to do with how many people there are. You might get ten a day and still not be able to afford it.

What you buy looks the same either way. It’s one more machine. But when people buy it for the first reason, both machines often end up in the same room, plugged into the same socket. And on the day the power goes, they go dark together.

The second one isn’t free either. Somebody has to stand at the door and send people the right way. Both sides have to have the same things in them. And when something goes wrong, you first have to work out which one it was.

It’s Dr Nguyen who looks after Dr Moss’s teeth these days.

Dr Moss lies down, the light goes on, and Dr Moss says, just leave the one on the left alone. I know, says Dr Nguyen. It’s in the book.

## Topic · One machine first: how long until you need a second?

### Before we start

1. How many cores does your computer have? It's fine if you don't know. We'll see in a minute.
2. In a back end you've built, is there anything that's only kept in a variable? Where does it go when you restart?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
WATER-31  The route page at seven in the morning

We deliver the big bottles for water coolers. At seven every morning the
drivers open their phones and tap “Plan my route”. It takes their nine stops
for the day, puts them in the shortest order, and gives them a job number.
Right now that's six hundred drivers, and they've all tapped within about
fifteen seconds. In spring we open in two more cities. That'll be fifteen
hundred altogether.
They need to see it within a second of tapping.
Last month the power was off in the server room for forty minutes. Six hundred
people stood around in the yard, and the phones at the depot never stopped.
How many machines do we need?
Lorraine
```

The people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash. There are no other packages to install.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `one-machine` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/one-machine
```

```bash
cd design-lab/one-machine
```

Create `route.mjs`. This is what plans the routes. The number after it is how many copies to run, all behind one front door:

```js
import cluster from 'node:cluster';
import http from 'node:http';

const workers = Number(process.argv[2] ?? 1);

if (cluster.isPrimary) {
  for (let i = 0; i < workers; i += 1) cluster.fork();
  cluster.on('exit', () => process.exit(1));
  console.log('Open at http://127.0.0.1:4100 with ' + workers + (workers === 1 ? ' process' : ' processes'));
} else {
  let today = 0; // how many job numbers have gone out today
  http.createServer((req, res) => {
    const stops = JSON.parse(new URL(req.url, 'http://127.0.0.1').searchParams.get('stops'));
    const metres = shortest(stops);
    today += 1;
    res.end(JSON.stringify({ no: today, metres }));
  }).listen(4100, '127.0.0.1');
}

// Start from the depot at [0, 0], try the stops in every order, and keep the shortest
function shortest(stops) {
  let best = Infinity;
  const walk = (from, left, sofar) => {
    if (left.length === 0) best = Math.min(best, sofar);
    for (const to of left) walk(to, left.filter((stop) => stop !== to), sofar + Math.hypot(to[0] - from[0], to[1] - from[1]));
  };
  walk([0, 0], stops, 0);
  return Math.round(best);
}
```

Create `knock.mjs`. It pretends to be the drivers. They arrive by the clock and don't wait for the one before to leave:

```js
import http from 'node:http';

const rates = process.argv.slice(2).map(Number);
const seconds = 5;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const stops = () => Array.from({ length: 9 }, () => [Math.round(Math.random() * 3000), Math.round(Math.random() * 3000)]);

function ask() {
  const start = performance.now();
  return new Promise((ok) => {
    const req = http.get('http://127.0.0.1:4100/?stops=' + JSON.stringify(stops()), { agent: false, timeout: 10_000 }, async (res) => {
      let body = '';
      for await (const chunk of res) body += chunk;
      ok({ ms: performance.now() - start, no: JSON.parse(body).no });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', () => ok({ failed: true }));
  });
}

// Arrive by the clock, without waiting for the one before to leave
for (const rate of rates) {
  const all = [];
  const start = performance.now();
  for (let i = 0; i < rate * seconds; i += 1) {
    await wait(Math.max(0, start + (i * 1000) / rate - performance.now()));
    all.push(ask());
  }
  const came = await Promise.all(all);
  const good = came.filter((one) => !one.failed);
  const ms = good.map((one) => one.ms).sort((a, b) => a - b);
  const at = (part) => Math.round(ms[Math.floor(ms.length * part)] ?? NaN);
  console.log({ 'a second': rate, 'half wait (ms)': at(0.5), 'slowest twentieth (ms)': at(0.95), 'no answer': came.length - good.length, 'same number': good.length - new Set(good.map((one) => one.no)).size });
}
```

Open a terminal, run `node route.mjs 1` and leave it running. If it says 4100 is in use, change 4100 to 4101 in both files. Open another terminal in the same folder, and run every `knock.mjs` below in that one. To stop `route.mjs`, go to its terminal and press Ctrl + C.

### Quick checks

Think of a library for all of these. Readers look for books on a web page, and there's one machine behind it.

1. (Step 1) The librarian says the machine's ninety per cent busy, so there's ten left and no hurry. What do you say?
2. (Step 2) The machine has eight cores and the program only fills one. Do you buy a machine first, or do something else first?
3. (Step 3) The program keeps “visitors today” in a variable. When there are three copies running, what does the number on the page do?
4. (Step 4) Nobody looks for books between ten at night and seven in the morning. Does it matter if it's down then? How do you know?

### Goals

- Measure where one machine starts to get slow, and say that it's a bend and not a line.
- Use all the cores on the one machine first, and find what goes wrong once there are several copies.
- Write “we need a second one” as one sentence, saying whether it's because you're busy or because you can't afford to stop.

### Leave out

How to set up a load balancer, adding and removing machines automatically, making the calculation itself faster, and containers and Kubernetes.

### References

- [Node.js: cluster](https://nodejs.org/api/cluster.html)
- [Node.js: how many can run at once](https://nodejs.org/api/os.html#osavailableparallelism)
- [The twelve-factor app: processes that don't remember](https://12factor.net/processes)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out how many arrive each second. Then measure one copy of `route.mjs`, and keep going until it bends | A table, and you can say from how many a second it gets slow, and how far that is from today and from next year |
| 2 | Change to 4 copies and measure again | You can say where the bend has moved to. If you didn't reach it, write “no bend up to 160” |
| 3 | Look at the “same number” column, find out why, and fix it | With 4 copies running, “same number” is 0 |
| 4 | Stop `route.mjs` while you're measuring. Then write Lorraine an answer, and reply to Jess's comment | The answer says how many machines, and what each one is there for. There's also a line about when to add more |

### Tutor notes and answer key (for the AI only)

Don't type the two files out again. Have me copy it from the prompt I pasted.

**Step 1**

The sum first: six hundred drivers in fifteen seconds is 40 a second. Fifteen hundred next year is 100 a second.

See how many cores I've got:

```bash
node -e "console.log(os.availableParallelism())"
```

Measure:

```bash
node knock.mjs 20 40 60
```

Each speed runs for five seconds. “Slowest twentieth” is how long the fifth from last out of a hundred had to wait, in milliseconds.

When this was written, on a Mac with 12 cores:

| Copies | A second | Half wait | Slowest twentieth | Same number |
|---|---|---|---|---|
| 1 | 20 | 23 | 24 | 0 |
| 1 | 40 | 19 | 19 | 0 |
| 1 | 60 | 363 | 668 | 0 |

Be sure to cover: these numbers only tell you about that Mac at that moment. On the same computer, with another program busy next to it, the slowest at 40 a second waited 584 milliseconds. Mine may be twice as fast or half as fast, so we go by what I measure myself.

If mine hasn't bent by 60, go up, 80, 120. If it's bent at 20, come down, 5, 10. The point is to find the bend.

If I'm stuck: roughly how many milliseconds does one route take? How many fit in a second? From which row on do later people wait longer than earlier ones? How far is 40 from the bend?

Ask before moving on: You measured 40 on your own computer. Can you tell Lorraine the server will cope?

Listen for: No. The server's cores aren't the same, and other things are running on it. You can use the shape. The number has to be measured again on the real machine, and you leave some room.

**Step 2**

Stop it, change to `node route.mjs 4`, and measure again:

```bash
node knock.mjs 40 60 100 160
```

On that Mac, from 40 to 160, half of them waited about twenty milliseconds, and the slowest hardly any longer. It never reached a bend.

On a computer with fewer cores, 4 copies aren't necessarily quicker than 2, because the program doing the knocking needs one as well. Write down what you see.

If I'm stuck: is one person's wait any shorter than with one copy? If it isn't, what do more copies help with? Would next year's 100 get through?

Ask before moving on: Would 100 copies be faster still?

Listen for: No. There can't be more of them really working than there are cores. The rest take turns, and every copy uses memory.

**Step 3**

Let me see the “same number” column for myself first. Don't tell me why. Have me look in `route.mjs` for whose head today's job number is in.

If I'm stuck: there are 4 copies, and what number does each one start from? Is there one among these processes that they all know, and that there's only one of? In `cluster`, `process.send` talks upwards and `worker.send` talks downwards.

Be sure to cover: only one place gives out the numbers. On one machine that can be the process in charge. Once there are two machines, there are two in charge as well, and the numbers clash again. By then it has to be in the database.

Ask before moving on: If the process in charge restarts, what number does it start from?

Listen for: From 1 again, and it clashes with the ones from this morning. In a database it survives a restart, and two machines can share it. That goes in the answer to Lorraine.

**Step 4**

Run `node knock.mjs 20` in one terminal, and after two seconds press Ctrl + C in the other one. Look at the “no answer” column. On that Mac, sixty out of a hundred never got one.

Have me think about the two reasons separately: busy, and can't afford to stop.

There's an answer to compare with in the reference result. It comes to two machines, and not on the same power supply. It isn't because it's slow. One machine with several copies will probably do for next year too. It's because of those forty minutes without power.

Play Jess and leave one comment: “One machine with 4 copies is plenty fast. If we buy another, doesn't it just sit there?”

Be sure to cover: about the speed, she's right. About it sitting there, she's right too, and those forty minutes are exactly what we're paying for. If it really is too dear, there are other ways: work out the routes the night before and send them to the drivers' phones, and then they can leave even if it's down in the morning. Let me weigh that up myself. Are the nine stops settled the night before?

If I'm stuck: when the power went last month, what was Lorraine really worried about? Where does the second one have to be, to be any use when the power goes? And where does the place that gives out the numbers have to move to?

Ask before moving on: Now there are two. How busy can each one be on a normal day and still be safe?

Listen for: Less than half. When one goes, the other has to take everything. If they're both seventy per cent busy and one falls over, the other goes down with it.

### Quick check answers (for the AI only)

1. The bend's probably behind us already. Look at how long readers are waiting, especially the slowest few. Don't wait for a hundred.
2. Run more copies on this one first, and then measure.
3. Each of the three keeps its own count. Refresh and the number jumps up and down, and it's lower than the real one.
4. You have to ask. You can't guess. Perhaps another machine comes to collect data in the middle of the night. Or perhaps nobody really uses it, and then that's when you do repairs.

### Reference result (for the AI only)

For comparison only. Don't hand it over. Two changes in `route.mjs`. In the part that's in charge, under `cluster.on('exit', …)`, add:

```js continues
  let today = 0; // the only place that counts
  cluster.on('message', (worker, id) => { today += 1; worker.send({ id, no: today }); });
```

In the part that does the work, take out `let today = 0` and put:

```js continues
  let asked = 0;
  const waiting = new Map();
  process.on('message', ({ id, no }) => { waiting.get(id)(no); waiting.delete(id); });
  const takeNo = () => new Promise((ok) => { asked += 1; waiting.set(asked, ok); process.send(asked); });
```

Put `async` in front of the function in `createServer`, take out `today += 1`, and change the line that answers to:

```js continues
    res.end(JSON.stringify({ no: await takeNo(), metres }));
```

To Lorraine:

```text
We need two, in two places, not on the same power supply.

For speed, one's enough. I ran 4 copies on one machine and measured it on my
own computer. At 160 a second it still isn't slow, and next year is 100 a second.
When we've got the real server I need to measure it again. That number doesn't
just carry over.
The second one is for when the power goes. In those forty minutes last month,
the fastest machine in the world wouldn't have helped.
The job numbers have to move into the database, or the two machines will give
out the same ones. The database needs a plan for power cuts as well. That's a
separate ticket.
When we'd add more: if the slowest ones in the morning wait over half a second,
or if either machine is more than forty per cent busy on a normal day.
```

To Jess: “I agree about the speed, so that's not what we're buying it for. Most days the second one's idle. On the day the power goes, it isn't. If we could send the routes to the phones the night before, I'd be happy not to buy it. I'll ask Lorraine what time the nine stops are settled.”

### Common mistakes (for the AI only)

- Waiting for one to come back before sending the next. However you measure it, it never gets slow.
- Only looking at how long half of them wait, and not at the slowest.
- Seeing the same number twice and changing it to a long random string. The drivers can't read that out over the phone.
- Putting the second machine next to the first and saying it's for power cuts.
- Saying “it can take 160 a second” without saying on which computer, or that that's just where you stopped measuring.

### Explain it back

1. Take a minute and tell Lorraine: when one machine's plainly fast enough, why have a second one?
2. In your own words: when would you add a second server?

For the AI only:

1. When everybody taps in the morning, one machine running several copies has time for all of them. But it's like the six hundred drivers. They all depend on that one power line, and when it goes, being fast doesn't help. The second one is somewhere else. On a normal day they share the work, and if one goes, the other carries on with the routes.
2. For one of two reasons. Either the first machine is busy on every core and response times are starting to climb, or I can't afford to be down when it fails. Before that, I'd run more processes on the machine I have, and move anything kept in memory to a shared store, so a second server gives the same answers.

### Next

There's enough machine now. But eight hundred people are all asking the same thing, and every time it's worked out from the beginning. Couldn't we write it down?
