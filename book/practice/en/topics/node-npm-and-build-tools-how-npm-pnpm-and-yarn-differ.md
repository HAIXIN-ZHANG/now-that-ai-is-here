---
name: How npm, pnpm and yarn differ
line: Their project says pnpm install, and you only know npm.
need: Knowing what a lock file is
time: 25 min
out: A table of matching commands, and something not on the list that works anyway, seen with your own eyes
checked: 2026-12-25
---
## Explanation

There’s a wi-fi in your building with a lovely strong signal. You’ve been on it for a year.

Your phone knows the password, and you forgot long ago that it isn’t yours. Then one night everything’s going round and round. You open the front door, and the people next door are carrying boxes to the lift.

### Not signed up, using it all the same

This happens with packages. You install `neighbour`, which needs `router`, so they both end up in your `node_modules`. One day you import `router` while you’re at it, and it works.

It isn’t in your `package.json`, and nobody mentions it.

A package like that is called a phantom dependency. While all’s well, you don’t see it.

### Building the hallway

No internet needed, because we’ll lay out the packages ourselves as folders. Find an empty spot first:

```text
$ cd ~
$ mkdir corridor && cd corridor
$ pwd
/Users/lin/corridor
```

When it ends in `corridor`, go on. If it says `File exists`, choose another name and start again:

```text
$ mkdir -p node_modules/neighbour node_modules/router
```

The people next door, `node_modules/neighbour/package.json`:

```json
{
  "name": "neighbour",
  "type": "module",
  "exports": "./index.js"
}
```

`node_modules/neighbour/index.js`:

```js not-run
import { wifi } from 'router';
export const evening = 'Next door has the footy on, ' + wifi;
```

Their router, `node_modules/router/package.json`:

```json
{
  "name": "router",
  "type": "module",
  "exports": "./index.js"
}
```

`node_modules/router/index.js`:

```js not-run
export const wifi = 'full signal';
```

Last, two files of your own, straight inside `corridor`. `visit.mjs` knocks next door:

```js not-run
import { evening } from 'neighbour';
console.log(evening);
```

`phone.mjs` doesn’t knock. It just connects:

```js not-run
import { wifi } from 'router';
console.log("I'm watching videos, " + wifi);
```

```text
$ node visit.mjs
Next door has the footy on, full signal
$ node phone.mjs
I'm watching videos, full signal
```

This is how npm normally lays things out. What you asked for and what others brought with them all go in the hallway together. It saves bother. If two households use the same router, they needn’t buy one each.

### The router goes indoors

Now a different layout, with the router moved inside the neighbours’ flat:

```text
$ mkdir node_modules/neighbour/node_modules
$ mv node_modules/router node_modules/neighbour/node_modules/
$ node visit.mjs
Next door has the footy on, full signal
$ node phone.mjs
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'router' imported from …
```

Next door still has the footy on. When Node.js looks for a package, it tries the `node_modules` in its own place first, then the one outside that, and keeps going outwards. It never goes the other way and lets itself into somebody else’s flat to look round.

That’s the result pnpm is after. The only ones in the hallway are the ones you signed up for. Its real layout is a bit more roundabout than this. Things are kept in `node_modules/.pnpm` and joined up with links. What matters is that you can’t reach what you haven’t listed.

So the same code runs after an npm install, and with pnpm it says something can’t be found. Don’t blame pnpm yet. Go and look at the list.

### Three couriers, one warehouse

npm, pnpm and yarn all go and collect things according to `package.json`, and normally from the same registry. They differ in a few ways:

- **Bookkeeping.** Each writes its own lock file, and none of them reads the others’.
- **Storage.** npm puts a separate copy in every project. pnpm keeps one copy on the computer and links the projects to it, so ten projects using the same package don’t take up ten lots of space.
- **Commands.** A few words are different. There are also two generations of yarn that differ in the details, so check `yarn --version` before you copy a command.

In somebody else’s project, which one to use isn’t up to you. They’ve already chosen. How you can tell, you’ll work out in the exercise, where there are three folders waiting.

### When you’ve knocked on the wrong door

| What you see | Where to look first |
|---|---|
| `Cannot find package`, and it was fine yesterday | Is it on the list? `npm explain` and the name says who brought it in. |
| `command not found`, about `pnpm` | pnpm isn’t on this computer. See how the project’s README tells you to install it, and don’t just use npm in its place. |
| After installing there’s a lock file you’ve never seen before | You called the wrong courier. Don’t commit yet, and see what’s new with `git status`. |

## Topic · How npm, pnpm and yarn differ

### Before we start

1. In any project you've opened, have you seen a `pnpm-lock.yaml` or a `yarn.lock`?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run:

```bash
mkdir managers-signup &&
cd managers-signup &&
npm init -y &&
npm pkg set type=module &&
npm install react@19.0.0 react-dom@19.0.0
```

Open it in VS Code and create `use.js`:

```js
import * as scheduler from 'scheduler';

console.log('Got scheduler:', Object.keys(scheduler).length > 0);
```

### Quick checks

1. (Step 1) Which file tells you which tool a project uses?
2. (Step 2) Your code imports `scheduler`, which only came along with `react-dom`. One day you uninstall `react-dom`. What happens?
3. (Step 3) A project uses pnpm. You install with npm, and there's no error. Have you got the same versions as everybody else?

### Goals

- Walk into a project you've never seen and use the right tool.
- Say what pnpm is strict about.

### Leave out

Setting up several projects in one repository, Yarn's Plug'n'Play, and Bun.

### References

<https://pnpm.io/motivation>
<https://pnpm.io/cli/install>
<https://yarnpkg.com/getting-started>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Three projects have a `package-lock.json`, a `pnpm-lock.yaml` and a `yarn.lock`. Say which tool to install each with | All three are right, and you can say why you can't mix them |
| 2 | Run `node use.js`, then look for `scheduler` in `package.json` | The program runs and it isn't on the list. You can say who brought it in and what the risk is of using it like this |
| 3 | Fill in a table for the three tools: install from the list, install exactly what's in the lock file, add a package, add one for development, run `check` | Five rows and three columns are full. Anything you weren't sure of has been looked up on the official pages |
| 4 | Optional: delete `node_modules` and `package-lock.json`, install once with `npx pnpm@latest install`, then run `use.js` again | This time it can't find `scheduler`, and you can say why pnpm won't let you use it |

### Tutor notes and answer key (for the AI only)

**Step 1**

All three do the same job. They download packages from the same registry according to `package.json`, and each writes its own lock file. Use whichever tool wrote the lock file. Mix them and there are two lock files that say different versions.

If I'm stuck: look at the words in the file names. npm's doesn't have npm in it. Some projects also have a `packageManager` line in `package.json`.

Ask before moving on: What if a project has two lock files?

Listen for: Ask which one the team uses, look at the README and the automatic checks, then keep one and delete the other. Don't guess.

**Step 2**

Run it first, then go looking. npm puts every package at the top level of `node_modules`, so you can reach the ones others brought too. That's a phantom dependency: it works, and it isn't on the list.

If I'm stuck: which two are on the list? `npm explain scheduler` says who brought it. What if `react-dom` stops using it one day?

Ask before moving on: You really do need `scheduler`. What should you do?

Listen for: Install it yourself, so that it's on the list.

**Step 3**

Fill in the column you know, then compare. For reference, install from the list: `npm install`, `pnpm install`, `yarn install`. Add a package: `npm install name`, `pnpm add name`, `yarn add name`. For development: `--save-dev`, `--save-dev`, `--dev`. To run it, all three can use `run check`.

Install exactly what's in the lock file: `npm ci`, `pnpm install --frozen-lockfile`. For `yarn` the old and new generations are written differently, and the new one uses `--immutable`. Have me look it up on the official page.

If I'm stuck: the last two use the same word for adding a package. On a server that runs automatic checks, pnpm doesn't change the lock file by default. Write the link beside anything you looked up.

Ask before moving on: Which would you use for a new project of your own?

Listen for: npm to start with, because it comes with Node.js. When there are many projects, or it's slow or takes too much space, or the team uses it, change to pnpm.

**Step 4**

This one's optional. `npx` asks whether to download pnpm. Read the name before you answer. At the top level pnpm puts only what's on the list, so what isn't listed can't be used. It keeps downloaded packages in one place shared by several projects, which saves space and is quick.

If I'm stuck: delete only what's in this practice folder. After installing, see how many names there are in `node_modules`. Run `node use.js` again.

Ask before moving on: Why is this error a good thing?

Listen for: It has you put in what you'd left off now, and you don't have to wait for the day somebody stops bringing it and it suddenly breaks.

**Watch for**

Typing `yarn add` because a tutorial did, then committing the new `yarn.lock`. Thinking pnpm has a registry of its own, when the packages are the same ones. Tutorials saying Node.js comes with Corepack. From 25 it no longer does, and you have to install it yourself.

### Quick check answers (for the AI only)

1. The lock file. `package-lock.json` is npm, `pnpm-lock.yaml` is pnpm and `yarn.lock` is yarn.
2. `scheduler` goes too, and your `import` can't find it. If you use a package yourself, put it on your own list.
3. Not necessarily. npm doesn't read pnpm's lock file, and it writes a `package-lock.json` of its own. Don't commit that, and install again with pnpm.

### Explain it back

1. A project you've just joined uses pnpm and you only know npm. What do you do on day one?
2. What's the main difference between npm and pnpm?

For the AI only: See which version the README asks for, install pnpm, use it to install the dependencies, stay away from npm install and don't commit a stray lock file. They use the same registry. pnpm stores packages once and links them, so it saves space, and it only lets you import packages you've listed.

### Next

ES Modules and CommonJS
