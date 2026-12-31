---
name: Getting data with fetch
line: The server said there’s no such page. The program thought it had one.
need: await, and JSON
time: 30 min
out: A function that gets the data, or explains why it couldn’t
checked: 2026-12-24
---
## Explanation

The parcel’s here. It’s a good weight and it’s been taped up properly. You’ve waited a week for these teacups.

Inside is a card, held down by a paperweight. We’re very sorry, your teacups were broken. Please accept this small gift in the meantime.

As far as the courier’s concerned, this one’s marked “Delivered”. They’re not wrong.

### The box comes first. The cup is inside

`fetch` asks a web address for something. Here we open a little shop of our own to ask. The first part is the shop and the shopping starts below it. Save this as `cup.mjs` and run `node cup.mjs`.

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const found = req.url === '/cup';
  res.statusCode = found ? 200 : 404;
  const cup = { item: 'teacup', left: 4 };
  const card = { sorry: 'broken' };
  res.end(JSON.stringify(found ? cup : card));
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
server.unref();
const shop = `http://127.0.0.1:${server.address().port}`;

const box = await fetch(shop + '/cup');
console.log(box.status, box.ok);
const cup = await box.json();
console.log(cup.item, cup.left);
```

It prints:

```text
200 true
teacup 4
```

There are two waits. The first `await` is for the box, the response. Has it arrived, what labels are on the outside, what’s the status code? What’s inside may still be on the road.

The second `await` is for the unpacking. `box.json()` collects all of the contents and turns them from JSON into an object. If the contents aren’t JSON, `box.text()` gives you the words just as they are.

You can only unpack a box once. Go back for another look and you’ll be told `Body has already been read`. So put what you took out into a variable and leave the box alone.

### Broken still counts as delivered

Carry on from there and ask for something the shop doesn’t have.

```js continues
const second = await fetch(shop + '/pot');
const pot = await second.json();
console.log(pot.item);
```

It prints:

```text
undefined
```

There’s no error. The server said 404 loud and clear and enclosed a card saying sorry, and `fetch` still calls that a successful delivery. I went, they answered, I brought back what they gave me. Whether that was a teacup or a card is none of its business.

So the program takes the card, looks for `item`, doesn’t find one and carries on. The page ends up saying “undefined, undefined left”.

Before you unpack, have a look at `ok`.

```js continues
const third = await fetch(shop + '/pot');
if (!third.ok) {
  console.log('No luck, the shop says', third.status);
}
```

It prints:

```text
No luck, the shop says 404
```

`ok` is `true` only when the status code is between 200 and 299. In a function of your own you’d usually throw an error here and not print, so that whoever called it finds out.

### The road’s closed and there isn’t even a box

There’s another way to fail, where the courier never reached the shop. You’re offline, the address is wrong or the server isn’t running. That’s when `fetch` throws an error.

```js
try {
  await fetch('http://127.0.0.1:59998');
  console.log('Somebody answered');
} catch (error) {
  console.log(error.message);
  console.log(error.cause.code);
}
```

It prints:

```text
fetch failed
ECONNREFUSED
```

Nobody normally uses port 59998. If yours prints “Somebody answered”, some program happens to be on it. Try another number. There’s no need to shut anything down.

`fetch failed` tells you next to nothing. The real reason is in `cause`, where `ECONNREFUSED` means it knocked and nobody came to the door. Browsers say even less. Chrome gives you `Failed to fetch` and you have to look in the Network panel.

A request blocked by CORS comes this way too, with the very same message.

### Three endings, three different things to say

| What happened | What it looks like in the code | What to tell the user |
|---|---|---|
| Couldn’t connect | `fetch` throws an error and there’s no `response` | Can’t connect. Check your internet and try again in a bit |
| Connected, and the other side said no | `ok` is `false`, and `status` says what kind of no | Go by the status code. There’s no such thing, or you need to sign in first |
| The other side said yes, but what came back can’t be read | `json()` throws an error | It’s a problem with the site. Try again another time |

Roll all three into “Something went wrong” and all a user can do is press the button again and again. Only for the first of them might that really help.

### When what comes back looks wrong

| What you see | What it probably is |
|---|---|
| `Promise { <pending> }` | There’s no `await` in front of `json()`. Unpacking takes time as well. |
| `Unexpected token '<'` | You were sent a web page and not JSON. Check the status code, then use `text()` to see what it says. |
| `Failed to parse URL from /cup` | You gave Node.js half an address. A browser fills in the rest from the site you’re on. Node.js isn’t on a site, so write the whole thing. |
| It goes on and on, with no result and no error | The other side isn’t answering, and you never said how long you’d wait. Write `fetch(url, { signal: AbortSignal.timeout(5000) })` and if it isn’t done in five seconds, it counts as a failure. |

## Topic · Getting data with fetch

### Before we start

Have you ever opened a web page and got a 404? Who was telling you that?

### Starting code

Create a new folder, open it in VS Code and make these two files.

server.mjs

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  const found = req.url === '/courses';
  res.writeHead(found ? 200 : 404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(found ? [{ name: 'English', left: 3 }] : { error: 'No such page' }));
}).listen(4000, '127.0.0.1', () => console.log('http://127.0.0.1:4000'));
```

get.mjs

```js
const response = await fetch('http://127.0.0.1:4000/courses');
console.log(response);
```

Run node server.mjs. Then open a second terminal and run node get.mjs. server.mjs is a small server to practise on, and there's no need to understand it yet. Stop it with Ctrl+C when you've finished.

### Quick checks

1. (Step 1) You have a response. How do you get the data out of it?
2. (Step 2) Your sign-in has run out and the server answers 401. Does the `try…catch` around `fetch` catch it?
3. (Step 3) When does fetch throw an error?

### Goals

- Get data back and use it as an object.
- Tell "couldn't connect" from "connected, but the other side said no".

### Leave out

Sending data, signing in, cross-origin requests and cancelling a request.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch>
<https://developer.mozilla.org/en-US/docs/Web/API/Response/ok>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Print the status code, then take out the courses and print the first one's name | See 200 and English |
| 2 | Change the address to /nothing and see whether there's an error. Then add a check that throws when the answer is no | On a 404 the error you throw includes 404 |
| 3 | Turn it into a function, loadCourses(), then stop the server and run it again. Explain both failures in plain words | You've tried all three: data, a 404 and no server. Each says something different |

### Tutor notes and answer key (for the AI only)

**Step 1**

fetch first gives you an envelope, the response. What's inside has to be opened separately. You wait for the envelope and you wait to read the contents, so there are two awaits. Hints in order: the status code is response.status. `const courses = await response.json();`. It's an array, so take the first item. If both commands go into one terminal, nothing will happen, because the server has to stay running. Open a second one. EADDRINUSE means the port is taken, probably by a server they didn't stop earlier.

Ask before moving on: Leave out the second await. What do you get?

Listen for: A promise, not the courses yet.

**Step 2**

Have them guess first: the server says no, so does fetch throw? Neither a 404 nor a 500 makes fetch throw. You check response.ok yourself. Hints in order: response.ok is true between 200 and 299. Check it before reading the contents. ``throw new Error(`The server answered ${response.status}`)``. Reading the same response with json() twice gives an error.

Ask before moving on: Without the check you go straight to courses[0].name. What does the user see?

Listen for: A TypeError they can't make sense of, with no connection to the real reason.

**Step 3**

State the task only. When there's no connection at all, such as being offline or the server not running, fetch itself throws and there isn't even a response. Hints in order: press Ctrl+C in the server's terminal. See what error.message says with the server stopped. Put the fetch line in a try of its own, and if it's caught say Can't connect.

Ask before moving on: Which of these two failures is worth asking the user to try again?

Listen for: No connection might work next time. Here the 404 means the address is wrong, and until that changes, trying again gives the same answer.

### Quick check answers (for the AI only)

1. `await response.json()`. You have to wait for the reading, too.
2. No, `fetch` didn't throw anything. You have to look at `response.ok` yourself.
3. When it never got through at all, because the network's down, say, or the server isn't running.

### Explain it back

The server answered 404. Did fetch succeed or fail? Does fetch throw an error on a 404?

For the AI only: The connection worked, but what you asked for isn't there. No, it doesn't throw. It only rejects when the request fails, so I check response.ok myself.
