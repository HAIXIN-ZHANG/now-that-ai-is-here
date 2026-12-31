---
name: A review comment that’s sure of itself, and wrong
line: “I’m certain about this one.” The tests are green, too.
need: Make a Git branch and commit, have written a test or two, and know what filter and sort do to an array
time: 50 min
out: A mended branch, two new tests, and four answers with something to back them up
where: room-desk
checked: 2026-12-31
---
## Explanation

There’s an old man waiting at the lights, so you ask him the way to the old railway station.

“Straight on, second left. I’ve lived here forty years.”

Straight on, second left, five minutes’ walk, and you’re looking at a tall blue fence. They’re digging a tunnel for the new line. It’ll be finished next year.

### Rub out the tone of voice

He wasn’t lying to you. For thirty-nine of those years he’d have been right. When somebody sounds certain, all it tells you is that they believe it. It can’t tell you if the road’s open.

The comments under your code have a tone of voice too. “Redundant.” “I’m certain about this one.” They’re short, so they sound hard. The one next to them says “I don’t really follow this, could it go wrong somewhere?” It’s as soft as anything, and it may well be the one that’s found a hole.

So the first time through, never mind who sounds sure. Copy out each comment as one plain sentence, with only the thing it says. Then look again. Some of them say something will break. Some are asking a question. And some just like it better the other way.

### Copy it out so you can try it

Somebody has written under your code: “`??` and `||` are the same thing. Let’s use `||` everywhere. Certain about this.”

Rub out the tone and what’s left is this. Whatever you give them, the two come out the same. Now that you can try.

```js
const withOr = (left) => left || 8;
const withQuestion = (left) => left ?? 8;

for (const left of [3, undefined, 0]) {
  console.log(left, withOr(left), withQuestion(left));
}
```

It prints:

```text
3 3 3
undefined 8 8
0 8 0
```

The first two lines match exactly. If you’d stopped there, you’d have believed it. Look at the third. There are 0 seats left. One of them says there are 8, and the other says 0.

When you try something, try it at the edges. Give it nothing, or 0, or exactly enough, or a list with one thing in it. Everybody’s already thought about the middle.

### Green only means nobody shouted

You do as the comment says and run the tests. All green.

Green means that nothing’s broken in the places somebody’s watching. If it breaks where nobody’s watching, it won’t make a sound. Here the one nobody was watching was 0.

Turn that third line into a test and leave it there. Next year somebody else will come along who’s certain, and you won’t be around. It’ll tell them for you.

### There are often two things in one sentence

He was right about “straight on”. It was the “second left” that let you down. It’d be a pity to throw out the first half because of the second. It’d be worse to trust the first half and follow the second all the way to the fence.

Take the comment apart as well. Do the half that’s right, and say thank you. For the half that isn’t, show them what you got when you tried it:

```text
There are two of these. The one at the top really is redundant. Gone, thanks.
The one below can't change: with 0 seats left, it would say there are 8.
I've added a test. Swap it over and you'll see it go red.
```

Nowhere does it say “you’re wrong”, and nobody misses it.

Quite often you’ll try it and find it’s you who was wrong. That’s even easier. Change it and tell them you tried it and they’re right. You were going to try it either way, and both of you are now looking at the same result.

On the way back you pass the old man again, and you tell him they’ve closed the road.

“Have they?” he says. “I haven’t been down there for years.”

## Topic · A review comment that's sure of itself, and wrong

### Before we start

1. Have you ever had a comment you thought was wrong? Did you change the code in the end?
2. Have you done the earlier topics in this group, and do you still have the `room-desk` folder?
3. Are you on a Mac or Windows?

### Starting code

`room-desk` is the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. You finished ROOM-27 yesterday, and this morning Mina went through it:

```text
ROOM-27  See what's coming up, and when each room is free

Con: I'd like to know which meetings are next, and which rooms are free
on a given day and when. Only working hours, nine till six.

Mina's comments:
1. freeSlots: if there's a meeting at seven in the evening, won't it say
   the room's free right up to seven? I haven't tried it.
2. Take out the [...x] in both comingUp and freeSlots. sort gives you a
   new array anyway, so copying it first is a waste. I'm certain about
   this one.
3. Why are nine and six written straight into the code?
4. Could you rename from to cursor? It reads better to me.

We release at four this afternoon. I'll merge it as soon as you're done.
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `room-desk` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-27.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-27';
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
  const email = { Walt: 'walt', Mina: 'mina' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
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

export const rooms = ['Elephant', 'Giraffe', 'Jellyfish'];

// null if it can be booked, or a sentence that says why not
export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (!rooms.includes(wanted.room)) return 'There is no room called ' + wanted.room;
  if (wanted.end <= wanted.start) return 'The end has to be after the start';
  if (new Date(wanted.start) < now) return 'That time has already passed';
  const clash = booked.find((b) => b.room === wanted.room && wanted.start < b.end && b.start < wanted.end);
  return clash ? clash.who + ' has already booked it' : null;
}

// null if it can be cancelled, or a sentence that says why not
export function whyNotCancel(room: string, start: string, booked: Booking[], now = new Date()): string | null {
  if (!booked.some((b) => b.room === room && b.start === start)) return 'No such booking. It may have been cancelled already';
  if (new Date(start) <= now) return 'It has already started, so it cannot be cancelled';
  return null;
}
`);
put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot, whyNotCancel } from './rules.ts';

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

test('a room that does not exist is refused', () => {
  const wanted = { room: 'Elephant ', who: 'Joyce', start: '2026-03-02T14:00', end: '2026-03-02T15:00' };
  assert.equal(whyNot(wanted, booked, today), 'There is no room called Elephant ');
});

test('one that has not started can be cancelled', () => {
  assert.equal(whyNotCancel('Elephant', '2026-03-02T10:00', booked, today), null);
});

test('one that is not on the list cannot be cancelled', () => {
  assert.equal(whyNotCancel('Jellyfish', '2026-03-02T10:00', booked, today), 'No such booking. It may have been cancelled already');
});

test('one that has already started cannot be cancelled', () => {
  const later = new Date('2026-03-02T10:00');
  assert.equal(whyNotCancel('Elephant', '2026-03-02T10:00', booked, later), 'It has already started, so it cannot be cancelled');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

function save() {
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  save();
}

export function remove(room: string, start: string) {
  bookings.splice(bookings.findIndex((b) => b.room === room && b.start === start), 1);
  save();
}
`);
put('src/server.ts', `import express from 'express';
import { rooms, whyNot, whyNotCancel } from './rules.ts';
import { add, all, remove } from './store.ts';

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
  const { who, start, end } = req.body;
  const room = String(req.body.room ?? '').trim();
  const via = req.get('X-From') ?? 'page';
  const no = whyNot({ room, who, start, end }, all());
  console.log(JSON.stringify({ at: new Date().toISOString(), via, room, start, end, status: no ? 409 : 201 }));
  if (no) {
    res.status(409).json({ error: no });
    return;
  }
  add({ room, who, start, end });
  res.status(201).json({ room, who, start, end });
});

app.delete('/api/bookings/:room/:start', (req, res) => {
  const { room, start } = req.params;
  const no = whyNotCancel(room, start, all());
  const via = req.get('X-From') ?? 'page';
  console.log(JSON.stringify({ at: new Date().toISOString(), via, cancel: true, room, start, status: no ? 409 : 200 }));
  if (no) {
    res.status(409).json({ error: no });
    return;
  }
  remove(room, start);
  res.json({ room, start });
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
      find('list').replaceChildren(...list.map((b) => {
        const text = b.room + ', ' + b.start.replace('T', ' ') + ' to ' + b.end.slice(11) + ', ' + b.who;
        const item = line(text + ' ', 'li');
        const button = line('Cancel', 'button');
        button.setAttribute('aria-label', 'Cancel ' + text);
        button.addEventListener('click', () => cancel(b, text));
        item.append(button);
        return item;
      }));
    }

    async function cancel(b, text) {
      if (!confirm('Cancel this one?\\n' + text)) return;
      const answer = await ask('/api/bookings/' + encodeURIComponent(b.room) + '/' + encodeURIComponent(b.start), { method: 'DELETE' });
      find('say').textContent = answer.error ?? 'Cancelled';
      show();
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
change('src/store.ts', 'bookings.push(booking);', 'bookings.unshift(booking);');
commit('Walt', '2026-05-25', 'room-desk as it was at the end of May');

change('src/store.ts', 'bookings.unshift(booking);', 'bookings.push(booking);');
commit('Walt', '2026-05-28', 'Put new bookings on the last line', "Keep the list in the order people booked, and don't sort it. The end-of-month check reads from the last line up, and it can't be done in any other order.");

// This is what you wrote yesterday, on a branch of your own
git(['switch', '-q', '-c', branch + '-free']);
change('src/rules.ts', /$/, `
const byStart = (a: Booking, b: Booking) => a.start.localeCompare(b.start);

// The next three
export function comingUp(booked: Booking[], now = new Date()): Booking[] {
  return [...booked].sort(byStart).filter((b) => new Date(b.end) > now).slice(0, 3);
}

// When this room is free that day, between nine and six
export function freeSlots(room: string, day: string, booked: Booking[]) {
  const busy = [...booked.filter((b) => b.room === room && b.start.startsWith(day))].sort(byStart);
  const free: { start: string; end: string }[] = [];
  let from = day + 'T09:00';
  for (const b of busy) {
    if (from < b.start) free.push({ start: from, end: b.start });
    if (from < b.end) from = b.end;
  }
  if (from < day + 'T18:00') free.push({ start: from, end: day + 'T18:00' });
  return free;
}
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { comingUp, freeSlots, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('what is coming up, earliest first', () => {
  const late = { room: 'Jellyfish', who: 'Mina', start: '2026-03-05T10:00', end: '2026-03-05T11:00' };
  assert.deepEqual(comingUp([late, ...booked], today), [...booked, late]);
});

test('one meeting in the middle leaves free time on both sides', () => {
  assert.deepEqual(freeSlots('Elephant', '2026-03-02', booked), [
    { start: '2026-03-02T09:00', end: '2026-03-02T10:00' },
    { start: '2026-03-02T11:00', end: '2026-03-02T18:00' },
  ]);
});
`);
change('src/server.ts', 'import { rooms, whyNot, whyNotCancel }', 'import { comingUp, freeSlots, rooms, whyNot, whyNotCancel }');
change('src/server.ts', 'const port =', `app.get('/api/coming', (req, res) => {
  res.json(comingUp(all()));
});

app.get('/api/free/:day', (req, res) => {
  res.json(rooms.map((room) => ({ room, free: freeSlots(room, req.params.day, all()) })));
});

const port =`);
change('public/index.html', '  <ul id="list"></ul>\n', `  <ul id="list"></ul>
  <h2>Coming up</h2>
  <button id="coming">Have a look</button>
  <ul id="soon"></ul>
  <h2>Still free</h2>
  <label>Which day <input id="day" type="date" /></label>
  <ul id="free"></ul>
`);
change('public/index.html', "    find('room').replaceChildren", `    find('coming').addEventListener('click', async () => {
      const list = await ask('/api/coming');
      find('soon').replaceChildren(...list.map((b) => line(b.start.replace('T', ' ') + ', ' + b.room + ', ' + b.who, 'li')));
      show();
    });

    find('day').addEventListener('change', async (event) => {
      const list = await ask('/api/free/' + event.target.value);
      const say = (free) => free.map((f) => f.start.slice(11) + ' to ' + f.end.slice(11)).join(', ') || 'nothing left';
      find('free').replaceChildren(...list.map(({ room, free }) => line(room + ': ' + say(free), 'li')));
    });

    find('room').replaceChildren`);
commit('New starter', '2026-06-02', 'Show the next three meetings, and when each room is free');

// A copy of the list, kept out of the repository. The dates are counted from today
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', JSON.stringify([
  { room: 'Elephant', who: 'Joyce', start: day(14) + 'T10:00', end: day(14) + 'T11:00' },
  { room: 'Jellyfish', who: 'Kai', start: day(7) + 'T14:00', end: day(7) + 'T15:00' },
  { room: 'Elephant', who: 'Mina', start: day(7) + 'T10:00', end: day(7) + 'T11:00' },
  { room: 'Elephant', who: 'Con', start: day(7) + 'T19:00', end: day(7) + 'T20:00' },
], null, 2) + '\n');
console.log('Done. Have a look inside: cd room-desk. You are on the branch ' + branch + '-free. The day with three meetings is ' + day(7));
```

Run `node make-room-27.mjs`. If there's no `room-desk`, it makes one. If there is, it starts separate branches inside it that aren't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If the server from last time is still running, stop it first. At the end it prints a date with three meetings on it. Write that down for later.

Then `cd room-desk` and `npm install`, which needs the internet and costs nothing. If you have no `.env`, type `cp .env.example .env`. Open `.env` and change the `ROOM_DATA` line to `ROOM_DATA=data/copy.json`.

You're on the branch `room-27-free`. Everything you wrote yesterday is in the last commit, and `git diff room-27` shows all of it. `npm test` should give you 10 green. Then run `npm start` and open the address it prints in the terminal.

### Quick checks

1. (Step 1) One comment says "Obviously this will be slow." Another says "Sorry, silly question, what if two people have the same name?" Which do you look at first?
2. (Step 2) You've done what the comment asked and every test is green. Does that show the comment was right?
3. (Step 4) How do you let somebody see it for themselves, so they don't have to take your word for it?

### Goals

- Copy out a comment as a sentence you can try, and then try it.
- Find a place no test is watching, and add a test that can go red.
- Take a half-right comment apart, do the half that's right, and answer the other half with what you saw.

### Leave out

How to review other people's code, sorting comments into kinds (see "Take a review and answer the comments"), answering comments on GitHub, and date libraries.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter>
<https://nodejs.org/api/test.html>
<https://google.github.io/eng-practices/review/developer/handling-comments.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Leave the code alone. Copy out each of the four comments as one sentence, and write how you'd try it. If it doesn't need trying, write why | Four lines. For 1 and 2, each says what to give it and what to look at |
| 2 | Try 1 and 2. For 2, first change the code the way she says and run the tests. Then open the page, look at the list, click "Have a look" under "Coming up", and look at the list again | For 1, you can say which stretch of time shouldn't be there. For 2, you can say what colour the tests are, what changed in the list, and why that won't do |
| 3 | Change the code. Do what's right, put back what isn't, and add a test for each of the two. See each one red first | All 12 are green. Take out the copy that has to stay once more, and exactly one goes red |
| 4 | Answer the four comments. Mina will push once more, so answer that too | Each answer says whether you changed it and what that's based on. When she pushes, you can hold your ground without "I think" |

### Tutor notes and answer key (for the AI only)

`make-room-27.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. Comment 2 is half right. Don't say so at the start, and don't warn me to be careful with it. If I do all four as they stand, let me. I'll see it for myself in Step 2.

**Step 1**

Rub out the tone first. "I haven't tried it" and "I'm certain" both mean that nobody's shown me a result yet.

Comments 1 and 2 say what the code will do, so they can be tried. 3 is a question. 4 is a matter of taste.

1 becomes: when the only meeting that day is at seven in the evening, the free time runs past six. 2 becomes: take out the copy, and nothing changes. There are two places in 2, and they need trying separately.

If I'm stuck: what do I give it? What do I look at? Comment 2 says nothing changes. Apart from what the function gives back, what else could change?

Ask before moving on: Do you have the answer to 3 already?

Listen for: Yes. Con wrote it on the ticket: only working hours, nine till six.

**Step 2**

Doing what comment 2 says is nothing to be ashamed of. You have to change it to see. Check first that yesterday's work is committed, so I can always get back.

All 10 tests are still green. But after clicking "Have a look", the list is in a different order. `sort` changes the array it's given and hands the same one back, so it only looks new. What `comingUp` is given is the very list the server's holding.

The one in `freeSlots` is different. The `filter` in front has already made a new array, so copying it again really is a waste. One place in comment 2 is right, and the other's wrong.

If I'm stuck: restart the server and refresh the page after a change. Joyce was at the top of the list to begin with. Who is after the click? Book another room and open `data/copy.json`. The order in the file has changed too.

So the order changed. Does it matter? Send me to `git log`. In Walt's commit of 28 May, it says the list is kept in the order people booked, and the end-of-month check reads it from the last line up.

Comment 1 can be tried without changing any code. On the page, choose the date the script printed. For Elephant, it says 11:00 to 19:00.

Ask before moving on: Why didn't any test go red?

Listen for: Yesterday's tests only check what it gives back. Nobody checks whether the list that went in has been touched.

**Step 3**

Go back to yesterday with `git restore src/rules.ts`, then take one thing at a time. One commit per comment makes it easier for Mina to follow.

Each test has to have been red once. The one for comment 1 is red on yesterday's code. The one for comment 2 is green on yesterday's code, and goes red only when the copy in `comingUp` is taken out. Look at it, then put the copy back.

If the list has been shuffled already, stop the server and move Joyce's line in `data/copy.json` back to the top.

If I'm stuck: a meeting that starts after six has nothing to do with the free time, so the loop can stop there. For the test on comment 2, keep a copy of the original order, call `comingUp` once, then compare. If I don't like the three dots, `toSorted()` really does give back a new one.

For 3, give the two times names, or add a comment that says they come from the ticket. For 4, changing it or not are both fine. It's up to me.

Ask before moving on: What if you'd left the copy in `freeSlots` as well?

Listen for: Nothing would break. It'd just copy once more than it needs to. Mina's right about that half, so do it.

**Step 4**

Show her what I tried and what I saw. There's no need to say who's wrong.

The answer to 2 has two parts. Start with the one I changed, then the one that stays and why.

You play Mina. When you have the answers, push back just once: "But I took it out on mine and the tests are green. We release at four. Shall we just merge?" She isn't being unreasonable. Once she sees the result, she agrees.

If I'm stuck: if she takes it out now, are the tests still green? Ask her to pull the branch and try. What happens if it's merged, and what if it isn't? Tell her what the new test's called.

Ask before moving on: What if there really wasn't time, and only some of it could go out?

Listen for: This branch is ready, so there's no need to wait. If I had to choose, 1 and 2 go with their tests, and 3 and 4 can wait until tomorrow.

### Quick check answers (for the AI only)

1. Either. The tone doesn't tell you who's right. See how much each one would matter if it were true, and whether it can be tried.
2. No. It shows that nothing's broken in the places somebody's watching.
3. Give them a test, or a few steps to follow, so they see it on their own computer.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. In `src/rules.ts`, `comingUp` stays as it was, and `freeSlots` becomes:

```ts
export function freeSlots(room: string, day: string, booked: Booking[]) {
  const busy = booked.filter((b) => b.room === room && b.start.startsWith(day)).sort(byStart);
  const free: { start: string; end: string }[] = [];
  const close = day + 'T18:00';
  let from = day + 'T09:00';
  for (const b of busy) {
    if (b.start >= close) break;
    if (from < b.start) free.push({ start: from, end: b.start });
    if (from < b.end) from = b.end;
  }
  if (from < close) free.push({ start: from, end: close });
  return free;
}
```

At the end of `src/rules.test.ts`:

```ts
test('a meeting after six does not change the free time in working hours', () => {
  const evening = { room: 'Elephant', who: 'Con', start: '2026-03-02T19:00', end: '2026-03-02T20:00' };
  assert.deepEqual(freeSlots('Elephant', '2026-03-02', [evening]), [{ start: '2026-03-02T09:00', end: '2026-03-02T18:00' }]);
});

test('looking at what is coming up leaves the list in the same order', () => {
  const late = { room: 'Jellyfish', who: 'Mina', start: '2026-03-05T10:00', end: '2026-03-05T11:00' };
  const list = [late, ...booked];
  comingUp(list, today);
  assert.deepEqual(list, [late, ...booked]);
});
```

The four answers:

```text
1. Yes, it runs on to seven. It now ignores meetings after six. I added the test "a meeting after six does not change the free time in working hours".
2. The one in freeSlots really is redundant, because filter has already made a new array. Gone, thanks.
   The one in comingUp has to stay. sort changes the array it's given, so without the copy, one click on "Have a look" puts the list in a different order, and Walt's end-of-month check goes by the order people booked. I added the test "looking at what is coming up leaves the list in the same order". Take the copy out and it goes red.
3. Con set those on the ticket: only working hours. I've called six o'clock close.
4. I'll leave the name for now. The function's short, and from means "free from". If it still trips you up, let's talk about it.
```

### Common mistakes (for the AI only)

- Seeing "I'm certain", taking out both, finding the tests green and committing.
- The other way round: finding one place that's wrong and turning down all of comment 2, without a word about the half that's right.
- Answering only that "sort changes the original array", with a link, and not showing what it breaks here.
- Not refreshing the page or restarting the server, then saying "nothing changed for me".
- Asking an AI "is Mina right?" and using its tone of voice to beat hers.
- With a real company, pasting comments or code into an AI before asking whether that's allowed.

### Explain it back

1. Take a minute to tell somebody in their first week: the comment was certain and the tests were green, so what made you leave it as it was?
2. A reviewer is sure about a change, but you think it's wrong. What do you do?

For the AI only: They turned the comment into something they could try, did it her way, and saw the list change order. Green only means nothing's broken where somebody's watching. They added a test, so now anybody can see it. They can also say that half of it was right, and that they did that half. For the second: turn the comment into something you can test, and try it their way. If something breaks, show them exactly what you saw and add a test for it. If they're partly right, take that part and thank them. If it turns out you're the one who's wrong, make the change and say so.

### Next

It's merged, and it went out this afternoon. At eight minutes past three, the front desk rings. The list's gone.
