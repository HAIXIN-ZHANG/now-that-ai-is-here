---
name: A release broke: go back first, explain later
line: “It’s probably one missing question mark. Two minutes.”
need: Make a Git branch and commit, know what a tag is, and read a bit of an error
time: 60 min
out: A live version put back, a clean new one, and one page on what happened
where: room-desk
checked: 2026-12-31
---
## Explanation

Seven in the evening. Table three says the fish tastes a bit strange. A few minutes later, so does table five.

The kitchen started on a new sauce today. Whoever made it tries a spoonful and says it’s probably just the salt. Give me five minutes, I’ll do another batch.

The manager says, put yesterday’s back on for now.

### Take it off first

Nobody’s doubting the cook. Maybe it is only the salt. But sitting behind that “probably” there are twenty tables. Yesterday’s sauce went out all evening yesterday, and nobody said a word.

When something goes wrong, you have two jobs. One is to make it stop, and the other is to understand it. You have to do both, and stopping comes first. Once it’s stopped you can take your time over understanding it, because nobody’s eating the fish any more.

To take it off, though, you need to have some of yesterday’s left. If it’s been poured away, or nobody can remember which jar it was, you’re stuck with mixing another one in a hurry. So on the day you change over, keep the old one. And write down a line: what time you changed, and to which jar.

### Before you go back, look at the orders

The new sauce has been out for twenty minutes. Some of the dockets have already been written the new way. Can yesterday’s cook read them?

```js
const yesterday = (order) => order.dish + ', ' + order.spice;

console.log(yesterday({ dish: 'fish', spice: 'mild' }));
console.log(yesterday({ dish: 'fish', heat: 1 }));
```

It prints:

```text
fish, mild
fish, undefined
```

The second docket’s written today’s way. Hand it to yesterday’s cook, and what goes out to the table is one fish, undefined.

It’s the same with a program. In the time the new version was running, it may have saved some things in the new shape. You can only go back if the old version can read them. Most of the time it can. You need to have looked before you say so.

### Say something

Once it’s off the menu, go round the tables and say a few words. We’ve gone back to yesterday’s way of doing the fish. If yours is already here, we’ll make you another. We’re still finding out why, and I’ll be back at eight to tell you more.

If you don’t know, say you don’t know. The worst thing is when nobody says anything. You’ll have twenty tables, and every one of them will come up with its own reason.

### Now go and taste it

Three things are different today: the sauce, the plates and a line on the menu. The plates and the menu haven’t done anything to anybody, and they needn’t go back with the rest. Take out the sauce and nothing else.

Then have the cook do what they said, with less salt, and make one in the kitchen. You lot taste it first.

The salt’s right. It still tastes strange.

It turns out the new sauce has a different oil in it as well. If you’d waited those five minutes, what went out would have been the second strange fish of the evening. The cook wasn’t wrong about the salt. There was just more than one thing.

### Write it down, and leave the names out

What time you changed over. What time the first person said something. What time you went back, and how many tables had eaten it. Then one more question. You tried the dish before you opened, so why didn’t you notice? Because you only ever try it with fish that came in that morning. Nobody had tried it on what was left in the fridge from the day before.

Write “Dev wasn’t paying attention”, and next month Dev’s on leave and it’s Tom who isn’t paying attention. Write “when we try a dish, do one with yesterday’s fish too”, and it works whoever’s on.

A few days later the sauce was right, and it went back on the menu. The people from table three came in again. They had the fish.

## Topic · A release broke: go back first, explain later

### Before we start

1. Has anything you made ever broken after it went live? What was the first thing you did?
2. Have you done the earlier topics in this group, and do you still have the `room-desk` folder?
3. Are you on a Mac or Windows?

### Starting code

`room-desk` is the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. v5 went out at three this afternoon:

```text
ROOM-31  The list has gone

Bev 15:08: The meeting room list has gone! There's nothing on it at all.
But you can still book. I did one for Priya and it said it worked. I
clicked again and it told me Priya had already booked it. There are
people waiting at the desk.

Mina 15:10: That's v5, it went out at three. I'm not in the office and
only have my phone. Can you take a look? Don't go back, though. It's
probably just a question mark missing after b.note. Two minutes. Fix it
and put it out as v6.

Done means:
- people can see the list, the sooner the better
- you can say which commit it was, and why the tests didn't stop it
- there's a new release with only the broken part taken out. The other
  changes stay
- one page that anybody can follow next time
```

The live log. The `Z` at the end of `at` means Coordinated Universal Time. The office is in Brisbane, so add 10 hours:

```text
{"at":"2026-07-21T05:06:18.220Z","via":"page","room":"Giraffe","start":"2026-07-24T10:00","end":"2026-07-24T11:00","status":201}
TypeError: Cannot read properties of undefined (reading 'slice')
    at shortNote (file:///srv/room-desk/live/src/rules.ts:22:49)
    at file:///srv/room-desk/live/src/server.ts:14:44
    at Array.map (<anonymous>)
    at file:///srv/room-desk/live/src/server.ts:14:18
{"at":"2026-07-21T05:07:02.915Z","via":"page","room":"Giraffe","start":"2026-07-24T10:00","end":"2026-07-24T11:00","status":409}
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `room-desk` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-31.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-31';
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
put('scripts/live.mjs', `// The live one is in live/, on port 4100: node scripts/live.mjs v4
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const version = process.argv[2];
if (!version) throw new Error('Which version? For example: node scripts/live.mjs v4');
if (existsSync('live')) execFileSync('git', ['-C', 'live', 'switch', '-q', '--detach', version]);
else execFileSync('git', ['worktree', 'add', '-q', '--detach', 'live', version]);
appendFileSync('data/releases.log', new Date().toISOString() + ' ' + version + '\\n');
const env = { ...process.env, PORT: '4100', ROOM_DATA: resolve('data/live.json') };
spawn('node', ['src/server.ts'], { cwd: 'live', env, stdio: 'inherit' });
`);
change('.gitignore', 'data/copy.json\n', 'data/copy.json\ndata/live.json\ndata/releases.log\nlive/\n');
change('package.json', '"node --test"', '"node --test \\"src/*.test.ts\\""');
commit('Walt', '2026-07-13', 'room-desk as it was in the middle of July');
git(['tag', '-f', 'v4']);

change('public/index.html', '<title>Book a room</title>', '<title>Rooms</title>');
commit('Mina', '2026-07-15', 'A shorter name on the browser tab');

change('src/rules.ts', 'start: string; end: string };', 'start: string; end: string; note: string };');
change('src/rules.ts', /$/, `
// Notes can be long, so the list only shows the first twenty characters
export const shortNote = (b: Booking) => b.note.slice(0, 20);
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { shortNote, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('a long note is cut to twenty characters', () => {
  const b = { room: 'Elephant', who: 'Mina', start: '2026-08-03T10:00', end: '2026-08-03T11:00', note: 'x'.repeat(30) };
  assert.equal(shortNote(b), 'x'.repeat(20));
});
`);
change('src/server.ts', 'import { rooms, whyNot, whyNotCancel }', 'import { rooms, shortNote, whyNot, whyNotCancel }');
change('src/server.ts', 'res.json(all());', 'res.json(all().map((b) => ({ ...b, note: shortNote(b) })));');
change('src/server.ts', 'const { who, start, end } = req.body;', 'const { who, start, end, note } = req.body;');
change('src/server.ts', 'whyNot({ room, who, start, end }', 'whyNot({ room, who, start, end, note }');
change('src/server.ts', 'add({ room, who, start, end });', 'add({ room, who, start, end, note });');
change('public/index.html', '    <button>Book it</button>', '    <label>Note <input name="note" /></label>\n    <button>Book it</button>');
change('public/index.html', "b.end.slice(11) + ', ' + b.who;", "b.end.slice(11) + ', ' + b.who + (b.note.length ? ' (' + b.note + ')' : '');");
commit('Mina', '2026-07-20', 'Add a note when you book', 'Con asked for it, to say whether you need the projector and how many people are coming.');

change('README.md', 'Tests: npm test\n', 'Tests: npm test\n\nReleasing: make a tag, then node scripts/live.mjs and the name of the tag\n');
commit('Mina', '2026-07-21', 'Say in the README how to release');
git(['tag', '-f', 'v5']);

// The live list and the release log, kept out of the repository. The dates are counted from today
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const live = JSON.stringify([
  { room: 'Elephant', who: 'Joyce', start: day(3) + 'T10:00', end: day(3) + 'T11:00' },
  { room: 'Jellyfish', who: 'Kai', start: day(3) + 'T14:00', end: day(3) + 'T15:00' },
  { room: 'Giraffe', who: 'Con', start: day(4) + 'T09:30', end: day(4) + 'T10:30' },
  { room: 'Elephant', who: 'Bev', start: day(5) + 'T15:00', end: day(5) + 'T16:00', note: '6 people, projector' },
], null, 2) + '\n';
put('data/live.json', live);
put('data/copy.json', live);
put('data/releases.log', '2026-07-13T07:40:12.000Z v4\n2026-07-21T05:02:33.000Z v5\n');
console.log('Done. Have a look inside: cd room-desk. You are on the branch ' + branch);
```

Run `node make-room-31.mjs`. If there's no `room-desk`, it makes one. If there is, it starts a separate branch inside it called `room-31`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If the server from last time is still running, stop it first.

Then `cd room-desk` and `npm install`, which needs the internet and costs nothing. If you have no `.env`, type `cp .env.example .env`. Open `.env` and change the `ROOM_DATA` line to `ROOM_DATA=data/copy.json`.

This time you have two of them. The one where you change the code and run `npm start` is on port 4000 and uses `data/copy.json`. The live one is in the `live` folder, on port 4100, and uses `data/live.json`. There's only one way to start it, and the version is the name of a Git tag:

```bash
node scripts/live.mjs v5
```

Start it now and open `http://127.0.0.1:4100` in the browser. That's what Bev sees. To change versions, stop it with Ctrl+C in that terminal, then start the other one. It writes what time each version was started into `data/releases.log`.

### Quick checks

1. (Step 1) The phones stopped working after last night's update, and nobody knows why. Can you put the old version back before you know?
2. (Step 1) After you go back, could the bookings people made with the new version cause trouble?
3. (Step 4) The question mark Mina means really is missing. Why might putting it in not be enough?

### Goals

- When something breaks, stop it first: find the last good version, check the data, then go back.
- Get from an error to the commit that caused it, and undo only that one.
- Write up what happened without blaming anybody, and say how to notice sooner next time.

### Leave out

Automatic deployment and going back on GitHub (see "Deploy automatically and go back a version"), releasing to a few people first, database migrations, monitoring and alerts.

### References

<https://git-scm.com/docs/git-revert>
<https://git-scm.com/docs/git-tag>
<https://git-scm.com/docs/git-worktree>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining>
<https://sre.google/sre-book/postmortem-culture/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Keep an eye on the clock. Make a booking on 4100 the way Bev did. Find the last good version. Check whether v4 can read what v5 has saved. Go back | The list shows on 4100, and the booking you just made is on it. You wrote down when it was noticed, when you started and when it was working again |
| 2 | Write two or three sentences to the whole company. Then use the log to find the cause: which line, which commit, and why the tests were green | The message says how things are now, whether anybody has to do anything, and when they'll hear more. You can point to one of the three commits between v4 and v5 |
| 3 | Make a branch called `room-31-back` and undo only that commit. Run the tests, look at it on 4000, tag it `v6` and put it out on 4100 | All 8 tests are green. The list works in v6, the browser tab still has its short name, and the README still says how to release |
| 4 | Make another branch from v5, put in the question mark the way Mina said, and see whether it's enough | You can say what the endpoint sends, what the page shows and where the second place is. There's a new test, and it was red before the fix |
| 5 | Write one page on what happened, then answer Mina | It has times, who it affected, the cause, why nothing stopped it and what happens next, and doesn't blame anybody. The answer to Mina says which half was right |

### Tutor notes and answer key (for the AI only)

`make-room-31.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. If I go straight to the code to put in that question mark, ask me one thing first: can the people at the front desk see the list now?

**Step 1**

Make it stop, then understand it. I don't need to know the cause to go back. I only need to know that the last version was good.

Look at two things before going back. In `data/releases.log`, the one before v5 is v4, which ran from 13 July until today without anybody complaining. Then `git diff v4 v5 -- src/store.ts src/rules.ts` and `data/live.json`: the bookings v5 saved have one more field, `note`, and the original four are all there. v4 doesn't know about it and won't touch it. So going back is safe.

To go back: Ctrl+C in the 4100 terminal, then `node scripts/live.mjs v4`, and refresh the page.

If I'm stuck: which version is it now, and which was it before? If v5 had given `end` a different name, could you still go back? Afterwards, look for the booking I just made. Is it still there?

Ask before moving on: Mina says two minutes to fix it. Going back takes two minutes as well. Why go back?

Listen for: The version I'm going back to has already run well for over a week. Nobody has seen the mended one run at all.

**Step 2**

Tell people first, then look into it. Keep it short, and don't explain the technical side.

The error's in `shortNote` in `rules.ts`. It slices `b.note`, and the older bookings don't have that field. `git log --oneline v4..v5` shows three commits. The one that brought it in is "Add a note when you book".

Why you can book but not see: booking never gets to `shortNote`. Showing the list runs it on every booking, and when one blows up, the whole list is lost.

Why the tests are green: the booking in the test has a note, because it was made up in the new shape. Nearly everything on the live list was saved before that. The type says `note: string`, but that only counts while the code's being written. It has no say over what's really in the file.

If I'm stuck: find the first file and line number that belong to this project. Then `git log -S shortNote --oneline`. Then compare a booking in `data/live.json` with the one in the test.

Ask before moving on: `data/sample.json` has no notes either. If somebody had started it on their own computer, would they have noticed?

Listen for: Yes, the page is empty as soon as you open it. So it wasn't only a test that was missing. Nobody opened it and looked before the release.

**Step 3**

The live one's fine now, so there's no rush.

The fault's still there on the `room-31` branch, and the next person to release would send it out again. So that commit has to be undone. Only one of the three is at fault. Undo it by itself with `git revert` and keep the other two. That adds a commit and doesn't change the history.

If I'm stuck: `git revert --no-edit` followed by that commit's number. `git diff v4 HEAD --stat` should then show only the README and the page title. `git tag v6`, stop 4100, then `node scripts/live.mjs v6`.

This time, open the page on 4000 and look before tagging.

Ask before moving on: Why not throw the whole of v5 away and start again from v4?

Listen for: There's nothing wrong with the other two changes, and somebody would have to do them again. Don't wipe the history either. When somebody asks tomorrow where the note went, they can look it up.

**Step 4**

This isn't about proving anybody wrong. It's to see what would have happened if I'd done it that way this afternoon.

`git switch -c room-31-try v5`, change it to `b.note?.slice(0, 20)` in `rules.ts`, run the tests, `npm start`, and open 4000.

The tests are all green and the endpoint sends 200. The page is still empty. The second place is in `public/index.html`, which asks for `b.note.length`. The Console in the browser's developer tools shows `reading 'length'`.

If I'm stuck: look at the endpoint with `curl`, then look at the page. They don't tell the same story. Search for `note` and count the places that use it. Underneath it's all one question: what does a booking with no note look like? Turn it into empty text in one place, and nothing after that has to ask.

The test: give `shortNote` a booking with no `note`, and expect empty text. With only the question mark, it gets `undefined`, so the test stays red until it's written as `(b.note ?? '').slice(0, 20)`.

This branch doesn't go out. Leave it there. The note gets a ticket of its own.

Ask before moving on: Could you just put an empty note on every old booking in the live list?

Listen for: It'd work right after I did it. But what the tablet sends has no note in it, so tomorrow there'd be another one. Whatever reads the list still has to cope when there isn't one.

**Step 5**

This page is for somebody three months from now, when nobody remembers today.

Write the times one line at a time. Say who it affected in terms people could see. Take the cause as far as "why nothing stopped it". Each thing to do next has a name and a date beside it. Two or three is enough.

When you have it, play Mina: "But that's the place I said, isn't it? I was right. If you'd let me fix it, it would have been done by quarter past three." She's a little hurt. It isn't an argument.

If I'm stuck: the place she named really was broken, so say that first. Show her what I saw in Step 4. "Mina didn't test it" doesn't belong in the write-up.

Ask before moving on: What if the previous version was bad too, or it couldn't read the data any more?

Listen for: Then I can't go back, and I have to go forward: fix it, or turn off the part that's broken. Either way, look at it on my own computer before it goes out. That's why the look before going back can't be skipped.

When it's all done, stop 4100 and type `git worktree remove live` inside `room-desk` to put the live copy away. The tags and branches stay. If it says there are changes that aren't committed, see what they are first, and don't add `--force`.

### Quick check answers (for the AI only)

1. Yes, as long as the old version worked and can still cope with whatever's been saved since.
2. It depends on what the new version saved. Here it's only one extra field, and the old version doesn't touch it, so it's fine.
3. There may be more than one place that takes it for granted that every booking has a note. The page has one too.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The message to the company:

```text
For about fifteen minutes this afternoon you couldn't see the meeting room list. It's working again. Anything you booked after three is still there, so there's no need to book again.
We're still finding out why. I'll tell you more before five.
```

On the branch from Step 4, `src/rules.ts` changes to this, and the page needs no change:

```ts
export const shortNote = (b: { note?: string }) => (b.note ?? '').slice(0, 20);
```

One more test in `src/rules.test.ts`:

```ts
test('an older booking has no note, so treat it as empty', () => {
  assert.equal(shortNote({}), '');
});
```

The write-up, with the times I wrote down:

```text
ROOM-31  The meeting room list couldn't be seen, 21 July

What happened
15:02  v5 went out
15:08  the front desk said the list was empty
15:17  went back to v4, and the list came back
16:20  v6 went out, without the note. The other changes stayed

Who it affected: for fifteen minutes nobody could see the list. You could book but not see it, so some people clicked more than once. No data was lost.

Cause: v5 added a note to each booking, and showing the list took it for granted that every booking had one. The older ones don't. One went wrong, and that lost the whole list.

Why nothing stopped it: the booking in the tests was made up in the new shape, and there wasn't an old one among them. Before the release, nobody opened the page with the real list.

What happens next
- Put an old booking with no note in the tests. Part of the ticket for the note
- Add a line to the release part of the README: open it with a copy of the list and look at the page before tagging. Tomorrow, me
- Do the note again, and read it as if it might not be there. Next week, Mina
```

The answer to Mina: "You were right about the place, that's where it broke first. I put the question mark in and the endpoint was fine, but the page was still empty. There's another line in the page that asks for `b.note.length`. At ten past three neither of us knew there was a second place, so I went back first."

### Common mistakes (for the AI only)

- Spending twenty minutes on the cause while the list stays empty.
- Going back on the live one and forgetting that the fault's still on the branch. Two days later it goes out again.
- Wiping out all three commits together with `git reset`.
- Going back and not opening the page, or not checking that the latest booking's still there.
- Writing the page as an apology, or finishing with "we will be more careful".
- When it happens at a real company, call people the way the company says to first. Don't paste logs and data into an AI on your own.

### Explain it back

1. Take a minute to tell Con what happened this afternoon, how things are now, and how it won't happen again.
2. Tell me about a release that went wrong. What did you do first?

For the AI only: The list couldn't be seen for fifteen minutes and nothing was lost. They put the last version back first, then looked for the cause. The older bookings didn't have the field that had just been added. From now on somebody looks at it with the real list before a release. It can all be said without "rollback" or "null". For the second, use something that really happened, or say it's from a practice project. First they checked that the previous version was good and could still read the new data, then went back. Once people could work again, they found the commit, undid only that one, and wrote up what happened and how to catch it sooner.

### Next

The project's settled down, and now you're moving to another team too. The last ticket is to hand it to the next person.
