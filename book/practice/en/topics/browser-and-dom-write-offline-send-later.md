---
name: Write it down now, send it later, never twice
line: “It didn’t go through. Please press again.” So you press again, and now the shop’s got two.
need: Have done “IndexedDB: a small database in the browser”, and can follow a fetch
time: 60 min
out: A page that still takes books with no network, sends them by itself when it’s back, and leaves only one of each in the shop
checked: 2026-12-31
---
## Explanation

There was a lighthouse, and the keeper saw a boat once a week.

When he was out of something, he wrote a note and gave it to the boat: two drums of kerosene. The next week the boat came, and there was no kerosene, and nobody had said anything. The note must have gone over the side, he thought. So he wrote another one: two drums of kerosene.

The week after that the boat came, and they rolled four drums up the jetty.

### No answer doesn’t mean it never got there

The note had got there. What went over the side was the reply.

From the lighthouse, the two look exactly the same. Nothing happens. It’s like that for a web page as well. When a `fetch` fails, perhaps what you said never arrived. Perhaps it arrived and it’s all been done, and only the answer got cut off on the way back. The browser can’t tell which. So take “It didn’t go through. Please press again.” It doesn’t actually know the first half, and the second half causes trouble.

And if you don’t send it again, you’re afraid it really never got there.

### In your own notebook first

He bought himself a notebook. When he was out of something, he wrote it in there first, and then copied it onto a note for the boat. Whether the boat came or not, and whether the note arrived or not, the line in the notebook was still there. Only when there was a reply did he tick it off.

On a page, the notebook’s IndexedDB. When somebody presses the button, save it first, tell them “written down” as soon as it’s saved, and only then go and send it. This is called an outbox. There’s one in your email.

You have to be honest about one thing. Once it’s saved, that’s “written down, not sent yet”. Only when the shop has said yes is it “delivered”. If you write “done” for the first one as well, they’ll go home with an easy mind, and the notebook will still be in a phone with no signal.

### Every line has a number

Something has to change at the shop’s end too. Every line in the notebook has a number, and he copied that onto the note as well: number 17, two drums of kerosene.

When the shop gets a note, they look it up first. Have we sent out number 17? If they have, they write another reply, and leave the drums where they are.

```js
const shop = new Map();
const receive = (note) => {
  if (!shop.has(note.no)) shop.set(note.no, note.what);
  return note.no;
};

const note = { no: 17, what: 'two drums of kerosene' };
receive(note);
receive(note);
console.log(shop.size, shop.get(17));

receive({ no: 18, what: 'two drums of kerosene' });
console.log(shop.size);
```

It prints:

```text
1 two drums of kerosene
2
```

The same note comes twice and it’s written down once. Number 18 says two drums of kerosene as well, and that really is another two. So what they go by is the number, not what’s on the note.

The number has to be there when he writes the line, not when he sends it. If every sending gets a new number, you might as well not have any.

It only keeps out the second one because the shop remembers. If they throw out their old books and number 17 comes again, it’s new.

### When does the boat come?

If `navigator.onLine` says `false`, you really are cut off. If it says `true`, that only means the cable’s plugged in, not that you can get as far as the shop. So don’t ask it first. Just go ahead and send, and if it doesn’t get there, keep it.

Then choose a few moments to try: when the page opens, when something’s just been written down, when the browser says “we’re back online”. And have a button, so people can do it themselves.

While the page is closed, nobody’s sending. Some browsers have a thing called background sync that sends even then, but Safari and Firefox don’t have it, so you can’t count on that alone.

### There’s one line the shop can’t make out

Once he’d written “one of those things”. The shop wrote back that they didn’t know what he meant.

If they don’t know what it means, sending it a hundred times won’t help. And if he’d been stubborn about it, and wouldn’t go on to the next line until this one was done, there’d have been no kerosene, no flour and no letters either.

So keep them apart. If nobody answered, or the shop’s in a muddle itself, keep it, and send it with the next boat. If the shop’s looked at it and said no, put it to one side, write down why so somebody can read it, and send the rest as usual.

By that winter the notebook had got to number 212. He was still on the fourth drum of kerosene in the spring.

## Topic · Write it down now, send it later, never twice

### Before we start

1. You press Submit, it goes round and round for ages, and then it says it failed. Do you press it again?
2. Have you got Node.js? Which browser do you use?

### Starting code

It's the page for listing old books at the second-hand bookshop, and people use it in the basement. The manager says that some books are down twice in the shop's list, and there's only one on the shelf. And some books were written down, and aren't in the list at all.

Go to wherever you keep your practice things, and make a new folder. Don't put this in `book-intake` from the last topic:

```bash
mkdir book-outbox &&
cd book-outbox
```

Make five files in it. `server.mjs` is the shop's end. If you put `lose` after it when you start it, it writes down new books just the same, and the answer gets lost on the way back:

```js
import { createServer } from 'node:http';
import { existsSync, readFileSync, readFile, writeFileSync } from 'node:fs';

// Start it with `node server.mjs lose`, and the answer to a new book gets lost on the way back.
const lose = process.argv[2] === 'lose';
const books = existsSync('shop.json') ? JSON.parse(readFileSync('shop.json', 'utf8')) : [];
const types = { html: 'text/html', js: 'text/javascript' };
const pages = { '/': 'index.html', '/app.js': 'app.js', '/db.js': 'db.js', '/send.js': 'send.js' };

function take(book) {
  if (book.title.length > 40) return [400, { error: 'a title can have 40 letters at most' }];
  books.push(book);
  writeFileSync('shop.json', JSON.stringify(books, null, 2));
  return [201, { id: book.id }];
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const reply = (status, type, body) => {
    response.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'close' });
    response.end(body);
  };
  if (request.method === 'POST' && pathname === '/books') {
    let text = '';
    for await (const part of request) text += part;
    const [status, body] = take(JSON.parse(text));
    if (lose && status === 201) return request.socket.destroy();
    return reply(status, 'application/json', JSON.stringify(body));
  }
  if (pathname === '/shop') return reply(200, 'text/plain', `Books in the shop: ${books.length}\n` + books.map((book) => book.title).join('\n'));
  const file = pages[pathname];
  if (!file) return reply(404, 'text/plain', 'There is no such page');
  readFile(file, (error, content) => error ? reply(500, 'text/plain', error.message) : reply(200, types[file.split('.')[1]], content));
}).listen(5191, '127.0.0.1', () => console.log('http://localhost:5191'));
```

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Old books in</title>
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <h1>Old books in</h1>
    <form>
      <label>Title <input name="title" required></label>
      <button>Write it down</button>
    </form>
    <button id="send">Send now</button>
    <p id="note" role="status"></p>
    <ul></ul>
    <p><a href="/shop" target="_blank">The shop's list</a></p>
  </body>
</html>
```

`db.js`, what we did in the last topic. It's been written already, and doesn't change:

```js
function done(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const request = indexedDB.open('book-outbox', 1);
request.onupgradeneeded = () => request.result.createObjectStore('records', { keyPath: 'id' });
const db = await done(request);

// If there's one with this number, take its place. If not, add it.
export function save(record) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    tx.objectStore('records').put(record);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}

// The first one written down comes first.
export async function all() {
  const records = await done(db.transaction('records').objectStore('records').getAll());
  return records.sort((a, b) => a.at - b.at);
}
```

`send.js`, which sends one of them to the shop:

```js
export function post(record) {
  return fetch('/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(10_000),
  });
}
```

`app.js`:

```js
import { all, save } from './db.js';
import { post } from './send.js';

const form = document.querySelector('form');
const note = document.querySelector('#note');
const words = { waiting: 'not sent yet', sent: 'delivered', refused: 'the shop said no' };

async function show() {
  document.querySelector('ul').replaceChildren(...(await all()).map((record) => {
    const line = document.createElement('li');
    line.textContent = `${record.title}: ${words[record.state]}${record.why ? ', ' + record.why : ''}`;
    return line;
  }));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const record = { id: crypto.randomUUID(), at: Date.now(), title: form.elements.title.value.trim(), state: 'waiting' };
  try {
    const response = await post(record);
    note.textContent = response.ok ? 'Delivered' : "It didn't go through. Please press again.";
    if (response.ok) form.reset();
  } catch {
    note.textContent = "It didn't go through. Please press again.";
  }
});

await show();
```

Run `node server.mjs` and open `http://localhost:5191` in an ordinary window. Press Ctrl + C to stop it, and that can be our “no signal”. The shop's list is at `/shop`, and it's kept in `shop.json` as well.

### Quick checks

1. (Step 1) You're paying, it goes round and round, and in the end it says it timed out. Has the money gone?
2. (Step 2) You wrote a diary entry offline and pressed Save. Should the page say “Synced” or “Saved on this phone”?
3. (Step 3) Just before each sending, you make a number with `crypto.randomUUID()`, and the server goes by the number. Can there still be two?
4. (Step 4) You're connected to the hotel Wi-Fi, but haven't signed in on their web page yet. What's `navigator.onLine`, most likely?
5. (Step 5) The server answers with a 503. Do you put this one to one side, or keep it and send it again?

### Goals

- Write things down with no network, and have them sent by themselves when it's back.
- Send again when an answer's been lost, and still have only one on the server.
- Tell which failures to try again and which to tell somebody about, and not let one hold up the rest.

### Leave out

Opening the page with no network (Service Workers), what to do when two people have changed the same one, and how to send changes and deletions.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine>
<https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API>
<https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API>
<https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Bring on both things the manager told us about: stop the server and write down a book. Then start it with `node server.mjs lose` and do what the page says, “press again” | One book was written down and isn't in the shop's list. The other's in there twice. I can say why the page said the same thing both times |
| 2 | On pressing the button, first save it with `db.js`, and then send it. Write down three books with the server stopped, start it, and press “Send now” | All three say “not sent yet” first and “delivered” after I press it. There are exactly three in the shop's list. After a refresh they're still there |
| 3 | Start it with `lose`, write down a book, press “Send now” again, and see how many are in the list. Change `server.mjs`, and do it all over again | Two before the change, one after it, and the page goes from “not sent yet” to “delivered” as well |
| 4 | Without anybody pressing: send when the page opens, and when the network's back. Only one page sends at a time | I cut off the network in the developer tools, write down a book, connect again and leave the page alone. It turns into “delivered” by itself |
| 5 | Write down a book with a title longer than 40 letters, and then an ordinary one. Have the one the shop won't take say why, without holding up the others | Before the change both say “not sent yet”. After it, one says “the shop said no” and why, and the other “delivered” |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask me to press it the way people in the shop would, before I look at the code. When the server's stopped, leave the page open and don't refresh it, because then it won't open again.

Be sure to say: when there's no answer, it may be one of three things. It never got there. It got there, and the answer was lost. It's still on the way. The browser can't tell which. Hints in order: the shop's list is at `/shop`, and you can only see it with the server on. With `lose` on, press twice and look at the list again. Do those two books have the same `id` in `shop.json`?

Listen for: They don't. Every press made a new number, and the shop took them for two different books.

Ask before moving on: If the message said “it may not have gone through”, would that be enough?

Listen for: It'd be honest, and people still wouldn't know whether to press. We have to make it so that sending again does no harm.

**Step 2**

Give the request only, and let me write it: in `send.js`, add a `sendAll` that sends the `waiting` ones, one after another, and changes them to `sent` when it's worked. In `app.js`, pressing the button only saves, and says “Written down” once it's saved.

Be sure to say: save it first, then send it. The other way round, if the page is closed halfway through the sending, that line isn't in the notebook. Hints in order: `(await all()).filter(…)` picks out the `waiting` ones. If there's no answer when you send, `return`, and don't send the ones after it either, because the network's probably gone. To change the state, `save({ ...record, state: 'sent' })`. The number's the same, so it takes the old one's place.

What it might look like. In `send.js`, `post` stays as it is, and these go before and after it:

```js
import { all, save } from './db.js';
```

```js
export async function sendAll() {
  for (const record of (await all()).filter((one) => one.state === 'waiting')) {
    let response;
    try {
      response = await post(record);
    } catch {
      return;
    }
    if (!response.ok) return;
    await save({ ...record, state: 'sent' });
  }
}
```

In `app.js`, `import { post }` becomes `import { sendAll }`, and there's a new `go`:

```js
async function go() {
  await show();
  await sendAll();
  await show();
}
```

In the part for submitting, after `record` has been made, everything from `try` to the last curly bracket of the `catch` becomes:

```js
  await save(record);
  form.reset();
  note.textContent = 'Written down';
  await go();
```

In front of the last line, `await show();`, add:

```js
document.querySelector('#send').addEventListener('click', go);
```

Ask before moving on: It's saved and hasn't been sent, and somebody clears the browser's data. What happens?

Listen for: It's gone, and the shop doesn't know there ever was one. That's why “not sent yet” has to be on the page, so people know they can't go home yet.

**Step 3**

Ask me to guess first: the number's been made by the time you press now, so if it's sent again, how many will the shop have? Then go and look.

Be sure to say: the number's made at the page's end, and whether anybody goes by it is up to the shop's end. You need both, and one alone is no use. A second one has to be answered with “fine” too, not with an error, or the page will go on sending it for ever. Hints in order: change `take`, and look in front of the `books.push` whether there's one with the same `id`. If there is, answer 200 and that number, and don't add another. Stop the server first, delete `shop.json`, then start it with `lose` and do it all over again.

What it might look like:

```js
if (books.some((one) => one.id === book.id)) return [200, { id: book.id }];
```

Be sure to say: there's only one program here, and it does one thing at a time, so it's all right to look first and then add. A real server has several copies of the program running, two of the same come in at the same moment, and both see “not here”. It takes a unique constraint in the database to stop that.

Ask before moving on: If the title's the same and the number isn't, should that count as the same one too?

Listen for: No. The shop may really have two of the same book.

For paying, it's the same idea, in “One payment, charged once”.

**Step 4**

Tell me first: `online` is the browser saying “the network's back”. It's only a nudge, and doesn't promise that you can get as far as the shop. Hints in order: `window.addEventListener('online', go)`. Change that last `await show()` to `await go()`, so it sends once when the page opens. To cut off the network, go to Network in the developer tools and change No throttling to Offline. Not every browser has that, so use Chrome for it. Turning off your computer's Wi-Fi doesn't work, because the server's on this very computer.

For several going at once, just give me the code. `sendAll` gets a new name, `sendWaiting`, and something goes round the outside:

```js
// Only one page sends at a time.
export function sendAll() {
  return navigator.locks.request('book-outbox', sendWaiting);
}
```

Be sure to say: this lock is for several tabs in the same browser, and all it does is save trips for nothing. What stops there being two is still the number.

Ask before moving on: The network's been fine all along, and it was the shop's server that stopped and started again. Does `online` go off, and when does that book get sent?

Listen for: It doesn't, because the network was never gone. It waits until the next book's written down, or the page is opened again, or somebody presses. A real project would have a timer as well that tries every so often, and waits longer each time.

**Step 5**

Ask me to look first, and not hurry to change it: the long one can't get through, so why hasn't the one after it been sent either?

Be sure to say: when there's no answer, or it's 500 or more, that's to do with the shop or the road there, so keep it and come back. A 400 means the shop's looked at it and says it's no good, and sending it again won't change that. Put it to one side, and tell people why. Hints in order: there are three cases, `response.ok`, `response.status === 400`, and anything else. The reason's in `(await response.json()).error`. `app.js` shows `why` already.

What it might look like, instead of the two lines after the `try`:

```js
    if (response.ok) {
      await save({ ...record, state: 'sent' });
    } else if (response.status === 400) {
      await save({ ...record, state: 'refused', why: (await response.json()).error });
    } else {
      return;
    }
```

Ask before moving on: It answers 401, they've been signed out. To one side, or keep it?

Listen for: Keep it. There's nothing wrong with what's in it. Have them sign in again, and then carry on sending.

To clear up: stop `server.mjs`. In Application, delete `book-outbox` under `localhost:5191`. It's got the titles in it that you wrote down while practising.

### Quick check answers (for the AI only)

1. You don't know. It may have gone, and only the answer didn't arrive. Look that payment up first, and don't pay again.
2. “Saved on this phone”. It hasn't been sent, and you won't see it on another one.
3. Yes. Every sending has a new number, and the server can't tell it's the same one. The number has to be made when it's written down, and stay with it.
4. Most likely `true`. It only knows that you're connected, not whether you can get out.
5. Keep it and send it again. With a 503 the server can't cope just now. There's nothing wrong with what's in it.

### Common mistakes (for the AI only)

- Making the number in `post`, so there's a new one for every sending.
- Deleting it from the notebook when it's been delivered. It's gone from the page too, and people think it was never written down. Leave it there with “delivered”, and clear it out in a few days.
- Answering the second one with a 409. The page takes it for a failure, and keeps on coming back.
- Changing the title of one that's been sent and had no answer. The number's the same, the shop may have the old title down already, and the new one's taken for a repeat and thrown out. If you want to change it, wait until you've heard.
- Saying “it's guaranteed to be sent only once”. It may be sent several times. The shop writes it down once, and only as long as it remembers the number.

### Explain it back

Somebody says, “I pressed it once. Why are there two?” Which two things do you look at first? And how do you let people work offline without creating duplicates?

For the AI only: whether the two have the same number. If they don't, the page made a new number for each sending. If they do, the server didn't go by it. To let people work offline, I save the record locally with an ID first, then send it when there is a connection. If the reply gets lost, I send the same ID again, and the server stores each ID only once. Requests may repeat, but records don't.

### Next

That's the end of the browser list. If you'd like to see the same idea used on money, go on to “One payment, charged once”.
