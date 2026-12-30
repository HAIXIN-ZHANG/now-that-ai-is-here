---
name: Logging with a request ID
line: Two people signed up at once, and one didn’t get through. The log has six lines, and you can’t tell whose is whose.
need: Having written Express middleware, and using `await`
time: 40 min
out: A server where one ID brings up everything that happened to one request
where: signup-api
checked: 2026-12-27
---
## Explanation

You’re having blood taken at the clinic. The nurse fills a tube, peels a label off a sheet, sticks it on, and puts the tube in the rack.

There are already forty tubes in the rack, all exactly the same colour.

What if the labels were left until the end of the morning?

### Forty tubes of blood, and they all look alike

A server looks after a lot of people at once. Everybody’s business has several steps, with waiting in between. So what gets printed is everyone talking in turns. Save this as `tubes.mjs`:

```js
import { setTimeout as wait } from 'node:timers/promises';

async function check(sugar, minutes) {
  console.log('blood taken');
  await wait(minutes);
  console.log('tested');
  if (sugar > 7) console.log('sugar is high');
}

await Promise.all([check(5, 40), check(9, 10), check(6, 80)]);
```

It prints:

```text
blood taken
blood taken
blood taken
tested
sugar is high
tested
tested
```

Somebody’s sugar is high. Whose?

It looks like the first one that was tested, but that’s only because they happen to be side by side. Let one more person come in between, and you couldn’t say. Every line you’ve got there is true, and put together they’re no use.

### Label them at the door

Give people a number as soon as they come in, and whatever step they’ve got to, say the number first. Save this as `tagged.mjs`:

```js
import { setTimeout as wait } from 'node:timers/promises';

let last = 0;
async function check(sugar, minutes) {
  last += 1;
  const tag = 'A' + last;
  const log = (words) => console.log(tag, words);

  log('blood taken');
  await wait(minutes);
  log('tested');
  if (sugar > 7) log('sugar is high');
}

await Promise.all([check(5, 40), check(9, 10), check(6, 80)]);
```

It prints:

```text
A1 blood taken
A2 blood taken
A3 blood taken
A2 tested
A2 sugar is high
A1 tested
A3 tested
```

They’re still talking in turns. That can’t be changed, and it doesn’t need to be. Pick out A2, and its three lines are all there.

The `log` here is a new one made for each person as they come in, with the number already folded inside, so nobody has to think of saying it after that. If you count on remembering to write the number in every line, you’ll leave some out as soon as you’re busy.

On a server this is called a request ID. Count `A1`, `A2` like that, and when the server restarts it begins all over again, and they clash. For real use, have Node.js give you a long random string. It’s as good as certain not to clash.

### At which step does the label go on?

The label goes on when the blood’s taken, not after it’s been tested.

To work out at which step the code should give out the number, think of this. Somebody hasn’t even got in the door. They filled in the form wrongly, and it was sent back. Later they ring up to ask, and you have to be able to find that too.

And the number has to be copied out for the person as well. What good is it to them?

### What to write on the tube

Below the barcode there’s a small space for writing. Write too much, and everyone who goes by can read it. Write too little, and when something goes wrong there’s nothing to go on.

| Write | Don’t write |
|---|---|
| What time, which step it got to | Passwords, keys, cookies |
| Whether it worked, and if not, why | The whole content of the request, tipped out as it is |
| How long it took | Phone numbers, home addresses, licence numbers |

When you aren’t sure, think of the rack standing there for six months, where anyone going past can pick up a tube and look.

And if there’s so much in the log that a program has to do the picking for you, don’t write it as a sentence that sounds nice. Write one JSON to a line, with a slot for each thing. `grep` works well on it, and other tools know it too.

### When you’re going through the rack

| What you see | Think first |
|---|---|
| Only the word “failed” | Somebody’s swallowed the reason. Go to where that word gets written, and write the reason as well. |
| There’s a beginning, and no end | It stopped halfway. See what the last line says, and what the next step is waiting for. |
| Some lines have a number and some don’t | The ones without didn’t go through the `log` that has the number folded in. |
| Millions of lines a day, and finding anything is slow | Shout at every step, and it’s the same as not shouting. Keep what matters. |

## Topic · Logging with a request ID

### Before we start

1. Someone says, "I signed up just now and it didn't work." All you have is several hundred lines the server has printed. What would you look for?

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

Open the folder in VS Code and make three new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`lin.json`, Lin signing up for English:

```json
{ "courseId": 1, "name": "Lin" }
```

`zhou.json`, Zhou signing up for Maths:

```json
{ "courseId": 2, "name": "Zhou" }
```

`logs.js`. The confirmation for Maths can't be sent, on purpose:

```js
import express from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

const signups = [];

const app = express();
app.use(express.json());

async function sendMail(courseId) {
  await sleep(500);
  // The Maths one can't be sent, on purpose
  if (courseId === 2) throw new Error('The mail service did not answer');
}

app.post('/signups', async (req, res) => {
  console.log('Got a sign-up');
  await sleep(200);
  signups.push(req.body);
  console.log('Put on the list');
  try {
    await sendMail(req.body.courseId);
    console.log('Confirmation sent');
    res.status(201).json({ message: "You're signed up" });
  } catch (error) {
    console.log('Confirmation not sent', error.message);
    res.status(500).json({ error: 'The sign-up is recorded, but the confirmation was not sent' });
  }
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/signups');
});
```

Run `node logs.js`. When you change something you have to stop it and run it again. Open another terminal, go into the same folder, and have two people sign up at the same time. Paste the whole block at once:

```bash
curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups &
curl -i -H 'Content-Type: application/json' -d @zhou.json http://localhost:3000/signups &
wait
```

The `&` at the end of a line means "don't wait for it to finish, go on to the next", and `wait` is wait until both are done. The few lines of numbers and `done` that turn up in between are the terminal talking, and you can ignore them.

### Quick checks

1. (Step 1) Two requests come in one after the other, and from the first line to the last the code never waits for anything. Do their logs still get mixed up?
2. (Step 2) Where should the ID be given out, and how many for each request?
3. (Step 3) Names, emails and passwords: which of them can go in the log?

### Goals

- Give every request an ID, and have every line in the log about it carry that ID.
- Write logs that you can find things in, and that don't give away other people's information.

### Leave out

Packages made for logging, such as pino, sending logs somewhere else to be kept, and passing an ID between several services.

### References

<https://nodejs.org/docs/latest-v24.x/api/crypto.html#cryptorandomuuidoptions>
<https://nodejs.org/docs/latest-v24.x/api/http.html#event-finish>
<https://expressjs.com/en/guide/writing-middleware.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have two people sign up at the same time, copy down the lines the server prints, and write after each one whose it is | You can see that one person's confirmation wasn't sent. You can say why you can't tell whose the two "Put on the list" lines are |
| 2 | Write a middleware that gives every request an ID, and tell the other side with `X-Request-Id`. After that, every line in the log carries it | The two answers have different IDs. With Zhou's ID, you can find all of Zhou's lines in the terminal |
| 3 | Change every line in the log to one line of JSON: the time, `level`, the ID, and what's being said. When the answer's been written, note one more line with the method, path, status code and how long it took | The line about not sending has `level` as `error`. An address that isn't there, like `/abc`, has a line with 404 too. There's no name in any of them |
| 4 | Have the log saved in `signup.log` at the same time, and sign up once more. Pretend Zhou has given you only the ID, and find it with `grep` | Only the lines for that one time come out. Going by them you can say whether it got onto the list, and whether the confirmation was sent |

### Tutor notes and answer key (for the AI only)

**Step 1**

Copy first, then guess, and write "don't know" where you can't. When it comes to an `await`, the server goes and takes somebody else, so the two people's business is done in turns. When only one person's using it you don't see that, and with more it gets mixed up.

If I'm stuck: which line are you sure is Zhou's? How do you know? Is there one character different between the two "Put on the list" lines? What if there were a hundred people at once?

Ask before moving on: Write the name in every line, and wouldn't you be able to tell them apart?

Listen for: The same person may click twice, and you still couldn't tell which time it was. A name is somebody's information as well, a lot of people can read the logs, and they're kept a long time.

**Step 2**

It's like taking a ticket: take one as you come in, and give the number at every step after that. For the ID use `randomUUID()`, imported from `node:crypto`. The middleware that gives it out goes at the very top, with even `express.json()` after it, so a request whose content can't be read has an ID too.

If I'm stuck: where do you put the ID so that the routes further on can get at it? `req` is passed all the way along. To tell the other side, use `res.set('X-Request-Id', …)`. Putting the ID into every line yourself is a nuisance. You can put a `req.log` on `req` that adds it for you.

Ask before moving on: Why tell the other side the ID?

Listen for: When they come and say "it didn't work", they give you the ID, and you go straight to that one time, without asking what the hour and minute were.

**Step 3**

A sentence written for people is hard for a machine to pick through. Change it to one JSON to a line, and later you can search by any item.

If I haven't used it, show me how it's written first: `res.on('finish', () => { … })`, which is called when the answer's been written.

What to write: when, which one, how far it got, whether it worked, and why. What not to write: passwords, keys, cookies, the whole of `req.body`.

If I'm stuck: for the time use `new Date().toISOString()`. Note `Date.now()` as soon as it comes in, and take it away when it's been written. The course's number can go in. The name doesn't.

Ask before moving on: Why note how long it took?

Listen for: When someone says it's slow, you can look up which address it is, and since when it's been slow.

**Step 4**

Type `ls` first, and if there's already a `signup.log`, use another name, because the next line overwrites the old one. Stop the server and run it with `node logs.js | tee signup.log` instead. `tee` shows it and saves it in a file at the same time.

If I haven't used it, show me how it's written first: `grep 'words to look for' filename`, which keeps only the lines with those words in them.

Look first at what the `error` line says, then follow the ID back and see what it had already done before that.

If I'm stuck: the ID's in the headers of the answer, and `curl -i` shows them. Copy only the ID, without spaces before or after. It got onto the list, and the confirmation wasn't sent. Should they be told to sign up again?

Ask before moving on: Should this `signup.log` be committed to Git?

Listen for: No, put it in `.gitignore`. It keeps changing, and it may have things in it that shouldn't be public.

**Watch for**

Keeping the ID in a variable at the very outside of the file. The next request changes it, and everyone's carrying somebody else's number. Using a number you add one to yourself as the ID. Run it again and it starts from 1, and doesn't match the old logs. You didn't write any names in the log, and names got in all the same. When the JSON's broken, Express prints the whole error by default, with what was handed in inside it. The way it's done in "One shape for every error response" doesn't print that one, so there's no such trouble. Writing only `error.message` when something goes wrong, and not what it was doing, so you see it and don't know where to begin.

### Quick check answers (for the AI only)

1. No. It finishes the first before it looks at the second. They only get mixed up when one's waiting and the other carries on.
2. In a middleware right at the top, one for each request. That way even one that's sent back at the very next step can be found.
3. None of them. The request ID says which time it was. If you need to know who it was, write a user ID that means nothing to outsiders.

### Explain it back

1. Zhou sends you an ID and says, "I didn't get signed up." How do you look into it, and what do you answer?
2. What is a request ID for?

For the AI only: Use the ID to find that one time. It did get onto the list, and only the confirmation wasn't sent. Tell Zhou that the place is there, there's no need to sign up again, and the confirmation will follow. The ID ties together every log line from one request, so when a user reports a problem I can find exactly what happened.

### Next

Test an endpoint
