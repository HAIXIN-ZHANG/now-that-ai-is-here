---
name: Turn a one-line ticket into a small feature
line: “Can you do something about it?” About what, he didn’t say.
need: Make a Git branch and commit, and have written an Express endpoint, a test or two and a button on a page
time: 60 min
out: A ticket that says what it means, and a small feature that goes from the page to the list
where: room-desk
checked: 2026-12-31
---
## Explanation

“Could you take them up a bit?”

The tailor doesn’t reach for the scissors. The tailor kneels down, folds one trouser leg under, puts two pins in it and looks up at you in the mirror. “There?”

“Bit higher.”

The pins move up by the width of a finger.

Nothing’s been cut yet, and half the job’s done.

### Ask about last time, not next time

“How would you like them?” is a hard question. Whoever’s answering has to make something up on the spot. Try “What happened the last time you wore them?” and they’ll tell you straight away. They trod on the left one, on the station stairs, in front of everybody.

Do the same when you get a ticket with one line in it. Don’t ask what feature they’d like. Ask when it last happened, what they were doing, and what they did about it. Nobody has to make up something that’s already happened.

If they turn up with an answer of their own, say “just send a text to remind people”, write it down and don’t build it yet. Ask one more thing. If the text had gone out that day, would it have gone any differently?

### The track across the grass

The council laid a nice paved path through the park. There’s still a bare track going diagonally across the lawn. Nobody ever asked for it, and somebody walks on it every day.

When people really need something, they’re often getting by without it already, the clumsy way. There’s a list in somebody’s handwriting. There’s a number that has to be changed by hand every morning. There’s “oh, for that you want to ask Kim”. Find out who’s doing the system’s job for it, and look at what they’ve written down. It’s worth more than anything you’ll come up with in a meeting room.

It only tells you about the people who walked there, though. The ones who didn’t like to step on the grass and went the long way round haven’t left a mark.

### There

A ticket at the library says: can people keep a book a few days longer? You ask around, and it comes down to three lines:

| What it’s like | Can they renew? |
|---|---|
| Two days left, nobody waiting | Yes |
| Due today, nobody waiting | Yes |
| Two days left, somebody waiting | No |

Those are the two pins. Write “support renewals” on the ticket, and ten people will picture ten different lengths. Write these three lines and read them out to whoever asked, and they’ll stop you at once. No, hang on, let me renew it once even if somebody’s waiting. Changing it now means changing one word.

The three lines can also go straight into the program, as the answers it has to get right:

```js
const canRenew = (daysLeft, waiting) => daysLeft >= 0 && waiting === 0;

console.log('Two days left, nobody waiting:', canRenew(2, 0));
console.log('Due today, nobody waiting:', canRenew(0, 0));
console.log('Two days left, somebody waiting:', canRenew(2, 1));
```

It prints:

```text
Two days left, nobody waiting: true
Due today, nobody waiting: true
Two days left, somebody waiting: false
```

### Tack it first, and walk about in it

A tailor won’t finish one leg, press it, hang it up, and then start on the other. A few loose stitches go in all the way round, and you walk up and down and have a look. After that comes the proper sewing.

Don’t build a feature one layer at a time either. If you get all of the data right, then write all of the endpoints, and only then put something on the page to click, it’ll be Friday before anybody sees it. Pick the narrowest strip there is, from the button through to the data and back, and you can show it to somebody this afternoon. It’s fine for it to be ugly. People can only tell you what’s wrong with something they can see.

### While you’re at it

They like what they see in the mirror, and that’s when it comes. While you’re at it, could you take in the waist?

Of course. Just not today. The ticket says what’s being done this time. Give it one more line, for what isn’t being done, why, and when you’ll look at it again. If you leave that out, the person doing the work thinks it’s been agreed that it won’t happen, and the person waiting thinks it’s on its way.

And agree on how you’ll know it worked. It isn’t whether the stitching’s neat. Ask them in a week if they’ve trodden on them again.

## Topic · Turn a one-line ticket into a small feature

### Before we start

1. Has anybody ever asked you to "do something about it"? Was what you made what they wanted?
2. Have you done the earlier topics in this group, and do you still have the `room-desk` folder?
3. Are you on a Mac or Windows?

### Starting code

`room-desk` is the little system Running Late Pty Ltd uses to book its meeting rooms. The company and the people are made up. The ticket's from Con, who runs the office, and this is all of it:

```text
ROOM-23  Meeting rooms get booked and nobody turns up

Con: Can you do something about it?
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `room-desk` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-room-23.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-23';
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

export const rooms = ['Elephant', 'Giraffe', 'Jellyfish'];

// null if it can be booked, or a sentence that says why not
export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (!rooms.includes(wanted.room)) return 'There is no room called ' + wanted.room;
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

test('a room that does not exist is refused', () => {
  const wanted = { room: 'Elephant ', who: 'Joyce', start: '2026-03-02T14:00', end: '2026-03-02T15:00' };
  assert.equal(whyNot(wanted, booked, today), 'There is no room called Elephant ');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}
`);
put('src/server.ts', `import express from 'express';
import { rooms, whyNot } from './rules.ts';
import { add, all } from './store.ts';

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
commit('Walt', '2026-04-20', 'room-desk as it was in the middle of April');

put('notes/by-hand.md', `# Bookings removed by hand

Stop the server, change the list, start it again. Five minutes each time, and nobody can book anything while it's off.

| When they came | Which one | What they said |
|---|---|---|
| 21 Apr | Elephant, 22 Apr | Moved it online |
| 23 Apr | Jellyfish, 24 Apr | The visitors aren't coming |
| 27 Apr | Elephant, 29 Apr | Booked the wrong day |
| 28 Apr | Giraffe, 30 Apr | Moved it online |
| 6 May | Elephant, 8 May | Two of them had booked a room each |
| 7 May | Jellyfish, 7 May | It had already started, then it was called off. Didn't remove it. Asked them to leave the door open |
| 11 May | Elephant, 13 May | The visitors want next week |
| 12 May | Jellyfish, 14 May | Took out the wrong line last time and lost Joyce's. Put it back |
| 18 May | Giraffe, 20 May | Moved it online |
`);
commit('Mina', '2026-05-18', 'Write down the ones I removed by hand', "You can't cancel on the page, so everybody who wants to comes to me. Keeping a list for now, to see how often it is in a month.");
console.log('Done. Have a look inside: cd room-desk. You are on the branch ' + branch);
```

Run `node make-room-23.mjs`. If there's no `room-desk`, it makes one. If there is, it starts a separate branch inside it called `room-23`, which begins from this ticket and isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If the server from last time is still running, stop it first.

Then `cd room-desk` and `npm install`, which needs the internet and costs nothing. If you have no `.env`, type `cp .env.example .env`. If you have one, look at its `ROOM_DATA` line and make it `ROOM_DATA=data/sample.json`. Last, run `npm test`. Once all 5 are green, carry on.

### Quick checks

1. (Step 1) The school office asks for a chat box on the website, because the phone never stops. What could happen if you go straight off and build one?
2. (Step 2) Why put the rule in a function of its own, and not straight into the endpoint?
3. (Step 4) Why should a button that deletes something ask once more before it does?

### Goals

- Turn one line into a clear ticket, with a few questions and whatever's already been written down.
- Pick the narrowest strip, and take it from the page all the way to the stored data.
- Say what isn't being done this time and why, and how you'll know whether it helped.

### Leave out

Signing in and permissions, sending emails and texts, splitting work between people, and planning dates.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/DELETE>
<https://expressjs.com/en/guide/routing/>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent>
<https://developer.mozilla.org/en-US/docs/Web/API/Window/confirm>
<https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at `git log` and the notes Mina left, then ask Con up to five questions (the AI plays Con). Write the ticket again | It has five things: what the trouble is, what's being done this time, three or four lines on what done means, what isn't being done, and how you'll know it helped. You read it to Con, and he agreed |
| 2 | Make a branch called `room-23-cancel`. Turn the lines on the ticket into tests, see them red, then write the rule in `src/rules.ts` | There's one test each for "can be cancelled", "not on the list" and "already started". All 8 are green |
| 3 | Join it to the list and the endpoint: really take it off the list, and save the file. Try it with `curl` | After cancelling, the same time can be booked again. Cancel it a second time, and you get a sentence that makes sense, and nobody else's booking disappears |
| 4 | Put a "Cancel" after every booking on the page, and ask once more when it's clicked | Choose no, and nothing changes. Choose yes, and that one's gone. If it couldn't be cancelled, the page says why |
| 5 | Write a PR description, show it to Con, then answer a comment from Mina | Con can click through it from what you say. The answer says which half of the comment is right, and what that's based on |

### Tutor notes and answer key (for the AI only)

**Step 1**

The ticket says what the trouble is. It doesn't say what to make. Find out first, decide second.

Look at what's there already. `notes/by-hand.md` lists the bookings Mina has removed by hand: nine lines in four weeks. The page has no way to cancel, so anybody who wants to has to go to her.

You play Con: friendly, busy, short sentences. Answer what's asked and don't offer the rest. If I ask what feature he'd like, he says "I wouldn't know about that, you're the computer people." This is all he knows:

- He walks past every day. The door's shut, nobody's in there, and the system says it's booked. Two or three times a week.
- He's asked a few of them why they didn't cancel. There's nowhere to do it, they said. You have to go and find Mina, and then they got busy and forgot about it.
- Who should be able to cancel: best if it's whoever booked it. If he hears that the system can't tell who's who, he says there are only thirty-odd people here, so let anybody do it for now, as long as it doesn't vanish because somebody's finger slipped.
- Meetings that have already started: don't let people cancel those. Leave them there. He wants to see who didn't turn up.
- His own idea: send a text before the meeting. If I ask whether people would turn up then, he thinks about it and says not really. If the meeting's off, you can remind them all you like, they still need somewhere to cancel it.
- How he'd know it helped: next month he walks past fewer empty rooms, and Mina doesn't have to keep stopping the server.

About anything else he doesn't know, so he says so. Don't make it up for him.

If I'm stuck: start from the latest one. When did he last see one empty, and which room? Then, why didn't those people cancel? Then, which ones shouldn't be cancelled?

When the ticket's written, listen to it as Con. If it turned into "add text reminders" or "add check-in", don't tell me it's wrong. Have me hold it up against those nine lines: if these people had been reminded, would that have fixed it?

Ask before moving on: Is there anybody those nine lines can't show?

Listen for: Yes. Everybody who came to Mina had remembered to cancel. The ones who forgot, or couldn't be bothered, aren't in there. So once cancelling works, it still needs another look next month.

**Step 2**

Each line on the ticket becomes a test.

Bookings have no number, so how do we say which one? The same room can't have two that start at the same time, so those two together are enough. Adding a number works as well, but nothing on the list has one yet, so those would have to be filled in first. Let me choose. If I can say what it costs, it passes.

If I'm stuck: `whyNotCancel(room, start, booked, now = new Date())`, built like `whyNot`, with `null` when it can be cancelled. The time now comes in from outside, so the tests don't go red by themselves in a few days. At the exact minute it's due to start, has it started? Does the ticket say?

Ask before moving on: For something as small as "exactly on time", do you ask Con or decide yourself?

Listen for: Either. If I decide, it goes on the ticket or in the name of a test. It shouldn't live only in my head.

**Step 3**

First check whether it's allowed, then touch the list, then answer.

Call `whyNotCancel` first. If it says anything, send 409 and stop there. When nothing's found, `findIndex` gives -1, and `splice` with -1 removes the last one, which is somebody else's.

If I'm stuck: `app.delete('/api/bookings/:room/:start', …)`. Both `add` and cancelling need the line that saves the file, so take it out into a small function. Log a line like the one for booking, with one more field to say it was a cancellation. When somebody asks where theirs went, you can look up what time it was.

The request: `curl -i -X DELETE http://127.0.0.1:4000/api/bookings/Elephant/2027-06-01T10:00`, with the room and the date of one I've just booked.

Trying it changes `data/sample.json`, so leave that out of the commit. `git restore data/sample.json` puts it back. Stop the server before restoring.

Ask before moving on: A page has been open all morning without a refresh. The booking on it was cancelled long ago, and somebody else has taken the same time. What happens if I click cancel now?

Listen for: The room and the time both match, so it removes the new person's booking. With a small company that's rare, so it can stay like this for now, and the description says so. To close the gap, send the name of whoever booked it too and compare that, or use a number.

**Step 4**

If every button says "Cancel", a screen reader reads out a long row of identical Cancels. Give each one an `aria-label` that says which booking it is.

The question has to say which one, too. A line in `by-hand.md` is there because the wrong one was removed.

If I'm stuck: `confirm('Cancel this one?\n' + text)` gives back true or false. A room name could have a space or a slash in it one day, so put it through `encodeURIComponent` before it goes in the address. `ask` on the page reads whatever comes back as JSON, so it blows up if the endpoint sends nothing. Send a little JSON back when it works as well.

Ask before moving on: What happens if I click cancel on the two from March? Would it be better not to give them a button?

Listen for: It says it has already started, so it can't be cancelled. Leaving the button off is tidier, but the endpoint still has to stop it, because the tablet doesn't go through the page.

**Step 5**

First play Con, and have me tell you step by step where to click. If there's a word he wouldn't know, say so.

Then play Mina and leave only this comment: "While you're in there, could you add a reminder before the meeting? Fewer people would forget, and Con would love it."

A reminder might well help, and Con brought it up himself, so that half's right. But it isn't a while-you're-there job. The list has no email addresses or phone numbers, and texts cost money, which has to be agreed separately. And everybody in those nine lines had remembered to cancel.

If I'm stuck: argue from the notes and not from a feeling. Put this out first, and agree on which two things to look at in a month. Say there'll be another ticket, and who opens it.

Ask before moving on: A month later nobody has gone to Mina at all, and Con still walks past two or three empty rooms. What do you make of that?

Listen for: People are using cancel. The rooms that are still empty belong to people who forgot, or didn't think it mattered. Now there's a reason for a reminder, so go and ask them.

### Quick check answers (for the AI only)

1. Now there are two places asking the same question. Nobody's found out what people ring about. If it's always the term dates, putting them on the front page might be enough.
2. It can be tested by itself, without starting a server. And whatever sends the request, page or tablet, it goes past the same rule.
3. Fingers slip. Once it's gone, there may be no getting it back.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The ticket:

```text
ROOM-23  Let people cancel a booking on the page

The trouble: when a meeting's off, there's nowhere to cancel it. You have to find Mina, who stops the server and removes it by hand. People came to her nine times in four weeks. When they're busy they don't bother, and the room stands empty.
This time: a "Cancel" after every booking on the page.
Done means:
- if it hasn't started: click, confirm once, it's gone, and somebody else can book that time straight away
- if it has started (on the minute counts): it can't be cancelled, and it says why
- if it isn't on the list any more: it says so, and nobody else's goes by mistake
- anybody can do it, because we can't tell who's who yet
Not this time: a reminder before the meeting. We have no email addresses or phone numbers, and don't know yet how many people simply forgot.
How we'll know it helped: in a month, see how many Mina still removes by hand, and how many empty rooms Con walks past.
```

At the end of `src/rules.ts`:

```ts
// null if it can be cancelled, or a sentence that says why not
export function whyNotCancel(room: string, start: string, booked: Booking[], now = new Date()): string | null {
  if (!booked.some((b) => b.room === room && b.start === start)) return 'No such booking. It may have been cancelled already';
  if (new Date(start) <= now) return 'It has already started, so it cannot be cancelled';
  return null;
}
```

In `src/store.ts`, the line in `add` that saves the file becomes `save();`:

```ts
function save() {
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\n');
}

export function remove(room: string, start: string) {
  bookings.splice(bookings.findIndex((b) => b.room === room && b.start === start), 1);
  save();
}
```

`src/server.ts`:

```ts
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
```

In `public/index.html`, the line in `show` that lays out the list becomes:

```js
find('list').replaceChildren(...list.map((b) => {
  const text = b.room + ', ' + b.start.replace('T', ' ') + ' to ' + b.end.slice(11) + ', ' + b.who;
  const item = line(text + ' ', 'li');
  const button = line('Cancel', 'button');
  button.setAttribute('aria-label', 'Cancel ' + text);
  button.addEventListener('click', () => cancel(b, text));
  item.append(button);
  return item;
}));
```

And there's one more function:

```js
async function cancel(b, text) {
  if (!confirm('Cancel this one?\n' + text)) return;
  const answer = await ask('/api/bookings/' + encodeURIComponent(b.room) + '/' + encodeURIComponent(b.start), { method: 'DELETE' });
  find('say').textContent = answer.error ?? 'Cancelled';
  show();
}
```

### Common mistakes (for the AI only)

- Writing code as soon as the ticket arrives, and ending up with a check-in system.
- Asking Con "do you want a reminder?" Of course he does. Ask what happened, not whether he'd like something.
- Writing "support cancelling" as what done means. The next person can't tell whether one that's already started counts.
- Doing numbers, permissions and a cancellation history first, and the button last. A whole afternoon goes by with nothing to click.
- Taking it off the list in the server's memory and not saving the file. After a restart it's back.
- With a real company, pasting requests and chat messages into an AI before asking whether that's allowed.

### Explain it back

1. Take a minute to tell somebody on another team: the ticket had one sentence on it, so how did you decide on cancelling, and not on a reminder?
2. Tell me about a time the requirements were vague.

For the AI only: They looked at what Mina had been removing by hand, then asked Con about the last time it happened. People wanted to cancel and had nowhere to do it. The reminder hasn't been thrown away. They agreed to look at two numbers in a month. They can also say who those notes don't show. For the second, use something that really happened. If there isn't anything, say it's from a practice project, and don't invent one. It should cover what they knew at the start, who they asked and what they looked at, which small piece they settled on, what they said they wouldn't do, and how they checked whether it helped.

### Next

The feature's done, and a workmate has been through it and left a few comments. One of them is very sure of itself, and wrong.
