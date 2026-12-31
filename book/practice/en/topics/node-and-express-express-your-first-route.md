---
name: Express: your first route
line: The server’s running, the list’s there, and the page just keeps loading.
need: Writing functions, and understanding one request and response
time: 35 min
out: A few routes you wrote yourself, and a server that says so when it can’t start
where: signup-api
checked: 2026-12-27
---
## Explanation

You’re at the entrance to a friend’s block of flats, in front of a panel of buttons. Press 302 and it rings in 302, and nobody else hears it.

Up in the flat your friend shouts, “Coming!”

You’re downstairs, and you didn’t hear a word. Your friend forgot to pick up the handset.

### A panel of buttons, with a home behind each

When you write a server with the built-in `http`, everybody presses the same bell. When someone comes, you have to ask one thing after another. Who are you looking for? Are you dropping something off or picking it up? As the addresses grow, the `if`s form a long queue.

Express puts the panel of buttons in for you. All you say is, when this one’s pressed, call that person:

```js not-run
app.get('/302', (req, res) => {
  res.send('Coming!');
});
```

That’s called a route. It has three parts: how it was pressed (`get`), which one was pressed (`/302`), and who answers when it rings (the function at the end).

### Take the panel apart

There’s nothing magical inside. It’s a list, and it goes down the list from the top. Build a small one from what comes with Node.js, and save it as `bell.mjs`:

```js
import http from 'node:http';

const bells = [];
function on(method, path, answer) {
  bells.push({ method, path, answer });
}

on('GET', '/302', (req, res) => res.end('Coming!'));
on('POST', '/302', (req, res) => res.end('Leave it at the door'));
on('GET', '/501', (req, res) => res.end('Who is it?'));

const door = http.createServer((req, res) => {
  const bell = bells.find(
    (b) => b.method === req.method && b.path === req.url,
  );
  if (bell) return bell.answer(req, res);
  res.statusCode = 404;
  res.end('No such flat');
});
await new Promise((ok) => {
  door.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${door.address().port}`;
async function press(method, path) {
  const reply = await fetch(url + path, { method });
  console.log(method, path, reply.status, await reply.text());
}
await press('GET', '/302');
await press('POST', '/302');
await press('GET', '/303');
door.close();
```

It prints:

```text
GET /302 200 Coming!
POST /302 200 Leave it at the door
GET /303 404 No such flat
```

It’s the same flat, but a visitor and somebody with a parcel don’t get the same answer. The same address with a different method counts as two routes.

Nobody ever put `/303` on the list. It goes all the way down, finds nothing, and only then is it the turn of the 404 at the end. With Express, you don’t have to write that one. It’ll answer it for you.

The real Express is far more thorough, but the bones of it are this list. And the list has an order. Keep that in mind, because the exercise will trip you up with it.

### To answer the door, speak into the handset

The function up in the flat is given two things. `req` is what the person who pressed said, and `res` is the handset.

When the function’s called, all it means is that the bell rang. For the other side to hear anything, the words have to go out through `res`. `res.send('…')` sends some text, `res.json({ … })` sends some JSON, and `res.status(404)` settles the number first, and then you go on talking.

Anything that doesn’t go through the handset, however loud you shout it in the flat, they’re still waiting downstairs. They’ve no way of knowing that you heard.

You can answer only once each time. Hang up, then pick up the handset and say it again, and you get an error that the answer’s already been sent.

### Three things that can happen at the entrance

Each time you didn’t get in, but it isn’t the same thing, and it isn’t the same person you should go and see:

| At the entrance | On the computer | Go and check |
|---|---|---|
| The panel’s dark, there’s no power | `Connection refused` | Whether the server’s running, and whether the port’s right. |
| You press, and it says no such flat | 404 | Is the address spelt right, is the method right, has this route been written? |
| It rings, and nobody says anything | It just keeps loading | The number’s right and somebody’s home. Look at that function, and where its words go out. |

The third one’s the most tiring. There’s no error, the terminal’s perfectly quiet, and both sides think there’s nothing wrong with them.

## Topic · Express: your first route

### Before we start

1. You open a web page and it just keeps loading. It doesn't appear and it doesn't give an error. Where do you guess it's broken?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If it isn't installed there yet, run `npm install express` inside it. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `first-route.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const seats = { 'Saturday morning': 3, 'Sunday afternoon': 0 };

const app = express();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/seats', () => {
  return seats;
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', () => {
  console.log('Running: http://localhost:' + port + '/seats');
});
```

Run `node first-route.js` and leave it running, then open another terminal for `curl`. `'127.0.0.1'` means that only this computer can connect. All the exercises are written like that.

### Quick checks

1. (Step 1) A handler says `return seats`. Does the other side get it?
2. (Step 3) There are two `GET` routes for the same address, and each of them sends an answer. Which one does the visitor get?
3. (Step 4) The function in `app.listen` was called. Does that mean it really started?

### Goals

- Write a route with Express, and say where the method, the address and the answer are.
- Tell apart "it keeps loading", "404" and "it never started".

### Leave out

Numbers in addresses, reading what other people send in, middleware, and one shape for every error. Later topics cover them.

### References

<https://expressjs.com/en/starter/installing.html>
<https://expressjs.com/en/starter/hello-world.html>
<https://expressjs.com/en/guide/routing.html>
<https://expressjs.com/en/guide/migrating-5.html>
<https://nodejs.org/docs/latest-v24.x/api/cli.html#--watch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Use `curl -i` to ask for `/health` and `/abc`, then `curl -m 5` to ask for `/seats` | The first gets an answer. The second is 404. The third waits the full 5 seconds and gets nothing. You can say which thing it didn't do |
| 2 | Run it with `node --watch first-route.js` from now on. First get `/seats` to answer, then write a route of your own, `/times`, which gives only the names of the times | `/seats` is the two times and their places. `/times` is `["Saturday morning","Sunday afternoon"]`. You changed it and saved, and didn't restart anything by hand |
| 3 | Below `/seats` write another `/seats` that answers `{ message: 'Sign-ups are paused' }`. Guess first, then ask. Swap the two and ask again. Last, send one `DELETE /seats` | You can say who answered each time and why. `DELETE` is 404 and says `Cannot DELETE /seats`. The extra route's been deleted |
| 4 | Stop `--watch` first. Run `node first-route.js` in both terminals and see what the second one says. Then change it until it tells the truth | Before the change, the second says "Running" and goes straight back to waiting for you to type. After it, the second gives `EADDRINUSE` and doesn't say "Running" |

### Tutor notes and answer key (for the AI only)

**Step 1**

`app.get('/health', …)` is a route: whoever comes and asks for `/health` with `GET`, call the function after it. `-m 5` means wait 5 seconds at most. An answer has to go through `res`. `req` is their request, and `res` is what's to be written back. `return` only hands the thing to Express, which called it. Express won't send it off for you, so the other side goes on waiting.

If I'm stuck: of the three, which is "the server isn't running" and which is "nobody answered"? Compare the functions of the two routes. Which few characters differ? In `/health`, which line is it that sends the words out?

Ask before moving on: You never wrote `/abc`. Who answered with that 404?

Listen for: Express. When none of the routes match, it answers 404 by itself, and what it sends is a small web page. To make it look the way you want, see the topic on one shape for every error.

**Step 2**

`--watch` keeps an eye on the file and runs it again whenever you save. One line of `res.json(…)` does three things: writes the `Content-Type`, turns it into JSON, and sends it off. For `/times`, only say what's wanted, and don't give the code.

If I'm stuck: write `req, res` in the function for `/seats` first. For `/times`, write a new one like `/seats`. To take only the names on the left from an object, use `Object.keys`.

Ask before moving on: What if there are two `res.json` lines in one request?

Listen for: The second gives `Cannot set headers after they are sent to the client`. One request can be answered only once.

**Step 3**

Guess first, write it down, then try. Express looks from the top down, and the first one that matches both method and address answers. Once it's answered, the ones below don't get a chance.

If I'm stuck: of the two `/seats`, which is on top? Swap them and ask again. There's only an `app.get`, and what comes is `DELETE`. Does that match?

If I've done "Write a server with the built-in http module", add this: that time, when the address was there and the method was wrong, you answered 405. Express doesn't make the difference for you. To it there's simply no such route, and it answers 404. If you want to be more exact, you have to add it yourself.

Ask before moving on: You've added a new route, and however you ask, you get the old answer. What do you look at first?

Listen for: Whether there's already one above that takes it. Then whether the file's been saved, and whether `--watch` ran it again.

One more thing: when an error's thrown in a route, Express catches it and answers 500, and the server doesn't stop. From Express 5 on, that goes for errors in `async` functions too, so most of the `next(err)` you see all over old guides isn't needed any more.

**Step 4**

A port can be used by only one program at a time. See first what the second one says, then see whether it's still there. In Express 5, the function in `listen` gets called even when it didn't start, with the error handed to it as the first argument. If you don't look at that argument, it'll print "Running" all the same.

If I'm stuck: can you type a command in the second terminal now? Give that function a parameter, `error`. If there's an `error`, `throw error`, written before the print.

Ask before moving on: When the second one said "Running", asking with `curl` did get an answer. From whom?

Listen for: The first one. So when you change the code and "nothing happens", it may also be that the old one's still running.

**Watch for**

`Cannot find package 'express'`: it isn't installed, or this isn't being run in `signup-api`. `require is not defined in ES module scope`: a `require` has got in, so change it to `import`. Writing `app.get('*', …)` from an Express 4 guide, which gives an error as soon as it runs. In 5 the star has to have a name, and the way addresses are written has changed too, so go by the official page.

### Quick check answers (for the AI only)

1. No, and it goes on waiting. Send it with something like `res.json(seats)`.
2. The one written higher up. It answers, and the other never gets a turn.
3. Not for certain. Express 5 calls it when starting has failed as well, so look at the `error` it's given.

### Explain it back

1. You could write this with the built-in `http` as well. Which jobs does Express save you?
2. A route never finishes loading. What would you check first?

For the AI only: Finding the function to call by method and address, answering 404 for addresses that aren't there, turning things into JSON and writing the headers, and answering 500 when something goes wrong without the server stopping. I'd check whether the handler actually sends a response, for example with res.json. If it only returns a value, the client keeps waiting.

### Next

Express: path and query parameters
