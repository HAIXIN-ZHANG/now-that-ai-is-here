---
name: Keep what can be old, ask for what can't: two kinds of thing on one page
line: The website says there are twelve seats left. At the door they're full.
need: Having written React components and async functions, knowing roughly what a server component is, and making branches and commits in Git
time: 60 min
out: One page where the title is there at once, the seats are right every time, and five new tests keep an eye on both
where: alley-cinema
checked: 2026-12-31
---
## Explanation

There’s a stall at a farm gate on the way to the coast. It’s a card table, a money tin and a blackboard.

Every morning Joan came down and wrote it out again. Eggs, $7 a dozen. Lemons, $3 a bag. Eight dozen left.

After six months of that she’d had enough. The eggs never went up, and there she was, rubbing it out and writing it in. There was half a tin of white paint left from the fence, so one evening she went over the whole board with it, top to bottom. It dried beautifully.

The next afternoon a man pulled over for eggs. There weren’t any. The board said eight dozen left.

The day after that, it still said eight.

### Paint and chalk

For the price, paint was right. You see it from the car and nobody has to be asked.

How many are left wants chalk.

You can ask the same thing about everything on a web page: **how old can this be before anybody minds?** The name of the shop can be a year old. A price that’s an hour old probably won’t start a fight. A number of eggs that’s ten minutes old, and somebody’s driven out for nothing.

If the answers are different, they can’t all come out of the same tin. This is where it usually goes wrong. The whole page gets kept together, for as long as the part that minds least.

### What it costs to ask

So why not use chalk for the lot?

The good thing about keeping something is that nobody has to go and ask. The hens are at the top of a very long drive. Send somebody up there for every car that stops, and there’ll soon be cars back to the highway.

```js
let eggs = 8;
let asked = 0;
let saved = null;
const board = (minute) => {
  if (saved && minute - saved.at < 60) return saved.eggs;
  asked += 1;
  saved = { eggs, at: minute };
  return saved.eggs;
};

console.log('8:00', board(0));
eggs = 0;
console.log('8:30', board(30));
console.log('9:05', board(65));
console.log('Trips up the drive:', asked);
```

It prints:

```text
8:00 8
8:30 8
9:05 0
Trips up the drive: 2
```

Three people came and there were two trips. The one in the middle saw an old number. That’s what the saved trip was paid for with.

In Next.js, you write `'use cache'` on the first line of a component you want to keep, and `cacheLife` to say how long for. A component that doesn’t say so goes and asks every time.

### The painted lines first

Somebody has to go up the drive about the eggs. Do the people in the car have to sit and look at a blank board until they’re back?

Let them read the painted lines, and next to the eggs put “just counting”. When the number comes, fill it in.

A web page can arrive in pieces like that. Wrap the slow part in `<Suspense>` and say what to show in the meantime. The rest turns up first and that part follows. It’s all still the same visit, and the browser doesn’t have to ask again.

### The day the price goes up

One day the eggs really do go up.

The paint’s good for an hour, but Joan doesn’t want to wait an hour while people turn up with seven dollars in their hand. She walks down to the gate and wipes that line off herself.

Something you’ve kept can have a name on it as well. It’s called a **tag**. Whoever changes the price calls out the name, the kept copy is thrown away, and the next person who looks gets a new one.

You want both. Calling out is for when it has to be new right now. The hour is there so that if somebody forgets to call out one day, it isn’t still wrong next Easter.

The board at the gate is half paint and half chalk these days. Along the very bottom there’s one more line, in paint: if the box is empty, believe the box.

## Topic · Keep what can be old, ask for what can't: two kinds of thing on one page

### Before we start

1. Have you ever seen a number on a page that was out of date? Did you find out where the old one was being kept?
2. Have you done the earlier topic in this list, and is the `alley-cinema` folder still there?
3. Are you on Mac or Windows?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the film and the people are made up. The film and the seats are both in the old computer in the box office, and it thinks for over half a second whatever you ask it. Here a file plays its part, so there's nothing else to run. Today's ticket:

```text
CIN-09  We sold out ages ago, and the website still says there are seats

Tess (front desk): Sixty-one people turned up on Friday. Number sixty-one
said the website had twelve seats left. I refreshed it over and over, and
it always said twelve.

Jay: The home page used to take over a second every time, so I cached it
last week. Now it's there at once.

The owner: Quick is very nice. But the seats have to be right. And I changed
the description, and a day later it still hadn't changed.

Done means:
- the seats are what the box office has right now, every time you open it
- the title is still there at once, and the box office isn't asked about
  the film every time
- when the description changes and somebody says so, the next person
  sees the new one
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-09.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-09';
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

put('lib/booth.ts', `import 'server-only';
import { appendFile, readFile } from 'node:fs/promises';

export type Film = { title: string; minutes: number; about: string };

// The old computer in the box office thinks for over half a second about anything. Here a file plays its part, and what it was asked goes in the .log beside it
const file = () => process.env.BOOTH_FILE ?? 'data/booth.json';
async function ask(what: 'film' | 'seats') {
  await appendFile(file() + '.log', what + '\\n');
  await new Promise((done) => setTimeout(done, 600));
  return JSON.parse(await readFile(/* turbopackIgnore: true */ file(), 'utf8')) as { film: Film; seats: number };
}

export const askFilm = async () => (await ask('film')).film;
export const askSeats = async () => (await ask('seats')).seats;
`);
put('app/page.tsx', `import { Suspense } from 'react';
import { askFilm, askSeats } from '@/lib/booth';

async function Tonight() {
  const film = await askFilm();
  const seats = await askSeats();
  return (
    <>
      <h1>On tonight: {film.title}</h1>
      <p>{film.minutes} minutes. {film.about}</p>
      <p>{seats} seats left</p>
    </>
  );
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={<p>Asking the box office…</p>}><Tonight /></Suspense>
      <p>In at the back gate of the market and right at the second streetlight.</p>
    </main>
  );
}
`);
put('scripts/booth.mjs', `// Plays the person in the box office using the old computer:
//   npm run booth sell 5              sell five tickets
//   npm run booth about "New words"   change the description, then tell the website
//   npm run booth asked               how many times the website has asked since last time
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const file = 'data/booth.json';
const log = file + '.log';
const [what, value] = process.argv.slice(2);
const booth = JSON.parse(readFileSync(file, 'utf8'));
const save = () => writeFileSync(file, JSON.stringify(booth, null, 2) + '\\n');

if (what === 'sell') {
  booth.seats = Math.max(0, booth.seats - Number(value));
  save();
  console.log('The box office has ' + booth.seats + ' seats left');
}
if (what === 'about') {
  booth.film.about = value;
  save();
  const res = await fetch('http://localhost:3000/api/film-changed', { method: 'POST', headers: { 'X-Word': process.env.BOOTH_WORD } }).catch(() => null);
  console.log('Changed. Told the website: ' + (res ? res.status : 'it is not running'));
}
if (what === 'asked') {
  const lines = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n') : [];
  rmSync(log, { force: true });
  console.log('Asked about the film: ' + lines.filter((l) => l === 'film').length + ', about seats: ' + lines.filter((l) => l === 'seats').length);
}
`);
put('scripts/look.mjs', `// Open the page once, the way a browser does, and say what turned up when
const began = Date.now();
const res = await fetch('http://localhost:3000');
const seen = new Set();
let text = '';
for await (const part of res.body.pipeThrough(new TextDecoderStream())) {
  text += part;
  for (const [name, found] of [['title', /On tonight/], ['seats', /\\d+(?:<!-- -->)? seats left/]]) {
    if (found.test(text) && !seen.has(name)) {
      seen.add(name);
      console.log(name + ': ' + (Date.now() - began) + ' ms');
    }
  }
}
console.log('The page says: ' + /(\\d+)(?:<!-- -->)? seats left/.exec(text)?.[1] + ' seats left');
`);
change('package.json', '"test":', '"booth": "node --env-file=.env scripts/booth.mjs",\n    "look": "node scripts/look.mjs",\n    "test":');
put('.env.example', '# The password the box office and the website have agreed on\nBOOTH_WORD=\n');
put('test/tonight.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

// The tests use a box office of their own and leave the one in data alone
const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'booth.json');
const booth = { film: { title: 'The Borrowed Umbrella', minutes: 96, about: 'Something about an umbrella.' }, seats: 12 };
const save = () => writeFileSync(file, JSON.stringify(booth));
const asked = (what: string) => (existsSync(file + '.log') ? readFileSync(file + '.log', 'utf8').split('\\n').filter((l) => l === what).length : 0);

let url = '';
const look = async () => (await (await fetch(url)).text()).replaceAll('<!-- -->', '');
before(async () => {
  save();
  url = await openSite({ BOOTH_FILE: file, BOOTH_WORD: 'agreed-word' });
});

test('tonight’s page has the title', async () => {
  assert.ok((await look()).includes('The Borrowed Umbrella'));
});
`);
commit('Jay', '2026-12-01', 'Ask the box office what’s on and how many seats are left');
change('app/page.tsx', "import { Suspense } from 'react';\n", "import { cacheLife } from 'next/cache';\n");
change('app/page.tsx', 'async function Tonight() {\n', "async function Tonight() {\n  'use cache';\n  cacheLife('days');\n");
change('app/page.tsx', '<Suspense fallback={<p>Asking the box office…</p>}><Tonight /></Suspense>', '<Tonight />');
commit('Jay', '2026-12-03', 'The home page is too slow, so cache it', 'It used to take over a second every time. Now it is there at once.');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/booth.json'), JSON.stringify({ film: { title: 'The Borrowed Umbrella', minutes: 96, about: 'An umbrella is borrowed up and down one street until it gets back to the first person.' }, seats: 12 }, null, 2) + '\n');
const env = existsSync(at('.env')) ? readFileSync(at('.env'), 'utf8') : '';
if (!env.includes('BOOTH_WORD=')) writeFileSync(at('.env'), env + 'BOOTH_WORD=agreed-word\n');
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-09.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-09`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 1 test, green.

Everything in this topic is looked at on the built site, because `npm run dev` keeps things differently. Run `npm run build`, then `npm start`, and leave it running. After each change to the code, stop it and do both again. Open a second terminal, also in `alley-cinema`:

```text
npm run look                    opens the page once and says when the title and the seats arrived
npm run booth sell 5            the box office sells five tickets
npm run booth about "New words" the box office changes the description, then tells the website
npm run booth asked             how many times the website has asked since you last looked
```

`.env` has the password the box office and the website have agreed on. The script wrote it for you, and it's made up too.

### Quick checks

1. (Step 1) Tess refreshed the page over and over. Why did it always say twelve?
2. (Step 2) If you delete `'use cache'`, the seats are right. Why not just do that?
3. (Step 3) It's already set to an hour. Why does the box office need to say anything?

### Goals

- Look at a page and say how old each thing on it can be, and keep them separately.
- Use `<Suspense>` so the quick part comes first and the slow part follows.
- When the data changes, make the kept copy stop counting straight away.

### Leave out

Whether there are still enough seats when somebody orders (that's the next topic), keeping things for one person at a time, sharing what's kept between several servers (see “Redis and caching: what to keep, and for how long”), and what the browser keeps by itself.

### References

- [Next.js: caching](https://nextjs.org/docs/app/getting-started/caching)
- [Next.js: making it new again](https://nextjs.org/docs/app/getting-started/revalidating)
- [cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife)
- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [connection](https://nextjs.org/docs/app/api-reference/functions/connection)

This topic was written with Next.js 16, with `cacheComponents` turned on in `next.config.ts`. New projects start like that. Older projects may not have it on, and they do it another way, with `revalidate` and the options on `fetch`. The two questions are the same: how old can it be, and who says when it's old? The documentation for the version you have is in `node_modules/next/dist/docs`. When you're not sure, look there first.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build it, start it, and `look` once. Sell twelve tickets and `look` again. Find Jay's two commits and time the page both ways | You can say how many milliseconds it took before and after caching, and whether the seats were right |
| 2 | Make a branch, `fix-09`. Write three tests first. Then split the page into film and seats, and keep one but not the other | The title takes tens of milliseconds, the seats take a bit over 600, and the number's right. Open it five times: 0 questions about the film and 5 about seats |
| 3 | Put a tag on the film and add `POST /api/film-changed`. When the box office calls it, check the password and drop the kept copy | After a new description, the next visit has it. A wrong password gets 401. All 6 tests are green |
| 4 | Make a table: how old can each thing on this page be, and who'd be upset if it were older? Write the merge note and answer Jay's comment | The table has at least four things in it, each with a time and a reason |

### Tutor notes and answer key (for the AI only)

`make-cin-09.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted. Computers differ, so don't worry if my milliseconds don't match. Look at how many times bigger one is than the other.

**Step 1**

Don't change anything yet. Time it both ways first, so we know what Jay's change saved.

As it is now, the title and the seats arrive together in tens of milliseconds, but after twelve tickets are sold it still says twelve. The build asked the box office itself, so run `npm run booth asked` once to clear that away. Open the page a few more times and run it again, and it says 0 for both. No visitor's question ever gets that far.

Get Jay's earlier version back, build it, and time that: `git restore --source ":/Ask the box office" app/page.tsx`. The colon and slash mean “the commit whose message has these words in it”. Both take over a second, because it asks about the film, then asks about the seats, at over half a second each. Then `git restore app/page.tsx`.

If I'm stuck: which function has `'use cache'` in it, and what's inside that function? In the table that the build prints, the hollow circle in front of `/` means the whole page was made at build time. How many days is it kept for?

Ask before moving on: Tess was refreshing her browser. Where was the old copy?

Listen for: On the server. It was made during the build, and everybody gets the same one, however often they refresh.

**Step 2**

Ask of each thing how old it can be. The film changes once a week. The seats have to be right now.

Three tests: sell five, open it again, and it says seven; open it five times, and there are 0 questions about the film and exactly 5 about seats; within four hundred milliseconds, the first part to arrive has the title in it. The first two are red on the old code. The third is green already, and it's there to see we don't make it slow.

The tests have a box office of their own, in a file. `BOOTH_FILE` is already connected. Change `booth`, then call `save()`.

Split it into two components, `Film` and `Seats`. `Film` has `'use cache'` and `cacheLife('hours')`. `Seats` isn't kept, and has `<Suspense>` round it.

If I'm stuck: delete only the two caching lines and the build stops. Read the three ways out it suggests. Which one do we want? What should it say in the meantime? “Asking the box office”, and not a number. If the seats were asked about 10 times and not 5, see the next paragraph.

About the 10: besides making the page for this visitor, Next.js also prepares the part that can be made ahead, and `Seats` gets run for that too. It asked during the build as well. Put `await connection()` on its first line, which means wait until somebody's really here, and it's exactly 5.

Ask before moving on: What if a hundred people open it every second one day?

Listen for: Then keeping the seats for one second would be reasonable, and each server would ask the box office once a second at most. A second old is something people agreed on. It isn't something they forgot.

**Step 3**

It's kept for an hour. So when the owner changes the description, he may have to wait an hour.

Be sure to cover: `cacheTag('film')` puts the name on it, and `app/api/film-changed/route.ts` calls the name with `revalidateTag('film', { expire: 0 })`. The second argument is often `'max'`, which means hand out the old one once more, get a new one in the background, and the visitor after that sees it. The owner wants the very next visitor to see it, so it's `{ expire: 0 }`. Have me try both and see what the tests say.

The test should change it twice in a row. With only one change, `'max'` isn't always red. On a computer that isn't busy it's often green, and with several builds going at once it's been seen to go red.

Anybody can call this address, so check the password first, and send 401 if it's wrong. If no password has been set up at all, that's 401 as well. Don't let people in.

If I'm stuck: the number `npm run booth about` prints is the status the website sent back. The password comes from `process.env.BOOTH_WORD`. Don't use `revalidatePath('/')`. It works, but if the film were on three pages you'd have to call out three times.

Ask before moving on: Suppose there were no password and somebody called this address all day long. What would happen?

Listen for: Nothing would leak. But everything we keep would be thrown away again, and the box office would be asked every time. They'd be making our website slow for us.

**Step 4**

The code's done, so write the thinking down. The next person to add something can fill in one more line.

The table could have: the cinema's name and how to get there (until it changes), the title and description (an hour, or straight away when told), the seats (now), and the ticket price (an hour, or when told? Have me decide).

Play Jay and leave this comment: “It already says `cacheLife('hours')`, so it freshens itself up every hour. We don't need `film-changed` then, do we? One less address and one less password.”

Be sure to cover: he's half right. It does freshen itself up, and one less thing really is one less thing to worry about. But the owner wants to see his change when he's made it, and on the day the film changes, everybody who looks in that hour sees the wrong one. It works the other way too. If the website happens to be down when the box office calls, the call is lost. Have me stop the site and try `npm run booth about` once. That's when the hour saves us. Each one covers for the other.

Ask before moving on: A visitor sees three seats left and clicks to buy. Are there definitely still three?

Listen for: Not necessarily. It was right at that moment, and somebody else may have bought them in the two minutes it takes to fill in a form. What counts is the moment the order goes in.

### Quick check answers (for the AI only)

1. The whole page was made during the build and kept on the server. Refreshing gets the same copy.
2. Every visit would wait over a second for the box office, title and all. And as the page is written now, it won't even build.
3. Otherwise the wait can be up to an hour. When the box office says so, the next person sees the new one.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `app/page.tsx`:

```tsx
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { askFilm, askSeats } from '@/lib/booth';

// It only changes once a week, so keep it. When it does, the box office lets us know
async function Film() {
  'use cache';
  cacheLife('hours');
  cacheTag('film');
  const film = await askFilm();
  return (
    <>
      <h1>On tonight: {film.title}</h1>
      <p>{film.minutes} minutes. {film.about}</p>
    </>
  );
}

// This changes all the time. Wait until somebody is really here, then ask
async function Seats() {
  await connection();
  return <p>{await askSeats()} seats left</p>;
}

export default function Home() {
  return (
    <main>
      <Film />
      <Suspense fallback={<p>Asking the box office how many seats there are…</p>}><Seats /></Suspense>
      <p>In at the back gate of the market and right at the second streetlight.</p>
    </main>
  );
}
```

`app/api/film-changed/route.ts`:

```ts
import { revalidateTag } from 'next/cache';

// The box office has changed the film and is letting us know
export async function POST(request: Request) {
  const word = process.env.BOOTH_WORD;
  if (!word || request.headers.get('X-Word') !== word) return new Response(null, { status: 401 });
  // expire: 0 means never hand out the old one again. The next person waits a moment for the new one
  revalidateTag('film', { expire: 0 });
  return new Response(null, { status: 204 });
}
```

At the end of `test/tonight.test.ts`:

```ts
test('sell five, open it again, and the number is new', async () => {
  await look();
  booth.seats = 7;
  save();
  assert.ok((await look()).includes('7 seats left'), 'it is not 7');
});

test('open it five times: ask about seats five times, and about the film not at all', async () => {
  const before = { film: asked('film'), seats: asked('seats') };
  for (let i = 0; i < 5; i += 1) await look();
  assert.deepEqual({ film: asked('film') - before.film, seats: asked('seats') - before.seats }, { film: 0, seats: 5 });
});

test('show the title without waiting for the box office', async () => {
  const began = Date.now();
  const first = (await (await fetch(url)).body!.getReader().read()).value;
  assert.ok(new TextDecoder().decode(first).includes('The Borrowed Umbrella'), 'the title is not in the first part to arrive');
  assert.ok(Date.now() - began < 400, 'it took ' + (Date.now() - began) + ' ms');
});

const tell = async (word: string) => (await fetch(url + '/api/film-changed', { method: 'POST', headers: { 'X-Word': word } })).status;

test('the box office changes the description and tells us, and the next visit has the new one', async () => {
  for (const about of ['The umbrella turns up.', 'The umbrella is lost again.']) {
    booth.film.about = about;
    save();
    assert.equal(await tell('agreed-word'), 204);
    assert.ok((await look()).includes(about), 'still the old one, not: ' + about);
  }
});

test('ignore anyone with the wrong password', async () => {
  booth.film.about = 'Nobody should see this.';
  save();
  assert.equal(await tell('whatever'), 401);
  assert.ok(!(await look()).includes('Nobody should'), 'it believes anybody');
});
```

The answer to Jay: “Freshening itself up every hour stays. If a call from the box office gets lost, that's what saves us. But on the day the film changes, an hour is long enough for people to come to the wrong one, so the address stays too. The password's only one line, and I've put it in `.env.example`.”

### Common mistakes (for the AI only)

- Changing days to a minute and still keeping the whole page together. It looks as if both problems have gone, and the seats will still be wrong.
- Showing an old number in the meantime. It changes, and the visitor thinks they misread it.
- Writing `await askSeats()` outside and handing the result to a component inside `<Suspense>`. The whole page still waits.
- Checking what's kept in `npm run dev`.
- Putting a tag on and never calling it. Or calling a name that's spelled differently, which gives no error at all.

### Explain it back

1. Take a minute and tell Tess: why didn't refreshing help? And why does the title come first now, with the seats half a beat behind?
2. In your own words: how do you decide what to keep on a page, and how do you stop it going out of date?

For the AI only:

1. The whole page used to be printed in advance, so refreshing got her another copy of the same print. Now only the lines about the film are printed. The seats aren't looked up until the moment she opens the page, so they're half a beat late, and they're true. It can be explained without the word “cache”.
2. For each thing, ask how old it can be before somebody's let down. The film changes once a week, so keep it for an hour with a tag on it, and let whoever changes it call the tag. Seats have to be right now, so don't keep them. Let them follow behind while the rest of the page is already there. The hour is for the day a call gets lost.

### Next

A visitor paid eight dollars and walked off with eight tickets. The website says that's the price they filled in.
