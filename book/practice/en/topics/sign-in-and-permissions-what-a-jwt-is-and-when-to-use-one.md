---
name: What a JWT is, and when to use one
line: The sign-in service was down for ten minutes, and nothing else knew who anybody was either.
need: Having done signing in and sessions, and being able to run two terminals
time: 50 min
out: Two services, one that writes the letters and one that checks the seal for itself
where: signup-api
checked: 2026-12-30
---
## Explanation

In the days before there was a phone in every pocket, somebody going from station to station looking for work might carry a letter. “The bearer has worked for us for two seasons and is good with fences.” A name, a date, and the station’s own seal at the bottom.

When they got to the next place, nobody had to ring up and ask. One look at the seal, yes, that’s them, and the date’s not too old, and the kettle was on.

A trunk call in those days took half the afternoon to get through. That call is what the letter saved.

### Not wanting to ring up every time

While a site’s small, signing in, sign-ups and payments are all in one program. To know who somebody is, it looks in its own book. That’s how sessions work, and they work very well.

Later on it’s split into several: one looks after signing in, one after sign-ups, one after invoices. The book’s over with signing in. When the sign-up service gets a request and wants to know who it is, it has to go and ask the sign-in service. The invoice service goes and asks too. Every single request asks once.

If the sign-in service is down for ten minutes, nobody knows who anybody is, and everything’s down.

The letter’s way is this. When somebody signs in, write “who it is, and until when” in a letter, and put a seal on it. After that, whichever service they go to, that service can check the seal by itself.

The most common format for such a letter is called a JWT, short for JSON Web Token.

### You can see through the envelope

It’s a long string of characters, split by two dots into three parts: the heading, the contents and the seal. The first two look as if they’re in code. Really they’ve just been written another way:

```js
const letter = 'eyJhbGciOiJFZERTQSJ9.eyJzdWIiOiIyMSIsImF1ZCI6Imludm9pY2VzIiwiZXhwIjoxNzk4NTk5NjAwfQ.c2lnbmF0dXJl';
const [head, body] = letter.split('.');
console.log(Buffer.from(head, 'base64url').toString());
console.log(Buffer.from(body, 'base64url').toString());
```

It prints:

```text
{"alg":"EdDSA"}
{"sub":"21","aud":"invoices","exp":1798599600}
```

It didn’t take a key of any kind. Anybody can read it. So don’t write anything in the letter that you don’t want people to see.

Those three-letter words have been agreed on:

- `sub`: who it’s about;
- `iss`: who wrote it;
- `aud`: who it’s written to;
- `exp`: when it runs out, in seconds counted from 1970.

### One person makes the seal, everybody knows it

Anybody can read the contents, and anybody can change them. What happens if they do? The seal doesn’t match any more.

The seal isn’t really pressed into anything. It’s worked out from the first two parts together with a key, and it’s called a signature. Change one character in the letter and the signature’s wrong. Without the key, you can’t work out a new one either.

There are two ways of using keys:

- **The same one**: the same key makes the seal and checks it, as with `HS256`. It’s simple, and it suits one program that writes and reads its own. But share it among three services, and there are three places it can leak from, and every one of them can make seals.
- **A pair**: the private key makes the seal, and only the sign-in service has it. The public key checks the seal, and anybody can have that, as with `EdDSA` and `RS256`. The sign-up service can tell a real one, but it can’t make one.

Once you’ve split into several services, it’s mostly the second kind. The public key’s put at an address where everybody can get it. Whoever checks seals gets it once and remembers it, and if the sign-in service goes down after that, they can still tell who’s who.

### There’s more to check than the seal

The seal’s real. That isn’t enough yet.

Take a letter written to the invoice service to the sign-up service, and the seal’s real there too. So look at `aud`: is it written to me? Then at `iss`: was it written by the one I trust? Then at `exp`: has it run out? And if there’s no date in the letter at all, don’t take it. Quite a few libraries, when they see there isn’t one, treat it as good for ever.

One more thing you have to fix in your own code: which algorithm. It says `alg` in the heading of the letter, but you can’t believe whatever that says. Whoever’s holding the letter can write anything they like there.

Don’t write this part yourself. Use a library that everybody uses, fill in all of these for it, and have it look at them together. In Node.js `jose` is often used, and in Python it’s `PyJWT`.

### Once it’s posted, you can’t get it back

This is where you pay for it.

In the morning you write Doug a letter that says “storeman”. In the afternoon Doug resigns. The letter’s still in his pocket, the seal’s real, the date hasn’t passed, and the store opens its doors for him just the same. Nobody rings up, so nobody knows.

With a session, you’d just cross out that line in the book. Here there isn’t a book.

The usual remedy is to make it short. A letter’s good for only five minutes, or ten, and when it runs out you go back to the sign-in service for a new one, and that’s when it looks at whether he’s still there. Then the worst it can be is ten minutes. The longer-lasting thing you change it with is called a refresh token, and that one is kept in a book.

So most ways of doing it end up with a book after all. It’s just that you don’t have to turn to it every time.

### Which should you use?

| Where you are | Use |
|---|---|
| One site, one back end | Sessions. They’re simple, and stop when you say stop |
| Several services, and you don’t want to ask every time | JWT, and keep them short |
| For another company’s programs | JWT is common, but see what they want too |
| Signing in with Google and the like | The one they give you is a JWT, and once you’ve checked it your own site can still use sessions |
| “I heard JWT is newer” | Sessions |

FastAPI’s official tutorial uses JWT, and that makes a lot of people think they have to. The tutorial chose it because it can be explained in a few lines, without setting up a book first. If your site has only one back end, you can use sessions all the same.

If it’s kept in the browser, a JWT should go in an `HttpOnly` cookie too. Put it in `localStorage`, and any old script in the page can copy the letter and walk off with it.

## Topic · What a JWT is, and when to use one

### Before we start

1. In the projects you've used, how do they know who you are after you've signed in? It doesn't matter if you don't know. When we've finished today you can go back and have a look.

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express jose`. If you've installed them before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express jose
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a small folder inside it called `jwt`. If there's already one with that name, choose another. The key and the token both get written in it, so it has to be an empty one.

The first file to make is `jwt/.gitignore`, with two lines: `private-key.json` and `practice-token.txt`. Those two files get made later on. Keep them out first, then make them. `cd jwt` to go in, and type `git check-ignore private-key.json practice-token.txt`. Both names have to be printed before they count as kept out. If one's missing, don't go on yet. If it says `not a git repository`, Git isn't looking after this place yet, and you can just leave those two lines there.

The four files below go in `jwt` too.

`jwt/login.js`, the sign-in service:

```js
import express from 'express';
import { randomUUID } from 'node:crypto';

// The sign-in service looks after the accounts. They're made up for practice. A real project only stores hashes of passwords.
const accounts = [
  { id: 1, email: 'lin@example.com', password: 'three-red-umbrellas', role: 'student' },
  { id: 2, email: 'helen@example.com', password: 'tea-before-work', role: 'teacher' },
];
const tokens = new Map();

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const account = accounts.find((item) => item.email === email && item.password === password);
  if (!account) {
    res.status(401).json({ error: 'The email or password is not right' });
    return;
  }
  const token = randomUUID();
  tokens.set(token, account.id);
  res.json({ token });
});

app.get('/whoami', (req, res) => {
  const token = req.get('Authorization')?.replace('Bearer ', '');
  const account = accounts.find((item) => item.id === tokens.get(token));
  if (!account) {
    res.status(401).json({ error: 'I do not know this one' });
    return;
  }
  res.json({ id: account.id, role: account.role });
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('The sign-in service is running: 3000');
});
```

`jwt/seats.js`, the places service, which is another program:

```js
import express from 'express';

// The places service is another program. It doesn't look after accounts. To know who somebody is, it asks the sign-in service.
const courses = [{ id: 1, name: 'English', left: 3 }];

async function whoIs(token) {
  const res = await fetch('http://127.0.0.1:3000/whoami', { headers: { Authorization: 'Bearer ' + token } });
  return res.ok ? res.json() : null;
}

const app = express();

app.post('/courses/1/seats', async (req, res) => {
  const token = req.get('Authorization')?.replace('Bearer ', '') ?? '';
  const person = await whoIs(token);
  if (!person) {
    res.status(401).json({ error: 'Sign in first' });
    return;
  }
  if (person.role !== 'teacher') {
    res.status(403).json({ error: 'Only a teacher can add places' });
    return;
  }
  courses[0].left += 1;
  res.json({ left: courses[0].left });
});

app.listen(3001, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('The places service is running: 3001');
});
```

`jwt/try.js`, which pretends to be the front end:

```js
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

// The token is only kept beside this file. It opens the door, so it doesn't get printed.
const file = new URL('./practice-token.txt', import.meta.url);
const [what, who = 'helen'] = process.argv.slice(2);
const passwords = { lin: 'three-red-umbrellas', helen: 'tea-before-work' };

if (what === 'login') {
  const res = await fetch('http://127.0.0.1:3000/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: who + '@example.com', password: passwords[who] }),
  });
  const { token } = await res.json();
  writeFileSync(file, token, { flag: 'wx', mode: 0o600 }); // if there's one already, stop, don't write over it
  console.log(res.status, 'Put away. Parts: ' + token.split('.').length);
}
if (what === 'logout') {
  rmSync(file);
  console.log('Thrown away');
}
if (what === 'seats') {
  const token = readFileSync(file, 'utf8').trim();
  const res = await fetch('http://127.0.0.1:3001/courses/1/seats', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
  });
  console.log(res.status, (await res.text()).split('\n')[0]);
}
if (what === 'peek') {
  const [head, claims] = readFileSync(file, 'utf8').split('.');
  for (const part of [head, claims]) console.log(Buffer.from(part, 'base64url').toString());
}
if (what === 'forge') {
  const [head, claims, signature] = readFileSync(file, 'utf8').trim().split('.');
  const changed = { ...JSON.parse(Buffer.from(claims, 'base64url').toString()), role: 'teacher' };
  writeFileSync(file, [head, Buffer.from(JSON.stringify(changed)).toString('base64url'), signature].join('.'));
  console.log('Changed to teacher. The signature was left alone');
}
```

`jwt/make-key.js`, for making the keys in step 2:

```js
import { writeFileSync } from 'node:fs';
import { exportJWK, generateKeyPair } from 'jose';

const { privateKey } = await generateKeyPair('EdDSA', { extractable: true });
const jwk = { ...(await exportJWK(privateKey)), kid: 'key-1', alg: 'EdDSA' };
writeFileSync('private-key.json', JSON.stringify(jwk), { flag: 'wx', mode: 0o600 });
console.log('The private key is in private-key.json. Do not show it to anybody');
```

Open three terminals, and `cd` into `jwt` in each:

- In the first run `node --watch login.js`. This is the sign-in service.
- In the second run `node --watch seats.js`. This is the places service.
- Keep the third for typing: `node try.js login` signs Helen the teacher in, `node try.js seats` adds a place to English, and `node try.js logout` throws away the token you're holding. If you sign in while you're still holding one, you'll get `EEXIST`, even if it's the same person.

Don't go on until both of them say they're running. If one says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. This time two ports are used, 3000 and 3001, and they're written in several files, so if you change them, change them all together.

### Quick checks

1. (Step 2) Somebody opens the middle part of their JWT, changes `clerk` to `owner` and sends it in. What happens?
2. (Step 3) A thief gets into the places service and copies the public key. Can they write letters with it?
3. (Step 5) A site with one back end uses JWTs that last 30 days. You close somebody's account this morning. When are they shut out?

### Goals

- Say what the three parts of a JWT are, and what the signature looks after and what it doesn't.
- Sign with the private key and check with the public one, and when checking, look at who wrote it, who it's written to and whether it's run out.
- Choose between sessions and JWT to suit the case, and say what it costs.

### Leave out

How to do refresh tokens, changing keys, the details of where to keep it in the browser, and OAuth, which is the next topic.

### References

<https://www.rfc-editor.org/rfc/rfc7519.html>
<https://www.rfc-editor.org/rfc/rfc8725.html>
<https://github.com/panva/jose>
<https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign in and add a place. Stop the sign-in service and add one more. Then start it again | The first is 200. Once it's stopped it's 500, and the places service doesn't know a single person |
| 2 | Make a pair of keys. Change the sign-in service to hand out a JWT, with `sub`, `role`, `iss` and `aud` in it, that runs out in 10 minutes. Throw away the one from step 1 with `node try.js logout`, sign in again, and look at the contents with `node try.js peek` | Signing in says there are 3 parts. Without a key you've read the `role` |
| 3 | The sign-in service gives out the public key at `/keys`. The places service checks for itself, and stops asking `/whoami` | After adding a place once, you stop the sign-in service and can still add more. There's no `d` in `/keys` |
| 4 | Start the sign-in service again first. Throw the old one away, change to the student with `node try.js login lin`, and then make yourself a teacher with `node try.js forge`. After that throw away the changed one, sign in as Helen, add a place once, and then change the `audience` the places service asks for to something else for a moment | The student is 403, and changed it's 401. Helen is 200 first, and with another `audience` 401 |
| 5 | Change the time to 40 seconds. Throw away the one from step 4 and sign Helen in again. Straight away, change Helen to `student` in `login.js`, and see whether you can still add places. Then fill in a table with four rows of what you'd choose | Within the 40 seconds you still can, and after that it's 401. You've chosen one for each of the four, and can say why |

The four cases in step 5: a sign-up system with only one site and one back end; three separate services, for signing in, places and invoices; an office system where somebody who's dismissed must be kept out at once; an endpoint for the programs of a partner school.

### Tutor notes and answer key (for the AI only)

Don't ask me to paste `private-key.json` or a token to you.

**Step 1**

As it is, every time a place is added the places service has to go and ask once. Everybody leans on the sign-in service, and when it stops, they all stop.

Ask before moving on: If it weren't split into two services, would you have this trouble?

Listen for: No. One program just looks in its own book. That's exactly why most small sites don't need JWT.

**Step 2**

Run `node make-key.js` first to make the keys. Run it again and you'll get `EEXIST`. That's on purpose, so that the old one doesn't get written over.

If I'm stuck: to read the key, `const jwk = JSON.parse(readFileSync('private-key.json', 'utf8')); const privateKey = await importJWK(jwk);`. To sign, `new SignJWT({ role: account.role }).setProtectedHeader({ alg: 'EdDSA', kid: 'key-1' }).setSubject(String(account.id)).setIssuer('http://127.0.0.1:3000').setAudience('seats').setIssuedAt().setExpirationTime('10m').sign(privateKey)`, with an `await` in front, so the route has to be `async`.

It's signed, and it isn't encrypted. It can be read, and it can't be changed.

At this point the places service still goes and asks `/whoami`, and that'll be 401. The next step replaces it.

Ask before moving on: Why put the `role` in here? What's bad about it?

Listen for: The places service doesn't have to look it up again. The bad thing is that when the role changes, it doesn't count until this letter runs out.

**Step 3**

If I'm stuck: the public key is the few things that can be made public, picked out of the key file: `const { kty, crv, x, kid, alg } = jwk;`, and `/keys` answers `{ keys: [{ kty, crv, x, kid, alg }] }`. Pick out what you want, don't delete what you don't want. If you change to an RSA key, there's more that's private than `d`, and deleting only `d` lets it all out. In the places service: `const keys = createRemoteJWKSet(new URL('http://127.0.0.1:3000/keys'));`, `await jwtVerify(token, keys, { algorithms: ['EdDSA'], issuer: 'http://127.0.0.1:3000', audience: 'seats', requiredClaims: ['sub', 'exp'] })`, and what you want is in `payload`. Put it in a `try`, and if it's wrong `return null`, and print `error.code` in the terminal.

The order matters a lot: only after adding a place once has it fetched the public key. Stop the sign-in service before it's ever fetched it, and of course it can't. When `seats.js` has been saved and restarted, you have to add a place once first as well.

All four have to be written: the algorithm, who wrote it, who it's written to, and that there must be a time it runs out. When there's an `exp` in the letter, the library looks by itself at whether it's passed. When there isn't one at all, it lets it through by default, and that letter's good for ever, so you need `requiredClaims`. `d` is the private key. If that gets out, anybody can write letters.

Ask before moving on: If it were `HS256`, with the same key on both sides, what could the places service do that it shouldn't?

Listen for: It could sign letters itself too, and whoever it says is a teacher is one.

**Step 4**

You can see the reason in the terminal. The changed one is `ERR_JWS_SIGNATURE_VERIFICATION_FAILED`, and the one written to somebody else is `ERR_JWT_CLAIM_VALIDATION_FAILED`.

To try `audience` you have to use a letter that hasn't been changed. If you try with the changed one, it's the signature that stops it first, and you can't tell whether `audience` did anything.

Ask before moving on: Why does it only answer "Sign in first" to the outside, without saying which kind it was?

Listen for: Being exact would help the people who alter letters. The reason stays in our own log.

When you've tried it, change `audience` back to `seats`.

**Step 5**

When you change `login.js` and save, the sign-in service restarts. The key's in a file and hasn't changed, so the old letter's still good.

The table, for reference: the first, sessions. The second, JWT, kept short. The third, sessions, or JWT plus looking up each time whether they're still there, which is the same as keeping a book. The fourth, often JWT or an API key, depending on the other side. If I can say what it costs, that's enough.

Ask before moving on: Make the JWT good for 30 days, to save people signing in all the time. All right?

Listen for: Not a good idea. If one gets out, you can't get it back for 30 days.

When you've tried it, change the time back to `10m`, and Helen back to `teacher`.

To finish: stop all three terminals. Throw the token away with `node try.js logout`. `private-key.json` was made in `jwt` this time, and if you're not going to practise with it any more, delete that one.

**Watch for**

Only using `decodeJwt` without checking, and then using the number inside. Opening it isn't the same as checking it. Putting phone numbers or addresses in the letter, when anybody can read it. Not writing `algorithms`, or not looking at `aud`, or taking a letter with no `exp`. Saying "JWT doesn't have to store anything, so it's safer". What it saves is looking in the book. For safety there's one thing more to deal with, which is that you can't take it back.

### Quick check answers (for the AI only)

1. It's turned away, because the signature doesn't match any more. Anybody can read it, but without the key they can't work out a new signature.
2. No. A public key can only check a seal. Making one takes the private key, and only the sign-in service has that.
3. Perhaps not for 30 days, because the letter's still good. With a session you'd cross out one line and that'd be that, so with one site and one back end, use sessions.

### Explain it back

1. A workmate says, "Everybody uses JWT now, sessions are out of date." What do you say?
2. When would you use a JWT instead of a session?

For the AI only: It depends. With only one back end, sessions are simpler, and you can stop them at once. JWT only saves trouble when several services each have to know who somebody is, and the price is that once it's out you can't take it back, so keep it short. I'd use a JWT when several services need to check who the user is without calling the login service each time. For a single app I'd keep sessions, because I can end them at any moment.

### Next

Sign in with Google: what OAuth and OIDC do. Somebody else gets to write the letter.
