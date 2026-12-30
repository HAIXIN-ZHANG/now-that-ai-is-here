---
name: Headers and Content-Type
line: The same text can be a web page or a pile of angle brackets.
need: Read one request and response
time: 25 min
out: A small server that says what’s inside everything it sends
checked: 2026-12-25
---
## Explanation

The gravy needed thickening, so in went two spoons of cornflour. Dinner was served. The gravy was sweet.

There are two glass jars by the stove. Same height, same shape, white powder in both. One’s cornflour and one’s icing sugar. The day you filled them, you didn’t see the point of a label. It’s your own kitchen. How could you get it wrong?

### Two jars, same contents

A server has the same trouble when it answers. A page, some data, a photo, they all travel as a string of numbers and look alike from the outside. So you stick a label on that says what’s in there. These labels are called headers, and the one that names the kind of contents is `Content-Type`.

Save this as `jars.mjs` and run `node jars.mjs`.

```js not-run
import http from 'node:http';

http.createServer((req, res) => {
  const type = req.url === '/a'
    ? 'text/plain'
    : 'text/html';
  res.setHeader('Content-Type', type);
  res.end('<b>two spoons</b>');
}).listen(3000, '127.0.0.1');
```

If you get `EADDRINUSE`, another program is using 3000. Leave it alone if you don’t know what it is. Change yours to 3001, and the addresses below to match.

Open `http://127.0.0.1:3000/a` in a browser and you see:

```text
<b>two spoons</b>
```

Now open `http://127.0.0.1:3000/b`. The angle brackets have gone and you’re left with two spoons in bold.

The server sent exactly the same characters both times. `/a` was labelled plain text, so the browser put it out as it came. `/b` was labelled a web page, so it went to work on the tags. Press Ctrl + C to stop the server when you’ve had a look.

### How to write the label

The broad kind goes before the slash and the particular one after. These are the ones you’ll meet most.

- **`text/html`** is a web page.
- **`text/plain`** is plain text, shown as it is.
- **`application/json`** is JSON, for programs to read.
- **`image/png` and `image/jpeg`** are pictures, each with its own name.
- **`multipart/form-data`** is a form with a file in it, packed one field at a time.

What if there’s nothing on the jar? The browser leans in for a sniff, looks at the first few characters and guesses. The official name for this really is sniffing. It’s often right, which is the trouble. Everything’s fine on your computer, and then somebody opens it in another browser.

### The text is fine. It’s the wrong dictionary

A label for text can have a bit more on the end, `text/html; charset=utf-8`. That says which dictionary to use to turn the numbers back into letters.

Try it with the word café. Turn it into numbers, then look them up in two different dictionaries. Save this one and the next as `.mjs` files and run them with `node`. They stop by themselves.

```js
const bytes = new TextEncoder().encode('café');
console.log(bytes);

const right = new TextDecoder('utf-8');
const wrong = new TextDecoder('windows-1252');
console.log(right.decode(bytes));
console.log(wrong.decode(bytes));
```

It prints:

```text
Uint8Array(5) [ 99, 97, 102, 195, 169 ]
café
cafÃ©
```

Four letters, five numbers. The numbers never changed. In the UTF-8 dictionary the last two belong together and make an é. The other one was common in Western Europe years ago. It takes numbers one at a time, so the same two come out as a pair of strangers.

So when `cafÃ©` turns up on a page, don’t rush to edit the text. It’s probably fine. See whether the label says `charset=utf-8`. JSON saves you the bother. It’s agreed to be UTF-8, so you don’t have to say.

### Label what you send, too

Requests can carry contents as well, and they have headers of their own. Here’s a small server that reads back whatever label you put on. We’ll post to it in two ways.

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.end(req.headers['content-type']);
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
const { port } = server.address();
const url = `http://127.0.0.1:${port}`;

const body = JSON.stringify({ spoons: 2 });
const plain = await fetch(url, {
  method: 'POST',
  body,
});
console.log(await plain.text());

const json = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body,
});
console.log(await json.text());
server.close();
```

It prints:

```text
text/plain;charset=UTF-8
application/json
```

We sent `{"spoons":2}` both times. The first had no label. `fetch` saw a piece of text and stuck on “plain text” for us. Many back-end frameworks only open things labelled JSON and put the rest to one side. So you definitely sent it, and they definitely tell you nothing came.

The code asks for `content-type`, all in lower case. Capitals don’t matter in header names, and Node.js turns them all to lower case before it hands them over.

### Other labels

A request often has a dozen or so headers. The browser adds most of them and you can leave them to it. Knowing a few makes the list less alarming.

| Header | What it’s saying |
|---|---|
| `Host` | The site I’m looking for. |
| `Accept` | The kinds of contents I’d like. |
| `User-Agent` | Which browser or program I am. |
| `Authorization` | My credentials. Cover this up before you take a screenshot. |
| `Content-Length` | How long the contents are. |

### Find the label from the symptom

| What you see | Look here first |
|---|---|
| A whole page of angle brackets | A web page labelled `text/plain`. |
| Accents turned into things like `Ã©` | `charset=utf-8` is missing, or the file itself was saved in another encoding. |
| You click a link and it downloads instead of opening | It’s labelled as something browsers don’t display, such as `application/octet-stream`. |
| `Unexpected token '<', "<!doctype "... is not valid JSON` | You were promised JSON and got a web page. Probably an error page or a sign-in page. |
| `Cannot set headers after they are sent to the client` | The parcel had already gone when you thought of the label. `setHeader` goes before `end`. |

## Topic · Headers and Content-Type

### Before we start

Have you ever opened a page and found odd symbols where an accent or a curly quote should be?

### Starting code

Make a new folder, open it in VS Code and add this file. Keep the two dots on Zoë.

server.mjs

```js
import { createServer } from 'node:http';

const page = '<h1>Course enrolment</h1><p>English with Zoë. Places left: 3</p>';
const courses = [{ id: 1, name: 'English', seats: 3 }];

const server = createServer((request, response) => {
  if (request.url === '/courses') {
    response.end(JSON.stringify(courses));
    return;
  }
  response.setHeader('Content-Type', 'text/plain');
  response.end(page);
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000'));
```

Run node server.mjs and leave it open. After a change, stop it and run it again.

### Quick checks

1. (Step 1) A file called `menu.html` arrives with the label `text/plain`. What does the person see?
2. (Step 2) The text was saved as UTF-8, and the label says `charset=windows-1252`. What happens to an é?
3. (Step 3) You send JSON with `fetch` and no label. In the Payload the name's plainly there, and the server says it's missing. Why?

### Goals

- Write the right Content-Type for a page and for JSON.
- When text is garbled or a page has no layout, know which line to check first.

### Leave out

Caching headers, compression, file upload formats and security headers.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the home page, see why it has no layout and fix it | “Course enrolment” is a large heading and there are no angle brackets |
| 2 | Leave out the text encoding, then add it, and watch Zoë's name. Give /courses the right type too | Zoë reads correctly, and the response headers for /courses show application/json |
| 3 | Write an address that accepts JSON and refuses the wrong type | With the right type it replies “Received: Lin”. Without it, 415 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Headers are labels on the outside of a parcel. Content-Type says what's in it, and the browser unpacks by the label. A page is text/html, plain text is text/plain, JSON is application/json. Hints in order: open Network in Inspect, refresh, click the first row and read Response Headers. What does it say now, and what should it say? Change the setHeader line.

Ask before moving on: Not a letter of the content changed. Why does it look completely different?

Listen for: The browser goes by the label. Once it said web page, it read the tags.

**Step 2**

Text travels as numbers, so say which dictionary turns them back. Everyone uses UTF-8 now. Write `text/html; charset=utf-8`. Hints in order: leave charset out first and look at the ë. Some browsers guess right. If yours does, note “not garbled this time”. Add it and look again. JSON is agreed to be UTF-8, so application/json is enough.

Ask before moving on: If your browser guessed right, can you leave it out?

Listen for: No. Another browser may not. Say it and nobody has to guess.

**Step 3**

Requests have contents and need a label too. The server reads the label, then decides how to unpack. Headers that arrive are in request.headers, all lower case. 415 means I don't take that format. If I haven't read a body before, give me this.

```js
async function readBody(request) {
  let text = '';
  for await (const part of request) text += part;
  return text;
}
```

Use it with `const text = await readBody(request);`, and add async to the function around it. Hints in order: use the address /signup and the method POST. Write `const type = request.headers['content-type'] ?? '';` and check it with `type.startsWith('application/json')`. Send `curl -i -H 'Content-Type: application/json' -d '{"name":"Lin"}' http://localhost:3000/signup`, then again without the -H part. Check the method as well, or opening /signup in a browser goes in too. If invalid JSON stops the server, catch the error with try and reply 400. Headers must be set before end.

Ask before moving on: Without -H, which label did curl put on for you?

Listen for: application/x-www-form-urlencoded, the default format for forms. You can see it with -v.

### Quick check answers (for the AI only)

1. The tags, angle brackets and all. The browser goes by `Content-Type`, not by the name of the file.
2. It turns into two odd characters. `charset` says how to turn the numbers back into letters, and that's the wrong way for these.
3. `fetch` labelled it as plain text, so the server didn't read it as JSON and found nothing. Write `Content-Type: application/json`.

### Explain it back

An API did return data, but the front end says it isn't JSON. Where do you look first? What is the Content-Type header for?

For the AI only: The response's Content-Type and body in Network. Often a web page came back because something failed. The header tells the other side what kind of data the body is, so it knows how to read it.

### Next

Looking at requests in the Network panel
