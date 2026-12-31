---
name: Different Node versions for different projects
line: The old project wants 22, the new one wants 24, and you’ve got one computer.
need: Knowing what LTS is, and reading a version number
time: 35 min
out: A project that says which version it wants, so another computer won’t get it wrong
checked: 2026-12-25
---
## Explanation

Grandad’s record player has a little switch, with 33 at one end and 45 at the other.

You put on a 45 and forget the switch. The singer comes in forty years older, very slowly, as if from the bottom of a pool. Grandad puts his head round the kitchen door. “Nothing wrong with the record. Nothing wrong with the player either.”

### One record, two speeds

Save this as `song.mjs`:

```js not-run
console.log(process.version);
console.log(RegExp.escape('(laughs)'));
```

Never mind what line 2 does. It puts a backslash in front of brackets and other symbols with a special meaning. What matters is that it’s a late arrival. 24 has it, 22 doesn’t.

Played at 24, it sounds lovely:

```text
v24.14.1
\(laughs\)
```

At 22 the first line is still there, and the second has gone funny:

```text
v22.22.2
TypeError: RegExp.escape is not a function
```

Not one letter of the code has changed. Go by the error and you can check your spelling for a whole afternoon. When something says `is not a function` or `is not defined` about a name you’ve plainly seen in the documentation, look at `node -v` first.

### Where the switch is

One computer can hold several Node.js versions, and you switch to the one you want. The program that does this is a version manager. On a Mac the common ones are nvm and fnm. This is nvm. If you haven’t got it yet, just read along, because the exercise walks you through installing it:

```text
$ nvm use 22
Now using node v22.22.2 (npm v10.9.7)
$ which node
/Users/lin/.nvm/versions/node/v22.22.2/bin/node
$ nvm use 24
Now using node v24.14.1 (npm v11.11.0)
$ which node
/Users/lin/.nvm/versions/node/v24.14.1/bin/node
```

`which node` asks which one you get when you type `node`. Look at the two paths. Nothing was uninstalled and nothing was altered. Each version has a folder of its own, and nvm moves one of them to the front of the PATH list.

Every terminal window has its own copy of that list. So you can set this window to 22 and the one next to it is still at its old speed.

npm changed along with it, there in the brackets. It comes with Node.js.

### The speed’s printed on the record

Grandad has never had to remember which record is which. It’s printed on the round label in the middle.

A project can do that too. Put a small file called `.nvmrc` in the project’s folder, with nothing in it but the speed:

```text
24
```

From then on you go into that folder and type `nvm use` with nothing after it, and it reads the label itself:

```text
$ nvm use
Found '/Users/lin/record/.nvmrc' with version <24>
Now using node v24.14.1 (npm v11.11.0)
```

24 means the newest 24 you’ve got installed on this computer. The file gets committed with the code, so neither you in six months nor the person who starts on Monday has to guess.

It only helps people who use a tool like that, though. There’s another place that’s written for npm. It’s in `package.json` and it’s called `engines`:

```json
{
  "engines": { "node": ">=24" }
}
```

Print it on the record, and print it again on the sleeve. Nobody ever minded.

### When it sounds wrong

| What you see | Most likely |
|---|---|
| You’ve just switched and `node -v` still says the old one | You’re in another window. Each has its own switch. |
| `You need to run nvm install 18` | The speed you asked for isn’t installed. Do as it says, or check you’ve got the right number. |
| Next morning it’s changed back | A new window uses the default. If there’s an `.nvmrc`, type `nvm use` when you go in. |
| After changing major version, some package gives strange errors | Some packages are built for the version you had when you installed them. Reinstall `node_modules`. |

## Topic · Different Node versions for different projects

### Before we start

1. Are you on a Mac or Windows? Is the computer yours, or does your employer look after it?
2. Have you ever installed nvm, fnm or nvm-windows?

If an employer looks after it, ask them before installing anything. If you can't install, watch the AI demonstrate Step 2 and do Steps 1 and 4 yourself.

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

Have me run:

```bash
mkdir version-signup &&
cd version-signup &&
npm init -y &&
npm pkg set type=module
```

Open it in VS Code and create `route.js`:

```js
console.log('Running on', process.version);

const page = new URLPattern({ pathname: '/courses/:id' });
console.log(page.exec('https://example.com/courses/c1').pathname.groups.id);
```

`URLPattern` takes a piece out of a web address. Node.js 24 has it and 22 doesn't.

### Quick checks

1. (Step 2) You switch from 24 to 22, and in the afternoon back to 24. Does 24 have to be downloaded again?
2. (Step 3) `.nvmrc` says 24. You `cd` into the folder and type nothing else. Which version are you on?
3. (Step 4) `package.json` has `engines` and the version is wrong. Does `npm install` stop?

### Goals

- Switch between two versions of Node.js.
- Have the project itself say which version it wants.

### Leave out

Fixing the version with Docker, and setting it in automatic checks. Later groups cover both.

### References

<https://nodejs.org/en/download>
<https://github.com/nvm-sh/nvm>
<https://github.com/Schniz/fnm>
<https://github.com/nvm-windows/nvm>
<https://github.com/nvm-windows/nvm/blob/1.2.2/README.md>
<https://docs.nvm-windows.com/guide/upgrade-from-v1>
<https://docs.npmjs.com/cli/v11/configuring-npm/package-json>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `route.js` with the Node.js you have now. Before changing anything, guess what another version would do | Your version, what you saw and your guess are written down |
| 2 | Follow the official page to install a version manager, then use it to install 22 and 24 | You can list both versions, and `node -v` changes when you switch |
| 3 | Run `route.js` once with each version. Then write an `.nvmrc` so you can switch correctly without typing a number | 22 says `URLPattern is not defined`, 24 says `c1`. The `.nvmrc` took you to 24 |
| 4 | Add `engines` to `package.json`, run `npm install` with 22 and see what it says | You've seen `EBADENGINE` and can say which version it wants and which it has |

### Tutor notes and answer key (for the AI only)

**Step 1**

The same code can stop working when the version changes. Write down how it is now. "It works on my computer" often has a second half nobody says: which version that was.

If I'm stuck: look at the version on the first line. 24 or newer prints `c1`. Which line does an older one stop on?

Ask before moving on: If there's an error, is it the code that's wrong or the version?

Listen for: The code's fine. This version just doesn't have that yet.

**Step 2**

A version manager lets one computer hold several versions of Node.js and use whichever you want. Open the official page and choose for my computer. On a Mac, nvm or fnm. On Windows, fnm, because it works in Git Bash. After installing it, follow the Bash section of the official page to add one line to `~/.bashrc`, then reopen Git Bash. Copy commands from the official page, never from memory.

If I already use nvm-windows, see whether it's version 1 or 2 and follow the notes for that one. Version 1 needs an administrator terminal, and if a directly installed Node.js is still there, `node -v` may never change. Version 2 was rewritten and mostly doesn't need an administrator.

Before installing, have me look at where the command downloads from and which settings file it changes. I run it once I've agreed.

If I'm stuck: close the terminal after installing and open it again. Install 22 first, then 24. If the command isn't found, the terminal usually hasn't been reopened or the settings step was missed.

Ask before moving on: What happened to the Node.js you'd installed directly?

Listen for: With nvm or fnm it's still there. Which one runs depends on which the terminal finds first, so check with `node -v`. nvm-windows 2 is different and uninstalls the original when it's installed.

**Step 3**

Switching from memory works until you forget. Written in the project, everyone who opens it knows. `.nvmrc` is a one-line file. `24` is enough, and it's committed with the project. nvm and fnm both read it. nvm-windows only does from version 2, and there it's automatic: write the file and look at `node -v`, without typing the "use" command.

If I'm stuck: there's a dot at the front of the name. Once it's there, type only the "use" command in this folder, with no number. Then check `node -v`.

Ask before moving on: Why write `24` and not `24.14.1`?

Listen for: `24` uses a recent 24 that's installed, so it picks up security fixes. Write it in full only when it has to be exactly the same.

**Step 4**

Some people don't use a version manager and never see `.nvmrc`. `engines` is written for npm. Run `npm pkg set engines.node='>=24'`. By default npm only warns when the version's wrong. It doesn't stop.

If I'm stuck: switch to 22 first and check with `node -v`. nvm-windows 2 follows `.nvmrc` first, so if it won't switch, change the `24` in it to `22` for now and change it back afterwards. Run `npm install` and look for `EBADENGINE`. `required` is what it wants, `current` is what you have.

Ask before moving on: It only warns and doesn't stop. What's bad about that?

Listen for: It's easy to miss, and a few days later you meet a strange error. To make it really stop, set `devEngines`, or write `engine-strict=true` in `.npmrc`.

**Watch for**

Switching with nvm or fnm and finding another terminal window still on the old version, because each window has its own. nvm-windows is the other way round, and `nvm use` changes the default for the whole computer. Changing major version and keeping the old `node_modules`, when some packages have to be reinstalled. Finishing here and forgetting to switch back to the version you normally use.

### Quick check answers (for the AI only)

1. No. Both stay on the computer, each in its own folder. Switching only changes which one's found first.
2. Whichever you were on before. nvm only reads the file when you type `nvm use`, unless you've set it up to do that by itself.
3. Not by default. It only warns you. It stops if `engine-strict` has been turned on.

### Explain it back

1. On day one a new colleague says, "The project won't run." What do you ask them to look at first?
2. How do you make sure everyone uses the same Node.js version?

For the AI only: Whether `node -v` matches what the project's `.nvmrc` says, before anything else. We keep a `.nvmrc` in the repo and set `engines` in package.json. A version manager switches to it, and CI uses the same version.

### Next

What's in package.json
