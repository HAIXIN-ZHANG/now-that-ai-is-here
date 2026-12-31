---
name: Why commit package-lock.json: npm install and npm ci
line: One package.json. What it installed last month isn’t what it installs today.
need: Knowing how far ^ lets you go
time: 30 min
out: A “mine isn’t the same as yours” you’ve made yourself, and the way to prevent it
checked: 2026-12-25
---
## Explanation

You’re halfway up the second sleeve of a jumper when the wool runs out. You go back to the shop, give the name of the colour, Storm Blue, and they hand you another ball.

When it’s finished you lay it out flat, and the sleeves aren’t the same blue. The colour’s right. The woman in the shop turns the label over to show you. Under the name there’s a line of tiny print, the dye lot. Every batch comes out of the pot a shade different.

### The colour and the dye lot

What’s in `package.json` is the colour. `^2.1.0`, anything in that range will do. Go to the shop in March and the newest is one ball. Go in May and the range hasn’t changed, but there’s something new on the shelf.

`package-lock.json` has the dye lot. It says exactly which ball you were given last time.

Save this as `wool-shop.mjs` and run it. The shop assistant in here always takes the newest off the shelf, unless you’ve brought a label:

```js
function buy(shelf, tag) {
  return tag ?? shelf.at(-1);
}

const march = ['0417'];
const may = ['0417', '0502'];

console.log('Colour only', buy(march), buy(may));

const tag = '0417';
console.log('With label', buy(march, tag), buy(may, tag));
```

It prints:

```text
Colour only 0417 0502
With label 0417 0417
```

In the first line you said the same thing on both visits and came home with different wool. Make March you, and May the person who’s just joined the team, and you’ve got “well, it works on mine”.

### What it says on the label

A real lock file can run to thousands of lines, but take it apart and it’s one entry after another like this. This one’s copied from a real project, with the end of the fingerprint cut off because it’s so long:

```json
{
  "node_modules/ms": {
    "version": "2.1.3",
    "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
    "integrity": "sha512-6FlzubTLZG3J2a…"
  }
}
```

Which version was installed, where it came from, and a fingerprint. There’s no “about”, and no little caret.

It’s long because it doesn’t only list what you asked for. The packages you want need packages of their own, and those need others. Pull one thread and a whole string of them follows, and they’re all in there. Don’t edit it by hand. npm writes it.

When you commit, `package.json` and this go in together. Hand over only the first and you’ve told your colleague the colour and binned the label.

### One rewrites the label, the other only reads it

There are two commands for installing, and they’ve got different temperaments.

`npm install` is there to buy wool. If there’s a label, it goes by the label. If you want to add something or you’ve changed the range, it goes and chooses, and then writes the label out again.

`npm ci` collects an order. It doesn’t alter a word. It clears out the whole of `node_modules` first and fetches everything from scratch. If something isn’t on the label, it won’t make the decision for you.

Two local folders can be the wool and the buttons, and you can see how it behaves. Find an empty spot first:

```text
$ cd ~
$ mkdir jumper && cd jumper
$ pwd
/Users/lin/jumper
```

When it ends in `jumper`, keep typing. If it says `File exists`, choose another name and start again:

```text
$ mkdir sleeve wool button
$ echo '{"name":"wool","version":"1.0.0"}' > wool/package.json
$ echo '{"name":"button","version":"1.0.0"}' > button/package.json
$ cd sleeve
$ npm init -y
$ npm install ../wool
$ npm ci
```

So far so good. Now pretend somebody added the buttons to `package.json` by hand and forgot to update the label:

```text
$ npm pkg set dependencies.button=file:../button
$ npm ci
npm error code EUSAGE
npm error Missing: button@1.0.0 from lock file
```

There’s a long explanation in between, and those are the two lines that count. The list wants buttons, there are no buttons on the label, and that’s as far as it’s going.

Run `npm install` once to fill in the label, and `npm ci` goes through. It would sooner stand there than make up your mind for you.

### When the sleeves don’t match

| What’s happened | Do this first |
|---|---|
| It runs for your colleague and not for you | See whether you both have the same lock file, and whether you forgot to pull. Then delete `node_modules`, only that, and reinstall. |
| `npm ci` says there’s no `package-lock.json` | The project may not use npm, or nobody committed the lock file. |
| One line changed, and hundreds changed in the lock file | See what changed in `package.json` and whether it adds up. You don’t have to read the hundreds one by one. |

## Topic · Why commit package-lock.json: npm install and npm ci

### Before we start

1. Have you seen a commit with thousands of changed lines in `package-lock.json`? What did you do about it?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run this. It installs a slightly old version on purpose:

```bash
mkdir lock-signup &&
cd lock-signup &&
npm init -y &&
npm install nanoid@5.0.9
```

To see which version's installed: `npm ls nanoid`

### Quick checks

1. (Step 1) `package.json` says `^5.0.9`. What does the lock file say?
2. (Step 2) Without a lock file, two people install a few months apart. Do they get the same?
3. (Step 3) A colleague changes a version in `package.json` by hand and leaves the lock file alone. Which of the two does `npm ci` install from?

### Goals

- Say what the lock file records and why it's committed.
- Know when to use `npm install` and when to use `npm ci`.

### Leave out

The format of each lock file entry, and the details of merge conflicts.

### References

<https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json>
<https://docs.npmjs.com/cli/v11/commands/npm-ci>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find how each file writes the version of `nanoid`. Then delete only `node_modules`, run `npm install` again and look at the version | One says `^5.0.9`, the other `5.0.9`. After reinstalling it's still 5.0.9 |
| 2 | This time delete both `node_modules` and `package-lock.json`, run `npm install` and look at the version | It's a newer 5.1 something. You can say why, when not one letter of `package.json` changed |
| 3 | Run `npm pkg set dependencies.nanoid='^6.0.0'`. Run `npm ci` and read the error, bring the files into line with `npm install`, then run `npm ci` again | You've found the `does not satisfy` line and can say what doesn't satisfy what. Once they agree, `npm ci` works |
| 4 | Fill in a small table: adding a package, a colleague who's just pulled the code, and the server that runs automatic checks. Which command does each use, and is the lock file committed? | All three rows have a command and a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

`package.json` says anything in this range will do. The lock file says exactly this one was installed last time. When there's a lock file, `npm install` follows it and doesn't look for anything newer. It keeps a note of the packages your packages use, too, every one.

If I'm stuck: search the lock file for `node_modules/nanoid`. Delete only `node_modules` and leave the lock file alone. Check with `npm ls nanoid`.

Ask before moving on: What's that long string after `integrity` for?

Listen for: It's the package's fingerprint. If what's downloaded doesn't match, npm won't install it.

**Step 2**

Guess first which version you'll get without the lock file. With none, npm takes the newest in the range. You installed last month, your colleague installs today, and you don't have the same thing.

If I'm stuck: delete only these two, only in this practice folder. Reinstall and look at `npm ls nanoid`. Remember how far `^5.0.9` goes.

Ask before moving on: There's a strange error and somebody says to delete the lock file and reinstall. What's the trouble with that?

Listen for: It changes the versions of dozens of packages at once. It may happen to work, or bring new errors, and nobody can say which one did it. Delete only `node_modules` first.

**Step 3**

This step acts out somebody editing `package.json` by hand and forgetting the lock file. `npm ci` installs only from the lock file. If they don't match it stops, and it never fixes them itself. It clears `node_modules` every time and starts from scratch.

If I'm stuck: the error's long. Scroll up and find the `does not satisfy` line. `npm install` makes the two files agree again. Then run `npm ci` once more.

Ask before moving on: Why is it good that it stops?

Listen for: The automatic check catches it, and a set of versions nobody has tried doesn't get installed on the quiet and sent live.

**Step 4**

Let me fill it in first. When you want to change what's installed, use `npm install` and commit both files together. When you want exactly what's there already, use `npm ci`.

If I'm stuck: am I changing something, or following what's written? The server wants exactly the same. The lock file always goes in with `package.json`.

Ask before moving on: The lock file has a conflict in a merge. Do you fix it by hand, line by line?

Listen for: No. Sort out the conflict in `package.json` first, then run `npm install` and let npm write the lock file again, then run the tests.

**Watch for**

Putting `package-lock.json` in `.gitignore`. Having lock files from npm, pnpm and yarn in one project. Keep one kind only. Seeing thousands of changed lines and neither looking nor asking. At the very least look at what changed in `package.json`.

### Quick check answers (for the AI only)

1. Exactly `5.0.9`.
2. Not necessarily. Each gets the newest one in the range on that day.
3. Neither. They don't match, so it stops with an error and changes no files.

### Explain it back

1. A colleague says, "The lock file's too long, don't commit it." What do you say?
2. When do you use npm ci instead of npm install?

For the AI only: It's what makes sure all of us and the server have the same set. Leave it out and something that works today can break tomorrow without anyone touching the code. In CI and for clean installs. It installs exactly what's in the lock file, and fails if it doesn't match package.json.

### Next

npm scripts and npx
