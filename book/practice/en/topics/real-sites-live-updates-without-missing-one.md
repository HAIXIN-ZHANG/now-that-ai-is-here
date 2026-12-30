---
name: No refreshing. The news comes to you
line: “It’s another $20, is that OK?” He never saw it.
need: Have written an Express endpoint and a test or two and a little JavaScript for a web page, and can make a Git branch and commit
time: 50 min
out: A line that picks itself up when it drops, with nothing missed and nothing said twice, and four new tests
where: repair-shop
checked: 2026-12-31
---
## Explanation

A friend’s on the train to your place. You’re at home, waiting.

“Where are you?”

“Just got on.”

A minute goes by. “Where are you?”

“…Just got on.”

You’re about to ask again when the phone buzzes first. “I’ll tell you when I’m there.”

### Keep asking, or wait to be told

Asking every so often is called **polling**. It’s a bit thick, but it’s honest. If you lose the connection you just ask again next time, and there’s nothing else to keep track of.

The trouble is that most of it’s wasted. If you ask once a minute and the trip takes forty, thirty-nine of the answers are “not yet”. Ask more and you waste more. Ask less, and your friend’s been standing at the station for five minutes before you know.

If nobody minds hearing a few minutes late, ask. You don’t need to learn anything else.

Waiting to be told is the other way. You ring, and nobody hangs up. As soon as there’s something to say, you hear it. Web pages have one of these ready made, called **server-sent events**, or SSE. The page connects, and the server never quite finishes its answer. Whenever there’s news, it adds a line.

### Into the tunnel

If nobody hangs up, sooner or later there’s a tunnel.

“So listen, you know that dog I saw yesterday, the one outside the—”

Hello? Hello?

Twenty seconds later the voice is back. “—so now he sleeps in my bed.”

Who sleeps in your bed?

The middle’s gone. Your friend doesn’t know you didn’t hear it, and you don’t know what you missed. A phone that locks itself is a tunnel. So is a lift, and so is changing from one network to another.

Anybody on the phone knows how to mend that. “You got as far as the dog. I didn’t hear the rest.” Your friend carries on from the dog, and you don’t have to sit through the beginning again.

For a program to say that, every sentence needs a number first. When you come back, you say which number you’d got to, and the other side gives you whatever came after:

```js
const said = ['just got on', 'saw a dog', 'he followed me', 'he sleeps in my bed'].map((text, i) => ({ n: i + 1, text }));
const after = (last) => said.filter((one) => one.n > last).map((one) => one.text);

console.log(after(2));
console.log(after(0).length);
```

It prints:

```text
[ 'he followed me', 'he sleeps in my bed' ]
4
```

The browser does half of this for you. When the line drops, it connects again by itself. If your sentences have numbers, it reports the last one it heard. The other half’s on the server, which has to go and look, and fill in the rest.

Somebody who’s never rung before hasn’t heard anything, so they get everything after number zero. That way you don’t even have to write the catching up as a separate thing.

### Still talking after they’ve hung up

There’s a more embarrassing one. Your friend hung up a while ago. You’re still holding the phone, just getting to the good bit.

Servers do that too. The page has been closed, but nobody at the other end cleared up. It keeps an empty chair for that visitor, and another for the next one. By the end of the day the room’s full of empty chairs, and they’re all being counted as people. When somebody comes in, work out what you’ll do when they leave.

### Would a two-way radio be better?

With SSE one side talks and the other listens. If both sides want to talk, as they do when two people draw on the same picture, chat or play cards, use WebSocket. It isn’t faster. It’s two-way. Coming back after a drop and filling in what was missed are yours to write.

Somebody’s calling your name from the street. You put your head out of the window. Your friend’s standing under the street light, and there’s a dog sitting next to them, as if he’d been told he lives here.

## Topic · No refreshing. The news comes to you

### Before we start

1. Which website have you used that changes by itself, without a refresh?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. A customer opens their own job and can see what Gus has said about it. Last week Hana changed "ask every second" to "stay connected". Today's ticket:

```text
FIX-27  A customer can't see what Gus said

Ruby (front counter): Gus asked Mr Okafor if it's OK to put in a new
lamp holder for another $20. He waited all day and got no answer.
Mr Okafor says he's had the page open the whole time. He has the message
before it and the one after it, just not that one. He refreshed, and
there it was.

Gus: We shut at night, and that number still says 37 pages are
connected. Who are they?

Done means:
- lock the screen and open it again, and what was missed fills itself in,
  with nothing shown twice
- when a page is closed, the number goes down by one
```

There's a line in the log as well:

```text
MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 repair-2 listeners added to [EventEmitter].
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-27.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-27';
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
  { id: 1, who: 'Tom', thing: 'radio', updates: [{ n: 1, text: 'We have it' }, { n: 2, text: 'All mended. Come and get it' }] },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', updates: [{ n: 1, text: 'We have it' }] },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

// updates is what Gus has said. Each one has a number, counting up from 1
export type Update = { n: number; text: string };
export type Repair = { id: number; who: string; thing: string; updates: Update[] };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    find: (id: number) => all().find((r) => r.id === id),
    say(id: number, text: string) {
      const list = all();
      const { updates } = list.find((r) => r.id === id)!;
      const update = { n: updates.length + 1, text };
      updates.push(update);
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
      return update;
    },
  };
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('Running: ' + url + '/?id=2'));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder has to have data in it
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    res.json(repair);
  });

  // Gus says something
  app.post('/api/repairs/:id/updates', (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: 'There is no such job' });
    const update = store.say(id, String(req.body.text));
    res.status(201).json(update);
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { createApp } from './app.ts';

async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: 'Ana', thing: 'umbrella', updates: [{ n: 1, text: 'We have it' }] },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return {
    url,
    say: (text: string) => fetch(url + '/api/repairs/1/updates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }),
    read: async (path: string) => (await fetch(url + path)).json(),
  };
}

test('when Gus says something, the job has one more message', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.say('Waiting for a part')).status, 201);
  const { updates } = await shop.read('/api/repairs/1');
  assert.deepEqual(updates.map((u: { text: string }) => u.text), ['We have it', 'Waiting for a part']);
});
`);
put('public/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Back by Lunch Repairs</title>
</head>
<body>
  <h1 id="title">Back by Lunch Repairs</h1>
  <p id="says" role="status"></p>
  <ol id="updates"></ol>
  <script type="module">
    const id = new URLSearchParams(location.search).get('id') ?? 2;
    const path = '/api/repairs/' + id;
    const add = ({ text }) => {
      const li = document.createElement('li');
      li.textContent = text;
      document.querySelector('#updates').append(li);
    };

    const show = async () => {
      const repair = await (await fetch(path)).json();
      document.querySelector('#title').textContent = repair.who + ': ' + repair.thing;
      document.querySelector('#updates').replaceChildren();
      repair.updates.forEach(add);
    };
    await show();
    setInterval(show, 1000);
  </script>
</body>
</html>
`);
commit('Hana', '2026-10-08', 'Customers can see how the repair is going', 'The page asks every second.');

change('src/app.ts', "import { join } from 'node:path';\n", "import { EventEmitter } from 'node:events';\nimport { join } from 'node:path';\n");
change('src/app.ts', "  app.use(express.static(", "  const bell = new EventEmitter();\n\n  app.use(express.static(");
change('src/app.ts', "    res.status(201).json(update);\n", "    bell.emit('repair-' + id, update);\n    res.status(201).json(update);\n");
change('src/app.ts', '  return app;', `  // The page stays connected here. When Gus says something, it goes straight out
  app.get('/api/repairs/:id/live', (req, res) => {
    const id = Number(req.params.id);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.flushHeaders();
    bell.on('repair-' + id, (update) => {
      res.write('data: ' + JSON.stringify(update) + '\\n\\n');
    });
  });

  // How many pages are connected now
  app.get('/api/health', (req, res) => {
    const watching = bell.eventNames().reduce((sum, name) => sum + bell.listenerCount(name), 0);
    res.json({ watching });
  });

  return app;`);
change('public/index.html', "    setInterval(show, 1000);\n", "    new EventSource(path + '/live').onmessage = (e) => add(JSON.parse(e.data));\n");
change('src/app.test.ts', /$/, `
// Play a page: connect, listen for a bit, hang up, and say which messages it heard
async function listen(url: string, during: () => Promise<unknown>, headers = {}) {
  const phone = new AbortController();
  const res = await fetch(url + '/api/repairs/1/live', { headers, signal: phone.signal });
  let heard = '';
  const reading = (async () => {
    for await (const chunk of res.body!.pipeThrough(new TextDecoderStream())) heard += chunk;
  })().catch(() => {});
  await during();
  await wait(50);
  phone.abort();
  await reading;
  return [...heard.matchAll(/^data: (.*)$/gm)].map((m) => JSON.parse(m[1]).text);
}

test('with the page open, what Gus says arrives at once', async (t) => {
  const shop = await open(t);
  const heard = await listen(shop.url, () => shop.say('Waiting for a part'));
  assert.ok(heard.includes('Waiting for a part'));
});
`);
put('scripts/say.mjs', `// Gus says something: npm run say 2 "Waiting for a part"
const [id, text] = process.argv.slice(2);
const res = await fetch('http://127.0.0.1:4000/api/repairs/' + id + '/updates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
});
console.log(res.status, await res.text());
`);
put('scripts/phone.mjs', `// Play a phone: watch job 2, lock the screen halfway, open it again. It reconnects the way a browser does
import { setTimeout as wait } from 'node:timers/promises';

const url = 'http://127.0.0.1:4000/api';
const watching = async () => (await (await fetch(url + '/health')).json()).watching;
const say = async (text) => {
  await fetch(url + '/repairs/2/updates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
  console.log('Gus says: ' + text);
  await wait(300);
};

let lastId;
async function connect() {
  const phone = new AbortController();
  const res = await fetch(url + '/repairs/2/live', { headers: lastId ? { 'Last-Event-ID': lastId } : {}, signal: phone.signal });
  (async () => {
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      for (const [, field, value] of chunk.matchAll(/^(id|data): (.*)$/gm)) {
        if (field === 'id') lastId = value;
        else console.log('    on the phone: ' + JSON.parse(value).text);
      }
    }
  })().catch(() => {});
  await wait(300);
  return () => phone.abort();
}

console.log('Pages connected before: ' + (await watching()));
let lock = await connect();
await say('Had it apart. A wire is broken');
lock();
console.log('(screen locked)');
await wait(300);
await say('It needs a new lamp holder. Another $20, is that OK?');
console.log('(screen open)');
lock = await connect();
await say('New one is in');
lock();
await wait(300);
console.log('Pages connected after it left: ' + (await watching()));
`);
change('package.json', '"test":', '"say": "node scripts/say.mjs",\n    "phone": "node scripts/phone.mjs",\n    "test":');
commit('Hana', '2026-10-12', 'Stay connected instead of asking every second', 'A page left open all day asks 86,400 times, and nearly every answer is "nothing new".');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-27.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-27`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. `npm test` should give you 2 green. Leave `npm start` running and open the address it prints in your browser. You'll see Mr Okafor's lamp. Open another terminal, also inside `repair-shop`:

```text
npm run say 2 "Waiting for a part"      Gus says something about job 2
npm run phone                           play a phone: listen, lock the screen, open it again
```

To see how many pages are connected, look at `http://127.0.0.1:4000/api/health`.

### Quick checks

1. (Step 1) Where did the words go that Gus said in the few seconds the phone was away?
2. (Step 2) The browser reconnects by itself. Why can something still be missed?
3. (Step 4) When is it enough to ask every so often?

### Goals

- Say when to use polling, SSE and WebSocket.
- Give every message a number, so that after a drop it carries on from what was missed.
- Have the server clear up when a page leaves.

### Leave out

Writing WebSocket yourself, notifications on a phone when the page is closed, passing messages between several servers, and signing in (anybody can see anybody's job for now; see "Who may change this record").

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events>
<https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header>
<https://nodejs.org/api/events.html>
<https://developer.mozilla.org/en-US/docs/Web/API/WebSocket>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm run phone` and see which message it misses. Run it a few more times and watch the number connected | You can say where the missing message went, and why the number only goes up |
| 2 | Make a branch called `fix-27-live`. Give every message its number, and when somebody connects, first fill in what they haven't heard. Tests red first | `npm run phone` shows all three messages, once each. With the page open, stop the server and start it again, and nothing's missed or shown twice |
| 3 | Clear up when a page leaves. Don't let it stay connected to a job that doesn't exist. Make a small noise when there's been nothing to say for a while | After `npm run phone`, the number is 0. All 6 tests are green |
| 4 | Answer Hana's comment, then write a small table: three ways of doing it, and where this shop could use each | You can say what WebSocket would add, and what it wouldn't mend |

### Tutor notes and answer key (for the AI only)

`make-fix-27.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you.

**Step 1**

Run it first, without looking at the code. The screen says "Gus says" three times and "on the phone" only twice. The missing one is the $20.

The server only passes a message on at the moment it's said, to whoever's connected right then. If you aren't there, it doesn't come again. It's saved on the job, which is why a refresh shows it.

The number: every connection adds a listener, and leaving doesn't take one away. Run it five times and there are ten more. At the eleventh, Node gives a warning.

If I'm stuck: find `bell.on` in `app.ts`, then look for an `off` that goes with it. Look up why Hana changed it on 12 October.

Ask before moving on: Back when it asked every second, could a message have been missed?

Listen for: No. It fetched the whole job every time. With the new way, we have to put that back ourselves.

**Step 2**

Every message on the job already has a number, `n`. It just isn't sent along.

One message is `id: number`, a new line, `data: content`, and then an empty line. The browser remembers the last `id`, and when it reconnects it sends it in the `Last-Event-ID` header.

The server remembers which number this line has got to. Each time the bell rings, it sends everything after that and moves on. Somebody new starts from zero.

On the page: it used to fetch the whole job and then connect, and something can be missed between those two as well. Starting from zero sends everything, so let the list come only from this line, and don't fill it from the job too.

If I'm stuck: send `Last-Event-ID: 2` in a test, and the third message should come first. Is every message there twice? See if the page is still filling the list itself. Try a real browser too: with the page open, stop the server, start it, and say something. It comes back by itself in a few seconds, without a refresh.

Ask before moving on: Could we use the time instead of a number?

Listen for: Not safely. Two messages can come at the same moment, and two machines' clocks don't agree. As long as the numbers keep going up, you can always tell which came first.

**Step 3**

Do two things in `res.on('close')`: `bell.off`, and stop the timer. If there's no such job, answer 404 straight away. When the browser gets that, it doesn't connect again.

Every fifteen seconds, write a line that starts with a colon. The browser takes no notice, but the machines in between know this line's still being used.

If I'm stuck: `off` needs the same function as `on`. Two arrow functions that look alike won't take each other away. In the test, wait a moment after disconnecting before you count.

Ask before moving on: If we turned up `setMaxListeners`, the warning would go away. Would that do?

Listen for: It'd be quiet, and the number would still only go up. It's worth turning up only if a lot of people really are watching the same job at once.

**Step 4**

Play Hana: "Let's just move to WebSocket. It's faster, and then we won't have missing messages. Later on customers could answer 'yes' right there."

She's half right. If customers want to chat back and forth there, with both sides talking, WebSocket suits it. But it misses messages just the same, and you have to write the reconnecting yourself. What's missing here is the number. It isn't the line. You couldn't tell the speed apart here either. Gus says three things a day.

For a customer to answer "yes", an ordinary request is enough. Both ends don't have to stay connected for that.

The small table might look like this. Asking once a minute suits things that can be a bit late, such as how many jobs are waiting. SSE suits these messages on a job. WebSocket suits Gus and a customer talking back and forth.

If I'm stuck: start with the half that's right. Show her `npm run phone` before and after. Before changing the line, ask whether one side talks or both do.

Ask before moving on: A customer has eight tabs open. What happens?

Listen for: With the older HTTP/1.1, a browser opens only about six connections to one website, so the later ones wait. HTTP/2 allows a lot more. It's written on that MDN page, so have me find it.

### Quick check answers (for the AI only)

1. They're saved on the job, but nobody sends them a second time.
2. It only takes care of connecting again. What was missed depends on the number, and the server fills it in.
3. When nobody minds a few minutes' delay, or things hardly ever change and not many people are asking.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. In `src/app.ts`, where Gus says something, it becomes `bell.emit('repair-' + id);`. It only rings, and carries no message. The part that stays connected:

```ts
  // The page stays connected here. Every message has its number, and after a drop the browser says which one it got to
  app.get('/api/repairs/:id/live', (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: 'There is no such job' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.flushHeaders();
    let last = Number(req.get('Last-Event-ID') ?? 0);
    const send = () => {
      for (const update of store.find(id)!.updates.filter((u) => u.n > last)) {
        res.write('id: ' + update.n + '\ndata: ' + JSON.stringify(update) + '\n\n');
        last = update.n;
      }
    };
    // Make a small noise when it's quiet, so the machines in between don't think nobody's using this line
    const beat = setInterval(() => res.write(': still here\n\n'), 15_000);
    bell.on('repair-' + id, send);
    res.on('close', () => {
      bell.off('repair-' + id, send);
      clearInterval(beat);
    });
    send();
  });
```

`public/index.html`, from fetching the job to the end:

```js
const repair = await (await fetch(path)).json();
document.querySelector('#title').textContent = repair.who + ': ' + repair.thing;

const says = document.querySelector('#says');
const live = new EventSource(path + '/live');
live.onmessage = (e) => add(JSON.parse(e.data));
live.onopen = () => (says.textContent = '');
live.onerror = () => (says.textContent = 'Lost the connection. Trying again');
```

What's new at the end of `src/app.test.ts`:

```ts
test('what was said while away is filled in, and nothing is said twice', async (t) => {
  const shop = await open(t);
  await shop.say('Waiting for a part');
  await shop.say('The part is here');
  const heard = await listen(shop.url, () => shop.say('All mended'), { 'Last-Event-ID': '2' });
  assert.deepEqual(heard, ['The part is here', 'All mended']);
});

test('somebody new starts from the first message', async (t) => {
  const shop = await open(t);
  assert.deepEqual(await listen(shop.url, async () => {}), ['We have it']);
});

test('a page that has left is not counted', async (t) => {
  const shop = await open(t);
  await listen(shop.url, async () => {});
  await wait(50);
  assert.equal((await shop.read('/api/health')).watching, 0);
});

test('no such job, no staying connected', async (t) => {
  const shop = await open(t);
  const res = await fetch(shop.url + '/api/repairs/9/live');
  await res.body?.cancel();
  assert.equal(res.status, 404);
});
```

To Hana: "The day customers want to chat there, I'm all for changing. Missing messages has nothing to do with which line we use, though. WebSocket doesn't hear anything either in the seconds it's down. Now every message has a number, and it catches up when it comes back. Run `npm run phone` and you'll see. Mr Okafor has read the one about the $20."

### Common mistakes (for the AI only)

- Seeing something's missed, and going back to asking every second.
- Sending everything again after a reconnect, so every message is on the page twice.
- Making a new `EventSource` in `onerror`. The browser's reconnecting as well, and now there are two lines.
- Writing a new function for `off`, which takes nothing away.
- Forgetting the empty line, so the browser never notices anything.

### Explain it back

1. Take a minute to tell Gus why Mr Okafor didn't see that message, and whether it'll happen again.
2. A page needs live updates. How do you decide between polling, server-sent events and WebSocket?

For the AI only: In the seconds his screen was locked, it was said and nobody was listening, and nobody remembered to tell him later. Now every message has a number. When he comes back he says which one he'd got to, and gets the rest. For the second: if a delay of a minute is fine, poll, because it's simple and recovers by itself. If only the server needs to talk, use server-sent events. The browser reconnects and sends the last event id, so you can fill in what was missed. Use WebSocket when both sides need to talk a lot. Whichever it is, number the messages, and clean up when a client leaves.

### Next

Monday morning, and the page on Gus's phone is empty. Hana has a look. "The request says 200, though."
