---
name: Slow, broken or missing: three kinds of trouble, three things to say
line: The distributor's machine was down all night, and nobody could even see what time our own films start.
need: Having written server components and used Suspense, and making branches and commits in Git
time: 60 min
out: A film page that still works when somebody else's machine doesn't, and four new tests
where: alley-cinema
checked: 2026-12-31
---
## Explanation

The wedding’s at two. At half past one you run into the dry cleaner’s to pick up three things.

The shirt’s been hanging there since Thursday. The suit’s being pressed and needs three more minutes. The machine that does the zips has jammed, so nothing’s happening with the dress.

There are two ways to run a dry cleaner’s.

One is to wait. When the suit’s done they go and see about the dress. The dress can’t be done, so they hang the shirt back on the rail and tell you your order isn’t ready.

The other way, they give you the shirt.

### Give what you’ve got

Web pages often wait like the first one. Take a page with a recipe. The title and the method are the site’s own and have been ready all along, but it won’t send anything until the reviews have come back from another company. The reviews are slow. The onions are in the pan, and somebody’s standing there looking at a white screen.

`<Suspense>` is a way of saying “this bit’s coming, keep a place for it”. Write “suit still being pressed” in the place and you know nobody’s forgotten.

What matters is where you put it. Wrap all three things together and you’re still waiting for all three. Wrap only the suit, and the rest can go.

### One thing breaks, so one thing’s broken

```js
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const suit = async () => { await wait(30); return 'suit, pressed'; };
const dress = async () => { await wait(10); throw new Error('the zip machine has jammed'); };

const allTogether = async () => console.log('shirt', await suit(), await dress());
await allTogether().catch(() => console.log('nothing at all'));

console.log('shirt');
await Promise.all([
  suit().then(console.log),
  dress().catch(() => 'no dress today, sorry').then(console.log),
]);
```

It prints:

```text
nothing at all
shirt
no dress today, sorry
suit, pressed
```

You can see a jammed machine coming. So say something next to the dress, and carry on with the rest.

What about things you can’t see coming, when the power goes off in the whole street? Then you hang a sign on the door. It says something’s gone wrong at our end, and it has a number on it. In Next.js that sign is `error.tsx`. It doesn’t say which wire it was. That’s for whoever’s fixing it, so it goes in your own book, under the same number.

And there’s one that’s worse than either. You ring the people who make the zips. Somebody picks up, and doesn’t say a word. It isn’t broken and it isn’t working. You have to decide for yourself how many seconds you’ll stand there before you call it broken.

### Not here isn’t the same as broken

A man comes in and wants a key cut.

Most people behind that counter would say straight off, sorry, we don’t do keys. He goes somewhere that does.

But there’s a new boy on, and his hands are quicker than his head. He’s already torn off a docket stamped READY and passed it over. He goes out the back to look, remembers what kind of shop it is, and comes out to say sorry. So the man’s been told. He’s also got a docket.

On the web, the docket’s called the **status code**, and it goes out before anything else does. Send 200 first and then write “no such page”, and a person will understand you. The machines that only read the code won’t. They’ve put you down as: found it, all good.

So whether you’ve got the thing at all needs settling before you open your mouth.

## Topic · Slow, broken or missing: three kinds of trouble, three things to say

### Before we start

1. Does your site wait for somebody else's API? Has theirs ever been down, and what did your page look like?
2. Have you done an earlier topic in this list, and is the `alley-cinema` folder still there?
3. Are you on Mac or Windows?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the films and the people are made up. We don't have the descriptions of the films. Every time somebody opens a page, we ask the distributor's machine. Today's ticket:

```text
CIN-19  When the distributor's in trouble, we disappear too

Tess (front desk): The distributor's machine was down last night. People
kept ringing to ask what time the film was, because the page wouldn't open.
I told one man it's on the wall here. He said he was at home.

Tess: It's slow on a good day, too. It's white for five or six seconds, and
people think it's broken and close it.

Sam: There's a wrong number on the poster. The code took me to /films/99,
and it said to reload and try again. I tried again all evening.

Done means:
- the title, the time and the price are there at once, and the description
  follows
- if the distributor's down, or picks up and says nothing, everything else
  is still there and the page says so where the description would be
- a film we don't have is a clear no, and the status code is 404
- when the mistake is ours, visitors don't see the details, but they have
  a number they can tell us
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-19.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-19';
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

put('lib/films.ts', `export type Film = { id: number; title: string; when: string; price: number };

// We decide what is on this week, so it is written down here
export const films: Film[] = [
  { id: 1, title: 'The Borrowed Umbrella', when: 'Friday 7:30 pm', price: 24 },
  { id: 2, title: 'The Night Bus', when: 'Saturday 9 pm', price: 24 },
];
`);
put('lib/partner.ts', `import 'server-only';

// The distributor has the descriptions, and we ask every time. Their machine is quick on a good day, takes five seconds on a bad one, and is often down
export async function askAbout(id: number) {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/' + id;
  const res = await fetch(url);
  if (!res.ok) throw new Error('The distributor answered ' + res.status + ' when asked for ' + url);
  return res.text();
}
`);
put('app/page.tsx', `import Link from 'next/link';
import { films } from '@/lib/films';

export default function Home() {
  return (
    <main>
      <h1>The Alley</h1>
      <ul>{films.map((film) => <li key={film.id}><Link href={'/films/' + film.id}>{film.title}</Link>, {film.when}</li>)}</ul>
    </main>
  );
}
`);
put('app/films/[id]/page.tsx', `import { films } from '@/lib/films';
import { askAbout } from '@/lib/partner';

// Without this line, development keeps saying the page is too slow, so turn that off for now
export const instant = false;

export default async function FilmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const film = films.find((f) => f.id === Number(id))!;
  const about = await askAbout(Number(id));
  return (
    <main>
      <h1>{film.title}</h1>
      <p>{film.when}, \${film.price} a ticket</p>
      <p>{about}</p>
    </main>
  );
}
`);
put('scripts/partner.mjs', `// Plays the distributor's machine. Leave it running:
//   npm run partner            all well
//   npm run partner slow       waits five seconds before it answers
//   npm run partner broken     down, 500 whatever you ask
//   npm run partner silent     picks up the phone and says nothing
import { createServer } from 'node:http';

const mood = process.argv[2] ?? 'fine';
const about = { 1: 'An umbrella is lent out in the rain and comes back the following spring.', 2: 'There’s one passenger left on the last bus, and the driver goes one stop further.' };

createServer((req, res) => {
  const id = req.url.split('/').pop();
  console.log('Asked about number ' + id);
  if (mood === 'silent') return;
  if (mood === 'broken') return void res.writeHead(500).end('broken');
  setTimeout(() => {
    if (!about[id]) return void res.writeHead(404).end('none');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(about[id]);
  }, mood === 'slow' ? 5000 : 0);
}).listen(4100, () => console.log('The distributor is up. Today: ' + mood));
`);
put('scripts/look.mjs', `// Open a page the way a browser does and say what turned up at which second: npm run look /films/1
const path = process.argv[2] ?? '/films/1';
const start = Date.now();
const res = await fetch('http://localhost:3000' + path);
console.log('Status ' + res.status);
const words = (html) => html.replace(/<(script|style|head)[\\s\\S]*?<\\/\\1>/g, '').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
const text = new TextDecoder();
for await (const part of res.body) {
  const seen = words(text.decode(part, { stream: true }));
  if (/[a-z]/i.test(seen)) console.log(((Date.now() - start) / 1000).toFixed(1) + ' s  ' + seen);
}
console.log(((Date.now() - start) / 1000).toFixed(1) + ' s  all sent');
`);
change('package.json', '"test":', '"partner": "node scripts/partner.mjs",\n    "look": "node scripts/look.mjs",\n    "test":');
put('test/partner.ts', `import { once } from 'node:events';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

// The distributor in the tests. It answers however we like
export async function openPartner() {
  const partner = { url: '', answer: (res: ServerResponse) => { res.end('a story about an umbrella'); } };
  const server = createServer((_req, res) => partner.answer(res)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  // A line left open does not stop the tests from finishing
  server.unref();
  server.on('connection', (socket) => socket.unref());
  partner.url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return partner;
}
`);
put('test/film.test.ts', `import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { openPartner } from './partner.ts';
import { openSite } from './site.ts';

let url = '';
let partner: Awaited<ReturnType<typeof openPartner>>;
before(async () => {
  partner = await openPartner();
  url = await openSite({ PARTNER_URL: partner.url });
});
beforeEach(() => { partner.answer = (res) => { res.end('a story about an umbrella'); }; });

test('the title, the time and the description are all there', async () => {
  const page = await (await fetch(url + '/films/1')).text();
  for (const word of ['The Borrowed Umbrella', 'Friday 7:30 pm', 'a story about an umbrella']) assert.ok(page.includes(word), 'missing: ' + word);
});
`);
commit('Jay', '2026-12-12', 'Give each film its own page, with the description from the distributor');
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-19.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-19`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 1 test, green.

You need three terminals, all in `alley-cinema`. The first plays the distributor. Leave it running:

```text
npm run partner            all well
npm run partner slow       waits five seconds before it answers
npm run partner broken     down, 500 whatever you ask
npm run partner silent     picks up the phone and says nothing
```

To change from one to another, press Ctrl+C and start it again. In the second, run `npm run build` and then `npm start`. The third is for looking. It tells you what turned up at which second:

```text
npm run look /films/1
npm run look /films/99
```

You can also open http://localhost:3000 in a browser.

### Quick checks

1. (Step 1) The description hasn't come yet. Why can't you see the title?
2. (Step 2) The distributor's down. Is that a job for `error.tsx`, or do you say so where the description would be?
3. (Step 3) The page says “No such page” and the status code is 200. What's wrong with that?

### Goals

- Let only the slow part come late, and have the rest there at once.
- Tell apart trouble you can see coming, trouble you can't, and things that don't exist, and say something different for each.
- Decide how many seconds to give somebody else's machine, so that being down or saying nothing doesn't take you with it.

### Leave out

How often to try again and how long to wait in between (see “Timeouts, rate limits and retries”), keeping the descriptions so you ask less often (see “Keep what can be old, ask for what can't”), telling whoever's on call when something breaks, and `global-error.tsx`.

### References

- [Next.js: handling errors](https://nextjs.org/docs/app/getting-started/error-handling)
- [loading, and status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
- [error.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/error)
- [notFound](https://nextjs.org/docs/app/api-reference/functions/not-found)
- [proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [MDN: AbortSignal.timeout](https://developer.mozilla.org/docs/Web/API/AbortSignal/timeout_static)

This topic was written with Next.js 16. Once it's installed, the documentation for exactly that version is in `node_modules/next/dist/docs`. When you're not sure, look there first.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run the distributor all four ways, and `look` at `/films/1` and `/films/99` each time. Write down what turned up at which second, and the status code | You've filled in a small table, and can say why it's 200 even when the distributor's down |
| 2 | Make a branch, `fix-19`. Write three tests first: slow, down, and silent. Then have the title there at once and the description follow, wait eight seconds at most, and say so if it's down, with a way to ask again | Three tests go from red to green. With `slow`, the time is there inside a second |
| 3 | Write one more test: the first person to ask for a film we don't have gets a 404. Try `notFound()` first and ask twice in a row, then add `proxy.ts` | All 5 tests are green, and `look /films/99` is 404 the first time |
| 4 | Add `app/error.tsx`. Cause a mistake nobody could see coming, look at what the visitor sees, and find the same number in the log. Write the merge note and answer Jay's comment | The number on the page matches the `digest` in the terminal, and the mistake you made on purpose is gone again |

### Tutor notes and answer key (for the AI only)

`make-cin-19.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Don't change anything yet. Three kinds of trouble have been reported in one go, so look at them separately first.

The table comes out something like this. All well: everything, straight away. `slow`: nothing for five seconds, then all of it together. `broken`: not one word of the film. `silent`: it waits and waits (have me press Ctrl+C after ten-odd seconds). `/films/99` has nothing on it either, because the distributor answers 404 and we treat that as being down.

The status code is 200 every time. If a machine were checking on the site once a minute, it would have reported last night that everything was fine.

If I'm stuck: how many `await`s are there in `page.tsx`, and where are they? What did Jay turn off with `export const instant = false`? That was a warning. It isn't what's wrong. And the exclamation mark after `find(…)`: who's it making a promise for?

Ask before moving on: It was the distributor that was down last night. Why did our own times disappear?

Listen for: They're in the same function. The line for the description threw an error, and the rest of the page never got made.

**Step 2**

Write the three tests first. On the old code, the silent one takes twelve seconds to go red. That's normal.

The tests read the page as it arrives, so they know at which second the time turned up. The distributor in `test/partner.ts` answers however you like.

Be sure to cover: the description moves into a component of its own, `About`, with `<Suspense>` round it, and everything else stays outside. The films are ours to decide, so use `generateStaticParams` to say which there are, and the shell of each page is made during the build. The `instant = false` line can go.

Being down is something we can see coming, so catch it right there in `About`. Write it in our own log with `console.error`, and give the visitor one sentence. The sentence should say what they can still do.

Before the part that catches it, put `await connection()`, which means don't ask until somebody opens the page. Without it, the build prints a string of `HANGING_PROMISE_REJECTION`. The build means to stop by itself at that `fetch`, and it stops by throwing an error, which our `catch` takes for the distributor being down.

`AbortSignal.timeout(8000)`: we chose the eight seconds. On an ordinary day it takes five. If we'd said three, we'd be telling people every day that we can't get it.

If I'm stuck: whatever's inside `<Suspense>` is what comes late. For “Ask again”, use `router.refresh()` and don't reload the whole page. Has everything been restarted? After a change you need `npm run build` again.

Ask before moving on: When we can't get the description, should the page give the distributor's name and address?

Listen for: No. The visitor can't do anything about it, and people outside shouldn't be shown that address. It goes in our own log.

**Step 3**

Missing and broken are very different things to a visitor. If it's broken, come back in a while. If we don't have it, there's no use waiting.

Start with only `if (!film) notFound()` in the page, and add `app/not-found.tsx`. Build again, and `look /films/99` twice in a row. When this topic was written, the first was 200 and only the second was 404.

Be sure to cover: the shell that's been made ahead goes out first, and the status code is fixed right then. By the time it finds out there's no such film, it's too late to change. After one visit it remembers that there's no such number, so the second is in time. With a wrong number printed on a poster, nobody can say who'll be first and who'll be second, and there are machines that try numbers nobody's asked for yet.

`proxy.ts` runs before the page. It only looks at whether the number is on our own list. If it isn't, it sends the request to an address that doesn't exist, and that's a 404 at once. We can do that here because the list is right there and takes one glance. If you had to ask a database, it wouldn't belong here.

Keep the `notFound()` in the page. If the outer check ever misses one, it's still there.

If I'm stuck: the tests start a new site each time, so 99 is always being asked for the first time. For the `matcher`, write `/films/:id`.

Ask before moving on: The two status codes were different. Could you tell by looking at it in the browser?

Listen for: No. Both pages say the same thing. To see the status code you need `look`, or the Network panel in developer tools.

**Step 4**

What's left is the trouble we can't see coming. `app/error.tsx` is the sign on the door, and it has to be a client component.

To cause a mistake on purpose: take the `.catch(…)` out of `About`, run the distributor with `broken`, build again and open `/films/1`. The title and the time have both been replaced by the sign. The visitor sees a number, and the `digest` in the terminal is the same one. Get the distributor going again, press “Try again”, and the page is back. When you've looked, put the `.catch(…)` back.

Be sure to cover: on a built site, an error thrown in a server component doesn't reach the browser in its own words. Only the number does. In development you do see the words, so don't judge what visitors see by what development shows you.

Play Jay and leave this comment: “Why so many files? Put one `try/catch` round the whole page, and whatever happens, say ‘Not available just now, try again later’. Done in one go.”

Be sure to cover: he's half right. Not leaving people with a white page is a good thought. But `notFound()` works by throwing an error too. Inside that it gets caught with everything else, `/films/99` says “try again later” for ever, and Sam's at it all evening again. Our own mistakes would turn into “try again later” as well, and nobody would know there was something to fix. I can really wrap it once, `look` at it, and take it out again (move `proxy.ts` out of the way first, or you never get as far as the page).

Ask before moving on: When you write back to Tess, what should she ask people on the phone from now on?

Listen for: The number, and roughly what time it was. With the number, we can find that one visit in the log.

### Quick check answers (for the AI only)

1. The whole page is queued up behind one `await`. Until the description comes, not a word of the rest gets made.
2. Say so where the description would be. `error.tsx` replaces the entire page, title and time included. Keep it for trouble you couldn't see coming.
3. Machines that read the code think all's well. Search engines, the check that looks at the site every minute and the statistics will all put down the wrong thing.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `lib/partner.ts`:

```ts
import 'server-only';

// The distributor has the descriptions, and we ask every time. Their machine is quick on a good day, takes five seconds on a bad one, and is often down
export async function askAbout(id: number) {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/' + id;
  // Wait eight seconds at most. If it has said nothing by then, call it down
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('The distributor answered ' + res.status + ' when asked for ' + url);
  return res.text();
}
```

`app/films/[id]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { films } from '@/lib/films';
import { askAbout } from '@/lib/partner';
import { TryAgain } from '@/app/try-again';

// We know at build time which films there are, so make the shell of each page in advance
export const generateStaticParams = () => films.map((film) => ({ id: String(film.id) }));

async function About({ id }: { id: number }) {
  // Ask when somebody opens the page, not while building
  await connection();
  const about = await askAbout(id).catch((error) => {
    console.error(error);
    return null;
  });
  if (about === null) return <p>We can’t get the description just now. You can still buy a ticket. <TryAgain /></p>;
  return <p>{about}</p>;
}

export default async function FilmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const film = films.find((f) => String(f.id) === id);
  if (!film) notFound();
  return (
    <main>
      <h1>{film.title}</h1>
      <p>{film.when}, ${film.price} a ticket</p>
      <Suspense fallback={<p>Asking the distributor for the description…</p>}><About id={film.id} /></Suspense>
    </main>
  );
}
```

`app/try-again.tsx`:

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export function TryAgain() {
  const router = useRouter();
  const [waiting, start] = useTransition();
  return <button disabled={waiting} onClick={() => start(() => router.refresh())}>{waiting ? 'Asking…' : 'Ask again'}</button>;
}
```

`app/not-found.tsx`:

```tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>No such page</h1>
      <p>The film may have finished its run, or there may be a wrong number in the address. <Link href="/">See what’s on this week</Link></p>
    </main>
  );
}
```

`app/error.tsx`:

```tsx
'use client';

export default function Oops({ error, retry }: { error: unknown; retry: () => void }) {
  const number = error instanceof Error && 'digest' in error ? String(error.digest) : 'none';
  return (
    <main>
      <h1>Something went wrong at our end</h1>
      <p>It isn’t you. <button onClick={() => retry()}>Try again</button> If it still doesn’t work, give the front desk this number: {number}</p>
    </main>
  );
}
```

`proxy.ts`:

```ts
import { type NextRequest, NextResponse } from 'next/server';
import { films } from './lib/films';

// Spot a film we don’t have before we start talking, while there is still time to make the status 404
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split('/')[2];
  if (!films.some((film) => String(film.id) === id)) return NextResponse.rewrite(new URL('/not-here', request.url));
}

export const config = { matcher: '/films/:id' };
```

At the end of `test/film.test.ts`:

```ts
// Read as it arrives, and once these words turn up say how long it took. After twelve seconds, stop waiting
async function waitFor(path: string, word: string) {
  const start = Date.now();
  const text = new TextDecoder();
  let page = '';
  try {
    const res = await fetch(url + path, { signal: AbortSignal.timeout(12_000) });
    for await (const part of res.body!) {
      page += text.decode(part, { stream: true });
      if (page.includes(word)) return Date.now() - start;
    }
  } catch { /* stopped waiting */ }
  return Infinity;
}

test('the distributor takes two seconds, and the title and time don’t wait for it', async () => {
  partner.answer = (res) => { setTimeout(() => res.end('a story about an umbrella'), 2000); };
  assert.ok((await waitFor('/films/1', 'Friday 7:30 pm')) < 1000, 'the time waited for the distributor');
  assert.ok((await waitFor('/films/1', 'a story about an umbrella')) < 5000, 'the description never came');
});

test('the distributor is down, everything else is there, and the page says the description isn’t', async () => {
  partner.answer = (res) => { res.writeHead(500).end('broken'); };
  const page = await (await fetch(url + '/films/1')).text();
  assert.ok(page.includes('Friday 7:30 pm'), 'the time has gone');
  assert.ok(page.includes('get the description just now'), 'the page says nothing about it');
  assert.ok(!page.includes(partner.url), 'visitors can see the distributor’s address');
});

test('the distributor picks up and says nothing, and we don’t wait for ever', async () => {
  partner.answer = () => {};
  assert.ok((await waitFor('/films/1', 'get the description just now')) < 10_000, 'it waited too long');
});

test('no such film: the first person to ask is told so, with a 404', async () => {
  const res = await fetch(url + '/films/99');
  assert.equal(res.status, 404);
  assert.ok((await res.text()).includes('No such page'), 'it does not say so');
});
```

The answer to Jay: “I've kept the part about not leaving people with a white page. That's `error.tsx`. But I didn't wrap everything up in one. If I had, films we don't have would say ‘try again later’, and we'd never notice our own mistakes. So when the distributor's down we say so by the description, a film we don't have is a clear no, and only what's left goes to the sign on the door.”

### Common mistakes (for the AI only)

- Putting `<Suspense>` round the whole page. Five seconds of white turns into five seconds of “Loading”.
- Catching the error and not writing it down. The distributor's down for three days and nobody knows.
- Telling visitors what went wrong with `error.message`. It says something in development, and something else once it's built.
- Waiting for less time than it usually takes, and never being able to get it.
- Seeing “404” written on the page, and not looking at the status code.

### Explain it back

1. Take a minute and tell Tess: the distributor's down again. What does our page look like now?
2. In your own words: how do you choose between a line in the page, an error page and a 404?

For the AI only:

1. The title, the time and the price are all there. Only the place for the description says we can't get it just now, and you can ask again. If the number on the poster's wrong, it says straight away that there's no such page. It can be explained without the word “streaming”.
2. If you can see the trouble coming, like another company's machine being down, catch it right there, write it in the log, put a limit on the waiting, and keep the rest of the page. If you couldn't see it coming, let it reach the error page, which shows a number that matches the log and no details. If the thing doesn't exist, that's a 404, and it has to be settled before the answer starts going out, because after that the status is already 200.

### Next

Jay has moved the site to the machine at the cinema. It's still looking for the distributor on his own computer.
