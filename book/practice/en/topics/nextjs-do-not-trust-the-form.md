---
name: Forms and server actions: don't trust what comes in
line: The tickets are $24. Somebody bought eight of them at a dollar each.
need: Having written React forms, knowing what a server component is, and making branches and commits in Git
time: 60 min
out: A ticket form that can't be fooled, and four new tests
where: alley-cinema
checked: 2026-12-31
---
## Explanation

The fruit shop has a scale you work yourself.

You put your apples on, press the picture of an apple, and a sticker comes out. You put it on the bag.

Somebody puts cherries on, and presses the picture of a potato.

At the counter the woman picks up the bag. She looks at the sticker, and she looks at the bag. She doesn’t say a word. She weighs it again.

### The customer put the sticker on

A form on a web page is a scale you’ve handed to the customer as well. Next to the box it says “three per person”, and if you type four it won’t let you go on. But the whole page is on the customer’s own computer. They can change it, or they can leave your page out of it, write a form of their own and send that in.

The message still does some good. Somebody who’s typed a nought too many finds out on the spot. It’s like the notice by the scale that says “Check you’ve pressed the right one”. It works on people who weren’t looking. It doesn’t work on people who were.

What counts is what happens at the counter. Never mind the sticker, she weighs it herself. What you’d like to buy is something only you know, so she has to ask. What it weighs and what it costs, she doesn’t need you for.

### Where the counter is

To make a form you used to write an address on the server and then a bit of `fetch`, and get the names to match at both ends.

In Next.js you can write a function in a file with `'use server'` at the top, and give it straight to the form: `<form action={buy}>`. It looks as if the page is calling a function of your own. This is called a **server action**.

It only looks like that. When the site’s built, all that’s left in the page is a number. Pressing the button still sends a request to the server, and your page isn’t the only thing in the world that can send one. So the first line of that function is standing behind the counter, the same as the first line at any other address.

### The last watermelon

There’s one watermelon left.

Two people reach for it and both ask, “Are there any more?” The boy stacking the shelves has a look and says yes. He says it to both of them.

```js
let melons = 1;
const pause = () => new Promise((done) => setTimeout(done, 10));

const lookThenWait = async (who) => {
  if (melons < 1) return who + ' missed out';
  await pause();
  melons -= 1;
  return who + ' got one';
};
const inOneGo = async (who) => {
  if (melons < 1) return who + ' missed out';
  melons -= 1;
  await pause();
  return who + ' got one';
};

console.log((await Promise.all([lookThenWait('Ana'), lookThenWait('Ben')])).join(', ') + '. Left:', melons);
melons = 1;
console.log((await Promise.all([inOneGo('Ana'), inOneGo('Ben')])).join(', ') + '. Left:', melons);
```

It prints:

```text
Ana got one, Ben got one. Left: -1
Ana got one, Ben missed out. Left: 0
```

There can’t be a gap between seeing whether there’s enough and taking it. Leave one, and somebody walks into it. One `await` is a gap.

### Say it like a person

If it can’t be done, say why. “Something went wrong” is no help. “There’s only half a watermelon left” and they know they could have the half.

Don’t wipe out the name they’ve typed, either. When you’ve queued for ten minutes and they tell you to weigh something again, nobody wheels your trolley away while you’re doing it.

And if it did go through, the page can’t go on showing the old number. You’ve just carried one off, you look back, and the sign says there are as many as before. You’d start to wonder whether you’d bought anything. So when the action’s finished, have the page look again.

## Topic · Forms and server actions: don't trust what comes in

### Before we start

1. When you've made forms before, how did the data get to the back end?
2. Have you done an earlier topic in this list, and is the `alley-cinema` folder still there?
3. Are you on Mac or Windows?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the film and the people are made up, and no real money changes hands. Twelve seats are on sale tonight at $24 each. Today's ticket:

```text
CIN-13  Somebody bought a ticket for a dollar

Tess (front desk): Mr Lee came in with a screenshot of eight tickets and
says he paid eight dollars for the lot.
There's one that's even odder. Somebody bought minus three, so now we owe
them seventy-two dollars.
And last night there were twelve seats and fifteen people turned up. All of
them had “Bought” on their phones.

Jay: The form says eight at most, and it says you have to fill everything
in. I tried it myself. If you get it wrong it won't even send.

Done means:
- the price is ours to decide
- a wrong number or a missing name gets a clear answer, and what's been
  typed stays there
- twelve seats means twelve at the most, however many people come at once
- after a sale, the number of seats left on the page changes too
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-13.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-13';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\nNothing was changed');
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-cinema')) stop('The alley-cinema here is not the project for this list');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. Go in and carry on: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-cinema has changes that are not committed. Commit them first, or put them back with git restore:\n' + left);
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
  const time = date + 'T17:40:00+11:00';
  const email = { Jay: 'jay', Tess: 'tess' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
.next/
next-env.d.ts
*.tsbuildinfo
.env
data/
`);
put('README.md', `# alley-cinema

The website of The Alley, a small cinema. One screen, sixty seats.

- \`npm install\`, then \`npm run dev\`, and open http://localhost:3000 in a browser
- \`npm test\` runs \`npm run build\` first, then starts the built site and asks it things. Allow ten-odd seconds
`);
put('package.json', JSON.stringify({
  name: 'alley-cinema', private: true, type: 'module',
  scripts: { dev: 'next dev', build: 'next build', start: 'next start', test: 'next build && node --test "test/*.test.ts"' },
  dependencies: { next: '^16.4.6', react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: { '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0', typescript: '^6.0.3' },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, esModuleInterop: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'react-jsx', incremental: true,
    allowImportingTsExtensions: true, allowJs: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] },
  },
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
put('next.config.ts', `import type { NextConfig } from 'next';

const config: NextConfig = {
  // Anything not marked is made fresh every time. What should be cached has to say so
  cacheComponents: true,
  // Goes with the setting above. Without it there is a constant reminder
  partialPrefetching: true,
  // When an AI tool starts npm run dev, do not write an AGENTS.md of its own
  agentRules: false,
};
export default config;
`);
put('app/layout.tsx', `import type { ReactNode } from 'react';

export const metadata = { title: 'The Alley' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU">
      <body style={{ fontFamily: 'system-ui', maxWidth: 640, margin: '2rem auto', padding: '0 1rem', lineHeight: 1.7 }}>{children}</body>
    </html>
  );
}
`);
put('test/site.ts', `import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// Start the built site on a free port, and stop it when the tests are done
export async function openSite(env: Record<string, string> = {}) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address() as { port: number };
  probe.close();
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore', env: { ...process.env, ...env } });
  child.unref();
  process.on('exit', () => { child.kill(); });
  const url = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(url).then(() => true, () => false)) return url;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('The site did not start');
}
`);

put('test/form.ts', `// No browser and no scripts from the page. Send it in the way the plainest form would
const unquote = (text: string) => text.replaceAll('&quot;', '"').replaceAll('&amp;', '&');
type Who = { cookie?: string; sendAs?: string };

// cookie is who opened the page and sendAs is who sent the form. Leave sendAs out and they are the same person
export async function post(url: string, fields: Record<string, string>, { cookie = '', sendAs = cookie }: Who = {}) {
  const page = await (await fetch(url, { headers: { Cookie: cookie } })).text();
  const html = /<form[\\s\\S]*?<\\/form>/.exec(page)?.[0] ?? '';
  const form = new FormData();
  for (const [input] of html.matchAll(/<input[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(input)?.[1];
    if (name) form.set(unquote(name), unquote(/value="([^"]*)"/.exec(input)?.[1] ?? ''));
  }
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return fetch(url, { method: 'POST', body: form, redirect: 'manual', headers: { Origin: new URL(url).origin, Cookie: sendAs } });
}

// The server's answer comes back with the page, tucked inside a script
export async function submit(url: string, fields: Record<string, string>, who: Who = {}) {
  const found = /push\\(\\[2,([\\s\\S]*?)\\]\\)<\\/script>/.exec(await (await post(url, fields, who)).text());
  return found ? JSON.parse(found[1])[0] : null;
}
`);

put('lib/tickets.ts', `import 'server-only';
import { readFile, writeFile } from 'node:fs/promises';

export type Ticket = { name: string; count: number; paid: number };

const file = () => process.env.TICKETS_FILE ?? 'data/tickets.json';

// Twelve seats are on sale tonight. What is sold goes in a file
export const seats = 12;

export async function sold(): Promise<Ticket[]> {
  return JSON.parse(await readFile(/* turbopackIgnore: true */ file(), 'utf8').catch(() => '[]'));
}

export async function save(ticket: Ticket) {
  const all = await sold();
  await writeFile(file(), JSON.stringify([...all, ticket], null, 2) + '\\n');
}
`);
put('app/actions.ts', `'use server';

import { save } from '@/lib/tickets';

export async function buy(_before: string, form: FormData) {
  const name = String(form.get('name'));
  const count = Number(form.get('count'));
  const paid = Number(form.get('price')) * count;
  await save({ name, count, paid });
  return 'Bought ' + count + (count === 1 ? ' ticket' : ' tickets') + ' for $' + paid;
}
`);
put('app/buy-form.tsx', `'use client';

import { useActionState } from 'react';
import { buy } from './actions';

export function BuyForm({ price }: { price: number }) {
  const [says, action] = useActionState(buy, '');
  return (
    <form action={action}>
      <input type="hidden" name="price" value={price} />
      <p><label>Your name <input name="name" required /></label></p>
      <p><label>How many <input name="count" type="number" min={1} max={8} required defaultValue={1} /></label></p>
      <p><button>Buy</button></p>
      <p role="status">{says}</p>
    </form>
  );
}
`);
put('app/page.tsx', `import { connection } from 'next/server';
import { Suspense } from 'react';
import { seats, sold } from '@/lib/tickets';
import { BuyForm } from './buy-form';

async function Left() {
  await connection();
  const gone = (await sold()).reduce((sum, ticket) => sum + ticket.count, 0);
  return <p>{seats - gone} seats left</p>;
}

export default function Home() {
  return (
    <main>
      <h1>On tonight: The Borrowed Umbrella</h1>
      <Suspense fallback={<p>Counting the seats…</p>}><Left /></Suspense>
      <p>$24 each, eight at most at a time.</p>
      <BuyForm price={24} />
    </main>
  );
}
`);
put('scripts/cheat.mjs', `// Skip the page and send the form straight in, with anything you like on it:
//   npm run cheat -- "Mr Lee" 8 1      name, how many, price each
import { submit } from '../test/form.ts';

const [name = 'Mr Lee', count = '8', price = '1'] = process.argv.slice(2);
const answer = await submit('http://localhost:3000', { name, count, price });
console.log(typeof answer === 'string' ? answer : (answer?.says ?? 'the website said nothing'));
const page = (await (await fetch('http://localhost:3000')).text()).replaceAll('<!-- -->', '');
console.log(/-?[\\d.]+ seats left/.exec(page)?.[0] ?? 'no sign of how many seats are left');
`);
change('package.json', '"test":', '"cheat": "node scripts/cheat.mjs",\n    "test":');
put('test/buy.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, beforeEach, test } from 'node:test';
import { submit } from './form.ts';
import { openSite } from './site.ts';

const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'tickets.json');
const tickets = (): { name: string; count: number; paid: number }[] => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);

let url = '';
before(async () => { url = await openSite({ TICKETS_FILE: file }); });
beforeEach(() => rmSync(file, { force: true }));

test('buy two, be told so, and $48 is written down', async () => {
  assert.match(JSON.stringify(await submit(url, { name: 'Sam', count: '2' })), /Bought/);
  assert.deepEqual(tickets(), [{ name: 'Sam', count: 2, paid: 48 }]);
});
`);
commit('Jay', '2026-12-08', 'Tickets can be bought online');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/tickets.json'), '[]\n');
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-13.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-13`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 1 test, green.

Run `npm run build`, then `npm start`, leave it running and open http://localhost:3000 . In a second terminal, also in `alley-cinema`, you can skip the page and send the form straight in:

```text
npm run cheat -- "Mr Lee" 8 1      name, how many, price each
```

Tickets that have been sold are in `data/tickets.json`. To start over, change what's in it to `[]`. This little tool is only for the practice site on your own computer. Don't try it on anybody else's.

### Quick checks

1. (Step 1) The form says `max={8}`. How can somebody still buy a hundred?
2. (Step 2) The price is in an `<input>` with `type="hidden"`, so visitors can't see it. What's still wrong with that?
3. (Step 3) It checks there are enough, and then writes the sale down. Why did it still sell too many?

### Goals

- Explain that a server action is a request, and anybody can send it.
- On the server, look up the price again, check the number, say clearly what's wrong, and lose nothing that's been typed.
- Don't oversell when people come at the same moment, and have the number on the page follow.

### Leave out

Signing in (that's the next topic), taking real payments, somebody sending the same order twice, how to do it in a database (see “Transactions: all of it or none of it”), writing the checks with Zod, and forms that work with scripts turned off.

### References

- [Next.js: forms](https://nextjs.org/docs/app/guides/forms)
- [Next.js: server actions](https://nextjs.org/docs/app/guides/server-actions)
- [Next.js: data security](https://nextjs.org/docs/app/guides/data-security)
- [refresh](https://nextjs.org/docs/app/api-reference/functions/refresh)
- [React: useActionState](https://react.dev/reference/react/useActionState)

This topic was written with Next.js 16. Once it's installed, the documentation for exactly that version is in `node_modules/next/dist/docs`. When you're not sure, look there first.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With the site running, buy two tickets on the page. Then use `cheat` to make the three odd things in the ticket happen, and look at `data/tickets.json` | You've done all three, and can say which line let each one through |
| 2 | Make a branch, `fix-13`. Write three tests, then change the action and the form: look the price up, check the number and the name first, and keep what's been typed | Three tests go from red to green. When `cheat` tries eight tickets at a dollar, $192 is written down |
| 3 | Write one more test, with ten people each buying two at the same moment. Put “are there enough” and “write it down” in one function with no gap in it | Six people get tickets, four are told there are 0 seats left, and all 5 tests are green |
| 4 | Have the number at the top follow a sale, and walk through it on the page. Write the merge note and answer Jay's comment | Buy eight on the page and twelve turns into four without a refresh |

### Tutor notes and answer key (for the AI only)

`make-cin-13.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Jay's right: with his page, you can't send it. But nobody said you had to use his page.

The three odd things, in this order and starting from an empty `[]`: `cheat -- "Mr Lee" 8 1` pays $8. `cheat -- "Mr Lee" -3 24` pays $-72. After `cheat -- "Mr Lee" 100 24`, there are -93 seats left.

Then have me try it in the browser too. Find the hidden `input` in developer tools, change the 24 to 1, and buy one.

If I'm stuck: in `actions.ts`, where does `price` come from? What's `Number('')`? After you've bought something on the page, has the number of seats left changed?

Ask before moving on: If we gave that function in `actions.ts` a different name, would people be unable to find it?

Listen for: They'd find it. Open the page and the number's right there in the form. They only have to send it back.

**Step 2**

A visitor needs to tell us two things, their name and how many. We get everything else from our own side.

The tests use `submit` from `test/form.ts`. It sends the form in the plainest way there is, and gives back what the action said.

Be sure to cover: the action used to answer with a sentence. Now it answers with an object: `says` is the sentence, and `name` and `count` are what the visitor just typed. The form puts them back with `defaultValue`. After a sale, they're cleared.

Check the number with `/^[1-8]$/` against the whole string. That stops `0`, `-3`, `1.5`, `9`, nothing at all and “two” in one go. Turning it into a `Number` and comparing works too, but remember decimals and `NaN`.

Leave `required` and `max` on the form, so anybody who slips finds out straight away.

If I'm stuck: keep the price in `lib/tickets.ts`, and have both the page and the action take it from there. The whole hidden line can go. A `'use server'` file can only export async functions, though types are all right.

Ask before moving on: Later there'll be student tickets. Should the form tell us the price then?

Listen for: Let them say “student ticket”. Don't let them say how much. They choose the kind, we look up what that kind costs, and at the door somebody looks at their student card.

**Step 3**

Write the test first. Ten people arrive at the same moment and want two each. Exactly six should get them.

On the old code all ten see “Bought”, and there are often fewer than ten lines in the file. Everybody read it at once and wrote it at once, and the later ones covered up the earlier ones.

Be sure to cover: read the file, do the sum, write the file. Put all three in one ordinary function, `sell`, with `readFileSync` and `writeFileSync`, and no `await` anywhere in it. Node does one thing at a time. If it doesn't pause, nobody can get in between.

That only holds for one server with one process. A real site keeps this in a database, and uses an update with a condition on it, or a transaction, so that the database makes sure. Have me say so myself.

If I'm stuck: put a circle round every `await`. Each one is an open door. When there aren't enough, say how many are left. Put an `await` in the middle on purpose, watch the test go red, then take it out.

Ask before moving on: The page says four seats left, somebody buys four, and they're told there aren't enough. Is that a bug?

Listen for: No. The page was right when they opened it, and somebody bought them while they were filling in the form. That's why it should say how many there are now, and not just that it failed.

**Step 4**

Buy eight on the page. It says so, and above it there are still twelve seats left. The action only answered with a sentence, and the rest of the page doesn't redraw itself.

Be sure to cover: call `refresh()` in the action. It comes from `next/cache`. The new page arrives together with the answer, with no second request. Call it when nothing was sold as well, because that's very likely when the number changed.

If the seats were being kept, the way the film was in the last topic, it would be `updateTag` instead.

While it's waiting, the button can't be pressed. That's the third thing `useActionState` gives you. It's for people with quick fingers. When real money's involved, the server still has to guard against the same order twice.

Play Jay and leave this comment: “So we can take `required` and `max` off the form now, can't we? The server checks all of it, and if it's written twice the two will end up different.”

Be sure to cover: he's half right. Written twice, they can end up different. If it becomes six at most one day, there are two places to change. But without them, everybody who slips has to wait for a round trip to find out. Keep them, and keep the number eight in one place that both sides use.

Ask before moving on: Tess still has those odd tickets that were already sold. What about them?

Listen for: Code can't fix that. Make her a list: which ones, what was paid, how much is missing. She and the owner decide whether to honour them. As for the night with fifteen people, somebody has to work out where the other three are going to sit.

### Quick check answers (for the AI only)

1. The browser was checking that for you. Send the request without the page and nobody's checking.
2. Not being able to see it doesn't mean you can't change it. It's in the page, and whatever comes back is what gets used.
3. There were enough when it looked. By the time it wrote, others had written first. With a gap in the middle, the look doesn't count.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `lib/tickets.ts`:

```ts
import 'server-only';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export type Ticket = { name: string; count: number; paid: number };

const file = () => process.env.TICKETS_FILE ?? 'data/tickets.json';

// Twelve seats are on sale tonight at $24 each. What is sold goes in a file
const seats = 12;
export const price = 24;

const sold = (): Ticket[] => (existsSync(/* turbopackIgnore: true */ file()) ? JSON.parse(readFileSync(/* turbopackIgnore: true */ file(), 'utf8')) : []);

export const left = () => seats - sold().reduce((sum, ticket) => sum + ticket.count, 0);

// Checking there are enough and writing it down, with no pause in between for anyone to slip into
export function sell(name: string, count: number): Ticket | null {
  if (count > left()) return null;
  const ticket = { name, count, paid: price * count };
  writeFileSync(file(), JSON.stringify([...sold(), ticket], null, 2) + '\n');
  return ticket;
}
```

`app/actions.ts`:

```ts
'use server';

import { refresh } from 'next/cache';
import { left, sell } from '@/lib/tickets';

export type Answer = { says: string; name: string; count: string };

export async function buy(_before: Answer, form: FormData): Promise<Answer> {
  const name = String(form.get('name') ?? '').trim();
  const count = String(form.get('count') ?? '');
  const no = (says: string) => ({ says, name, count });

  if (!name || name.length > 20) return no('What should we call you? Between 1 and 20 characters');
  if (!/^[1-8]$/.test(count)) return no('You can buy one to eight tickets at a time');

  const ticket = sell(name, Number(count));
  // Whether it sold or not, the number of seats may have changed, so have the page look again
  refresh();
  if (!ticket) return no('Not enough. There are ' + left() + ' seats left now');
  return { says: 'Bought ' + ticket.count + (ticket.count === 1 ? ' ticket' : ' tickets') + ' for $' + ticket.paid, name: '', count: '1' };
}
```

`app/buy-form.tsx`:

```tsx
'use client';

import { useActionState } from 'react';
import { buy } from './actions';

export function BuyForm() {
  const [answer, action, waiting] = useActionState(buy, { says: '', name: '', count: '1' });
  return (
    <form action={action}>
      <p><label>Your name <input name="name" required maxLength={20} defaultValue={answer.name} /></label></p>
      <p><label>How many <input name="count" type="number" min={1} max={8} required defaultValue={answer.count} /></label></p>
      <p><button disabled={waiting}>{waiting ? 'Buying…' : 'Buy'}</button></p>
      <p role="status">{answer.says}</p>
    </form>
  );
}
```

`app/page.tsx`:

```tsx
import { connection } from 'next/server';
import { Suspense } from 'react';
import { left, price } from '@/lib/tickets';
import { BuyForm } from './buy-form';

async function Left() {
  await connection();
  return <p>{left()} seats left</p>;
}

export default function Home() {
  return (
    <main>
      <h1>On tonight: The Borrowed Umbrella</h1>
      <Suspense fallback={<p>Counting the seats…</p>}><Left /></Suspense>
      <p>${price} each, eight at most at a time.</p>
      <BuyForm />
    </main>
  );
}
```

At the end of `test/buy.test.ts`:

```ts
test('we set the price, whatever the form says', async () => {
  await submit(url, { name: 'Mr Lee', count: '8', price: '1' });
  assert.deepEqual(tickets().map((ticket) => ticket.paid), [192]);
});

test('a wrong number or an empty name gets a clear answer and no ticket', async () => {
  for (const count of ['0', '-3', '1.5', '9', '100', '', 'two']) {
    const answer = await submit(url, { name: 'Sam', count });
    assert.match(answer?.says ?? '', /one to eight/, 'it was ' + count);
  }
  assert.match((await submit(url, { name: '  ', count: '2' }))?.says ?? '', /call you/);
  assert.deepEqual(tickets(), []);
});

test('after a mistake, what you typed is still there', async () => {
  const answer = await submit(url, { name: 'Mrs Rossi', count: '9' });
  assert.deepEqual([answer?.name, answer?.count], ['Mrs Rossi', '9']);
});

test('ten people buy two at once, and twelve seats go to only six of them', async () => {
  const answers = await Promise.all(Array.from({ length: 10 }, (_, i) => submit(url, { name: 'Visitor ' + i, count: '2' })));
  assert.equal(answers.filter((answer) => JSON.stringify(answer).includes('Bought')).length, 6);
  assert.equal(tickets().length, 6);
});
```

The answer to Jay: “You're right that the two could end up different. I've made a ticket to keep ‘eight at most’ in one place. But the two on the form stay for now, so people find out about a slip straight away and don't have to wait for the server. The lines on the server are for people who aren't using our page.”

### Common mistakes (for the AI only)

- Still taking the price from the form and adding a check that it's 24. Not taking it at all is simpler.
- Stopping anything over eight, and forgetting zero, minus numbers and decimals.
- Throwing an error when something's wrong. The whole page turns into an error, and everything that was typed is gone.
- In the action, an `await` to count and then another `await` to write.
- Using `window.location.reload()` after a sale. The “Bought” goes with it.

### Explain it back

1. Take a minute and tell Tess: how did somebody get a ticket for a dollar, and why can't they now?
2. In your own words: is a server action safe with whatever the form sends?

For the AI only:

1. The price used to be written on the slip in the visitor's hand. He changed it to a dollar and we charged what it said. Now the slip only has a name and a number on it. We look the price up ourselves, and we count the seats ourselves. It can be explained without the words “server action”.
2. No. It looks like a function in your own code, but it's an address that anyone can send anything to. So only take what's the visitor's to decide, look the price up, check the rest, and count and write in one step so two people can't get the same seat. The limits on the form help people who slip. They don't protect the server.

### Next

Mr Lee would like to see the tickets he's bought. He changes the 2 at the end of the address to a 3, and Mrs Rossi's comes up.
