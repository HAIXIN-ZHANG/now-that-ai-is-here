---
name: What Node.js does in a front-end project
line: You’re making a web page. Why do you have to install Node.js first?
need: Writing a little JavaScript, and running a file in the terminal
time: 25 min
out: One small file that runs in both places, and a table of who runs where
checked: 2026-12-25
---
## Explanation

First night camping. You wake up in the dark and reach for the light switch. Canvas.

There’s nothing wrong with your hand. It does this every night at home. It’s the wall that didn’t come.

### Same language, two addresses

JavaScript is that hand. It can’t run by itself. It has to live inside a program that reads it and does what it says. A browser is one such program, and Node.js is another.

Save this as `night.mjs` and type `node night.mjs` in the terminal:

```js
const people = ['Priya', 'Sam'];
console.log(people.length + ' people');

try {
  console.log(document.title);
} catch (error) {
  console.log(error.message);
}
```

It prints:

```text
2 people
document is not defined
```

Arrays, lengths and joining bits of text belong to the language, and they go wherever it goes. `document` doesn’t. The browser hands it over, and it can only do that because it’s holding a web page. Node.js isn’t holding one, so that wall doesn’t exist.

When you see `document is not defined`, leave the spelling alone for a minute. Ask where this code is living at the moment.

It works the other way round too. Open any web page and type `process.version` in the Console of the developer tools. It says `process is not defined`. `process` is the head torch Node.js carries. It shows which version you’re on and which folder you started from. Web pages don’t come with that torch.

### What’s in the house, what’s in the tent

| What you want to do | Browser | Node.js |
|---|---|---|
| Change the words on a page | Yes, with `document` | There’s no page to change |
| Read a file on the computer | Only one you pick and hand over yourself | Yes, with `node:fs` |
| Fetch data from the internet | Yes, with `fetch` | Yes, with `fetch` |
| Do something in three seconds | Yes, with `setTimeout` | Yes, with `setTimeout` |

The browser is strict because web pages are written by strangers. Imagine clicking a link and having it go through your files. Node.js runs programs you’ve started yourself by typing a command, so it lets them touch things. That’s also why you don’t run a `.mjs` file if you don’t know where it’s been.

### Nobody sews the tent at the lake

So what does making a web page need Node.js for?

Make a new, empty folder and save this in it as `sew.mjs`. It writes a file called `tent.html` and will write over one of the same name, which is why the folder should be empty:

```js not-run
import { writeFileSync } from 'node:fs';

const spots = ['by the lake', 'under the gums', 'near the loos'];
const list = spots
  .map((spot) => `<li>${spot}</li>`)
  .join('');

writeFileSync('tent.html', `<!doctype html>
<meta charset="utf-8">
<ul>${list}</ul>`);
console.log('All sewn up');
```

Stand in that folder and type `node sew.mjs`. It says it’s all sewn up, and there’s a `tent.html` beside it. Double-click it and there are your three camp sites in a neat list.

Now look at the source of that page. There’s no `map`, no `spots` and no `node:fs`, only three finished `<li>`s. Send it to a friend who’s never installed Node.js and it opens just the same. People carry the tent in. Nobody carries the sewing machine.

The tools in a front-end project that install, check and bundle things are bigger versions of `sew.mjs`. They need somewhere to live, and mostly that’s Node.js.

### When you can’t find the switch

| What you see | Most likely |
|---|---|
| `document is not defined` | Code written for a web page is being run in Node.js. |
| `process is not defined` | The other way round. A web page is using something only Node.js has. |
| You changed `sew.mjs`, refreshed, and the page is the same | That page is the one from last time. Run `node sew.mjs` again, then refresh. |
| `command not found: node` | The terminal can’t find Node.js. It isn’t installed, or you haven’t reopened the terminal since. |

## Topic · What Node.js does in a front-end project

### Before we start

1. When someone opens your page, do they need Node.js installed?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

Have me make a new folder called `where-signup`, open it in VS Code and create two files.

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Course sign-up</title>
  </head>
  <body>
    <h1>Course sign-up</h1>
    <script src="where.js"></script>
  </body>
</html>
```

`where.js`:

```js
console.log('Page title:', document.title);
console.log('Node.js version:', process.version);
```

Two ways to run it: `node where.js` in the terminal, or double-click `index.html` to open it in the browser and look in the Console of the developer tools.

### Quick checks

1. (Step 1) You run `alert('Done')` in Node.js. What happens, and why?
2. (Step 2) How do you look whether something's there before you use it?
3. (Step 3) Checking TypeScript, bundling and installing packages: whose computer does those?

### Goals

- Say what the browser can do and what Node.js can do.
- See `document is not defined` and know the code is running in the wrong place.

### Leave out

Writing a back end in Node.js, server rendering, Deno and Bun.

### References

<https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser>
<https://nodejs.org/learn/getting-started/introduction-to-nodejs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `where.js` both ways and copy down what you see | The terminal stops on the first line, the browser on the second. You can say what each one is missing |
| 2 | Change it so it runs in both: in Node.js it says the version, in the browser it says the page title | No errors on either side, and each says its own line |
| 3 | Fill in a table of five rows: installing packages, checking types, bundling, pressing the "Sign up" button, showing the places left. Whose computer does each happen on, and what runs it? | All five are filled in. You can say in which rows the user doesn't need Node.js |

### Tutor notes and answer key (for the AI only)

**Step 1**

JavaScript is a language, and something has to run it. The browser is one thing that does, Node.js is another. The language is the same and what's within reach is different. The browser gives you `document` because it's holding a web page. Node.js gives you `process` because it's a program on the computer.

If I'm stuck: which name does the error in the terminal mention? In the browser you have to open the Console to see anything. Did both stop on the same line?

Ask before moving on: Why didn't the terminal print the second line?

Listen for: The first line was an error and it stopped there, so it never got to the second.

**Step 2**

To run in both, look where you are first. Writing `if (document)` is still an error in Node.js, because the name doesn't exist at all. `typeof document === 'undefined'` is safe.

If I'm stuck: think it through first. If there's a `document`, where are you? Use `if … else …`. Each side uses only what it has.

Ask before moving on: Why is there a `console.log` in both?

Listen for: Each made its own. One shows up in the terminal and the other in the Console.

**Step 3**

In a front-end project some of the code is for the user and some of it is tools that do work for you. The tools that install, check and bundle are programs written in JavaScript, or made to work with Node.js. They run on your computer or on the server that does the automatic checks. What the user gets is the finished files of the page.

If I'm stuck: ask whether it happens before the page is sent out or after. When someone presses the button, your computer may be switched off. Before is Node.js, after is the browser.

Ask before moving on: What about a back end written in Node.js? Which side is that?

Listen for: A third place, the server. Node.js has to be installed there too, and the user still doesn't need it.

**Watch for**

Copying code with `document.querySelector` from the internet and running it with `node`. Thinking Node.js is a language, or a framework. Trying to read a file on the computer from browser code. The browser won't let you on purpose, otherwise any page could go through your files.

### Quick check answers (for the AI only)

1. It says `alert is not defined`. The browser provides that one, and Node.js doesn't have it.
2. `typeof name === 'undefined'`.
3. The computer of whoever's writing the code, or the server that runs the checks. Never the user's.

### Explain it back

1. A friend who doesn't write code asks, "You make web pages. What do you need Node.js for?" What do you say?
2. Why does a front-end project need Node.js?

For the AI only: It runs the tools that make the page, like the oven in a kitchen. The customer gets the meal and doesn't have to buy an oven. The tools that install packages, check the code and build the site run on Node.js. The finished page runs in the browser, so users don't need it.

### Next

Node.js versions: Current, LTS and end of life
