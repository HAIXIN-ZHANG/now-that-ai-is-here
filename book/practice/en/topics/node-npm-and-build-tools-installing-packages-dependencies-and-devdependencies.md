---
name: Installing packages: dependencies and devDependencies
line: It’s all installing. Why do some of them need --save-dev on the end?
need: Reading a package.json
time: 30 min
out: A project with two packages in it, where you know what each is for and can install them again
checked: 2026-12-25
---
## Explanation

You’re painting the lounge room this weekend. You buy a tin of sage green and borrow a roller from next door.

When you’ve finished, the paint stays on the wall. The roller gets washed and goes home. Anyone who comes to sit in that room afterwards will see the paint. They’ll never see the roller.

### A wall, a tin, a roller

Normally, installing a package downloads it from the npm registry on the internet. We won’t download anything here. Two small folders on your own computer can be the packages. They’re installed the same way, and you can see what’s inside.

Find an empty spot first:

```text
$ cd ~
$ mkdir painting && cd painting
$ pwd
/Users/lin/painting
```

When it ends in `painting`, keep typing. If it says `File exists`, choose another name and start again from the top.

```text
$ mkdir wall paint roller
```

The paint is two files. `paint/package.json`:

```json
{
  "name": "paint",
  "version": "1.0.0",
  "type": "module",
  "exports": "./index.js"
}
```

`paint/index.js`:

```js not-run
export const color = 'sage green';
```

So is the roller. In `roller/package.json`, `bin` says it brings a command with it:

```json
{
  "name": "roller",
  "version": "1.0.0",
  "type": "module",
  "bin": "./roll.js"
}
```

In `roller/roll.js` you can’t leave out the first line. It says to give this file to `node` to run:

```js not-run
#!/usr/bin/env node
console.log('All done, washing the roller');
```

Last, the wall, `wall/wall.js`:

```js not-run
import { color } from 'paint';
console.log('This wall is ' + color);
```

There’s no `./` in front of `'paint'`. Without one, it doesn’t look for a file next door. It goes to a folder called `node_modules` to find a package.

### The paint goes on the first list

```text
$ cd wall
$ npm init -y
$ npm pkg set type=module
$ npm install ../paint
$ node wall.js
This wall is sage green
```

`npm init -y` prints a long block, which is the `package.json` it’s written for you. Open that file again after the install and there’s a list at the end that wasn’t there before:

```json
{
  "dependencies": {
    "paint": "file:../paint"
  }
}
```

For something from the registry, the right-hand side is a version, such as `^1.0.0`. This one came from your own computer, so it’s written the way there.

The package has moved into `node_modules`, and its name has gone into `package.json`. There’s also a new `package-lock.json` beside them, which keeps more detailed notes.

### The roller goes on the second

```text
$ npm install --save-dev ../roller
$ npm exec --no -- roller
All done, washing the roller
```

Type the second one only once the first has worked.

`npm exec` runs a command that’s installed in this project. People mostly write the short form, `npx roller`. This is the long form because of the `--no` in the middle. If it isn’t in the house, leave it, don’t go shopping on the internet. If there’s something called `roller` out there too, it’s somebody else’s, and you don’t know what paint it’s been in.

Look at `package.json` again. This time it’s a different list, called `devDependencies`. Dev is for development, the time when you’re writing it.

One room, two lists, and npm can tell them apart:

```text
$ npm ls
wall@1.0.0 /Users/lin/painting/wall
├── paint@1.0.0 -> ./../paint
└── roller@1.0.0 -> ./../roller

$ npm ls --omit=dev
wall@1.0.0 /Users/lin/painting/wall
└── paint@1.0.0 -> ./../paint
```

`--omit=dev` means leave out the roller list. When a project moves to a server it often takes only the paint and not the roller. It installs faster and takes up less room.

So before you install something, ask yourself this. The wall’s finished, the guests are sitting down. Is this thing still in use?

And if you put it on the wrong list? Hold that thought. In the exercise you’ll really move house.

### `node_modules` can be made again

When somebody hands you a project, there’s often no `node_modules` in it. It’s big and full of bits, and nobody puts it in Git. Stand in the project, type `npm install`, and it’s made again from the lists.

That’s also why you don’t edit the files in there. Go on, mix a little something into the tin on the quiet. Next time you install, it’s the original tin.

| What you see | Most likely |
|---|---|
| `Cannot find package 'paint'` | It isn’t installed. Or you’ve just been given the project and haven’t run `npm install`. |
| A `node_modules` has appeared on your desktop | You installed while standing in the wrong folder. `pwd` first, then install. |
| `command not found: roller` | The command is installed in the project, not on the PATH. Try `pwd`, then `npm ls roller`. If it’s there, use `npm exec --no -- roller`. |

## Topic · Installing packages: dependencies and devDependencies

### Before we start

1. Have you used a package somebody else wrote? How did you install it?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run:

```bash
mkdir pack-signup &&
cd pack-signup &&
npm init -y &&
npm pkg set type=module
```

Open it in VS Code and create `number.js`:

```js
import { nanoid } from 'nanoid';

console.log('Sign-up number:', nanoid(8));
```

`nanoid` makes short codes that don't repeat. `prettier` tidies the layout of code, and Step 2 uses it.

### Quick checks

1. (Step 1) You run `npm install nanoid`. Of the things it changes, which do you commit?
2. (Step 2) You put `prettier` in `dependencies` by mistake. Does the site still work?
3. (Step 3) A package is in `node_modules`, but it's on neither list and nothing else needs it. You delete `node_modules` and run `npm install`. Is it back?

### Goals

- Install a package and say whether it's for the program or for the person writing it.
- Delete `node_modules` and install it again without a flutter.

### Leave out

The `^` in front of versions and the lock file, which the next two topics cover. Global installs.

### References

<https://docs.npmjs.com/cli/v11/commands/npm-install>
<https://docs.npmjs.com/specifying-dependencies-and-devdependencies-in-a-package-json-file>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_tools/Package_management>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `node number.js` and read the error, then install `nanoid` and run it again | You've seen `Cannot find package 'nanoid'`. After installing it prints a code. You can name the three things that are new or changed |
| 2 | Install `prettier` as something only used in development, and run `npx prettier --write number.js` once | The two packages are in two different lists in `package.json`, and you can say why |
| 3 | Delete `node_modules`. First install only what the program needs, then install everything again | With only what the program needs, `number.js` runs and there's no `prettier` in `node_modules`. After the full install there is |
| 4 | Create `.gitignore` containing `node_modules/`, run `git init` and look at `git status` | `node_modules` isn't listed. `package.json` and `package-lock.json` are |

### Tutor notes and answer key (for the AI only)

**Step 1**

A package is code somebody else has written and published. When the name after `import` has no `./` in front, it's looked for as a package in `node_modules`. Installing one touches three things. `node_modules` has the downloaded code, `package.json` notes that you want it, and `package-lock.json` notes exactly which version was installed.

If I'm stuck: what does the error say it can't find? `npm install nanoid`. Compare the list of files before and after.

Ask before moving on: Is the code the same every time you run it?

Listen for: No. Not repeating is the whole idea.

**Step 2**

Some packages are needed when the program runs and some only while you're writing it. `npm install --save-dev prettier`, or `-D` for short, records it in `devDependencies`. Ask yourself: when the user's using it, is this still needed?

If I'm stuck: there's an extra piece in the command. Open `package.json` and look at the list that's appeared. `npx` runs a tool installed in this project.

Ask before moving on: Which list do `typescript` and testing tools go in?

Listen for: `devDependencies`, both. Their work is finished before anything goes live.

**Step 3**

`node_modules` is made from the lists, so it can be deleted and made again. There's no need to be afraid of it, or to change what's in it. `npm install --omit=dev` installs only `dependencies`. Servers are often set up that way. It downloads less and leaves out things nobody there needs.

If I'm stuck: look carefully before deleting, and delete only the `node_modules` in this practice folder. Run `npm install --omit=dev` first. Then `npm install`.

Ask before moving on: Suppose you'd put `nanoid` in `devDependencies` by mistake. Would you notice on your own computer?

Listen for: No, everything's installed here. Only the server that installs just what the program needs would say it can't be found.

**Step 4**

Hundreds of megabytes that can be installed again don't go into Git. Commit the lists and the lock file, not `node_modules`.

If I'm stuck: the file name starts with a dot. One line is enough. If it's already been committed, take it out of Git first, or ignoring it won't work.

Ask before moving on: A colleague gets the code. What's the first thing they do?

Listen for: Install from the lists, then run it.

**Watch for**

Installing in the wrong folder, so a `node_modules` appears on the desktop. `pwd` first. Adding `sudo` as soon as there's a permission error. Check whether you're in the wrong place or have a stray `-g`. Editing code in `node_modules`, which is gone the next time you install.

### Quick check answers (for the AI only)

1. `package.json` and `package-lock.json`. Not `node_modules`, because that can be made again from them.
2. Yes. The server just installs something it never uses. The other way round is worse. Something the site needs is on the `devDependencies` list, and the server leaves it out.
3. No. Only what's on the lists comes back, and whatever those packages need themselves.

### Explain it back

1. What's good about keeping two lists?
2. What's the difference between dependencies and devDependencies?

For the AI only: You don't install a pile of unneeded things when it goes live, and anyone reading can see which ones the program really relies on. Dependencies are needed when the app runs. DevDependencies are only for development, like formatters, tests and TypeScript.

### Next

Version numbers: what ^ and ~ mean
