---
name: What environment variables are
line: Same code, different computer. Now it’s talking to another database.
need: Run a file with node and know what PATH is
time: 25 min
out: A small program whose settings change without touching the code
checked: 2026-12-25
---
## Explanation

Ninth stop on the tour. The band walks on, the singer throws up an arm and shouts, “Hello, Melbourne!”

It’s Perth.

They changed the routine after that. The set list is printed once and stays the same everywhere. Just before they go on, the stage manager hands over a slip of paper with tonight’s city on it.

### Leave a gap in the script

Find the tour an empty folder first. Don’t borrow a project you’re working on. There may be a `.env` in there already, and we’re about to write one of our own.

```text
$ cd ~
$ mkdir tour && cd tour
$ pwd
/Users/lin/tour
```

Carry on once that last line ends in `tour`. If you see `File exists`, you’re still outside. Choose another name, any name, and do these lines again. All the files below live in this folder and all the commands are typed here.

Save the first file as `hello.mjs` and run `node hello.mjs`.

```js
const town = process.env.TOWN;
console.log('Good evening, ' + town + '!');
```

It prints:

```text
Good evening, undefined!
```

Nobody handed over a slip, so the singer read out the gap.

When a program starts, it’s given a stack of slips that each say name=value. Those are environment variables. Node.js keeps them in `process.env`, and you ask for one by name. If there isn’t one, you get `undefined`.

You hand over a slip in the terminal by writing it in front of the command.

```text
$ TOWN=Perth node hello.mjs
Good evening, Perth!
$ node hello.mjs
Good evening, undefined!
```

No spaces around the equals sign. The shell reads `TOWN = Perth node hello.mjs` as a command called TOWN, and tells you it can’t find one.

The second run is blank again. A slip written in front of a command is for that run only.

### Hand it over once, or leave it by the door

If typing it every time gets tedious, use `export`.

```text
$ export TOWN=Hobart
$ node hello.mjs
Good evening, Hobart!
$ TOWN=Perth node hello.mjs
Good evening, Perth!
```

From that line on, every program started in this window gets a slip that says Hobart. Hand over a different one for a single run and that’s the one it follows.

What the program gets is a copy. It can scribble on its own, say with `process.env.TOWN = 'Darwin'`, and the terminal still has Hobart. Open another window and there’s nothing there at all. PATH is one of these slips too. It’s the one the shell uses to look for commands.

That’s Hobart done. Take the slip down.

```text
$ unset TOWN
$ node hello.mjs
Good evening, undefined!
```

Nobody’s handing over slips again. Don’t skip this part, or you’ll keep hearing from Hobart.

### Whatever it says, it’s text

Write 20 on a slip and the program receives two characters. If you want a number, convert it yourself. You also need a plan for when there’s no slip. People usually fill the gap first and convert second. Here are three states a slip can be in, with 30 waiting as the fallback.

```js
for (const slip of [undefined, '', '20']) {
  console.log([slip, Number(slip ?? 30)]);
}
```

It prints:

```text
[ undefined, 30 ]
[ '', 0 ]
[ '20', 20 ]
```

`??` uses what’s on its right only when the left is `undefined` or `null`. There was no slip in the first case, so the fallback stepped in. The last one’s fine.

The middle one is a bit unfair. Somebody did hand over a slip. There was just nothing on it, as when a settings file says `ROWS=` and nobody came back to finish the line. That doesn’t count as missing, so `??` lets it through, and a blank turns into the number 0. You had thirty rows of seats. Now you have none, and no error either. If a setting matters, check it as the program starts, and stop with a clear message if it looks wrong.

### Too many slips? Use a file

Still in this folder, make a file called `.env` with one slip per line.

```text
TOWN=Perth
ROWS=20
```

If Hobart’s still hanging by the door, run `unset TOWN` now. Then tell Node.js to read the file.

```text
$ node --env-file=.env hello.mjs
Good evening, Perth!
```

`--env-file` goes before `hello.mjs`. Put it after and it becomes a message for `hello.mjs`. Node.js itself never sees it, and you get `undefined` without an error. Misspell the file name and it does speak up.

```text
node: .env: not found
```

If you’ve already used `export` for the same name in the terminal, the terminal wins and that line in the file is ignored. When you change `.env` and nothing happens, wonder about that first.

### Pass the set list around. Keep the slips

Now the code is the same everywhere. It connects to a practice database on your computer and the real one online, and all that changes is the slip.

Some slips will have passwords on them. So put `.env` in `.gitignore` and don’t commit it. Keep a second file, `.env.example`, with every name in it and the values left blank or made up. Then a newcomer knows which slips to get ready.

```text
TOWN=
ROWS=30
```

If you’ve already committed a `.env`, adding it to `.gitignore` won’t bring it back. The old one is still in the history. Treat any password in it as leaked, and get a new one from wherever it was issued.

## Topic · What environment variables are

### Before we start

Have you seen a file called .env? Do you know what goes in it? What does node -v print?

### Starting code

Make a new folder called course-env, open it in VS Code and add this file.

show.mjs

```js
const seats = 10;
console.log('Places', seats, typeof seats);
```

Run it with node show.mjs.

### Quick checks

1. (Step 1) process.env.CITY gives you undefined. What does that tell you?
2. (Step 2) You start the program with SEATS=12. What is process.env.SEATS + 1?
3. (Step 3) .env stays out of Git. So how does a new colleague know which variables to set?

### Goals

- Hand a setting to a program from the terminal.
- Put settings in .env and keep that file out of Git.

### Leave out

Setting them on servers or in the cloud, secret managers and the dotenv package.

### References

<https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs>
<https://nodejs.org/api/cli.html>
<https://www.gnu.org/software/bash/manual/html_node/Environment.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have the program read its places from SEATS and hand it 12 when you run it | Without a code change, 12 prints 12 and 8 prints 8. With nothing handed over it prints undefined |
| 2 | Turn it into a number and use 10 when nothing is handed over | Nothing gives 10, 8 gives 8 and 0 gives 0, all of type number |
| 3 | Put the setting in .env, read it with --env-file and write an .env.example for others | `node --env-file=.env show.mjs` prints the number in .env, and .gitignore lists .env |

### Tutor notes and answer key (for the AI only)

**Step 1**

Every program is given a set of name=value notes when it starts. Those are environment variables, and PATH is one of them. In Node.js read one with process.env.NAME. Writing NAME=value before a command hands it to that run only. If it's new, show a different example first, `CITY=Melbourne node -e "console.log(process.env.CITY)"`. Hints in order: replace 10 with process.env.SEATS. Run `SEATS=12 node show.mjs` with no spaces around the equals sign. Run it again without. With spaces, the terminal looks for a command called SEATS.

Ask before moving on: Look at the type it printed. Is it what you expected?

Listen for: string. Environment variables are always text.

**Step 2**

Missing gives undefined and present gives text, so deal with both. Handle missing first, then convert. `??` uses the fallback only when the left side is undefined or null. Hints in order: `process.env.SEATS ?? 10`. Wrap it in Number( … ). Run all three cases.

Ask before moving on: Someone writes SEATS=twelve. What do you get, and should the program carry on?

Listen for: NaN, meaning not a number. Better to stop at the start and say so than to go wrong later when places are counted.

**Step 3**

A long line in front of each command gets tiring, so settings can go in a file, usually called .env. Real passwords end up there, so it isn't committed. .env.example has the names and made-up values so others know what to prepare. Hints in order: one per line in .env, SEATS=15. Add a line .env to .gitignore. Put --env-file=.env before show.mjs. After it, Node treats it as an argument for the program and nothing happens. If .env isn't found, check the folder and whether it was saved as .env.txt. If both the command line and .env set SEATS, the command line wins.

Ask before moving on: With the password in .env, is the code safe now? What if the program prints it in a log?

Listen for: It only means the password doesn't travel with the code. Print it or send it to the browser and it still leaks.

### Quick check answers (for the AI only)

1. The program wasn't given one by that name. Check the spelling, and whether it was set in this window or in front of this command.
2. '121'. It's text, so the 1 gets joined on. Use Number first.
3. From .env.example, which does go in. It has every name, with the values left blank or made up.

### Explain it back

Why not write the database address straight into the code? Why do we use environment variables?

For the AI only: Your computer, the test system and the live one use different settings, and people who read the code shouldn't see passwords. The same code runs with different settings and secrets stay out of the repository.
