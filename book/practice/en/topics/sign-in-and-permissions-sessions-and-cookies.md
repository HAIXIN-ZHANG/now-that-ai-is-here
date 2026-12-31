---
name: Sessions and cookies
line: Change the 1 to a 2, and now they’re the teacher.
need: Having written a POST with Express, and knowing why passwords aren’t stored as they are
time: 45 min
out: Signing in, knowing who it is, and signing out, stopped the moment you say so
where: signup-api
checked: 2026-12-30
---
## Explanation

At the counter of the swimming pool you hand over your bag, and you get a rubber wristband with 47 printed on it.

What does 47 mean? Nothing much. It doesn’t say who you are, or what’s in the bag. You wear it into the water, and when you come back and put it on the counter, the person behind it turns to the book, 47, blue backpack, and hands it over.

It isn’t the wristband that’s worth anything. It’s the book behind the counter.

### The server has a bad memory

HTTP has a peculiar way about it: every request is a stranger. You’ve only just typed the right password, and a second later you click “My sign-ups”, and as far as the server can tell, this is another person it’s never seen before.

You can’t very well type your password for every click. So at the moment the password matches, the server hands out a wristband. The browser wears it every time it comes, the server takes a look, and turns to the book.

One line in that book is called a session. The wristband goes in a cookie.

### The browser brings the cookie for you

The server adds a header to its answer:

```text
Set-Cookie: sid=q7Hk…; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

The browser keeps it, and from then on, whenever it goes to the same site, it brings it along by itself:

```text
Cookie: sid=q7Hk…
```

You don’t write a single line of front-end code. It’s so very willing to bring it that those few words at the end matter a good deal. We’ll come to them.

### Don’t write a name on the wristband

The first time you write one, it’s easy to do it like this: signing in worked, so send out a `user=47`, where 47 is the user’s number.

That isn’t a wristband. It’s a name badge they’ve filled in themselves. A cookie’s kept on the user’s computer. They open the browser’s tools, change it to `user=48`, and they’re the next person along. The server looks it up. Number 48, yes, there is such a person, do come in.

So what’s on the wristband has to be long, has to be random, and has to be impossible to guess. The number goes in the book:

```js
import { randomBytes } from 'node:crypto';

const book = new Map();

function checkIn(memberId) {
  const tag = randomBytes(32).toString('base64url');
  book.set(tag, { memberId, until: Date.now() + 3600_000 });
  return tag;
}

function lookUp(tag) {
  const line = book.get(tag);
  return line && line.until > Date.now() ? line.memberId : null;
}

const tag = checkIn(47);
console.log(tag.length, lookUp(tag), lookUp('48'));
book.delete(tag);
console.log(lookUp(tag));
```

It prints:

```text
43 47 null
null
```

Thirty-two random bytes, written out, come to 43 characters. You could go on guessing until the sun burns out. Scribble a 48, and if it isn’t in the book, it isn’t there.

### Signing out is crossing out a line

When you click “Sign out”, what a lot of people think of is having the browser throw the cookie away. That’s only half of it.

What if somebody copied the wristband long ago? You’ve thrown yours away, and theirs will still get the bag. You have to cross out that line in the book. Then it doesn’t matter how many wristbands there are in the world with q7Hk on them, none of them work.

That’s what the last two lines above are about. `book.delete`, and after that it isn’t good for anybody.

This is the best thing about sessions. The book’s in your own hands, and when you say stop, it stops. When they change their password, cross out all of that person’s lines. When somebody leaves the company, they can’t get in from that same day.

### What those few words are for

- **`HttpOnly`**: JavaScript in the page can’t see it. If one day somebody slips a piece of bad code into the page, it can’t steal the wristband either.
- **`Secure`**: only brought along over HTTPS. On a road without encryption, anybody can have a peek.
- **`SameSite=Lax`**: requests sent from somebody else’s site mostly don’t bring it. This guards against another site’s page pressing buttons for you, and there’s a topic later on just about that.
- **`Max-Age`**: after how many seconds the browser throws it away by itself. The time has to be written in the book too, because on the browser’s side it’s a courtesy, and it’s the book that counts.

For a cookie that signs people in, write all four. While you’re practising on your own computer, `http://localhost` hasn’t got HTTPS, but Chrome and Firefox accept `Secure` there anyway. Safari doesn’t, so use another browser for this.

### Hand out a new one, don’t use the old one

There’s one more place that’s easy to forget. At the moment somebody signs in, always hand out a brand-new wristband.

Some sites give you one before you’ve signed in, and go on using it afterwards, only adding a name in the book. Then somebody up to no good can get hold of one first, find a way to have you wear it, and once you’ve signed in, the one in their hand has turned into you as well.

Change it for a new one at every sign-in, and that road’s closed.

### Where to keep the book

The book above is a `Map`, in memory. When the server restarts the book’s gone, and everybody has to sign in again. And if you run two servers, one won’t know the wristbands the other hands out.

A real project puts it where all of them can see it, in a table in the database, or in Redis. It’s safer still to store a hash of the wristband in the table, so that even if the table gets out, nobody can come and collect bags with it.

On the FastAPI side the idea and the way of doing it are the same: `response.set_cookie(…, httponly=True, secure=True, samesite="lax")`, and you choose where to keep the book.

There’s also a way without a book: write the name on the wristband, and put a stamp on it that nobody else can make. That’s called a JWT. It saves you the book, and with it goes the pen for crossing things out.

## Topic · Sessions and cookies

### Before we start

1. Have you ever clicked "Sign out of all devices"? What do you think it did on the server?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express cookie-parser`. If you've installed them before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express cookie-parser
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `session.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';
import cookieParser from 'cookie-parser';

// Made-up accounts for practice. A real project stores hashes, as the last topic said.
const accounts = [
  { id: 1, email: 'lin@example.com', password: 'three-red-umbrellas', name: 'Lin' },
  { id: 2, email: 'helen@example.com', password: 'tea-before-work', name: 'Helen the teacher' },
];

const app = express();
app.use(express.json());
app.use(cookieParser());

app.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const account = accounts.find((item) => item.email === email && item.password === password);
  if (!account) {
    res.status(401).json({ error: 'The email or password is not right' });
    return;
  }
  res.cookie('practice_account', String(account.id));
  res.json({ name: account.name });
});

app.get('/me', (req, res) => {
  const account = accounts.find((item) => item.id === Number(req.cookies.practice_account));
  if (!account) {
    res.status(401).json({ error: 'Sign in first' });
    return;
  }
  res.json({ id: account.id, name: account.name });
});

app.post('/logout', (req, res) => {
  res.clearCookie('practice_account');
  res.status(204).end();
});

app.get('/', (req, res) => {
  res.send(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Sessions</title>
<button id="in">Lin signs in</button> <button id="me">Who am I?</button> <button id="out">Sign out</button> <button id="peek">Cookies the page can see</button>
<pre id="log"></pre>
<script>
const log = (text) => { document.querySelector('#log').textContent += text + '\\n'; };
const ask = async (method, path, body) => {
  const res = await fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  log(method + ' ' + path + ' ' + res.status + ' ' + await res.text());
};
document.querySelector('#in').onclick = () => ask('POST', '/login', { email: 'lin@example.com', password: 'three-red-umbrellas' });
document.querySelector('#me').onclick = () => ask('GET', '/me');
document.querySelector('#out').onclick = () => ask('POST', '/logout');
document.querySelector('#peek').onclick = () => {
  const mine = document.cookie.split('; ').filter((one) => one.startsWith('practice_'));
  log('The page can see: ' + (mine.join('; ') || '(none)'));
};
</script></html>`);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port);
});
```

Run `node --watch session.js` and open `http://localhost:3000` in Chrome, Edge or Firefox. There are four buttons on the page. Safari won't take a `Secure` cookie on localhost without HTTPS, so leave it out this time.

Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch session.js`, and take the address from what comes after "Running".

Cookies take no notice of ports. Whatever other projects have put on localhost can be seen here too, and might get overwritten. So practise in a separate, empty browser profile. In Chrome and Edge, click the picture at the top right and add one, without signing in. In Firefox, type `about:profiles` in the address bar. All of today's cookies begin with `practice_`. Look at and delete only the ones that begin with that, and leave the rest alone.

### Quick checks

1. (Step 1) The cookie says `plan=free`, and the server goes by that to decide who sees the paid pages. Is that all right?
2. (Step 3) Who does `HttpOnly` keep out?
3. (Step 4) A laptop's been lost and nobody signed out on it. How do you make sure it isn't signed in any more?

### Goals

- Hand out a random wristband on signing in, with the book kept on the server.
- Give the sign-in cookie `HttpOnly`, `Secure`, `SameSite` and a time.
- Have signing out and running out both count on the server.

### Leave out

Keeping it in a database or Redis, "Remember me", stopping people trying passwords over and over, JWT, which is the next topic, and the details of CSRF.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie>
<https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
<https://expressjs.com/en/5x/api/response/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click "Lin signs in", "Who am I?" and "Cookies the page can see". In the developer tools change the cookie's value from 1 to 2, then click "Who am I?" again | You see `practice_account=1`. After the change, without a password, you've become Helen the teacher |
| 2 | On signing in, make a random `sid`, put it in a cookie called `practice_sid`, and note the account number in a `Map` on the server. `/me` uses it to look in the book | After signing in it's Lin. Change `sid` to 2, or change one character, and both are 401 |
| 3 | Give `sid` `httpOnly`, `secure`, `sameSite: 'lax'` and one hour | Click "Cookies the page can see" and it says there are none. "Who am I?" is still Lin. In the developer tools you can see those settings |
| 4 | Copy the value of `sid` first, click Sign out, and then ask for `/me` with `curl`, bringing the copy. If the line wasn't crossed out, add that | Before the change it still works after signing out. After it, it's 401 |
| 5 | Note in the book until when it's good, and look at whether that's passed when you look it up. Change the time to 5 seconds for a moment and try once | After 5 seconds "Who am I?" is 401. Change it back to one hour |

### Tutor notes and answer key (for the AI only)

Use only the made-up accounts in the code. When I copy the `sid`, remind me: this one's for practice. One from a real site isn't for anybody, whoever asks, because having it is as good as being signed in.

**Step 1**

Developer tools: in Chrome it's Cookies under Application, and in Firefox it's under Storage. Double-click the value and you can change it.

The cookie's in the user's hands, and they can write whatever they like. The server can't trust the number in it.

Ask before moving on: Make it a bit harder to guess, `practice_account=teacher-1`, say. Would that do?

Listen for: No. If there's a pattern it can be guessed. It has to be random, and it has to be long.

**Step 2**

If I'm stuck: `randomBytes(32).toString('base64url')`, which comes from `node:crypto`. `const sessions = new Map();`, and on signing in `sessions.set(sid, { accountId: account.id })`. In `/me`, first `sessions.get(req.cookies.practice_sid)`, then use the number in it to find the person, and if there's nothing it's 401.

After the change I have to sign in again. The old `practice_account` can be deleted in the tools.

Hand out a new one at every sign-in, and don't carry on with the old `sid`. If I come to sign in bringing an old one, cross that line out of the book too, or signing in twice leaves two wristbands that work.

Ask before moving on: You save, click "Who am I?" again, and now it's 401. How come?

Listen for: The `Map` is in memory, and it's empty after the server restarts. A real project uses a database or Redis.

**Step 3**

If I'm stuck: the third place is `{ httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }`. Express takes `maxAge` in milliseconds, and the `Max-Age` it sends out is in seconds. It changes it over for you.

`HttpOnly` stops scripts in the page from reading it, and the browser brings it along all the same. So "I can't see it" and "it still knows me" can both be true at once.

Ask before moving on: With `HttpOnly` on it, can users still see it themselves?

Listen for: Yes, it's there in the developer tools. It keeps out scripts in the page, not the owner of the computer.

**Step 4**

Ask with `curl` like this: `curl -i --cookie 'practice_sid=the-copy' http://localhost:3000/me`.

If I'm stuck: on signing out, `sessions.delete(req.cookies.practice_sid)` first, then `clearCookie`. The settings in `clearCookie('practice_sid', …)` have to be the same as when it was handed out, apart from the time, or some browsers won't delete it.

Ask before moving on: How would you do "Sign out of all devices"?

Listen for: Delete every line in the book that belongs to this account.

**Step 5**

If I'm stuck: on signing in, note one more thing, `expiresAt: Date.now() + the time`. When you look it up and that moment has come, delete it and treat it as not there. Exactly on the dot counts as passed too. Use the same number for the server and the cookie.

To be sure it's the server that's counting, use `curl` with a copied `sid`, wait 6 seconds and ask again. Then it makes no difference whether the browser throws its own away.

Ask before moving on: The browser throws it away by itself when the time's up. Why does the server have to keep track as well?

Listen for: The copy somebody took won't throw itself away. It's what the server has written down that counts.

To finish: press Ctrl + C to stop the server, and delete `practice_sid` and `practice_account` in the developer tools.

**Watch for**

Putting the `sid` in the address. Addresses go into logs and into the browsing history, and get passed on to other people. Keeping the `sid` in `localStorage`, where any script in the page can read it. The front end not being able to sign in when it uses `fetch` to go to another domain: `credentials: 'include'` is missing, or `SameSite` won't let it be brought. Answering before the session's been saved, because the `await` was forgotten. With a `Map` here it doesn't matter. With a database, signing in would fail now and then.

### Quick check answers (for the AI only)

1. No. The cookie's in the user's hands, and they can write whatever they like in it.
2. JavaScript in the page, above all the sort that somebody else has slipped in.
3. Delete that session on the server. You can't reach the cookie on the laptop, and you don't need to.

### Explain it back

1. The product manager asks, "When a user changes their password, can their other phones be signed out straight away?" What do you say?
2. How do sessions and cookies work together?

For the AI only: Yes. Sessions are kept on our server. When the password changes we delete all their other sessions, and the next time those phones come they have to sign in again. After sign-in, the server saves a session and sends a long random ID in a cookie. The browser sends the cookie back with every request, and the server uses the ID to look up who it is.

### Next

What a JWT is, and when to use one: the kind of wristband that needs no book, what it saves you, and what you lose.
