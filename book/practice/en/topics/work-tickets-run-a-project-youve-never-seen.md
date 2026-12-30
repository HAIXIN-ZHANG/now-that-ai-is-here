---
name: Day one: run a project you’ve never seen
line: “Just follow the README. Five minutes, tops.” It’s now 11.40.
need: Use a terminal, make a Git branch and commit, and follow a little Express
time: 55 min
out: A small branch, and a README that works for somebody who isn’t you
where: room-desk
checked: 2026-12-31
---
## Explanation

“Just follow the README. Five minutes, tops.”

Whoever sent you that wasn’t lying. The last time they did it from scratch was two years ago.

It’s now 11.40. You’re on line two, and the person beside you is asking what everyone wants for lunch.

### Every time you stop, write a line

When you’re stuck, your hands start doing things by themselves. Reinstall. Try another command. Reinstall again. Then suddenly it works. Which bit fixed it? No idea. The next new person will get stuck in exactly the same spot.

Keep a sheet of paper beside you. Every time you stop, write a line:

| What you typed | What it said | How you got past it |
|---|---|---|
| `npm run watch` | `Missing script: "watch"` | It’s been renamed. `npm run` by itself lists the ones there are |
| `npm start` | `EADDRINUSE` | Something else is on that port. Use another one |

By lunch, that sheet is half of the new instructions.

### In a screenful of red, look for your own street

The office door has a little program of its own. It’s two lines long, saved as `door.mjs`:

```js not-run
const door = new URL(process.env.DOOR_API);
console.log('The door is at ' + door.host);
```

Run it and the screen goes red. Here are a few of the lines:

```text
TypeError: Invalid URL
    at new URL (node:internal/url:819:25)
    at file:///Users/lin/work/door.mjs:1:14
  code: 'ERR_INVALID_URL',
  input: 'undefined'
```

Anything that starts with `node:` belongs to Node.js itself. That’s where the shouting came from. It’s hardly ever where the trouble is. Keep going down until you reach the first line with one of your own project’s files in it. Here that’s `door.mjs`, line 1. Go and look there. The last line tells you a bit more. It was handed `undefined`. It should have been handed an address, and nobody gave it one.

Whatever’s in `process.env` has to be filled in from outside the program. When one’s missing and it shouts, count yourself lucky. The program that lends out umbrellas at the front desk doesn’t shout:

```js
console.log('Bring it back within ' + Number(process.env.UMBRELLA_DAYS) + ' days');
```

It prints:

```text
Bring it back within NaN days
```

So now you know which one’s missing. What do you put in it? It’ll run with 7. It’ll run with 700, and look every bit as sure of itself.

If the code doesn’t say, ask the history:

```text
$ git log -S UMBRELLA_DAYS --format='%an: %s%n%b'
Pip: Make the umbrella loan adjustable
3 when it’s been raining all week, 7 the rest of the time.
```

Give `-S` a word, and Git picks out only the commits where that word turned up more often or less often than before. Pip may have left ages ago. The extra line Pip bothered to write that day is still here.

### Nobody touched the milk

The milk in the office fridge was fine last week. Today it comes out in lumps. You ask around. Nobody touched it.

They’re telling the truth. Nobody did. It went off all by itself.

Tests can do that too. Last time they were all green. There hasn’t been a single commit since. You run them today and they’re red. If the code hasn’t changed, look at what else has: the date, the version of Node.js, the packages you installed, the time zone this computer’s in.

```js
const bestBefore = new Date('2026-04-01');
const drinkable = (today = new Date()) => today < bestBefore;

console.log(drinkable(new Date('2026-03-20')));
console.log(drinkable());
```

It prints:

```text
true
false
```

It’s the same milk both times. The first line brought its own “today”, so it’ll say the same thing whichever year you run it. The second looked up at the calendar on the wall. Before April, that one said `true` as well.

Write your tests like the first line. You could move the best-before date ten years on instead, and it’d go green today. In ten years somebody else gets the lumps.

### Your computer doesn’t count any more

You’ve been at it all morning. Everything that needed installing is installed, and everything that needed filling in is filled in. Of course it runs on this computer. That means this computer can’t tell you whether your new instructions are any good.

You need one that knows nothing. If you haven’t got a spare, clone the project again right beside the first one. Files you haven’t committed won’t come along, and neither will the `.env` that `.gitignore` is keeping out.

Then type only what the instructions say. At some point your fingers will itch to slip in one little extra command. Sit on them. That command is the line the instructions are missing.

### Write it for somebody who’s busy

You’ve changed a handful of lines, and the person who has to read them has work of their own. Four short lines will show them where to look:

```text
Why: following the instructions, a new starter can't get the umbrella program going.
Changed: the instructions now say what to put in UMBRELLA_DAYS.
Tried: cloned it fresh, followed only the instructions, got "Bring it back within 7 days".
Left alone: whether 7 days is too long. That's another ticket.
```

The last one’s the easiest to forget. You’re bound to notice other things along the way that bother you. Fix them all and this ticket never ends. Say nothing, and you noticed them for nothing.

Then one day there’s another new person, and you get to send them the link. Just follow the README, you say. Five minutes, tops. You’ve timed it.

## Topic · Day one: run a project you’ve never seen

### Before we start

1. Have you ever run a project somebody else wrote? Where did you get stuck, and how did you get past it?
2. Are you on a Mac or Windows?

### Starting code

This whole group works in one project: the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. You're the new starter. The ticket's from Mina:

```text
ROOM-12  New starter, day one: get room-desk running

Walt wrote this, and he moved to another team last month. Nobody new
can get it going from the README. The last one lost a whole morning
and ended up sitting next to me until it worked. We didn't write down
what we did.

Done means:
- somebody else can get it running with only the README
- npm test is all green. If it's red, you can tell me why
- a small branch with a PR description, and I'll review it

PS: the last automatic check. Nobody's changed the code since
2026-02-25 09:12  commit "Keep bookings in a file, so a restart doesn't lose them"
✔ an end before the start is refused
✔ a clash in the same room is refused
✔ straight after the last booking is fine
✔ a time that has already passed is refused
ℹ pass 4
ℹ fail 0
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again. Then type `git --version`. Any version number will do.

Go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-desk.mjs` and save this in it exactly as it is. It builds the project for you, old commits and all. Don't read it closely yet, or you'll have read the answers first:

```js
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
try {
  mkdirSync(root);
} catch {
  console.log('There is already a room-desk here. Nothing was touched');
  process.exit(1);
}

const git = (args, env = {}) => execFileSync('git', args, { cwd: root, env: { ...process.env, ...env } });
const put = (name, text) => {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  writeFileSync(join(root, name), text);
};
const change = (name, from, to) => put(name, readFileSync(join(root, name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+10:00';
  const email = who === 'Walt' ? 'walt@example.com' : 'mina@example.com';
  git(['add', '-A']);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: time,
  });
};

git(['init', '-q', '-b', 'main']);
git(['config', 'user.name', 'New starter']);
git(['config', 'user.email', 'practice@example.com']);
git(['config', 'commit.gpgsign', 'false']);
git(['config', 'core.autocrlf', 'false']);

put('README.md', `# room-desk

Running Late Pty Ltd books its meeting rooms with this.

## Run it

1. npm install
2. npm run dev
3. Open http://127.0.0.1:3000

Tests: npm test
`);
put('.gitignore', 'node_modules/\n.env\n');
put('package.json', `{
  "name": "room-desk",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node src/server.ts",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
`);
put('src/rules.ts', `export type Booking = { room: string; who: string; start: string; end: string };

// null if it can be booked, or a sentence that says why not
export function whyNot(wanted: Booking, booked: Booking[]): string | null {
  if (wanted.end <= wanted.start) return 'The end has to be after the start';
  const clash = booked.find((b) => b.room === wanted.room && wanted.start < b.end && b.start < wanted.end);
  return clash ? clash.who + ' has already booked it' : null;
}
`);
put('src/store.ts', `import type { Booking } from './rules.ts';

export const rooms = ['Elephant', 'Giraffe', 'Jellyfish'];

const bookings: Booking[] = [
  { room: 'Elephant', who: 'Walt', start: '2026-03-02T10:00', end: '2026-03-02T11:00' },
  { room: 'Jellyfish', who: 'Mina', start: '2026-03-02T14:00', end: '2026-03-02T14:30' },
];

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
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

const port = 3000;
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
commit('Walt', '2025-11-03', 'Meeting rooms: see the bookings, make a booking');

put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot } from './rules.ts';

const booked = [{ room: 'Elephant', who: 'Walt', start: '2026-03-02T10:00', end: '2026-03-02T11:00' }];

test('an end before the start is refused', () => {
  const wanted = { room: 'Jellyfish', who: 'Mina', start: '2026-03-02T15:00', end: '2026-03-02T14:00' };
  assert.equal(whyNot(wanted, booked), 'The end has to be after the start');
});

test('a clash in the same room is refused', () => {
  const wanted = { room: 'Elephant', who: 'Mina', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.equal(whyNot(wanted, booked), 'Walt has already booked it');
});

test('straight after the last booking is fine', () => {
  const wanted = { room: 'Elephant', who: 'Mina', start: '2026-03-02T11:00', end: '2026-03-02T12:00' };
  assert.equal(whyNot(wanted, booked), null);
});
`);
commit('Walt', '2025-11-12', 'Add the tests I should have written last week');

put('.env.example', 'PORT=4000\n');
change('package.json', '"dev": "node src/server.ts"', '"start": "node --env-file=.env src/server.ts"');
change('src/server.ts', 'const port = 3000;', 'const port = Number(process.env.PORT);');
commit('Mina', '2026-01-19', 'Move the port into .env, so we stop fighting over 3000');

change('src/rules.ts', 'booked: Booking[])', 'booked: Booking[], now = new Date())');
change('src/rules.ts', "after the start';\n", "after the start';\n  if (new Date(wanted.start) < now) return 'That time has already passed';\n");
change('src/rules.test.ts', /$/, `
test('a time that has already passed is refused', () => {
  const wanted = { room: 'Jellyfish', who: 'Mina', start: '2025-01-06T10:00', end: '2025-01-06T11:00' };
  assert.equal(whyNot(wanted, booked), 'That time has already passed');
});
`);
commit('Walt', '2026-02-16', 'No booking a time that has already passed');

put('data/sample.json', `[
  { "room": "Elephant", "who": "Walt", "start": "2026-03-02T10:00", "end": "2026-03-02T11:00" },
  { "room": "Jellyfish", "who": "Mina", "start": "2026-03-02T14:00", "end": "2026-03-02T14:30" }
]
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
commit('Mina', '2026-02-24', "Keep bookings in a file, so a restart doesn't lose them", 'ROOM_DATA says where. On your own computer, data/sample.json will do. The real one lives on the server and stays out of the repository.');

git(['tag', 'day-1']);
console.log('Done. Have a look inside: cd room-desk');
```

Run `node make-room-desk.mjs`, then `cd room-desk`, and open that folder in VS Code. If it says `There is already a room-desk here`, somebody made one before and nothing's been touched. If it's yours from last time, go in and see how far you got. To start again from the beginning, run the script in a different, empty place.

The `npm install` in Step 1 needs the internet. It installs Express and costs nothing.

### Quick checks

1. (Step 2) A long error starts with three lines that say `node:internal`. The fourth says `src/till.ts:12`. Which one do you open first, and why?
2. (Step 3) The same commit is green on your computer and red on a workmate's in Perth. What do you compare?
3. (Step 4) A workmate says the instructions are fine, because they've just started the project again on their own laptop. What have they shown?

### Goals

- When you're stopped, work out from the error and the commit history what's missing and what goes there.
- Tell broken code from a test that's gone off by itself.
- Fix the instructions until they work for somebody else, and write a PR description.

### Leave out

How to read the whole codebase (see "A project you've never seen: where to look first"), opening a PR on GitHub, Docker, and setting up automatic checks.

### References

<https://nodejs.org/api/cli.html#--env-filefile>
<https://nodejs.org/api/test.html>
<https://git-scm.com/docs/git-log>
<https://docs.npmjs.com/cli/commands/npm-run/>
<https://google.github.io/eng-practices/review/developer/cl-descriptions.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start from the first line of the README and follow it without skipping anything. Write a line each time you stop. Finish when you reach `The "path" argument must be of type string` | Three lines on the sheet, each with what was typed and the words that gave the clue. The first two also say how you got past |
| 2 | Find out what's missing at the third stop, what should go there, and who said so in which commit. Fill it in, open the page and book a room | The page had two bookings and now it has three. You can point to the sentence in that commit |
| 3 | Make a branch called `room-12-run-it` and run the tests. Before changing anything, use the record on the ticket and `git log` to say why they're red. Then fix them | You can say what changed between the two runs. All 4 are green, and not one character of `src/rules.ts` is different |
| 4 | Fix the README and `.env.example`, and commit. Clone the project beside it as `room-desk-check` and follow only the new README | The page opens from the new clone, with no step filled in from memory. The commit has exactly three files in it |
| 5 | Write the PR description, then answer a comment from Mina | The description says why, what changed, how it was tried, and what was noticed and left alone. The answer gives a reason |

### Tutor notes and answer key (for the AI only)

The faults in this project are there on purpose: the README is out of date, one setting is missing, and two tests have gone off. If I ask whether the code's broken, let me look for myself, and don't give away all three at once. Each time there's an error, ask for the whole of it, and ask what I noticed first.

**Step 1**

If a new starter can't follow the instructions, the fault's in the instructions. Not being able to follow them wears off in a few days, so write it down while it lasts. I type what's there and don't fill in gaps for it. When I stop, I write first and fix second.

There are three stops. `npm run dev` says `Missing script: "dev"`. `npm start` says `node: .env: not found`. Once there's a `.env`, it says `The "path" argument must be of type string`.

If I'm stuck: `npm run` by itself shows the names there are now. Then `ls -a`: is there a file that looks a lot like `.env`? Then `cp .env.example .env`.

Ask before moving on: Why does the repository have a `.env.example` but no `.env`?

Listen for: `.env` often has passwords in it, and it's different on every computer, so `.gitignore` keeps it out. `.env.example` keeps the shape, with only the names and values anybody may see.

**Step 2**

In a screenful of red, find the first file and line number that belong to this project. The shouting comes from `node:fs`. The trouble's at line 7 of `src/store.ts`, which uses `process.env.ROOM_DATA` as the file to read, and nobody's filled that in.

If I'm stuck: where does `file` on line 6 come from? Is it in `.env.example`? Try `git log -S ROOM_DATA` and read the whole message.

The answer's in Mina's commit of 24 February 2026: on your own computer, `data/sample.json` will do. Put `ROOM_DATA=data/sample.json` in `.env` and run `npm start` again.

The README says 3000 and the terminal prints 4000. Go by the terminal, and put that on the sheet too. If it says `EADDRINUSE`, change `PORT` in `.env` to another number, and don't shut down somebody else's program. Book a day in the future, because it refuses one that's passed.

Ask before moving on: There's an exclamation mark at the end of line 6. Why didn't TypeScript warn anybody?

Listen for: That mark is the author telling it "there's definitely something here", so it stopped asking. It only looks while the code's being written. Whether there's anything there when it runs is up to us to check.

**Step 3**

Say it first, change it second. Which two are red? What did they want, and what did they get?

The last green run was on 25 February and the last commit was on 24 February, so the code hasn't changed in between. The tests have 2 March written into them. Back then that was the future and now it's the past, so both of them get `That time has already passed`.

If I'm stuck: compare `git log --format='%ad %an %s' --date=short` with the date on the ticket. What's the third parameter of `whyNot`, and what is it when nobody passes one? Then set a `today` in the tests and pass it in.

`rules.ts` stays as it is. It says the time has passed, and it's right. If I want to take that rule out, or delete the tests, ask me first what we'd stop catching.

Ask before moving on: The fourth test doesn't pass in a today either. Why isn't it red, and should it change too?

Listen for: It books a day in 2025, which will always be in the past, so it can't go red. Changing it is tidier, and leaving it is correct. Either will do with a reason.

**Step 4**

My computer has everything on it by now, so it's no use as a witness. Stop the first server before starting, or the new copy will say the port's taken.

Look at `git status` before committing. Booking a room changed `data/sample.json`, and `npm install` left a `package-lock.json`. Neither belongs to this ticket. Name the files one by one with `git add README.md .env.example src/rules.test.ts`, and don't use `git add .`.

If I'm stuck: from outside `room-desk`, type `git clone room-desk room-desk-check`. It'll be on the branch I'm on now. Copy every command from the new README, and don't type anything that isn't in it. If I stop, go back to `room-desk`, fix the instructions, commit, delete `room-desk-check` and start again. Check the name before deleting. `git show --stat` lists what's in the commit.

Ask before moving on: Does a clone bring along changes that haven't been committed?

Listen for: No, only what's been committed. If I forgot to commit `.env.example`, this is where it shows.

**Step 5**

Mina has work of her own, so four short lines should show her where to look. There's no need to open a real PR. Write it here in the chat.

When you have the description, play Mina and leave only this comment, friendly and meaning it: "You've pinned today to 20 February in the tests. Won't they just go red again next year? Wouldn't it be less trouble to move all the bookings to 2099?"

Her worry's a fair one. Her conclusion isn't right. Have me answer the worry first, then say why I didn't do it her way.

If I'm stuck: do those two tests still look at the computer's date? With 2099 they'd be green today too, so what would they still be looking at? If my answer makes her ask again, does the test itself need a line to explain?

As Mina, accept a clear reason straight away. If it's vague, ask once more.

Ask before moving on: What did I notice and leave alone?

Listen for: `package-lock.json` has never been committed, so two people may get different versions. Booking a room on your own computer changes `data/sample.json`, which is in the repository. When `ROOM_DATA` is missing, the error doesn't say so. One or two is enough. They go in the description, and each gets a ticket of its own.

### Quick check answers (for the AI only)

1. `src/till.ts`, line 12. The error was raised inside Node.js, and that's the first line that belongs to the project.
2. Whatever isn't in the commit: the time zone, the date, the version of Node.js, the installed packages, the settings in `.env`.
3. Only that it runs on a laptop where everything's been set up already. The uncommitted files, the filled-in `.env` and the installed packages could all be covering for a missing step.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. Other wording's fine as long as it gets through Step 4. In the README, the part under "Run it":

```md
Needs Node.js 22.18 or newer.

1. npm install
2. cp .env.example .env
3. npm start
4. Open the address it prints in the terminal
```

`.env.example` has one more line, `ROOM_DATA=data/sample.json`. In `src/rules.test.ts` there's a new line under `booked`, and the second and third tests pass it in:

```ts
const today = new Date('2026-02-20T09:00');

assert.equal(whyNot(wanted, booked, today), 'Walt has already booked it');
```

The PR description:

```text
ROOM-12 Say how to run it, so it runs

Why: following the README, you stop three times. A command was renamed, .env isn't mentioned, and you have to dig through old commits to learn what goes in ROOM_DATA.
Changed: rewrote "Run it" in the README. Added ROOM_DATA to .env.example. Two tests now bring their own today instead of asking the computer.
Tried: cloned it fresh and followed only the README. The page opens, and npm test passes all 4.
Left alone: there's no package-lock.json, and booking a room changes data/sample.json. I can open tickets if you want them.
```

### Common mistakes (for the AI only)

- Asking an AI for the right command at every stop. It runs in the end, and the sheet's blank.
- Pointing `ROOM_DATA` at an empty file to see what happens. The error only turns into a different one. Look in the history before guessing.
- Seeing red tests and taking the "already passed" rule out of `rules.ts`.
- Committing `.env`. There's nothing secret in this one, but it's a bad habit to practise.
- Worrying about red underlines in VS Code that say it can't find types for `express` or `node:fs`. This project never installed them, and it runs without. Adding them would be another ticket.
- Making a `.env` by hand in `room-desk-check` and filling it in, and never adding that to the instructions.
- With a real company's project, pasting logs or code into an AI before asking whether that's allowed.

### Explain it back

1. Take a minute to tell the next new starter's team leader where the last one lost a whole morning, and why it won't happen again.
2. The tests are failing, but nobody has changed the code. What do you check?

For the AI only: There were three places. A command had a new name, `.env` wasn't mentioned, and `ROOM_DATA` was explained only in an old commit. It's all in the README and `.env.example` now, and it's been followed once from a fresh clone. For the second, compare the last green run with today and look for what changed outside the code: the date, the Node.js version, installed packages, the time zone. Here the tests had a fixed date that used to be in the future, so they now bring their own "today".

### Next

It runs. The next ticket comes with a few lines of log and not much else.
