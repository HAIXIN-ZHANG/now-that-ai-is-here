---
name: IndexedDB: a small database in the browser
line: There’s no signal in the basement. Where do thirty books go in the meantime?
need: Have used localStorage, and can write async and await
time: 55 min
out: A page for listing old books that keeps the photos too, and doesn’t lose anything when you refresh
checked: 2026-12-31
---
## Explanation

The best thing in the old hardware shop is the wall behind the counter. It’s all little drawers. Washers, hinges, cup hooks, one kind in each. The man who gets them out for you has his back to you, reaches up, and there it is. He’s never had to start at the first drawer and work his way along.

You keep track of things at home too, on notes on the fridge door: out of milk, electricity due Thursday. Works very well.

Still, nobody’s ever tried to run a hardware shop off a fridge.

### When the notes don’t fit any more

`localStorage` is the note on the fridge. Write a line, have a look, very handy. It only takes text, a site gets about 5 MB (that’s what MDN said in January 2026), and to change one letter you write the whole note out again. A photo won’t go in at all. Put it through `JSON.stringify` and it turns into a pair of empty curly brackets, and nothing tells you.

If you’ve got hundreds of things to write down, with photos, and you want to find them by name, the browser has a wall for that as well. It’s called IndexedDB.

### A wall, and a drawer for each thing

It’s a small database that lives in the browser, and there isn’t much to it:

- **A database** is one wall. It has a name, and a version number.
- **An object store** is a block of drawers on the wall. Objects go straight in, and so do photos and files. You don’t have to turn them into text first.
- **A key** is the number on a drawer. No two are the same.
- **An index** is another way to find things besides the number, by what they’re called, say.

Open any web page and paste this into the Console:

```js not-run
const open = indexedDB.open('hardware-shop', 1);

open.onupgradeneeded = () => {
  const drawers = open.result.createObjectStore('drawers', { keyPath: 'id' });
  drawers.createIndex('byName', 'name');
};

open.onsuccess = () => {
  const tx = open.result.transaction('drawers', 'readwrite');
  const drawers = tx.objectStore('drawers');
  drawers.put({ id: 'C7', name: 'washers', count: 900 });
  drawers.index('byName').get('washers').onsuccess = (event) => {
    console.log(event.target.result.id);
  };
  tx.oncomplete = () => console.log('all put away');
};
```

In Chromium you get two lines:

```text
C7
all put away
```

`put` puts something in, and if there’s one with the same number already, it takes its place. Write `add` instead, and it won’t have two with the same number.

### Call out, and wait for an answer

You may have noticed that nothing up there says “give me that”. It’s all “tell me when you’ve got it”.

The man’s busy. You hand him your list and stand to one side, and the person behind you can still ask where the paint is. Every step in IndexedDB is like that. First it gives you a slip, a request. When it’s done it calls `onsuccess`, and if it can’t be done, `onerror`. The page doesn’t freeze while it’s at it.

This way of writing is older than `await`, and it gets very wordy. So people wrap it up first, into something you can `await`, or use a small library that’s done it for them. `idb` and Dexie both have plenty of users. Inside, it’s still all this.

### It isn’t done until you’ve got the whole list

You need eight parts to mend the tap. He gets to the sixth, and they’re out of it. There’s no sense in sending you home with five. You can’t run water through five eighths of a tap.

That’s what a `transaction` is for. Everything on the same list works, or none of it does. If one thing can’t be had, the ones before it go back in their drawers. So when you see `onsuccess`, don’t say “saved” just yet. That’s one part off the list. Wait for `oncomplete`, and that’s the whole list.

There’s something else about him. He doesn’t wait. Stand at the counter and say “hang on, I’ll just make a phone call”, and as far as he’s concerned your list’s closed. In code, that’s an `await fetch(…)` in the middle. You come back and want to put in one more thing, and it says this one’s finished. Make your call first, and then go to the counter.

### You can’t move the drawers while there’s a customer

If you want another row of drawers, you put the version number up by one, and do the work in `onupgradeneeded`. That only runs when the version’s gone up.

The trouble is customers. Somebody’s got two tabs open. The old one’s still standing at the counter, the new one wants to move the drawers, and can’t. So it just waits, and there’s nothing at all on the page. You’ll hardly ever run into that on your own computer. The people who use your page run into it every day.

So write two sentences. While the new page is waiting, tell them “please close the other one first”. And when the old page hears that somebody wants to move the drawers, have it step aside by itself.

### The wall’s in their house

It’s on that one device, in that one browser. On another phone it isn’t there. They can open it and look, change things, or empty it. When the disk’s full, the browser might clear it out too, and it won’t ask you first. Safari doesn’t mess about: with its tracking protection on, once you’ve used the browser for seven days without touching your site, whatever scripts have stored is deleted.

In a private window, it’s gone when you close it. Some of them won’t even take photos. So when something can’t be saved, say so, and don’t quietly carry on as if it had been.

Anything that matters is only sitting down here for a rest. When there’s signal again, it still has to go back to the shop.

## Topic · IndexedDB: a small database in the browser

### Before we start

1. What have you kept in `localStorage`? Why does an array need `JSON.stringify` first?
2. Have you got Node.js? Which browser do you use?

### Starting code

A second-hand bookshop buys in old books, and they pile up in the basement, where there's no signal. The people who work there list them on a web page: the title, which shelf, and a photo of the cover. At the moment one refresh is enough, and whatever they've just written down is gone.

Go to wherever you keep your practice things, and make a new folder:

```bash
mkdir book-intake &&
cd book-intake
```

Make four files in it. `server.mjs` only hands the other three to the browser:

```js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/db.js': ['db.js', 'text/javascript'] };

createServer(async (request, response) => {
  const found = files[new URL(request.url, 'http://localhost').pathname];
  if (!found) return response.writeHead(404).end();
  response.writeHead(200, { 'Content-Type': found[1] + '; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(await readFile(found[0]));
}).listen(5190, '127.0.0.1', () => console.log('http://localhost:5190'));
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
      <label>Shelf <select name="shelf"><option>A</option><option>B</option></select></label>
      <label>Cover <input name="photo" type="file" accept="image/*"></label>
      <button>Write it down</button>
    </form>
    <button id="only-a">Only shelf A</button>
    <button id="box">Take in a box</button>
    <p id="note" role="status"></p>
    <ul></ul>
  </body>
</html>
```

`app.js` looks after what's on the screen, and doesn't change this time:

```js
import { addBook, addBox, allBooks, booksOn } from './db.js';

const form = document.querySelector('form');
const note = document.querySelector('#note');

function show(books) {
  document.querySelector('ul').replaceChildren(...books.toSorted((a, b) => a.at - b.at).map((book) => {
    const line = document.createElement('li');
    line.textContent = `${book.title} (shelf ${book.shelf})`;
    if (book.photo) {
      const img = new Image(60);
      img.alt = '';
      img.src = URL.createObjectURL(book.photo);
      line.append(img);
    }
    return line;
  }));
}

async function run(work, done) {
  try {
    await work();
    note.textContent = done;
  } catch (error) {
    note.textContent = 'Not written down: ' + error.name;
  }
  show(await allBooks());
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { title, shelf, photo } = Object.fromEntries(new FormData(form));
  run(() => addBook({ id: crypto.randomUUID(), at: Date.now(), title, shelf, photo: photo.size ? photo : null }), 'Written down');
  form.reset();
});

document.querySelector('#only-a').addEventListener('click', async () => show(await booksOn('A')));

// Three books in a box. The third has the same number as the first: whoever stuck the labels on got one wrong.
document.querySelector('#box').addEventListener('click', () => {
  const box = ['Atlas', 'Roses', 'Chess'].map((title, i) => ({ id: ['b-1', 'b-2', 'b-1'][i], at: Date.now() + i, title, shelf: 'B', photo: null }));
  run(() => addBox(box), 'The whole box is written down');
});

note.textContent = '';
show(await allBooks());
```

`db.js` looks after putting away and getting out, and everything that has to change is in here:

```js
// For now it's only kept in a variable, and one refresh wipes it.
const books = [];

export async function addBook(book) {
  books.push(book);
}

export async function allBooks() {
  return books;
}

export async function booksOn(shelf) {
  return (await allBooks()).filter((book) => book.shelf === shelf);
}

export async function addBox(box) {
  for (const book of box) await addBook(book);
}
```

Run `node server.mjs` and open `http://localhost:5190` in an ordinary window, not a private one for now. If it says the port's taken, change 5190 to another number.

### Quick checks

1. (Step 1) You change the code in `onupgradeneeded` and leave the version number alone. Does it run after a refresh?
2. (Step 2) You're saving a voice recording. The `add` calls its `onsuccess`, and the page straight away says “Saved”. Is that safe?
3. (Step 3) Somebody says, “Since the update the page is just empty.” Refreshing doesn't help. Closing the browser and opening it again does. What is it, most likely?
4. (Step 4) Moving money means changing two accounts. You write it as two transactions, one after the other, one account in each. What can happen?

### Goals

- Keep records with photos in IndexedDB, and still have them after a refresh.
- Move the database up a version without getting stuck when there are two tabs open.
- Have several things saved together, or none of them.
- Say whether something belongs in `localStorage`, in IndexedDB or on the server.

### Leave out

Opening the page with no network (Service Workers), how what's been kept gets back to the server (that's the next topic), and how to write it with `idb` or Dexie.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB>
<https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction>
<https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write down one book, refresh, and see it's gone. Then in `db.js` open a database called `book-intake` and build a store called `books` | In Application, in the developer tools, I can see `book-intake` and an empty `books`. I refresh twice, and `building the drawers` was only printed once |
| 2 | Change `addBook` and `allBooks` to really putting away and getting out, and write down two books, one with a photo | After a refresh they're both there, and so is the photo. In a private window there isn't one |
| 3 | Go up to version 2, with an index for finding books by shelf. Leave the old page open and open a new one | The new page says “Please close the other book page first”. I close the old one and the list turns up by itself. Then I write the part that steps aside, and nobody has to close anything the next time |
| 4 | Press “Take in a box” and see how many it keeps. Change it so that it keeps all of them or none | Before the change there are two more, and after it not a single one. I put the wrong number right, and all three are there |
| 5 | Find a place for six things: `localStorage`, IndexedDB or the server | There's a reason for all six. I can say what this page still lacks before the people in the shop can really use it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: `indexedDB.open` wants a name and a version number. Only when I've never been there before, or the version's gone up, does it call `onupgradeneeded`, and that's the only place where you can build drawers.

Be sure to say: none of its steps gives you the result straight away. It gives you a request, and calls you when it's done. Give me these two, wrapped up already, to paste at the very top of `db.js`, and only go on when I understand them:

```js
// Turn "call me when it's done" into something you can await.
function done(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// It only counts once the whole thing has settled.
function finished(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
```

Hints in order: `indexedDB.open('book-intake', 1)`. In `onupgradeneeded`, write `request.result.createObjectStore('books', { keyPath: 'id' })`, and print a line that says “building the drawers”. `keyPath: 'id'` means use the `id` in the object as its number.

What it might look like:

```js
function open() {
  const request = indexedDB.open('book-intake', 1);
  request.onupgradeneeded = () => {
    console.log('building the drawers');
    request.result.createObjectStore('books', { keyPath: 'id' });
  };
  return done(request);
}

const db = await open();
```

In Firefox and Safari that panel's called Storage. Tick “Preserve log” in the Console, or a refresh wipes it.

Ask before moving on: Why didn't it print anything on the second refresh?

Listen for: It's on version 1 already, and that hasn't gone up, so nobody calls it.

**Step 2**

Give the request only, and let me write it. The old `books` array goes.

Be sure to say: writing needs `'readwrite'`, and for reading you don't put anything. `addBook` has to wait for `finished(tx)`. Waiting for the `onsuccess` of `add` isn't enough: that only says this one thing's done, and the whole lot may still go back.

Hints in order: `db.transaction('books', 'readwrite')` starts one job. `tx.objectStore('books').add(book)`. To read everything, `getAll()`, and hand that to `done`.

What it might look like:

```js
export async function addBook(book) {
  const tx = db.transaction('books', 'readwrite');
  tx.objectStore('books').add(book);
  await finished(tx);
}

export async function allBooks() {
  return done(db.transaction('books').objectStore('books').getAll());
}
```

`getAll` gives them in the order of their numbers, and the numbers are random, so `app.js` sorts them again by `at`.

We've tried it in a private window in WebKit. A book with a photo can't be saved, and the page says “Not written down: UnknownError”. Without a photo it can. That isn't something I've written wrong.

Ask before moving on: Why don't you have to turn the photo into text first?

Listen for: IndexedDB can keep files and objects as they are. `localStorage` can only keep text.

**Step 3**

Tell me first: at the moment, to find shelf A, it gets everything out and then picks, photos and all. An index is another way of finding, and only gets out what matches. With a few books you won't notice. With a few hundred photos you will.

Don't close the page from step 2 yet. That's the “old page”. Make the change, and then open another one.

Be sure to say: when the shape of the drawers changes, the version has to go up. `event.oldVersion` is the version this person's on now, and you bring them up one version at a time. Somebody who's never been there starts from 0, and needs both.

Hints in order: `open('book-intake', 2)`. A store that's there already you get from `request.transaction.objectStore('books')`, and then `createIndex('shelf', 'shelf')`. In `request.onblocked`, write a sentence for people to read.

What it might look like. `open` becomes this:

```js
function open() {
  const request = indexedDB.open('book-intake', 2);
  request.onupgradeneeded = (event) => {
    console.log('changing the drawers, from version', event.oldVersion);
    if (event.oldVersion < 1) request.result.createObjectStore('books', { keyPath: 'id' });
    if (event.oldVersion < 2) request.transaction.objectStore('books').createIndex('shelf', 'shelf');
  };
  request.onblocked = () => {
    document.querySelector('#note').textContent = 'Please close the other book page first';
  };
  return done(request);
}
```

The line in `booksOn` becomes:

```js
return done(db.transaction('books').objectStore('books').index('shelf').getAll(shelf));
```

Once I've seen that sentence, I close the old page and the new one sorts itself out. Then ask me to think: could we manage without having people close anything? After that, give me `versionchange`, which goes after `const db = await open();`:

```js
db.onversionchange = () => {
  db.close();
  document.querySelector('#note').textContent = 'There is a newer version of this page. Please refresh.';
};
```

To check it: refresh once, so that this page has the new part in it. Change the 2 to a 3 and open another page. The old one says “There is a newer version of this page. Please refresh.”, and the new one works straight away.

Ask before moving on: Why can't you just go and change the part for version 1, and put the index in there?

Listen for: For anybody who's on version 1 already, that part never runs again, and they'd never have the index. Only new people would.

**Step 4**

Ask me to guess first how many it'll keep when I press it. The third book has the same number as the first.

Be sure to say: at the moment every book has a transaction of its own. The first two work, the third doesn't, and you're left with most of a box. Put them all in the same transaction, and if one book doesn't work, they all go back.

First delete “Atlas” and “Roses” in Application, or after the change the very first book will bump into them.

Hints in order: start one transaction, and use it for all three `add`s. Don't `await` in the loop. At the end wait once for `finished(tx)`.

What it might look like, instead of the line in `addBox`:

```js
  const tx = db.transaction('books', 'readwrite');
  for (const book of box) tx.objectStore('books').add(book);
  await finished(tx);
```

Then have me try something: in the loop, in front of the `add`, put an `await fetch('/')`. It says `InvalidStateError`: the transaction's finished. Take it out again when I've seen it.

The wrong number is in `app.js`. Change the second `'b-1'` to `'b-3'`, and all three go in.

Ask before moving on: Suppose you had to ask the server about all three first, whether it's got them. How would you write that?

Listen for: Ask first. When all three answers are here, start the transaction, and put everything away in one go.

**Step 5**

Have me sort six things: dark or light. Three hundred books listed in the basement, with photos. The password for signing in. Whether this book's been sold. A long letter that's half written, with two pictures in it. How many books there are in the shop altogether.

Listen for: Dark or light goes in `localStorage`. The three hundred books and the letter go in IndexedDB for now, and get sent off when there's a network. The password doesn't go anywhere. Whether it's sold, and the total, are the same for everybody, so they go on the server.

Be sure to say: IndexedDB is on this device, in this browser. The browser may clear it out by itself, and people can change what's in it. `navigator.storage.persist()` asks the browser not to clear it by itself, and it can say no.

Hints in order: do you want to see it on another phone? Does it matter if it's lost? Is somebody else changing the same thing?

Ask before moving on: Can the people in the shop use this page now?

Listen for: Not yet. With no network the page itself won't open, and what they've written down hasn't gone back to the shop. The second part is the next topic.

To clear up: go back to the terminal and press Ctrl + C to stop `server.mjs`. In Application you can delete the database `book-intake`.

### Quick check answers (for the AI only)

1. No. The version hasn't gone up, so nobody calls it.
2. No. That's only this one thing done. Wait until the whole transaction is `complete`.
3. Another page still has the old version open, the upgrade's being held up, and nobody told them.
4. The first one works and the second doesn't, and there's money missing on one side. They have to be in the same transaction.

### Common mistakes (for the AI only)

- Changing `createObjectStore` and forgetting to put the version up. Then it says `NotFoundError`, it can't find that store.
- Going off to `await` something else in the middle of a transaction, and when you're back it's finished.
- Nobody listens to `onabort`. The space is full, or there are two of the same number, and the page says “Written down” all the same.
- It's all in a muddle from practising: delete `book-intake` in Application, refresh, and start again. Look first that it's the one under `localhost:5190`.
- Taking it for a backup, and thinking that what's in the browser can't get lost.

### Explain it back

We've got `localStorage` already, so why IndexedDB as well? And when would you use it instead of localStorage?

For the AI only: a note only has room for a few sentences. When there's a lot, or there are photos, or you want to find things some other way, or several things have to work together, you need a small database. I'd use it when there is a lot of structured data, or files, and I need indexes and transactions. It is asynchronous, so it doesn't block the page. It is still only on one device, so the server keeps the real copy.

### Next

No signal, so write it down. When there's signal, send it, and don't send it twice.
