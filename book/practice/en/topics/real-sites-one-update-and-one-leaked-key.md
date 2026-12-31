---
name: Update one package, change one key, one thing at a time
line: Every package is up to date, every test is green, and the lamp costs $1.28.
need: Have used npm install, have written a test or two, can make a Git branch and commit, and can read a commit history
time: 60 min
out: Two updates done separately, an old key that no longer works, and a check that runs before each commit
where: repair-shop
checked: 2026-12-31
---
## Explanation

The mower’s rattling.

You’ve got it on its side on the grass anyway, so you change the blade. The spark plug’s cheap, so you do that too. And the air filter, while you’re at it.

That’s the afternoon gone. You stand it up, pull the cord, and nothing happens. It doesn’t even rattle.

Which one was it?

### One thing, then try it

Now you’ve got to take them all out again, one after another. If you’d changed the blade and pulled the cord, then the plug and pulled the cord, you’d know. Whatever you had in your hand when it went quiet, that’s the one.

Updating packages other people wrote is the same. Bring five up together, and when something breaks, all you know is that “the update did it”. So you put all five back, and the one that really needed changing goes back with the rest.

Do one at a time. Give each its own commit, and try it straight after. It isn’t much slower, and on the day something breaks it’s a lot quicker.

### It says so on the packet

There’s small print on the packet the plug came in. What size it is, what it fits, that from this year the thread’s different. Nobody reads that. You fish it out of the bin when the thing won’t go in.

A package has a version number in three parts. When the first part changes, the author’s telling you it isn’t the way it was, and you’ll have to change something. What to change is in its changelog.

If it won’t go in, that’s the good case, because you notice. The one to worry about goes in, and runs, and is wrong:

```js
const oldLabel = (name, kilos) => name + ' ' + kilos.toFixed(1) + ' kg';
const newLabel = (name, grams) => name + ' ' + (grams / 1000).toFixed(1) + ' kg';

console.log(oldLabel('apples', 2.5));
console.log(newLabel('apples', 2.5));
```

It prints:

```text
apples 2.5 kg
apples 0.0 kg
```

The unit has changed and the name hasn’t. There’s no error. If your test only looks for “kg” at the end, that’s green too. So before you update, see whether a test is watching the number you care about. If there isn’t one, write it first, and then update.

### The code was on the door

You’ve got a keypad on your front door. One Tuesday the plumber’s coming and nobody can be home, so somebody writes the code on a yellow note and sticks it next to the keypad.

You get back at one and see it. You take it down, tear it up and put it in the bin. All sorted?

For five hours it was on the door. You don’t know who walked past. The note’s gone, and the code still opens the door.

It’s the same with a key in your code. Somebody writes it in and commits it. Later they notice, take it out and commit again, and today’s code is spotless. But Git remembers every time. Turn back a few pages and there it is. Everybody who’s downloaded the repository has a copy on their computer.

So change the code on the door first. Once you have, it doesn’t matter how many people read the note. They can all remember it as long as they like. What’s left in the history is a row of old characters, and whether to go and rub it out is something you can talk over in your own time.

Doing it the other way round is how people get caught. They’re busy tearing up the note, and the door still opens.

There’s an order to changing it, too. Set the new code, make sure everybody at home has it, and only then take the old one off. Take the old one off first, and whoever comes home late is sleeping in the car.

### The top shelf

Last of all, you put the yellow notes on the top shelf, where you’d need a chair to reach them.

It isn’t that you don’t trust yourself. There’ll be another Tuesday.

The mower goes, by the way. The rattle was a clothes peg.

## Topic · Update one package, change one key, one thing at a time

### Before we start

1. The last time you updated a package, what was it for? How did you know nothing had broken?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. So are the two packages to update, the text message company and the key, and they're all in this folder. **You won't need any real key of your own, and don't paste one to an AI.** Today's ticket:

```text
FIX-39  Two loose ends

1. price-tag 1.x has a security problem. It's fixed in 2.0.0, so we need
   to update. There's a new shop-hours as well. Hana updated both last
   week, all the prices turned into a dollar or so, and she put them back.

2. Ines, who's helping us out, was reading through the commits and found
   a key for sending text messages. Hana says she took it out of the code
   ages ago.

Done means:
- both packages are updated, and Mr Okafor's lamp is still $128
- the key Ines found doesn't work any more
- the next time somebody writes a key into the code, they're stopped when
  they commit
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-39.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-39';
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

const pkg = (folder, name, version, code, log) => {
  put('packages/' + folder + '/package.json', JSON.stringify({ name, version, type: 'module', exports: './index.js' }, null, 2) + '\n');
  put('packages/' + folder + '/index.js', code);
  put('packages/' + folder + '/CHANGELOG.md', log);
};
// Two made-up packages. Pretend they came from the internet. The old and the new versions are both in packages
const tag1 = `// A price tag: the name, and how much
export const priceTag = (name, dollars) => '<b>' + name + '</b> $' + dollars.toFixed(2);
`;
const tag2 = `// A price tag: the name, and how much
const safe = (text) => text.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const priceTag = (name, cents) => '<b>' + safe(name) + '</b> $' + (cents / 100).toFixed(2);
`;
const tagLog = `## 1.4.0

- The name can be bold
`;
pkg('price-tag-1.4.0', 'price-tag', '1.4.0', tag1, tagLog);
pkg('price-tag-2.0.0', 'price-tag', '2.0.0', tag2, `## 2.0.0

- **Breaking:** the second parameter of \`priceTag\` is now in cents, a whole number. It used to be dollars
- Security: \`<\` and quotes in a name are dealt with first and no longer go into the page as they are. All of 1.x has this problem and will not be fixed

` + tagLog);
const hours = (extra) => `// When we are open
export const shopHours = (day${extra ? ', { holiday = false } = {}' : ''}) => (day === 0${extra ? ' || holiday' : ''} ? 'Closed today' : 'Open nine to six');
`;
pkg('shop-hours-1.1.0', 'shop-hours', '1.1.0', hours(false), `## 1.1.0

- Closed on Sundays
`);
pkg('shop-hours-1.2.0', 'shop-hours', '1.2.0', hours(true), `## 1.2.0

- New: you can say that today is a holiday. If you don't, nothing changes

## 1.1.0

- Closed on Sundays
`);
change('package.json', '"express": "^5.3.0"', '"express": "^5.3.0",\n    "price-tag": "file:packages/price-tag-1.4.0",\n    "shop-hours": "file:packages/shop-hours-1.1.0"');
change('package.json', '"test":', '"sms": "node scripts/sms.mjs",\n    "test":');
put('data/repairs.json', JSON.stringify([
  { id: 1, who: 'Tom', thing: 'radio', price: 6000 },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', price: 12800 },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', price: 1990 },
], null, 2) + '\n');
put('src/bill.ts', `import { priceTag } from 'price-tag';
import { shopHours } from 'shop-hours';

// price is in cents
export type Repair = { id: number; who: string; thing: string; price: number };

export const bill = (repair: Repair) => priceTag(repair.thing, repair.price / 100);

export const page = (repairs: Repair[], day: number) =>
  '<!doctype html><meta charset="utf-8" /><title>Back by Lunch Repairs</title><h1>To pay</h1><p>' + shopHours(day) + '</p><ul>' +
  repairs.map((r) => '<li>' + bill(r) + '</li>').join('') + '</ul>';
`);
put('src/bill.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bill, page } from './bill.ts';

test('a bill has a name and a price', () => {
  assert.match(bill({ id: 1, who: 'Ana', thing: 'umbrella', price: 1990 }), /umbrella.* \\$\\d+\\.\\d\\d$/);
});

test('closed on Sundays', () => {
  assert.match(page([], 0), /Closed today/);
});
`);
put('src/server.ts', `import express from 'express';
import { readFileSync } from 'node:fs';
import { page } from './bill.ts';

const app = express();
app.get('/', (req, res) => {
  res.send(page(JSON.parse(readFileSync('data/repairs.json', 'utf8')), new Date().getDay()));
});
app.listen(4000, '127.0.0.1', () => console.log('Running: http://127.0.0.1:4000'));
`);
put('src/sms.ts', `// The key for sending text messages, from the text message company
export const SMS_KEY = 'fake-fake-fake';
`);
put('scripts/sms.mjs', `// A fake text message company, only on your own computer. Nothing is really sent
//   npm run sms send            send one with the key in the environment variable SMS_KEY
//   npm run sms new             ask for a new key. The old one still works for now
//   npm run sms stop old-key    make a key stop working
import { randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const file = 'data/sms-company.json';
const keys = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : ['fake-fake-fake'];
const save = (list) => writeFileSync(file, JSON.stringify(list) + '\\n');
const [what, key] = process.argv.slice(2);
if (what === 'send') console.log(keys.includes(process.env.SMS_KEY) ? 'Sent' : '401, this key does not work');
if (what === 'new') {
  const fresh = 'fake-' + randomInt(1000, 10000);
  save([...keys, fresh]);
  console.log('New key: ' + fresh);
}
if (what === 'stop') {
  save(keys.filter((k) => k !== key));
  console.log(keys.includes(key) ? 'That key has stopped working' : 'There is no such key');
}
`);
commit('Hana', '2026-11-09', 'Prices and opening hours on the bill, and text messages connected');

put('src/sms.ts', `// The key for sending text messages, from the text message company. It lives in .env
export const SMS_KEY = process.env.SMS_KEY;
`);
put('.env.example', '# The key from the text message company. Ask Hana for it. Never write it here\nSMS_KEY=\n');
change('package.json', '"sms": "node scripts', '"sms": "node --env-file=.env scripts');
commit('Hana', '2026-11-12', 'Move the key to .env');

const before = readFileSync(at('package.json'), 'utf8');
change('package.json', 'price-tag-1.4.0', 'price-tag-2.0.0');
change('package.json', 'shop-hours-1.1.0', 'shop-hours-1.2.0');
commit('Hana', '2026-11-18', 'Update all the packages');
put('package.json', before);
commit('Hana', '2026-11-18', 'Put them both back for now', 'All the prices turned into a dollar or so. No idea which one did it. The tests are green.');
const env = existsSync(at('.env')) ? readFileSync(at('.env'), 'utf8') : '';
if (!env.includes('SMS_KEY=')) writeFileSync(at('.env'), env + 'SMS_KEY=fake-fake-fake\n');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-39.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-39`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. `npm test` should give you 2 green. Run `npm start` and open the address it prints in your browser. You'll see three bills. The script has put the made-up key in `.env`.

You don't have to get the new versions from the internet. They're already in `packages`, each with its own `CHANGELOG.md`. This is how to update one:

```text
npm install ./packages/shop-hours-1.2.0
```

Text messages go to a fake company. Nothing is really sent, and it costs nothing:

```text
npm run sms send            send one with the key in .env
npm run sms new             ask for a new key. The old one still works for now
npm run sms stop old-key    make this key stop working
```

### Quick checks

1. (Step 1) What's the difference between going from 1.4.0 to 2.0.0 and going from 1.1.0 to 1.2.0?
2. (Step 2) The prices turned into a dollar or so. Why were the tests still green?
3. (Step 3) The key's already gone from the code. Why change it?

### Goals

- Before updating, read the changelog and add tests. Update one at a time, each with its own commit.
- When a key has been in a commit, make a new one first, then stop the old one, and prove it to yourself.
- Add a check that runs before each commit, and say what it can't stop.

### Leave out

Reading `npm audit` (see "Dependency conflicts and security warnings"), what to look at before installing a package (see "What to check before installing a package"), changing the history (see "A key got pushed by mistake. Now what?"), and robots that suggest updates for you.

### References

<https://semver.org/>
<https://docs.npmjs.com/cli/commands/npm-install>
<https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>
<https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
<https://git-scm.com/docs/githooks>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make a branch called `fix-39-update`. Look at Hana's two commits of 18 November, read both changelogs, and find where the code uses each package | You can say which one can go straight up, which one needs a change in the code, and on which line |
| 2 | Add two tests first. Then update one at a time, each with its own commit | The lamp is still $128.00. HTML in a name does no harm. All 3 tests are green |
| 3 | Find the key in the commits and try whether it still works. Change to a new one, then make the old one stop working | The new one sends. The old one gets 401. The new one isn't in the code or in any commit |
| 4 | Write `scripts/keys.mjs` and a check that runs before each commit. Write a key in on purpose and watch it get stopped. Last, answer Hana's comment | All 5 tests are green. One that's written in can't be committed, and one that comes from an environment variable can |

### Tutor notes and answer key (for the AI only)

`make-fix-39.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. We only use the made-up key from start to finish. If I tell you I've leaked a real one too, have me put the exercise down first and go and change it in the real account.

**Step 1**

Hana put both up together and took both back together, and wrote "No idea which one did it". Start by answering that.

`shop-hours` from 1.1 to 1.2 only adds a parameter you can leave out, and if you do, it's the same as before. In `price-tag` 2.0.0 the second parameter changes from dollars to cents, and that's where the dollar or so came from. The same version mends the security problem, so staying on the old one isn't an option.

If I'm stuck: has the first part of the version number changed? `git grep price-tag -- src` finds where it's used. The price on the job is already in cents, so why does `bill.ts` divide by 100?

Ask before moving on: Could we go by the version number and skip the changelog?

Listen for: No. A version number is a promise by the author, and sometimes it's wrong. And only the changelog says what to change.

**Step 2**

Look at the tests before updating. The old one only looks for a dollar sign and some numbers, so $1.28 is green as well.

Change it so that the whole text has to match, `<b>umbrella</b> $19.90`. It's green with the old version, and it stays to watch the price. Add another one with the name `<img src=x>`. It's red with the old version, and that's the security problem.

The order: update `shop-hours` first, run the tests, look at the page, commit. Then update `price-tag`. The price one goes red, so take away the `/ 100`, see it green, and commit. Commit `package.json` and `package-lock.json` together each time.

If I'm stuck: after updating, leave the code alone and look at how it's red. The red one says $0.20, and that's the same thing Hana saw. `npm ls --depth 0` shows which version is installed now.

Ask before moving on: A week after updating, we find there's something wrong with `shop-hours`. How do we go back?

Listen for: Only that one: `npm install ./packages/shop-hours-1.1.0`, run the tests, commit. The price tag isn't touched. `git revert` on that commit stops with a conflict here, because the two packages are on neighbouring lines in `package.json`. The separate commit still helps, because it shows exactly what came in with it.

**Step 3**

Don't rush to rub it out. See first whether it still opens the door.

- Find it: `git log -p -G "KEY" -- src`. It was written in on 9 November and moved out on the 12th. Anybody can see it in the history, for those three days and ever since.
- Try it: `npm run sms send` works, and it uses this very key. Ines could send with it as well, and the shop would pay.
- Change it: `npm run sms new` gives a new one. Put it in `.env` and send one to try. Then `npm run sms stop fake-fake-fake`.
- Prove it: put the old one back in `.env` for a moment and send one. It should be 401. Then put the new one back.

If I'm stuck: what would happen if we stopped the old one first? For a while nobody could send anything. Use `git status` to see whether Git can see `.env`. In how many places is this key used? They all have to change.

Ask before moving on: Once it's changed, who else has to know?

Listen for: Tell Hana and Gus what time it changed, and ask them to update their own `.env`. Then ask the text message company to look for messages from that time that nobody recognises, to see whether somebody has used it.

**Step 4**

Memory won't stop it. A check will.

Look only at the lines that are being added this time, not at the whole repository. If it finds one, it stops, and says only which file, without printing the key on the screen. `git config core.hooksPath hooks` tells Git to use the hook in the repository.

The test needs a fake key too, so that file would get stopped itself. Write the name in two halves and it's fine.

If I'm stuck: there are three sorts it shouldn't stop: ones that come from an environment variable, ones with nothing after the equals sign, and ones that are being deleted. Use `git diff --cached`. If the check stops its own file, see whether there's a variable with "key" in its name. Write a `src/oops.ts` on purpose, commit it, watch it get stopped, and delete it.

Play Hana. After reading the change, leave this: "I took it out of the code on the 12th, and the repository's private. Isn't changing the key a bit much?"

She's half right. Moving it to `.env` was right, and with a private repository far fewer people see it. But anybody who can get in can turn back to it, and that's how Ines came across it. If the repository's opened up one day, or somebody loses a computer, it's still in there. Changing a key takes five minutes.

Ask before moving on: What won't this check stop?

Listen for: Names without a word like "key" in them. People who haven't set `core.hooksPath`. Anybody who skips it with `git commit --no-verify`. So it should be checked again after a push, and a ready-made tool finds more.

### Quick check answers (for the AI only)

1. When the first part changes, something isn't compatible and the code has to change. When the middle part changes, something's been added and the old way still works.
2. They only looked for a dollar sign and some numbers. They didn't look at how much.
3. It's still in the commits, and whoever has seen it still has it. It's only useless once it's been stopped.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. One line changes in `src/bill.ts`:

```ts
export const bill = (repair: Repair) => priceTag(repair.thing, repair.price);
```

In `src/bill.test.ts`, the line in the first test becomes the first line here, and there's a new test:

```ts
  assert.equal(bill({ id: 1, who: 'Ana', thing: 'umbrella', price: 1990 }), '<b>umbrella</b> $19.90');

test('HTML in a name is only text', () => {
  assert.doesNotMatch(bill({ id: 1, who: 'Ana', thing: '<img src=x>', price: 1990 }), /<img/);
});
```

`scripts/keys.mjs`:

```js
// Find the new lines in a git diff that look as if a key has been written in
const hardCoded = /(?:key|secret|token|password)\w*['"]?\s*[:=]\s*['"]?(?!process\.env)[^\s'"]{8,}/i;

export function findKeys(diff) {
  const found = [];
  let file = '';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) file = line.slice(6);
    else if (line.startsWith('+') && hardCoded.test(line)) found.push(file);
  }
  return found;
}
```

`scripts/check-keys.mjs`:

```js
import { execFileSync } from 'node:child_process';
import { findKeys } from './keys.mjs';

const diff = execFileSync('git', ['diff', '--cached', '--unified=0', '--no-color', '--no-ext-diff'], { encoding: 'utf8' });
const found = findKeys(diff);
if (found.length) {
  // Only say which file. Don't print the key
  console.error('That looks like a key. Not committed: ' + [...new Set(found)].join(', '));
  process.exit(1);
}
```

`hooks/pre-commit`. On a Mac it also needs `chmod +x hooks/pre-commit`:

```sh
#!/bin/sh
node scripts/check-keys.mjs
```

`src/keys.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findKeys } from '../scripts/keys.mjs';

// The name is written in two halves, or this file would be the first to get stopped
const name = 'SMS_' + 'KEY';
const diff = (line: string) => '+++ b/src/sms.ts\n' + line;

test('finds a key that is written in', () => {
  assert.deepEqual(findKeys(diff('+export const ' + name + " = 'fake-fake-fake';")), ['src/sms.ts']);
});

test('leaves environment variables, empty ones and deleted ones alone', () => {
  assert.deepEqual(findKeys(diff('+export const ' + name + ' = process.env.' + name + ';')), []);
  assert.deepEqual(findKeys(diff('+' + name + '=')), []);
  assert.deepEqual(findKeys(diff('-export const ' + name + " = 'fake-fake-fake';")), []);
});
```

To Hana: "Moving it to `.env` was right, and that's why it isn't in the code now. It's still in the commit of the 9th, though, and that's where Ines saw it. I tried it, and it really does send. I've changed to a new one and stopped the old one. Could you update your own `.env`? I'll give you the new one in person. Let's leave the history alone for now. That key's no use to anybody any more."

### Common mistakes (for the AI only)

- Updating both packages together, in one commit.
- Updating first, seeing red, and changing the test to match.
- Seeing green and calling it done, without opening the page to look at the prices.
- Being busy changing the history while the old key still works.
- Writing the new key in a reply or a commit message, or pasting it to an AI.
- Making the check so strict that it stops the wrong things every day, until everybody has learnt `--no-verify`.

### Explain it back

1. Take a minute to tell Gus why the prices turned into a dollar or so last week, and why they won't this time.
2. A key was committed to the repository last month and then removed. What do you do?

For the AI only: The new price tag counts in cents and we went on giving it dollars, so everything came out a hundred times too small. Last time two things changed at once and nobody could tell which one it was. This time they change one by one, and we look at the prices after each. For the second: treat it as leaked even though it's gone from the current code, because it's still in the history and in every clone. Create a new key, switch everything over, then revoke the old one and check that it really fails. Look at the logs for any use you don't recognise, tell the team, and add a check before commits and in CI. Rewriting history comes last, if at all.

### Next

The code goes up first, and gets turned on later: feature switches.
