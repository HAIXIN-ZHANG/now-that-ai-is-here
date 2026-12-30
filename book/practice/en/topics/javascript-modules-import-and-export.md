---
name: Modules: import and export
line: Three hundred lines in one file, and ten minutes to find a single rule.
need: Functions
time: 25 min
out: Two files that each have their own job
checked: 2026-12-24
---
## Explanation

The barbecue shop near the station hangs its roast duck, crispy pork and soy chicken in the window. Point at something and it gets chopped up for you.

Somebody once asked whether they’d sell the master stock. The owner smiled and went on chopping.

The stock is used every day. There’s a little of it in nearly everything. It just isn’t in the window.

### If it’s in the window, it’s for sale

A file is a shop like this, called a module. By default, everything you write in it stays in the kitchen. Put `export` in front and it goes in the window.

Make a new folder with two files in it. First, `shop.mjs`.

```js not-run
const bag = 1;

export const pork = 40;

export function price(each, kilos) {
  return each * kilos + bag;
}
```

Then `main.mjs`, which goes to the shop for two things.

```js not-run
import { pork, price } from './shop.mjs';

console.log(price(pork, 2));
```

Run `node main.mjs` and it prints this.

```text
81
```

Two kilos of crispy pork at forty dollars a kilo, plus a dollar for the bag. `main.mjs` never mentions a bag and doesn’t know there is one, but back in its own shop `price` can reach it perfectly well. When the bag goes up to two dollars, you change one line in `shop.mjs`. Nobody who shops there has to change a thing.

It works against you too. Once something’s in the window, you can’t change it as you please. Rename `pork` and every file that ever came in for it has to be changed as well. Put less in the window and you’ll have more room to move.

### Which shop, and what for

The `import` line says two things.

In the braces is **what you’re after**, and the names have to match the shop’s exactly. If one clashes with a name you already have, rename it on the way out: `import { price as porkPrice } from './shop.mjs'`.

In the quotes is **which shop**.

- `'./shop.mjs'`, with a dot and a slash, starts from the folder this file is in. `'../shop.mjs'` goes up a level.
- `'node:fs'` comes with Node.js.
- `'express'`, a bare name, is a package installed with npm.

For your own files, Node.js wants the whole name, ending included. In some projects you’ll see it left off. A build tool is filling it in for them.

You’ll also see one without braces: `import Button from './button.jsx'`. That shop is known for one thing, written `export default`, and whoever comes in can call it what they like. It’s enough to recognise it in other people’s code. In your own, use names. If one doesn’t match, you’ll be told at once.

### They only open up once

Add `console.log('Open');` at the very top of `shop.mjs`, then make a new file called `lunch.mjs`.

```js not-run
import { pork } from './shop.mjs';

console.log('Pork for lunch as well,', pork);
```

Now add `import './lunch.mjs';` as the first line of `main.mjs`, so that both files go to the same shop. Run `node main.mjs`.

```text
Open
Pork for lunch as well, 40
81
```

Two visits, and the shop opened once. The first time a file is imported, it runs from top to bottom. Everyone who comes after that gets the same copy.

There are two things to be careful of. First, code outside any function runs as soon as somebody imports the file. Suppose you left a few lines of testing at the bottom, and one of them really sends an email. Whoever comes in for a small function will send that email too. Second, everybody has the same copy. If the shop holds an array that changes, something added over here can be seen over there.

### Where to cut

You don’t split up three hundred lines by cutting them into three lots of a hundred.

Try asking it this way. To change a price, how many files do you have to open? To change the wording on the page, how many? If one job means opening one file, you cut in the right place. If you open the same three files every time, they were one thing all along and may as well live together.

Naming the files will tell you as well. With `price.mjs` you know what’s inside. Come back to `utils.mjs` or `helpers.mjs` in six months and there’ll be a bit of everything in there.

### Coming home empty-handed

| What you see | What it probably is |
|---|---|
| `Cannot use import statement outside a module` | The file isn’t being treated as a module. On a web page, write `<script type="module">`. In Node.js it’s usually an older version, or a `package.json` that says `"type": "commonjs"`. Name the file `.mjs` and it won’t come up. |
| `Assignment to constant variable.` | You tried to change something you imported. You can look but not touch. To change it, have the shop export a function that does it. |
| `Cannot access 'pork' before initialization` | Two files import each other, and this one needed something before the other had got that far. Move what they both need into a third file. |
| You double-click the page and the Console says CORS blocked it | Modules can’t be read from an address that starts with `file:`. Serve the page from a small local server. |

## Topic · Modules: import and export

### Before we start

How many lines were in the longest file you've written?

### Starting code

Create a new folder, open it in VS Code and make these two files. Run node main.mjs.

courses.mjs

```js
export const courses = [
  { name: 'English', seats: 2, signed: ['Lin'] },
  { name: 'Maths', seats: 1, signed: ['Ming'] },
];
```

main.mjs

```js
import { courses } from './courses.mjs';
console.log(courses.length);
```

### Quick checks

1. (Step 1) price.mjs has a little function that only price itself uses. Do you put export in front of it?
2. (Step 2) What happens if you get the name wrong in an import?
3. (Step 3) One file works out the price and also writes the words on the page. Would you split it?

### Goals

- Split one file into two and have it still run.
- Make sense of two errors: a file that can't be found and a name that can't be found.

### Leave out

require, bundlers and dynamic imports.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Remove export from in front of courses, run it, read the error and put it back | You've seen the error and can say what it's complaining about |
| 2 | Get it wrong on purpose, twice: write the name as course, then write the path as 'courses.mjs' without the ./ | You've seen both errors and can tell the wrong name from the wrong path |
| 3 | Make rules.mjs with a seatsLeft function, and use it in main.mjs to print the places left in each course | Print 1 and 0, with no subtraction in main.mjs |

### Tutor notes and answer key (for the AI only)

**Step 1**

Each file is a module and keeps what's in it to itself by default. Other files can only get what has export in front. Hints in order: run it once first and it should print 2. Remove that one word and nothing else. Look for "export named" in the error.

Ask before moving on: Can another file see a variable that isn't exported?

Listen for: No. So you can change it without worrying that something elsewhere uses it.

**Step 2**

A path starts from the current file. For your own files it begins with ./ or ../, and Node.js wants the file ending too. A wrong name stops the program before a single line runs, with "does not provide an export named". Hints in order: break one thing at a time. A wrong name has "export named" in the error. A wrong path says "Cannot find package", because it thinks you want somebody's package.

Ask before moving on: When can you leave out the ./?

Listen for: For something that comes with Node.js or an installed package, such as 'node:fs'.

**Step 3**

Data in one file, rules in another, and a third that uses them. State the task only. Keep together what changes for the same reason, and don't split for the sake of it. Hints in order: export goes in front of the function. main.mjs needs two import lines. The loop stays in main.mjs.

Ask before moving on: Does rules.mjs need to know which courses there are?

Listen for: No. The course is passed in when the function is called, so the function can be used elsewhere too.

Use .mjs throughout, as .js files behave differently from one setup to another. If two files import each other, one can receive something that isn't ready. See whether it can move to a third file.

### Quick check answers (for the AI only)

1. No. If nobody else can reach it, you can change it whenever you like.
2. Not one line runs. It says that the file does not provide an export named whatever you wrote.
3. Yes. The two change for different reasons, and what changes together belongs together.

### Explain it back

Why do you split code into modules?

For the AI only: Each file has one job, so it is easier to find, change and test.
