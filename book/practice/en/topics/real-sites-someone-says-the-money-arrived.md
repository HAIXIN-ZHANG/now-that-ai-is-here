---
name: Somebody says the money’s in. Don’t believe it yet
line: One payment came in. Three receipts went out.
need: Have written an Express endpoint and a test or two, know what environment variables are, and can make a Git branch and commit
time: 60 min
out: An endpoint for messages that can tell real from fake, doesn’t mind hearing things twice and answers before it gets to work, with seven new tests
where: repair-shop
checked: 2026-12-31
---
## Explanation

A message from Mum. “When you get in, take the chicken out of the freezer.”

You’re just opening the freezer, so you don’t answer.

Two minutes later there’s another one. “When you get in, take the chicken out of the freezer.” Five minutes after that, the same again.

All three messages are real. There’s one chicken.

### Say “ok” first

Why did she send it three times? Because she didn’t hear back. She can’t tell whether you haven’t seen it or you’re already up to your elbows in the freezer.

If you’d said “ok” to the first one and then gone to look for the chicken, the other two would never have come. Get the chicken out, find a bowl, dry your hands and then answer, and by that time she’s worried.

It’s the same when another company’s program sends a message to yours. It’ll usually wait a few seconds. If it hasn’t heard anything, it takes the message as lost and sends it again a bit later. So when one arrives, write it in the book, say “ok”, and then get on with the slow things.

You can’t skip the book. If you say “ok” and then forget, nobody’s ever going to remind you again.

### Three messages, one chicken

Even if you always answer at once, some will come twice. Your “ok” might have got lost in the lift.

Every message has a number on it. Keep a note of the numbers you’ve dealt with, and when one of them comes back, leave it. Now and then a different number is about the same thing after all, so look at which chicken it means as well.

Don’t count on the other side sending it only once. It happens even when nobody’s done anything wrong.

### Is it really Mum?

“Hi love, it’s Mum, I’ve got a new number. Can you transfer me five thousand?”

You won’t be doing that one. Anybody can write that. The address where your messages come in is just the same. It’s open to the outside and anybody can send something to it, and a message that says “the money’s in” can’t prove itself.

So the two of you agree on a secret word. You can’t put the word in the message, or anybody who sees one message has it. Take the word and the message together, work out a string of characters from them, and put that on the end. You have the word as well. Work it out the same way, and if it matches, it’s her. That string’s called a **signature**, and the way of working it out is called HMAC.

You have to use the message exactly as it came. Take it apart, tidy it up and write it out again, and it still means the same thing. But what you work out won’t match any more:

```js
import { createHmac } from 'node:crypto';

const seal = (text) => createHmac('sha256', 'pudding').update(text).digest('hex').slice(0, 8);

console.log(seal('{"chicken":1}'));
console.log(seal('{ "chicken": 1 }'));
```

It prints:

```text
2eb11655
9087946f
```

### Yesterday’s message

There’s somebody sneakier than that. They can’t work out a signature, but they can copy one. They take yesterday’s real message and send it again today without changing a thing. Of course the signature’s right.

So the time goes into the signature too, and if it’s too long ago, you don’t take it. Allow a few minutes, because no two clocks agree exactly. They can’t change the time either. If they do, the signature doesn’t match.

Mum gets home in the evening and turns on the kitchen light. There’s a chicken in a bowl in the sink.

“Why didn’t you answer me?”

“I did,” you say. “The first time. You didn’t see it.”

## Topic · Somebody says the money's in. Don't believe it yet

### Before we start

1. Have you ever had messages come in from another company's system? How did you know it was them?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. Customers pay on the payment company's page. When a payment goes through, the payment company sends a message to our `POST /hooks/pay`. That's called a **webhook**. Hana wrote the endpoint. The payment company's a fake one on your own computer, so there's nothing to sign up for and no money moves. Today's ticket:

```text
FIX-24  Everything after "paid" is a mess

Ruby (front counter):
- Mr Okafor paid once and got three receipts. He's asking if we took
  the money three times
- Mrs Papas has paid, and the job still says she hasn't
- Gus says everybody knows that address. Couldn't somebody just tell us
  "I've paid" themselves?

Done means:
- one payment, one receipt
- once the money's in, the job says it's paid. Whether the receipt can
  be sent is another matter
- if it isn't from the payment company, we take no notice
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-24.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-24';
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

put('.env.example', '# The secret word agreed with the payment company, for checking signatures. Never put the real one here\nHOOK_SECRET=only-for-practice\n');
put('data/repairs.json', JSON.stringify([
  { id: 1, who: 'Tom', thing: 'radio', price: 6000, phone: 'ext. 11', checkout: 'c1', paid: false },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', price: 12800, phone: 'ext. 12', checkout: 'c2', paid: false },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', price: 1990, phone: null, checkout: 'c3', paid: false },
], null, 2) + '\n');
put('src/store.ts', `import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// price is in cents
export type Repair = { id: number; who: string; thing: string; price: number; phone: string | null; checkout: string; paid: boolean };

// One file keeps one list
export function openList<T>(file: string) {
  const all = (): T[] => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);
  return {
    all,
    save(list: T[]) {
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('src/receipt.ts', `import { appendFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import type { Repair } from './store.ts';

// Send a receipt. The text message company is slow and takes three seconds. This only writes to data/receipts.log and sends nothing
export async function sendReceipt(repair: Repair, file: string, seconds = 3) {
  await wait(seconds * 1000);
  if (!repair.phone) throw new Error('No phone number on job ' + repair.id + ', so the receipt cannot be sent');
  appendFileSync(file, repair.phone + ': thanks for your $' + (repair.price / 100).toFixed(2) + ', ' + repair.thing + '\\n');
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.', { secret: process.env.HOOK_SECRET ?? '' }).listen(4000, '127.0.0.1', () => console.log('Running: ' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { sendReceipt } from './receipt.ts';
import { openList, type Repair } from './store.ts';

// folder has to have data in it. secret is the word agreed with the payment company. seconds is how long one receipt takes
export function createApp(folder: string, { secret, seconds }: { secret: string; seconds?: number }) {
  const app = express();
  const repairs = openList<Repair>(join(folder, 'data/repairs.json'));
  const receipts = join(folder, 'data/receipts.log');

  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(repairs.all());
  });

  // The payment company tells us which payment went through. secret is not used yet
  app.post('/hooks/pay', async (req, res) => {
    const event = req.body;
    if (event.type === 'checkout.paid') {
      const repair = repairs.all().find((r) => r.checkout === event.data.checkout);
      if (!repair) return res.status(404).json({ error: 'There is no such payment' });
      await sendReceipt(repair, receipts, seconds);
      repairs.save(repairs.all().map((r) => (r.id === repair.id ? { ...r, paid: true } : r)));
    }
    res.json({ received: true });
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
import { setTimeout as wait } from 'node:timers/promises';
import { sign } from '../fake-pay/sign.ts';
import { createApp } from './app.ts';

const secret = 'only-for-tests';
const now = () => Math.floor(Date.now() / 1000);

async function open(t: { after(fn: () => void): void }, { seconds = 0, phone = 'ext. 9' as string | null } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const one = { id: 1, who: 'Ana', thing: 'umbrella', price: 1990, phone, checkout: 'c9', paid: false };
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([one]));
  const server = createApp(folder, { secret, seconds }).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  const log = join(folder, 'data/receipts.log');
  return {
    // Send a message. Without a header it gets signed properly
    tell: (body: string, header = sign(body, secret, now())) =>
      fetch(url + '/hooks/pay', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Pay-Signature': header }, body }),
    paid: async () => (await (await fetch(url + '/api/repairs')).json())[0].paid,
    receipts: () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n').length : 0),
  };
}

const paidEvent = (id: string) => JSON.stringify({ id, type: 'checkout.paid', data: { checkout: 'c9' } });

test('a message comes, the job is paid and one receipt goes out', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.tell(paidEvent('e1'))).status, 200);
  await wait(50);
  assert.equal(await shop.paid(), true);
  assert.equal(shop.receipts(), 1);
});
`);
put('fake-pay/sign.ts', `import { createHmac } from 'node:crypto';

// Written the way Stripe's public documentation does it: HMAC-SHA256 of the time, a full stop and the content exactly as it is
export const sign = (body: string, secret: string, t: number) =>
  't=' + t + ',v1=' + createHmac('sha256', secret).update(t + '.' + body).digest('hex');
`);
put('fake-pay/tell.ts', `// Play the payment company: npm run tell c2 sends a message as usual. One more word after it:
//   repeat sends the same one twice    forged is somebody who does not know the secret word    old was signed ten minutes ago
import { setTimeout as wait } from 'node:timers/promises';
import { sign } from './sign.ts';

const [checkout, how] = process.argv.slice(2);
const event = { id: 'e' + Date.now(), type: 'checkout.paid', data: { checkout, note: 'Paid by the customer ✓' } };
// This company likes spaces in its JSON, and writes a tick as \\u and four characters. Both are allowed
const body = JSON.stringify(event, null, 1).replace(/[^\\x00-\\x7f]/g, (c) => '\\\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

// No answer in two seconds, or an answer that does not start with 2, and it sends again. Three times at most
async function deliver() {
  for (let n = 1; n <= 3; n++) {
    const t = Math.floor(Date.now() / 1000) - (how === 'old' ? 600 : 0);
    const header = sign(body, how === 'forged' ? 'my-best-guess' : process.env.HOOK_SECRET ?? '', t);
    const answer = await fetch('http://127.0.0.1:4000/hooks/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Pay-Signature': header },
      body,
      signal: AbortSignal.timeout(2000),
    }).then((res) => res.status, () => 'no answer in two seconds');
    console.log(event.id + ', try ' + n + ': ' + answer);
    if (typeof answer === 'number' && answer < 300) return;
    await wait(1000);
  }
}

await deliver();
if (how === 'repeat') await deliver();
`);
change('package.json', '"start": "node src/server.ts",', '"start": "node --env-file=.env src/server.ts",\n    "tell": "node --env-file=.env fake-pay/tell.ts",');
change('README.md', 'then npm start', 'then cp .env.example .env, then npm start');
commit('Hana', '2026-09-28', 'The payment company tells us when a payment goes through', 'When it does, send a receipt and change the job to paid. They gave us a secret word. Not used yet.');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-24.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-24`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. Type `cp .env.example .env`. If you already have a `.env`, add the `HOOK_SECRET` line from `.env.example` to it. `npm test` should give you 1 green. Leave `npm start` running. The jobs are at `http://127.0.0.1:4000/api/repairs`.

Open another terminal, also inside `repair-shop`. There you play the payment company. The payment numbers on the jobs are `c1`, `c2` and `c3`:

```text
npm run tell c2            send one message as usual. No answer in two seconds, send it again, three times at most
npm run tell c2 repeat     send the same message twice
npm run tell c1 forged     somebody who doesn't know the secret word
npm run tell c1 old        signed ten minutes ago
```

No receipt is really sent. It's only written into `data/receipts.log`, and each one takes three seconds.

### Quick checks

1. (Step 1) A delivery company's system tells your shop "parcel delivered" four times. What probably went wrong?
2. (Step 2) You've already read it into an object with `express.json()`. Why do you still need it exactly as it came?
3. (Step 3) What's the least you have to finish before you answer?

### Goals

- Use the agreed secret word to tell who sent a message, whether it's been changed, and whether it's an old one.
- Save it, answer at once, then do the slow work, and be able to pick it up again if you were stopped halfway.
- Get the same result however many times you hear the same thing.

### Leave out

Connecting a real payment company, several servers taking messages at once, software made for queues (see "Put slow jobs in a queue"), and refunds.

### References

The signature is written the way Stripe does it, and five minutes is the default in its own library too.

<https://docs.stripe.com/webhooks>
<https://expressjs.com/en/5x/api.html#express.raw>
<https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options>
<https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Play the payment company. Send one message each for `c2` and `c3`, then pretend with `forged` for `c1`. Look at the terminal, the jobs and the receipts | You can say which lines caused the three receipts, the job that never says paid, and the fake that got in |
| 2 | Make a branch called `fix-24-hook`. Write `src/signature.ts`, and check the signature and the time on the message exactly as it came. If it's wrong, answer 400 | The fake, the one from ten minutes ago and the one with an extra space are all refused. The real one still gets in. The tests have been red first |
| 3 | Save each message in `data/events.json` first, answer at once, then deal with them one at a time. Each payment only once. Change the job first, send the receipt second | `npm run tell c2 repeat` gets 200 both times, and there's one receipt. Mrs Papas's job says paid. All 8 tests are green |
| 4 | Stop the server during the three seconds a receipt takes, then start it again. Last, answer Hana's comment | The receipt still goes out. You can say whether there could be one too many. The answer tells the right half of the comment from the other |

### Tutor notes and answer key (for the AI only)

`make-fix-24.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. The only secret word we use is the practice one in `.env`. Don't let me paste a real one.

**Step 1**

Look first, change nothing. After each message, look in three places: what the sending end got back, `/api/repairs`, and `data/receipts.log`.

- `c2`: a receipt takes three seconds and the other side only waits two. So it sends again, three times in all, and each one sends a receipt.
- `c3`: Mrs Papas didn't leave a phone number, so sending the receipt fails. The line that changes the job comes after it and never gets its turn.
- `c1 forged`: the code never looks at the signature. Anybody who says paid is believed.

If I'm stuck: two seconds and three seconds, which comes first? When `await sendReceipt` fails, does the next line run? Where is `secret` used?

When I've seen it, delete `data/receipts.log` and run `git restore data`.

Ask before moving on: What if we just made sending a receipt faster?

Listen for: It'd be fine today. The day the text message company has a slow spell, it's three again. How fast they are isn't up to us. It has to be able to hear the same thing many times.

**Step 2**

`Pay-Signature` looks like this: `t=time,v1=a string`. Join the time, a full stop and the content exactly as it came, work out HMAC-SHA256 with the secret word, and compare it with `v1`.

- This endpoint uses `express.raw({ type: 'application/json' })`, and it has to come before `app.use(express.json())`, or the content's already been taken apart. The payment company's JSON has spaces in it, and writes the tick as `\u` and four characters. Take it apart and `JSON.stringify` it, and it isn't what came any more.
- Compare with `timingSafeEqual`. It needs both sides to be the same length, so check the length first.
- Refuse it if the time's more than five minutes out. There may be more than one `v1`. In the days when a secret word's being changed, the old and the new come together, and matching either one is enough. Skip anything I don't recognise.

If I'm stuck: what is `req.body` now? Whether the signature's right and whether the time's too old are two questions, so write a test for each. Move `express.json()` in front on purpose, see which tests go red, and move it back.

Try a request with no content as well. It should get 400, not 500.

Ask before moving on: When a message is sent again, will its time be too old?

Listen for: Stripe signs it afresh every time it sends, so the time's new. For any other company, look in its documentation.

**Step 3**

Before answering, do one thing: save it. Once it's saved the message can't get lost, and the rest can take as long as it likes. Whether the receipt went out is another matter.

- The order: check the signature, save, answer 200, then do the work.
- There are two sorts of repeats. The number's the same, or the number's different but the type and the payment number are the same. Stripe's documentation mentions both.
- When doing the work, first change the job to paid, then send the receipt. If the receipt can't be sent, write a line in the log, and ask Ruby to get a phone number.
- If a payment went through and no job goes with it, don't just cross it off. Mark it in `events.json` and write a line in the log, so that somebody looks into it.
- One thing at a time. Otherwise three requests arrive together and each sends a receipt.

If I'm stuck: where do I write down that something's done? Three identical messages arrive at the same moment. When the second one gets there, has the first been saved? How can a test tell that the answer came first? Make a receipt take half a second, and count the receipts as soon as the answer arrives.

Ask before moving on: Why save them in a file and not in an array?

Listen for: When the server stops, the array's gone. We've already said "ok", and they won't send it again.

**Step 4**

`npm run tell c1`. Once it shows 200, stop the server within three seconds, then `npm start`, wait three seconds and look at `data/receipts.log`. When it starts, it has to remember to carry on with whatever wasn't finished.

If it stops exactly when the receipt has gone out and hasn't been crossed off yet, one more goes out after the restart. What we can promise here is that no saved message is lost, and a receipt that was cut off gets sent again, so now and then there's one too many. A receipt that failed with an error, like the one with no phone number, only leaves a line in the log, and a person has to follow it up. For things that really mustn't happen twice, the other side has to recognise a number as well, the way it did with payments.

Play Hana: "You don't need to keep numbers at all, do you? Look at the job first. If it's already paid, just answer. One line would do it."

She's half right. When the number's different and it's still the same payment, keeping numbers doesn't stop it, and looking at the job does. But when three messages arrive on top of each other, the first hasn't changed the job yet, and the other two still see "not paid".

Have me try it on the old code from Step 1. Put a line in front of `await sendReceipt` that answers straight away if it's paid, then `npm run tell c2`. There's still more than one.

If I'm stuck: start with the half that's right, and say where I've used it. If it stopped halfway through sending a receipt, the job says "paid" after the restart, so would the receipt still go out? Tell her which test.

Ask before moving on: What if no message ever comes, and the job goes on saying it hasn't been paid?

Listen for: Messages get lost too, or somebody changes the secret word and gets it wrong. Add something that goes and asks from time to time about every job that's been waiting a long while. Messages are for speed. Asking is for certainty.

### Quick check answers (for the AI only)

1. Your shop didn't answer in time, or answered with an error, so it took the message as lost and sent it again.
2. The signature's worked out from every byte as it came. Take it apart and put it together, and the spaces and spelling may be different.
3. Saving the message somewhere that's still there after a stop.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `src/signature.ts`:

```ts
import { createHmac, timingSafeEqual } from 'node:crypto';

const tolerance = 5 * 60; // In seconds. Five minutes, the default in Stripe's own library

// header looks like this: t=time,v1=signature. There may be more than one v1. Skip anything else
export function signed(body: Buffer, header: string, secret: string, now = Date.now() / 1000) {
  const parts = header.split(',').map((part) => part.split('='));
  const t = parts.find(([name]) => name === 't')?.[1];
  if (!t || !secret) return false;
  const want = createHmac('sha256', secret).update(t + '.').update(body).digest();
  const right = parts.some(([name, value]) => {
    const given = Buffer.from(name === 'v1' ? value ?? '' : '', 'hex');
    return given.length === want.length && timingSafeEqual(given, want);
  });
  return right && Math.abs(now - Number(t)) <= tolerance;
}
```

`src/app.ts`:

```ts
import express from 'express';
import { join } from 'node:path';
import { sendReceipt } from './receipt.ts';
import { signed } from './signature.ts';
import { openList, type Repair } from './store.ts';

type Event = { id: string; type: string; data: { checkout: string }; done?: boolean; unmatched?: boolean }; // unmatched means paid, but no job goes with it. Somebody has to look

// folder has to have data in it. secret is the word agreed with the payment company. seconds is how long one receipt takes
export function createApp(folder: string, { secret, seconds }: { secret: string; seconds?: number }) {
  const app = express();
  const repairs = openList<Repair>(join(folder, 'data/repairs.json'));
  const events = openList<Event>(join(folder, 'data/events.json'));
  const receipts = join(folder, 'data/receipts.log');

  // One at a time. Cross each one off when it's done
  let busy = false;
  async function work() {
    if (busy) return;
    busy = true;
    for (let event; (event = events.all().find((e) => !e.done)); ) {
      const { id, type, data } = event;
      const repair = repairs.all().find((r) => r.checkout === data.checkout);
      if (type === 'checkout.paid' && repair) {
        repairs.save(repairs.all().map((r) => (r.id === repair.id ? { ...r, paid: true } : r)));
        await sendReceipt(repair, receipts, seconds).catch((error) => console.error('Receipt not sent: ' + error.message));
      }
      const unmatched = type === 'checkout.paid' && !repair;
      if (unmatched) console.error('Paid, but no job matches. Please look into ' + data.checkout);
      events.save(events.all().map((e) => (e.id === id ? { ...e, done: true, unmatched } : e)));
    }
    busy = false;
  }

  // The payment company tells us which payment went through. This needs the content exactly as it came, so it goes before express.json()
  app.post('/hooks/pay', express.raw({ type: 'application/json' }), (req, res) => {
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!signed(body, req.get('Pay-Signature') ?? '', secret)) return res.status(400).json({ error: 'Wrong signature' });
    const event: Event = JSON.parse(body.toString());
    const list = events.all();
    // The same number, or a new number about the same payment, is only written down once
    const known = list.some((e) => e.id === event.id || (e.type === event.type && e.data.checkout === event.data.checkout));
    if (!known) events.save([...list, event]);
    res.json({ received: true });
    work();
  });

  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(repairs.all());
  });

  work(); // There may be some left from when it last stopped
  return app;
}
```

What's new at the end of `src/app.test.ts`:

```ts
test('a fake from somebody without the secret word is refused', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1');
  assert.equal((await shop.tell(body, sign(body, 'my-best-guess', now()))).status, 400);
  assert.equal(await shop.paid(), false);
});

test('one signed ten minutes ago is refused', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1');
  assert.equal((await shop.tell(body, sign(body, secret, now() - 600))).status, 400);
});

test('it checks the content exactly as it came, so one extra space is refused', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1').replace(',', ', ');
  assert.equal((await shop.tell(paidEvent('e1'), sign(body, secret, now()))).status, 400);
  assert.equal((await shop.tell(body)).status, 200);
});

test('the same message three times still sends one receipt', async (t) => {
  const shop = await open(t, { seconds: 0.1 });
  await Promise.all([1, 2, 3].map(() => shop.tell(paidEvent('e1'))));
  await wait(400);
  assert.equal(shop.receipts(), 1);
});

test('a new number about the same payment still sends one receipt', async (t) => {
  const shop = await open(t);
  await shop.tell(paidEvent('e1'));
  await shop.tell(paidEvent('e2'));
  await wait(50);
  assert.equal(shop.receipts(), 1);
});

test('it answers first and sends the receipt afterwards', async (t) => {
  const shop = await open(t, { seconds: 0.5 });
  await shop.tell(paidEvent('e1'));
  assert.equal(shop.receipts(), 0);
  await wait(800);
  assert.equal(shop.receipts(), 1);
});

test('with no phone number there is no receipt, but the payment still counts', async (t) => {
  const shop = await open(t, { phone: null });
  assert.equal((await shop.tell(paidEvent('e1'))).status, 200);
  await wait(50);
  assert.equal(await shop.paid(), true);
});
```

To Hana: "Looking at the job is a good idea, and that's how I stop the ones with a new number that are about the same payment. It isn't enough by itself, though. I tried it on the old code, and when the messages arrive on top of each other, Mr Okafor still gets more than one. The test 'the same message three times still sends one receipt' watches for that."

### Common mistakes (for the AI only)

- Giving the address an odd name and trusting that nobody will guess it.
- Having `express.json()` in front, and checking against `JSON.stringify(req.body)`.
- Taking it because the signature's right, without looking at the time.
- Answering first and saving afterwards.
- Answering 500 when a receipt can't be sent, so the other side keeps on sending.
- Printing the secret word in the log, or pasting it into an AI.

### Explain it back

1. Take a minute to tell Ruby why Mr Okafor got three receipts, and why he won't now.
2. How would you build an endpoint that receives webhooks?

For the AI only: The payment company didn't hear an answer, so it said it twice more, and we sent a receipt every time we heard it. Now we say "ok" first and write it in the book, then send receipts in our own time, one for each payment. It can all be said without "idempotent". For the second: check the signature over the raw body with a shared secret, and refuse old timestamps. Then save the event, answer 200 right away and do the slow work afterwards. The same event can arrive more than once, so store event ids and make the work safe to repeat. Also run a check for payments that never sent an event.

### Next

The job says it's paid. Mr Okafor's page still looks the way it did yesterday. He refreshes it. Then he refreshes it again.
