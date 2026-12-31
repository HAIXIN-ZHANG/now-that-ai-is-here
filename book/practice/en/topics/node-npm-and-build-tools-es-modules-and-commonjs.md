---
name: ES Modules and CommonJS
line: Some code says import and some says require. Mix them and you get an error.
need: Using import and export, and reading package.json
time: 30 min
out: A small project changed from require to import
checked: 2026-12-25
---
## Explanation

You’ve flown from Perth to Rome and hired a car. You’re coming out of the car park and need to turn right, so you flick the lever, and the wipers start.

There isn’t a cloud in the sky.

The car’s fine, and nobody’s put the lever on back to front. In this one the indicator’s on the left of the wheel. Your hand’s still in Perth.

### Same move, two sets of rules

JavaScript has two sets of rules for splitting code into files.

Node.js came along early, when the language had no way of its own to do it, so it made one up. That’s CommonJS. Some years later the language got an official way, called ES Modules, and that’s the one browsers understand. By then too much had been written the old way to pull it all down, so the two have been running side by side ever since.

| What you want to do | CommonJS | ES Modules |
|---|---|---|
| Hand something out | `module.exports = …` | `export …` |
| Bring something in | `require('…')` | `import … from '…'` |

Neither is hard by itself. The awkward part is that both kinds of file are called `.js`, and you can’t tell from the name which side the lever’s on.

### The sign’s in the folder

Find an empty spot and set up two cities:

```text
$ cd ~
$ mkdir roads && cd roads
$ pwd
/Users/lin/roads
```

When it ends in `roads`, go on. If it says `File exists`, choose another name and start again:

```text
$ mkdir rome perth
```

`rome/package.json`:

```json
{ "type": "module" }
```

`perth/package.json`:

```json
{ "type": "commonjs" }
```

Then write `rome/seat.js`. Get into the car and see what’s within reach:

```js not-run
console.log(typeof require, typeof module);
```

Copy it to the other city without changing a letter, and run it once in each:

```text
$ cp rome/seat.js perth/seat.js
$ node rome/seat.js
undefined undefined
$ node perth/seat.js
function object
```

It’s the same file. Change the folder and what’s within reach changes. `require` and `module` don’t come with every car. Only the ones under the old rules have them.

The sign is `type` in `package.json`. Node.js starts from where the file is and looks upwards, and the first `package.json` it meets decides.

### When the wipers start

Save `rome/lever.js`, written the old way:

```js not-run
module.exports = { light: 'indicator' };
```

```text
$ node rome/lever.js
ReferenceError: module is not defined in ES module scope
```

It’s saying there’s no `module` round here. It isn’t saying you’ve spelled it wrong. Below that is a long sentence about why it took this file for the new kind, and it offers a way out. Most people see the first line and go off to search for it. This time, read the rest.

Now the other way round. In the city with the old rules, write `import` and save it as `perth/turn.js`:

```js not-run
import { light } from './lever.js';
console.log(light);
```

```text
$ node perth/turn.js
SyntaxError: Cannot use import statement outside a module
```

Two errors, and both are saying the lever’s on the other side. Don’t rush to change the code. Look at the sign first.

### One more thing that feels odd

`require` is an ordinary function. You can put it inside an `if` or halfway down the file, and it goes and fetches when it gets there.

The `import` lines have to be on the outside. Before the file starts running at all, who it wants and where from has already been looked up. Put one inside an `if` and it won’t even run the first line.

The rules are a little stricter. In return, bundling tools can tell from those lines alone which code nobody uses, and leave it behind.

The two do talk to each other. A file written the new way can bring in one written the old way, so the old city needn’t be moved out overnight. How it’s done, you’ll try in the exercise.

### Things you’ll see on the road

| In the error | What it’s saying |
|---|---|
| `require is not defined` | This file is being read the new way and you’ve used the old lever. |
| `Cannot use import statement` | The other way round. It’s been taken for the old kind. Look at `type`. |
| `__dirname is not defined` | Another thing only the old cars have. In the new way it’s `import.meta.dirname`. |
| Both kinds in one file | It’s probably been copied from two places and stuck together. Choose one, and go with what the project uses. |

## Topic · ES Modules and CommonJS

### Before we start

1. Have you seen `require` in code you copied? Did it run when you put it in your own project?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

Have me make a new folder called `modules-signup`, open it in VS Code and create three files.

`package.json`:

```json
{
  "name": "modules-signup",
  "private": true,
  "type": "module"
}
```

`seats.cjs`, a piece of old code:

```js
function seatsLeft(course) {
  return course.seats - course.signed;
}

module.exports = { seatsLeft };
```

`main.js`, copied from an old tutorial:

```js
const { seatsLeft } = require('./seats.cjs');

console.log('Places left:', seatsLeft({ seats: 10, signed: 3 }));
```

### Quick checks

1. (Step 1) The project's `package.json` says `"type": "module"`. Its `old` folder has a `package.json` of its own that says `commonjs`. Which way is `old/a.js` read?
2. (Step 2) The project's `type` is `module`. How is a file called `seats.cjs` read, and can you still `import` it?
3. (Step 3) When you `import` a file of your own, can you leave off the `.js`?

### Goals

- See `require is not defined` and know which setting to look at.
- Change a small file from the old way to the new way.

### Leave out

Publishing a package in both forms, the `exports` setting, and dynamic `import()`.

### References

<https://nodejs.org/api/packages.html#determining-module-system>
<https://nodejs.org/api/esm.html>
<https://nodejs.org/api/modules.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `node main.js` and read both sentences of the error. Without changing the code, get it to run by changing only the file's name | You can say which entry in which file made it read the new way. As `main.cjs` it shows "Places left: 7" |
| 2 | Change the name back to `main.js`. This time change the code, and bring in the old piece with `import` | It shows "Places left: 7" and `seats.cjs` hasn't been touched |
| 3 | Change the old code to the new way too, in a file called `seats.js`. Leave off the `.js` on purpose first and read the error | You've seen `ERR_MODULE_NOT_FOUND`. With it added it runs, and there's no `require` left in the project |

### Tutor notes and answer key (for the AI only)

**Step 1**

JavaScript has two ways to split code into files. The one Node.js made up early on is CommonJS and uses `require`. Later the language got its own, ES Modules, which uses `import`, and browsers understand it too. To tell which applies, look at the ending first: `.cjs` is old, `.mjs` is new. For `.js`, look at `type` in the nearest `package.json`.

If I'm stuck: which entry in `package.json` does the second sentence of the error mention? It also says how to rename the file. After renaming it, the command to run it changes too.

Ask before moving on: Changing `type` to `commonjs` works as well. Why not do that?

Listen for: It works, but every `.js` in the folder is then read differently and other files may break. Don't change everything for the sake of one file.

**Step 2**

Old code doesn't have to be changed all at once. New code can bring in old code directly: `import { seatsLeft } from './seats.cjs';`.

If I'm stuck: replace only the first line. The name in the curly brackets stays. `require(...)` becomes `from '...'`.

Ask before moving on: What about the other way? Can an old-style file bring in a new-style one?

Listen for: From Node.js 22.12 you can mostly `require` it directly. Before that you can't. Check the version when you run into it.

**Step 3**

Tell me only what's wanted and let me write it first. `module.exports = { … }` becomes `export` in front of the function. Your own files need the full name with its ending. Installed packages don't.

If I'm stuck: change the last line of `seats` first. Write `'./seats'` on purpose and run it once. What's missing from the name in the error?

Ask before moving on: In a project that uses something like Vite you can leave the ending off. Why not here?

Listen for: There the bundling tool goes and finds it for you. Node.js doesn't guess.

**Watch for**

Code from an AI with both `import` and `require` in one file. Ask it to stick to the one the project uses. After changing to the new way, `__dirname` isn't defined. Use `import.meta.dirname`. With no `type` in `package.json`, a recent Node.js guesses, which sometimes works and sometimes gives a warning. Writing it down is least trouble.

### Quick check answers (for the AI only)

1. The old way. The nearest `package.json` decides, and that's the one in `old`.
2. The old way, whatever `type` says, because `.cjs` settles it. And yes, `import` can bring it in.
3. Not in Node.js. It looks for exactly the name you wrote. Some build tools add the ending for you, and that's why you see it left off.

### Explain it back

1. Which would you use for a new project, and why?
2. How does Node.js decide if a file is an ES module?

For the AI only: ES Modules. It's the language's own way, browsers and Node.js both understand it, and most new packages use it. It looks at the extension first: `.mjs` or `.cjs`. For `.js` files it checks the `type` field in the nearest package.json.

### Next

What Vite does: development and build
