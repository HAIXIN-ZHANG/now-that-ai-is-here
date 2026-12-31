---
name: One look before you leave: check before each commit
line: On the train, the person opposite kept looking at my feet.
need: Can use branches and commits, and can install npm packages. “ESLint and Prettier” helps
time: 55 min
out: A repository that checks itself before every commit, for whoever has a copy
checked: 2026-12-31
---
## Explanation

One morning I was running late. I ran to the station, squeezed in as the doors were closing and found something to hold on to. The person opposite looked at me, and then looked at my feet, and then looked at my feet again.

I looked down. On the left was a black leather shoe. On the right was an ugg boot.

The next day I hung a mirror on the inside of the front door. It used to be in the bedroom.

### Finding it, and finding it in time

It happens with code too. You leave in a line you were only using to look for a bug. You get one letter of a name wrong. A machine sees it at once, and there are tools for that already. But you have to remember to type the command, and the day you’re in a hurry is the day you don’t.

After a push, the checks on the website go red as well. By then it’s ten minutes later, and you’re on the train.

The mirror has to hang somewhere you can’t help passing. When you’re writing code, that’s the commit.

### There’s already a hook on the door

Before and after some of the things it does, Git looks in a certain folder for a little script with a certain name. If it’s there, Git runs it. That’s called a **hook**. The one called `pre-commit` runs before a commit. If it leaves a 0 behind when it finishes, the commit goes ahead. If it leaves any other number, there’s no commit this time.

Take a repository for recipes, where nobody wants half a recipe going in. In `.git/hooks/pre-commit` you could write:

```sh
#!/bin/sh
if git diff --cached | grep -q '^+.*not finished'; then
  echo 'One of them says "not finished". Finish it and come back'
  exit 1
fi
```

Then `chmod +x`, so that it can run. Add an “Apple crumble, not finished” and try to commit it:

```text
$ git commit -m "Crumble"
One of them says "not finished". Finish it and come back
```

It didn’t go in. Nothing of yours has been deleted. The recipe’s still where it was, and when you’ve finished it you can try again.

### A mirror for everybody

The trouble is that the `.git` folder doesn’t travel with the repository. You’ve hung a mirror on your own door. Your colleague gets a copy of the repository, and there’s nothing on theirs.

**husky** looks after that. It keeps the little scripts in an ordinary folder in the repository called `.husky`, which gets committed with everything else, and tells Git to look there. Your colleague gets a copy, installs the packages as usual, and the mirror’s up. What does it is a line called `prepare` in `package.json`, which gets run after the packages are installed.

### Only what you’ve got on today

Suppose that every time you went out, the mirror emptied your whole wardrobe onto the floor and went through it, telling you which jumpers were going bobbly. You’d have it off the door by Thursday.

Check a three-year-old repository from top to bottom and you get several hundred complaints, and not one is from today. **lint-staged** does one thing. It sees which files are going into this commit, and gives only those to the tool that checks. It’s quick, and everything it says is about something you’ve just touched.

Some things it can put right on the spot, and they go into the same commit. If it can’t, it stops and tells you which line.

You may want to commit only half of a file, because the other half isn’t ready. It puts away the half you’re not committing first, does the check, and then puts it back.

### For Python, Ruff

The one that really reads the code is another tool. For JavaScript that’s mostly ESLint. A lot of people writing Python now use **Ruff**, one tool that does two jobs. `ruff check` looks for things that are wrong, such as something imported and never used, or a name that doesn’t exist. `ruff format` lays it out neatly. It’s quick. It gets through hundreds of files before you’ve picked up your tea.

Know what it doesn’t do as well. It doesn’t run your tests, and it doesn’t check types. Green only means there’s nothing obviously wrong with the way it’s written. It hasn’t said that the sums are right.

In a repository with only Python in it, what hangs up the mirror mostly isn’t husky. It’s a tool that’s simply called pre-commit. The idea’s the same.

### You can walk out without looking

If the house is on fire, nobody checks the mirror. Git has left a way out, `--no-verify`. No check this time, just commit.

So don’t take it for a lock. It’s there to save you those ten minutes. It isn’t guarding anybody. What guards everybody is the check after the push, which runs the same commands, and nobody gets round that one. You need both.

The one on the door has to be quick, too. More than a few seconds, and people start learning to type `--no-verify`. Once they’ve learnt it, they never look in the mirror again. Leave the slow things, such as the whole set of tests, for the one further on.

I wore that ugg boot at work all day. On the way out, the person at the next desk told me they’d thought it was a new look.

## Topic · One look before you leave: check before each commit

### Before we start

1. Do you write more JavaScript or more Python? If it's Python, use the Ruff lines in Step 4.
2. Is there something you've more than once only noticed after committing that you forgot to delete?

### Today's ticket

Show me this just as it is, the way it would arrive at work:

> **`debugger` got pushed again, third time this month**
> Each time, the check goes red ten minutes after the push, and then there's another commit called "remove debugger". Some old files in the repository have problems too. Leave them alone this time, because somebody's working on them.
> Done when: if anybody leaves one in again, they can't commit it there and then. The problems in old files don't stop anybody. New people don't have to do anything extra. If it's really urgent there's a way past, and what went past still gets found later.

### Starting code

Make a repository just for this. Don't try it in another project. First look at `node -v`. lint-staged needs 22.22.1 or newer, so if yours is older, change it first. Go to wherever you keep your practice folders and run this:

```bash
mkdir git-before-commit &&
cd git-before-commit &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com"
```

If the terminal says `File exists`, choose a new name and change it in both places. `package.json`, with exact versions:

```json
{
  "name": "git-before-commit",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "eslint --max-warnings 0 ."
  },
  "devDependencies": {
    "@eslint/js": "10.0.1",
    "eslint": "10.15.0",
    "husky": "9.1.7",
    "lint-staged": "17.7.1"
  }
}
```

`eslint.config.js`:

```js
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { files: ['**/*.js'], plugins: { js }, extends: ['js/recommended'], rules: { 'prefer-const': 'error' } },
]);
```

`old-report.js`, three years old and not quite right. **Nobody's allowed to touch it this time**:

```js
export function report(rows) {
  const title = 'Fees';
  return rows.length;
}
```

`signup.js`, the one to change today:

```js
export function seatsLeft(seats, taken) {
  return seats - taken;
}
```

Then a `.gitignore` with one line, `node_modules/`. The packages have to be installed once, with a connection. Then commit:

```bash
npm install
git add .
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) The little script in the hook leaves a 2 behind when it finishes. Does the commit go through?
2. (Step 2) The settings only say `*.js`, and this time I've only changed `README.md`. What gets checked?
3. (Step 5) Somebody changes a file on GitHub's website and clicks to commit. Does your hook run?

### Goals

- Have a repository check itself before every commit, for anybody who has a copy.
- Check only what's being committed, and say why not everything.
- Say what it can't stop, and what you rely on after that.

### Leave out

How to choose ESLint rules, checking whether commit messages are any good, how to find keys that have slipped in, and several projects in one repository.

### References

<https://git-scm.com/docs/githooks>
<https://typicode.github.io/husky/get-started.html>
<https://github.com/lint-staged/lint-staged>
<https://docs.astral.sh/ruff/linter/>
<https://docs.astral.sh/ruff/integrations/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Hang up the hook with husky, commit once and see where it stops, then change the line inside it | I see `husky - pre-commit script failed (code 1)`, and can say which folder the hook's in |
| 2 | Set up lint-staged, leave a `debugger` in `signup.js`, and commit | It won't commit, and it points at `signup.js`. There isn't a word about `old-report.js` |
| 3 | Let it mend what it can. Then commit half of a file and see whether the other half's still there | `let` has become `const` in the commit. The half I didn't commit is still there, and didn't go in |
| 4 | Another kind of file: set up Ruff for `.py` as well, or only read about it | I can say two things Ruff does, and two it doesn't |
| 5 | Go past it once with `--no-verify`, then find it with `npm run lint`. Write a note about the change, and answer one review comment | The line that got past is found by the later check |

### Tutor notes and answer key (for the AI only)

**Step 1**

`npx husky init`. It makes `.husky/pre-commit` with `npm test` in it, and adds `prepare` to `package.json`.

Make a branch before trying it: `git switch -c check-before-commit`. Commit anything. It says `Missing script: "test"` and stops.

If I'm stuck: `git config core.hooksPath` prints `.husky/_`, and that's where Git looks. The setting belongs to this repository only and touches nothing else. `.husky/_` doesn't get committed. It keeps itself out.

Then change the line in `.husky/pre-commit` to `npx lint-staged`.

Ask before moving on: Why is `prepare` in `package.json`?

Listen for: When somebody else runs `npm install`, it runs by itself and the hook's in place. They don't have to read any instructions.

**Step 2**

Add this to `package.json`, next to `scripts`:

```json
"lint-staged": {
  "*.js": "eslint --max-warnings 0"
}
```

First commit what there is: `git add .`, then `git commit -m "Check before each commit"`. That one goes through, because the old file isn't part of it.

Then put `debugger;` above the `return` in `signup.js`, `git add signup.js`, and commit. It says `Unexpected 'debugger' statement`.

If I'm stuck: how many files did it check? What if I type `npm run lint` now? Whose is the extra one?

The one in the old file is that `title` is never used. `npm run lint` sees it. The commit doesn't mention it.

Ask before moving on: What happens on the day somebody does change `old-report.js`?

Listen for: It gets checked, old problems and all, and they get mended along with the rest. Whoever touches a file cleans it, and little by little it's all clean.

**Step 3**

Change the setting to `"eslint --fix --max-warnings 0"`.

In `signup.js`, take out the `debugger` and write `let left = seats - taken; return left;`, then commit. In `git show` it's already `const`.

Committing half: add a comment at the very top of the file and `git add signup.js`. Then add another at the very bottom, "still thinking about this", and don't add that one. Commit.

If I'm stuck: is the bottom line in `git show`? Is it in `git diff`? Where was that half while the check was running?

Ask before moving on: What sort of problem shouldn't it mend by itself?

Listen for: Anything that changes the meaning. `--fix` only changes what it's sure means the same, and leaves the rest to a person. Have a look at `git show` afterwards all the same.

**Step 4**

If I write Python, or the repository has both, add a line:

```json
"*.py": ["ruff check --fix", "ruff format"]
```

The first looks for things that are wrong and the second lays it out neatly. Don't swap them round. Ruff's a Python tool, and `npm install` can't install it. It has to be installed on the Python side, so that typing `ruff` in the terminal works.

Make a `fee.py` with `import os`, an empty line, and `def fee( a,b ): return a+b`. Commit, and look at `git show`. `import os` has gone, and the spaces are in the right places.

If I haven't got Ruff, don't install it just for this. Read it through instead.

Ask before moving on: Ruff's green. Does it know whether `fee(1, 2)` gives the right answer?

Listen for: No, that's what tests are for. Whether the types are right is another tool's job as well.

**Step 5**

Leave a `debugger` in and type `git commit --no-verify -m "Very urgent"`. It goes through. Then `npm run lint` is red and says which line.

This is the command that the check after a push would run. Today's repository also has the one in the old file, so something has to be agreed first. Mend the old ones, or put them on a list, or that check will be red every day.

Then take the `debugger` out and commit the usual way.

The note about the change is three to five sentences: why it's done like this, what new people have to do, how to get past it when it's urgent, and what we rely on after that.

The review comment: "Since we've got a hook now, let's put `npm test` in as well. It's only two minutes, and I'd feel better." Have me answer.

If I'm stuck: at ten or twenty commits a day, how much is that? What do people do when they can't wait?

Ask before moving on: So where do the tests go?

Listen for: All of them run after the push. To know sooner, run a few of the quickest before pushing. There's another hook for that, called `pre-push`.

### Quick check answers (for the AI only)

1. No. Only a 0 lets it through.
2. Nothing. It just commits.
3. No. Hooks are on each person's own computer, and the website hasn't got one. That's why there has to be another check after the push.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `.husky/pre-commit` has one line:

```sh
npx lint-staged
```

What's new in `package.json`:

```json
"scripts": {
  "lint": "eslint --max-warnings 0 .",
  "prepare": "husky"
},
"lint-staged": {
  "*.js": "eslint --fix --max-warnings 0"
}
```

### Common mistakes (for the AI only)

- Writing `eslint .` under `lint-staged`, and checking everything again. It puts the file names on the end by itself.
- The hook does nothing. Look at `git config core.hooksPath`. If it's empty, run `npm install` again.
- Committing from an app with buttons and being told `npx` can't be found. It hasn't got the settings your terminal has. Husky's own page says what to add.
- Starting with `--fix` on the whole repository and changing two hundred files, so that everybody working on the old ones runs into it.
- Putting `--no-verify` in a shortcut of your own.

### Explain it back

1. A colleague says, "You can always use `--no-verify`, so what's the hook for?" What do you say?
2. Why run checks before a commit if CI runs them anyway?

For the AI only: It isn't there to stop people. It saves them time. If you forgot to delete something, it tells you in two seconds, so you don't wait ten minutes and don't need another commit. If you do go round it, the check after the push still looks. For the second: it's faster feedback. The hook checks only the files I'm committing, so I find out in seconds. CI is still the one that counts, because anyone can skip a hook.

### Next

A README someone can actually follow. The check after the push is the first topic in CI/CD, "Check every push automatically".
