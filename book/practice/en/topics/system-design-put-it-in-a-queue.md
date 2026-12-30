---
name: Put it in a queue: people leave, the work gets done later
line: The chemist takes your prescription, gives you a number and says, come back at four.
need: Being able to run files with Node.js, and working out how many come each second and how long one takes
time: about 55 min
out: A table you measured yourself, with how many workers and how long the last person waits, and an “about three minutes” you’d be willing to say to somebody’s face
where: design-lab
checked: 2026-12-31
---
## Explanation

There’s still a chemist on the old high street who makes up creams by hand.

You hand over the prescription, he reads it, weighs everything out and tips it into a little pot on the hotplate. A pot takes forty minutes. The shop has two pots and two chairs.

People used to wait. An old lady sits on one of the chairs, and her shopping sits on the other. The third person stands in the doorway, which blocks it, and the fourth thinks the shop’s shut and goes home.

Then one day the chemist cuts up some paper and writes numbers on it. Leave the prescription here, take a number with you.

### What you get, and what you don’t

The doorway empties at once. People are in and out in a minute, off to the shops or to pick up the kids.

But the cream isn’t made any faster. It’s still two pots, and it’s still forty minutes.

A queue is that pile of numbers. The job gets written down, you say “got it” straight away, and somebody behind works through them at their own speed. What you get is that nobody has to stand there and wait, and when a crowd turns up at once the door doesn’t come off. What you don’t get is any more done in a day.

So before you put something in there, ask: **does this person need the answer now?** With a cream they don’t, and a number’s fine. But suppose one of the things on the prescription is out of stock. That has to be said to their face. If you take it in and tell them forty minutes later that you can’t make it, they’ll tear up their number in front of you. Whatever you can see straight away, look at first. Then hand out the number.

### Too many in the morning, paid back in the afternoon

Two pots at forty minutes each make three jars an hour. From nine to twelve, five people come in every hour. In the afternoon it’s one an hour:

```js
const canDo = 3; // jars they can finish in an hour
let waiting = 0;

for (let hour = 9; hour <= 15; hour += 1) {
  const came = hour < 12 ? 5 : 1;
  waiting = Math.max(0, waiting + came - canDo);
  console.log(hour + ':00 to ' + (hour + 1) + ':00, ' + came + ' came in, ' + waiting + ' still to do');
}
```

It prints:

```text
9:00 to 10:00, 5 came in, 2 still to do
10:00 to 11:00, 5 came in, 4 still to do
11:00 to 12:00, 5 came in, 6 still to do
12:00 to 13:00, 1 came in, 4 still to do
13:00 to 14:00, 1 came in, 2 still to do
14:00 to 15:00, 1 came in, 0 still to do
15:00 to 16:00, 1 came in, 0 still to do
```

By twelve hardly anybody’s coming in, and yet the pots don’t stop until three. It takes the afternoon to pay back what the morning ran up.

It’s easy to look at a page, see that fewer people are coming, and think it’s over. That’s exactly when they’re flat out in the back.

### The other kind: a bit too much every day

That was a rush and then a lull, and a queue is just the thing to smooth it out.

The other kind is four people an hour from morning till night. It’s only one too many. You’d hardly notice. At closing time on the first day there are seven left. On the second, fourteen. By Saturday, if you take a number today you get your cream next week.

There’s nothing wrong with the queue there. It’s the pots. Get another pot, or turn forty minutes into thirty, or put a sign on the door: **no more numbers today.** It doesn’t look good, but it’s better than taking something in that you can’t make.

And that’s the thing to fear once you’ve got a queue. Without one, nobody can get in the door and everyone can see it. With one, it’s all neat and tidy at the front, and the pile of paper in the back gets higher and higher.

### Look at the oldest one

Before he goes home, the chemist goes through the numbers. He doesn’t count them. He looks at the one on the bottom, to see what time it’s from.

Twenty could be done in a day. Three, if the one on the bottom is from yesterday, means something’s gone wrong. Perhaps the prescription’s slipped down behind the counter. Perhaps one of the pots has cracked and nobody’s said.

That’s the number to watch in a program too: of everything in the queue, how long has the oldest one been waiting? If it’s longer than you promised, sound the alarm.

Once he really did find one from the month before. The prescription was there, the jar was there, and nobody had come.

He rang the number on the prescription. Oh, that, they said. It cleared up weeks ago.

## Topic · Put it in a queue: people leave, the work gets done later

### Before we start

1. Have you ever pressed something on a web page and watched it spin for ages? Did you wait in the end, or press it again?
2. When you've pressed a button like “Export” or “Generate”, did it tell you how long it would take? Was it right?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
RUN-77  Finisher certificates. Last year the finish line got completely jammed

When people finish they scan a code, tap, and get a certificate they can print
with their name and time on it.
Last year you tapped and it just kept spinning, so everybody kept tapping.
Six thousand people are running this year. In the busiest ten minutes, twelve
hundred of them will cross the line.
One certificate takes the server 1.3 seconds to draw.
- When you tap, something has to happen straight away
- Most people can have it within two minutes, and it should say roughly how long
- Anyone standing next to the podium needs it within ten seconds. The announcer's
  there with a microphone, waiting
How many machines do we need drawing in the back?
Trish
```

The race, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash. There are no other packages to install.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `queue` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/queue
```

```bash
cd design-lab/queue
```

Create `medal.mjs`. It draws the background of a certificate, and really does work it out dot by dot:

```js not-run
import { crc32, deflateSync } from 'node:zlib';

// Draws the background of a certificate, a medal made of rings, as a PNG. It really does the sums, so it really takes time
export function draw(no, width = 3000, height = 2000) {
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const far = Math.hypot(x - width / 2, y - height / 2);
      const ring = far < 750 ? 0.5 + Math.sin(far / 22 + no) / 2 : 1;
      const at = y * (width * 3 + 1) + 1 + x * 3;
      rows[at] = 250 - 40 * (1 - ring) - (y / height) * 20;
      rows[at + 1] = 240 - 90 * (1 - ring) - (x / width) * 20;
      rows[at + 2] = 225 - 190 * (1 - ring);
    }
  }
  const part = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(rows, { level: 6 })), part('IEND', Buffer.alloc(0))]);
}
```

Create `line.mjs`. This is the only one to change today:

```js not-run
// Whose turn is next. For now it's first come, first served
export function next(line) {
  return line.shift();
}

// When we take one in, say roughly how many seconds they'll wait. For now it says nothing
export function promise(line, one, workers, each) {
  return null;
}
```

Create `race.mjs`. It pretends to be the finish line:

```js not-run
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { next, promise } from './line.mjs';
import { draw } from './medal.mjs';

const [way, ...numbers] = process.argv.slice(2);
const [workers = 1, rate = 20, seconds = 10] = numbers.map(Number);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const now = () => performance.now() / 1000;

if (process.send) {
  // The workers at the back: get a number, draw one, say it's done
  process.on('message', (no) => { draw(no); process.send(no); });
} else {
  const started = now();
  writeFileSync('medal.png', draw(1));
  for (let i = 2; i <= 10; i += 1) draw(i);
  const each = (now() - started) / 10;
  console.log('Drawing one takes ' + each.toFixed(2) + ' seconds');

  const all = [];
  const line = [];
  let most = 0;
  let left = rate * seconds;
  let finish;
  const finished = new Promise((ok) => { finish = ok; });
  const done = (one) => { one.done = now(); left -= 1; if (left === 0) finish(); };

  const hands = way === 'queue' ? Array.from({ length: workers }, () => fork(fileURLToPath(import.meta.url))) : [];
  const free = [...hands];
  const give = () => {
    while (free.length > 0 && line.length > 0) {
      const hand = free.pop();
      const one = next(line);
      hand.once('message', () => { done(one); free.push(hand); give(); });
      hand.send(one.no);
    }
  };
  await wait(500);

  const start = now();
  for (let i = 0; i < rate * seconds; i += 1) {
    await wait(Math.max(0, (start + i / rate - now()) * 1000));
    // One in every twenty is standing next to the podium, waiting
    const one = { no: i, stage: i % 20 === 19, came: start + i / rate };
    all.push(one);
    if (way === 'queue') {
      one.said = promise(line, one, workers, each);
      line.push(one);
      give();
    } else {
      draw(one.no);
      done(one);
    }
    one.answered = now();
    most = Math.max(most, line.length);
  }
  const closed = now();
  await finished;
  for (const hand of hands) hand.kill();

  const worst = (list, from, to) => Number(Math.max(0, ...list.map((one) => one[to] - one[from])).toFixed(1));
  const told = all.filter((one) => one.said != null);
  console.log({
    'longest until it answers': worst(all, 'came', 'answered'),
    'longest wait for a certificate': worst(all.filter((one) => !one.stage), 'came', 'done'),
    'longest wait at the podium': worst(all.filter((one) => one.stage), 'came', 'done'),
    'most in the queue': most,
    'still working after the last one came': Number(Math.max(0, ...all.map((one) => one.done - closed)).toFixed(1)),
    'said and real, furthest apart': told.length ? Number(Math.max(...told.map((one) => Math.abs(one.done - one.came - one.said))).toFixed(1)) : 'said nothing',
  });
}
```

Run `node race.mjs direct` once. It takes twenty or thirty seconds. When it's done, open `medal.png` and have a look. It's the background with a medal on it, and no name yet.

So that you don't have to wait ten minutes, time is cut to a tenth here. In real life one takes 1.3 seconds and 2 people come each second. Here one takes about 0.13 seconds and 20 come each second. So when you measure 1 second, read it as 10.

### Quick checks

Think of a print shop for all of these. People upload files on a web page, and the shop has two printers.

1. (Step 1) The shop's page only says “got it” when the printing's finished. What will people do?
2. (Step 2) The printers do two jobs a minute between them. For half an hour at lunch, three a minute come in. At the end of that half hour, how long does the last person wait?
3. (Step 3) It's nearly closing time. One job belongs to somebody standing at the counter, and forty others are being picked up tomorrow. What order do you print them in?
4. (Step 4) The page isn't slow and there are no errors. Which number tells you that the back can't keep up?

### Goals

- Tell which part has to answer straight away and which part can be done later in the back.
- Work out how many workers you need, then measure and see if they agree.
- Tell people a waiting time, and know which number to watch, so an alarm goes off when the back can't keep up.

### Leave out

Whether what's in the queue is still there after a restart, who takes over when the power goes halfway through a job, and what to do when the same job runs twice. Those are in the topic on moving slow work to the background. Today's queue is only in memory, and it's gone as soon as you close it. You couldn't run a real race on it.

### References

- [AWS: queues that get too long](https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs)
- [Google SRE: how long a queue should be](https://sre.google/sre-book/addressing-cascading-failures/)
- [Node.js: fork](https://nodejs.org/api/child_process.html#child_processforkmodulepath-args-options)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out on paper how many workers you need. Then run `direct` and see what it's like without a queue | You've written down the number you worked out, and can say why everybody kept tapping last year |
| 2 | Change to a queue, and run it once each with 1, 2, 3 and 4 workers | A table with four rows. You've picked a number, and can say why it isn't the one that's only just enough |
| 3 | Change `line.mjs` so the podium goes first, and so it says roughly how many seconds when it takes one in | The podium waits under a second. What it said and what really happened aren't far apart, and you can say where the difference comes from |
| 4 | Have people keep coming, and see how far two workers fall behind. Then write to Trish and answer Owen's comment | The answer says how many workers, how long people wait, which number we watch, and what we do when the alarm goes off |

### Tutor notes and answer key (for the AI only)

`medal.mjs` and `race.mjs` are on the long side. Don't type them out again. Have me copy it from the prompt I pasted.

**Step 1**

The sum first: twelve hundred in ten minutes is 2 a second. At 1.3 seconds each, every second brings 2.6 seconds of work, so at least 3 workers.

Then run `node race.mjs direct`. When this was written, on a Mac, the longest wait for any answer at all was 17.2 seconds. Times ten, that's nearly three minutes.

Be sure to cover: until the person in front is drawn, nobody behind gets so much as a “got it”. They don't know whether they tapped it properly, so they tap again, and now there's one more to draw.

If one certificate takes my computer something quite different from 0.13 seconds, it doesn't matter. Change the third thing after `race.mjs`, how many come each second, so that how many come times how long one takes is about 2.6. If one takes 0.26 seconds, use 10. Use the same number in all the steps after this.

If I'm stuck: how many seconds of work do the people who arrive in one second bring with them? How many seconds of work can one worker get through in a second? Why did people tap a second time last year?

Ask before moving on: 2.6, so would 3 be just right?

Listen for: It's enough on average, with very little to spare. People don't arrive evenly spaced, and machines have slow moments too. We'll measure that in the next step.

**Step 2**

Run these:

```bash
node race.mjs queue 1
```

```bash
node race.mjs queue 2
```

```bash
node race.mjs queue 3
```

```bash
node race.mjs queue 4
```

On that Mac:

| Workers | Longest until it answers | Longest wait for a certificate | Most in the queue | Still working after the last one came |
|---|---|---|---|---|
| No queue | 17.2 | 17.2 | 0 | 0 |
| 1 | 0 | 16.4 | 122 | 16.5 |
| 2 | 0 | 4.2 | 57 | 4.3 |
| 3 | 0 | 1.1 | 19 | 1.1 |
| 4 | 0 | 0.2 | 0 | 0.1 |

Be sure to cover: in the first row and the second, the time until you've got your certificate is about the same. The queue didn't make it any faster. It only let people walk away.

If the computer's busy with something else, the numbers can be several times off. Once, when that Mac had a lot going on, 2 workers went from four seconds or so to over twelve. When you see an odd number, wait a bit and run it again. On a computer with few cores, 4 aren't necessarily faster than 2.

They only keep coming for ten seconds here, which is a hundred in real life. If it's really busy for ten minutes, the row with 2 just keeps growing. We'll look at that in step 4.

If I'm stuck: which column goes to 0 as soon as there's a queue? Which column needs more workers? Suppose one of the workers is broken that morning. How many are left, and is that enough?

Ask before moving on: 3 or 4?

Listen for: 4. On average we need 2.6. If one breaks there are still 3, and they can just about hold it. If we only start 3 and one breaks, we fall behind from then on.

**Step 3**

Let me see this first: with 2 workers the podium waits up to 4.3 seconds as well. Times ten, that's over forty seconds, and the announcer's told two jokes by now.

Change `next`: if there's somebody from the podium in the queue, take them out first. Change `promise`: how many are in front, divided by how many workers, times how long one takes. When both are done, run `node race.mjs queue 2` again.

On that Mac the podium waited 0.2 seconds at the most, everybody else 3.1 at the most, and what it said was never more than 0.3 seconds off. In one run where the queue got longer, it was 0.7 off, and with one worker it was as much as 2.7.

Be sure to cover: there's just as much work as before. The podium's quicker because the others gave up some of their time. Here it's only one in twenty, so they can spare it. If half of them said they were in a hurry, it'd be the same as not sorting them at all.

Be sure to cover: why isn't the time exact? Somebody from the podium can come later and go in front, and the workers have fast and slow moments. So tell people “about three minutes”, not “171 seconds left”, and if anything say a bit too much.

If I'm stuck: what does `findIndex` give you when there's nobody from the podium in the queue? For somebody at the podium, who do you count as being in front, everybody or just the others at the podium? Their own certificate has to be drawn too.

Ask before moving on: Could it happen that an ordinary person never gets a turn?

Listen for: If people at the podium never stopped coming, yes. Here there are a few dozen in a whole day, so no. If we were really worried, we'd keep one worker just for the podium, and then neither gets in the other's way.

**Step 4**

Run it twice, once with people coming for 20 seconds and once for 40:

```bash
node race.mjs queue 2 20 20
```

```bash
node race.mjs queue 2 20 40
```

On that Mac, the longest wait was six seconds and a bit, then 13.5. The longer they keep coming, the more we owe. The real ten minutes is sixty seconds here. If it goes on like that, somebody waits twenty seconds, which is over three minutes in real life, and past the two minutes Trish asked for.

What has to be in the answer: 4 workers. As soon as you tap, it says “got it, about so many minutes”. The podium goes first. We watch the one that's waited longest, and an alarm goes off at one minute. When it does, add workers first. If that isn't enough, change the certificates to “we'll email it tonight” and only do the podium on the spot.

Play Owen and leave one comment: “It's all in a queue now, so it doesn't matter how many people come. One worker's enough. Saves money.”

If I'm stuck: which column is he thinking of when he says it doesn't matter? On the row with 1, how long does the last person wait, and what's that in minutes, times ten? And the longer the queue gets, won't more people forget to come back for theirs?

Ask before moving on: Why does the alarm go by the one that's waited longest, and not by how many are in the queue?

Listen for: With fifty in the queue and 4 working, it's done in no time. With three in the queue and all the workers stopped, they'll wait for ever. What Trish promised people is a time, so we watch the time.

### Quick check answers (for the AI only)

1. They think it didn't upload and send it again. So it gets printed twice, and then there's an argument.
2. We fall behind by one a minute, so thirty in half an hour. At two a minute, that's a fifteen-minute wait.
3. The one at the counter goes first. Tell the others clearly what time they can pick theirs up tomorrow, and they haven't lost anything.
4. How long the job that's waited longest has been waiting.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `line.mjs`:

```js not-run
// Whoever's at the podium goes first. The rest are first come, first served
export function next(line) {
  const at = line.findIndex((one) => one.stage);
  return line.splice(Math.max(0, at), 1)[0];
}

// How many are in front, shared between how many workers, and how long each one takes
export function promise(line, one, workers, each) {
  const before = one.stage ? line.filter((other) => other.stage).length : line.length;
  return (Math.ceil(before / workers) + 1) * each;
}
```

To Trish:

```text
We want 4 workers drawing in the back. We need 2.6 on average, and this way
one can break.
As soon as people tap, it says: got it, about so many minutes, it'll light up
when it's ready, no need to keep looking.
The ones next to the podium get drawn first. That's a matter of seconds.
I'm watching the one that's waited longest, and I get a call if it's over a
minute. If we really can't keep up, we'll only draw the podium ones there and
then, and email everybody else's tonight.
If one ever takes longer to draw, or there are more than ten thousand runners,
I'll have to work it out again.
```

To Owen: “You're right that it won't jam when they tap, and it wouldn't with 1 either. But I measured it. With 1, after a rush of just ten seconds, the last one waited sixteen. In real life that's getting on for three minutes, and that's after being busy for less than two. Trish will be busy for ten. The queue lets people walk away. Somebody still has to do the work.”

### Common mistakes (for the AI only)

- Working out an average of 2.6, starting 3, and not thinking that one might break.
- Saying “got it” when the person's name can't be found, and only telling them minutes later that it can't be done.
- Seeing 0 seconds until it answers and saying the problem's solved, without looking at how long the last person waits.
- Giving a very exact waiting time, being half a minute out, and making people crosser than before.
- Forgetting that today's queue is in memory and using it for a real race. One restart and it's all gone.

### Explain it back

1. Take a minute and tell Trish: now there's a queue, why do we still need 4 workers in the back?
2. In your own words: when does putting work in a queue help, and when doesn't it?

For the AI only:

1. It's like handing out numbers. Once you've got one, you can go and get a drink instead of blocking the finish line. But when the numbers are out, every certificate still has to be drawn. Two people cross the line each second, and one certificate takes over a second. Two workers can't keep up, three just about can, and the fourth is in case one breaks.
2. It helps when the caller doesn't need the result right away and work arrives in bursts. The caller gets an answer immediately and the workers catch up later. It doesn't add capacity. If work arrives faster than we can process it all day, the queue just grows, so I'd add workers, make each job cheaper, or stop accepting some of it. I watch the age of the oldest item, not only the length.

### Next

There's somebody to do the work now, and everything they make goes into one database. There's only one of those, which is a bit unsettling. How about a second copy?
