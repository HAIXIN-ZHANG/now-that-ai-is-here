---
name: What create, update and delete should return
line: The sign-up worked, and the server said “OK”. Which number it was, it didn’t mention.
need: Having written a POST with Express, and knowing 200, 201 and 404
time: 35 min
out: Answers for adding, changing and deleting, so the page doesn’t have to ask twice
where: signup-api
checked: 2026-12-30
---
## Explanation

You drop your bike off for a service. The person behind the counter takes it, says “No worries”, and wheels it out the back.

You’re still standing there. When do I pick it up? What will it cost? How will you know that one’s mine? There was nothing wrong with “No worries”. It’s just that you can’t do anything with it.

What didn’t come over the counter was a ticket.

### “OK” isn’t enough

The first version of many an API is that person behind the counter:

```json
{ "ok": true }
```

The bike’s been taken in. The shop made up its number, the shop decided on its status, and the shop took the spaces off both ends of the name while it was at it. Whoever brought the bike knows none of this.

When the page gets that “OK”, all it can do is go and ask for the whole list again, turn to the last one, and guess that’s its own. Usually it guesses right. When two people bring a bike in at the same second, it may take home the wrong ticket.

So when an endpoint has done its job, it should think: what will the other side need next, and which part of that do only I know?

### Adding: hand over a ticket

When something new has been made, answer 201. It means “created”, and says a little more than 200. Then add two things:

- **The `Location` header**: where the new thing lives, `/bikes/1`, for example.
- **The whole thing**: with the number and the status the server added, all in the body.

In Express it looks like this. Save it as `bikes.js`, and it runs in any folder where Express is installed:

```js not-run
import express from 'express';

const app = express();
app.use(express.json());
const bikes = [];

app.post('/bikes', (req, res) => {
  const bike = { id: bikes.length + 1, owner: req.body.owner.trim(), status: 'in the workshop' };
  bikes.push(bike);
  res.status(201).location('/bikes/' + bike.id).json(bike);
});

app.listen(3000, '127.0.0.1');
```

Send a bike over, and the ticket comes back:

```text
$ curl -i -H 'Content-Type: application/json' -d '{"owner":" Amira "}' http://127.0.0.1:3000/bikes
HTTP/1.1 201 Created
Location: /bikes/1

{"id":1,"owner":"Amira","status":"in the workshop"}
```

There are a few more headers in between, left out here. The spaces round the name are gone, and there’s a number and a status that weren’t there before. The page can draw with this straight away, without asking again.

What matters is that the one you send back is the one that was really saved. If you post back exactly what they sent, it looks much the same. The spaces are still there and the status isn’t, and all you’ve done is say something polite.

### Changing: show them how it looks now

When something’s been changed, answer 200 and the whole thing as it is after the change.

Some people answer 204 with nothing in it, and there’s a case for that too. But changing one place often moves others. Change how many, and the total changes with it. Save it, and the time of the last update moves as well. Give them a complete one, and the page can simply swap it in. It doesn’t have to work it out again by itself, and get it wrong without knowing.

### Deleting: nothing means nothing

Once it’s deleted there isn’t much left to give. 204 means “done, and there’s no body”.

No body really is not a single character. Write `res.status(204).json({ ok: true })` in Express, and there’s no error, and that `ok` doesn’t get sent either. It quietly disappears.

The front end has to know about this too. If it does what it usually does and calls `res.json()` as soon as it has the answer, what happens with a 204?

```js
const res = new Response(null, { status: 204 });
try {
  await res.json();
} catch (error) {
  console.log(error.name);
}
```

It prints:

```text
SyntaxError
```

The bike really has been collected, and up pops “Something went wrong” on the page. When you see 204, don’t go opening the empty envelope.

### Coming to collect a bike that’s already been collected

The same ticket turns up twice. What should they say the second time?

Some shops say, “We haven’t got that one,” 404. Some say, “It isn’t here any more, which is just what you wanted,” and it’s 204 again. People do both, and both make sense.

With 404, somebody who got the number wrong finds out at once. With 204, somebody trying again after the network dropped doesn’t get a fright. What matters is choosing one, doing the same in every endpoint, and writing it in the documentation.

Whichever you answer, the data’s the same. Delete it once or delete it ten times, and there’s one bike fewer. That’s called idempotent. It’s about what happens to the thing, and doesn’t mean that the answer has to be the same word for word every time.

`POST` isn’t like that. The same request twice is two bikes.

### How to write it in FastAPI

It means the same, and goes in a different place. `201` and `204` are written on the decorator, and `Location` gets added through `Response`:

```python
from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel

app = FastAPI()
bikes = {}


class NewBike(BaseModel):
    owner: str


@app.post("/bikes", status_code=201)
def leave(new: NewBike, response: Response):
    number = len(bikes) + 1
    bikes[number] = {"id": number, "owner": new.owner.strip(), "status": "in the workshop"}
    response.headers["Location"] = f"/bikes/{number}"
    return bikes[number]


@app.delete("/bikes/{number}", status_code=204)
def collect(number: int):
    if number not in bikes:
        raise HTTPException(status_code=404, detail="No such ticket")
    del bikes[number]
```

The one for deleting has no `return`, which is just right. A 204 has nothing to say anyway.

Later on the bike shop printed very thorough tickets: the number, what’s being done, which day to collect. There’s only one problem left. The ticket’s in the little bag under the saddle.

## Topic · What create, update and delete should return

### Before we start

1. Have you ever pressed "Submit", been told only "Success", and then gone through the list looking for the one you'd just sent?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express`. If you've installed it before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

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

`returns.js`, the back end of the sign-up site:

```js
import express from 'express';

let signups = [];
let nextId = 1;

const app = express();
app.use(express.json());

// ask.js asks this first, and only goes on once it knows who it's talking to.
app.get('/', (req, res) => {
  res.send('returns.js');
});

app.post('/signups', (req, res) => {
  signups.push({
    id: nextId++,
    courseId: req.body.courseId,
    name: req.body.name.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  res.json({ ok: true });
});

app.patch('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (signup && req.body.name) signup.name = req.body.name.trim();
  res.json({ ok: true });
});

app.delete('/signups/:id', (req, res) => {
  signups = signups.filter((item) => item.id !== Number(req.params.id));
  res.json({ ok: true });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running on port ' + port);
});
```

`ask.js`, which pretends to be the front end and asks five times:

```js
const base = 'http://127.0.0.1:' + (process.env.PORT ?? 3000);

// This is going to add, change and delete, so check first that it's returns.js on the other side.
const who = await fetch(base).then((res) => res.text()).catch(() => 'nobody');
if (who !== 'returns.js') throw new Error('That is not returns.js on ' + base + ', so not asking');

async function ask(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  console.log(method, path, res.status, res.headers.get('location') ?? '');
  console.log('  ', text || '(no body)');
}

await ask('POST', '/signups', { courseId: 1, name: '  Lin ' });
await ask('PATCH', '/signups/1', { name: 'Lin Chen' });
await ask('PATCH', '/signups/9', { name: 'Who' });
await ask('DELETE', '/signups/1');
await ask('DELETE', '/signups/1');
```

In one terminal run `node --watch returns.js`, and don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it. Open on another port: `PORT=3005 node --watch returns.js`.

In another terminal go into the same folder and run `node ask.js`. If you changed the port before, write it here too: `PORT=3005 node ask.js`. If it says "That is not returns.js", the ports on the two sides don't match, or the back end isn't running, and in that case it hasn't changed a thing.

Before you ask again each time, stop the server in the first terminal and start it again, or just save the file once more, so that the numbers start from 1.

### Quick checks

1. (Step 1) You added one, and all it answers is `{ "ok": true }`. What's the front end missing?
2. (Step 2) What's the difference between 201 and 200? What goes in `Location`?
3. (Step 4) The endpoint for changing a name now answers 204 too. The page still swaps the old one for whatever `await res.json()` gives it. What happens?

### Goals

- Choose a status code for adding, changing and deleting, and say what goes in the body.
- Send back the one that was really saved.
- Have the front end know not to read the body when it's a 204.

### Leave out

How to write error messages, which has a topic of its own later, how to stop the same request being sent twice, changing many at once, and jobs that take a long time (202).

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204>
<https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods>
<https://expressjs.com/en/5x/api/response/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `ask.js` and look at the five answers. Write down what the page still doesn't know after one's been added. Then find the two times it said "OK" and hadn't done anything | You can write down three things: the number, the status, and the name without its spaces (the time of signing up is one more if you get it). You can point to changing number 9 and deleting the second time |
| 2 | For adding, answer 201 with `Location` and the one that was saved | The first line is `201 /signups/1`. In the body the name has no spaces round it, and the status is "pending" |
| 3 | For changing, answer 200 and the whole thing as it is after the change. If there isn't one, answer 404 | The name on number 1 becomes "Lin Chen", and the other things are still there. Number 9 is 404 |
| 4 | For deleting, write `res.status(204).json({ ok: true })` first and look, then change it to `.end()`. Choose for yourself what to answer the second time, and write down your reason | Both ways, what you see is "(no body)". The status code for the second time is the one you chose |
| 5 | At the bottom of `ask.js`, add a few lines: add one, and use the number that came back to delete it. After deleting, read the JSON once on purpose, then put it right | You see `Unexpected end of JSON input` first, and once it's fixed there's no error. The number isn't written into the code |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask me to guess first: five questions, how many times will it say "OK"? All five. The number, the status and the time were added by the server, and the name was changed by the server. Without asking a second time, the other side doesn't know.

Ask before moving on: The front end asks for the list again and takes the last one. Will that do?

Listen for: Usually. When two people sign up at about the same time, the last one may be somebody else's.

**Step 2**

If I'm stuck: put it in a variable `signup` first, then `push`. You can write them one after another: `res.status(201).location(…).json(…)`. What you send back is `signup`, not `req.body`.

Ask before moving on: If you sent back `req.body`, where in these five answers could you see that it isn't right?

Listen for: There are still spaces round the name, and there's no number and no status. It says what was handed in, not what was saved.

**Step 3**

If I'm stuck: look for it first, and if it isn't found, 404 and `return`. If it is, change it, then send back the whole thing. When the name's empty, the original code skips it without a word and still answers "OK". Change that to a 400 that says clearly what to fill in. Answering 204 isn't wrong either. With the whole thing, the page doesn't have to guess whether other fields have changed.

Ask before moving on: Before the change, number 9 got an "OK" as well. Who loses by that?

Listen for: The user. The page says it's been changed, there never was such a sign-up, and it's days before they find out.

**Step 4**

Ask me to guess first whether `{ ok: true }` will arrive. It won't. When Node.js sends a 204 it leaves out the body, and doesn't give an error either. For deleting a second time, both are right. For 404, look first and then delete. For 204, just delete. If my reason makes sense, that passes: the first finds a wrong number, and the second saves worry when trying again. Both are idempotent. However many times you delete, the data's the same. Idempotent is about the data, not the status code.

Ask before moving on: Of the three, which one leaves more data behind if you send it again just as it is?

Listen for: `POST`. One more sign-up.

**Step 5**

If I'm stuck: `ask` only prints for now, and doesn't give anything back. It's clearer to write two `fetch` lines separately. To add one: `const made = await (await fetch(…)).json();`, and the number's in `made.id`. After deleting, see first whether `res.status === 204`, and if it is, don't read the body.

Ask before moving on: Why can't you write "never read the body when deleting"?

Listen for: When it can't be deleted, with a 404 for example, there's an error message in the body, and that still has to be read.

**Watch for**

Answering 200 whether it worked or not, with `ok: false` in the body. The front end, the logs and the monitoring all look at the status code, and they'll think everything's fine. Sending off all of the data just as it is, with things in it that shouldn't be given out, such as private notes or the hash of a password. Choose what to give. Writing nothing after `res.status(204)`. It needs `.end()`, or the other side keeps waiting.

### Quick check answers (for the AI only)

1. The number, the state and anything the server changed. It has to ask again to find out.
2. 201 says something new was made. `Location` holds the address of the new thing.
3. There's nothing to read, so it throws a `SyntaxError`, though the name really was changed. Look at the status code first, and don't read a 204.

### Explain it back

1. The front end says, "Just answer `ok`, keep it simple." What do you say?
2. What does your API return after creating something?

For the AI only: `ok` doesn't tell you the number or the status, so you'd still have to ask again. I give you the saved one straight away, which is one request fewer for you, and you won't pick up somebody else's by mistake. It returns 201 with a Location header and the saved object, including the ID and any values the server added, so the page doesn't need a second request.

### Next

Pagination, filtering and sorting: once the list has grown to forty thousand rows, you can't hand over all of it at once.
