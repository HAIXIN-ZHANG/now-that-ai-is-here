---
name: A bug, and one line of log
line: Two lots of people say they booked the room. Nobody’s lying.
need: Make a Git branch and commit, follow a little Express, and have written a test or two
time: 55 min
out: A fixed bug, a test that watches for it, and a reply the front desk can understand
where: room-desk
checked: 2026-12-31
---
## Explanation

It’s a quarter to one. Somebody comes back to the curry van with their vindaloo and says it isn’t spicy.

The cook looks at the docket stuck to the side. Medium. Nothing wrong there. So the cook makes another one while they watch, tries a spoonful, and has to stop talking for a moment.

“Works fine for me.”

Neither of them is lying.

### Pick two lines and put them side by side

The machine that takes the orders won’t speak up for itself. It does write one line for every bowl:

```text
{"at":"02:31Z","from":"counter","bowl":"vindaloo","chilli":5}
{"at":"02:34Z","from":"phone","bowl":"vindaloo","chilli":0.5}
{"at":"02:35Z","from":"counter","bowl":"korma","chilli":1}
```

There’s nothing in red. As far as it’s concerned, all three went out fine. So don’t go through a log looking for the word “error”. Look for two lines: the one where it went wrong, and the most similar one where it didn’t. Put them side by side and compare them piece by piece.

Three minutes apart. Same bowl. Where it came from is different. So is the chilli.

The `Z` after the time means Coordinated Universal Time, which is ten hours behind the clock in the van. Miss that, and you’ll be going through the camera footage from half past two in the morning, wondering where everybody is.

When you see a difference, don’t shout that you’ve found it. Write things down in three piles first:

- **What I know:** the bowl that wasn’t spicy was ordered by phone, and its chilli says 0.5.
- **What I’m guessing:** the machine took 0.5 to mean something else.
- **What I don’t know:** does every phone order come out like this?

Tell people all three in one breath, and by this afternoon your guess will be going round as a fact.

### Make it go wrong in front of you

The cook’s bowl was spicy because the cook was standing behind the counter. If you want a bad one, you have to order it the way the bad line did, and not tidy up a single character:

```js
const makeBowl = ({ from, chilli }) => console.log(from + ': ' + 'chilli '.repeat(chilli) + 'done');

makeBowl({ from: 'counter', chilli: 5 });
makeBowl({ from: 'phone', chilli: 0.5 });
```

It prints:

```text
counter: chilli chilli chilli chilli chilli done
phone: done
```

`repeat` only does whole numbers. It drops everything after the decimal point, so 0.5 becomes 0. It didn’t say a word about it.

Once you can make it go wrong again, the guess can move over to the pile of things you know. If you can’t, either the guess was wrong or there’s something you haven’t seen yet. Go back to those two lines.

### Get a red one before you change anything

Turn that line into a test. Run it, and watch it go red. Only then change the code, until it’s green.

You could do it the other way round. Fix it, add a test, run it, and it’s green first go. You just won’t know whether it’s on guard or asleep.

### Tidy up what you recognise, send back what you don’t

The quickest way to fix the vindaloo is one line: if it comes from a phone, multiply by 10. The customer’s happy. Next month the van joins a delivery app, and the app sends “50%”.

Or you could put a rule at the door. Chilli has to be a whole number from 0 to 10, and nothing else gets in. That’s solid. But the person on the phone gets a “no”, and somebody has to tell them why.

Often you want both. If it’s clear what was meant, tidy it up at the door and let it in. If it isn’t, don’t guess. Say it can’t come in, and say so clearly. How much of each depends on who’s standing outside, and whether they’ll be able to read what you tell them.

### There are still seven bowls on the bench

The machine’s fixed. The cook breathes out and turns round. There are seven empty bowls lined up on the bench, dockets already on. They all say 0.5.

New code only looks at what comes through the door from now on. It won’t go back for what’s already inside. So when you’ve fixed it, there’s one more trip to make. Go through what’s been stored and count how many are bad. The ones that have been eaten need an apology. The ones that haven’t been made yet need changing before somebody makes them. If it’s real data, keep an untouched copy first, and agree on who’s allowed to touch it.

The customer got their new bowl in the end. Medium, just as they’d asked.

It was, they said, perhaps a little on the spicy side.

## Topic · A bug, and one line of log

### Before we start

1. Has anybody ever told you "it works fine for me"? How did you get to the bottom of it?
2. Have you done the first topic in this group, and do you still have the `room-desk` folder?
3. Are you on a Mac or Windows?

### Starting code

`room-desk` is the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. Bev at the front desk opened this ticket, and Mina added a few lines:

```text
ROOM-19  Two lots of people outside Elephant

Bev: 9 April, half past ten. Kai's lot are sitting in Elephant, and
Joyce turns up with her visitors and says she booked it too. I looked.
They both did, fair and square. But when I try to book the same time
on the web page, it tells me it's already booked!

Mina: everything the log has about that morning is below. It doesn't
record names. I've put a copy of the real list in data/copy.json for
you. It stays out of the repository. I'm the only one who can change
the real one.

Done means:
- you can say why it got booked twice
- it won't happen again, and a test makes sure of it
- if there's another one in the list waiting to go wrong, tell me
  which line
```

The log. The `Z` at the end of `at` means Coordinated Universal Time. The office is in Brisbane, so add 10 hours:

```text
{"at":"2026-04-07T01:12:05.114Z","via":"page","room":"Elephant","start":"2026-04-09T10:00","end":"2026-04-09T11:00","status":201}
{"at":"2026-04-07T01:12:05.151Z","via":"page","room":"Jellyfish","start":"2026-04-09T10:00","end":"2026-04-09T10:30","status":201}
{"at":"2026-04-07T03:05:41.870Z","via":"page","room":"Elephant","start":"2026-04-09T10:30","end":"2026-04-09T11:30","status":409}
{"at":"2026-04-07T06:20:18.032Z","via":"page","room":"Elephant","start":"2026-04-09T11:00","end":"2026-04-09T12:00","status":201}
{"at":"2026-04-08T02:44:27.596Z","via":"tablet","room":"Elephant ","start":"2026-04-09T10:30","end":"2026-04-09T11:30","status":201}
{"at":"2026-04-08T02:46:03.208Z","via":"tablet","room":"Jellyfish","start":"2026-04-09T10:00","end":"2026-04-09T11:00","status":409}
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `room-desk` in it. If you haven't done that topic, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-19.mjs` and save this in it exactly as it is. Don't read it closely yet:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-19';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\nNothing was touched');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', 'New starter']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('src/rules.ts'))) stop('The room-desk here is not the project for this group');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. To carry on with it: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('room-desk has changes that are not committed. Commit them, or undo them with git restore:\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+10:00';
  const email = who === 'Walt' ? 'walt@example.com' : 'mina@example.com';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('README.md', `# room-desk

Running Late Pty Ltd books its meeting rooms with this.

## Run it

Needs Node.js 22.18 or newer.

1. npm install
2. cp .env.example .env
3. npm start
4. Open the address it prints in the terminal

Tests: npm test
`);
put('.gitignore', 'node_modules/\n.env\ndata/copy.json\n');
put('.env.example', 'PORT=4000\nROOM_DATA=data/sample.json\n');
put('package.json', `{
  "name": "room-desk",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node --env-file=.env src/server.ts",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
`);
put('data/sample.json', `[
  { "room": "Elephant", "who": "Walt", "start": "2026-03-02T10:00", "end": "2026-03-02T11:00" },
  { "room": "Jellyfish", "who": "Mina", "start": "2026-03-02T14:00", "end": "2026-03-02T14:30" }
]
`);
put('src/rules.ts', `export type Booking = { room: string; who: string; start: string; end: string };

// null if it can be booked, or a sentence that says why not
export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (wanted.end <= wanted.start) return 'The end has to be after the start';
  if (new Date(wanted.start) < now) return 'That time has already passed';
  const clash = booked.find((b) => b.room === wanted.room && wanted.start < b.end && b.start < wanted.end);
  return clash ? clash.who + ' has already booked it' : null;
}
`);
put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot } from './rules.ts';

const booked = [{ room: 'Elephant', who: 'Walt', start: '2026-03-02T10:00', end: '2026-03-02T11:00' }];
const today = new Date('2026-02-20T09:00');

test('an end before the start is refused', () => {
  const wanted = { room: 'Jellyfish', who: 'Mina', start: '2026-03-02T15:00', end: '2026-03-02T14:00' };
  assert.equal(whyNot(wanted, booked, today), 'The end has to be after the start');
});

test('a clash in the same room is refused', () => {
  const wanted = { room: 'Elephant', who: 'Mina', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.equal(whyNot(wanted, booked, today), 'Walt has already booked it');
});

test('straight after the last booking is fine', () => {
  const wanted = { room: 'Elephant', who: 'Mina', start: '2026-03-02T11:00', end: '2026-03-02T12:00' };
  assert.equal(whyNot(wanted, booked, today), null);
});

test('a time that has already passed is refused', () => {
  const wanted = { room: 'Jellyfish', who: 'Mina', start: '2025-01-06T10:00', end: '2025-01-06T11:00' };
  assert.equal(whyNot(wanted, booked, today), 'That time has already passed');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

export const rooms = ['Elephant', 'Giraffe', 'Jellyfish'];

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}
`);
put('src/server.ts', `import express from 'express';
import { whyNot } from './rules.ts';
import { add, all, rooms } from './store.ts';

const app = express();
app.use(express.json());
app.use(express.static('public'));

app.get('/api/rooms', (req, res) => {
  res.json(rooms);
});

app.get('/api/bookings', (req, res) => {
  res.json(all());
});

app.post('/api/bookings', (req, res) => {
  const { room, who, start, end } = req.body;
  const no = whyNot({ room, who, start, end }, all());
  console.log(JSON.stringify({ at: new Date().toISOString(), room, start, end, status: no ? 409 : 201 }));
  if (no) {
    res.status(409).json({ error: no });
    return;
  }
  add({ room, who, start, end });
  res.status(201).json({ room, who, start, end });
});

const port = Number(process.env.PORT);
app.listen(port, '127.0.0.1', () => console.log('Running: http://127.0.0.1:' + port));
`);
put('public/index.html', `<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <title>Book a room</title>
  <h1>Book a room</h1>
  <ul id="list"></ul>
  <form id="form">
    <label>Room <select name="room" id="room"></select></label>
    <label>Who <input name="who" required /></label>
    <label>From <input name="start" type="datetime-local" required /></label>
    <label>To <input name="end" type="datetime-local" required /></label>
    <button>Book it</button>
  </form>
  <p id="say" role="status"></p>
  <script type="module">
    const find = (id) => document.querySelector('#' + id);
    const ask = async (path, options) => (await fetch(path, options)).json();
    const line = (text, tag) => Object.assign(document.createElement(tag), { textContent: text });

    async function show() {
      const list = await ask('/api/bookings');
      find('list').replaceChildren(...list.map((b) => line(b.room + ', ' + b.start.replace('T', ' ') + ' to ' + b.end.slice(11) + ', ' + b.who, 'li')));
    }

    find('form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const body = JSON.stringify(Object.fromEntries(new FormData(event.target)));
      const answer = await ask('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      find('say').textContent = answer.error ?? 'Booked';
      show();
    });

    find('room').replaceChildren(...(await ask('/api/rooms')).map((name) => line(name, 'option')));
    show();
  </script>
</html>
`);
commit('Walt', '2026-03-20', 'room-desk as it was near the end of March');

change('src/server.ts', "  console.log(JSON.stringify({ at: new Date().toISOString(), room,", "  const via = req.get('X-From') ?? 'page';\n  console.log(JSON.stringify({ at: new Date().toISOString(), via, room,");
commit('Mina', '2026-04-02', 'The tablet at the front desk can book too', "The tablet doesn't use the web page. It posts straight to /api/bookings, with X-From: tablet. Whoever is at the desk types in the room name. All the tablet shows is whether it worked.");

// A copy of the real list, kept out of the repository. The dates on the last two lines are counted from today
const later = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', `[
  { "room": "Elephant", "who": "Kai", "start": "2026-04-09T10:00", "end": "2026-04-09T11:00" },
  { "room": "Jellyfish", "who": "Mina", "start": "2026-04-09T10:00", "end": "2026-04-09T10:30" },
  { "room": "Elephant", "who": "Mina", "start": "2026-04-09T11:00", "end": "2026-04-09T12:00" },
  { "room": "Elephant ", "who": "Joyce", "start": "2026-04-09T10:30", "end": "2026-04-09T11:30" },
  { "room": "Giraffe", "who": "Kai", "start": "${later}T10:00", "end": "${later}T11:00" },
  { "room": "Elephant ", "who": "Joyce", "start": "${later}T14:00", "end": "${later}T15:00" }
]
`);
console.log('Done. Have a look inside: cd room-desk. You are on the branch ' + branch);
```

Run `node make-room-19.mjs`. If there's no `room-desk`, it makes one. If there is, it starts a separate branch inside it called `room-19`, which begins from this ticket and isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If the server from last time is still running, stop it first.

Then `cd room-desk` and `npm install`, which needs the internet and costs nothing. If you have no `.env`, type `cp .env.example .env`. Open `.env`, change the `ROOM_DATA` line to `ROOM_DATA=data/copy.json`, and run `npm start`.

### Quick checks

1. (Step 2) Somebody can't get a parcel through on their phone. You try it on your laptop and it goes through. What can you say so far?
2. (Step 2) A test was added after the bug was fixed, and it's never been anything but green. How could you find out now whether it would catch that bug?
3. (Step 4) A form used to accept phone numbers with a letter in them. From today it doesn't. What about the ones already in the database?

### Goals

- Pick two lines out of a log to compare, and keep what you know, what you're guessing and what you don't know apart.
- Make a bug happen again from its log line, and write a test that goes from red to green.
- After fixing the code, check whether any stored data's still bad.

### Leave out

Collecting and searching logs, two people booking in the same second, signing in, and the code on the tablet.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString>
<https://nodejs.org/api/test.html>
<https://curl.se/docs/manpage.html#-d>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Leave the code closed. With only the ticket and the log, pick out the two lines that booked the room twice, put them side by side, and write down what you know, what you're guessing and what you don't know | You can point to the two lines and to every place they differ. Each pile has at least one sentence |
| 2 | Make it go wrong on your own computer. Try the page first, then send what the log says with the `curl` below. Make a branch called `room-19-fix`, write a test and see it red | The page won't book it twice. `curl` will, and there's a new line with 201 in the terminal. The tests are 4 green and 1 red |
| 3 | Change the code. Say what's wrong with each of the two ways of doing it, then choose. Run the tests, and send the `curl` from Step 2 again | All 5 are green. The same request can't book it a second time. Send `Elefant`, and the answer makes sense |
| 4 | Look through `data/copy.json`. Which lines are bad, and which one hasn't gone wrong yet? Prove it to yourself, then fix the copy | You found two lines. Before the fix, the page let you book that time again. After it, it says `Joyce has already booked it` |
| 5 | Write three things: two or three sentences for Bev, a PR description, and an answer to a comment from Mina | There's no code in what Bev gets. The description says what Mina still has to do after the merge. The answer says which half of her comment is right |

The `curl` for Step 2: save this as `try.json`, outside `room-desk`, and change the date to one in the future. Use the page to book Elephant from ten till eleven that day, then send it:

`{ "room": "Elephant", "who": "Me", "start": "2027-06-01T10:30", "end": "2027-06-01T11:30" }`

`curl -i -H "Content-Type: application/json" -H "X-From: tablet" -d @../try.json http://127.0.0.1:4000/api/bookings`

Sent like this, it says the room's already booked. How to make it do what it did in the log is for you to work out.

### Tutor notes and answer key (for the AI only)

The fault is one extra space after "Elephant". Don't say so, and don't tell me to look at the quotation marks. Give a hint only once I've compared the two lines and really can't see it.

**Step 1**

No code yet. The ticket says what people saw. The log says what the program was given. Hold the two against each other.

The lines that went wrong are lines 1 and 5. Both are 201, and they overlap by half an hour. They were sent more than a day apart, so it isn't two people clicking at once. Line 3 came from the page for the same time and was stopped, which makes it the best one to compare with line 5.

They differ in two places. `via` is `page` in one and `tablet` in the other. `room` is `"Elephant"` in one and `"Elephant "` in the other. Line 6 is useful as well: it came from the tablet and was stopped, so it isn't that nobody checks the tablet.

If I'm stuck: keep only the Elephant lines. Compare lines 3 and 5 piece by piece. Copy out the `room` part, quotation marks and all, and count.

Ask before moving on: Lines 1 and 2 are only a few hundredths of a second apart. Does that matter?

Listen for: No, they're different rooms. Being so close looks suspicious, and it has nothing to do with this.

**Step 2**

On the page you choose the room from a list, and there's no way to choose a space. Bev was testing the page, so it worked for her every time.

Who could send a name with a space in it? Have me type `git log` and read all of Mina's commit from 2 April. The tablet doesn't use the page, and whoever's at the desk types the name.

If I'm stuck: make the room name in `try.json` match line 5 of the log. Base the test on the one about a clash in the same room, with `room: 'Elephant '`. Decide what I want: the second booking mustn't work, so it's `assert.notEqual(whyNot(wanted, booked, today), null)`.

If the test's green straight away, the space probably didn't get typed, or `today` wasn't passed in. Then it's being stopped by the rule about time that's passed, which also happens not to be `null`.

Ask before moving on: Why not write down exactly which sentence the test expects?

Listen for: You could, only that sentence isn't settled until Step 3. If the test says "this mustn't work", it holds whichever fix I choose.

**Step 3**

Both ways work. One is to `trim()` the spaces off both ends as the name comes in. The other is to accept only the three rooms there are. Have me say what's wrong with each before choosing.

With only `trim()`, somebody types "Elefant" next time and it goes through, for a room that doesn't exist. With only the three names, all the tablet says is that it didn't work. Nobody at the desk can see they typed an extra space, and they'll think the room's full.

I'd recommend both: `trim()` in `server.ts`, then have `whyNot` check that it's one of the three. One alone also passes, with a good reason. If I only `trim()`, the test from Step 2 is still asking `whyNot`, so it needs to tidy the name first too, or test the function that does the tidying.

If I'm stuck: the names of the three rooms are in `store.ts` and `whyNot` needs them, so the least trouble is to move them to `rules.ts`. Importing `store.ts` reads the bookings file at once, and the tests have no `ROOM_DATA`, so don't import it from `rules.ts`. `String(req.body.room ?? '').trim()` doesn't blow up when no room's filled in.

Ask before moving on: Why not change the comparison itself, to `b.room.trim() === wanted.room.trim()`?

Listen for: Then the list still ends up with the name spelled two ways, and every place that uses a room name from now on has to remember to tidy it.

**Step 4**

New code only looks at what comes in from now on. It won't go back over what's stored.

Stop the server and copy `data/copy.json` to somewhere outside `room-desk` before changing anything. While the server's running it keeps the list in its head, and the next booking would write over my changes.

The bad lines are Joyce's two. One's on 9 April and has already caused trouble. The other's thirty days from the day the script was run, two till three in the afternoon. It hasn't happened yet, and that day there'd be a second lot of people at the door.

If I'm stuck: search for `"Elephant "`, quotation marks included. Try to book Elephant for two o'clock that day on the page, and see what it says. Stop the server, put back the copy I made, change only the room names, start it again and try once more.

Ask before moving on: For the real list, could we write a program that does `trim()` on every name and call it done?

Listen for: The names can be fixed like that. But if somebody else has booked the same time by then, the two lines now clash. A program can't say who keeps the room. Somebody has to ask them. So look for clashes first, then change the names.

**Step 5**

It's the same thing told to different people, and different parts matter. Bev wants to know whether it'll happen again. Mina wants to know where to look and what she still has to do.

When you have it all, play Mina and leave only this comment: "Isn't one `trim()` enough? Why touch `rules.ts`? And let's just tell the front desk to type more carefully."

`trim()` does cure this one, so that half's right. By itself it won't stop a misspelled name. As for typing carefully, that lasts until somebody new's on the desk next month.

If I'm stuck: the `Elefant` I sent in Step 3 is the evidence. For Bev, say what happened first and what'll be different second. After the merge that line's still in the real list and Mina has to change it, so tell her which one.

If I only did `trim()`, make the comment "And what if somebody types Elefant?" instead.

Ask before moving on: What did I notice and leave alone?

Listen for: One or two is enough. Nobody checks how the start and end are written either, so `9:30` would go wrong in the comparison. A room that doesn't exist gets a 409, where 400 would suit it better. The tablet doesn't show the reason.

### Quick check answers (for the AI only)

1. Only that it works from a laptop with what you typed. The phone may be sending something else. Find what it really sent, and send that.
2. Put the old code back for a moment and run it. If it doesn't go red, it isn't watching for that bug.
3. They're still there. The new rule only looks at new entries. The old ones have to be found and fixed separately.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `src/rules.ts` has two additions, `rooms` is gone from `store.ts`, and `server.ts` imports it from `rules.ts` instead:

```ts
export const rooms = ['Elephant', 'Giraffe', 'Jellyfish'];

export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (!rooms.includes(wanted.room)) return 'There is no room called ' + wanted.room;
  // the rest is the same as before
```

Where `src/server.ts` receives the request:

```ts
  const { who, start, end } = req.body;
  const room = String(req.body.room ?? '').trim();
```

At the end of `src/rules.test.ts`:

```ts
test('an extra space after the name does not get you a second booking', () => {
  const wanted = { room: 'Elephant ', who: 'Joyce', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.notEqual(whyNot(wanted, booked, today), null);
});
```

For Bev: "When the room name was typed on the tablet, an extra space went in after it. The system took that for a different room, so it didn't stop the second booking. From now on it ignores extra spaces, and if the name's misspelled it won't book anything."

The PR description:

```text
ROOM-19 Stop one meeting room being booked twice

Why: on the tablet the room name is typed by hand. "Elephant" came in with a space after it, and the comparison took it for a different room.
Changed: spaces at both ends are removed as the name comes in. Anything that isn't one of the three rooms is refused with "There is no room called ...".
Tried: sent the same request as in the log. It used to get 201, and now it's "already booked". All 5 tests pass.
After the merge: the real list still has a line of Joyce's with "Elephant " that hasn't come round yet. Mina, please change it. First check whether anybody else has booked that time.
Left alone: nobody checks how the times are written either, and the tablet doesn't show why a booking failed.
```

### Common mistakes (for the AI only)

- Reading the log and saying "it's the tablet". Line 6 came from the tablet, and it was stopped.
- Pasting the whole log into an AI, asking what's wrong and changing that, without ever making it happen.
- Trying it only on the page and calling it fixed. The page was never broken.
- Changing the code and forgetting that the old server's still running. Stop it and start it again.
- Changing `data/copy.json` while the server's running. One booking later, the changes are gone.
- With a real company, logs often have names and phone numbers in them. Ask first whether they may go to an AI, and take those out.

### Explain it back

1. Take a minute to tell somebody who's never seen the code why both of them got the room, and why it won't happen again.
2. A user reports a bug you can't reproduce. What do you do?

For the AI only: The name had an extra space, so the program took it for two different rooms. They should also say where it's stopped now, and what happens to the old line in the list. It can all be said without "string" or "validation". For the second, find the exact request in the logs and compare it with one that worked. Send the same input yourself, because the user may not have come through the screen you're testing. Once you can see it fail, write a failing test, fix it, and check the data that's already stored.

### Next

That bug at least said what was wrong. The next ticket is one sentence long, and doesn't say what it wants.
