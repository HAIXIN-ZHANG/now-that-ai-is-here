---
name: pnpm workspaces: keep projects together and write each rule once
line: The student ticket was $16 online. At the door, the machine wanted another three dollars.
need: Installing packages and running tests with npm, and making branches and commits in Git
time: 60 min
out: A repository that installs once and runs everything, a package both sides share, and six new tests
where: alley-together
checked: 2026-12-31
---
## Explanation

Uncle Ray keeps the rules for backyard cricket on his fridge. The bin’s the wicket. One hand, one bounce, you’re out. Over the fence, you’re out, and you go and get it.

When you moved into a place of your own you copied them down, every line, in your best handwriting.

Three years later Christmas is at yours. Ray hits the second ball over the fence and puts both arms in the air.

“That’s out,” you say. “It’s on the sheet.”

“I changed that one ages ago,” he says. “It’s six now.”

### They were the same on the day you copied them

Two copies of anything start going their own ways the moment you’ve finished copying.

Code does it too. The website has a piece that works something out, another program needs the same thing, and the quickest way is to copy the whole file across. On that day the two are identical and every test passes. Later somebody changes one of them, and changes its test to match, and everything still passes.

Each copy agrees with its own test. What’s missing is a test that looks at both.

### Put them on one fridge

The simplest fix is not to copy. Your sheet would only have one line on it: cricket, see Ray’s fridge.

But Ray’s fridge is two hours up the highway. So first you’d have to get both households onto one fridge.

You put several projects in one repository, and a single file tells pnpm that these folders belong together. That’s called a **workspace**. Install once and all the projects are ready. The part they share becomes a little package too, with a name of its own, and whoever wants it writes that name in their own `package.json`.

pnpm doesn’t make you a copy. What it puts in `node_modules` is a signpost. Follow it and you’re looking at the original. Somebody changes a word over there and it’s already changed when you look from here, with nothing to install again.

### Change one thing, then work out who to tell

```js
const uses = {
  'Christmas Day': ['cricket rules'],
  'the beach house': ['cricket rules', 'card rules'],
  'Friday poker': ['card rules'],
};

const changed = 'cricket rules';
const places = Object.keys(uses);
const again = places.filter((place) => uses[place].includes(changed));

console.log('Tell everyone at:', again.join(', '));
console.log('Leave alone:', places.filter((place) => !again.includes(place)).join(', '));
```

It prints:

```text
Tell everyone at: Christmas Day, the beach house
Leave alone: Friday poker
```

That’s what sharing costs you. Get your own copy wrong and you’ve only spoiled your own backyard. Change the one on Ray’s fridge and two households are playing by it this afternoon.

So write down who uses what. Once it’s written down, a machine can work out who needs another look.

### Some things aren’t for sharing

Each household has a line about what’s in the way. Ray’s says, caught off the lemon tree, you’re out. Yours says, caught off the clothes line, you’re not, and mind the sheets.

They look very much alike, only a few words apart. Somebody’s going to want to turn them into one line, with “if it’s at Ray’s” in it.

Leave them. That isn’t one rule that got copied out twice. It’s two backyards.

You crossed out “out” on your sheet that afternoon and wrote “six”. Then you put the next ball over the fence yourself. Ray watched it go. “Six,” he said. “You still have to go and get it.”

## Topic · pnpm workspaces: keep projects together and write each rule once

### Before we start

1. Does your code live in one repository per project, or several projects in one?
2. Is there any part of it that was copied from another project?
3. Are you on Mac or Windows? What does `pnpm -v` say in your terminal?

### Starting code

`alley-together` holds two programs for The Alley, a small cinema. The cinema and the people are made up. `web` is the website, with the ticket prices on it. `door` is the machine that scans tickets at the door. They're already in one repository, but each installs its own things and keeps its own prices. Today's ticket:

```text
CIN-25  $16 online, $19 at the door

Tess (front desk): The website says $16 for a student ticket. They get to the
door, I scan it, and the machine says $19 and tells me to ask for $3 more.
Four of them paid up yesterday. Today one wouldn't, with a queue behind him.

Tess: And there was a man on a seniors ticket on Tuesday. $12 on the website,
$10 on the machine. He asked if we were having trouble with our sums.

Jay: But the tests are green on both sides. I've just run them.

The owner: The website's right. Students are $16, everyone gets $5 off on
Tuesdays, and nothing goes below $12.

Done means:
- the same ticket costs the same online and at the door, and a test watches it
- prices are written in one place, so one change changes both
- install once, and one command tests everything
- after a change, we can say which projects need testing again
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-together` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-25.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-together';
const branch = 'cin-25';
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-together')) stop('The alley-together here is not the project for this list');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. Go in and carry on: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-together has changes that are not committed. Commit them first, or put them back with git restore:\n' + left);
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
`);
put('README.md', `# alley-together

Two programs for The Alley, a small cinema, kept together:

- web: the website, with the ticket prices on it
- door: the ticket scanner. Scan a ticket and it says what that ticket should cost
`);
const tsconfig = (more) => JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], types: ['node'], strict: true, noEmit: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', isolatedModules: true, allowImportingTsExtensions: true, ...more,
  },
}, null, 2) + '\n';
put('web/package.json', JSON.stringify({
  name: 'web', private: true, type: 'module',
  scripts: { dev: 'next dev', build: 'next build', start: 'next start', test: 'node --test "test/*.test.ts"' },
  dependencies: { next: '~16.4.6', react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: { '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0', typescript: '^6.0.3' },
}, null, 2) + '\n');
put('web/tsconfig.json', JSON.stringify({
  ...JSON.parse(tsconfig({ esModuleInterop: true, resolveJsonModule: true, jsx: 'react-jsx', incremental: true, allowJs: true, plugins: [{ name: 'next' }] })),
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
put('web/next.config.ts', `import type { NextConfig } from 'next';

const config: NextConfig = {
  // When an AI tool starts dev, do not write an AGENTS.md of its own
  agentRules: false,
};
export default config;
`);
put('web/app/layout.tsx', `import type { ReactNode } from 'react';

export const metadata = { title: 'The Alley' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en-AU"><body>{children}</body></html>;
}
`);
put('web/app/page.tsx', `import { days, priceOf, whos } from '../lib/prices.ts';

export default function Home() {
  return (
    <main>
      <h1>Tickets</h1>
      <ul>
        {days.flatMap((day) => whos.map((who) => <li key={day + who}>{\`\${who}, \${day}: $\${priceOf(who, day)}\`}</li>))}
      </ul>
    </main>
  );
}
`);
const prices = `export const whos = ['adult', 'student', 'senior'] as const;
export const days = ['weekday', 'Tuesday'] as const;
export type Who = (typeof whos)[number];
export type Day = (typeof days)[number];

const usual: Record<Who, number> = { adult: 24, student: 19, senior: 15 };

// $5 off on Tuesdays
export const priceOf = (who: Who, day: Day) => usual[who] - (day === 'Tuesday' ? 5 : 0);
`;
const priceTest = (from, student) => `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceOf } from '${from}';

test('weekday prices', () => {
  assert.deepEqual([priceOf('adult', 'weekday'), priceOf('student', 'weekday')], [24, ${student}]);
});

test('$5 off on Tuesdays', () => {
  assert.equal(priceOf('adult', 'Tuesday'), 19);
});
`;
put('web/lib/prices.ts', prices);
put('web/test/prices.test.ts', priceTest('../lib/prices.ts', 19));
put('door/package.json', JSON.stringify({
  name: 'door', private: true, type: 'module',
  scripts: { start: 'node index.ts', test: 'node --test "test/*.test.ts"' },
  devDependencies: { '@types/node': '^24.19.2', typescript: '^5.9.3' },
}, null, 2) + '\n');
put('door/tsconfig.json', tsconfig({}));
put('door/prices.ts', prices);
put('door/index.ts', `// Plays the scanner at the door: node door/index.ts student weekday
import { type Day, days, priceOf, type Who, whos } from './prices.ts';

const [who, day] = process.argv.slice(2);
if (!whos.includes(who as Who) || !days.includes(day as Day)) {
  console.log('No such ticket. Ask like this: node door/index.ts student weekday');
  process.exit(1);
}
console.log(\`\${who}, \${day}: $\${priceOf(who as Who, day as Day)}\`);
`);
put('door/test/prices.test.ts', priceTest('../prices.ts', 19));
commit('Jay', '2026-12-08', 'The scanner needs the prices too, so copy them over from the website');
change('web/lib/prices.ts', 'student: 19', 'student: 16');
change('web/lib/prices.ts', `// $5 off on Tuesdays
export const priceOf = (who: Who, day: Day) => usual[who] - (day === 'Tuesday' ? 5 : 0);`, `// $5 off on Tuesdays, and never below $12
export const priceOf = (who: Who, day: Day) => Math.max(12, usual[who] - (day === 'Tuesday' ? 5 : 0));`);
put('web/test/prices.test.ts', priceTest('../lib/prices.ts', 16));
commit('Jay', '2026-12-15', 'Students now $16, and never below $12 on Tuesdays');
console.log('Ready. Go in and look: cd ' + root + '. You are on the branch ' + branch);
```

Run `node make-cin-25.mjs`. If there's no `alley-together`, it makes one. If there is, it starts a separate branch in there called `cin-25`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-together`. You don't need to install anything yet. Just ask:

```text
node door/index.ts student weekday
node --test "web/test/*.test.ts" "door/test/*.test.ts"
node --test "web/test/*.test.ts" "door/test/*.test.ts"
```

The second one should show 4 tests, all green. Node.js runs these `.ts` files directly, which is why it has to be 22.18 or newer.

Step 2 needs pnpm. If you haven't got it, run `npm install -g pnpm@10.24.0`. It's free. That's the version this topic was written with, and newer ones say some things differently. Step 2 also needs the internet. Most of the download is Next.js, over 300 MB, unless pnpm has already installed the same version for you somewhere else.

### Quick checks

1. (Step 1) The tests are green on both sides. Why are the prices different?
2. (Step 2) What goes in `pnpm-workspace.yaml`?
3. (Step 3) In `"@alley/prices": "workspace:*"`, what happens if you leave out `workspace:`?

### Goals

- Put several projects in one workspace with pnpm, install once, and test them all with one command.
- Turn a shared rule into a package that both sides use.
- After a change, work out which projects to test again, and say what shouldn't be shared.

### Leave out

How npm, pnpm and yarn differ (see “How npm, pnpm and yarn differ”), publishing a package, tools such as Turborepo and Nx, building an image from one project in the repository, and keeping the history when you merge several repositories.

### References

- [pnpm: Workspace](https://pnpm.io/workspaces)
- [pnpm: Filtering](https://pnpm.io/filtering)
- [pnpm: Catalogs](https://pnpm.io/catalogs)
- [Next.js: transpilePackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/transpilePackages)
- [Node.js: Running TypeScript directly](https://nodejs.org/api/typescript.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask the machine at the door about all six tickets. Compare `web/lib/prices.ts` with `door/prices.ts`, and look at the commits | You can say which three are different, which commit they've been different since, and why no test went red |
| 2 | Make a branch, `fix-25`. Write the outer `package.json` and `pnpm-workspace.yaml`, and install once. Then write a test that looks at both sides together | `pnpm test` runs everything with one command. Of the 6 new tests, 3 are red |
| 3 | Move the prices into `packages/prices`, have both sides use it, and delete the two old copies | All 6 are green. `student: 16` appears in one place in the whole repository |
| 4 | Change a price without installing again and see whether both sides change. Use `--filter` to work out what needs testing. Put it back, write the merge note and answer Jay's comment | You can say why changing a price and changing a heading on the website give different lists |

### Tutor notes and answer key (for the AI only)

`make-cin-25.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Don't install or change anything yet. Three tickets are different: student on a weekday, 16 and 19; student on Tuesday, 12 and 14; senior on Tuesday, 12 and 10.

`git log --oneline` has only two commits. The first copied the file over, and the second changed only the website. `git show --stat HEAD` shows that everything it touched is in `web`.

If I'm stuck: `diff web/lib/prices.ts door/prices.ts`, or compare the two files in an editor on Windows. What price does the test at the door expect for a student? Does any test mention both sides?

Ask before moving on: On the day Jay changed the website, what could have reminded him there was another copy at the door?

Listen for: Nothing, that day. A copied file doesn't say it's a copy, so somebody has to remember. A comment would help a little. The first commit message even says so, but nobody goes back and reads those.

**Step 2**

Bring them together first, then write a test that goes red. Don't fix the prices in this step.

The outer `package.json` only tells the others to get to work. There's no code in it. Mark it `private` so nobody publishes it by accident. `packageManager` says which pnpm to use, so everybody's install comes out the same.

`pnpm-workspace.yaml` lists the folders that belong together. Put `packages/*` in now, for the next step.

Be sure to cover: the two sides started out on different versions of TypeScript, 6 for the website and 5 for the door. Put the version in `catalog`, write `"catalog:"` in both `package.json` files, and next time it's one line to change. `pnpm ls -r typescript --depth 0` shows both on 6.

`pnpm -r test` runs each project's own tests. Then the outer folder needs one more, which starts the built website and compares what the page says with what the machine says.

There's only one `pnpm-lock.yaml`, in the outer folder. Commit it.

If I'm stuck: the website has to be built before the test, so `test` is three parts joined with `&&`. If something else is using port 3917, choose another.

Ask before moving on: Why does this test read the page and the machine's answer, and not just compare the two `prices.ts` files?

Listen for: The page and the machine are what people see. The files could match and one side might not be using its file.

**Step 3**

The least a package needs is a folder, a `package.json` and one file.

With `"exports": "./prices.ts"`, anybody who writes `from '@alley/prices'` gets that file. `@alley/` in front is the family name. You can see it didn't come off the internet.

Write `"@alley/prices": "workspace:*"` on both sides, then `pnpm install`.

Be sure to cover: `workspace:` means only the one in this repository will do. Write `"^1.0.0"` and it may go looking on the internet for a package with that name. Not finding one is the good result. If somebody has published something under that name, you've just installed a stranger's code.

Move the file with `git mv`, so the history shows it's the same one. Move the old test too, and add one for “never below $12”.

If I'm stuck: the `import` line has to change on both sides. `ls -l door/node_modules/@alley` shows a signpost pointing to `packages/prices`. Leave it out of `door/package.json` and you get `ERR_MODULE_NOT_FOUND`, because pnpm won't let you use what you haven't listed.

Next.js needs no extra setting. It handles TypeScript packages from the workspace by itself.

Ask before moving on: Should the website keep an empty `lib/prices.ts` that just passes the new one along?

Listen for: Not here, because only one place uses it. If dozens did, you could keep it for a while, change them bit by bit, and write down the day it goes.

**Step 4**

Change the student price to 15, install nothing, and ask the machine at the door again. It already says $15. That's the difference between a signpost and a copy. The website only changes once it's built again.

Now see who's affected. `pnpm --filter "...[HEAD]" ls --depth -1` lists what's changed and everything that uses it. After changing a price, all three are there. Put it back, change only the heading on the page, and it's just `web`.

Be sure to cover: three dots in front mean “whoever uses me”. After the name they mean “whatever I use”. `[HEAD]` compares with the last commit. In automatic checks it's usually compared with the main branch. Keep the quotation marks round it.

Change something in the outer folder, such as `package.json` or `pnpm-lock.yaml`, and it's hard to say who's affected. Test the lot.

Play Jay and leave this comment: “Now it's all in one place, let's make a package out of anything that looks the same on both sides. Buttons, how we write dates, error messages, everything.”

Be sure to cover: he's half right. Prices belong in a package because there's only one right answer, and any difference is a bug. Buttons and wording may not. The website talks to customers, and the machine at the door talks to Tess in a hurry. They look alike today and will go their own ways tomorrow. Force them together and you grow a heap of “if this is the door”. Ask first: if the two sides are different, is that a bug? If it is, share it. If it isn't, let each write its own.

Ask before moving on: If the shared price is wrong, both sides are wrong together. Wouldn't two copies be better?

Listen for: They would both be wrong, so its tests have to be more careful and one more person should look at a change. But when both are wrong somebody notices straight away, and there's one place to fix. When one side is wrong, like this time, it takes two days of arguing at the door.

### Quick check answers (for the AI only)

1. Each test looks only at its own copy. The website's says 16, the door's says 19, and each one matches.
2. Which folders belong together. Each has a `package.json` of its own. It can also hold the versions they share.
3. pnpm may look on the internet for a package of that name. It may find nothing, or install something a stranger published.

### Reference result (for the AI only)

For comparison only. Don't hand it over. The outer `package.json`:

```json
{
  "name": "alley-together",
  "private": true,
  "packageManager": "pnpm@10.24.0",
  "scripts": {
    "test": "pnpm -r test && pnpm --filter web build && node --test \"test/*.test.ts\""
  }
}
```

`pnpm-workspace.yaml`:

```yaml
packages:
  - web
  - door
  - packages/*

# Versions that more than one project uses are written here and nowhere else
catalog:
  '@types/node': ^24.19.2
  typescript: ^6.0.3
```

`packages/prices/package.json`:

```json
{
  "name": "@alley/prices",
  "private": true,
  "type": "module",
  "exports": "./prices.ts",
  "scripts": {
    "test": "node --test \"test/*.test.ts\""
  }
}
```

`packages/prices/prices.ts` is the old `web/lib/prices.ts` without a word changed. `packages/prices/test/prices.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceOf } from '../prices.ts';

test('weekday prices', () => {
  assert.deepEqual([priceOf('adult', 'weekday'), priceOf('student', 'weekday')], [24, 16]);
});

test('$5 off on Tuesdays', () => {
  assert.equal(priceOf('adult', 'Tuesday'), 19);
});

test('never below $12', () => {
  assert.equal(priceOf('senior', 'Tuesday'), 12);
});
```

`web/package.json`:

```json
{
  "name": "web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "@alley/prices": "workspace:*",
    "next": "~16.4.6",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "typescript": "catalog:"
  }
}
```

`door/package.json`:

```json
{
  "name": "door",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node index.ts"
  },
  "dependencies": {
    "@alley/prices": "workspace:*"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "typescript": "catalog:"
  }
}
```

In `web/app/page.tsx` and `door/index.ts`, only the line that imports the prices changes, to `from '@alley/prices'`.

`test/together.test.ts`:

```ts
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { before, test } from 'node:test';

// Start the built website and read the prices on the page
let page = '';
before(async () => {
  const port = '3917';
  const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], { cwd: 'web', stdio: 'ignore' });
  site.unref();
  process.on('exit', () => { site.kill(); });
  for (let i = 0; i < 100 && !page; i += 1) {
    page = await fetch('http://localhost:' + port).then((res) => res.text(), () => '');
    if (!page) await new Promise((done) => setTimeout(done, 100));
  }
});

for (const day of ['weekday', 'Tuesday']) {
  for (const who of ['adult', 'student', 'senior']) {
    test(who + ', ' + day + ': same price online and at the door', () => {
      const door = execFileSync(process.execPath, ['door/index.ts', who, day], { encoding: 'utf8' }).trim();
      const web = new RegExp(who + ', ' + day + ': \\$\\d+').exec(page)?.[0];
      assert.equal(door, web);
    });
  }
}
```

The answer to Jay: “The prices are shared now, because any difference there is a bug. I've left the buttons and the wording alone. The website and the door are meant to be different. Before we share anything else, let's ask whether a difference would be a bug.”

### Common mistakes (for the AI only)

- Changing the door's price to 16 and adding no test. It'll be missed again next time.
- Making a `packages/shared` and throwing everything in. Six months later nobody dares touch it.
- Reaching for `../packages/prices/prices.ts` straight from `door`. It runs, but now the machine can't tell who uses what.
- Leaving a `package-lock.json` in each project.
- Using `workspace:*` and forgetting to commit `pnpm-lock.yaml`.

### Explain it back

1. Take a minute and tell Tess why the website and the door were three dollars apart, and why it won't happen again.
2. When should code be shared between two apps in a monorepo?

For the AI only:

1. The price used to be written down twice. The website's was changed and nobody remembered the one at the door. Now there's one, both sides look at it, and a check compares the two prices every time. It can be said without the word “repository”.
2. I share it when a difference between the two apps would be a bug, like prices or validation rules. I put it in a small package, declare it with the workspace protocol, and test it carefully because a mistake reaches everyone. If two pieces only look alike today, like buttons or messages for different users, I leave them apart. Because each app declares what it uses, the tool can tell me which ones to test after a change.

### Next

Tailwind CSS: write class names in full and set a colour once. The prices match now. Tess puts the two screens side by side. This one's blue and that one's blue, she says, so why aren't they the same blue?
