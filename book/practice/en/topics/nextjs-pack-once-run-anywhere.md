---
name: Build once, run anywhere: Docker, and whether you need a separate back end
line: The setting’s been changed and it’s been restarted three times. The page still has Jay’s extension number.
need: Having written a Dockerfile, knowing what environment variables are, and making branches and commits in Git
time: 70 min
out: An image you can move, three new tests, and a page of decisions about what goes where
where: alley-cinema
checked: 2026-12-31
---
## Explanation

The footy club has a trailer for its sausage sizzle.

It’s got everything in it. Hotplate, tongs, trestle table, the big tub for the onions. You hitch it up at the clubrooms, and wherever you unhitch it, that’s where lunch is.

This Saturday it’s at the beach. You put the lid up. There’s the old key to the clubrooms, last month’s receipts and half a bottle of sauce. On the inside of the lid, in careful white paint, somebody’s written: Out of gas? Shop’s straight across the road.

Straight across the road is the Pacific Ocean.

### Painted on, or looked up when you get there

There are two ways to write that note. One says the shop’s across the road. The other says ask whoever’s running the day. The second’s right wherever you park. It doesn’t have the answer in it. It only tells you where to look.

Building a website is packing the trailer, and some of it’s painted on while you pack. If a page is made in advance, before anybody asks for it, then any environment variable it reads is the one on the computer doing the packing. And if the name starts with `NEXT_PUBLIC_`, the value’s printed straight into the scripts that go to the browser. Change the variable on the new machine as often as you like. The paint’s dry.

```js
const env = { GAS: 'the shop across the road' };

const painted = 'Out of gas? Try ' + env.GAS;
const lookItUp = () => 'Out of gas? Try ' + env.GAS;

env.GAS = 'the surf club';
console.log('Painted on:', painted);
console.log('Looked up:', lookItUp());
```

It prints:

```text
Painted on: Out of gas? Try the shop across the road
Looked up: Out of gas? Try the surf club
```

The two lines are the same apart from when they went and looked.

### What goes in

Not choosing is the easiest, and it’s the heaviest. The code, a few hundred megabytes of installed packages and all the old records go along for the ride. So does the key to the clubrooms, and whoever ends up with the trailer has the key.

Some of it won’t even work when you get there. The hose fits the gas bottles at the club, and at the beach they’ve got the other sort. So somebody goes off to buy the right one. That’s all right if the shop’s open. If it isn’t, they’ll stand outside it all day.

So use two rooms. In the first you’ve got the tools and you do the packing, and you can leave onion skins all over the floor. The second is empty, and the only thing you bring into it is what you’ve finished packing. Then you lock the first room and leave it behind.

### Do we need another trailer?

While you’re hitching up, somebody always says that since we’re at it, we should get a second one just for the drinks.

Sometimes that’s right. The netball club would like to use it as well, or somebody’s doing a brisket that takes eight hours, and nobody can cook a sausage while it’s on there.

Sometimes it’s only that it might come in handy one day. Then it’s two cars every Saturday, and two people who can reverse.

Ask three things first. Who else needs it, besides this website? How long does the job run? Does it have to be written in another language? If the answers are nobody, not long and no, keep it together for now. Give that part a folder of its own, so that if it has to move one day, it can.

Somebody’s been at the lid with a brush since then. It still starts with “Out of gas?” After that it says “Ask a local.”

## Topic · Build once, run anywhere: Docker, and whether you need a separate back end

### Before we start

1. Have you got Docker on your computer, and is it running? You can do this without it. In step 3 you'd write the file and not run it.
2. Have you done an earlier topic in this list, and is the `alley-cinema` folder still there?
3. In projects you've worked on, was the back end together with the pages, or separate?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the film, the people, the extension numbers and the passwords are all made up. Today's ticket:

```text
CIN-22  The site on the cinema's machine thinks it's still at Jay's

Tess (front desk): The page says extension 801. That's Jay's. Ours is 100.

Jay: I changed the environment variable and restarted it three times. It
won't change.

Tess: There's no description either. When I open it here it says “We can't
get the description just now”. Jay says it's fine at his end.

The owner: The image took twenty minutes to copy over. And yesterday the
internet was off here, and after a restart the whole site wouldn't open.

Done means:
- one build, and the extension number, the distributor's address and the
  password all come from the machine it's running on
- the distributor's password isn't in the browser, and it isn't in the
  image either
- the site can start with no internet
- the image is smaller, and it doesn't run as the administrator
- Jay would like the back end taken out into a program of its own. Write
  down whether we do that, and why
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-22.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-22';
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

put('app/about.tsx', `'use client';

import { useEffect, useState } from 'react';

// The distributor has the description, and you need the password to ask for it
const partner = process.env.NEXT_PUBLIC_PARTNER_URL ?? 'http://localhost:4100';
const word = process.env.NEXT_PUBLIC_PARTNER_WORD ?? '';

export function About() {
  const [about, setAbout] = useState('Asking the distributor…');
  useEffect(() => {
    fetch(partner + '/about/1', { headers: { 'X-Word': word } })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
      .then(setAbout, () => setAbout('We can’t get the description just now'));
  }, []);
  return <p>{about}</p>;
}
`);
put('app/page.tsx', `import { About } from './about';

export default function Home() {
  return (
    <main>
      <h1>On tonight: The Borrowed Umbrella</h1>
      <About />
      <p>Front desk: extension {process.env.DESK_PHONE ?? 'not filled in'}</p>
    </main>
  );
}
`);
put('scripts/partner.mjs', `// Plays the distributor's machine. Leave it running: npm run partner. For another port: PORT=4200 npm run partner
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 4100);
const free = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'X-Word' };

createServer((req, res) => {
  if (req.method === 'OPTIONS') return void res.writeHead(204, free).end();
  const known = req.headers['x-word'] === 'practice-word';
  console.log('Somebody asked. Password ' + (known ? 'right' : 'wrong'));
  if (!known) return void res.writeHead(401, free).end('who are you');
  res.writeHead(200, { ...free, 'Content-Type': 'text/plain; charset=utf-8' }).end('An umbrella is lent out in the rain and comes back the following spring.');
}).listen(port, () => console.log('The distributor is up on port ' + port));
`);
change('package.json', '"test":', '"partner": "node scripts/partner.mjs",\n    "test":');
put('Dockerfile', `FROM node:24-slim
WORKDIR /app
COPY . .
CMD ["npm", "start"]
`);
put('test/shop.test.ts', `import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

// Build once, then move to the machine at the cinema, with its own extension number and address for the distributor
let url = '';
before(async () => {
  url = await openSite({ DESK_PHONE: '100' });
});

test('you can see what’s on tonight', async () => {
  assert.ok((await (await fetch(url)).text()).includes('The Borrowed Umbrella'), 'there is no title');
});
`);
commit('Jay', '2026-12-14', 'Get the description straight from the distributor, and add a Dockerfile');
writeFileSync(at('.env'), `# For Jay’s own computer. All made up
DESK_PHONE=801
NEXT_PUBLIC_PARTNER_URL=http://localhost:4100
NEXT_PUBLIC_PARTNER_WORD=practice-word
`);
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-22.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-22`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. It writes a `package-lock.json` along the way. Commit that, because the image needs it later. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 1 test, green.

Open two terminals, both in `alley-cinema`. The first plays the distributor: `npm run partner`, and leave it running. In the second, run `npm run build`, then `npm start`, and open http://localhost:3000 . The settings on Jay's computer are in `.env`, and that file isn't committed.

Making the image downloads `node:24-slim`. It's free, and takes up a bit over 300 MB on your computer. When you've finished with the image, `docker rmi alley-cinema:1` deletes it.

### Quick checks

1. (Step 1) `DESK_PHONE` has been changed to 100 and the site's been restarted. Why does it still say 801?
2. (Step 2) What have you done when you start a name with `NEXT_PUBLIC_`?
3. (Step 3) Why is the Dockerfile written in two parts?

### Goals

- Say which values are fixed during the build and which are read on the machine, and turn the first kind into the second.
- Write a two-part Dockerfile, and check that nothing's in the image that shouldn't be.
- Use three questions to decide whether a job stays in Next.js or gets a back end of its own.

### Leave out

The basics of Docker (see “Images and containers” and “Write a Dockerfile”), where to keep data (see “Ports, volumes and environment variables”), putting it live automatically (see “Deploy automatically and go back a version”), running on several machines at once, and domain names and https.

### References

- [Next.js: running it on your own machine](https://nextjs.org/docs/app/guides/self-hosting)
- [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [output: standalone](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Using Next.js as the back end](https://nextjs.org/docs/app/guides/backend-for-frontend)
- [Docker: building in several stages](https://docs.docker.com/build/building/multi-stage/)
- [.dockerignore](https://docs.docker.com/build/concepts/context/#dockerignore-files)

This topic was written with Next.js 16. Once it's installed, the documentation for exactly that version is in `node_modules/next/dist/docs`. When you're not sure, look there first.

The second part of the image really was made, and run with the network off, using a build made outside it. The `npm ci` and `npm run build` in the first part need to download things, and they weren't run inside an image when this was written. If you see something different there, go by what you see.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build once, start it with `DESK_PHONE=100` and look at the extension number. Then search `.next/static` for the distributor's password. If you've got Docker, make Jay's image and look inside | You can say when the extension, the address and the password each got fixed |
| 2 | Make a branch, `fix-22`. Write three tests, then move the question to the distributor back to the server, and read the extension number when somebody opens the page | Three tests go from red to green, 4 in all, and the password isn't in any script the browser gets |
| 3 | Change `next.config.ts`, write a `.dockerignore`, and make the `Dockerfile` two parts. Make one image and start it twice with two different extension numbers | The same image shows two different numbers. There's no `.env` in it, and `id -un` says `node` |
| 4 | For each of the three jobs below, write three lines: where it goes, why, and what would change your mind. Put them in the merge note and answer Jay's comment | Every one answers who needs it, how long it runs and what language |

The three jobs for step 4:

```text
A  The page shows how many seats are left
B  A ticket scanner is going in at the door. Another company makes it, and it
   has to ask whether a ticket is good
C  Every night the accounts get worked out, which takes forty minutes. Sam has
   written half of it in Python
```

### Tutor notes and answer key (for the AI only)

`make-cin-22.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Jay's telling the truth. He did change it, and he did restart it. Do what he did first, and see the same 801.

On a Mac it's `DESK_PHONE=100 npm start`. In PowerShell on Windows it's `$env:DESK_PHONE='100'; npm start`, and afterwards `Remove-Item Env:DESK_PHONE`.

In the table the build prints, there's a `○` in front of `/`. It means the page was made and put aside. At the moment it was made, the number it read was 801.

The password: search `.next/static` for `practice-word`, and it's there. The visitor's own browser asks for the description, and the address printed into it is `localhost:4100`. A visitor's `localhost` is the visitor's own computer.

If I've got Docker: `docker build -t alley-cinema:jay .`, look at the size, then `docker run --rm alley-cinema:jay cat .env`. When this was written it came to over 800 MB, with the whole of `.env` inside. Made on a Mac, it also downloads two packages when it starts, because parts installed for a Mac don't work in the image. With no network it prints `Ready` and then never answers anything, which is what the owner ran into. When you've looked, `docker rmi alley-cinema:jay`.

If I'm stuck: which file is each of the three things read in? Which of those run on the server, and which in the browser?

Ask before moving on: Would it help to rename `DESK_PHONE` to `NEXT_PUBLIC_DESK_PHONE`?

Listen for: No. It's still fixed during the build, and now there's a copy in the browser as well.

**Step 2**

The tests go through the whole move: build with what's in Jay's `.env`, then start it with what the cinema has.

Three tests: the extension is 100; the description comes from the cinema's distributor; and `.next/static` has neither the old address nor the password.

Be sure to cover: asking the distributor moves to `lib/partner.ts`, on the server. The names lose their `NEXT_PUBLIC_` and become `PARTNER_URL` and `PARTNER_WORD`. Don't forget to change the names in `.env` too.

The extension goes in a small component. It does `await connection()` first and then reads, with `<Suspense>` round it. The title's still made in advance, and only this small part waits for somebody to come.

The password has already been printed and sent out, so changing the code isn't enough. In a real project you'd ask the distributor for a new one.

If I'm stuck: the old `app/about.tsx` can go completely. The distributor in the test only accepts `shop-word`, so picking up the wrong password goes red too.

Ask before moving on: So when should you use `NEXT_PUBLIC_`?

Listen for: When the browser has to know it, it doesn't matter who sees it, and it's the same everywhere. The site number for visitor statistics, for example.

**Step 3**

`output: 'standalone'` collects what it needs to run into `.next/standalone`. When this was written that was about 50 MB. You start it with `node server.js` and not `npm start`, so the line in `test/site.ts` that starts the site has to change too.

Be sure to cover: it doesn't bring `.next/static`, so you have to copy that as well. If you forget, there are words on the page and nothing happens when you press anything. `HOSTNAME=0.0.0.0` lets people in from outside. `USER node` means it doesn't run as the administrator.

Be sure to cover: if there's a `.env` next to it during the build, that gets collected into `.next/standalone` too. So the `.env*` in `.dockerignore` can't be left out.

To do it: `docker build -t alley-cinema:1 .`, and then start it:

```bash
docker run --rm -p 3000:3000 -e DESK_PHONE=100 -e PARTNER_URL=http://host.docker.internal:4100 -e PARTNER_WORD=practice-word alley-cinema:1
```

`host.docker.internal` is how something in a container finds the computer it's on, if you're using Docker Desktop. At the cinema you'd write the distributor's real address. Start it again with another extension number, and don't make the image again.

To check: `docker run --rm alley-cinema:1 ls -a` shows no `.env`, and `docker run --rm alley-cinema:1 id -un` says `node`. Have me compare its size with `node:24-slim`. When this was written it was about 60 MB more.

If I haven't got Docker: write the Dockerfile and explain it to you line by line. If it hasn't been run, say it hasn't been run.

If I'm stuck: has `package-lock.json` been committed? Without it `npm ci` won't do anything. Change one line of code and make the image again. Was the `npm ci` step skipped?

Ask before moving on: The password's written after `-e`. Does it stay anywhere?

Listen for: It stays in the terminal's history, and anybody who can look at the settings of containers on this machine can see it. It's made up here, so it doesn't matter. In a real project it belongs with whatever looks after your secrets, and gets passed in at the start.

**Step 4**

We're not asking which way is cleverer. Ask three things: who else needs it besides this website, how long does it run, and does it have to be another language?

A stays in Next.js, and the server component goes and gets it. You don't need to write an address first and then ask yourself. That's an extra trip.

B is used by another company's machine, so it needs an address you've agreed on and won't keep changing. It can start as a Route Handler in the same site, and that works just as well. What would change your mind: if the site's updated three times a day, and each restart means nobody can scan a ticket at the door, move it out.

C is a program of its own that runs at a set time. Don't put it inside a request for a page. Nobody waits forty minutes, and it dies whenever the site restarts. It's in Python already, and there's no need to write it again in TypeScript.

If my answers are different, that's fine, as long as all three questions are answered and I can say what would change my mind.

Play Jay and leave this comment: “Since we're changing things anyway, let's split front and back while we're at it. One separate back end, and we can use it for a phone app later. It's going to happen sooner or later.”

Be sure to cover: he's half right. When there really is a second customer, splitting is right, and the scanner is one. But if everything's split now, every field that changes has to change on both sides and go out twice, and signing in, errors and addresses all need a second set. Keep the rules in `lib` for now, away from the pages. When the phone app really gets made, they can move.

Ask before moving on: If it were split, would the browser ask the back end directly, or would Next.js ask it from the server?

Listen for: People do both. If Next.js asks, the password never goes out and you don't have to deal with cross-origin rules, but there's one more stop on the way. If the browser asks directly there's one stop less, and the back end has to take care of signing in and cross-origin rules.

### Quick check answers (for the AI only)

1. The page was made during the build, and it read the 801 on the computer that built it. Starting the site only serves up what's already made.
2. Printed the value into the scripts that go to the browser. Anybody can see it, and it can't be changed any more.
3. The first part installs tools and builds, and there's a lot of stuff in it. The second only takes what's finished, so it's small and clean and has none of the tools.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `lib/partner.ts`:

```ts
import 'server-only';

// Ask from the server, with that machine’s own address and password. Visitors never see them
export async function askAbout() {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/1';
  const res = await fetch(url, { headers: { 'X-Word': process.env.PARTNER_WORD ?? '' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('The distributor answered ' + res.status);
  return res.text();
}
```

`app/page.tsx`, with `app/about.tsx` deleted:

```tsx
import { connection } from 'next/server';
import { Suspense } from 'react';
import { askAbout } from '@/lib/partner';

async function About() {
  await connection();
  const about = await askAbout().catch((error) => {
    console.error(error);
    return 'We can’t get the description just now';
  });
  return <p>{about}</p>;
}

// Wait for somebody to open the page, then read the extension number. Without the wait you get the one from the computer that built it
async function Desk() {
  await connection();
  return <p>Front desk: extension {process.env.DESK_PHONE ?? 'not filled in'}</p>;
}

export default function Home() {
  return (
    <main>
      <h1>On tonight: The Borrowed Umbrella</h1>
      <Suspense fallback={<p>Asking the distributor…</p>}><About /></Suspense>
      <Suspense fallback={<p>Front desk…</p>}><Desk /></Suspense>
    </main>
  );
}
```

`next.config.ts`:

```ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  // Collect only what it needs to run into .next/standalone
  output: 'standalone',
  // Anything not marked is made fresh every time. What should be cached has to say so
  cacheComponents: true,
  // Goes with the setting above. Without it there is a constant reminder
  partialPrefetching: true,
  // When an AI tool starts npm run dev, do not write an AGENTS.md of its own
  agentRules: false,
};
export default config;
```

`.dockerignore`:

```text
node_modules
.next
.git
.env*
data
```

`Dockerfile`:

```dockerfile
# First room: install things and build. We don’t keep this one
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Second room: bring over only what it needs to run
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
CMD ["node", "server.js"]
```

`test/site.ts`:

```ts
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// Start the built site on a free port, and stop it when the tests are done
export async function openSite(env: Record<string, string> = {}) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address() as { port: number };
  probe.close();
  const child = spawn(process.execPath, ['.next/standalone/server.js'], { stdio: 'ignore', env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1', ...env } });
  child.unref();
  process.on('exit', () => { child.kill(); });
  const url = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(url).then(() => true, () => false)) return url;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('The site did not start');
}
```

`test/shop.test.ts`:

```ts
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { openSite } from './site.ts';

// Build once, then move to the machine at the cinema, with its own extension number and address for the distributor
let url = '';
const partner = createServer((req, res) => {
  if (req.headers['x-word'] !== 'shop-word') return void res.writeHead(401).end();
  res.end('the story from the cinema');
});
before(async () => {
  await new Promise<void>((done) => { partner.listen(0, '127.0.0.1', done); });
  const { port } = partner.address() as AddressInfo;
  url = await openSite({ DESK_PHONE: '100', PARTNER_URL: 'http://127.0.0.1:' + port, PARTNER_WORD: 'shop-word' });
});
after(() => { partner.close(); partner.closeAllConnections(); });

test('you can see what’s on tonight', async () => {
  assert.ok((await (await fetch(url)).text()).includes('The Borrowed Umbrella'), 'there is no title');
});

test('the extension number goes with the machine, with no new build', async () => {
  const page = (await (await fetch(url)).text()).replaceAll('<!-- -->', '');
  assert.ok(page.includes('extension 100'), 'that is not the cinema’s extension');
});

test('so do the distributor’s address and password', async () => {
  assert.ok((await (await fetch(url)).text()).includes('the story from the cinema'), 'it did not ask the cinema’s distributor');
});

test('the scripts sent to the browser have no distributor’s address or password in them', () => {
  const folder = '.next/static';
  const scripts = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.js'));
  assert.ok(scripts.length > 0, 'no scripts found');
  for (const name of scripts) {
    const script = readFileSync(folder + '/' + name, 'utf8');
    assert.ok(!script.includes('localhost:4100') && !script.includes('practice-word'), 'found in ' + name);
  }
});
```

The answer to Jay: “I thought about the scanner separately, like you said. It goes in the site for now, at an address that won't keep changing. The accounts don't go in, they run by themselves at night. Nothing else gets split yet. Everything that fetches data is in `lib`, so if we really make a phone app, that's the part to move.”

### Common mistakes (for the AI only)

- Doing another build for the cinema. With an image for each machine, the one you tested isn't the one that's running.
- Removing `.env` from the image with `RUN rm`. It's still there in the layer before.
- Forgetting to copy `.next/static`, seeing words on the page and thinking it's done.
- Writing the password in the Dockerfile with `ENV` or `ARG`.
- Splitting it into three services now because we might need them later.

### Explain it back

1. Take a minute and tell the owner: why didn't changing the setting help, and why is the same package right wherever it goes now?
2. In your own words: when would you give a Next.js app a separate back end?

For the AI only:

1. The extension number used to be printed on the box while it was being packed, so nothing at the cinema could change it. Now the box only says “look at the list on the wall when you get there”. It's the same box, and it uses the number of wherever it's opened. It can be explained without the words “environment variable”.
2. Start with one app and keep the rules in a folder of their own. Split when something besides the website needs the same data and goes out at its own times, when the work runs much longer than anybody waits for a page, or when it has to be in another language, like a Python job. Splitting early costs a second deployment, a second sign-in to look after, and two sides to keep matching, so have a real reason first.

### Next

Out of the six tickets, pick the one that gave you the most trouble. Leave it two days, then do it again without the answers.
