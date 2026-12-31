---
name: Node.js and browser JavaScript: what’s different
line: It’s the same file. In the browser everyone gets a copy, and on the server they all share one.
need: Writing functions, having used `import`, and opening two browser windows
time: 35 min
out: A page with two buttons that shows you where a number is really kept
where: signup-api
checked: 2026-12-27
---
## Explanation

Whatever speed you left your own treadmill on yesterday, that’s the speed it’s on when you step on today.

The one at the gym is different. You step on and nearly go through the wall. Whoever was on it before you has just left, and it’s still set to 12.

### Same language, another room

The JavaScript in the browser and the JavaScript in Node.js are one language. `if`, arrays, `async`, they’re written the same to the letter. What changes is which room it’s in, and what’s within reach.

Save this as `room.mjs` and see what the Node.js room has:

```js
console.log('document:', typeof document);
console.log('process:', typeof process);
console.log('fetch:', typeof fetch);
```

It prints:

```text
document: undefined
process: object
fetch: function
```

There’s no `document`, because there’s no page here and nobody looking at one. Paste the same three lines into the browser’s Console, and the first two will most likely be the other way round.

| | Browser | Node.js |
|---|---|---|
| Only on this side | `document`, `localStorage` | `process`, `node:fs`, `node:http` |
| Can it read any file on the computer? | No, a person has to choose one and hand it over | Yes, whatever the person who started it is allowed to read |
| On both sides | `console`, `fetch`, `URL`, `setTimeout` | The same |

Take a second look at the middle row. A web page is code that a stranger has handed you, and the browser keeps it shut in a small room. Node.js runs code that you invited in yourself, and doesn’t get in its way.

### One at home, one at the gym

What trips people up most isn’t something missing. It’s the same line of code meaning something else.

At the very top of a file it says `let speed = 4`. In a web page, everyone who opens it gets one of their own. You change yours, I change mine. Move it to a server, and there’s only one program, and everybody’s connected to that.

Save this as `treadmill.mjs`:

```js
import http from 'node:http';

let speed = 4;

const gym = http.createServer((req, res) => {
  if (req.url === '/faster') speed += 4;
  res.end(`speed ${speed}`);
});
await new Promise((ok) => {
  gym.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${gym.address().port}`;
async function step(who, path) {
  const reply = await fetch(url + path);
  console.log(who, await reply.text());
}

await step('Lin', '/faster');
await step('Lin', '/faster');
await step('May', '/');
gym.close();
```

It prints:

```text
Lin speed 8
Lin speed 12
May speed 12
```

May didn’t touch a single button. One foot on, and it’s 12.

In this piece the server and the people who come to it are in one file, to make it easy to run. Normally they’re on two computers. `listen(0)` asks the computer to pick a door number that’s free, and `127.0.0.1` means that only this computer can get in.

It isn’t that you can’t use a variable like that. For something that’s the same for everyone, a timetable, say, it’s just right. Put something in it that belongs to one person, and the next one along steps on at somebody else’s speed, like May.

### When does it go back to the start?

Refresh a web page and it begins all over again. The variable’s back to what the first line said.

And the one on the server? Refresh the browser ten times, and it doesn’t move. So what would take it back to 4? In the exercise you’ll guess once, and then try it.

### Where you’re standing when you call it

There’s one more difference, and that’s finding files. In a web page `./cat.png` is worked out from the address you’re at.

In Node.js `./cat.txt` is worked out from the folder you were standing in when you typed the command, not from where the code file is. Call it from somewhere else, and the same line of code goes looking somewhere else.

### When your foot misses

| The error, or the odd thing | Most likely |
|---|---|
| `document is not defined` | Code for a web page has been run on the server side. |
| `process is not defined` | The other way round. Server code has got into a web page. |
| It’s fine when one person tries it, and gets mixed up when two do | Look for `let` at the very top of the files, and see who’s left something of their own on the shared treadmill. |
| Run it from another folder and it can’t find a file | It’s looking from where you’re standing. |

## Topic · Node.js and browser JavaScript: what’s different

### Before we start

1. You click on a web page and a number goes up to 1. The person beside you opens the same page. What number will they see?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names. If you give `counter.js` another name, four places in `two-places.js` have to change with it: the server's `import`, the `import` in the page, the address after `request.url`, and the file that `readFileSync` reads.

`counter.js`, which both the browser and the server use:

```js
let count = 0;

export function add() {
  count += 1;
  return count;
}
```

`two-places.js`, a small server that sends out a page. The long piece in `page` is for the browser. It's enough to see what each of the two buttons calls:

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { add } from './counter.js';

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Two places</title>
  </head>
  <body>
    <p><button id="here">Add one in the browser</button> <span id="here-count">0</span></p>
    <p><button id="there">Ask the server to add one</button> <span id="there-count">0</span></p>
    <script type="module">
      import { add } from '/counter.js';
      const show = (id, count) => { document.getElementById(id).textContent = count; };
      document.getElementById('here').onclick = () => show('here-count', add());
      document.getElementById('there').onclick = async () => {
        const response = await fetch('/add', { method: 'POST' });
        show('there-count', await response.text());
      };
    </script>
  </body>
</html>`;

const server = createServer((request, response) => {
  if (request.url === '/') {
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(page);
  } else if (request.url === '/counter.js') {
    response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    response.end(readFileSync('counter.js'));
  } else if (request.url === '/add' && request.method === 'POST') {
    response.end(String(add()));
  } else {
    response.statusCode = 404;
    response.end();
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('Running: http://localhost:' + port));
```

Run `node two-places.js` in `signup-api`, and open the address it gives you in the browser.

If you've done "What Node.js does in a front-end project", you know that some things exist on only one side, such as `document` and `process`. This time you're looking at something else: code that's on both sides, and lives a different life on each.

### Quick checks

1. (Step 1) There's a `let count = 0` inside the function that handles requests. Two people visit. Do they share it?
2. (Step 2) Refresh the page. Which side's number goes back to the start? And if you restart the server?
3. (Step 3) You run the file from the folder above it. `import './counter.js'` still works, and `readFileSync('counter.js')` can't find it. Why?

### Goals

- Say whether a number is kept in one person's browser, or on the server that everyone shares.
- Decide which side something belongs on, and give a reason.

### Leave out

How to write a server, which comes in later topics; databases; and how Node.js looks after many people at once, which is the next topic.

### References

<https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser>
<https://nodejs.org/docs/latest-v24.x/api/esm.html#importmetaurl>
<https://nodejs.org/docs/latest-v24.x/api/fs.html#file-paths>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open two browser windows, both on this page. Guess first, then click both buttons once in each window | The top line is 1 in both. The bottom line is 1 in one and 2 in the other. You can say how many copies of `count` there are altogether |
| 2 | Guess first, then try: refresh the first window and click both buttons once. Stop the server, run it again, and click the bottom one once more | A small table: for a refresh and for a restart, which side's number starts again |
| 3 | Stop the server, type `cd ..`, then run `node signup-api/two-places.js` and open the page. Follow the error and fix it | You've seen `ENOENT`. Once it's fixed the page opens whichever folder you run it from |

### Tutor notes and answer key (for the AI only)

**Step 1**

Both buttons call the same `add`, from the same file. Have me write down a guess for all four numbers before I click. Every time a browser opens the page, it takes `counter.js` home and runs a copy of its own. The server has only one program running, and whoever comes gets the same `count`.

If I'm stuck: when you click the top button, is a request sent? Watch with Network open. Who works out the bottom number and sends it back? Are the two windows asking the same server?

Ask before moving on: Somebody wrote `let currentUser` outside everything in the server's file, to remember who's signed in now. Lin and Zhou use it at the same time. What happens?

Listen for: Whoever comes later covers up the first, and Lin may see Zhou's things. What belongs to one person can't go in a variable that everybody shares.

**Step 2**

Both sides keep it in memory. They just come to an end at different times. Close the page or refresh it, and that copy's gone. The server stays running, so its copy can last a long time, but restart it and that's gone too. To really keep something, it has to be written to a file or a database.

If I'm stuck: after a refresh, did the browser run `counter.js` all over again? While you were refreshing, did the server ever stop? After a restart, see what the bottom number starts from.

Ask before moving on: The list of sign-ups is kept only in a variable on the server. It's been fine all along. On what day does it go wrong?

Listen for: When it's restarted, when the code's updated, or when the program stops by itself. Then the list is empty.

**Step 3**

Not a word of the code has changed, only where the command was typed. Read first what the error says it's looking for. In the browser `'/counter.js'` is a web address. In Node.js the `'counter.js'` given to `readFileSync` is a file on the computer, looked for from the folder where you typed the command. `import './counter.js'` is different. It looks beside the file that sentence is written in, so it didn't go wrong.

If I haven't used it, show me how it's written first: `new URL('./photo.png', import.meta.url)` means "the photo.png beside this file", and you can hand it straight to `readFileSync`.

If I'm stuck: `ENOENT` means there's no such file. Which folder are you in now? Type `pwd`. The only thing to change is what's in the brackets of `readFileSync`.

Ask before moving on: The server can read files on the computer. Why can't code in the browser read whatever it likes?

Listen for: A browser runs code from other people's sites, and if it could read anything, they could go through your computer. A server runs what you put there yourself. It can do more, so you have to be more careful what other people get it to read.

**Watch for**

I changed `counter.js`, and after a refresh the browser has the new one while the server still has the old one. The server has to be stopped and run again. Trying it by double-clicking a page file. This page has to be sent by the server, so open it at `http://localhost:3000`. Thinking that two windows means two servers.

### Quick check answers (for the AI only)

1. No. A new one's made every time a request comes in. Only what's outside everything is shared.
2. Refresh, and the browser's starts again. Restart, and the server's does. Each program keeps its own.
3. `import` starts from where the code file is. `readFileSync` starts from the folder you typed the command in.

### Explain it back

1. Which side does each of these belong on: the words you're typing, how many places are left, how far down the page you've scrolled, the database password? Give reasons.
2. Why is a global variable on the server risky for user data?

For the AI only: The typing and the scrolling belong to one person, so they go in the browser. Everybody has to see the same number of places, so that's on the server. So is the password, because sending it to the browser is the same as making it public. One Node.js process serves everyone, so all requests share that variable. One user's data can overwrite or show up in another user's request.

### Next

The event loop: why one slow calculation blocks everyone
