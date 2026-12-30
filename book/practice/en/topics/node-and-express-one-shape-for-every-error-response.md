---
name: One shape for every error response
line: One site says “something’s wrong” in four different ways, and one of them gives away where its own folders are.
need: Having written routes and middleware with Express, and knowing 404 and 500
time: 45 min
out: One place that looks after every error, so the front end only has to know one shape
where: signup-api
checked: 2026-12-27
---
## Explanation

There are three ticket machines at the station, and they’re broken in three different ways.

One has “broken” on it, handwritten. One’s little screen is flashing E-07. On the last, whoever came to repair it has stuck up the whole job sheet: which cupboard the parts are in, the code for the lock, and their own mobile number.

All you wanted to know is whether to buy your ticket at the window.

### Three notes, read three ways

When an API goes wrong, it’s often different from place to place too. You don’t notice while you’re writing it, and the people who use it have to get to know each one. Save this as `three-notes.mjs`:

```js
const notes = [
  { message: 'broken' },
  { ok: false, reason: 'E-07' },
  '<h1>Job sheet</h1>',
];

for (const note of notes) {
  console.log(note.message ?? note.reason ?? 'cannot read this one');
}
```

It prints:

```text
broken
E-07
cannot read this one
```

The day the fourth machine goes in, there’s a fourth way, and that line has to get longer again.

### One printed sign

Later on the station had a sign printed, and used it on all three:

```text
{ "error": "Out of order. Please use the ticket window", "code": "machine_repair" }
```

The two things on it are for two kinds of reader.

`error` is for people. Today it says “Please use the ticket window”. Tomorrow someone thinks that’s a bit stiff, and changes it to “The window’s open, come and say hello”. Either’s fine.

`code` is for programs. When the front end sees `machine_repair`, it draws a little arrow to the window. It shouldn’t go by the sentence, or you change one word and the arrow’s gone. So once that word’s settled, leave it alone.

The status code still has to be right. It’s the broadest layer. 404 is there’s no such thing, 409 is it clashed with something, 500 is it’s broken at my end. `code` comes under that, and says it more exactly.

### Some things don’t belong on the front of the machine

The third machine told you the most, and it’s also the worst.

When code goes wrong, what the error object has on it is exactly that kind of job sheet:

```js
const machine = { platform: 3 };
try {
  machine.slot.open();
} catch (error) {
  console.log(error.message);
  console.log(error.stack.split('\n').length > 1);
}
```

It prints:

```text
Cannot read properties of undefined (reading 'open')
true
```

The first line’s about something in your code, and no use to a passenger. `stack` is longer. Line after line, it says which folder the files are in and which line it was. To the person repairing the machine that’s treasure. To the person who’d like to pick the lock it is too.

So when something breaks once, write two notes. The one on the front only says what to do. The job sheet’s put away, in your own log.

### First, whose business is it?

What goes on the front depends on who can solve it:

| | The passenger can fix it | Only the station can |
|---|---|---|
| For example | Typed in a station that isn’t there, put in a foreign coin | The cable’s cut, the screen’s dead |
| Status code | Starts with 4 | Starts with 5 |
| On the front | What exactly is wrong, and how to put it right | “Something went wrong. Please try again later” |
| The job sheet | No need to bother anybody | Write it all down, and call someone to look |

For the kind on the left, the plainer the better. Just write “Australian coins only”, and people take the odd one back and find another.

For the kind on the right, never pretend it’s the left. If the screen’s dead, you can’t blame the passenger’s eyes.

### One person puts up the signs

You’ve got the rule now. But if every route has to put up its own, in two months there’ll be three kinds again.

In Express you can keep one place that does nothing but take what’s gone wrong. All the route has to do is call out, “Something’s wrong here”, and throw the error. What’s thrown on the spot, and what nobody caught in an `async` route, Express 5 sends to that one place, and the sign gets written there. What goes wrong a little later inside a `setTimeout`, it can’t catch. In there you have to `try` yourself, and when you’ve caught it, pass it on with `next(error)`. How does Express recognise this place? There’s a small trick to it, and in the exercise you’ll do some counting.

### The person with the signs can slip up too

| What you see | Most likely |
|---|---|
| It went wrong, and the status code’s 200 | The sign was written and the number wasn’t changed. The front end thinks it worked. |
| Every error’s a 500 | The passenger’s mistakes and your own haven’t been told apart. |
| A user sends a screenshot, and there’s nothing in the log | It’s right to be vague on the outside. Be vague on the inside too, and there’s no helping you. |
| The signs all match, and the trouble’s still there | The sign only looks after saying it well. Somebody still has to go and join up the cable. |

## Topic · One shape for every error response

### Before we start

1. When an API goes wrong, which two things does the front end most want to learn from the answer?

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

Open the folder in VS Code and make a new `errors.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', teacher: { name: 'Ms Lin' } },
  { id: 2, name: 'Maths' },
];
const signups = [];

const app = express();
app.use(express.json());

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  if (!course) {
    res.status(404).json({ message: 'Not found' });
    return;
  }
  res.json(course);
});

app.get('/courses/:id/teacher', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  res.json({ teacher: course.teacher.name });
});

app.post('/signups', (req, res) => {
  if (!req.body?.name) {
    res.status(400).json({ ok: false, reason: 'Name cannot be empty' });
    return;
  }
  signups.push({ name: req.body.name });
  res.status(201).json({ message: "You're signed up" });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/courses/1');
});
```

Run `node --watch errors.js`. When you change something and save, it runs again by itself. Open another terminal for `curl -i`.

### Quick checks

1. (Step 2) How does Express recognise that a middleware is the one for taking errors?
2. (Step 2) There's no such address. Does that go to the place that takes errors?
3. (Step 4) Somebody asks for course 99, and there isn't one. Can you tell them that, or do you have to be vague?

### Goals

- Have every answer about an error grow into one shape, written in one place.
- Tell "a mistake the other side can put right" from "my own mistake", and give away no details about the second.

### Leave out

How to write error messages that are easy to understand, sending errors to a monitoring service, and writing logs, which a later topic covers.

### References

<https://expressjs.com/en/guide/error-handling.html>
<https://expressjs.com/en/guide/migrating-5.html>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Set off five errors: an address that isn't there, `/abc`; a course that isn't there, `/courses/9`; signing up with no name; broken JSON; and asking for the Maths teacher, `/courses/2/teacher` | A table with five rows: the status code, whether it's JSON or a web page, and which item the sentence is in. You can point to the ones that gave away a folder on your computer |
| 2 | Decide on one shape, and add two pieces at the very bottom that use it: one for addresses that aren't there, and one middleware that only takes errors. The shape is `{ "error": "words for people", "code": "a word for programs" }` | `/abc` is 404 and `/courses/2/teacher` is 500. Both have this shape, and neither is a web page any more |
| 3 | Write an error of your own, `HttpError`, that carries a status code and a `code`. The routes stop putting answers together themselves, and `throw` when something's wrong | The course that isn't there and the missing name have the same shape now too. There's no `res.status(4` to be found in the routes |
| 4 | Recognise the broken JSON and answer 400. For what you didn't expect, the real error stays only in the terminal | Try all five again. The status codes are the same as in step 1, and there's only one shape. The sentence for 500 says nothing about the code, and in the terminal you can see `TypeError` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Set off one at a time and copy it down, without changing anything yet. Broken JSON can be handed in like this: `curl -i -H 'Content-Type: application/json' -d '{"name":"Lin",}' http://localhost:3000/signups`. For no name, change the content to `{}`. When nobody takes an error, Express sends back a web page of its own, with where it went wrong written on it. That's handy while you're practising, and once it's online it's telling people where your code lives. Only with `NODE_ENV=production` set does it say no more than `Internal Server Error`.

If I'm stuck: look at the `Content-Type` line. Some of the explanations are in `message`. Where are the others? Look for a very long path with your folder in it.

Ask before moving on: The front end wants to show what went wrong. How many ways of finding out does it have to write now?

Listen for: Four: read `message`, read `reason`, and find some way round each of the two web pages. Every new route may bring one more.

**Step 2**

`error` is for people, and its words can change later. `code` is for programs, and once it's settled it stays.

If I haven't used it, show me how it's written first: `app.use((error, req, res, next) => { … })`.

Express goes by the number of parameters. Only one with four is for taking errors, and leaving out even `next` won't do. Both it and the piece for addresses that aren't there go below all the routes.

If I'm stuck: an address that isn't there doesn't count as an error being thrown, so you have to write an `app.use` for it yourself, with only two parameters. Put the one that takes errors last, and have it answer 500 to everything for now. Still a web page? Count the parameters.

Ask before moving on: Why at the very bottom?

Listen for: It goes from top to bottom. Only when nobody above has claimed it is it an address that isn't there. An error thrown in a route also looks downwards for someone to take it.

**Step 3**

The route only says "something's wrong here", and leaves how to answer to that one place at the bottom.

If I haven't written one, show me another example first:

```js
class BookError extends Error {
  constructor(page, message) {
    super(message);
    this.page = page;
  }
}
```

If I'm stuck: it has to carry three things, the status code, the `code` and the sentence. In the place that takes errors, recognise it with `error instanceof HttpError`. The piece for addresses that aren't there can be changed to a `throw` too.

Ask before moving on: Why don't you need a `return` after `throw` any more?

Listen for: Once it's thrown, the function's finished, and what's below doesn't run.

One more thing: Express 5 also catches a `throw` in an `async` route. Express 4 doesn't, and that's why old guides have `next(error)` everywhere.

**Step 4**

The two that are left weren't thrown by you. One is the other side handing in something broken, and the other is your own code being broken. The error that `express.json()` throws has a `status` of its own, one that starts with 4 such as 400 or 413. Treat everything else as your own mistake: print all of it in the terminal, and on the outside say only "Something went wrong on the server. Please try again later".

If I'm stuck: print `error.status` first and see what it is for each of the two. There are three branches: your own `HttpError`, the ones that start with 4, and the rest. Print `req.method` and `req.url` with it.

For checking: it's best to look at `res.headersSent` at the start. If the answer's already begun, hand it to `next(error)` and don't answer a second time.

Ask before moving on: Maths hasn't got a teacher. What is it that really needs fixing this time?

Listen for: That line in the route. The one shape only says it politely. The mistake's still there, and "no teacher yet" has to be dealt with.

**Watch for**

Answering 200 when something went wrong, with only `ok: false` in the content. Then `fetch`'s `response.ok` can't show it. Wrapping every route in a `try…catch`, and each one that catches something answers in its own way, which is the same as having no rule. The front end going by the English sentence to tell which error it is. Go by `code`.

### Quick check answers (for the AI only)

1. It has four parameters, with the error first. Leave one out, even one you don't use, and Express takes it for an ordinary one.
2. No. Nothing went wrong, it's only that no route answered. Write one more below all the routes that answers 404.
3. Tell them plainly, with a 404. They can put that right themselves. Be vague about the errors you didn't expect, because those may mention your code, files or database.

### Explain it back

1. A workmate on the front end asks, "When something goes wrong from now on, which item do I look at?" What do you say?
2. Why shouldn't you send error.stack to the client?

For the AI only: See first whether the status code starts with 4 or 5. To show something, use `error`. To do different things in different cases, look at `code`. The stack can reveal file paths and how the code works. I log the full error on the server and send a short, general message.

### Next

A back end in TypeScript
