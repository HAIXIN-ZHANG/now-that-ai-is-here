---
name: When it breaks, don’t wait for the phone to ring
line: It was there on day one. There were two hundred alerts a day, and nobody looked.
need: Have written an Express endpoint and a test or two, can read a little JavaScript in a web page, and can make a Git branch and commit
time: 60 min
out: An error record that groups things, picks its moment to speak up and keeps no phone numbers, with five new tests
where: repair-shop
checked: 2026-12-31
---
## Explanation

Your street has a group chat.

Somebody’s seen a cat. Somebody else has seen a cat. Is it red bin or yellow bin this week? Whose car is that? Is that the same cat?

The first fortnight you read all of it. The fortnight after, you turn the sound off.

One Thursday you’re in the shower with shampoo in your hair, and the water stops.

It had been in the chat since Monday. “Water off Thursday from nine.” It was between two cats.

### Too quiet is no good. Too loud is the same

When something goes wrong for a customer, they mostly won’t tell you. They close the page and go somewhere else. By the time somebody can be bothered to ring, it’s day three, and there were others before them who didn’t.

So errors have to report themselves, from the web page as well as from the server, every single one. Write them all down. The more complete the better.

But writing it down is one thing, and getting a person out of the shower is another. If every one of them makes a noise, by tomorrow the phone’s on silent. An alert that’s gone off two hundred times does as much as one that never went off.

### Sort them first

Two hundred messages aren’t two hundred things.

```js
const heard = ['cat outside number 12', 'cat outside number 40', 'bins out at number 12', 'cat outside number 7', 'water off on Thursday'];
const kinds = new Map();

for (const one of heard) {
  const kind = one.replace(/\d+/, '#');
  kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
}
for (const [kind, n] of kinds) console.log(n, kind);
```

It prints:

```text
3 cat outside number #
1 bins out at number #
1 water off on Thursday
```

Cover up the house number, and a cat’s a cat. Five messages, three things, and one of them would have had you filling a bucket.

Errors in a program go the same way. Cover up the numbers that change, then see which file it came from. If both are the same, it’s one kind. Each kind gets one line, with how many times it’s come, when it first came and when it last came.

Sort too roughly and two problems turn into one. Sort too finely and you’re back at two hundred. Start rough, and split one when it looks wrong.

### When to make a noise

If it’s one nobody’s seen before, make a noise once. It wasn’t there yesterday and it is today, so it’s most likely something you’ve just changed.

If you’ve seen it before and there’s suddenly a lot of it, make a noise once more. Then keep quiet for an hour and let somebody go and look.

The rest you write down and say nothing. Once a week, somebody reads the list from top to bottom. What needs mending gets mended. For what can be left alone, write down why.

The one that comes most often isn’t always the one that matters. The cat’s there thirty times a week. The water only goes off once.

### The list on the power pole

There’s a street party coming, and the sign-up sheet’s taped to a power pole. Name, phone number, which house, what you’re allergic to. It’s very thorough. Anybody walking a dog past it knows the whole street.

An error record easily ends up like that. There’s a phone number on the end of an address, and an email in the middle of a message. It all gets saved, because it was there, and then it’s sent to everybody’s phone.

You don’t need any of it to mend things. You need to know which error, where, and since which version. Swap the phone numbers and emails for something else before you save anything.

These days there are two chats. One’s for cats. The other hadn’t said a word for five weeks. Yesterday it buzzed, once, and four people walked outside and moved their cars.

## Topic · When it breaks, don't wait for the phone to ring

### Before we start

1. When something you've made goes wrong after it's live, how do you find out?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up, and so are the phone numbers. When something goes wrong on the page, it's sent to our `POST /api/errors`, and then a few people's phones buzz. Here it's only written into `data/alerts.log`. Today's ticket:

```text
FIX-36  Can't open it, three days now

Mrs Papas rang: my job hasn't opened for three days. It just says
"Opening".

Ruby (front counter): I went back through the alerts, and it was there
on day one. But there are more than two hundred a day. I turned the
sound off on Tuesday. So did Gus.

Ruby: And why are there customers' phone numbers in the alerts?

Done means:
- Mrs Papas's job opens
- when there's a new kind of error, somebody knows the same day, and it
  doesn't get buried under the others
- there are no customers' phone numbers or emails in the record or the
  alerts
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-36.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-36';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\nNothing was touched');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', 'Me']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# repair-shop')) stop('The repair-shop here is not the project for this group');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. To carry on with it: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('repair-shop has changes that are not committed. Commit them, or undo them with git restore:\n' + left);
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
  const email = { Hana: 'hana' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
.env
public/uploads/
data/photos/
data/*.log
data/events.json
data/errors.json
data/sms-company.json
`);
put('README.md', `# repair-shop

The website of Back by Lunch Repairs. People drop something off, Gus mends it, and they pick it up when it's done.

Needs Node.js 22.18 or newer. npm install, then npm start, then open the address it prints in the terminal.

Tests: npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}
`);

put('data/repairs.json', JSON.stringify([
  { id: 1, who: 'Tom', thing: 'radio', quote: { price: 6000, by: 'Gus' }, phone: '0400 000 011' },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', quote: { price: 12800, by: 'Gus' }, phone: '0400 000 012' },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', quote: null, phone: null },
], null, 2) + '\n');
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('Running: ' + url + '/?id=2'));
`);
put('src/app.ts', `import express from 'express';
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// No price yet means quote is null. price is in cents
type Repair = { id: number; who: string; thing: string; quote: { price: number; by: string } | null; phone: string | null };

// folder has to have data in it
export function createApp(folder: string) {
  const app = express();
  const find = (id: string) => (JSON.parse(readFileSync(join(folder, 'data/repairs.json'), 'utf8')) as Repair[]).find((r) => r.id === Number(id));
  // This really goes to a few of our phones. Here it only writes to a file
  const alert = (text: string) => appendFileSync(join(folder, 'data/alerts.log'), text + '\\n');

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    res.json({ who: repair.who, thing: repair.thing, quote: repair.quote });
  });

  // The card the front counter sees when something is picked up
  app.get('/api/repairs/:id/card', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    res.json({ text: repair.thing + ', phone ends in ' + repair.phone!.slice(-3) });
  });

  // When something goes wrong on the page, it comes here
  app.post('/api/errors', (req, res) => {
    alert('Error on the page ' + JSON.stringify(req.body));
    res.status(204).end();
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApp } from './app.ts';

async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: 'Ana', thing: 'umbrella', quote: null, phone: null },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  const log = join(folder, 'data/alerts.log');
  return {
    url,
    report: (body: object) => fetch(url + '/api/errors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    alerts: () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n') : []),
  };
}

const broken = (n: number) => ({
  message: 'Cannot open repair ' + n,
  stack: 'Error\\n    at http://shop.example/page.js:3:7',
  url: 'http://shop.example/?id=' + n + '&phone=0400000019',
  version: 'v7',
});

test('an error on the page alerts us', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.report(broken(1))).status, 204);
  assert.equal(shop.alerts().length, 1);
});
`);
put('public/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="version" content="v7" />
  <title>Back by Lunch Repairs</title>
  <script>
    const version = document.querySelector('meta[name=version]').content;
    const report = (error) => fetch('/api/errors', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: String(error?.message ?? error), stack: error?.stack, url: location.href, version }),
    }).catch(() => {});
    addEventListener('error', (e) => report(e.error ?? e.message));
    addEventListener('unhandledrejection', (e) => report(e.reason));
  </script>
</head>
<body>
  <h1>My job</h1>
  <p id="repair">Opening</p>
  <script>
    async function show() {
      const repair = await (await fetch('/api/repairs/' + (new URLSearchParams(location.search).get('id') ?? 2))).json();
      document.querySelector('#repair').textContent = repair.who + ', ' + repair.thing + ', ' + (repair.quote ? '$' + (repair.quote.price / 100).toFixed(2) : 'no price yet');
    }
    show();
  </script>
</body>
</html>
`);
commit('Hana', '2026-10-26', 'When something goes wrong on the page, we find out too', 'One alert every time. We miss nothing.');

change('public/index.html', "(repair.quote ? '$' + (repair.quote.price / 100).toFixed(2) : 'no price yet')", "'$' + (repair.quote.price / 100).toFixed(2) + ', says ' + repair.quote.by");
put('scripts/bad-day.mjs', `// Send last Friday's errors all over again: npm run bad-day
const send = (error) => fetch('http://127.0.0.1:4000/api/errors', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(error),
});
const page = 'http://shop.example/';
const stack = (file) => 'Error\\n    at ' + page + file + ':12:9';
const day = [];
for (let i = 0; i < 180; i++) {
  day.push({ message: 'ResizeObserver loop completed with undelivered notifications.', stack: stack('board.js'), url: page + '?id=' + (i % 3), version: 'v' + (5 + (i % 3)) });
}
for (let i = 0; i < 40; i++) {
  day.push({ message: 'Failed to fetch /api/repairs/' + i, stack: stack('page.js'), url: page + '?id=' + i + '&phone=0400 000 0' + (10 + i), version: 'v7' });
}
for (let i = 0; i < 6; i++) {
  day.splice(30 * (i + 1), 0, { message: "Cannot read properties of null (reading 'price')", stack: stack('page.js'), url: page + '?id=3', version: 'v7' });
}
for (const error of day) await send(error);
console.log('Sent ' + day.length);
`);
change('package.json', '"test":', '"bad-day": "node scripts/bad-day.mjs",\n    "test":');
commit('Hana', '2026-11-02', 'Say who gave the price');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-36.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-36`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. `npm test` should give you 1 green. Leave `npm start` running and open the address it prints in your browser. That's Mr Okafor's job. Mrs Papas's is at `/?id=3`.

Open another terminal, also inside `repair-shop`, and type `npm run bad-day`. It sends last Friday's errors all over again. Then look at `data/alerts.log`.

### Quick checks

1. (Step 1) There was an alert for every error. Why did nobody know?
2. (Step 2) When you sort them, why cover up the numbers?
3. (Step 3) Does an error that's come two hundred times always matter more than one that's come once?

### Goals

- Collect errors from the page and from the server in one place, with one line for each kind.
- Decide when to alert somebody, and have a test watch it.
- Swap out phone numbers and emails before anything's saved.

### Leave out

Connecting a ready-made service such as Sentry (it does these same things: sorts, alerts, takes out personal details), finding the original line in code that's been squashed, how notifications get to a phone, and a full monitoring system.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event>
<https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event>
<https://expressjs.com/en/guide/error-handling.html>
<https://sre.google/sre-book/monitoring-distributed-systems/>
<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm run bad-day`, find Mrs Papas's kind of error in `data/alerts.log`, and time yourself. Then open `/?id=3` and find the commit that broke it | You can say how many there are, how many kinds, how many are hers, and since which version |
| 2 | Make a branch called `fix-36-errors` and write `src/errors.ts`: the same kind goes into one entry, and phone numbers and emails are swapped out. `GET /api/errors` shows which kinds there are | Run it again, and 226 turn into 3 kinds. Search for `0400` and there isn't one |
| 3 | Set the rule: a new one alerts once. If one comes 20 times in ten minutes, alert once more, then keep quiet for an hour. The server's own errors go in too | Start from an empty record and run it again. There are 5 alerts, and Mrs Papas's kind is one of them. All 6 tests are green |
| 4 | Mend her job. Answer Hana's comment. Write two lines on who reads this list every week | `/?id=3` says "no price yet". The answer tells writing down from making a noise |

### Tutor notes and answer key (for the AI only)

`make-fix-36.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. If I have a real error record, don't let me paste it here. There are most likely customers' details in it.

**Step 1**

Don't mend anything yet. Be Ruby for a moment, and see how long it takes to find it among more than two hundred.

There are 226 altogether, of three kinds. The `ResizeObserver` kind, 180 of them, is the browser saying it didn't get round to laying something out, and it mostly doesn't matter. The 40 `Failed to fetch` are bad connections. The 6 `Cannot read properties of null (reading 'price')` are Mrs Papas.

`git log -p` shows the change of 2 November. To say who gave the price, it took out the question of whether there is a price yet. Hers hasn't got one.

If I'm stuck: look at `version`. Hers only comes in `v7`. You can see the same error in the Console of your own browser. Delete `data/alerts.log` and start again, and it's easier to count.

Ask before moving on: Why not just throw away the `ResizeObserver` kind?

Listen for: It'd be a bit better today. But the 40 connection ones are still there, and next month there'll be something else that's noisy. What has to change is when to call somebody.

**Step 2**

Write the test first. It comes three times, with a different job and a different phone number each time, and it should count as one kind.

- Sort by two things: the message, and which file it happened in. Numbers in the message turn into `#`. Of the file, keep only the path, without what's after the question mark.
- For each kind, save how many times it's come, the first time, the last time, and which versions it's been seen in.
- Swap out phone numbers and emails before sorting, so that what's saved and what's sent have both been cleaned. Don't send the whole address any more either. Take it out on the page.
- Swap the long numbers first, and only then turn the rest into `#`. The other way round, you can't recognise a phone number any more.

If I'm stuck: the first address in `stack` is the file it happened in. What's sent in could look like anything, so turn it into text first and cut it short. Restart the server. Is the record still there?

Ask before moving on: Anybody can send to this address. What if somebody sends ten thousand kinds on purpose?

Listen for: Limit how many kinds there can be, or stop taking them from one place when they come too fast. That isn't done here, so it goes in the description.

**Step 3**

Ask first: when the phone buzzes, what is the person who picks it up supposed to do? If there's nothing to do, it shouldn't buzz.

Before running it again, stop the server, delete both `data/errors.json` and `data/alerts.log`, and start it. The record left over from Step 2 has already seen all three kinds. It remembers, so it keeps quiet, which is right. That record didn't save the latest times yet either, and the new code gets an error reading it.

- Write the decision as an ordinary function that's given the time from outside, so the test doesn't have to wait ten real minutes.
- Count the recent times and throw away any older than ten minutes. After making a noise, note "keep quiet until such a time".
- Catch the server's own errors at the very end of Express, with all four parameters. The customer sees one sentence in plain words. Keep the details for us.
- Try `http://127.0.0.1:4000/api/repairs/3/card`. Mrs Papas didn't leave a phone number, so this is broken as well, and until now nobody knew.

If I'm stuck: twenty times and one hour are just a first guess. Write them where they can be seen and changed later. If the JSON that's sent in is broken, that's the sender's mistake, so answer 400 and don't record it. Which five alerts are they? Read them out.

Ask before moving on: What if the alerts themselves break, and can't be sent?

Listen for: The record's still there, which is why somebody has to read it every week. If it matters more than that, have the alerts say "all well" once a day. When they don't, they're what's broken.

**Step 4**

To mend it: with no `quote`, say "no price yet". The broken card's up to me, but at least open a ticket for it.

Play Hana: "I've no objection to sorting them, but let's keep sending an alert for each one. What if we miss something? If people hadn't turned the sound off, we'd have seen it on day one."

She's half right. We shouldn't miss a single one, so every one's still recorded and counted. But Ruby and Gus turned the sound off because there was an alert for each one. When it's six among more than two hundred, making a noise was the same as not making one.

If I'm stuck: start with the half that's right. Show her two numbers, 226 and 5, then say which place Mrs Papas's was in. Ask her which case she's afraid we'd miss, and write it as a test.

The two lines might be: On Monday mornings Ruby opens `/api/errors` and opens a ticket for each one that's new or growing. For those we can leave alone, she writes down why.

Ask before moving on: We mend an error, and next month it's back. Will there be an alert?

Listen for: No, because it's been seen before. We could add a "mended" mark, and treat it as new if it comes again. First be able to say there's this hole, and then decide whether to fill it.

### Quick check answers (for the AI only)

1. There were too many, and everybody had turned the sound off.
2. Job numbers and line numbers are different every time. If they aren't covered up, one kind turns into many.
3. Not always. It depends on whose work it gets in the way of. That single one may be somebody who can't open their job at all.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `src/errors.ts`:

```ts
export type Report = { message?: unknown; stack?: unknown; version?: unknown };
export type Group = {
  message: string; where: string; count: number;
  first: string; last: string; versions: string[];
  recent: number[]; quietUntil: number;
};

const minute = 60_000;

// Swap out emails and long numbers, then turn the short numbers that are left into #, so the same kind of error ends up together
const clean = (text: unknown) =>
  String(text ?? '')
    .replace(/[\w.+-]+@[\w.-]+/g, '[email]')
    .replace(/\d[\d -]{5,}\d/g, '[number]')
    .replace(/\d+/g, '#')
    .slice(0, 200);

// Which file it happened in: only the path, without what's after the question mark
const placeOf = (stack: unknown) => /(?:https?:\/\/[^/\s]+|file:\/\/\S*(?=\/src\/))([^\s:?)]*)/.exec(String(stack ?? ''))?.[1] || 'somewhere';

// Write one down. Gives back a sentence when somebody should be alerted, and null when not
export function record(groups: Group[], report: Report, now: number): string | null {
  const message = clean(report.message);
  const where = placeOf(report.stack);
  const version = String(report.version ?? '').slice(0, 20);
  const time = new Date(now).toISOString();
  const name = message + ' (' + where + ', ' + version + ')';

  const group = groups.find((g) => g.message === message && g.where === where);
  if (!group) {
    groups.push({ message, where, count: 1, first: time, last: time, versions: [version], recent: [now], quietUntil: 0 });
    return 'New error: ' + name;
  }
  group.count += 1;
  group.last = time;
  if (!group.versions.includes(version)) group.versions.push(version);
  group.recent = [...group.recent, now].filter((at) => at > now - 10 * minute).slice(-20);
  if (group.recent.length < 20 || now < group.quietUntil) return null;
  group.quietUntil = now + 60 * minute;
  return 'More of them: ' + name + ', 20 times in ten minutes';
}
```

`src/app.ts`:

```ts
import express, { type ErrorRequestHandler } from 'express';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Group, record, type Report } from './errors.ts';

// No price yet means quote is null. price is in cents
type Repair = { id: number; who: string; thing: string; quote: { price: number; by: string } | null; phone: string | null };

// folder has to have data in it
export function createApp(folder: string) {
  const app = express();
  const find = (id: string) => (JSON.parse(readFileSync(join(folder, 'data/repairs.json'), 'utf8')) as Repair[]).find((r) => r.id === Number(id));
  // This really goes to a few of our phones. Here it only writes to a file
  const alert = (text: string) => appendFileSync(join(folder, 'data/alerts.log'), text + '\n');

  const file = join(folder, 'data/errors.json');
  const groups: Group[] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  const keep = (report: Report) => {
    const say = record(groups, report, Date.now());
    writeFileSync(file, JSON.stringify(groups, null, 2) + '\n');
    if (say) alert(say);
  };

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    res.json({ who: repair.who, thing: repair.thing, quote: repair.quote });
  });

  // The card the front counter sees when something is picked up
  app.get('/api/repairs/:id/card', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    res.json({ text: repair.thing + ', phone ends in ' + repair.phone!.slice(-3) });
  });

  // When something goes wrong on the page, it comes here
  app.post('/api/errors', (req, res) => {
    keep(req.body ?? {});
    res.status(204).end();
  });

  // Which kinds of error there are, the latest first
  app.get('/api/errors', (req, res) => {
    res.json(groups.toSorted((a, b) => b.last.localeCompare(a.last)).map(({ recent, quietUntil, ...group }) => group));
  });

  // The server's own errors go in the same place. The customer isn't told the details
  const onError: ErrorRequestHandler = (error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    if (error.status && error.status < 500) return res.status(error.status).json({ error: 'We could not read that request' });
    keep({ message: error.message, stack: error.stack, version: 'server' });
    res.status(500).json({ error: 'Something went wrong at our end. We have made a note of it' });
  };
  app.use(onError);

  return app;
}
```

`public/index.html`: leave out `url: location.href` when sending. Where the price is shown, ask for `repair.quote` first, and without one say "no price yet". `src/errors.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Group, record } from './errors.ts';

const minute = 60_000;
const error = { message: 'No connection', stack: 'Error\n    at http://shop.example/page.js:3:7', version: 'v7' };

test('twenty times in ten minutes alerts once more, then nothing for an hour', () => {
  const groups: Group[] = [];
  const said = [];
  for (let i = 0; i < 40; i++) said.push(record(groups, error, i * 1000));
  assert.deepEqual(said.filter(Boolean), ['New error: No connection (/page.js, v7)', 'More of them: No connection (/page.js, v7), 20 times in ten minutes']);
});

test('once in a long while does not count as more', () => {
  const groups: Group[] = [];
  const said = [];
  for (let i = 0; i < 40; i++) said.push(record(groups, error, i * 11 * minute));
  assert.equal(said.filter(Boolean).length, 1);
});
```

`open` in `src/app.test.ts` gives back one more thing, `groups: async () => (await fetch(url + '/api/errors')).json()`, and these go at the end:

```ts
test('the same kind three times is one kind and one alert', async (t) => {
  const shop = await open(t);
  for (const n of [1, 22, 333]) await shop.report(broken(n));
  const groups = await shop.groups();
  assert.equal(groups.length, 1);
  assert.equal(groups[0].count, 3);
  assert.equal(shop.alerts().length, 1);
});

test('phone numbers and emails are not kept', async (t) => {
  const shop = await open(t);
  await shop.report({ ...broken(1), message: 'No such customer papas@example.com, 0400 000 019' });
  const kept = JSON.stringify(await shop.groups()) + shop.alerts().join();
  assert.doesNotMatch(kept, /papas@|0400/);
});

test('errors from the server go in the same place', async (t) => {
  const shop = await open(t);
  const res = await fetch(shop.url + '/api/repairs/1/card');
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: 'Something went wrong at our end. We have made a note of it' });
  assert.equal((await shop.groups()).length, 1);
});
```

To Hana: "We haven't missed one. They're all written down, and `/api/errors` shows how many times each kind has come. What's changed is when somebody gets called. The same 226 in one day now make 5 noises, and Mrs Papas's kind is the third. Before, her six were numbers 31, 61, 91 and so on. We'd all turned the sound off, so it was the same as having none. Tell me which kind you're afraid we'd miss, and I'll add a test for it."

### Common mistakes (for the AI only)

- Filtering out the noisy kind and leaving the rule as it was.
- Sorting by the whole message, so a different job number counts as a different error.
- Collecting only what comes from the page, with the server's own errors still only in the terminal.
- Saving it as it came, and only taking the phone number out of the alert.
- Really waiting ten minutes in a test.
- Sending all the details of the error back to the customer.

### Explain it back

1. Take a minute to tell Gus why two hundred noises were the same as none, and when it'll make a noise now.
2. How do you find out about errors before your users tell you?

For the AI only: Every error used to make a noise, until everybody turned the sound off. Now one kind of error counts as one thing. It makes a noise the first time, and again if there's suddenly a lot of it. The rest is written down and read through once a week. It can all be said without "alerting" or "aggregation". For the second: collect errors from both the browser and the server, and group them by message and location so that one problem is one line. Alert on a new kind of error or a sudden increase, not on every event, because people mute noisy alerts. Remove personal details before storing anything, and record the release version so you can see which change caused it.

### Next

Now we can see all the errors. The latest one says there's something wrong with the package that works out the prices, and it has to go up a major version.
