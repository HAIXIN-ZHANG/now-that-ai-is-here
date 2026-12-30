---
name: Read a failed check
line: It’s fine on your own computer. You push it and it’s red.
need: Have done “Check every push automatically”, or can read its check.yml
time: 45 min
out: Three errors fixed that only happen over there, and you know which line to start from next time
where: ci-signup
checked: 2026-12-30
---
## Explanation

The washing machine stops halfway through. It’s beeping, and there are two characters on the display. E4.

First you turn it off and on again. It goes round twice, stops and beeps. E4. Next you give it a thump.

The manual’s at the very bottom of the drawer. On the last page it says E4 means the door isn’t shut. There’s the toe of a sock caught in it.

### The last line is only the beeping

When a check fails, the log often ends by saying the process finished with exit code 1. A lot of people copy that and give it to an AI, or search for it. They get a few million results and no two are the same.

That’s the washing machine beeping. `1` tells you something’s happened and not what. The line you want is above it, sometimes two hundred lines above.

### Four steps, from the outside in

1. Which run? Between the red one and the last green one, what changed?
2. Which job, and which step? GitHub opens the one that fell over by itself. Nothing after it ran, and everything before it passed. That alone rules out half.
3. In that step, find the first thing that went wrong. The ones after it often got knocked over by the first.
4. There, look for three things. What does it say is missing, which file, and which line?

Let’s try it on a little program from a dry cleaner’s. It works out what day your shirts will be ready, and it has just one test. The log for this step is thirty-odd lines, and two thirds of them start with `at`. Those are footprints, showing how the program got to where it is. This is the line that’s some use.

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dayjs' imported from …/pickup.js
```

What’s missing? A package called `dayjs`. Who wanted it? `pickup.js`. Now look at the `'test failed'` right at the end of the log. It hasn’t told you a thing more.

Open `package.json` and there’s no `dayjs` in it. It runs on your own computer because you installed it last year in a folder further out, and Node.js went and found it there. That borrowed machine didn’t know you last year.

### First, which kind of red is it?

| Which kind | What it’s like | What to do |
|---|---|---|
| The code’s really wrong | It’s red on your own computer too | Fix it as you always would |
| The two sides are different | Green here and always red there | Find the difference, and get the same red here |
| Bad luck | You change nothing, run it again and it’s green | See whether a download dropped out or something took too long. If it happens a lot, it needs fixing |

There’s a button on the site to run it again. It only helps with the third kind. Pressing it for the first two is a lot like thumping the washing machine. Your hand hurts, and it’s still E4.

Watch out for one sort in the third kind. The same test goes red once or twice in ten. Everyone gets used to “run it again and it’ll be right”. Then one day it really does catch something, and nobody believes it.

### What can be different

- **What’s installed.** Over there it’s only what the repository says. A file you didn’t commit or a package you didn’t write down shows up straight away.
- **Capitals.** On Macs and Windows, `Photo.png` and `photo.png` are normally the same file. Linux says no. To Linux they’re two different people.
- **The time zone.** Those machines usually run on UTC, not on the clock in your kitchen.
- **The version.** You’ve got 24 and it says 22 over there. Some new way of writing things means nothing to it.
- **What isn’t there.** `.env` isn’t in the repository, so of course it hasn’t got that either.

### Get the same red at home

Change a line, push, wait two minutes. Change another line. That’s how an afternoon goes.

You’re better off making your own computer go red first. Whatever command it runs, you run. If it’s the time zone, run it in that time zone. If it’s what’s installed, clone the repository into a new folder and start from nothing. Wait until you see the very same line, and then change something. Get it green here first, and only then push.

While you’re at it, ask yourself one thing. Am I making it green or putting it right? Delete the test and the light goes green as well. With a bit of tape over the display, you can’t see E4 either.

## Topic · Read a failed check

### Before we start

1. The last time you saw a red cross, where did you look first? How did it get fixed in the end?
2. Is your computer a Mac, Windows or Linux? Do you write more JavaScript or more Python?

### Starting code

Everything in this list goes in one public GitHub repository called `ci-signup`, with only made-up data in it. For a public repository, checks on GitHub's own standard machines are free. A private one gets a free allowance each month and you pay once it's used up. How much is on [GitHub's billing page](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Public means anyone can see it, so no passwords, no real names and no code from work.

If you already have `ci-signup` from an earlier topic, go into it and carry on. Run `git switch main`, then `git pull`, and skip the block below. If you don't, go to where you keep your practice, not inside another project. Change the nickname and the email below first, and then run it. Both of them go public with every commit, where anyone can see them. For the nickname, use something you don't mind people seeing, such as your GitHub username, not your real name. For the email, use the private address that GitHub gives you under Emails in its settings.

```bash
mkdir ci-signup &&
cd ci-signup &&
git init -b main &&
git config user.name "your public nickname" &&
git config user.email "your private GitHub address" &&
echo "Course enrolment, for practice" > README.md &&
git add README.md &&
git commit -m "Start a practice repository"
```

Then make an empty public repository on the GitHub site, also called `ci-signup`, without ticking README. Before you push, run `git log -1 --format='%an <%ae>'` and check that the name and address are the two you just wrote. If they aren't, set them again and run `git commit --amend --reset-author --no-edit`. When they're right, push with the lines the page gives for an existing repository. Once it's pushed it's public, and it's too late to change it. Sign in through the browser, and don't send the AI a password or a token.

If you write Python, use the JavaScript below this time too. Reading the log works the same way, and you only have to change a few characters. Make a branch first.

```bash
git switch -c read-red
```

Put six files in it. There are three mistakes and they're there on purpose, so leave them for now. If you already have a `package.json`, check that it's the same:

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
```

`.github/workflows/check.yml`. If you already have one, replace all of it with this:

```yaml
name: check

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: date
      - run: npm ci
      - run: npm test
```

`names.js`:

```js
export const courseNames = { 1: 'English', 2: 'Maths', 3: 'Coding' };
```

`names.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { courseNames } from './Names.js';

test('course 2 is Maths', () => {
  assert.equal(courseNames[2], 'Maths');
});
```

`clock.js`, for a school in Melbourne where English is at ten on Saturday morning. The database keeps the time in UTC:

```js
export function startTime(iso) {
  const date = new Date(iso);
  return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
}
```

`clock.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { startTime } from './clock.js';

test('the Saturday class starts on time', () => {
  assert.equal(startTime('2027-02-05T23:00:00Z'), 'what your computer says');
});
```

Where it says `what your computer says`, run this first, see what it prints and copy that in exactly.

```bash
node -e "import('./clock.js').then((m) => console.log(m.startTime('2027-02-05T23:00:00Z')))"
```

Then `npm test`. On a Mac or Windows it should all be green. If you have a `package-lock.json`, delete it for this one.

### Quick checks

1. (Step 1) You give an AI the line that says it finished with exit code 1, and it comes back with five things to try. Which do you try first?
2. (Step 2) It says `import './Names.js'` and the file is called `names.js`. Why's that fine on your own computer?
3. (Step 3) The log says the connection dropped while a package was downloading. You also changed two lines of code this time. Do you look at the code first, or run it again first?

### Goals

- Get from a red cross to the line where it really went wrong.
- Tell apart wrong code, two sides that differ and bad luck.
- Get the same error on my own computer first, and then fix it.

### Leave out

Signing in to that machine to look around, caching, running things in parallel, test coverage, and how to cure a test that comes and goes.

### References

<https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs>
<https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs>
<https://docs.npmjs.com/cli/v11/commands/npm-ci>
<https://nodejs.org/api/esm.html>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleTimeString>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Commit, push this branch and open a pull request. Find which step went red first, and fix it | I can say why the `npm test` after it didn't run. `package-lock.json` is committed |
| 2 | Look at the new red. Both tests failed. Pick out the one that's about a file name and change one letter | I can point to which file the log says is missing and who wanted it. After pushing, only one is red |
| 3 | Get the same red on your own computer, then fix the one about the time | `TZ=UTC npm test` is red first and then green. Pushed, everything's green |
| 4 | Write one line for each of the three errors: which step went red, why only over there, and how to see it here first next time. Then judge three lines from other people's logs | I can write the three without looking back at the chat. I've put all three lines in the right kind |

### Tutor notes and answer key (for the AI only)

The three errors come out one at a time. Don't tell me how many are left, and don't read the log for me. Each time, have me say it first: which job, which step, and which line is the first thing that went wrong.

**Step 1**

On Linux, the one about capitals is red on my own computer too. Tell me that's normal, and carry on in the same way. It's red at `npm ci`, and the log has `EUSAGE` and says the command can only install with a `package-lock.json`. When one step falls over the ones after it don't run, so `npm test` is grey. Grey isn't passed. It didn't run. Hints in order: which step is open? Go up from the bottom and skip `exit code 1`. Which file does it say it needs? To fix it, run `npm install` once, which makes `package-lock.json`, and commit that. Don't dodge it by changing `npm ci` to `npm install`. `npm ci` installs exactly the versions that were written down and stops if they don't match, and that's what a check needs.

Ask before moving on: Why didn't I notice on my own computer?

Listen for: I'd never run `npm ci` here.

**Step 2**

Now `npm test` runs, and both are red. The log has this line, with a different path in front: `Cannot find module '…/Names.js' imported from …/names.test.js`. Macs and Windows normally ignore capitals in file names and Linux doesn't. Git recorded `names.js`, so over there that's all there is. Hints in order: skip everything that starts with `at`. Which file's missing, and is there one in the repository that looks like it? Compare them letter by letter. To fix it, change `./Names.js` to `./names.js` in the test. If I'd rather rename the file, it has to be `git mv`. If I only change the capitals in Finder or File Explorer, Git may not notice.

Ask before moving on: Both are red. Why fix this one first?

Listen for: It couldn't even load the file, so not one test in there ran. Only once it's fixed do I know whether there's anything else.

**Step 3**

The log says `'23:00' !== '…'`, with whatever I copied in on the right. Have me look at what the earlier `date` step printed after the time. It's most likely `UTC`. Get it here first with `TZ=UTC npm test`. In PowerShell on Windows that's `$env:TZ="UTC"; npm test`. Close that window afterwards and open a new one. If my computer's already on UTC, as in Britain in winter, this one won't go red, so have me use `TZ=Australia/Sydney npm test` to see it. `getHours()` uses the time zone of whichever machine runs the program. Neither side did its sums wrong. The code never said ten o'clock where. The number I copied in isn't right either. It records what my computer's like, not what the school's like. Hints in order: which city is the school in? The second argument of `toLocaleTimeString` can have a `timeZone`. What time should the test say? For reference, with the test changed to `'10:00'`:

```js
export function startTime(iso) {
  return new Date(iso).toLocaleTimeString('en-GB', {
    timeZone: 'Australia/Melbourne',
    hour: '2-digit',
    minute: '2-digit',
  });
}
```

If I want to add a `TZ` line to `check.yml` to turn the light green, ask me what time the students will see once it's on a server.

Ask before moving on: How do I prove it's fixed and not just lucky?

Listen for: Run it once in my own time zone and once more with `TZ=UTC`, and both are green.

**Step 4**

Have me write my three lines before you show me these. They're all made up. Ask which kind each one is, and whether to press “run it again”.

1. `request to https://registry.npmjs.org/… failed, reason: connect ETIMEDOUT`
2. `4 !== 3`, and it says the same on my own computer
3. `Error: DATABASE_URL is not set`, which my own computer doesn't say

The first is luck, the network dropped out, so run it again. In the second the code's really wrong. In the third the two sides differ. There's no `.env` over there, so it has to be handed over another way, and a later topic is about just that. Once everything's green, merge, `git switch main` and `git pull`.

Ask before moving on: Next time I give an AI a log, which lines do I paste?

Listen for: The lines around the first thing that went wrong, which step it was in, what command it ran and whether it passes on my own computer. Look for passwords and internal addresses before pasting.

### Quick check answers (for the AI only)

1. None of them yet. That line doesn't say what went wrong. Go up to the first error, and then ask.
2. Macs and Windows normally ignore capitals in file names. Linux doesn't.
3. Run it again. A dropped connection has nothing to do with those two lines. If it's red again, see whether it says the same thing.

### Common mistakes (for the AI only)

- Searching for the last line, and finding nothing that has anything to do with me.
- Changing three things and then pushing. If it goes green, nobody knows which one did it.
- Deleting or skipping the red test. First say what it was protecting, then decide.
- Seeing “try another version of Node.js” and trying it. First see whether the log says anything about versions.

### Explain it back

A colleague says “It's fine on my computer. There's something wrong with that machine.” Which two things do you ask them to look at first? And if tests pass on a laptop but fail in CI, what are two likely reasons?

For the AI only: Look at the first thing that went wrong in the step that's red, then run it on your own computer with the same command and the same time zone. Most likely something's missing from the repository, or the code's been quietly relying on what your computer's like. The CI machine only has what's in the repository, so a missing file or package shows up there. It also runs Linux, usually on UTC, so file name case and time zones can behave differently.

### Next

Deploy automatically and go back a version.
