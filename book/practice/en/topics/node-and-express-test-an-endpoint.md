---
name: Test an endpoint
line: There was only one place left, and two people were both told “You’re signed up”.
need: Having written routes with Express, and using `fetch` and `await`
time: 45 min
out: Three tests you can run again with one command, including the one for when it’s full
where: signup-api
checked: 2026-12-27
---
## Explanation

You’ve just moved in. There’s a smoke alarm on the ceiling with a little green light blinking away, and it’s a comforting thing to see.

In the middle there’s a small button marked “Test”. You fetch a chair, climb up, and hold it down.

Nothing.

### If it’s never gone off, you don’t know that it will

All the green light says is that it has power. Whether it works, you’d find out when there’s smoke, and nobody wants to wait for that. That’s what the button’s for.

Writing a test for an endpoint is fitting a button like that. When you’ve changed the code you press it, and in a few seconds it’s done. You don’t have to type `curl` line after line.

Make a small alarm. First find some empty ground:

```text
$ cd ~
$ mkdir smoke && cd smoke
$ pwd
/Users/lin/smoke
```

Go on if it ends in `smoke`. If it says `File exists`, choose another name and start again.

The alarm, `alarm.mjs`. How much smoke it smells is written in the address, and above the limit it goes off:

```js not-run
import http from 'node:http';

export function createAlarm(limit) {
  return http.createServer((req, res) => {
    const smoke = req.url.slice(1);
    res.end(smoke > limit ? 'BEEP' : 'quiet');
  });
}
```

All it does is make an alarm. It doesn’t open the door itself. Whoever wants to use it opens it, and that way a test can have a brand-new one every time.

### Light a fire for it

`alarm.test.mjs`, with two things in it. When there’s a fire it has to go off, and when there’s burnt toast it mustn’t:

```js not-run
import { equal } from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createAlarm } from './alarm.mjs';

async function smell(t, smoke) {
  const alarm = createAlarm('50');
  alarm.listen(0, '127.0.0.1');
  await once(alarm, 'listening');
  t.after(() => alarm.close());

  const { port } = alarm.address();
  const url = `http://127.0.0.1:${port}/${smoke}`;
  return (await fetch(url)).text();
}

test('goes off when there is a fire', async (t) => {
  equal(await smell(t, 80), 'BEEP');
});

test('stays quiet for burnt toast', async (t) => {
  equal(await smell(t, 9), 'quiet');
});
```

The limit’s written `'50'`, with quotes, because a number like that normally comes from an environment variable, and it’s text when it arrives.

`node:test` comes with Node.js, so there’s nothing to install. `listen(0)` asks the computer to pick a door number that’s free. What’s in `t.after` takes the alarm down again when this test’s finished.

```text
$ node --test alarm.test.mjs
✔ goes off when there is a fire (11ms)
✖ stays quiet for burnt toast (4ms)
  'BEEP' !== 'quiet'
```

There’s a pile of other things in between. Find these three lines first. On the left is what it really said, and on the right is what you wanted it to say.

### One piece of toast, one bug

9 is less than 50. Why did it go off?

The `9` that comes from the address is text, and so is the `50` from the environment. Both of them are text, so they’re compared the way a dictionary does it, one character at a time. `9` comes after `5`, so it’s “bigger”.

The one about the fire was right all along. By the dictionary, `80` comes after `50` too. If you’d written only that one, there’d be a green tick, and you’d feel quite safe, until the first morning when a piece of toast wakes the whole building.

Go back to `alarm.mjs`, and change the `res.end` line for these two, which turn them into numbers before comparing:

```js not-run
    const loud = Number(smoke) > Number(limit);
    res.end(loud ? 'BEEP' : 'quiet');
```

Run it again and both are green:

```text
$ node --test alarm.test.mjs
✔ goes off when there is a fire (11ms)
✔ stays quiet for burnt toast (4ms)
```

The one about the toast, you saw red with your own eyes, and then you saw it go green. It’s a button that makes a noise, and now you know that for sure. And the one that was green as soon as you’d written it? How do you know it isn’t broken?

### Where should the buttons go?

You can’t put them everywhere, so choose these places first:

- **An ordinary, everyday one.** If that’s broken, there’s no need to look at the rest.
- **Right on the edge.** Exactly fifty, not one left, the very first, the very last. Bugs like to live under the doorstep.
- **What ought to be refused.** Keeping quiet when it should is as important as making a noise when it should.
- **What broke last time.** Write one before you repair it, and see it red.

### When it’s the button that’s faulty

| What you see | Most likely |
|---|---|
| Everything’s green, and the command won’t finish | There’s a server open somewhere that nobody closed. |
| Run alone it’s green, run together it’s red | Two tests used the same thing, and the one before had moved it. |
| Sometimes green and sometimes red, with no change to the code | It’s gambling on time, or on luck. Look for `setTimeout` and random numbers. |
| To get it green, you changed the value on the right | That’s cutting the wire to the alarm’s speaker. Work out first which of them is right. |

## Topic · Test an endpoint

### Before we start

1. When you've changed an endpoint, how do you usually know that what worked before hasn't been broken?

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

`seats.js`:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 3, name: 'Physics', left: 1 },
];

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (course.left < 0) {
    res.status(409).json({ error: 'Full' });
    return;
  }
  course.left -= 1;
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/courses');
});
```

`seats.test.js`, with one test already written:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import './seats.js';

test('shows both courses', async () => {
  const response = await fetch('http://127.0.0.1:3000/courses');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 2);
});
```

To run the API it's `node seats.js`, and to run the test it's `node --test seats.test.js`. There are no other packages to install, because it comes with Node.js. Before running the test, stop `node seats.js`.

### Quick checks

1. (Step 2) The test always uses port 3000, and you happen to have the site running. What happens?
2. (Step 3) Two tests use the same set of places. What trouble can that bring?
3. (Step 4) A test passed as soon as it was written. How do you know it's really any use?

### Goals

- Have the tests open a temporary server themselves, and close it when they've finished.
- Write a test for a rule, see it red first, then change the code until it's green.

### Leave out

Tests of pages, which the front-end testing group covers, tests that connect to a real database, and running them automatically on GitHub.

### References

<https://nodejs.org/learn/test-runner/introduction>
<https://nodejs.org/docs/latest-v24.x/api/test.html>
<https://nodejs.org/docs/latest-v24.x/api/assert.html>
<https://nodejs.org/docs/latest-v24.x/api/net.html#serverlistenport-host-backlog-callback>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With `node seats.js` running, sign up twice for Physics (number 3, only 1 place left). Stop it, then run the test that's already there | Both times it's 201, and the second leaves `-1`. The test gets its tick, and yet the command never finishes, and only stops with Ctrl and C |
| 2 | Change `seats.js` so that it only hands over a `createApp` and doesn't open the door itself. What opens it moves to a new file, `seats-start.js`. The test opens and closes it itself | The test passes and finishes by itself. `node seats-start.js` still opens |
| 3 | Add a test: signing up one person for English is 201, with 2 left. Then swap the order of the two tests | Both are green, and still green after swapping |
| 4 | Add a test: once the last place is gone, the next person gets 409, and the places are still 0. See it red first, then change the API | Before the change you see `201 !== 409`. After it all three are green. You can say which one symbol you changed |

### Tutor notes and answer key (for the AI only)

**Step 1**

Be a customer once first, then be the one who tests. To sign up, use this line: `curl -i -H 'Content-Type: application/json' -d '{"courseId":3}' http://localhost:3000/signups`. When you try things by hand it's easy to try only the "normal" ones and leave out "it's just become full". Written as a test, it tries that for you every time. That test never finishes because `import './seats.js'` also opened the server while it was at it, and nobody closes it.

If I'm stuck: before the second sign-up, how many places were there? After the test's tick, has the terminal gone back to waiting for you to type? Which piece of `seats.js` is "opening the door"?

Ask before moving on: Your AI says it'll finish if you add `--test-force-exit`. Should you do that?

Listen for: Not yet. It only shuts it by force. The server that wasn't closed still isn't, and the port's still fixed at 3000, which clashes with the site if it's running.

**Step 2**

Separate "what this site is like" from "at which door it opens". Every time you call `createApp()` you get a new one, with new places too. In the test use `listen(0)`. The 0 asks the computer to pick a port that's free, and once it's open, `server.address().port` tells you which.

This piece is a new way of writing, so show me what it looks like:

```js
import { once } from 'node:events';

async function open(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return 'http://127.0.0.1:' + server.address().port;
}
```

`once` waits until it's open. `t.after` gets done when this test's over, whether it worked or not. On the test's side it becomes `async (t) => { const url = await open(t); … }`.

If I'm stuck: the list of courses has to move inside `createApp`, or everyone's still sharing one. The last thing in the function is `return app;`. `seats-start.js` has only two things in it, the import and `listen`.

Ask before moving on: What if the list of courses stays outside `createApp`?

Listen for: A place that one test takes is gone for the next one too. Swap them round, and the result changes.

**Step 3**

One test says one thing, and its name's written as a sentence, so when it's red you can see at a glance what's broken. Only say what's wanted, and don't give the code. If I've forgotten how to write a `POST` with `fetch`, show me an example with some other address.

If I'm stuck: three things, `method`, `headers` and `body`. The `body` has to go through `JSON.stringify` first. To compare numbers use `assert.equal`, and to compare objects `assert.deepEqual`.

Ask before moving on: Why look at the status code as well as how many are left?

Listen for: The front end goes by it to decide whether it worked. If the content's right and the status code's wrong, the page will still say the wrong thing.

**Step 4**

Write the test first, and don't change the API yet. It ought to be red, and only when it's red does it show that it can see this fault. In `201 !== 409`, the left is what really came, and the right is what you wanted.

If I'm stuck: sign up twice at the same `url`. After the second time, ask for `/courses` again and look at the places. When you change the API, think: with 0 places left, is that `if` true?

Ask before moving on: All three are green. Can you say there's nothing wrong with this API?

Listen for: No, only that these three things are right. A course that isn't there, for example, gives 500 now, and nobody's watching that yet.

**Watch for**

Forgetting `await`, so the test's over before the result has come, and it looks like a pass. Copying the API's own sums into the test to compare with, so that both sides are wrong in the same way. Just write what it should be. `fetch failed`: it was asked before the server was open, or the port's fixed.

### Quick check answers (for the AI only)

1. The port's taken, so the test can't start its server. Write `listen(0)` and let the computer pick one that's free.
2. What one changes, the other one sees. Swap the order and it may go red.
3. Break the endpoint on purpose, or run the test before you fix it, and see whether it goes red.

### Explain it back

1. A workmate says, "I've tried it by hand, there's no need for a test." What do you say?
2. Why should a test fail before you fix the bug?

For the AI only: You tried it today. Tomorrow you change something else and have to try it all again, and people miss things. Write it down, and one command tries everything. If it passes before the fix, it isn't really checking the bug. Seeing it fail first proves the test can catch it.

### Next

Shut a server down gracefully
