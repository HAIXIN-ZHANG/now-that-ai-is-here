---
name: Cookies: how a site remembers you
line: To the server, every visit is your first. So who tells it you’ve been before?
need: Read request and response headers
time: 30 min
out: A small server that recognises a returning visitor
checked: 2026-12-25
---
## Explanation

There’s a relief teacher in today. Thirty kids in the room and they don’t know a single one.

Not to worry. Every kid has a communication book in their bag. The teacher opens one. Got 58 for maths last week, sits in the third row, can’t see the board. They read it, add a line of their own, close it and send it home again.

Tomorrow there’ll be a different relief teacher. The kid hands over the book, and that one will know them too.

### Everyone’s a stranger to a server

Each HTTP request is a separate trip. You told it who you were a moment ago. By your next click the server is looking at a blank page again, unless somebody hands it a book.

That book is a cookie. The server writes in it, the browser looks after it, and on the next trip to the same site the browser hands it over without being asked.

This small server plays the teacher. `fetch` in Node.js won’t look after a book for you, which suits us. We have to do each step by hand, so you can see them all. Save it as `book.mjs` and run `node book.mjs`.

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const book = req.headers.cookie;
  if (!book) {
    res.setHeader('Set-Cookie', 'maths=58');
  }
  res.end(book ? `The book says ${book}` : 'First visit');
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});
const { port } = server.address();
const url = `http://127.0.0.1:${port}`;

const first = await fetch(url);
console.log(await first.text());

const book = first.headers.get('set-cookie');
console.log(book);

const second = await fetch(url, {
  headers: { Cookie: book },
});
console.log(await second.text());
server.close();
```

It prints:

```text
First visit
maths=58
The book says maths=58
```

One line of headers each way. The server writes in the response header `Set-Cookie`. It comes back in the request header `Cookie`. In between, somebody has to put it away and hand it over. The browser normally does both, and you don’t write any code for it.

### A few instructions on the cover

You can add some words to `Set-Cookie`, with semicolons between them. They’re all about how to look after the book.

| Write this | And it means |
|---|---|
| `Max-Age=3600` | Keep it for an hour, then throw it away. Without this it’s supposed to go when the browser closes. Some browsers restore your last pages, and bring it back with them. |
| `HttpOnly` | JavaScript in the page can’t see it. It only travels with requests. If some bad code gets into the page, it can’t copy this. |
| `Secure` | Only take it out over HTTPS. |
| `SameSite=Lax` | Mostly leave it at home when the request comes from another site. Bring it if the person followed a link here. |
| `Path=/maths` | Only bring it to addresses under this path. |

These are requests from the server to the browser. The browser goes along with them. And that’s as far as it goes.

### The kid has the book overnight

The book spends the night in a school bag. It says 58. Take a pen of the same colour, add two curves, and it says 88. The parents have signed it and written “Well done!”

A cookie is also in the hands of whoever’s sitting at the browser. Open Inspect, go to Application and find Cookies on the left. Double-click the value, change it, press Enter and refresh. The server gets your version. `HttpOnly` won’t stop you. That keeps out code in the page, not the person in the chair.

So for anything that decides something, you can’t just go by what the book says. There are two common ways round it.

- **Write only a number in the book.** A long one that nobody can guess. Who it belongs to and what they may do is kept in the server’s own filing cabinet.
- **Write it out, then stamp it.** The stamp is worked out with a key only the server knows. Change one letter and it no longer matches.

For signing in, it’s mostly the first.

### It’s on your back every trip, so travel light

The browser doesn’t ask whether you’ll need the cookie this time. Going for a picture? It comes along. For a tiny icon? Along it comes.

Do the sum. There’s 3 KB in the book and opening one page takes 40 trips. If it goes on every one, that’s 120 KB sent out, the same words over and over. That’s without compression. Newer HTTP squeezes repeated headers, so the real figure may be lower. Home connections often send more slowly than they receive. Besides, one cookie holds only about 4 KB. Go over and the browser won’t take it at all.

Things only the page needs, such as a colour theme or how far you’d read, can go in `localStorage`. That stays at home. Don’t put passwords in either.

### When the book doesn’t get handed over

| What you see | Most likely |
|---|---|
| The response has `Set-Cookie`, but the next request has no cookie | Check in Application whether it was kept. If not, it’s often because you wrote `Secure` and you’re on `http`. If it was kept but not sent, check `Path` and the domain. |
| `document.cookie` is empty in the Console | It may have `HttpOnly`. Look in Application. |
| Front end on 5173, API on 8000, and `fetch` doesn’t bring the cookie | That’s another origin, so it’s left out by default. Write `credentials: 'include'`, and the API has to agree as well. |
| A cookie from your last exercise turns up in this one | They’re both `localhost`. Cookies go by host name and ignore the port. |
| You signed out, but someone with the old number can still get in | Only the browser threw the book away. Nobody tore the page out of the server’s cabinet. |

## Topic · Cookies: how a site remembers you

### Before we start

You signed in to a site once, closed it and opened it again. Why are you still signed in?

### Starting code

Make a new folder, open it in VS Code and add this file.

server.mjs

```js
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  if (request.url !== '/') {
    response.statusCode = 404;
    return response.end();
  }
  console.log('Cookie received:', request.headers.cookie);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end('<h1>Hello. First time here?</h1>');
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000'));
```

Run node server.mjs and open http://localhost:3000 in a browser. After a change, stop it and run it again.

### Quick checks

1. (Step 1) A small program signs in with `fetch` in Node.js, and on its next request the server doesn't know it. What would a browser have done?
2. (Step 2) Bad code gets into a page, and the sign-in cookie has `HttpOnly`. What can't it do, and what can it still do?
3. (Step 3) Could you put role=teacher in a cookie and use that to decide who's a teacher?

### Goals

- Explain a cookie's trip there and back.
- Say what HttpOnly, Secure and SameSite each look after.
- Never take something the user can change at its word.

### Leave out

A full sign-in, third-party cookies and advertising, and the laws on cookies in different countries.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Give out a cookie on the first visit and recognise it on the next | “First time here?” at first, “Good to see you again” after a refresh. Find both header lines in Network |
| 2 | Add HttpOnly and see whether code in the page can still read it | The Console can read it before and not after, and a refresh still recognises me |
| 3 | Change the cookie to role=student, edit it to role=teacher in the browser and see if the server believes it | I've become a teacher, and I can say what a real site should put in the cookie |

### Tutor notes and answer key (for the AI only)

**Step 1**

To HTTP every time is the first time. The server tucks a note into its response, the browser keeps it and brings it to the same site next time. That note is a cookie. It goes out in the response header Set-Cookie and comes back in the request header Cookie. Hints in order: was one brought? `if (request.headers.cookie?.includes('seen=yes'))`. If not, give one with `response.setHeader('Set-Cookie', 'seen=yes');`, before end. If so, reply “Good to see you again”. If it always says first time, check the order of setHeader and end, and that the names match.

Ask before moving on: Open the page in a private window. Which sentence will you see? Predict, then try.

Listen for: “First time here?” A private window has its own set of cookies.

**Step 2**

Type document.cookie in the Console first. There's the note. Any bad code in the page could see it too. HttpOnly hides it from code in the page and sends it only with requests. Secure sends it only over HTTPS. SameSite decides whether requests from other sites bring it. All three follow in Set-Cookie, with semicolons. Hints in order: `'seen=yes; HttpOnly; SameSite=Lax'`. The browser still has the old one, so delete it under Application, Cookies, then refresh. Try document.cookie again. Empty doesn't mean it wasn't stored.

Ask before moving on: With HttpOnly on, can the user still see it and change it?

Listen for: Yes, in Inspect. It guards against code in the page, not the person using it.

**Step 3**

We're making an unsafe one on purpose to watch it be fooled. The user holds the cookie and can change it. A real site uses an ID nobody can guess and keeps who it belongs to and their role on the server, or signs the contents so a change shows. Hints in order: on the first visit send `role=student; HttpOnly`. If role=teacher comes back, reply “Hello, teacher”, otherwise “Hello, student”. In Application, Cookies, double-click student, type teacher and refresh. Change it back or delete it afterwards. Cookies ignore the port on localhost, so other exercises may see it. Never put a password in one.

Ask before moving on: Nobody can guess the ID, but someone copies it. What then?

Listen for: They can act as you. That's why it needs HttpOnly, Secure and an expiry time, and why signing out must cancel it on the server too.

### Quick check answers (for the AI only)

1. Kept the cookie from `Set-Cookie` and brought it back by itself. In Node.js nobody does that for you.
2. It can't read the cookie and carry it off. But it can still send requests from that page, and the cookie goes along with them.
3. No. Whoever's at the browser can change it. Put in only a number nobody can guess, and keep who it belongs to on the server.

### Explain it back

From a successful sign-in to the next time you open the page, what steps does the cookie go through? How does a website remember that you're logged in?

For the AI only: After sign-in the server sends a cookie with a session ID. The browser keeps it and sends it with each later request to that site, and the server looks up who it belongs to.

### Next

What HTTPS protects
