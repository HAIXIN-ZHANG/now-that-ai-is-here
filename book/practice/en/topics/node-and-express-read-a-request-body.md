---
name: Read a request body
line: Lin’s name was definitely sent, and the server says it got nothing.
need: Having written routes with Express, and knowing POST and `Content-Type`
time: 35 min
out: An API that can take a sign-up, and says so clearly when it can’t understand one
where: signup-api
checked: 2026-12-27
---
## Explanation

Nan never says everything in one voice message.

“Come for tea tomorrow.” Ding. “It’s going to rain, so bring an—” Ding. “—umbrella. I’ve already got the fish.”

Anyone who left the house after the second one wouldn’t know what to bring.

### Things come in pieces

When people send you something with `POST`, the content’s in the back half of the request, and it’s called the request body. The lines at the front, the method, the address, the explanations, arrive all at once. The body may be very long, and it comes piece by piece. Somebody on the server has to stay there and collect all of it.

Save this as `nan.mjs`. The second half plays Nan. It says something, stops for a moment, and says something more:

```js
import http from 'node:http';
import { setTimeout as pause } from 'node:timers/promises';

const phone = http.createServer(async (req, res) => {
  const parts = [];
  for await (const part of req) {
    console.log('ding,', part.length, 'bytes');
    parts.push(part);
  }
  console.log(Buffer.concat(parts).toString());
  res.end('heard it all');
});
await new Promise((ok) => {
  phone.listen(0, '127.0.0.1', ok);
});

const { port } = phone.address();
const call = http.request({ port, host: '127.0.0.1', method: 'POST' });
call.write('Come for tea tomorrow, ');
await pause(100);
call.write('bring an umbrella, ');
await pause(100);
call.end('I have the fish.');
call.on('response', (reply) => {
  reply.resume();
  phone.close();
});
```

It prints:

```text
ding, 23 bytes
ding, 19 bytes
ding, 16 bytes
Come for tea tomorrow, bring an umbrella, I have the fish.
```

`for await` is the one that stays there, collecting each piece as it comes until she’s finished.

There are three pieces here because it stopped twice on purpose. Normally, how many there are and where it breaks depends on the road, and you don’t get a say. Short things often arrive in one piece, so a lot of people write their code without ever thinking that it might break.

### Broken in the middle of a letter

Why save it all up first, and only turn it into words at the end? Because when it breaks, it doesn’t care whether a letter was finished. Save this as `cut.mjs`:

```js
const whole = Buffer.from('Zoë is coming');
const first = whole.subarray(0, 3);
const second = whole.subarray(3);

console.log(first.toString() + second.toString());
console.log(Buffer.concat([first, second]).toString());
```

It prints:

```text
Zo�� is coming
Zoë is coming
```

A plain English letter takes up one byte, and `ë` takes two. This cut goes right between them. Each half’s read out by itself, and neither can be read. Join them first, then read, and it’s fine.

When the odd name or emoji on a site has turned into question marks in black diamonds, it’s mostly because something was cut somewhere and not joined up properly.

### All collected, and still only a string

You’ve listened to all of Nan’s messages, and in your head you sort them out: what time, what to bring, what’s to eat. The computer needs a step like that too.

Once the body’s all been collected, even if it says `{ "umbrella": 1 }`, it’s still only a string of text that looks a lot like an object. It has to go through `JSON.parse` before you can write `.umbrella` to get something out.

And how does it know to treat it as JSON, and not as a picture or a form? From the explanation, `Content-Type` in the request headers. That’s written by whoever sent it. If they wrote it wrong, or forgot, the one receiving doesn’t know how to open it.

### Express has somebody who listens to voice messages

Staying there, collecting it, reading the explanation, sorting it into an object: doing that again in every route is too much work. Express has one ready:

```js not-run
app.use(express.json());
```

With that in place, what’s been sorted out is waiting for you in `req.body`.

It doesn’t come by itself. You have to ask it. And it has its ways. If the explanation’s wrong it won’t touch it, if it’s too long it won’t listen, and if it makes no sense it’s sent back on the spot. In the exercise you’ll set off each of the three once, and see what each looks like from outside.

What if there were no limit? Think of Nan talking for eight hours without a break, and whether your phone could hold it.

### Hearing it all isn’t hearing it right

| What you see | Look here first |
|---|---|
| `req.body` is empty, and the other side says it was sent | Send it again with `curl -v`, and see what `Content-Type` it carries. |
| Plain letters are fine, and names like Zoë are sometimes garbled | Somebody’s reading it out piece by piece. Look for the `toString()` inside the loop that collects it. |
| `SyntaxError`, with `JSON` in the message | It was all collected and couldn’t be sorted out. One comma too many or single quotes will do it. |
| There’s no error, and something’s missing from what was saved | Being able to make an object of it doesn’t mean that everything in it is right. Checking the content is another matter. |

## Topic · Read a request body

### Before we start

1. The name you fill in when you sign up is sent with the request. Which part of the request do you think it's in?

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

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`lin.json`, what Lin is going to send. With it in a file you don't have to fight with quotes in the terminal:

```json
{ "courseId": 1, "name": "Lin" }
```

`body.js`:

```js
import express from 'express';

const signups = [];

const app = express();

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const { courseId, name } = req.body;
  const signup = { id: signups.length + 1, courseId, name };
  signups.push(signup);
  res.status(201).json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/signups');
});
```

Run `node --watch body.js`. When you change something and save, it runs again by itself. The list is only kept in memory, so it's empty after every restart. Open another terminal, go into the same folder, and sign up with this line:

`curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups`

`-d @lin.json` means send what's in this file. With that in it, it's a `POST`.

### Quick checks

1. (Step 1) In Express 5, what's `req.body` when nobody's read it?
2. (Step 2) Does `express.json()` go above the routes or below them?
3. (Step 3) The content is correct JSON, but `Content-Type` was forgotten. What happens?

### Goals

- Have Express turn the JSON that's been sent into an object.
- When you see `undefined`, 400 or 413, say where each one went wrong.

### Leave out

Checking whether the content's right, which the Zod topic covers, uploading files, and the format web forms use when they send things directly.

### References

<https://expressjs.com/en/5x/api/express/>
<https://expressjs.com/en/5x/api/request/>
<https://expressjs.com/en/guide/migrating-5.html>
<https://curl.se/docs/manpage.html>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/413>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign up with the line above, and look at the answer and the server's terminal. Print `req.body` first in the route | You've seen 500. You can say why `req.body` is `undefined` although the content did arrive |
| 2 | Add a line that has Express read the JSON first. Sign up again, and look at the list with `GET /signups` | The sign-up answers 201 with a number and Lin in it. The list has this one |
| 3 | Send it wrongly three times on purpose: without the `-H` part; with `lin.json` copied to `broken.json` and an extra comma before the last curly bracket; and one with 200,000 letters in it | A table with three rows: what each one gives, and whether it went wrong before your route or after |
| 4 | When it can't be understood, answer 400 yourself with a sentence that makes sense to the other side | Send it without `-H` again and it's 400, not 500 any more. A normal sign-up hasn't changed |

### Tutor notes and answer key (for the AI only)

**Step 1**

A request has three parts: the first line, the headers, and the content. The content part's called the request body, and that's where `-d` puts things. It arrives in small pieces, and somebody has to collect them and then turn the text into an object. Express doesn't do that unasked. If nobody's read it, `req.body` is `undefined`.

If I'm stuck: which line does the error say, and what is it trying to take `courseId` from? Put `console.log(req.body)` before that line. What `curl` sent isn't wrong. It's that nobody at this end has opened it.

Ask before moving on: Why is it 500 and not 400?

Listen for: The code itself went wrong and nobody caught it, so Express treats it as the server's fault.

**Step 2**

Express comes with something that opens JSON, `express.json()`, and there's no other package to install. Written as `app.use(express.json());`, it means that every request goes through it first and then looks for a route. So it has to go above the routes.

If I'm stuck: put it on the line after `const app = express();`. When you've saved, see whether it ran again. Is the list empty? If it's restarted, you have to sign up again.

Ask before moving on: Why does the server give out the number, and not let Lin fill it in?

Listen for: Everyone's signing up at the same time, and only the server knows what the next number is. One that people fill in themselves could also clash with somebody else's.

One more thing: old guides tell you to install `body-parser` separately. Express now has it built in.

**Step 3**

Get only one thing wrong at a time, and write down the status code and one key phrase. To make the file with 200,000 letters, use this line: `node -e "console.log(JSON.stringify({ name: 'x'.repeat(200000) }))" > big.json`.

Without `Content-Type` it can't tell that this is JSON, so it doesn't open it. `req.body` is `undefined` again, and the route's called all the same. Broken JSON is 400 and too big is 413, and both were stopped before they got into your route. By default it takes 100 KB at most.

If I'm stuck: in which of the three did the server's terminal print `req.body`? You didn't write the 400 and the 413. Who answered? Without `-H`, look with `curl -v` at what type it filled in by itself.

Ask before moving on: Why have a limit on the size?

Listen for: Otherwise somebody sends one of several GB, the server's memory fills up, and nobody else can use it.

**Step 4**

500 says "I'm broken", but this time it's the other side that didn't send it properly. Say so clearly, and they'll know what to change. Only say what's wanted, and don't give the code.

If I'm stuck: before taking `courseId`, see whether there's a `req.body`. If there isn't, answer 400, write a sentence about how to do it right, then `return`. Try all three again and see whether a normal one's been caught by mistake.

Ask before moving on: Somebody sends `{}`. What happens now?

Listen for: It's still accepted, and the list has one more with no name. Being readable doesn't mean the content's right. That's what the Zod topic looks after.

**Watch for**

`curl` says it can't open `lin.json`: it wasn't typed in `signup-api`. Trying all three mistakes together, so you can't tell which one did it. Putting a body in a `GET`. When you're looking something up, the conditions go in the address.

### Quick check answers (for the AI only)

1. `undefined`. Old guides for Express 4 often show `{}`, so yours may look different.
2. Above. It goes from top to bottom, and a route that comes first finds nothing in `req.body` yet.
3. `express.json()` leaves it alone, and `req.body` is `undefined`. It goes by the header, and doesn't guess from the content.

### Explain it back

1. The front end says, "I definitely sent it." The back end says, "I didn't get it." What do you ask each of them to look at first?
2. Why is req.body undefined?

For the AI only: The front end looks in Network at this request's content and `Content-Type`. The back end looks whether `express.json()` is there, and whether it's above the routes. Either express.json() isn't set up before the route, or the request didn't say its content type is application/json, so nothing parsed the body.

### Next

What middleware is
