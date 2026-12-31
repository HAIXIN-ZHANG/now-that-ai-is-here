---
name: Configuration and environment variables
line: The server opened just fine. Only when the first person signed up did it say something was missing.
need: Having written routes with Express, and having seen `process.env`
time: 40 min
out: Configuration that’s checked before the server opens, so it won’t start with anything missing
where: signup-api
checked: 2026-12-27
---
## Explanation

A barbecue in the backyard. The lamb’s been in its marinade since last night, the salad’s washed, all twelve people have turned up, and the chairs are out.

Who’s got the lighter?

Twelve people look at one another.

### Look before you leave, or look when it’s time to light it

Things do get forgotten. What matters is when you find out.

It’s the same with what a server needs, the database’s address, a key to something. When there’s one missing, does it say so before it opens, or only when it reaches for it? There’s a world of difference.

It’s best to count it all up before opening, and if one thing’s missing, not to open.

### What changes with the backyard goes on a list

The marinade’s the same in anyone’s backyard. That goes in the recipe, which is the code.

How many are coming, gas or charcoal, who’s got the lighter: those change with the backyard. They don’t go in the recipe. They go on a list that’s filled in fresh each time before you leave. A program’s list is called environment variables, and you read it with `process.env`.

| In the code | On the list |
|---|---|
| Two sausages each at most | Where the database is |
| The words on the page | Which port to listen on |
| How the price is worked out | Keys and passwords |

Here’s a handy question. Does this one have to be different on your computer and online? If so, it goes on the list. And there’s one more kind. Whether it’s different or not, if other people mustn’t see it, it goes on the list too.

### Count it up

First find some empty ground:

```text
$ cd ~
$ mkdir cookout && cd cookout
$ pwd
/Users/lin/cookout
```

Go on if it ends in `cookout`. If it says `File exists`, choose another name and start again. Save this as `grill.mjs`:

```js not-run
const need = ['LIGHTER', 'CHARCOAL'];
const missing = need.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error('Not yet, still missing:', missing.join(', '));
  process.exit(1);
}

const sauce = process.env.SAUCE ?? 'honey mustard';
console.log(`Fire's lit, with ${sauce}`);
```

What you write in front of the command is given to this one run only:

```text
$ node grill.mjs
Not yet, still missing: LIGHTER, CHARCOAL
$ LIGHTER=red CHARCOAL=5kg node grill.mjs
Fire's lit, with honey mustard
```

However many are missing, say them all at once, and don’t make people go back three times.

The sauce is different. You can have the barbecue without it, and there’s one you usually have, so give it a default. There’s no default for the lighter, and you can’t pretend you’ve got one. When you aren’t sure, ask yourself this: if you quietly chose one for them, and they found out, would they jump?

### Left empty isn’t the same as not written

The list says “sauce:”, and there’s nothing after it:

```text
$ LIGHTER=red CHARCOAL=5kg SAUCE= node grill.mjs
Fire's lit, with
```

The honey mustard didn’t step in. `??` only helps when it isn’t written at all. Write it and leave it empty, and it takes it that you want an empty one.

What you read off the list is either nothing at all, or a piece of text. There isn’t anything else. If it says 5, that’s the text 5. If it’s empty, that’s an empty piece of text. Turning it into what you want is also done before you open.

### Don’t stick the list up just anywhere

Typing a long string in front of the command every time is tiring. You can write it in a file called `.env`, and hand it over when you start with `--env-file=.env`.

There are keys in there, so this list stays in your own pocket, and doesn’t travel with the code. How does somebody new know what to fill in? In the exercise you’ll write another one that people are allowed to see.

### What it looks like when something’s missing

| What you see | Where to look first |
|---|---|
| It’s fine on your computer and won’t work online | Has the list been filled in over there? The code went across, and the list didn’t. |
| You changed `.env` and nothing happened | It’s read once, at the start. Stop it and open it again. |
| It’s right there in `.env`, and it reads as `undefined` | Is `--env-file` in the command that starts it? If there’s only the file, nobody goes and reads it. |

## Topic · Configuration and environment variables

### Before we start

1. The same code runs on your computer and online. What will be different?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If either one isn't installed there yet, run `npm install express zod` inside it. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, the one after `zod` with 4, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`lin.json`:

```json
{ "courseId": 1, "name": "Lin" }
```

`config-app.js`:

```js
import express from 'express';

const signups = [];

const app = express();
app.use(express.json());

app.get('/seats', (req, res) => {
  // Usually 3 places, and a few more can be opened for a while
  res.json({ left: 3 + process.env.EXTRA_SEATS });
});

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  signups.push({ name: req.body.name });
  // Pretends to send the confirmation, and only prints the address
  const mail = new URL('/send', process.env.MAIL_URL);
  console.log('Confirmation goes to', mail.href);
  res.status(201).json({ message: "You're signed up" });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/seats');
});
```

Run `node config-app.js`. When you change something you have to stop it and run it again. It won't really send any mail. Open another terminal and go into the same folder. To see the places, use `curl http://localhost:3000/seats`, and to sign up use this line:

`curl -i -H 'Content-Type: application/json' -d @lin.json http://localhost:3000/signups`

If I haven't heard of environment variables, take a few sentences to tell me first: a batch of "name=content" pairs handed to a program when it starts, which the program reads with `process.env.NAME`. There's more in the topic on what environment variables are.

### Quick checks

1. (Step 1) `.env` has a line that says `PORT=` and nothing more. What does `process.env.PORT ?? 3000` give?
2. (Step 2) The database's address is missing online, and the code quietly uses `localhost`. What's wrong with that?
3. (Step 3) `.env` and `.env.example`: which one gets committed?

### Goals

- Gather all the configuration in one file, and check it and convert its types once at the start.
- Give other people a sample, so they know what to fill in and can't see your keys.

### Leave out

Cloud services that keep secrets, how to change a secret, and the `dotenv` package, since what comes with Node.js is enough.

### References

<https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs>
<https://nodejs.org/docs/latest-v24.x/api/cli.html#--env-filefile>
<https://zod.dev/api>
<https://zod.dev/error-customization>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it with nothing set: look at the places, sign up once, then look at `/signups`. Stop it, put `EXTRA_SEATS=1 MAIL_URL=http://localhost:4000` in front, run it again and look at the places | The first time the places are `null`, signing up is 500, and yet Lin's in the list. The second time the places are `"31"`. You can give the reason for each of the three |
| 2 | Make a new `config.js`. Read `process.env` only here, check it and convert the types. If something's wrong, say clearly which one, and don't start | With nothing set it doesn't open, and says `MAIL_URL` is missing. With `EXTRA_SEATS=many` it doesn't open either. When everything's right, the places are the number 4 |
| 3 | Write the settings in `.env` and hand them over with `--env-file`. Write an `.env.example` for others to see. Have Git leave `.env` alone | `node --env-file=.env config-app.js` opens. With `PORT=3001` in front as well, it listens on 3001. There are no real values in `.env.example` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't be in a hurry to set anything. See what it does with nothing there. What's written in front of the command is given to this one run only. If it was never set, you read `undefined`. If it was, what you read is always text. `3 + undefined` isn't a number, and in JSON that becomes `null`. `3 + '1'` joins the two together.

If I'm stuck: which addition did `null` come from? On the way through signing up, what's done first, and what's it doing when it breaks? `"31"` has quotes. What does that tell you it is?

Ask before moving on: Which of the three is the most troublesome?

Listen for: Signing up. The door's open and everything looks normal, and it only breaks when somebody really comes. It's done half the job too: they're in the list, and what they see is an error.

**Step 2**

If something's missing, it's best to say so before opening. Nobody's been affected yet, and the person who can fix it is looking at the terminal.

If I haven't used it, show me another example first:

```js
import * as z from 'zod';
const Env = z.object({ TIMEOUT: z.coerce.number('must be a number').default(30), SHOP_URL: z.url('must be an address') });
const result = Env.safeParse(process.env);
```

`z.coerce.number()` turns text into a number first and then checks it. Environment variables are all text, so it's just what's needed. If there's a sensible default, give one, for the port, say. If there isn't, it's required, and don't quietly make one up. If it doesn't pass, say so item by item with `console.error`, then `process.exit(1)`, which tells whoever started it that it didn't work this time.

If I'm stuck: think about each of the three. Is it a number or an address? Can it have a default? The `path` of each issue says which one it is. Send out what's been checked with `export const config`, and `process.env` won't turn up in `config-app.js` any more.

`z.url()` lets `localhost:4000` through, because it takes what's before the colon for a protocol. To take only web addresses, write `z.url({ protocol: /^https?$/ })`.

Ask before moving on: When there's an error, is it a good idea to print the value that came in as well?

Listen for: No. One day there'll be a database password in here, and a lot of people can read the logs. Give only the name and what's wrong with it.

**Step 3**

Typing a long string in front every time is tiring, and it's easy to leave something out. Write it in `.env`, one to a line. If this folder already has an `.env`, don't overwrite it. Choose another name, such as `.env.config`, and change it in the command and in `.gitignore` as well. The real values are only in `.env`, and it doesn't go into Git. `.env.example` has only names and made-up samples, and it does get committed. `.gitignore` has to be written before the first commit. If a file's been committed, deleting it leaves it in the history. A key like that has to be treated as leaked, and replaced with a new one.

If I'm stuck: no spaces on either side of the `=`. `--env-file=.env` goes before the file's name. If it says `.env: not found`, see whether you're in `signup-api`.

When the same item's written in both places, the one in front of the command counts, and the one in the file gives way.

If I offer to paste my `.env` for you to look at, don't accept it. Ask me to tell you only which names are in it.

Ask before moving on: Front-end projects have an `.env` too. Can a password go in there?

Listen for: No. Whatever gets used on the page ends up being sent to the browser, where anybody can see it. Passwords stay on the server's side.

**Watch for**

Writing `process.env.DEBUG === true`. What you read is the text `'true'`, so they're never equal. And `'false'` in an `if` counts as true. Writing `process.env.SOMETHING ?? 'default'` all over the code, so the same item has two defaults in two places. Changing `.env` and nothing happens. It's only read at the start, so stop it and run it again.

### Quick check answers (for the AI only)

1. An empty piece of text, not 3000. It's been written, so `??` leaves it alone.
2. It opens as if all was well, and goes wrong when the first person needs it. It should say what's missing and not start.
3. `.env.example`, with the names and no real values. `.env` has the keys in it, so it stays with you.

### Explain it back

1. A new workmate gets the code, and it won't run. What would you like them to see, so that they don't have to ask you?
2. Why check configuration at startup?

For the AI only: One clear sentence that says which item's missing and what it should look like, with an `.env.example` beside it to fill in from. Then a missing or wrong value stops the app right away, before any user is affected, instead of failing halfway through a request.

### Next

Logging with a request ID
