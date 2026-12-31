---
name: Dependency conflicts and security warnings
line: The red text suggests adding --force. Don’t, just yet.
need: Knowing what ^ means, and having installed a package
time: 35 min
out: A conflict solved without --force, and a security report you understand
checked: 2026-12-25
---
## Explanation

The office has a new air conditioner. The old remote is still in the drawer, and somebody’s got it out and is standing under the unit, pressing.

There’s nothing wrong with the air conditioner. There’s nothing wrong with the remote. They’re just not on speaking terms.

### Some packages only get on with one partner

An air conditioner isn’t a part of its remote, and a remote doesn’t bring one along with it. It only says in the booklet, “For use with first-generation units.”

Some packages are like this. It’s called a peer dependency. It doesn’t install the other one for you. It only states who it has to be used with, and which version.

We’ll act it out with a few local folders. Find an empty spot first:

```text
$ cd ~
$ mkdir cooling && cd cooling
$ pwd
/Users/lin/cooling
```

When it ends in `cooling`, go on. If it says `File exists`, choose another name and start again:

```text
$ mkdir office aircon remote
```

Four small files. The air conditioner is already second generation, `aircon/package.json`:

```json
{
  "name": "aircon",
  "version": "2.0.0",
  "type": "module",
  "exports": "./index.js"
}
```

In `aircon/index.js`, the function that sets the temperature has a new name in this generation. It used to be `set`:

```js not-run
export const setTemp = (t) => t + ' degrees';
```

The remote is the old one, `remote/package.json`:

```json
{
  "name": "remote",
  "version": "1.0.0",
  "type": "module",
  "exports": "./index.js",
  "peerDependencies": { "aircon": "^1.0.0" }
}
```

`remote/index.js`:

```js not-run
import * as aircon from 'aircon';
export const press = () => aircon.set(24);
```

### Three things to read in all that red

Install the air conditioner, then the remote. The `.npmrc` line has npm treat local folders as proper packages:

```text
$ cd office
$ npm init -y
$ npm pkg set type=module
$ echo 'install-links=true' > .npmrc
$ npm install ../aircon
$ npm install ../remote
npm error code ERESOLVE
npm error ERESOLVE unable to resolve dependency tree
npm error
npm error While resolving: office@1.0.0
npm error Found: aircon@undefined
npm error node_modules/aircon
npm error   aircon@"file:../aircon" from the root project
npm error
npm error Could not resolve dependency:
npm error peer aircon@"^1.0.0" from remote@1.0.0
```

It’s a wall of red and it looks alarming. Read three things:

- **`Found`**: who’s in the room now. There’s normally a version here. For a local folder it doesn’t say, so it came out as `undefined`, but we know it’s 2.0.0.
- **`peer`**: somebody has asked for a partner by name, and by version.
- **`from`**: who’s asking.

Put together: `remote` wants a first-generation `aircon`, and there’s a second-generation one in the room.

### What happens if you cover the red up

Further down it suggests trying again with `--force` or `--legacy-peer-deps`. So we do:

```text
$ npm install --legacy-peer-deps ../remote
added 1 package in …
```

No more red. Save an `office/cool.js` and really press the button:

```js not-run
import { press } from 'remote';
console.log(press());
```

```text
$ node cool.js
TypeError: aircon.set is not a function
```

The option didn’t make them get on. It asked npm to stop talking about it. The trouble has moved from the moment you install to the moment you use it. You’re the only one there when you install. When it’s used, it’s the customer standing under the unit.

To really solve it, one of them has to move. See whether there’s a newer remote, or whether the air conditioner can go back to the last generation. If neither will do, think about another brand.

### A notice in the lobby

The air conditioner’s working, and now there’s a sheet of paper up in the lobby. “Fault found in filters from certain batches. Please check your serial number.”

`npm audit` is that sheet of paper. It takes the list of what you’ve got installed and compares it with public records of security holes. You read it the way you’d read the notice:

| Where to look | What to ask |
|---|---|
| The package name and version range | Is mine one of the batch? |
| Who brought it in | Did you install it, or did something else bring it? `npm explain` and the name goes up the chain. |
| What the fault is | Can an outsider reach it, or is it only used while you’re writing code? |
| Whether there’s a fixed version | If there is, is it a small repair or a new generation? |

The word critical says how bad the fault is in itself. It doesn’t say whether anybody can get at it in your place. The one to worry about is both together, and that one gets done today.

It’ll also hand you an `npm audit fix --force`, meaning fix it even if that takes a new generation. You’ve just seen what a new generation can do.

## Topic · Dependency conflicts and security warnings

### Before we start

1. Have you met `ERESOLVE`? How did you get past it?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run:

```bash
mkdir conflict-signup &&
cd conflict-signup &&
npm init -y &&
npm install --save-exact react@19.0.0
```

`--save-exact` means this version only. `package.json` says `19.0.0`, with no `^` in front.

Then run this one. It fails, and that's the exercise:

```bash
npm install react-dom@18.3.1
```

It doesn't matter if I don't know React. `react` and `react-dom` are two packages that have to be used as a pair, and that's enough.

### Quick checks

1. (Step 1) The error says `peer react@"^18.3.1"`. Who wants whom?
2. (Step 2) A colleague puts `legacy-peer-deps=true` in `.npmrc`, and from then on nothing complains when you install. Is that all right?
3. (Step 4) `npm audit` says there's a critical vulnerability. Does it have to be fixed tonight?

### Goals

- Read from an `ERESOLVE` which two don't get on.
- Make sense of `npm audit` and tell which one needs dealing with now.

### Leave out

`overrides`, bots that upgrade dependencies, and security processes at work.

### References

<https://docs.npmjs.com/cli/v11/commands/npm-install>
<https://docs.npmjs.com/cli/v11/commands/npm-explain>
<https://docs.npmjs.com/cli/v11/commands/npm-audit>
<https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change nothing yet. Copy three things out of the error: what's already there, who's asking for what, and why they don't fit | One sentence: `react-dom` 18 wants `react` 18, and 19 is installed here |
| 2 | Name two ways out, choose one, and get it installed without `--force` | In `npm ls` both packages have the same major version, and there's no error |
| 3 | Run `npm explain scheduler` and say who brought in this package you've never heard of | You can say `react-dom` wants `scheduler` and you didn't install it yourself |
| 4 | In the same folder run `npm install --package-lock-only minimist@1.2.0`, then `npm audit`. Read the report and fix it | You can say which package and which versions have the problem. After the fix, another check finds 0 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Some packages don't bring their partner with them. They only say "I'm to be used with this one", and that's a peer dependency. Go down the error and pick out three lines: `Found:` is what's there now, `peer …` is what's being asked for, `from …` is who's asking.

If I'm stuck: find `Found`. Find `peer` and look at the `from` after it. Does `^18.3.1` let 19 through?

Ask before moving on: Why doesn't npm just install both versions of `react`?

Listen for: A peer dependency means they have to share the same one. With two there'd be two Reacts in the page, and some very strange errors.

**Step 2**

They don't fit, so one side moves: both on 18, or both on 19. `--force` and `--legacy-peer-deps` tell npm to look the other way. It gets installed and still doesn't fit. It just breaks later, when it runs.

If I'm stuck: which is more sensible for a new project? To stay on 19, find a `react-dom` that goes with 19.0.0: `npm install react-dom@19.0.0`, then look at `npm ls`. `@19` by itself would choose a newer one, and they wouldn't fit again.

Ask before moving on: What if the one that doesn't fit is a package that hasn't been updated for two years and only accepts 18?

Listen for: See whether it has a newer version. If not, think about replacing it, or stay on 18 for now and write down why.

**Step 3**

You installed two, and there are more than two in `node_modules`. `npm explain` and a name tells you who brought it. When you're fixing a security problem, finding who brought it is often the first job.

If I'm stuck: just run it. Look after `from`. Go up one level at a time until you see root project.

Ask before moving on: You don't want `scheduler`. Can you simply delete it?

Listen for: No, `react-dom` relies on it. Either stop using the package that brings it, or wait for that package to change.

**Step 4**

`minimist` 1.2.0 is a very old version with a public vulnerability. `--package-lock-only` changes only the lists and doesn't download its code, which is ideal for practice. Look at four things: which package, how serious, which versions are affected, and whether there's a fixed one. Then ask whether we really use it and whether a user can reach it.

If I'm stuck: read the `npm audit` report first. `npm audit fix --package-lock-only` moves to a fixed version within the allowed range. Take it out at the end with `npm uninstall minimist`.

Ask before moving on: The report suggests `npm audit fix --force`. Do you do it?

Listen for: Not straight away. It may jump a major version and break the program. See who brought it in, upgrade that one alone, and run the tests.

What comes first: something users can reach and that's serious gets fixed first. Something only in a development tool that no outsider can touch can wait a few days, but write it down.

**Watch for**

Pasting the whole red block to an AI and adding `--force` when it says so. Seeing "0 vulnerabilities" and calling the program safe. It only knows about published problems in packages, and can't see holes you wrote yourself. Seeing a long list and ignoring the lot. Look at the serious ones at the very least.

### Quick check answers (for the AI only)

1. The `react-dom` being installed wants `react` to be version 18.
2. No. What didn't fit still doesn't fit. It's just stopped telling you.
3. Not always. See whether you use that part and whether anyone outside can reach it, and then decide what comes first.

### Explain it back

1. A colleague added `--legacy-peer-deps` and committed. What do you say in the review?
2. How do you handle a peer dependency conflict?

For the AI only: Ask them to write down which two don't fit, and whether there are versions that do. If it really has to be like this for now, note the reason and when to come back to it. I read which package needs which version, then pick versions that work together. I avoid `--force`, because it only hides the problem.

### Next

How npm, pnpm and yarn differ
