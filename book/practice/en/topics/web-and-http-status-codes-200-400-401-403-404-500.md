---
name: Status codes: 200, 400, 401, 403, 404, 500
line: The page says “Success”. Nothing was saved.
need: Send requests with curl and write an if
time: 30 min
out: A small server that can say whose problem it is
checked: 2026-12-25
---
## Explanation

A yellow light comes on while you’re driving. It’s a little petrol pump. You pull into a servo, fill up and the light goes out.

Two days later there’s another one, shaped like an engine. You fill up again. Full tank. The light’s still on.

Both lights say something’s up. They’re not asking you to see the same person.

### Programs don’t read your sentence

The first line of a server’s answer has three digits in it, the status code. The message that follows can be as polite as you like. Code on the front end, and the programs that keep watch over a site, look at those digits first.

This shop gives word for word the same answer at two addresses. Only the number differs. Save it as `shop.mjs` and run `node shop.mjs`. It asks itself both questions and closes up.

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.statusCode = req.url === '/a' ? 200 : 503;
  res.end('Printer out of ink');
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
const { port } = server.address();

for (const path of ['/a', '/b']) {
  const url = `http://127.0.0.1:${port}${path}`;
  const answer = await fetch(url);
  const words = await answer.text();
  console.log(answer.status, answer.ok, words);
}
server.close();
```

It prints:

```text
200 true Printer out of ink
503 false Printer out of ink
```

`answer.ok` only looks at the number. Anything from 200 to 299 is `true`. So over at `/a`, the page will cheerfully tell somebody their printing’s done.

### Start with the first digit

There are dozens of these and you don’t need to memorise them. The first digit does most of the sorting.

- **Starts with 2.** Done.
- **Starts with 3.** Not here, try over there. Or the copy you’ve got is still good.
- **Starts with 4.** There’s a problem with the request that came in. Send it again unchanged and you’ll most likely get the same answer.
- **Starts with 5.** The request was fine. The server couldn’t manage it.

Tell a 4 from a 5 and you know who to wake up at two in the morning.

### The lights you’ll see most

- **400.** I don’t understand what you’re saying. Letters where a number should be, or JSON with half its brackets.
- **401.** I don’t know who you are. You haven’t signed in, or it’s expired. It’s called Unauthorized, which sounds like you’re not allowed. What it means is that you haven’t been recognised.
- **403.** I know who you are. This one isn’t yours to touch.
- **404.** I understood you. We don’t have one.
- **500.** Something went wrong on the server, and the server didn’t see it coming either.

People mix up 401 and 403 the most. Think of a car. With 401, it doesn’t recognise the key. With 403, the key’s fine and the engine starts, but it’s a valet key and it won’t open the boot. A different key helps in the first case. In the second, try the same one ten more times and the boot will still be shut.

Now and then you’ll get a 404 for something that does exist. Open somebody else’s private repository on GitHub and that’s what you see, not 403. It’s deliberate. Saying “you’re not allowed in” would be admitting there’s something to get into.

### Light’s on. Who do you call?

When you’re picking a status code, don’t ask what type of error it is. Ask what the person who sees it should do next. It’s a much easier question.

| Code | Will trying again unchanged help? | Whose move is it? |
|---|---|---|
| 400 | No | Whoever sent it. Fix it, then resend |
| 401 | Come back after signing in | The user |
| 403 | No | Whoever manages permissions |
| 404 | No | Whoever sent it. Check the address and the number |
| 429 | In a while | Nobody. Wait. You’ve been asking too often |
| 500 | Hard to say | The server side. Read the logs |
| 503 | Probably, in a while | The server side. It’s busy or being worked on |

One request can break more than one rule. Not signed in, and the number’s wrong too. You reply about whichever you check first. That’s usually who’s asking. There’s no need to tell a stranger what you do and don’t have in the back.

### Lights that lie

| What you see | What’s really going on |
|---|---|
| The page says it worked but nothing was saved | The branch for failures replies 200 too. Look at the response body. The truth is probably in there. |
| Every error is a 500 | Somebody caught all the errors in one go and took the blame for everything. The user left a box empty and was told the server failed. How would they know to go back and fill it in? |
| A 500 page with a file path and a line of SQL | The internal error went out exactly as it was. Keep that in your own logs. “Something went wrong on our side” is enough for everyone else. |
| No status code anywhere | It never connected, or it was cut off. No answer, no number. `fetch` throws an error when that happens. |

## Topic · Status codes: 200, 400, 401, 403, 404, 500

### Before we start

Apart from 404, which numbers have you come across?

### Starting code

Make a new folder, open it in VS Code and add this file.

server.mjs

```js
import { createServer } from 'node:http';

const courses = [
  { id: 1, name: 'English', teacher: { name: 'Ms Nguyen' } },
  { id: 2, name: 'Maths' },
];

function reply(response, status, message) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end(message + '\n');
}

const server = createServer((request, response) => {
  const user = request.headers['x-user'];
  const id = Number(request.url.split('/')[2]);
  const course = courses.find((item) => item.id === id);
  if (!course) {
    return reply(response, 200, 'Something went wrong');
  }
  reply(response, 200, course.name + ', ' + course.teacher.name);
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000/courses/1'));
```

Run node server.mjs, leave it open and use a second terminal for commands. After a change, stop it and run it again.

A real site finds out who you are when you sign in. For practice, whoever is named in the x-user header is who we take you for.

### Quick checks

1. (Step 1) You've never met `422` or `502`. Roughly whose problem is each of them?
2. (Step 2) Somebody from sales signs in and opens the page with everyone's pay. Which code do they get? And if they hadn't signed in?
3. (Step 3) The page shows `connect ECONNREFUSED 10.0.0.5:5432`. What should it say, and where does that line belong?

### Goals

- Choose a status code by whose problem it is and what they should do next.
- Stop replying 200 when something failed.

### Leave out

Redirects, which start with 3, finer ones such as 409 and 422, and building a sign-in.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find where a failure replies 200 and put it right. 400 if the ID isn't a number, 404 if there's no such course | /courses/1 gives 200, /courses/abc gives 400 and /courses/9 gives 404 |
| 2 | Add a rule. 401 if they don't say who they are, 403 if the name isn't teacher | Try all three kinds of visitor and get the right number for each |
| 3 | Make Maths open too, then wrap the code so an unexpected error replies 500 and the server stays up | See the server crash first. Afterwards cause an error on purpose, get 500 and find the server still running |

### Tutor notes and answer key (for the AI only)

**Step 1**

Status codes are for programs. The words say something went wrong but the number says 200, so the front end treats it as a success. 2 means done, 4 mostly means the request is at fault and resending won't help, 5 means the server failed. 400 is I can't tell what you want. 404 is I can, but there isn't one. If it's new, `curl -i address` prints the status and headers too. Hints in order: what does id become for /courses/abc? Test for it with `Number.isNaN(id)`. Check 400 first, then 404, using the reply function that's there. A missing return after 400 answers twice and gives ERR_HTTP_HEADERS_SENT.

Ask before moving on: Why check the ID before looking for the course?

Listen for: If the ID makes no sense there's nothing to look for. Stop the outermost problem first and the answer is more precise.

**Step 2**

401 is I don't know who you are. 403 is I know, and you can't see this. The next move differs. Sign in for 401. Signing in again won't help with 403. The name Unauthorized misleads people. Hints in order: send a name with `curl -i -H 'x-user: lin' http://localhost:3000/courses/1`. Without one, user is undefined. Put both rules at the very top. Who first, then what. Have me say why a real project can't trust a header anyone can fill in.

Ask before moving on: What should the page show for a 401, and for a 403?

Listen for: Take them to sign in for 401. Say plainly they don't have permission for 403, and who to ask.

**Step 3**

Open /courses/2 as teacher and look at the server's terminal. An error nobody catches stops the whole server for everyone. Once caught, keep the details in the server's log and tell the user only that something went wrong. An error can contain file paths and internal details. Hints in order: Maths has no teacher, so use `course.teacher?.name ?? 'teacher to be confirmed'`. Wrap the code in `try { … } catch (error) { … }`. In catch, call `console.error(error)` first, then reply 500. To test, put `throw new Error('just testing')` in the try for a moment, then delete it. If the server isn't reachable at all there's no response and no status code.

Ask before moving on: Should a Maths course without a teacher give a 500?

Listen for: No. That's a normal situation and “teacher to be confirmed” covers it. Keep 500 for errors you really didn't expect.

### Quick check answers (for the AI only)

1. `422` starts with 4, so look at what was sent. `502` starts with 5, so it's on the server's side.
2. 403, because it knows who they are and this isn't theirs to see. Without signing in, 401.
3. Something like "Something went wrong on our side". The line belongs in your own logs, because it tells strangers what you run and where.

### Explain it back

Someone enrols and the course is already full. Which digit would your reply start with, and why? What's the difference between 401 and 403?

For the AI only: 4. The server isn't broken, this request just can't be met right now. The team picks the exact code. 401 means the server doesn't know who you are. 403 means it knows but you're not allowed.

### Next

Headers and Content-Type
