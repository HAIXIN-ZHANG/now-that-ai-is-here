---
name: Hand your work to the next person
line: “Ask me any time.” So he did, seven times a day.
need: Make a Git branch and commit, clone a repository, and follow a short piece of Node.js
time: 60 min
out: One page somebody else can work from, and a backup that really does come back
where: room-desk
checked: 2026-12-31
---
## Explanation

You’re off for ten days, and Olive next door has said she’ll look after the chooks. You leave a note on the back step.

“Feed’s in the usual place, twice a day. Thanks!”

The plane’s only just landed when your phone buzzes.

What usual place?

### What only you know doesn’t feel like knowing

To you, the usual place is the usual place. Your hand finds it in the dark. Live somewhere long enough and these things stop being things. It doesn’t occur to you to write them down.

Sit at the table and ask yourself what else you know, and you won’t get far. Go back over the last month and ask it another way. What do you do every week that nobody would remind you about if you didn’t? Who turns up every so often wanting something from you? The last time it broke, who reached in and fixed it?

Wherever the answer has “me” in it, write it down.

### Notes go off, too

There’s a note from last year in the drawer, and it’s much more thorough than this one. Don’t celebrate yet. Take it outside and check it line by line. They’re on a different feed now. The water’s been moved. “Don’t let them near the tomatoes” is as true as it ever was.

An old note is worse than no note. With no note, she’ll ask. With a wrong one, she’ll do what it says.

### The spare key

The spare key for the side gate is in the drawer as well. It’s been there for two years. Before you hand it over, you go out and try it.

It won’t turn.

You changed that padlock the summer before last. This key’s for the old one. For two years you’ve been going about thinking there was a spare key to the gate.

There are things you keep for the day something goes wrong. You don’t need them the rest of the time, so when they stop working, nothing tells you. Before you pass one on, use it for real, all the way through. When you’ve seen the gate open, you can say you’ve got one.

### Have her do it once, and keep quiet

Before you go, ask her over to feed them once. You sit on the back step and don’t say a word.

She’s looking for the scoop. She tries the shelf, and the bucket, and behind the bucket. You very nearly speak. Don’t. Write it down: scoop.

Every question she asks is a line that’s missing from the note. Tell her, and you’ve helped her this once. Put it on the note, and it’ll still be there when it’s somebody else.

### One page will do

It started out as this:

```text
Feed's in the usual place, twice a day. Thanks!
```

It ended up like this:

```text
Morning and evening, one level scoop. The feed's in the metal bin in the
shed, and the scoop hangs on the back of the shed door.
If one of them sits in the nest box all day and growls at you, that's
normal. She thinks she's hatching something.
If one's standing on her own with her feathers puffed up, ring the vet.
The number's inside the shed door. You don't have to wait to hear from me.
```

It’s longer, and it still fits on one page. It doesn’t say what colour they are or how many nest boxes there are. She’ll see that when she gets there. It’s all things she can’t see: what to do when, what looks bad and isn’t, what looks bad and is, and who to ring. The key isn’t on the note either. You put that in her hand.

It’s day three, and your phone hasn’t made a sound. Now you’re the one who’s a bit uneasy. How are the chooks, you type.

She sends a photo. One of them’s in her lap, fast asleep.

## Topic · Hand your work to the next person

### Before we start

1. Has somebody ever handed their work over to you? What did you most wish they'd told you?
2. Have you done the earlier topics in this group, and do you still have the `room-desk` folder?
3. Are you on a Mac or Windows?

### Starting code

`room-desk` is the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. You've been looking after it for the last few months. The ticket's from Mina:

```text
ROOM-35  Handover

Mina: You're moving to another team next Monday, and Theo's taking over
room-desk. He knows a bit of Express and has never seen this project.
He's coming over on Friday afternoon.

Done means:
- with one page and nothing else, Theo can do three things himself: get it
  running, do the Friday job once, and, if the list is broken, put it back
  to the way it was at the last backup
- for anything that isn't finished, it's clear how far it got and what the
  next step is
- once you've gone, he doesn't have to come and ask you every day
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `room-desk` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-35.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-35';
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
put('scripts/backup.mjs', `// Save a copy of the list in backup/, and keep only the last four
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';

const from = process.env.ROOM_DATA ?? 'data/sample.json';
const to = 'backup/' + new Date().toISOString().slice(0, 10) + '.json';

mkdirSync('backup', { recursive: true });
copyFileSync(from, to);
for (const old of readdirSync('backup').sort().slice(0, -4)) rmSync('backup/' + old);
console.log('Saved: ' + to);
`);
change('package.json', '"test": "node --test"', '"test": "node --test \\"src/*.test.ts\\"",\n    "backup": "node scripts/backup.mjs"');
change('.gitignore', 'data/copy.json\n', 'data/copy.json\ndata/live.json\ndata/releases.log\nbackup/\nlive/\n');
commit('New starter', '2026-08-07', 'room-desk as it was at the beginning of August');

put('notes/mine.md', `# Jotted down

- To run it: npm run dev, then open 3000
- Anybody who wants to cancel comes to me. Stop the server, change the list, start it again
- Don't change the list while the server's on. The next booking wipes out the change
- On the tablet the room name is typed by hand. If it's misspelled it won't book, and all the front desk sees is that it didn't work, so they come and ask
- npm run backup every Friday before going home. Nearly forgot on 31 July
- Con comes for a number on the first of every month: how many cancellations last month. Count the cancel lines in the log
- The note: Con asked for it, half done, on the branch room-35-note
- The little computer under the front desk: password's in the usual place
`);
commit('New starter', '2026-08-14', 'Things I jotted down, putting them here for now');

git(['switch', '-q', '-c', branch + '-note']);
change('src/rules.ts', /$/, `
// Notes can be long, so the list only shows the first twenty characters. Older bookings have none, so treat that as empty
export const shortNote = (b: { note?: string }) => (b.note ?? '').slice(0, 20);
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { shortNote, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('a note is cut to twenty characters, and no note counts as empty', () => {
  assert.equal(shortNote({ note: 'x'.repeat(30) }), 'x'.repeat(20));
  assert.equal(shortNote({}), '');
});
`);
commit('New starter', '2026-08-17', 'The note, half done');
git(['switch', '-q', branch]);

// The live list and the earlier backups, kept out of the repository. The dates are counted from today
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', JSON.stringify([
  { room: 'Elephant', who: 'Joyce', start: day(3) + 'T10:00', end: day(3) + 'T11:00' },
  { room: 'Jellyfish', who: 'Kai', start: day(3) + 'T14:00', end: day(3) + 'T15:00' },
  { room: 'Giraffe', who: 'Con', start: day(4) + 'T09:30', end: day(4) + 'T10:30' },
  { room: 'Elephant', who: 'Bev', start: day(5) + 'T15:00', end: day(5) + 'T16:00' },
], null, 2) + '\n');
for (const friday of ['2026-07-24', '2026-07-31', '2026-08-07']) {
  put('backup/' + friday + '.json', readFileSync(at('data/sample.json'), 'utf8'));
}
console.log('Done. Have a look inside: cd room-desk. You are on the branch ' + branch);
```

Run `node make-room-35.mjs`. If there's no `room-desk`, it makes one. If there is, it starts separate branches inside it that aren't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If the server from last time is still running, stop it first.

Then `cd room-desk` and `npm install`, which needs the internet and costs nothing. If you have no `.env`, type `cp .env.example .env`. Open `.env` and change the `ROOM_DATA` line to `ROOM_DATA=data/copy.json`. This time, treat `data/copy.json` as the live list. The `backup` folder has the backups you've made over the last few weeks. Neither of them is in the repository.

`npm test` should give you 8 green, and after `npm start` the page shows four bookings. The things you've jotted down along the way are in `notes/mine.md`.

### Quick checks

1. (Step 1) There's a binder at the front desk labelled "How everything works", from three years ago. Why not simply give it to the person who starts on Monday?
2. (Step 2) Your phone says "Backup complete" every night. What's still missing before you can say your photos are backed up?
3. (Step 5) Theo asks something and you tell him on the spot. What else do you have to do?

### Goals

- Try out your own notes one by one, and sort them into still right, out of date, and only you know.
- Restore a backup for real, and see everything come back.
- Write a one-page handover, watch somebody work from it, and mend it with the questions they ask.

### Leave out

Automatic scheduled backups, keeping backups on another machine, on-call rosters, and how to explain a whole codebase.

### References

<https://sre.google/sre-book/data-integrity/>
<https://nodejs.org/api/cli.html#--env-filefile>
<https://nodejs.org/api/fs.html#fscopyfilesyncsrc-dest-mode>
<https://git-scm.com/docs/git-clone>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open `notes/mine.md`. There are eight notes. Try each one against the project and sort them into three piles: still right, out of date, and only you know | All eight have a place. For the ones that are out of date, you can say where you saw it |
| 2 | Do the Friday job once, then restore it for real: stop the server, put in the backup you just made, start it and look | You can say what came back, why, and how long it's been that way |
| 3 | Make a branch called `room-35-handover` and mend the backup. Save once more and restore once more | After restoring, all four are there. When `ROOM_DATA` is missing it stops and says so, and doesn't quietly save something else |
| 4 | Write `HANDOVER.md`, one page at most. Move over whatever's still useful from your notes, delete `notes/mine.md`, and commit | The page covers how to run it, the regular jobs, what to do first when something breaks, what's half done, and who to ask. There's no password on it |
| 5 | Clone it beside the project. The AI plays Theo and does three things from that page alone. Each time he asks, add a line. At the end, answer one comment from him | All three things worked. On the last run, Theo didn't ask a single question |

### Tutor notes and answer key (for the AI only)

`make-room-35.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. Don't mention what's wrong with the backup, and don't ask "are you sure it's backing up the right thing?" I'll see it myself when I restore it in Step 2.

**Step 1**

Don't go by memory. Try them one at a time. If it can be typed, type it. If it can be looked up in the code, look it up.

Where the eight go:

| Note | Where it goes | How you can tell |
|---|---|---|
| Run it with `npm run dev`, port 3000 | Out of date | `package.json` says `start`, and the port's in `.env` |
| Anybody who wants to cancel comes to me | Out of date | Every booking on the page has a "Cancel" |
| Don't change the list while the server's on | Still right | `store.ts` reads it once when it starts, and writes the whole list back every time after that |
| When a room name's misspelled on the tablet, the desk only sees that it didn't work | Still right, and only I know what to tell them | `whyNot` refuses a name it doesn't know |
| `npm run backup` on Fridays | Only I know | It isn't written anywhere, and nothing reminds you |
| On the first of the month, Con wants the number of cancellations | Only I know | The lines in the log with `"cancel":true`, and you have to look for a 200 as well |
| The note is half done | Only I know | The branch `room-35-note` |
| The password's in the usual place | Can't be handed over like that | See Step 4 |

If I'm stuck: type what it says and see what happens. Which ones would somebody else never find out about? In the number Con wants, does a cancellation that didn't go through count?

Ask before moving on: What if you left the two old ones in?

Listen for: Theo would do what they say. When it doesn't work, he'll start to wonder what else is wrong.

**Step 2**

A backup's for the day something goes wrong, so it has to be used for real once.

Before touching anything, copy `data/copy.json` to somewhere outside `room-desk`. It's needed to put things back afterwards. The order is: stop the server, change the file, start it again. If the server isn't stopped first, the next booking writes the old list straight back.

What to do: `npm run backup`, and note where it says it saved. Stop the server. `cp backup/that-file data/copy.json`. `npm start`, and look at the page.

What I'll see: all four are gone. There are only two left, Walt's and Mina's from March, and those are the made-up ones in `data/sample.json`. That's what has been saved every Friday. The files in `backup` are all exactly the same size.

The cause is line 4 of `scripts/backup.mjs`: with no `ROOM_DATA`, it uses `data/sample.json`. `npm start` reads `.env` and `npm run backup` doesn't. So it has never had a `ROOM_DATA`, and it's never said a word about it.

If I'm stuck: where have I seen those two bookings before? Compare the `start` and `backup` lines in `package.json`. When does what comes after `??` get used?

Ask before moving on: What if Theo had taken over, the list really broke, and that was the first time anybody restored it?

Listen for: Then the list would really be gone. There'd be no older one to go back to either. It keeps the last four, and all four are the sample.

When I've seen it, stop the server and put back the copy from outside.

**Step 3**

This has to be mended before it's handed over. "The backup's a bit off" isn't something you can write down and walk away from. Keep the change small.

There are two places. The `backup` line in `package.json` needs `--env-file=.env` as well. And when there's no `ROOM_DATA`, the script should stop with an error, and not choose a file for you.

If I'm stuck: look at how `start` does it. When a setting's missing, which is better, quietly using another one that works, or stopping and shouting? Have it say half a sentence more: which file it saved, and how many bookings are in it. Then one look next time will tell.

It isn't done until it's been restored once more. Change `data/copy.json` to `[]`, as if it had broken, then put it back with the same steps.

Commit only `package.json` and `scripts/backup.mjs`.

Ask before moving on: The three older backups. Keep them or delete them?

Listen for: Either, with a reason. There isn't one real booking in them, and leaving them there makes people think there is. But tell Mina first, then delete. Don't deal with it quietly on your own.

**Step 4**

Write for somebody who sees it for the first time on a Friday afternoon. Put in what can't be seen. Leave out what they'll see as soon as they open the code.

For when something breaks, each entry has three things: what you see, what to do first, and who to ask if that doesn't work. For the regular jobs: which day, what to type, and what you see when it's worked.

What's half done: `git switch room-35-note` and look. The rule's written and has a test, and all 9 are green. The endpoint and the page don't use it yet, and the endpoint's next. Put in one line from ROOM-31 too: older bookings have no note.

The password: don't write it, and don't write where it's hidden. Write "the login for the little computer: Mina will give it to you in person". The old note said "the usual place". Deleting the file doesn't take that out of the history. Luckily it never said what the password was. If a password ever has been written down there, it has to be changed.

If I'm stuck: go back to the "only you know" pile from Step 1. After reading each line, does he know what to do with his hands? If it's more than a page, take out whatever the code already shows.

Ask before moving on: Why keep it in the repository, and not send him a link to a document?

Listen for: It goes where the code goes. Whoever changes the code can change it at the same time, and it won't stop opening because somebody's left. If the company has a set place for these, use that.

**Step 5**

You're there, and you can't say anything. You can only change the page.

To get ready: commit first. Outside `room-desk`, type `git clone room-desk room-desk-theo`. Then copy `data/copy.json` into `data` in the new one, as if it were the list that was already on the little computer. Stop the old server.

You play Theo: careful, quick with his hands, and he only does what's on that page. He doesn't guess, and he doesn't use anything you happen to know. One thing at a time: get it running, do the Friday job, then the list's broken and he has to put it back. For each one, have me type what the page says inside `room-desk-theo` and tell you what I see. Wherever the page isn't clear, say "I don't know what to do here", and wait for me to change it. Don't take an answer in the chat.

What usually comes up: what goes in `ROOM_DATA` in `.env`. Whether to stop the server before restoring. How you can tell the backup's a good one. What happens when he's away on a Friday.

After all three, ask one more: "About that note. When I sit down on Monday, what's the first thing I do?"

After the changes, delete `room-desk-theo`, clone it again and go through it from the start. Look carefully at the name before deleting.

Last, leave one comment: "Why write all this down? It's in the code. If something comes up I'll just message you."

What you can see in the code really doesn't need writing down. That half's right, and it's a good reason to go through the page and cut. But the Friday job isn't in the code, and nothing's going to remind him. On the day it breaks, I might be in a meeting, or on leave.

Ask before moving on: A month from now, how will you know it was a good handover?

Listen for: He hardly ever asks you anything. The Friday backups are there, with the right number of bookings. Somebody has changed the page, and it wasn't you.

### Quick check answers (for the AI only)

1. Some of it's out of date, and they'll do what it says. Some of it only makes sense to whoever wrote it. Go through it first.
2. Get one back for real, and see that it's the right photo.
3. Put the answer on the page, so it's there for the next person as well.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. In `package.json`: `"backup": "node --env-file=.env scripts/backup.mjs"`. `scripts/backup.mjs`:

```js
// Save a copy of the list in backup/, and keep only the last four
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';

const from = process.env.ROOM_DATA;
if (!from) throw new Error('ROOM_DATA is missing, so there is no telling which list to save');
const to = 'backup/' + new Date().toISOString().slice(0, 10) + '.json';

mkdirSync('backup', { recursive: true });
copyFileSync(from, to);
for (const old of readdirSync('backup').sort().slice(0, -4)) rmSync('backup/' + old);
console.log('Saved ' + from + ' to ' + to + ', ' + JSON.parse(readFileSync(to, 'utf8')).length + ' bookings');
```

`HANDOVER.md`:

```md
# Handover: room-desk

For booking the meeting rooms. The README says how to run it. To run it with the live list, put `ROOM_DATA=data/copy.json` in `.env`.

## Regular jobs

- Fridays, before you go home: `npm run backup`. It says how many bookings it saved. It's only worked if that matches the page. Nothing reminds you. If you're away, ask Mina to do it.
- The first of the month: Con comes for the number of cancellations last month. Count the lines in the log with `"cancel":true` and `"status":200`.

## When something breaks

- The list is broken or empty: stop the server first. Copy the broken one somewhere outside and keep it. `cp backup/the-latest-one data/copy.json`, then `npm start`, and check the number. Anything booked since the backup is lost, so ask Bev to put a message in the group chat.
- You need to change the list by hand: stop the server first as well. If you change it while it's on, the next booking writes over it.
- The front desk can't book on the tablet: it's usually a misspelled room name. The log shows what they typed. It only knows Elephant, Giraffe and Jellyfish.

## Half done

- The note, which Con asked for, on the branch `room-35-note`. The rule's written and has a test. The endpoint and the page don't use it yet. First step: have `server.ts` take in `note`, and run `shortNote` on each booking when it sends the list.
- Watch out: older bookings have no note. Try one with a note and one without.

## Who to ask

- The live computer and its login: Mina, in person.
- What to build, and what comes first: Con. The tablet: Bev.
```

The answer to Theo: "You're right, I've taken out everything you can see in the code, and it's down to one page. What's left isn't in there. There's a backup to run on Fridays, and nothing will remind you. If the list breaks, stop the server first, or it only gets worse. I might be in a meeting when it happens, so just do what the page says."

### Common mistakes (for the AI only)

- Writing three pages on what each file does, and leaving out the Friday job.
- Seeing `npm run backup` say it saved something, and taking that as having a backup.
- Restoring without keeping a copy of the current list, or without stopping the server, and ending up with two broken ones.
- Answering Theo at length in the chat and leaving the page as it was.
- Writing the password down, or writing "ask me for the password" when you're the one who's leaving.
- Pasting a real company's list or logs into an AI. Practise with made-up ones.

### Explain it back

1. Take a minute to tell Mina the handover's done. What makes you say so?
2. You're leaving a project. How do you hand it over?

For the AI only: Somebody else did three things from the start with one page and nothing else, and on the last run had no questions. The backup has been restored for real. That's how they found out it had only ever saved the sample, and it's mended now. They can say what the next step is for the half-done part. For the second: go through your notes and test each one, because some are out of date. Write one page on what the code can't tell you: regular jobs, what to do when something breaks, and unfinished work. Then watch somebody follow it without helping, and mend the page wherever they get stuck. Restore a backup for real before you leave.

### Next

All six tickets are closed. Go back and pick one, shut the laptop, and tell somebody the whole story from beginning to end.
