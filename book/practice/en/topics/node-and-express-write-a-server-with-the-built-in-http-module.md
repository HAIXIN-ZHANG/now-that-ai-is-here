---
name: Write a server with the built-in http module
line: You’d only just opened the browser, and the server stopped by itself.
need: Writing functions and objects, and understanding one request and response
time: 40 min
out: A small back end of about 30 lines that doesn’t stop when someone gets the address wrong
where: signup-api
checked: 2026-12-27
---
## Explanation

It’s one in the morning, somebody at home has a fever, and you’ve driven to the servo. The doors are locked. There’s just a little window at the side, with a button next to it.

You press the button and say what you want. The person inside listens, goes and gets it, or says there isn’t any, and shuts the window.

You don’t go in, and you can’t see the shelves.

### A little window, a few words

A server is a little window like that. Somebody passes a sentence in, an answer comes out, and that’s the whole trip.

Node.js comes with `node:http`, so there’s nothing to install. Save this as `window.mjs`:

```js
import http from 'node:http';

const shelf = {
  '/paracetamol': 'Paracetamol, one packet',
  '/bandaids': 'Band-Aids, box of ten',
};

const night = http.createServer((req, res) => {
  console.log('someone pressed:', req.method, req.url);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(shelf[req.url] ?? 'We have none of those');
});
await new Promise((ok) => {
  night.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${night.address().port}`;
for (const want of ['/paracetamol', '/umbrella']) {
  const reply = await fetch(url + want);
  console.log(reply.status, await reply.text());
}
night.close();
```

It prints:

```text
someone pressed: GET /paracetamol
200 Paracetamol, one packet
someone pressed: GET /umbrella
200 We have none of those
```

Normally the two sides of the window are two computers. Here they’re in one file, to save opening two terminals.

### The person inside has two things in hand

Each time the button’s pressed, the function in `createServer` is called once, and it’s given two things:

- **`req`** is what the person outside said. `req.method` is what they came to do, and `GET` means they came to get something. `req.url` is what they want.
- **`res`** is the hand you put out through the window. `setHeader` writes a line of explanation on the bag. `end` hands the bag over and shuts the window.

Don’t forget `end`. If you’ve got the packet in your hand and you’re standing by the shelf thinking about something else, the person outside just goes on standing there, with no idea whether to leave or wait.

The `Content-Type` line tells the other side that this is plain text, to be read as UTF-8. Without it a browser sometimes guesses wrong, and the é in café turns into two odd marks.

### Say no in a way that sounds like no

Look back at those two numbers. They’re both 200.

200 means it’s done. But nobody got an umbrella. The mouth said “none of those”, and the hand gave a thumbs up. A person understands the sentence. If it’s a program that’s come, it only looks at the number, and it goes off quite happily with “We have none of those” as if that were what it came for.

Change it like this:

```js not-run
const found = shelf[req.url];
res.statusCode = found ? 200 : 404;
res.end(found ?? 'We have none of those');
```

Run it again and the second one is `404 We have none of those`. The number’s for programs, and the words after it are for people. Both have to be right.

There’s another kind. You do have the thing, but the person at the window says “I want to return this”. That isn’t a 404 either. You’ll meet it in the exercise.

### Should the window stay open?

The example ends with `night.close()`, so when the program’s run through, it’s over.

A real server doesn’t have that line. When you run it, the terminal stops there and won’t let you type the next command. That’s right. It’s waiting for someone to press the button. When you knock off, press Ctrl and C.

The first number in `listen` is the door number, called the port. A 0 asks the computer to pick any that’s free, which is handy when you’re trying things out. When you’re open for business you have to fix one, such as 3000, or nobody can find you.

The second, `127.0.0.1`, says that this window’s inside the house, and only this computer can press the button. All the exercises are written like that.

### You press, and nobody comes

| What you see | Most likely |
|---|---|
| `ECONNREFUSED` | There’s no window at that number. The server isn’t running, or the port’s wrong. |
| `EADDRINUSE` | Somebody’s already at that number. Choose another, and don’t go and close a program you don’t know. |
| It just keeps loading | The window’s there and the bell rang, and somebody inside forgot `end`. |
| You’ve changed the code and the answer’s still the old one | It’s still the same person at the window. Stop it and run it again. |

## Topic · Write a server with the built-in http module

### Before we start

1. Someone types a wrong address on your site. Should other people still be able to open it?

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

Open the folder in VS Code and make a new `server.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name, such as `server-2.js`:

```js
import { createServer } from 'node:http';

const seats = { 'Saturday morning': 3, 'Sunday afternoon': 0 };

const pages = {
  '/health': () => ({ ok: true }),
  '/seats': () => seats,
};

const server = createServer((request, response) => {
  const answer = pages[request.url]();
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(answer) + '\n');
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('Running: http://localhost:' + port + '/seats'));
```

Run `node server.js` and leave it running, then open another terminal for `curl`. To stop it, press Ctrl and C. When you change the code, you have to stop it and run it again.

`/seats` is for looking up places. `/health` asks it "are you still alive?", and is there for the programs that look after servers.

### Quick checks

1. (Step 1) While a request's being handled an error's thrown, and nobody catches it. What happens?
2. (Step 2) A monitor asks for `/health` every minute. Your program has nothing at that address and doesn't set a status code either. What does the monitor think?
3. (Step 3) Does `request.url` include the part after the question mark?
4. (Step 4) The program itself has gone wrong. How much should you tell the person who came?

### Goals

- Use what comes with Node.js to give different answers by method and path.
- Have a request that goes wrong spoil only itself.

### Leave out

Reading what other people send in, writing it with Express, which is the next topic, and putting it online.

### References

<https://nodejs.org/learn/http/anatomy-of-an-http-transaction>
<https://nodejs.org/docs/latest-v24.x/api/http.html>
<https://nodejs.org/docs/latest-v24.x/api/process.html#event-uncaughtexception>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open `/seats` in the browser, then look back at the terminal. If it's stopped, run it again, and use `curl -i` to ask for `/seats`, `/abc` and `/seats` in that order | Of the two times you asked for `/seats`, one had places and one couldn't connect. You can point to the line that went wrong, and say why one person's typing mistake keeps the others out |
| 2 | For an address it doesn't know, answer 404 and `{"error":"No such address"}` | You've asked for `/abc` and seen 404. Ask for `/seats` again and it's still 200 with both times |
| 3 | Before changing anything, send one `DELETE /seats`, then ask for `/seats?from=poster`, and note what each answered. Then have it accept only `GET`, and not mind what's after the question mark | Before, 200 and 404. After, `DELETE` is 405 with `Allow: GET` in the headers, the one with the question mark is 200, and `/abc` is still 404 |
| 4 | Write `() => seats` wrongly on purpose as `() => seat` and ask once. Then add a `try…catch` and ask again in the same way | Before it was added the server stopped. After, `/seats` is 500, `/health` is still 200, and the real error's only in the terminal. At the end you put the letter back |

### Tutor notes and answer key (for the AI only)

**Step 1**

Open it first, then look at the terminal. `pages` is a table, with addresses on the left and how to answer on the right. A server is one program that stays running, and it alone takes everybody's requests. If an error's thrown while handling one and nobody catches it, the whole program ends, and of course those who come later can't connect.

If opening it in the browser stopped it, that's because the browser also went and asked for the site's little icon, `/favicon.ico`. Some browsers don't ask, or asked long ago, so it's fine if it didn't stop. You'll certainly see it with the `curl` ones.

If I'm stuck: in the terminal, where does the little arrow on the line above `TypeError` point? Is `/abc` in the table? What came out of the table is `undefined`, and there's a pair of brackets after it.

Ask before moving on: Right now only people on this computer can connect. Which few characters decide that?

Listen for: The `'127.0.0.1'` in `listen`, which means it only listens to this computer. You'd take it out when you put it on a rented machine and want others to connect, and then you also have to look after who's allowed in.

**Step 2**

Ask first whether it's in the table, and only call it if it is. If you don't write `statusCode` it's 200, which is telling people "it's done". The status code and the headers have to be written before `end`.

If I'm stuck: leave out the brackets first: `const page = pages[request.url];`. When there's no `page`, write 404, answer with a sentence, then `return`. Writing the header, turning it into JSON and ending are written twice now, so you can fold the three lines into one `send(response, status, data)`.

Ask before moving on: What if you leave out that `return`?

Listen for: After answering 404 it carries on, goes and calls something that isn't there, and the server still stops.

**Step 3**

Don't change the code yet, and write down both answers. To send `DELETE`, it's `curl -i -X DELETE address`. The method's in `request.method`. The code doesn't look at it, so whoever comes is treated as "just looking", and `DELETE` is told it worked, when nothing was deleted. `request.url` is the whole thing, with what's after the question mark in it too.

If I'm stuck: when there's a question mark in the address, put the whole thing after `curl` in single quotes, or some terminals will take it to mean something else. Split it with `split('?')` and take the first part. See first whether there's such an address, and if not it's 404. If there is and the method isn't `GET`, write 405, then use `setHeader` to add `Allow: GET`, which tells them what they can use.

Ask before moving on: What's the harm in `DELETE /seats` answering 200?

Listen for: They think it's been deleted and won't come back to look. You can't say you've done something you haven't.

**Step 4**

Even when every address is right, there'll be code that's wrong. This step leaves a way out for your own mistakes. When you've caught it, do two things. The real error stays in the terminal with `console.error`, for you to read. All that goes outside is 500 and "Something went wrong on the server".

If I'm stuck: put only the line that calls `page()` and answers inside `try`. In `catch`, print first, then use `send` to answer 500. Print `request.method` and `request.url` with it, or you won't know who set it off.

Ask before moving on: Why not send `error.message` straight back?

Listen for: There may be file names in it, or what the database looks like. It doesn't help users, and it does help someone who wants to make trouble.

One more thing: not stopping doesn't mean it isn't broken. If there's an error in the terminal, you still have to go and fix it.

**Watch for**

`EADDRINUSE`: someone's already using 3000, most likely the last one you didn't stop. Stop it, or change to another with `PORT=3001 node server.js`. `require is not defined in ES module scope`: a `require` has got in, so change it to `import`. I changed it and nothing happened: it wasn't stopped and run again. When the handler becomes `async` one day, this `try…catch` needs an `await` with it to catch anything.

### Quick check answers (for the AI only)

1. The whole program stops, and nobody can connect.
2. That all's well, because if you don't set one it's 200. An address you don't know should answer 404.
3. Yes. You have to split it off yourself.
4. Only that something went wrong, with a 500. The details stay in your own log.

### Explain it back

1. The addresses go from two to twenty. Where does this code get messy first?
2. Why did one bad request take the whole server down?

For the AI only: Each address has to be split by method too, and some will have a number in them, like "course 3", so a simple table isn't enough. That's what tools like Express are for. The handler threw an error and nothing caught it, so the Node.js process exited. Now I check the route first and return a 500 if something fails.

### Next

Express: your first route
