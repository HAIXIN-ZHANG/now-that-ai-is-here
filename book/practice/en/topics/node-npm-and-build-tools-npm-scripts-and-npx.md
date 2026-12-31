---
name: npm scripts and npx
line: Nobody remembers a command that long. Give it a name.
need: Reading package.json, and having installed a package
time: 30 min
out: Three commands with names, one of which won’t go on unless the check passes
checked: 2026-12-25
---
## Explanation

There’s a noodle place round the corner. Go often enough and you only need two words at the door. “The usual.”

They know. Laksa, extra egg. One day they find a better noodle and switch to it, and you still say the usual.

### A short name for a long line

Find an empty spot, and check where you are before you start:

```text
$ cd ~
$ mkdir noodle && cd noodle
$ pwd
/Users/lin/noodle
```

If it ends in `noodle`, that’s it. If it says `File exists`, choose another name and try again. The three files below all go in here.

`package.json`:

```json
{
  "name": "noodle",
  "private": true,
  "type": "module",
  "scripts": {
    "usual": "node cook.js laksa egg",
    "pay": "node pay.js",
    "eat": "npm run pay && npm run usual"
  }
}
```

`cook.js` reads out whatever comes after it:

```js not-run
const order = process.argv.slice(2);
console.log('Coming up: ' + order.join(', '));
```

`pay.js` sees whether you’ve paid:

```js not-run
const paid = process.argv.includes('cash');
console.log(paid ? 'Thank you' : 'Not paid yet');
if (!paid) process.exitCode = 1;
```

`process.argv` is the command taken apart into a list. The first two are `node` and the file itself, and what you said starts at the third.

```text
$ npm run usual

> usual
> node cook.js laksa egg

Coming up: laksa, egg
```

If you want something extra today, say it afterwards. `npm run usual chilli` gets you laksa, egg, chilli. If the extra has dashes on the front, like `--hot`, npm thinks you’re talking to it, and you have to say one more thing first. You’ll run into that in the exercise.

A few names are so common you can leave out `run`, such as `npm start` and `npm test`. All the others need it.

### A nod or a shake of the head

When a program ends, besides whatever it’s put on the screen, it quietly hands over a number. 0 is a nod. Anything else is a shake of the head. Type `echo $?` straight afterwards to see what the last command handed over:

```text
$ npm run pay

> pay
> node pay.js

Not paid yet
$ echo $?
1
```

The `process.exitCode = 1` line is the shake of the head.

People read the words on the screen. Commands look at the number. The `&&` in the middle of `eat` is looking at exactly that. Only if the first one nods does the second one happen:

```text
$ npm run eat

> eat
> npm run pay && npm run usual

> pay
> node pay.js

Not paid yet
```

No noodles. You hadn’t paid, so nobody in the kitchen lit the gas.

Change `npm run pay` inside `eat` to `npm run pay cash` and run it again. First a thank you, and then the noodles.

Checking the code, running the tests and bundling are often strung together like this, one after another. Whichever shakes its head, that’s where it stops.

### Use what’s on the table first

If you type the name of a tool that’s installed in a project, the terminal will mostly say `command not found`. Those commands live in `node_modules/.bin`, which isn’t on the PATH list.

You needn’t think about it for anything in `scripts`. `npm run` puts that folder at the front of the list for the time being.

To use one just once in the terminal, put `npx` in front. It looks on this table first and uses what’s there. If there isn’t one, it goes out to the shop. When you type it in a terminal yourself, it generally asks before buying. When another program types it for you, it may buy without asking.

When it does ask, don’t just hit Enter. Whatever it brings back gets used straight away, which is like showing a complete stranger into the kitchen. Read the name of what it’s buying first.

### Wrong bowl

| What you see | Most likely |
|---|---|
| `Missing script: "usal"` | You got a letter wrong in the usual. Type `npm run` by itself to see what there is. |
| `EJSONPARSE` | There are double quotes inside the command, and they’ve cut the outer pair short. Write the inner ones as `\"`. |
| It runs on your computer and not on your colleague’s | The command uses something only one system has, such as `open` on a Mac. Use a small file run with `node` instead. |
| `npx` asks to download something you know you’ve installed | You’re standing in the wrong folder, or haven’t run `npm install` in this project yet. |

## Topic · npm scripts and npx

### Before we start

1. Which commands do you type to run a project? Is there one you always have to look up?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

Have me make a new folder called `scripts-signup`, open it in VS Code and create three files.

`package.json`:

```json
{
  "name": "scripts-signup",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node list.js",
    "check": "node check.js"
  }
}
```

`list.js`:

```js
const onlyOpen = process.argv.includes('--open');
const courses = [
  { name: 'English', seats: 2 },
  { name: 'Maths', seats: 0 },
];

console.log(courses.filter(course => !onlyOpen || course.seats > 0));
```

`check.js`:

```js
import { readFileSync } from 'node:fs';

const text = readFileSync('list.js', 'utf8');

if (text.includes('seats: 0')) {
  console.log("One course has 0 places, don't release yet");
  process.exitCode = 1;
} else {
  console.log('Check passed');
}
```

### Quick checks

1. (Step 1) You add a script and call it `list`. Does `npm list` run it?
2. (Step 2) A check prints "Failed" in big letters and finishes with 0. You type `npm run check && npm run build`. Does the build run?
3. (Step 3) You type `npx prettier` and it asks whether it's all right to install something. What does that tell you?

### Goals

- Put the commands you use often into `scripts` and string them together so that a failure stops them.
- Run a tool installed in the project with `npx`, and know when it'll download one.

### Leave out

Scripts that start with `pre` and `post`, running several commands at once, and several projects in one repository.

### References

<https://docs.npmjs.com/cli/v11/using-npm/scripts>
<https://docs.npmjs.com/cli/v11/commands/npm-run>
<https://docs.npmjs.com/cli/v11/commands/npx>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm start`, then find a way to list only the courses that still have places | `npm start -- --open` shows only English. You can say what the two dashes in the middle are for |
| 2 | Add a `release` command that checks first and starts only if the check passes. See it stop, then change the data so that it passes | With 0 places it stops at the check and lists no courses. After the change it does both |
| 3 | Type `prettier --version` directly and see what happens. Install it for development, run it with `npx`, then write a `format` command | Typed directly it isn't found, `npx prettier --version` works, and `npm run format` has tidied the files |

### Tutor notes and answer key (for the AI only)

**Step 1**

In `scripts` the left side is the name and the right side is the command it really types. `start` and `test` are so common that you can leave out `run`. Everything else needs it. To hand an option with dashes to your own program, write `--` first. It means what follows isn't for npm.

If I'm stuck: try `npm start --open` without the two dashes and see what npm says. Did the program get the option? Put ` -- ` in the middle.

Ask before moving on: Without the two dashes, where did `--open` go?

Listen for: npm took it as an option for itself and didn't recognise it. Our program never got it.

**Step 2**

Every program hands over a number when it ends. 0 is success and anything else is failure. `&&` means do the next one only if the last one succeeded. `process.exitCode = 1` tells the outside it didn't pass. Automatic checks look at this number too.

If I'm stuck: `"release": "npm run check && npm start"`. Did it list the courses? Change the places for Maths to 1 and run it again.

Ask before moving on: What happens if you delete the `process.exitCode = 1` line?

Listen for: It still prints "don't release yet", and then releases. Saying so isn't enough, it has to hand over a number that means failure.

**Step 3**

A tool installed in the project can't be found by typing its name, because it's in `node_modules/.bin`. `npx` looks in the project first and only downloads if it isn't there. In a terminal it generally asks before downloading. Commands in `scripts` look in `.bin` by themselves and don't need `npx`.

If I'm stuck: `npm install --save-dev prettier`. `npx prettier --version`. `"format": "prettier --write ."`.

If I've installed it globally at some point, typing it directly shows a version as well. Have me see whether it's the same one as in the project.

Ask before moving on: `npx` asks whether to download a package. What do you look at first?

Listen for: Whether the name's typed correctly. It runs as soon as it's downloaded, just like installing a program you've never heard of.

**Watch for**

Double quotes inside double quotes, not written as `\"`, so the JSON can't be read. Putting commands only a Mac has into `scripts`, which a colleague on Windows can't run. Installing tools globally, so everybody has a different version.

### Quick check answers (for the AI only)

1. No. `npm list` is one of npm's own commands, and shows which packages are installed. Yours is `npm run list`.
2. Yes. `&&` looks at the number and not at the words. The check has to finish with something other than 0.
3. It didn't find `prettier` in this project and is about to fetch one. See whether you're in the right folder, and read the name, before you say yes.

### Explain it back

1. Why turn `node check.js` into `npm run check`? Isn't it longer?
2. What does npx do?

For the AI only: The name stays the same and the command behind it can change. New people and automatic checks only have to remember the name. It runs a tool from the project's installed packages. If it isn't there, npx asks before downloading it.

### Next

What to check before installing a package
