---
name: Logs you can search: no more “Something went wrong!!!”
line: The book says, Saw one!! It doesn’t say what, and it doesn’t say where.
need: Can start a small server with node, and read an async function and JSON
time: 55 min
out: A small site that writes one line per request, and three questions its log can answer
where: courts-logs
checked: 2026-12-31
---
## Explanation

In the bird hide by the river there’s a book on a string. Whoever sees something writes it in.

In November somebody comes and asks which day the first bee-eater of the season turned up.

Nina goes back through the pages. In September there’s one that says, Saw one!! The line below it says, looks like the same one as yesterday. And below that, no, wrong bird.

Whoever wrote that must’ve been having a lovely time.

### One thing, one line

Programs often write their logs like that too. Every time they get somewhere they call out. Somebody came. Checking. Saved. Something went wrong. When there’s one person, you can read it from the top and it makes sense. When two hundred come at once, all the calling out gets mixed up, and you can’t tell who it went wrong for.

So write it another way. One thing gets one line, from beginning to end, written when it’s over, with everything it ran into on the way in it. Every part has its own name, and the names don’t change:

```js
const spring = [
  { day: '09-14', bird: 'fairy-wren', where: 'reeds', count: 12, by: 'Fergus' },
  { day: '09-21', bird: 'bee-eater', where: 'bridge', count: 1, by: 'Nina' },
  { day: '09-21', bird: 'fairy-wren', where: 'bridge', count: 9, by: 'Fergus' },
  { day: '09-27', bird: 'bee-eater', where: 'bridge', count: 6, by: 'Fergus' },
];

const found = spring.filter((row) => row.bird === 'bee-eater');
console.log('the first one', found[0].day, found[0].where, found[0].by);
console.log('where they were', [...new Set(found.map((row) => row.where))].join(', '));
```

It prints:

```text
the first one 09-21 bridge Nina
where they were bridge
```

It came on the 21st of September. Nina wrote it down herself, and she’d forgotten.

When it goes into a file, each line is one piece of JSON. For a person it doesn’t read as nicely as a sentence. A machine goes through it line by line, and can pick out whichever part you like.

### Once it’s got a name, leave it alone

Fergus writes “bridge”, somebody else writes “under the bridge”, and a third one writes “usual spot”. People know it’s one place. A machine takes it for three.

Anything you’re going to pick out or count by, write as one of a few fixed words. `result` is `ok`, `refused` or `failed`, and never a sentence. If you’d like to say a bit more, give that a box of its own. For how slow it was, write a number, `ms: 142`, and not “a bit slow”. Nobody can count up how many bit slows there were.

Don’t use exclamation marks to say how serious it is, either. Fergus puts three after a fairy-wren too, and a few pages on, three exclamation marks are a full stop. Two or three kinds are enough: the usual, worth a look, and really broken. Write them as fixed words too, and agree beforehand on what counts as broken. If a customer’s a moment too late and somebody else gets the court, that isn’t broken.

Every line needs a number as well. Put it after the “try again later” that the customer sees. When they ring and read it out to you, you can find that line.

### What nobody wrote down, nobody can ask

One year some water birds turned up downstream that nobody had ever seen before. The people who came to ask didn’t want to know how many there were. They wanted to know which way the wind was blowing that day.

There’s no box for wind in the book.

You don’t know beforehand what you’ll want to ask when something goes wrong. So put in a few more things that don’t cost anything: where they came from, which version they were using, which court, which day, how it went, why, and how long it took. Put in what you might want to sort by one day. Don’t tell the whole story over again.

Some things don’t belong there. Phone numbers, names, passwords, the messages customers write: put them in, and everybody who looks at the log can see them, and they get copied to other places and kept for a long time. If you need to know who it was, a member number’s enough. If you need to know whether there was a message, write down how many letters it had, and not what it said.

### Somebody added a line to the book

A child wrote in the box for remarks, sitting in the sun, went to a new line, and wrote: 09-01 bee-eater 40.

Copy that out as it is, and there’s one more line in the book that looks just like a real one:

```js
const note = 'sitting in the sun\n09-01 bee-eater 40';
console.log('09-27 remarks ' + note);
console.log(JSON.stringify({ day: '09-27', note }));
```

It prints:

```text
09-27 remarks sitting in the sun
09-01 bee-eater 40
{"day":"09-27","note":"sitting in the sun\n09-01 bee-eater 40"}
```

If you put words from outside straight on the end of a log line, they can write you a line that never happened. Give them to `JSON.stringify`, and the new line turns into two ordinary characters that stay in their own box and behave.

### Numbers, and logs

For how many came in a day, use the ones that count. They’re small, they keep for a long time, and you can draw a line with them. Only go through the log when you want to know which one it was, and why. First see where the line bends, and then take that time with you to the book.

Nina rules up the new book with boxes, and a name at the top of each. On the far right she’s put in one extra, and it says: wind.

Fergus is the first to use it. Under “bird” he writes, Saw one!!

## Topic · Logs you can search: no more “Something went wrong!!!”

### Before we start

1. When a program I've written goes wrong, what does it leave behind? Could I make sense of it a week later?
2. In JSON, what does a new line turn into? If I don't know, I'll see in a minute.
3. Am I on a Mac or on Windows?

It's all on my own computer, with nothing extra to install and nothing to pay.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Omar (front desk): member m417 rang. They've tried three times, and it
says "try again later" every time. It was court 5 every time. Is there
something wrong with court 5?

Priti: there are twenty-something "something went wrong" in the log,
and I can't tell which ones are theirs.

Lou: get the log into shape first, then answer them. It has to be able
to say three things: what happened to those three tries, whether there
was anybody else, and whether it's to do with court 5.
```

First run `node -v`. It has to be 22.18 or later. `cd` to wherever you keep your practice folders and make a folder called `courts-logs`. If there's one already, look at what's in it first and don't overwrite it. Three files go in it.

The site, which writes its log to `app.log`, is `server.mjs`:

```js
import { appendFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

writeFileSync('app.log', ''); // Every restart begins the log again
const say = (text) => appendFileSync('app.log', text + '\n');

let number = 0;
async function book({ court, day }) {
  say('checking court ' + court);
  await sleep(20 + (number * 37) % 180);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('cannot read the date');
  if ((number += 1) % 9 === 0) return { ok: false, say: 'That court was just taken' };
  say('saved');
  return { ok: true, say: 'Booked' };
}

createServer(async (req, res) => {
  let body = '';
  for await (const part of req) body += part;
  say('somebody came');
  let answer;
  try {
    const input = JSON.parse(body); // court, day, who, phone, note
    say('input ' + body);
    answer = await book(input);
  } catch (error) {
    say('!!!!!! something went wrong ' + error.message);
    answer = { ok: false, say: 'Try again later' };
  }
  say('done');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(answer));
}).listen(3600, '127.0.0.1', () => console.log('Open: http://127.0.0.1:3600'));
```

This one is the two hundred customers from this morning, `visitors.mjs`:

```js
import { setTimeout as sleep } from 'node:timers/promises';

// This morning's 200 customers, done in 15 seconds
const clients = ['web', 'app-2.2', 'web', 'app-2.3', 'web', 'app-2.2', 'web', 'web'];
const all = [];
let sad = 0;
for (let i = 0; i < 200; i += 1) {
  const client = clients[(i * 5 + Math.floor(i / 8)) % 8];
  const day = 6 + (i * 3) % 14;
  const who = [60, 100, 140].includes(i) ? 'm417' : 'm' + ((i * 53) % 280 + 100);
  const from = who === 'm417' ? 'app-2.3' : client;
  all.push(fetch('http://127.0.0.1:3600/book', {
    method: 'POST',
    headers: { 'x-client': from },
    body: JSON.stringify({
      court: (i * 7) % 8 + 1,
      day: from === 'app-2.3' ? '2027-1-' + day : '2027-01-' + String(day).padStart(2, '0'),
      who,
      phone: '04' + String(10000000 + i * 4391),
      note: i % 40 === 0 ? 'Thanks\ndone' : '',
    }),
  }).then((r) => r.json()).then((a) => { if (a.say === 'Try again later') sad += 1; }));
  await sleep(75);
}
await Promise.all(all);
console.log('200 came. Saw "Try again later": ' + sad);
```

This one's for asking the log questions, and isn't needed until after step 2, `ask.mjs`:

```js
import { readFileSync } from 'node:fs';

// node ask.mjs result=failed who=m417   picks out these lines
// node ask.mjs result=failed by=court   picks them out and counts them by court
const wanted = process.argv.slice(2).map((word) => word.split('='));
const by = wanted.find(([key]) => key === 'by')?.[1];
const rows = [];
let broken = 0;
for (const line of readFileSync('app.log', 'utf8').split('\n').filter(Boolean)) {
  try { rows.push(JSON.parse(line)); } catch { broken += 1; }
}
const found = rows.filter((row) => wanted.every(([key, value]) => key === 'by' || String(row[key]) === value));
if (by) {
  const count = Object.groupBy(found, (row) => String(row[by]));
  for (const [name, list] of Object.entries(count).sort((a, b) => b[1].length - a[1].length)) console.log(String(list.length).padStart(5) + '  ' + by + '=' + name);
} else for (const row of found) console.log(JSON.stringify(row));
console.log('Lines: ' + found.length + (broken ? ', and ' + broken + ' that it could not read' : ''));
```

Open two terminals, both in this folder. In one, run `node server.mjs`, and in the other `node visitors.mjs`, and wait fifteen seconds. After changing `server.mjs` you have to stop it and start it again, and the log begins again. If it says 3600 is taken, change 3600 to something else in both files.

### Quick checks

1. (Step 1) Fifty people are using a site at once. In the log, the line below “payment started” says “payment failed”. Can you say that both lines are the same person?
2. (Step 2) The log says “customer says it's too slow” and “took a bit long”. You want to know how often today it took more than a second. Can you count that?
3. (Step 4) To make looking things up easier, every line gets the customer's mobile number. What trouble does that bring?

### Goals

- Write one request as one line of JSON, with fixed names, a number, the result, the reason and how long it took.
- Use the log to answer who, how often, whether it was only them, and what it has to do with.
- Say what mustn't go in it, and why words from outside can't go straight on the end.

### Leave out

Setting up a log platform, OpenTelemetry, how one number goes along through several services (that's in the topic about following one request to the end), and how logs get a new book (that's in the one about your first time on a server).

### References

<https://12factor.net/logs>
<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>
<https://owasp.org/www-community/attacks/Log_Injection>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once, open `app.log`, and use it to answer Lou's three questions. Where you can't, write down what's missing | You can say which of the three can't be answered, and why counting “done” gives more than two hundred |
| 2 | Change `server.mjs` so that each request writes just one line of JSON, and only when it's over | Run it again. `app.log` has exactly 200 lines, and in `node ask.mjs by=result` the three kinds add up to 200 |
| 3 | Use `ask.mjs` to answer the three questions. Guess what it has to do with first, then sort by one thing after another | You can say how many times, how many people, and what they all have in common. The one about court 5 has an answer |
| 4 | Take out what shouldn't be there, and give the customer a number too. Write two messages, one to Omar and one to Lou | A search of the log finds no phone numbers and no messages. With the number you can find the line |

### Clean-up

It costs nothing. Stop `server.mjs` with Ctrl + C. The phone numbers in `app.log` are made up this time. In a real project, log files don't get committed to Git.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Don't say what the cause is. Wait for me to sort it out in step 3.
- For every box I add, have me say what I'd use it to ask one day. If I can't say, it doesn't go in.
- Don't have me use a logging library. In a real project I most likely would, and what it writes looks just like this.

**Step 1**

Say first: try to answer with the log there is now. That's how you find out what's missing.

I should see: on the customers' side, 27 “Try again later”. `app.log` has nearly a thousand lines, and `something went wrong` 27 times. There are three `input` lines for `m417`, but you can't say for sure whose the next “something went wrong” is, because other people's lines are in between.

Count `done`, and you get 205, not 200. Five customers wrote the word “done” in their message, and the input line has the whole of it.

Hints in order: find the line with m417 and read five lines further. How many people are talking? After “something went wrong” it says it cannot read the date. Which date? While you're there, is there anything in the input line that shouldn't be?

Ask before moving on: If we put `m417` in front of every line, is that enough?

Listen for: It's a bit better, because you can pick out theirs. But to count how many people had it fail and whether they were all on court 5, you'd still have to put one person back together from four or five lines. With one line per request there's nothing to put together.

**Step 2**

Say first: as soon as a request comes in, get an empty object ready. Add to it whatever turns up on the way, and write it at the end. Whether it worked or not, it gets to that last line.

Give the request only: `time`, `id`, `event`, `client` (from the header called `x-client`), `court`, `day`, `who`, `result`, `why`, `ms`. There are only three kinds of `result`: `ok` for booked, `refused` when somebody else got the court, and `failed` when something went wrong.

I should see: 200 lines. `node ask.mjs by=result` gives 154, 27 and 19.

Hints in order: for the number, use `randomUUID().slice(0, 8)`, from `node:crypto`. Write `day` just as the customer gave it, and don't tidy it up first. For `why`, use a short word like `bad-day` or `taken`, and not a sentence, because you'll be sorting by it. All the old “checking” and “saved” can go.

If I write one line for the start and another for the end, don't stop me yet. Ask me: will you have to put them together when you look something up? And if the program falls over halfway, what's missing when there's only a line at the end? That second one's a real cost. What's missing is the few that were on their way. Where it matters, an extra line at the start is worth having.

Ask before moving on: Does “somebody else got the court” count as something going wrong?

Listen for: No, the program did the right thing. Mix them up, and something goes wrong every day, and you can't see it when something really does.

**Step 3**

Say first: answer for that one person first, then ask whether there was anybody else, and last ask what all of them have in common.

I should see:

- `node ask.mjs who=m417`: three lines, all `failed` and `bad-day`, for court 5, with a `day` that looks like `2027-1-18`, one nought short
- `node ask.mjs result=failed by=who`: 27 times, 25 people, and three of them are this one person
- `by=court`: all eight courts are there, three to five times each. Court 5 only has a few more because of those three tries
- `by=client`: all 27 are `app-2.3`. Then `node ask.mjs by=client`, and `app-2.3` only came 27 times altogether. It didn't work once

Hints in order: don't stop as soon as you see that court 5 has the most. Take away those three tries and look again. Looking only at the ones that failed isn't enough. Did `app-2.3` ever work? What does `day` look like in the ones that failed, and in the ones that worked?

Ask before moving on: If `client` hadn't been written down, could you still have found it?

Listen for: This time maybe, because `day` looks different. But you couldn't say who'd got it wrong, and you'd think customers were typing in anything they liked. When something wasn't recorded, all you can do is change the program and wait for it to happen again.

One more to ask: Can you say that version 2.3 broke it?

Listen for: It looks very much like it. It didn't work once, and the other versions never went wrong. It only counts once somebody's checked it against what changed in 2.3.

**Step 4**

Say first: a lot of people will see a log, and it gets copied to other places. Taking things out before they're written is easier than deleting them later.

Always do: `phone` doesn't get written. For `note` there's only the length, `noteLength`. Have me search for it. `grep 04 app.log` finds times and other numbers as well, so search for `phone` and for one particular number.

For the customer: when it's `failed`, send the `id` back in the answer, and on the page it says “Try again later (number 65ff6ac5)”.

Try the new line in the message: write the whole `note` in once, see whether there's an extra line, and take it out again.

For Omar, something like: “There's nothing wrong with court 5. Nobody using version 2.3 of the phone app could book this morning. It happened 27 times, to 25 people. Please ask them to book on the website for now, because that's fine. If anybody else rings, have them read out the number on the page.”

For Lou, something like: “All 27 failures are app 2.3. It came 27 times and didn't work once. The website and 2.2 never have this. It sends the date as `2027-1-18`, one nought short, and we don't accept that. Somebody needs to check what changed in 2.3. We could have the server accept both ways first, and then the app can be changed without a rush. The log has one line per request now, and phone numbers and messages aren't written any more. The old `app.log` has phone numbers in it, so please delete it.”

Ask before moving on: One line for every request, and ten million lines a day. What then?

Listen for: Keep every one that failed or was very slow. Of the ones that worked, you can keep one in ten, and say in the line that it's one of ten, so that you can multiply when you count. For totals, go to the numbers that are counted separately, not to the log.

### Quick check answers (for the AI only)

1. No. Fifty people's lines are mixed together. It only counts if both have the same number.
2. No. It has to be written as a number, for example `ms`.
3. Everybody who can see the log can see the numbers, and logs are kept for a long time and copied to other places. A member number's enough to find somebody.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `server.mjs`:

```js
import { appendFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

writeFileSync('app.log', ''); // Every restart begins the log again
const write = (row) => appendFileSync('app.log', JSON.stringify(row) + '\n');

let number = 0;
async function book({ court, day }) {
  await sleep(20 + (number * 37) % 180);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('bad-day');
  if ((number += 1) % 9 === 0) return { ok: false, say: 'That court was just taken', why: 'taken' };
  return { ok: true, say: 'Booked' };
}

createServer(async (req, res) => {
  const start = performance.now();
  // One line per request. Add to it on the way, and only write it at the end
  const row = { time: new Date().toISOString(), id: randomUUID().slice(0, 8), event: 'book', client: req.headers['x-client'] ?? 'unknown' };
  let answer;
  try {
    let body = '';
    for await (const part of req) body += part;
    const { court, day, who, note } = JSON.parse(body);
    Object.assign(row, { court, day, who, noteLength: note?.length ?? 0 });
    const { why, ...rest } = await book({ court, day });
    answer = rest;
    row.result = answer.ok ? 'ok' : 'refused';
    if (why) row.why = why;
  } catch (error) {
    row.result = 'failed';
    row.why = error.message;
    answer = { ok: false, say: 'Try again later', id: row.id };
  }
  row.ms = Math.round(performance.now() - start);
  write(row);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(answer));
}).listen(3600, '127.0.0.1', () => console.log('Open: http://127.0.0.1:3600'));
```

### Common mistakes (for the AI only)

- Only the way it goes when it works gets to the line that writes the log, and the failures don't.
- Putting the whole error message in `why`. It's different every time, and won't sort into piles.
- Calling it `court` one time and `courtId` the next.
- Putting the whole request in with `JSON.stringify`. It's the least trouble, and the phone number goes in with it.
- Seeing that court 5 has the most, and telling Omar it's court 5.

### Explain it back

1. Tell Priti: the old log had nearly a thousand lines, and now there are only two hundred. How come you can find things now?
2. How do you write logs so that you can actually use them when something breaks?

For the AI only: Before, one person was spread over several lines with other people's in between. Now one person is one line, with who, which court, which version, whether it worked and why all together, and you can sort by any of them. For the second: I write one structured line per request, with fixed field names: an id, who, what version, the result, a short reason and how long it took. Then I can filter and count instead of reading. I keep personal data out, and I show the id to the user, so when they call I can find that exact line.

### Next

This was one site, and looking through one file was enough. The numbers you've measured want keeping and drawing as a line. The next topic hands that to Prometheus and Grafana.
