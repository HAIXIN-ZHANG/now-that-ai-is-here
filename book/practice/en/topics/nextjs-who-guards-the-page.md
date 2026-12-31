---
name: Signing in, and pages only for you: where the guard stands
line: The page says “Please sign in first”. Mrs Rossi’s phone number is sitting in the page source.
need: Knowing roughly how cookies and signing in work, having written server components, and making branches and commits in Git
time: 60 min
out: One file that every ticket has to come through, and four new tests
where: alley-cinema
checked: 2026-12-31
---
## Explanation

There’s a keypad on the gate at the childcare centre.

You type in the code, the gate clicks, and you’re in. It’s twenty past five and everybody’s out in the garden. Along the corridor there are forty hooks with a number over each one, and a bag on nearly every hook. There’s nobody about. You take the blue one with the dinosaur on it and go and find your child.

At home you open it. Somebody else’s spare undies.

The gate did its job. You typed the code, and the code was right.

### The gate only knows you came in

The code says you’re a parent here. It doesn’t say which hook is yours.

Those are two questions. **Who are you?** That gets asked once, when you sign in, and after that the cookie answers it. **Is this one yours?** That has to be asked again for every single thing.

On the web, the hooks have numbers too, and the number’s at the end of the address. Anybody can make it one bigger. They’ve signed in, they’ve been checked, they really are a parent. And now they’re looking in the next child’s bag.

### A curtain isn’t a door

There’s something else about that gate.

In Next.js, a group of pages can share a frame round the outside, called a `layout`. A lot of people put the guard in the frame. If you haven’t signed in, it doesn’t show the page inside, only a line that says “Please sign in first”.

It looks shut. It’s really a curtain across the corridor. The page inside still ran on the server, it still went and fetched the data, and what it made went out along with everything else. It just wasn’t put where you’d see it.

Open the page source and you’ve lifted the curtain.

When people move from one page to another, the frame usually isn’t even run again. It was never meant to be a guard.

### Stand by the hooks

So where should the person stand? In the corridor, with a hand on the hooks.

Whoever comes, they look at the face first and then at the name on the bag. If the two go together, they pass the bag over. You don’t go along the hooks yourself, and you don’t get to see what anybody else has brought.

In code, that means “fetch it” and “ask whose it is” go in the same function. The page can’t go to the hooks by itself. It has to ask.

```js
const hooks = [
  { id: 1, owner: 'Ollie', bag: 'dinosaur bag' },
  { id: 2, owner: 'Priya', bag: 'rocket bag' },
];

const straightFromTheHook = (id) => hooks.find((hook) => hook.id === id);
const handOver = (who, id) => hooks.find((hook) => hook.id === id && hook.owner === who);

console.log('Helping yourself:', straightFromTheHook(1).bag);
console.log('Asking for it:', handOver('Priya', 1));
console.log('Asking for your own:', handOver('Priya', 2).bag);
```

It prints:

```text
Helping yourself: dinosaur bag
Asking for it: undefined
Asking for your own: rocket bag
```

If it isn’t theirs, the answer is that there isn’t one. It isn’t “there is one, but you can’t have it”. That would tell them the number’s real.

### Changes go through the same hands

You ask before anyone looks. You ask even more before anyone changes or cancels something.

The button may be on a page for people who’ve signed in, but that doesn’t mean only they can press it. The last topic said a server action is a request that anybody can send. It doesn’t come through that page, so it doesn’t come through the curtain either. The action has to go to the person by the hooks as well. Same person, same question.

So do you take the keypad off the gate?

Leave it. Somebody without the code can be sent round to the office straight away, and it saves them the walk. Just don’t expect the gate to know whose bag is whose.

The undies went back on Monday, washed and folded. There’s somebody by the hooks at twenty past five now, and she won’t give you so much as a hat without looking at you first.

## Topic · Signing in, and pages only for you: where the guard stands

### Before we start

1. In sites you've built, where did you check whether somebody had signed in?
2. Have you done an earlier topic in this list, and is the `alley-cinema` folder still there?
3. Are you on Mac or Windows?

### Starting code

`alley-cinema` is the website of The Alley, a small cinema. The cinema, the films, the people, the tickets and the passwords are all made up. Jay followed the rules for signing in: only a worked-out version of each password is stored, and the cookie has nothing in it but a random number. Today's ticket:

```text
CIN-16  Mr Lee has seen Mrs Rossi's ticket

Mr Lee: I wanted to look at mine and got the number at the end of the
address wrong. Somebody else's came up, with the end of their phone
number on it.

Tess (front desk): Mrs Rossi says her ticket's been refunded. She never
asked for that.

Jay: But everything under “My tickets” needs signing in. The layout checks
it. I signed out and tried, and all the page says is “Please sign in
first”.

Done means:
- you only see your own tickets. Somebody else's number looks exactly
  like a ticket that doesn't exist
- if you haven't signed in, it isn't on the page and it isn't in the
  source either
- you can only refund your own, and nothing at all without signing in
- you can still see your own tickets and refund them
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-cinema` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-16.mjs` and save this in it exactly as it is:

```js
import { randomBytes, scryptSync } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-16';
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

put('lib/store.ts', `import 'server-only';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export type Person = { id: number; name: string; salt: string; hash: string };
export type Ticket = { id: number; personId: number; film: string; seat: string; phone: string; cancelled?: true };
type Store = { people: Person[]; sessions: Record<string, number>; tickets: Ticket[] };

const file = () => process.env.MEMBERS_FILE ?? 'data/members.json';

export const read = (): Store => {
  if (!existsSync(/* turbopackIgnore: true */ file())) return { people: [], sessions: {}, tickets: [] };
  return JSON.parse(readFileSync(/* turbopackIgnore: true */ file(), 'utf8'));
};
export const write = (store: Store) => writeFileSync(file(), JSON.stringify(store, null, 2) + '\\n');
`);
put('lib/session.ts', `import 'server-only';
import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { read, write } from './store';

// If it matches, write down the sign-in and put its number in a cookie. The cookie only has the number. Who it belongs to stays with us
export async function signIn(name: string, word: string) {
  const store = read();
  const person = store.people.find((p) => p.name === name);
  if (!person) return false;
  if (!timingSafeEqual(scryptSync(word, person.salt, 32), Buffer.from(person.hash, 'hex'))) return false;
  const session = randomUUID();
  write({ ...store, sessions: { ...store.sessions, [session]: person.id } });
  // On the internet this also needs secure: true, so it only travels over https. On your own computer it is left out for now
  (await cookies()).set('session', session, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 });
  return true;
}

export async function currentPerson() {
  const session = (await cookies()).get('session')?.value;
  const { people, sessions } = read();
  const person = people.find((p) => session !== undefined && Object.hasOwn(sessions, session) && p.id === sessions[session]);
  return person ? { id: person.id, name: person.name } : null;
}
`);
put('app/actions.ts', `'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/lib/session';
import { read, write } from '@/lib/store';

export async function enter(_before: string, form: FormData) {
  if (!(await signIn(String(form.get('name')), String(form.get('word'))))) return 'Wrong name or password';
  redirect('/my');
}

export async function cancel(_before: string, form: FormData) {
  const store = read();
  const ticket = store.tickets.find((t) => t.id === Number(form.get('id')));
  if (!ticket) return 'No such ticket';
  ticket.cancelled = true;
  write(store);
  revalidatePath('/my', 'layout');
  return 'Refunded';
}
`);
put('app/page.tsx', `import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <h1>The Alley</h1>
      <p><Link href="/my">My tickets</Link></p>
    </main>
  );
}
`);
put('app/ask-form.tsx', `'use client';

import { type ReactNode, useActionState } from 'react';

type Action = (before: string, form: FormData) => Promise<string>;

export function AskForm({ action, button, children }: { action: Action; button: string; children: ReactNode }) {
  const [says, submit, waiting] = useActionState(action, '');
  return (
    <form action={submit}>
      {children}
      <button disabled={waiting}>{button}</button>
      <p role="status">{says}</p>
    </form>
  );
}
`);
put('app/sign-in/page.tsx', `import { enter } from '../actions';
import { AskForm } from '../ask-form';

export default function SignIn() {
  return (
    <main>
      <h1>Sign in</h1>
      <AskForm action={enter} button="Come in">
        <p><label>Name <input name="name" required autoComplete="username" /></label></p>
        <p><label>Password <input name="word" type="password" required autoComplete="current-password" /></label></p>
      </AskForm>
    </main>
  );
}
`);
put('app/my/layout.tsx', `import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';
import { currentPerson } from '@/lib/session';

// Every page under here needs signing in, so watch them all from here
async function Door({ children }: { children: ReactNode }) {
  const person = await currentPerson();
  if (!person) return <p>Please <Link href="/sign-in">sign in</Link> first</p>;
  return <><p>Hello, {person.name}</p>{children}</>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main>
      <h1>My tickets</h1>
      <Suspense fallback={<p>Looking…</p>}><Door>{children}</Door></Suspense>
    </main>
  );
}
`);
put('app/my/page.tsx', `import Link from 'next/link';
import { currentPerson } from '@/lib/session';
import { read } from '@/lib/store';

export default async function MyTickets() {
  const person = await currentPerson();
  const mine = read().tickets.filter((ticket) => ticket.personId === person?.id);
  return <ul>{mine.map((t) => <li key={t.id}><Link href={'/my/' + t.id}>{t.film}, {t.seat}</Link></li>)}</ul>;
}
`);
put('app/my/[id]/page.tsx', `import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cancel } from '@/app/actions';
import { AskForm } from '@/app/ask-form';
import { read } from '@/lib/store';

export default async function OneTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const ticket = read().tickets.find((t) => t.id === Number(id));
  if (!ticket) notFound();
  return (
    <>
      <h2>{ticket.film}</h2>
      <p>{ticket.seat}, phone ending {ticket.phone}{ticket.cancelled && ', refunded'}</p>
      <AskForm action={cancel} button="Refund"><input type="hidden" name="id" value={ticket.id} /></AskForm>
    </>
  );
}
`);
put('test/my.test.ts', `import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, beforeEach, test } from 'node:test';
import { post, submit } from './form.ts';
import { openSite } from './site.ts';

const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'members.json');
const person = (id: number, name: string, word: string) => {
  const salt = randomBytes(16).toString('hex');
  return { id, name, salt, hash: scryptSync(word, salt, 32).toString('hex') };
};
const people = [person(1, 'Ana', 'test-ana'), person(2, 'Ben', 'test-ben')];
const cancelled = (id: number) => JSON.parse(readFileSync(file, 'utf8')).tickets.find((t: { id: number }) => t.id === id).cancelled === true;

let url = '';
const open = async (path: string, cookie = '') => (await fetch(url + path, { headers: { Cookie: cookie } })).text();
before(async () => { url = await openSite({ MEMBERS_FILE: file }); });
beforeEach(() => writeFileSync(file, JSON.stringify({
  people,
  sessions: { ana: 1, ben: 2 },
  tickets: [{ id: 1, personId: 1, film: 'A film', seat: 'row 1 seat 1', phone: '1111' }, { id: 2, personId: 2, film: 'A film', seat: 'row 2 seat 2', phone: '2222' }],
})));

test('after signing in, you can see your own ticket', async () => {
  const res = await post(url + '/sign-in', { name: 'Ana', word: 'test-ana' });
  const cookie = res.headers.getSetCookie()[0].split(';')[0];
  assert.ok((await open('/my', cookie)).includes('row 1 seat 1'), 'it is not there');
});

test('the wrong password does not get you in', async () => {
  assert.equal(await submit(url + '/sign-in', { name: 'Ana', word: 'anything' }), 'Wrong name or password');
});

test('you can refund your own ticket', async () => {
  await post(url + '/my/1', {}, { cookie: 'session=ana' });
  assert.equal(cancelled(1), true);
});
`);
const members = () => {
  const person = (id, name, word) => {
    const salt = randomBytes(16).toString('hex');
    return { id, name, salt, hash: scryptSync(word, salt, 32).toString('hex') };
  };
  return {
    people: [person(1, 'Mr Lee', 'umbrella-umbrella'), person(2, 'Mrs Rossi', 'cucumber-cucumber')],
    sessions: {},
    tickets: [
      { id: 1, personId: 1, film: 'The Borrowed Umbrella', seat: 'row 3 seat 5', phone: '0012' },
      { id: 2, personId: 1, film: 'The Night Bus', seat: 'row 1 seat 2', phone: '0012' },
      { id: 3, personId: 2, film: 'The Borrowed Umbrella', seat: 'row 6 seat 1', phone: '0013' },
    ],
  };
};
commit('Jay', '2026-12-10', 'Sign in, see your own tickets and refund them');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/members.json'), JSON.stringify(members(), null, 2) + '\n');
console.log('Ready. Go in and look: cd alley-cinema. You are on the branch ' + branch);
```

Run `node make-cin-16.mjs`. If there's no `alley-cinema`, it makes one. If there is, it starts a separate branch in there called `cin-16`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-cinema` and `npm install`. It needs the internet and it's free. On a Mac it came to about 380 MB. `npm test` builds the site first, then starts the built one and asks it things. Allow ten-odd seconds. It should show 3 tests, green.

Run `npm run build`, then `npm start`, leave it running and open http://localhost:3000 . Two made-up people can sign in: Mr Lee, with the password `umbrella-umbrella`, and Mrs Rossi, with `cucumber-cucumber`. Tickets 1 and 2 are Mr Lee's, and 3 is Mrs Rossi's. It's all in `data/members.json`. **Don't use a real password of yours here.**

### Quick checks

1. (Step 1) A magazine's site checks in its `layout` whether you're a member. If you aren't, it only says “Join to read this”. Can the article inside get out?
2. (Step 2) I've signed in already. Why does it have to ask again for every ticket?
3. (Step 3) The refund button is on a page for people who've signed in. Does the action still have to ask?

### Goals

- Tell “who are you” from “is this yours”, and say why a `layout` can't guard anything.
- Put fetching the data and asking the question in one place, and have everything go through it, looking and changing alike.
- In tests, pretend to be somebody else, and nobody at all, and see whether you can get anything.

### Leave out

How passwords are stored (see “How to store passwords”), how a cookie remembers you (see “Sessions and cookies”), signing in with Google, roles such as staff who may see every ticket, and ready-made sign-in services. Real projects often use a ready-made library for signing in. You still have to write the part in this topic yourself.

### References

- [Next.js: signing in and permissions](https://nextjs.org/docs/app/guides/authentication)
- [Next.js: signing in with Cache Components on](https://nextjs.org/docs/app/guides/authentication-with-cache-components)
- [Next.js: data security](https://nextjs.org/docs/app/guides/data-security)
- [Next.js: proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [OWASP: getting at other people's things by changing a number](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)

This topic was written with Next.js 16. Once it's installed, the documentation for exactly that version is in `node_modules/next/dist/docs`. When you're not sure, look there first.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign in as Mr Lee and open `/my/3`. Then open a private window, don't sign in, open `/my/3` and read the source | You've seen both holes yourself, and can say which file each one is in |
| 2 | Make a branch, `fix-16`. Write two tests about looking at tickets. Then write `lib/my-tickets.ts`, have every look go through it, and leave the `layout` to say hello | Two tests go from red to green. Open `/my/3` without signing in and you're at the sign-in page, with no `0013` in the source |
| 3 | Write two tests about refunds: Mr Lee changes the number to somebody else's, and somebody who hasn't signed in sends the form straight in. Put refunds through `lib/my-tickets.ts` too | All 7 tests are green. Your own ticket can still be refunded, and the page says “refunded” |
| 4 | Do it Jay's way: write a `proxy.ts`, run the tests with it on the old code, and count how many it stops. Write the merge note and answer his comment | You can say which two it stops and which two it doesn't |

### Tutor notes and answer key (for the AI only)

`make-cin-16.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted. The passwords are made up. If I want to change one to a password I really use, ask me not to.

**Step 1**

The two holes are different, so look at them one at a time.

The first: Mr Lee has signed in, he opens `/my/3`, and Mrs Rossi's whole ticket is on the page. `app/my/[id]/page.tsx` takes the number and goes and finds it. From beginning to end it never asks who wants to know.

The second: nobody's signed in, and the page only says “Please sign in first”. Search the source for `0013` and it's there. `layout.tsx` didn't put the page inside where you'd see it, but the server had already made that page, and it was sent along.

If I'm stuck: it's View Page Source you want, not the Elements panel in developer tools. Read all of `layout.tsx`. Which line decides whether the page inside is shown? Does the list at `/my` have the same trouble? It picks out one person's tickets by itself, so it doesn't.

Ask before moving on: How did Mrs Rossi's ticket get refunded? Take a guess first.

Listen for: Mr Lee may have pressed Refund on her page, or somebody may have sent the refund straight in with the number 3 on it. The action never asked who it was, so either would work. What's been written down so far can't tell us which.

**Step 2**

From now on, pages aren't allowed to go to `lib/store.ts` themselves. They have to ask `lib/my-tickets.ts`.

Be sure to cover: it has a `me()` in it that asks who you are first, and does `redirect('/sign-in')` if you haven't signed in. `myTickets()` only picks from that person's tickets. `myTicket(id)` looks inside `myTickets()`, so there's no way round that skips the question.

Pick out what's handed over one thing at a time too. Don't pass `personId` along with it.

If it isn't theirs, return `null`, and the page uses `notFound()`. That looks exactly the same as a ticket that never existed.

`layout.tsx` now only says hello. `{children}` moves out of `Door` and gets a `<Suspense>` of its own.

If I'm stuck: in a test, you become somebody by putting them in `Cookie`. `session=ana` is already written down in the file. Use `!page.includes(…)` in the assertion, and add a sentence. The test for not signing in has to look at the source, not at what the page says.

Ask before moving on: Later there'll be a “My favourites” page. Will somebody new forget to ask?

Listen for: To get tickets, they have to go to `my-tickets.ts`, so they can't forget. If they write another place that fetches something else, they still can. So that data needs a guard of its own, and whoever reviews the change should be watching for it.

**Step 3**

An action doesn't go through the page. Write the tests first and see them red.

Two tests: Mr Lee opens his own number 1 and changes the number to 2 when he sends it in; and somebody who hasn't signed in sends in a form that another person opened.

`cancelMyTicket(id)` calls `me()` first, then looks with the number and the person together. If there's nothing, it says “No such ticket”.

After a refund, `revalidatePath('/my', 'layout')` fetches both the list and the ticket again. The code had that already. Don't change it to `refresh()`. When this topic was written, on this page with `[id]` in its address, “refunded” didn't show straight away after that change.

If I'm stuck: you can try it in the browser too. In developer tools, change the hidden `id` to 3 and press Refund. Finding the ticket and then checking whose it is, or finding it with both conditions at once: which is harder to get wrong?

Ask before moving on: When there's nothing to find, should it say “That ticket isn't yours”?

Listen for: No. Then he'd know number 3 is real, and could go on trying them one by one.

**Step 4**

Jay says: “Then let's have a `proxy.ts` that sends everybody who hasn't signed in to the sign-in page. One place, done, and we don't have to ask in every function.” Don't answer yet. Try it his way.

How: commit your own work first, then `git switch -c try-proxy`. Use `git restore --source cin-16 app lib` to put `app` and `lib` back to how they were, add `proxy.ts`, and run the tests. When you've seen it, commit it or throw it away, and go back to `fix-16`. In Next.js 16 it's called `proxy.ts`. It used to be `middleware.ts`.

What happens: the two about not signing in go green, and the two about changing the number are still red. It only looks at whether there's a cookie. It doesn't know whose ticket it is.

Be sure to cover: he's half right. One place that stops people who haven't signed in is good, and it's quick, so it can go on the outside. But it doesn't even ask whether the cookie's real. Write anything at all in one and you're through. What counts is still the line next to the data.

Ask before moving on: When you write back to Tess, what is there to say besides that it's fixed?

Listen for: Mrs Rossi's ticket has to be given back to her, with an apology. Somebody else has seen the end of her phone number, and she should be told. Then the owner can decide whether to go through the records and see whose else was opened.

### Quick check answers (for the AI only)

1. Yes. The page inside has already run, and what it made is sent along with the rest. The `layout` only leaves it out of sight.
2. Signing in says who I am. It doesn't say this ticket is mine.
3. Yes. An action is a request of its own. It doesn't go through that page, or through the `layout`.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `lib/my-tickets.ts`:

```ts
import 'server-only';
import { redirect } from 'next/navigation';
import { currentPerson } from './session';
import { read, type Ticket, write } from './store';

// Looking at a ticket or refunding one goes through here. Each one asks who you are first, then looks only among your tickets
async function me() {
  const person = await currentPerson();
  if (!person) redirect('/sign-in');
  return person;
}

const show = ({ id, film, seat, phone, cancelled }: Ticket) => ({ id, film, seat, phone, cancelled: cancelled === true });

export async function myTickets() {
  const { id: personId } = await me();
  return read().tickets.filter((ticket) => ticket.personId === personId).map(show);
}

export async function myTicket(id: number) {
  return (await myTickets()).find((ticket) => ticket.id === id) ?? null;
}

export async function cancelMyTicket(id: number) {
  const { id: personId } = await me();
  const store = read();
  const ticket = store.tickets.find((t) => t.id === id && t.personId === personId);
  if (!ticket) return false;
  ticket.cancelled = true;
  write(store);
  return true;
}
```

`app/actions.ts`:

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cancelMyTicket } from '@/lib/my-tickets';
import { signIn } from '@/lib/session';

export async function enter(_before: string, form: FormData) {
  if (!(await signIn(String(form.get('name')), String(form.get('word'))))) return 'Wrong name or password';
  redirect('/my');
}

export async function cancel(_before: string, form: FormData) {
  if (!(await cancelMyTicket(Number(form.get('id'))))) return 'No such ticket';
  revalidatePath('/my', 'layout');
  return 'Refunded';
}
```

`app/my/layout.tsx`:

```tsx
import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';
import { currentPerson } from '@/lib/session';

// This only says hello. The one guarding the tickets is lib/my-tickets.ts
async function Hello() {
  const person = await currentPerson();
  return <p>{person ? 'Hello, ' + person.name : <Link href="/sign-in">Sign in</Link>}</p>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main>
      <h1>My tickets</h1>
      <Suspense fallback={<p>…</p>}><Hello /></Suspense>
      <Suspense fallback={<p>Looking…</p>}>{children}</Suspense>
    </main>
  );
}
```

`app/my/page.tsx`:

```tsx
import Link from 'next/link';
import { myTickets } from '@/lib/my-tickets';

export default async function MyTickets() {
  const mine = await myTickets();
  return <ul>{mine.map((t) => <li key={t.id}><Link href={'/my/' + t.id}>{t.film}, {t.seat}</Link></li>)}</ul>;
}
```

`app/my/[id]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { cancel } from '@/app/actions';
import { AskForm } from '@/app/ask-form';
import { myTicket } from '@/lib/my-tickets';

export default async function OneTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await myTicket(Number(id));
  if (!ticket) notFound();
  return (
    <>
      <h2>{ticket.film}</h2>
      <p>{ticket.seat}, phone ending {ticket.phone}{ticket.cancelled && ', refunded'}</p>
      <AskForm action={cancel} button="Refund"><input type="hidden" name="id" value={ticket.id} /></AskForm>
    </>
  );
}
```

At the end of `test/my.test.ts`:

```ts
test('change the number in the address to somebody else’s and you see nothing', async () => {
  const page = await open('/my/2', 'session=ana');
  assert.ok(!page.includes('2222') && !page.includes('row 2 seat 2'), 'Ben’s ticket is showing');
});

test('not signed in, and there is nothing in the page source either', async () => {
  const page = await open('/my/1');
  assert.ok(!page.includes('1111') && !page.includes('row 1 seat 1'), 'Ana’s ticket is in the page source');
});

test('you cannot refund somebody else’s ticket', async () => {
  await post(url + '/my/1', { id: '2' }, { cookie: 'session=ana' });
  assert.equal(cancelled(2), false);
});

test('sending in a refund without signing in does not work', async () => {
  await post(url + '/my/1', {}, { cookie: 'session=ana', sendAs: '' });
  assert.equal(cancelled(1), false);
});
```

The `proxy.ts` tried in step 4:

```ts
import { type NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) return NextResponse.redirect(new URL('/sign-in', request.url));
}

export const config = { matcher: '/my/:path*' };
```

The answer to Jay: “I tried it your way. It stopped both of the ones who hadn't signed in, so it can go on the outside. The two who changed the number still got through, because it doesn't know whose ticket it is. So looking and refunding both go through `my-tickets.ts` now, and that asks whether it's yours.”

### Common mistakes (for the AI only)

- Making the check in the `layout` stricter and leaving everything else as it is.
- Writing the check again on each page, and missing it on the fifth.
- Using a long number nobody could guess instead of 1, 2, 3, and calling that safe. Addresses get forwarded, and they stay in logs.
- Answering “You're not allowed to see this” when it isn't theirs. That says the number is real.
- Testing signed in and not signed in, and never testing signed in as somebody else.

### Explain it back

1. Take a minute and tell the owner: you had to sign in, so how did Mr Lee see Mrs Rossi's ticket? And why can't he now?
2. In your own words: where do you check who may see what in a Next.js app, and why not in the layout?

For the AI only:

1. We used to check people at the front gate and nowhere else. Once you were in, you could help yourself. Now somebody looks at the name on every ticket before handing it over, and it's the same for refunds. It can be explained without the word “authorisation”.
2. Next to the data. Every look and every change goes through one file on the server that asks who you are and only searches among your own things. A layout isn't a guard: the page under it still runs, so its data can be sent even when nothing shows, and actions don't go through the layout at all. A proxy is good for sending people to the sign-in page early, but it can't tell whose ticket it is.

### Next

The distributor takes five seconds to send the description. For those five seconds, the whole website is white.
