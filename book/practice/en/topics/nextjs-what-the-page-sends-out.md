---
name: What the page sends out: which code runs on the server
line: The distributor's cut was there for any visitor to read in the page source.
need: Having written React components, used useState and props, and made branches and commits in Git
time: 50 min
out: A page that only sends what it should, and two tests that go through the parcel for you
where: alley-cinema
checked: 2026-12-31
---
## Explanation

A friend’s turning forty in Perth, and you’re putting together a box to post.

The cake you bake at home, slice, and put in whole. She opens the lid and eats it. She doesn’t need an oven, and she doesn’t need the recipe.

Balloons are another matter. You can’t post a balloon that’s been blown up. You send it flat, with a little pump, and she does the blowing up at her end.

### Cake and balloons

A web page gets posted the same way.

Some of it can be finished on the server: the title of a film, what it’s about, a list of prices. What goes out is the result, and the work stays at home. In Next.js, a component in the `app` folder is this kind unless you say otherwise. It’s called a **server component**.

Some of it only comes to life once it’s in the other person’s hands: click and the number goes up, tap and a panel opens. For those you have to send the code, pump and all. That’s what the line `'use client'` at the top of a file means, and it makes a **client component**.

The name’s a bit misleading. `'use client'` doesn’t mean “only runs in the browser”. Before you post the box, you blow one balloon up at home, take a photo, and lay the photo on top. She sees that the second she opens the lid, and gets to work with the pump after. The server also runs a client component once, to put its first look into the page. Then the browser runs it again, and only after that do the buttons work.

So what the line really says is: **this file gets posted.**

### Posting a bit too much

It’s a big box and you’re tired, so you put your arm along the kitchen bench and sweep the lot in.

Auntie Carmel’s recipe card goes in as well. On the back, underlined twice, it says: only half the sugar, and don’t tell anyone.

Writing `'use client'` on a big file is that sweep of the arm. Whatever the file imports gets into the box too. There’s another way in that’s easier to miss. When a server component hands a whole object to a client component, everything in the object is written into the page and sent, used or not.

```js
const cake = { name: 'lemon cake', slices: 8, secret: 'only half the sugar' };
console.log(JSON.stringify(cake));

const { name, slices } = cake;
console.log(JSON.stringify({ name, slices }));
```

It prints:

```text
{"name":"lemon cake","slices":8,"secret":"only half the sugar"}
{"name":"lemon cake","slices":8}
```

She may never dig down to the bottom of the box. The card’s still in there. Whatever isn’t showing on a web page can be read with View Page Source.

### Only post the pump

So pack it in two lots. The whole spread gets made at home, and the few balloons go in a small bag of their own.

Most pages only have one or two places that move. Put `'use client'` on the small files for those, and leave the rest alone. Pick out what you hand them, one thing at a time. If they need a name, give them the name. If they need a price, give them the price.

What about a description that folds away? The only part that moves is the switch. The server can write the description and slip it in as `children`. The switch opens and shuts, and never needs to know what’s inside.

### A label on the card

You could stick a label on the recipe card: not to leave the house.

Write `import 'server-only'` at the top of a file, and if anyone ever imports it into a client component, the build stops and tells you which file did it.

The label’s only on the card, though. If you copy “only half the sugar” into the birthday wishes, no label is going to stop you. So open the box and have a look before you tape it up.

She rang when it arrived. Beautiful cake, she said. Not very sweet, is it?

## Topic · What the page sends out: which code runs on the server

### Before we start

1. Have you used Next.js? It's fine if you haven't, as long as you can write a React component.
2. Have you seen `'use client'` before? What do you think it means? Just say. It doesn't have to be right.
3. Are you on Mac or Windows?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the film and the people are made up. Jay wrote the first version, and it only has one page: what's on tonight, and a way to work out what a few tickets cost. Today's ticket:

```text
CIN-04  Visitors can see things they shouldn't

Tess (front desk): Someone came in last night to book the whole place, and
the first thing they said was “I know you'll go down to fifteen dollars”.
They said it's written on the web page. I've looked everywhere and I can't
find it. They knew what the distributor takes, too.

Done means:
- however hard they dig, visitors can't find our split with the distributor
  or our lowest price
- the page looks the same, and both the buttons and the sums still work
- if somebody puts it back in, something stops them
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-04.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-04';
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

put('lib/film.ts', `export type Film = { title: string; minutes: number; about: string; deal: string };

export const tonight: Film = {
  title: 'The Borrowed Umbrella',
  minutes: 96,
  about: 'An umbrella is borrowed up and down one street until it gets back to the first person. It isn’t raining that day.',
  deal: 'The distributor takes forty-six per cent. We can change films after 12 January',
};
`);
put('lib/prices.ts', `// ask is the price on the wall. least is how low we go when someone books the whole place. That is for the front desk only
export const prices = {
  weekday: { name: 'Weekday', ask: 24, least: 15 },
  weekend: { name: 'Weekend', ask: 30, least: 19 },
};
export type Day = keyof typeof prices;
`);
put('app/page.tsx', `import { tonight } from '@/lib/film';
import { FilmView } from './film-view';

export default function Home() {
  console.log('page.tsx is running');
  return <FilmView film={tonight} />;
}
`);
put('app/film-view.tsx', `'use client';

import { useState } from 'react';
import type { Film } from '@/lib/film';
import { type Day, prices } from '@/lib/prices';

export function FilmView({ film }: { film: Film }) {
  const [day, setDay] = useState<Day>('weekday');
  const [count, setCount] = useState(1);
  const [open, setOpen] = useState(false);
  console.log('film-view.tsx is running');

  return (
    <main>
      <h1>On tonight: {film.title}</h1>
      <p>{film.minutes} minutes</p>
      <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'What’s it about?'}</button>
      {open && <p>{film.about}</p>}
      <h2>Work it out</h2>
      <p>
        {(Object.keys(prices) as Day[]).map((d) => (
          <label key={d}><input type="radio" name="day" checked={d === day} onChange={() => setDay(d)} />{prices[d].name} </label>
        ))}
      </p>
      <p>
        <button onClick={() => setCount(Math.max(1, count - 1))}>One fewer</button> {count} {count === 1 ? 'ticket' : 'tickets'} <button onClick={() => setCount(count + 1)}>One more</button>
      </p>
      <p>Total: $<output>{prices[day].ask * count}</output></p>
      <h2>Getting here</h2>
      <p>In at the back gate of the market and right at the second streetlight. The stairs are narrow, so take your time.</p>
    </main>
  );
}
`);
put('test/tonight.test.ts', `import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

let url = '';
before(async () => { url = await openSite(); });

test('tonight’s page has the title and the running time', async () => {
  const html = await (await fetch(url)).text();
  assert.match(html, /The Borrowed Umbrella/);
  assert.match(html, /96/);
});
`);
commit('Jay', '2026-11-24', 'What’s on tonight, and work out what it costs');
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-04.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-04`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 1 test, green.

While you're changing code, use `npm run dev` and open http://localhost:3000 . To see what really gets sent, stop that, run `npm run build` and then `npm start`. The address is the same.

### Quick checks

1. (Step 1) Does a component with `'use client'` still run on the server?
2. (Step 1) `film.deal` isn't shown anywhere on the page. So where did the visitor see it?
3. (Step 4) What can `import 'server-only'` stop, and what can't it?

### Goals

- Point at any component and say where it runs, and whether its code goes to the browser.
- Shrink `'use client'` down to the parts that move, and pick out what you hand them one thing at a time.
- Use tests and `server-only` to keep anything private from being sent.

### Leave out

Where the data comes from and how long to keep it (that's the next topic), forms, who can see what after signing in, making the scripts smaller, and `'use server'`.

### References

- [Next.js: server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js: the line between the two](https://nextjs.org/docs/app/guides/server-and-client-boundary)
- [Next.js: data security](https://nextjs.org/docs/app/guides/data-security)
- [React: use client](https://react.dev/reference/rsc/use-client)

This topic was written with Next.js 16. Once it's installed, the documentation for exactly that version is in `node_modules/next/dist/docs`. When you're not sure, look there first. Don't go by memory.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build it, start it, and find the two private things in the page source and the scripts. Then see where each of the two `console.log` lines turns up | You can say which way each of them got out |
| 2 | Make a branch, `fix-04`. Write two tests that fetch everything a visitor can get and check that neither thing is in it | On the old code both new tests are red and the old one is green |
| 3 | Take `film-view.tsx` apart. What moves becomes two small client components, and the rest goes back to `page.tsx` | All 3 tests are green, and the page and its buttons are the same as before |
| 4 | Put `server-only` on both files in `lib`, and import one on purpose to see it stopped. Write the merge note and answer Jay's comment | With the import in, the build fails. With it taken out again, all 3 tests are green |

### Tutor notes and answer key (for the AI only)

`make-cin-04.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Tess couldn't find it because she was looking at the page. We're going to look at what gets sent.

The first one: open the page, right-click, View Page Source, and search for “forty-six”. The whole `film` object is in a `<script>` near the bottom. That one was **handed over**: `page.tsx` gives the entire object to a client component as `film`.

The second one: searching the source for `least` finds nothing. Open the Network panel in developer tools, reload, and search all the scripts for `least:15` (in Chrome that's Command+Option+F on a Mac and Ctrl+Shift+F on Windows). It's in one of the built scripts. That one was **imported**: `film-view.tsx` imports `lib/prices.ts`.

For the two `console.log` lines, use `npm run dev`. The terminal has both. In the browser console, the browser printed the `film-view.tsx` one itself. The `page.tsx` one has a small grey label in front of it: in development, Next.js copies what the server says over to you. The browser didn't run it. Look again with `npm start`, and only `film-view.tsx` is left in the browser.

If I'm stuck: search for the film's title first, and count how many times it's in the source. What does the first line of `film-view.tsx` say, and what does the file import? Before you press “What's it about?”, is the description in the source?

Ask before moving on: Would it help to delete `{film.deal}` from the page?

Listen for: It was never on the page. As long as the whole object is handed over, it's in there.

**Step 2**

Write the tests first, so nobody has to check by eye afterwards. A visitor can get three things: the page, the data that's fetched when they follow a link to it, and every script it uses.

Be sure to cover: you can get that data by sending `RSC: 1` with the request. The scripts' addresses are in the first two, all under `/_next/static/`. Fetch them one by one, join everything into one long string, and look for the words that shouldn't be there.

Have me use `assert.ok(!all.includes(…), 'a sentence')` and not `doesNotMatch`, which prints the entire page on the screen when it's red.

The second test should also look for something that should be there, such as “Weekday”. Otherwise, if that whole part disappears one day, the test stays green.

Ask before moving on: Why not just count how many files say `'use client'`?

Listen for: That counts how it's written. What matters to visitors is what they get, and if it leaks some other way the count won't show it.

**Step 3**

Go down the page and ask of each part: does it move? The title, the running time and the directions don't. Only two things do: opening the description, and the sums.

`more.tsx` only opens and shuts. The description goes in as `children` and is still written in `page.tsx`.

`calculator.tsx` stops importing `lib/prices.ts` and takes `days` instead. Each day has a name and a price and nothing else, picked out in `page.tsx` before it's handed over.

If I'm stuck: move the whole lot back to `page.tsx` first and read the errors. The lines it complains about are the parts that move. You can't hand a function over, so what a button does is written inside the client component itself. Which of the two things is the red test talking about?

When it's done, click through it with `npm run dev`. Two tickets at the weekend should be $60.

Have me look at how much smaller the scripts are. On a page this small it's a few hundred bytes, next to nothing. So the reason this time is not sending what shouldn't go, and not speed. On a big page both count.

Ask before moving on: While the description is folded away, is it still in what gets sent?

Listen for: Yes. Folded away only means it isn't drawn. That's fine for the description, because it's meant to be read. Anything that isn't can't be hidden by folding it.

**Step 4**

It's right now, and next month somebody will sweep it all in again.

Be sure to cover: `import 'server-only';` goes on the first line of both `lib/film.ts` and `lib/prices.ts`. There's nothing to install, because Next.js knows it already. Then import `lib/prices.ts` in `calculator.tsx`, and `npm run build` stops and says who imported it. Put it back after you've looked.

Importing only a type (`import type`) is fine. Types never get into the scripts.

Play Jay and leave this comment: “Now we've got `server-only`, we can delete those two tests, can't we? It can't get out any more.”

Be sure to cover: he's half right. It really does stop things being imported, and earlier than a test would. It doesn't look at what's handed over. Have me try it: in `page.tsx`, change `days` to `Object.values(prices)`. The build is happy, the types are happy, and only the test goes red.

Ask before moving on: When you write back to Tess, what is there to say besides that it's fixed?

Listen for: What's been seen can't be taken back. The fifteen dollars and the distributor's share are out. She and the owner should decide whether to change the figure, and whether to let the distributor know.

### Quick check answers (for the AI only)

1. Yes. The server runs it once to write the first look of the page. The browser runs it again, and then the buttons work.
2. The whole `film` was handed to a client component, and whatever is handed over is written into the page.
3. It stops a client component from importing the file. It doesn't stop a server component from handing over what's in it.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `film-view.tsx` is deleted. `app/page.tsx`:

```tsx
import { tonight } from '@/lib/film';
import { prices } from '@/lib/prices';
import { Calculator } from './calculator';
import { More } from './more';

export default function Home() {
  // Pick out what the browser gets one thing at a time. Never hand over the whole object
  const days = Object.values(prices).map(({ name, ask }) => ({ name, ask }));

  return (
    <main>
      <h1>On tonight: {tonight.title}</h1>
      <p>{tonight.minutes} minutes</p>
      <More label="What’s it about?"><p>{tonight.about}</p></More>
      <h2>Work it out</h2>
      <Calculator days={days} />
      <h2>Getting here</h2>
      <p>In at the back gate of the market and right at the second streetlight. The stairs are narrow, so take your time.</p>
    </main>
  );
}
```

`app/more.tsx`:

```tsx
'use client';

import { type ReactNode, useState } from 'react';

export function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>{open ? 'Close' : label}</button>
      {open && children}
    </>
  );
}
```

`app/calculator.tsx`:

```tsx
'use client';

import { useState } from 'react';

export function Calculator({ days }: { days: { name: string; ask: number }[] }) {
  const [day, setDay] = useState(0);
  const [count, setCount] = useState(1);
  return (
    <>
      <p>
        {days.map(({ name }, i) => (
          <label key={name}><input type="radio" name="day" checked={i === day} onChange={() => setDay(i)} />{name} </label>
        ))}
      </p>
      <p>
        <button onClick={() => setCount(Math.max(1, count - 1))}>One fewer</button> {count} {count === 1 ? 'ticket' : 'tickets'} <button onClick={() => setCount(count + 1)}>One more</button>
      </p>
      <p>Total: $<output>{days[day].ask * count}</output></p>
    </>
  );
}
```

`lib/film.ts` and `lib/prices.ts` only get one more line, at the very top:

```ts
import 'server-only';
```

At the end of `test/tonight.test.ts`:

```ts
// The page, the data fetched when you move between pages, and every script the page uses. A visitor can get all of them
async function everythingSent() {
  const html = await (await fetch(url)).text();
  const data = await (await fetch(url, { headers: { RSC: '1' } })).text();
  const names = [...new Set((html + data).match(/\/_next\/static\/[^"\\]+\.js/g))];
  const scripts = await Promise.all(names.map(async (name) => (await fetch(url + name)).text()));
  return [html, data, ...scripts].join('\n');
}

test('visitors cannot get our split with the distributor', async () => {
  assert.ok(!(await everythingSent()).includes('forty-six per cent'), 'the split is in there');
});

test('visitors cannot get our lowest price', async () => {
  const all = await everythingSent();
  assert.ok(all.includes('Weekday'), 'the prices have disappeared');
  assert.ok(!/least["'\\]*:/.test(all), 'the lowest price is in there');
});
```

The answer to Jay: “For imports, `server-only` stops it earlier than the tests do, so it stays. But it doesn't check what we hand over. I tried giving the whole price list to the calculator, and the build didn't make a sound. Only the test went red. They each watch a different door, so let's keep both.”

### Common mistakes (for the AI only)

- Renaming `film.deal`, or deleting it inside the client component, and still sending it.
- Seeing the error that `useState` only works on the client, and putting `'use client'` on `page.tsx` too.
- Thinking a `'use client'` file never runs on the server, and using `window` in the first line of it.
- Only looking at `npm run dev`, and never at the built site.
- Testing the page and forgetting the scripts.

### Explain it back

1. Take a minute and tell Tess: she couldn't find it, so how did that visitor? And why can't they now?
2. In your own words: what does “use client” mean, and what can go wrong with it?

For the AI only:

1. The page that arrives at a visitor's place is more than what they can see. A bundle of things comes along behind it, and we used to stuff the whole office copy in there. Now we pick out only what's needed, and there are two checks that stop anyone putting the rest back. It can be explained without the word “component”.
2. It marks a file whose code goes to the browser, along with everything that file imports. It still runs once on the server for the first version of the page. What goes wrong is sending too much, either by importing something private or by handing over a whole object when two fields would do. Keep those files small, pick the fields, put `server-only` on private files, and test what the browser really receives.

### Next

The website says there are twelve seats left. Tess is standing at the door, smiling at visitor number sixty-one.
