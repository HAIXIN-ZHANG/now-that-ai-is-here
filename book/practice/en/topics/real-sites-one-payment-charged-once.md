---
name: One payment, charged once
line: He clicked twice and paid twice. She’s been trying to pay $19.90 all morning.
need: Have written an Express endpoint and a test or two, can use fetch, and can make a Git branch and commit
time: 60 min
out: A way to pay that takes the right amount, never takes it twice and never says paid when it isn’t, with five tests watching it
where: repair-shop
checked: 2026-12-31
---
## Explanation

Saturday morning at the market. There’s a queue at the plant stall.

“It’s gone through!” The man at the front holds up his phone. There’s a big green tick on it. He picks up his lemon tree and he’s off.

The woman behind the table hasn’t looked at his phone. She’s listening for hers. It hasn’t made a sound.

“Excuse me!”

### Listen for the ping, never mind the tick

The tick might be a screenshot from last week. He might really have paid, and it isn’t here yet. Whichever it is, his phone can’t tell her. Only the end where the money comes in knows if it’s come in.

A website has a green tick too. The customer pays on the payment company’s page, and then the browser gets sent back to yours, to an address like `/done?order=8`. If you see somebody open that address and take it as paid, you’ve let them walk off with the tree. Anybody can type an address.

When they come back, all it means is that it’s time to go and ask. Your server asks the payment company whether that one went through, and for how much.

### The stall says what it costs

“How much am I selling this for?”

You’ve never heard a stallholder ask a customer that. Yet web pages are often written just that way. The page shows the price, the customer clicks, the page sends the price back to the server, and the server charges whatever it was sent. For part of the trip that number was on the customer’s computer. If they make it one cent, one cent is what you get.

The page only has to say which order. What it costs, the server looks up for itself.

### Count in cents

There’s a catch in your own books as well.

```js
console.log(4.35 * 100);
console.log(Math.round(4.35 * 100));
```

It prints:

```text
434.99999999999994
435
```

There are some decimals a computer can’t write down exactly, and 4.35 is one of them. Rounding saves you this time. Add a few up, take something off, and you won’t know which step it went crooked in. So don’t keep dollars at all. Keep whole cents from beginning to end, 435, and divide by a hundred only when a person’s going to read it. Most payment companies want it that way too.

### Nothing’s happening. Do I send it again?

The bit that makes everybody sweat is the little circle. You press send, it goes round and round, and nothing happens. Send it again?

A stallholder who’s seen this before says, “Hang on. Let me look for the first one.”

The first one may never have arrived. Or it did, and it was the answer that got lost on the way back. From where you’re standing the two look exactly the same. If you’re afraid to try again, she may not have had a cent. If you do, she may be paid twice.

The way out is to give this payment a number first, write it in the book, and only then send it. If nothing happens, go again with the same number. They look it up, see that they’ve had this one, and tell you the same result as before, without charging again. The number’s called an **idempotency key**. It’s an ugly name for a simple idea: say the same thing as many times as you like, it counts once.

What matters is writing it down first. Leave it until after you’ve charged, and that’s exactly the moment the line will drop.

You can’t use one number for ever, either. If they change their mind and don’t pay, that one’s finished. When they come back tomorrow it’s a new payment, with a new number.

Ping. “You’ve received $8.00.”

He’s reached the gate by now. He turns round and gives her a thumbs up over the top of the lemon tree.

## Topic · One payment, charged once

### Before we start

1. Think of a website you've made or used. After you pay, how does it know you've paid?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. Gus names a price, and the customer pays online. Hana connected it last week. The payment company is a fake one that runs on your own computer. **No money moves, and there's nothing to sign up for.** Today's ticket:

```text
FIX-21  The payments are in a mess

Ruby (front counter):
- Mr Okafor's lamp is $128. The payment company has two payments for it.
  He says all he did was click twice
- Mrs Papas's kettle is $19.90. She says she can't pay, whatever she
  clicks. It tells her to ring us, so she's been ringing all morning
- Gus was going through the books. One job says it's paid, and the money
  isn't there

Done means:
- each job is charged once, for the price Gus gave
- if a payment didn't go through, they can still pay next time
- when a job says it's paid, we really have the money
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-21.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-21';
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
  { id: 1, who: 'Tom', thing: 'radio', price: 60, checkout: null, paid: true },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', price: 128, checkout: null, paid: false },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', price: 19.9, checkout: null, paid: false },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

// price is what Gus quoted, in dollars
export type Repair = { id: number; who: string; thing: string; price: number; checkout: string | null; paid: boolean };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    all,
    find: (id: number) => all().find((r) => r.id === id),
    update(id: number, patch: Partial<Repair>) {
      const list = all().map((r) => (r.id === id ? { ...r, ...patch } : r));
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('fake-pay/app.ts', `// A fake payment company. It only runs on your own computer, and no money moves. Amounts are in cents
import express from 'express';

type Checkout = { id: string; amount: number; reference: string; back: string; status: 'open' | 'paid' | 'canceled'; url: string };

export function createFakePay(url: () => string) {
  const app = express();
  const checkouts: Checkout[] = [];
  const seen = new Map<string, { asked: string; checkout: Checkout }>();
  app.use(express.json());

  // Open a payment. Come back with the same Idempotency-Key and you get the same one as before
  app.post('/checkouts', (req, res) => {
    const { amount, reference, back } = req.body;
    if (!Number.isInteger(amount) || amount <= 0) return res.status(400).json({ error: 'amount has to be a whole number of cents. We got ' + amount });
    const key = req.get('Idempotency-Key');
    const asked = JSON.stringify(req.body);
    const before = key ? seen.get(key) : undefined;
    if (before && before.asked !== asked) return res.status(409).json({ error: 'Same Idempotency-Key, different content' });
    if (before) return res.json(before.checkout);
    const id = 'c' + (checkouts.length + 1);
    const checkout: Checkout = { id, amount, reference, back, status: 'open', url: url() + '/pay/' + id };
    checkouts.push(checkout);
    if (key) seen.set(key, { asked, checkout });
    res.status(201).json(checkout);
  });
  app.get('/checkouts', (req, res) => {
    res.json(checkouts);
  });
  app.get('/checkouts/:id', (req, res) => {
    const checkout = checkouts.find((c) => c.id === req.params.id);
    if (!checkout) return res.status(404).json({ error: 'There is no such payment' });
    res.json(checkout);
  });

  // The payment page the customer sees
  app.get('/pay/:id', (req, res) => {
    const c = checkouts.find((one) => one.id === req.params.id);
    if (!c) return res.status(404).send('There is no such payment');
    const buttons = c.status === 'open' ? '<button name="to" value="paid">Pay</button> <button name="to" value="canceled">Not now</button>' : 'This one is already ' + c.status;
    res.send('<meta charset="utf-8"><title>Fake payment page</title><h1>$' + (c.amount / 100).toFixed(2) + '</h1><p>' + c.id + '</p><form method="post">' + buttons + '</form>');
  });
  app.post('/pay/:id', express.urlencoded(), (req, res) => {
    const c = checkouts.find((one) => one.id === req.params.id);
    if (!c) return res.status(404).send('There is no such payment');
    if (c.status === 'open') c.status = req.body.to === 'paid' ? 'paid' : 'canceled';
    res.redirect(303, c.back);
  });
  return app;
}
`);
put('fake-pay/server.ts', `import { createFakePay } from './app.ts';

const url = 'http://127.0.0.1:4200';
createFakePay(() => url).listen(4200, '127.0.0.1', () => console.log('The fake payment company is running. Every payment is at ' + url + '/checkouts'));
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.', { self: url, pay: 'http://127.0.0.1:4200' }).listen(4000, '127.0.0.1', () => console.log('Running: ' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder has to have data in it. self is our own address, pay is the payment company's
export function createApp(folder: string, { self, pay }: { self: string; pay: string }) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
  });

  // Open a payment and give the page an address to pay at
  app.post('/api/repairs/:id/pay', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    const asked = await fetch(pay + '/checkouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: req.body.price * 100, reference: 'repair-' + repair.id, back: self + '/paid/' + repair.id }),
    });
    const checkout = await asked.json();
    if (!asked.ok) {
      console.error('The payment company refused: ' + checkout.error);
      return res.status(502).json({ error: 'You cannot pay just now. Please ring us' });
    }
    store.update(repair.id, { checkout: checkout.id });
    res.status(201).json({ url: checkout.url });
  });

  // They come back here after paying
  app.get('/paid/:id', (req, res) => {
    store.update(Number(req.params.id), { paid: true });
    res.redirect('/');
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createFakePay } from '../fake-pay/app.ts';
import { createApp } from './app.ts';

type T = { after(fn: () => void): void };

async function listen(t: T, app: (url: string) => RequestListener) {
  const server = createServer().listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  server.on('request', app(url));
  t.after(() => server.close());
  return url;
}

// Each test has its own website and its own fake payment company
async function open(t: T, repair = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const one = { id: 1, who: 'Ana', thing: 'umbrella', price: 25, checkout: null, paid: false, ...repair };
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([one]));
  const pay = await listen(t, (url) => createFakePay(() => url));
  const url = await listen(t, (self) => createApp(folder, { self, pay }));
  const read = async (address: string) => (await fetch(address)).json();
  return {
    url,
    click: (body = {}) => fetch(url + '/api/repairs/1/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    checkouts: () => read(pay + '/checkouts'),
    repair: async () => (await read(url + '/api/repairs'))[0],
    // The customer clicks on the payment page and is sent back
    choose: (id: string, to: string) => fetch(pay + '/pay/' + id, { method: 'POST', body: new URLSearchParams({ to }) }),
  };
}

test('opens a payment for the price given', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.click({ price: 25 })).status, 201);
  const [checkout] = await shop.checkouts();
  assert.equal(checkout.amount, 2500);
});

test('once it is paid, the job says so', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await shop.choose('c1', 'paid');
  assert.equal((await shop.repair()).paid, true);
});
`);
put('public/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Back by Lunch Repairs</title>
</head>
<body>
  <h1>Back by Lunch Repairs</h1>
  <p id="says" role="status"></p>
  <ul id="list"></ul>
  <script type="module">
    async function pay(r) {
      const res = await fetch('/api/repairs/' + r.id + '/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price: r.price }),
      });
      const { url, error } = await res.json();
      if (res.ok) location.href = url;
      else document.querySelector('#says').textContent = error;
    }

    const list = await (await fetch('/api/repairs')).json();
    document.querySelector('#list').replaceChildren(...list.map((r) => {
      const li = document.createElement('li');
      li.append('No. ' + r.id + ', ' + r.who + ', ' + r.thing + ', $' + r.price + ' ');
      if (r.paid) {
        li.append('paid');
      } else {
        const button = document.createElement('button');
        button.textContent = 'Pay';
        button.addEventListener('click', () => pay(r));
        li.append(button);
      }
      return li;
    }));
  </script>
</body>
</html>
`);
change('package.json', '"test":', '"pay": "node fake-pay/server.ts",\n    "test":');
commit('Hana', '2026-09-21', 'Pay for a job', 'Connected to the fake payment company for now. When they come back to /paid, it counts as paid.');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-21.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-21`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. `npm test` should give you 2 green.

You need two terminals, both inside `repair-shop`. In one, type `npm run pay` to start the fake payment company at `http://127.0.0.1:4200`. Open `http://127.0.0.1:4200/checkouts` to see every payment it knows about. Stop it and start it again, and it forgets them all. In the other, type `npm start` and open the address it prints. You'll see three jobs, two of which can be paid.

### Quick checks

1. (Step 1) The page sends an order that says "staff discount, 90% off". Can the server work out the total from that?
2. (Step 2) The button goes grey after one click. Can somebody still be charged twice?
3. (Step 2) Why save the number first, and only then ask for the payment?

### Goals

- Have the server look up the amount itself, and count in whole cents.
- Use a number that's been saved first, so that trying again and clicking twice both count once.
- Ask the payment company whether it's been paid, and don't go by where the customer's browser came back from.

### Leave out

Refunds, invoices, tax, storing card numbers (that's for the payment company, and you never touch them), and what to do when the customer pays and closes the page (that's the next topic).

### References

<https://docs.stripe.com/api/idempotent_requests>
<https://docs.stripe.com/checkout/fulfillment>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number>
<https://nodejs.org/api/crypto.html#cryptorandomuuidoptions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make all three things on the ticket happen, then try one more: have the page say the lamp costs one cent | Four lines: what you did, what you saw, and which lines of code did it |
| 2 | Make a branch called `fix-21-pay-once`. Change how a payment's opened: the amount is the price Gus gave, in cents. Save the number first, then open it | Click twice in a row, and `/checkouts` has only one. The kettle can be paid. Each new test has been red first |
| 3 | Change what happens when they come back: ask whether it's been paid. If they decided not to pay, let them start again next time | Open `/paid/2` directly, and the job doesn't change. All 5 tests are green |
| 4 | Answer Hana's comment, then write three lines on the hole that's still there | You can say how far the grey button gets you, and what happens if the customer pays and closes the page |

### Tutor notes and answer key (for the AI only)

`make-fix-21.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. We only use this fake payment company from start to finish. If I paste a real key or a card number, tell me to stop at once, don't repeat it, and have me go and change it in the real account.

**Step 1**

Leave the code alone for now. Do what the ticket says, one thing at a time, and keep an eye on `/checkouts`.

- Two payments: click "Pay" on the lamp, get to the payment page, go back, and click again. `c1` and `c2` are both $128, and both pages can be paid.
- Can't pay: click "Pay" on the kettle, and the page says to ring. The `npm start` terminal shows that the payment company was sent `1989.9999999999998`.
- Says it's paid, no money: `git restore data` first, then open `http://127.0.0.1:4000/paid/2` directly. The lamp turns to paid, and not a cent came in.
- One cent: open the developer tools and type `await fetch('/api/repairs/2/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"price":0.01}' })` in the Console. Then look at `/checkouts`. The amount is 1.

If I'm stuck: where does the amount come from, and what's it multiplied by? Who do the lines under `/paid` ask? After two clicks, could the payment company tell it was the same one?

Ask before moving on: The old tests were green. Why didn't they stop any of these four?

Listen for: The price in the test is a whole number, and the test sends it honestly. It clicks once, and it only comes back after paying. Everything goes the way it's meant to.

**Step 2**

Write two tests first and see them red. In "it charges the price Gus gave, not what the page says", the test sends 0.01 on purpose. In "two clicks in a row open one payment", use `Promise.all` to click at the same time.

The prices in `data/repairs.json` and in the tests all change to cents. $19.90 is 1990, and it's only divided by 100 when the page shows it. Write the unit beside the type, so the next person doesn't multiply it again.

The number's kept on the job, as `payKey`. If there is one, use it. Only make one up when there isn't. The order is `store.update` first, `fetch` second, and it goes in `Idempotency-Key`. If the job's already been paid, answer 409 straight away.

If I'm stuck: does the page still need to send the price? If the number were kept in a variable, what would happen when the server restarts? Take out the `Idempotency-Key` line, and "two clicks in a row" should go red. Try it, then put it back.

Ask before moving on: Two clicks come at almost the same moment. When the second one arrives, has the number been saved yet?

Listen for: Yes. There's no `await` between looking up the job and saving the number, so it does all of that in one go before the next request gets a turn. With several servers, or a database, the database has to guarantee it, for example with an update that has a condition.

**Step 3**

Coming back is only a sign. The job has a `checkout` saved on it, so go and ask with that.

If the status is `paid` and the amount matches, change the job to paid. If it's `canceled`, clear both the number and `checkout`, so that a new payment can be opened next time. If it's still `open`, leave everything alone.

Asking takes a moment, and the job can change while you wait. Say two windows both ask about `c1`, which was canceled. The first answer clears it, and the customer opens `c2`. Then the second answer comes in and clears again. `c2` is lost, and the next click opens yet another payment. So when an answer arrives, look at the job again first, and only change it if it's still the payment you asked about and not paid yet. There's no `await` between looking and changing. With a database, make it one update with that condition in it. It's the same at the end where a payment gets opened: if that answer is late, only write it down if the number still matches.

If I'm stuck: which address do you ask? If the number isn't cleared, which page do you get when you click pay again after "Not now"? At the end, go through it all in the browser: click pay, pay, come back, and see "paid".

Ask before moving on: The customer hasn't paid yet, and Gus changes the price from $128 to $150. What happens when they click pay again?

Listen for: Same number, different content, so the payment company refuses. It's protecting you. Whoever changes the price has to clear the number too, and it's best to cancel the old page as well. That isn't done here, so put it in the description.

**Step 4**

Play Hana: "If the button goes grey after one click, nobody can click a second time, can they? This business with the number is a bit roundabout."

Going grey is worth doing. The customer can see that the click counted, so do that half. But refresh the page and the button's back. Two tabs have a button each. And if the request arrives and the answer gets lost, all the customer sees is an error, and they'll certainly click again.

The hole that's left: the customer pays on the payment page and closes it before coming back. Nobody opens `/paid`, and the job says it hasn't been paid for ever after. Have me really do it. On the payment page, stop `npm start` before clicking pay, then look at the job.

If I'm stuck: start with the half that's right. Show her the test for two clicks in a row. The payment company knows the money has come in. Is there a way for it to tell us?

Ask before moving on: Say you want to connect a real payment company next. What do you try it with first?

Listen for: Its test mode, with the test card numbers in its own documentation. No real card. Whether to sign up is my decision, and this exercise doesn't need it. Keys go in environment variables, not in the repository and not to an AI.

### Quick check answers (for the AI only)

1. No. Anybody can change what the page sends. The server has to look up for itself whether there's a discount.
2. Yes. A refresh, a second tab, or trying again after the line drops all get round it.
3. The line may drop just as the answer's coming back. If the number wasn't saved, you don't know which one that was, and all you can do is open another.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The type in `src/store.ts`:

```ts
// price is what Gus quoted, in whole cents. payKey is the number for this payment, and only changes if it did not go through
export type Repair = {
  id: number; who: string; thing: string; price: number;
  checkout: string | null; payKey?: string | null; paid: boolean;
};
```

The three prices in `data/repairs.json` are 6000, 12800 and 1990. This is `src/app.ts` from opening the payment to the end. There's one more line at the top, `import { randomUUID } from 'node:crypto';`:

```ts
  // Open a payment and give the page an address to pay at
  app.post('/api/repairs/:id/pay', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: 'There is no such job' });
    if (repair.paid) return res.status(409).json({ error: 'This job has already been paid' });
    // Write the number down first, then open it. Two clicks, or trying again after the line drops, all use this one
    const payKey = repair.payKey ?? randomUUID();
    store.update(repair.id, { payKey });
    const asked = await fetch(pay + '/checkouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': payKey },
      body: JSON.stringify({ amount: repair.price, reference: 'repair-' + repair.id, back: self + '/paid/' + repair.id }),
    });
    const checkout = await asked.json();
    if (!asked.ok) {
      console.error('The payment company refused: ' + checkout.error);
      return res.status(502).json({ error: 'You cannot pay just now. Please ring us' });
    }
    // If this answer is late, the job may have a new number by now. Then don't write it down
    if (store.find(repair.id)?.payKey === payKey) store.update(repair.id, { checkout: checkout.id });
    res.status(201).json({ url: checkout.url });
  });

  // The customer is back. Ask the payment company whether it was paid
  app.get('/paid/:id', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (repair?.checkout && !repair.paid) {
      const checkout = await (await fetch(pay + '/checkouts/' + repair.checkout)).json();
      // While we waited, the job may have moved on to a new payment. Only change it if it's still the one we asked about, and not paid
      const now = store.find(repair.id);
      if (now?.checkout === repair.checkout && !now.paid) {
        if (checkout.status === 'paid' && checkout.amount === now.price) store.update(repair.id, { paid: true });
        if (checkout.status === 'canceled') store.update(repair.id, { payKey: null, checkout: null });
      }
    }
    res.redirect('/');
  });

  return app;
}
```

`public/index.html`: all that's left in `pay` is `fetch('/api/repairs/' + r.id + '/pay', { method: 'POST' })`, and the price is shown with `(r.price / 100).toFixed(2)`.

In `src/app.test.ts`, the price in `open` changes to 1990, and five tests take the place of the two old ones:

```ts
test('it charges the price Gus gave, not what the page says', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 0.01 });
  const [checkout] = await shop.checkouts();
  assert.equal(checkout.amount, 1990);
});

test('two clicks in a row open one payment', async (t) => {
  const shop = await open(t);
  const [a, b] = await Promise.all([shop.click({ price: 19.9 }), shop.click({ price: 19.9 })]);
  assert.equal((await a.json()).url, (await b.json()).url);
  assert.equal((await shop.checkouts()).length, 1);
});

test('once it is paid, the job says so', async (t) => {
  const shop = await open(t);
  await shop.click();
  await shop.choose('c1', 'paid');
  assert.equal((await shop.repair()).paid, true);
  assert.equal((await shop.click()).status, 409);
});

test('opening the return address without paying does not count', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await fetch(shop.url + '/paid/1');
  assert.equal((await shop.repair()).paid, false);
});

test('after not paying, they can start again next time', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await shop.choose('c1', 'canceled');
  assert.equal((await shop.repair()).paid, false);
  await shop.click({ price: 25 });
  assert.deepEqual((await shop.checkouts()).map((c: { status: string }) => c.status), ['canceled', 'open']);
});
```

To Hana: "I'll add the grey button. It's reassuring to see that the click counted. The number has to stay as well. Refresh and the button's back, or the request arrives and the answer gets lost, and they're bound to click again. Take out the `Idempotency-Key` line and run the tests, and 'two clicks in a row' goes red. There's one hole I haven't filled this time. If they pay and close the page, we don't find out. I'll open another ticket."

### Common mistakes (for the AI only)

- Only putting `Math.round` around the `* 100`, with the price still coming from the page.
- Making up a new number on every click, which is the same as not having one.
- Saving the number after the charge.
- Checking in `/paid` only that there's a `checkout`, and not asking for its status.
- Not clearing the number when the customer decides not to pay, so they can never pay again.
- Changing the job on a late answer without checking whether it's moved on, which wipes out the new payment.
- Writing a real key into the code, or trying it with your own card.

### Explain it back

1. Take a minute to tell Gus why people used to be charged twice, and why they aren't now.
2. How do you make sure a customer isn't charged twice?

For the AI only: Every click used to tell the payment company "here's a new one". Now each job gets a number first, and clicking again gives the same number, so they know it's the same payment. The price is only ever the one Gus gave. It can all be said without "idempotent". For the second: save an idempotency key for each payment attempt before calling the payment company, and send the same key on every retry, so it gives back the first result and doesn't charge again. The amount comes from your own database in cents, never from the browser. An order is only marked as paid after checking with the payment company, not because the customer landed on a success page.

### Next

The customer pays, and then their phone goes flat. The money's in, and the job still says it hasn't been paid. Somebody has to come and tell you.
