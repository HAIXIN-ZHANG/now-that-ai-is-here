---
name: Sign in with Google: what OAuth and OIDC do
line: One click, and the page jumps away and back again. Those few flashes in between saved you a password.
need: Having done sessions and cookies, and knowing what a JWT is
time: 60 min
out: Every step of signing in, walked through with a pretend Google
where: signup-api
checked: 2026-12-30
---
## Explanation

You click “Sign in with Google”, and the address bar flashes a few times. First there’s a very long address, then a page that says “Choose an account”. You click, there’s another very long address, and in a flash you’re back on the site you started from. There’s your picture already, up in the top right corner.

It took three seconds from start to finish. You never typed a password on this site, and yet it knows who you are.

What were those flashes?

### People really used to ask for your password

In the early years, some sites that wanted to help you find your friends would ask for your email address, and then for the password to your email. They signed in as you, and copied out your address book.

A lot of people filled it in. That’s like giving the courier your house key, and asking them to go in and fetch something for themselves. What they take, and how many times, you don’t know. If you want it back, all you can do is change the lock.

Later on everybody put their heads together and came up with another way. You don’t hand over a password. You have the owner of the house come to the door in person and say, “This one can take the letters out of the letterbox, and nothing else.” This way of doing it is called OAuth.

### One’s about what you can do, one’s about who you are

These two names often turn up together:

- **OAuth 2.0** looks after authorisation. What you get is a pass, called an access token, that can fetch the few things you agreed to.
- **OpenID Connect (OIDC)** adds a layer on top of OAuth, and looks after authentication. It gives you one more thing, a letter called an ID token, that says who it was standing at the door just now.

“Sign in with Google” wants the second kind, because what you want to know is who they are. If all you wanted was to read their calendar, that would be the first.

Taking an access token as proof of who’s signed in is an old mistake. What it says on the pass is which doors it opens. It doesn’t say who’s using it.

### Those few flashes

Take a small shop where you order books. There are four steps altogether:

| | Who | Does what |
|---|---|---|
| 1 | The shop | Sends you to Google, and in the address it says: I’m the shop, I’d like to know who this is, send them back here when you’re done |
| 2 | You and Google | You sign in and agree, on Google’s own page. The shop doesn’t see any of this |
| 3 | Google | Sends you back to the shop, with a `code` in the address |
| 4 | The shop’s back end | Takes the `code` and its own secret, and quietly goes to Google to change them for that letter |

Why doesn’t step three just bring you back with the letter itself? Why change it for something once more?

Because the address bar’s a very open place. It stays in your browsing history, it goes into logs, and the person next to you can have a peek. So what’s put there is only a collection slip. It’s good for one use, and by itself it won’t get you anything. The real letter goes by the road between one back end and the other.

### Before setting out, note three small things

Before the shop sends you out of the door, it notes down three pieces of random text at its own end. Each one guards against one thing:

- **`state`** guards against somebody slipping you their trip in place of yours. The address you come back with has to have the same one in it. If it doesn’t match, this isn’t the trip that set out from here.
- **PKCE** guards against the collection slip being picked up by somebody on the way. On setting out you hand over the hash of a piece of text, and when you change the slip for the letter you bring out the original. Whoever picked up the slip hasn’t got it.
- **`nonce`** guards against somebody using an old letter. It gets written into the letter, and when it arrives you see whether it’s the one from this trip.

That step in PKCE is just working out SHA-256 once:

```js
import { createHash } from 'node:crypto';

const verifier = 'a-long-random-string-kept-at-home';
const challenge = createHash('sha256').update(verifier).digest('base64url');
console.log(challenge);
```

It prints:

```text
pXoNG73DZgC6DgQzi4rIv8cY0x9TbuJxaY-q8T1WEfY
```

Everybody can see the `challenge`, and nobody can turn it back into the `verifier`. When you really use it, a new random `verifier` has to be made for each trip.

### When the letter comes, check it

That ID token is a JWT, so go by the rules for checking seals. Does the seal match? Was it Google who wrote it? Is it written to me, this small shop? Has it run out? Is the `nonce` right?

In it there’s a `sub`, which is this person’s number at Google. **Use that to know people by, and not the email address.** An email address can change, and a company address can even be passed on to the next employee. Google’s documentation says the same: `sub` doesn’t change, use that as the key.

The first time they come, make an account and note down “Google, this number”. The second time, if you find it, it’s still them.

There’s one hole to look out for. Somebody signed up earlier with their email and a password, and later on clicks Sign in with Google, with the same email. Do you join them into one by yourself? If you join them wrongly, you’ve given somebody’s account away. It’s safer to ask them to sign in the old way once first, and then link the two.

### After that, it’s no longer Google’s business

Once it’s been worked out who they are, the shop starts a session of its own for them and hands out a cookie of its own. From here on it’s no different from signing in with a password.

When they click “Sign out” at the shop, it’s the shop they’ve left. They’re still signed in at Google. And the other way round too.

### When you do it for real

For real, you go to Google’s console and register your site, get a `client_id` and a secret, and write down exactly which addresses people may be sent back to. That address can’t be off by a single character, not even by a slash. This is where the most people get stuck.

The secret goes in an environment variable, and is only used at the back end.

You write it from the beginning yourself so as to see what those flashes are. In a real product, use a library that everybody uses, or a ready-made sign-in service, and hand these checks over to it. It’s the same four steps on the FastAPI side. `OAuth2PasswordBearer` only has OAuth in its name. It’s for another situation, and not this one.

## Topic · Sign in with Google: what OAuth and OIDC do

### Before we start

1. Whose account do you usually use to sign in to other sites? After you click, which sites' names appear in the address bar, one after another?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express cookie-parser jose`. If you've installed them before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express cookie-parser jose
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Today we don't touch the real Google, and there's nothing to register. There's a pretend one below that goes through the same steps as the real one, and runs on your own computer. Don't type any real account or password.

Open the folder in VS Code and make a small folder inside it called `google`. If there's already one with that name, choose another. Both files go in it.

`google/fake-google.js`, the pretend Google, which you don't change:

```js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

// A pretend Google, only for your own computer. It goes through the same steps as the real one. The names and the secret are made up.
const issuer = 'http://localhost:4000';
const client = { id: 'signup-practice', secret: 'not-a-real-secret', redirect: 'http://localhost:3000/callback' };
const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = { ...(await exportJWK(publicKey)), kid: 'fake-1', alg: 'RS256' };
const codes = new Map();

const app = express();
app.use(express.urlencoded());

app.get('/authorize', (req, res) => {
  const { client_id, redirect_uri, response_type, scope = '', state = '', nonce, code_challenge, code_challenge_method } = req.query;
  if (client_id !== client.id || redirect_uri !== client.redirect || response_type !== 'code' || !scope.split(' ').includes('openid')) {
    res.status(400).send('client_id, redirect_uri, response_type or scope is not right');
    return;
  }
  if (!code_challenge || code_challenge_method !== 'S256') {
    res.status(400).send('Bring a code_challenge, with S256 as the code_challenge_method');
    return;
  }
  const code = randomBytes(16).toString('hex');
  codes.set(code, { nonce, code_challenge, expiresAt: Date.now() + 60_000 });
  const back = new URL(redirect_uri);
  back.search = new URLSearchParams({ code, state });
  res.send(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Pretend Google</title>
<h1>Pretend Google</h1><p>"Course sign-up" would like to know who you are, and your email address.</p>
<p><a href="${back.href.replaceAll('&', '&amp;')}">Continue as Lin (lin@example.com)</a></p></html>`);
});

app.post('/token', async (req, res) => {
  const { client_id, client_secret, code, code_verifier = '', redirect_uri, grant_type } = req.body ?? {};
  const saved = codes.get(code);
  codes.delete(code);
  const challenge = createHash('sha256').update(code_verifier).digest('base64url');
  if (client_id !== client.id || client_secret !== client.secret) {
    res.status(401).json({ error: 'invalid_client' });
    return;
  }
  if (grant_type !== 'authorization_code' || redirect_uri !== client.redirect || !saved || saved.expiresAt < Date.now() || saved.code_challenge !== challenge) {
    res.status(400).json({ error: 'invalid_grant' });
    return;
  }
  const id_token = await new SignJWT({ email: 'lin@example.com', email_verified: true, name: 'Lin', nonce: saved.nonce })
    .setProtectedHeader({ alg: 'RS256', kid: 'fake-1' })
    .setIssuer(issuer)
    .setAudience(client.id)
    .setSubject('108234567890')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(privateKey);
  res.json({ access_token: randomBytes(16).toString('hex'), token_type: 'Bearer', expires_in: 3600, id_token });
});

app.get('/keys', (req, res) => {
  res.json({ keys: [jwk] });
});

app.listen(4000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('The pretend Google is running: 4000');
});
```

`google/signin.js`, your site:

```js
import express from 'express';
import cookieParser from 'cookie-parser';
import { createHash, randomBytes } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const provider = 'http://localhost:4000';
const client = { id: 'signup-practice', secret: 'not-a-real-secret', redirect: 'http://localhost:3000/callback' };
const random = () => randomBytes(32).toString('base64url');
const cookie = { httpOnly: true, sameSite: 'lax' };

const trips = new Map(); // people who've gone out to sign in and aren't back yet
const sessions = new Map(); // people who are signed in
const accounts = []; // { id, provider, sub, email, name }

const app = express();
app.use(cookieParser());

app.get('/', (req, res) => {
  const account = sessions.get(req.cookies.practice_google);
  if (account) {
    // Somebody else wrote the name. Send it as plain text, don't join it into a page.
    res.type('text').send('Hello ' + account.name + ', you are number ' + account.id);
    return;
  }
  res.send('<!doctype html><html lang="en"><meta charset="utf-8"><title>Course sign-up</title><p><a href="/login">Sign in with (pretend) Google</a></p></html>');
});

app.get('/login', (req, res) => {
  res.status(501).send('Write step 1 here');
});

app.get('/callback', async (req, res) => {
  res.status(501).type('text').send('Write steps 2 and 3 here. The address brought back: ' + Object.keys(req.query).join(', '));
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Course sign-up is running: http://localhost:3000');
});
```

Open two terminals and `cd` into `google` in both. In one run `node fake-google.js`, and in the other `node --watch signin.js`. Don't go on until you see that each is running. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking.

Cookies take no notice of ports. Whatever other projects have put on localhost can be seen here too, and might get overwritten. So practise in a separate, empty browser profile. In Chrome and Edge, click the picture at the top right and add one, without signing in. In Firefox, type `about:profiles` in the address bar. All of today's cookies begin with `practice_`. Look at and delete only the ones that begin with that, and leave the rest alone. Use that profile to open `http://localhost:3000`.

### Quick checks

1. (Step 1) A site that prints photos only wants to fetch yours. Does it need an ID token for that?
2. (Step 2) Somebody finds yesterday's address, `code` and all, in your browsing history. What can they do with it?
3. (Step 4) Somebody changes the email address on their Google account and then signs in at the shop. Do they get a new account there?

### Goals

- Say what the four steps of all that jumping are, and in each one who's talking to whom.
- Use `state`, PKCE and `nonce`, and say what each guards against.
- After checking the letter, find the person by `sub`, and start your own session.

### Leave out

Registering in Google's console, reading people's calendars or mail, refresh tokens, and how to join up one person who has two ways of signing in.

### References

<https://developers.google.com/identity/openid-connect/openid-connect>
<https://openid.net/specs/openid-connect-core-1_0.html>
<https://www.rfc-editor.org/rfc/rfc9700.html>
<https://github.com/panva/jose>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `/login`: make a `state`, a `nonce` and a `verifier`, note them in `trips`, and use a cookie to remember which trip it is. Send the person to `/authorize` | You click sign in and see "Pretend Google". In the address you can point out who's asking, what they're asking for, and where to go back to |
| 2 | Click Continue and come back to `/callback`. Check `state` first, and then take the `code` to `/token` and change it for the letter | The terminal prints which things came back (only their names), and `id_token` is one of them |
| 3 | Check the `id_token` with the public key in `/keys`, look at who wrote it and who it's written to, and then check the `nonce` | In the terminal you see `sub`, `email` and `name` |
| 4 | Find the account by `sub`, and make one if there isn't one. Start your own session, and go back to the front page | The front page says "Hello Lin, you are number 1". Delete the cookie `practice_google`, sign in once more, and it's still number 1 |
| 5 | Make trouble three times: open the address of that "Continue" in a private window; after signing in, press Back and click Continue again; change a few characters of the `code` in the address | You don't get in any of the three times, and can say what stopped each one |

### Tutor notes and answer key (for the AI only)

Use only this pretend one all the way through. If I want to change to the real Google, finish this first, and then register by myself, following the official pages. The secret doesn't get pasted here.

**Step 1**

If I'm stuck: `const trip = { state: random(), nonce: random(), verifier: random(), expiresAt: Date.now() + 10 * 60 * 1000 };`, then another random `id`, `trips.set(id, trip)`, and `res.cookie('practice_trip', id, { ...cookie, maxAge: 10 * 60 * 1000 })`. For the address use `new URL(provider + '/authorize')` and `url.search = new URLSearchParams({ … })`, which saves dealing with the colons and slashes yourself. There are eight things to bring: `client_id`, `redirect_uri`, `response_type: 'code'`, `scope: 'openid email profile'`, `state`, `nonce`, `code_challenge`, `code_challenge_method: 'S256'`.

`code_challenge` is the SHA-256 of `verifier`, in `base64url`.

Whatever the pretend Google says isn't right, go and look at that. The real one does it too, and the most common is `redirect_uri_mismatch`.

Ask before moving on: There's no `openid` in the `scope`. What happens?

Listen for: Then it's only OAuth, and what you get is a pass, without the letter that says who it is. This pretend one answers 400 straight away.

**Step 2**

If I'm stuck: use `practice_trip` from the cookie to find that trip, and once it's found delete it from `trips`, because a trip can only be used once. If there's no such trip, or `expiresAt` has passed, or `state` is different, answer 400 and `return`. The 10 minutes on the cookie are the browser's side. A copy somebody took won't throw itself away, so this side has to look too. Changing it for the letter is `fetch(provider + '/token', { method: 'POST', body: new URLSearchParams({ … }) })`, with six things: `grant_type: 'authorization_code'`, `code`, `redirect_uri`, `client_id`, `client_secret`, `code_verifier`.

Print with `Object.keys(…)`. In a real project, writing whole tokens to the log is as good as letting them out.

This step is one back end talking to another. The browser can't see it, and the secret doesn't pass through it.

Ask before moving on: Somebody finds that `code` in your browsing history. Can they change it for the letter?

Listen for: No. Once it's been used it's no good. If it hasn't, they haven't got the secret or the `verifier` either.

**Step 3**

If I'm stuck: near the top of the file write `const keys = createRemoteJWKSet(new URL(provider + '/keys'));`. Then `jwtVerify(id_token, keys, { algorithms: ['RS256'], issuer: provider, audience: client.id, requiredClaims: ['sub', 'iat', 'exp', 'nonce'] })`. The library only looks at whether these are there, not at what they say. `payload.sub` has to be text that isn't empty, and `payload.nonce` has to be the same as the one noted for this trip. If any of them's wrong, answer 400 and don't go on. The session's only started after all of these have passed.

With the real Google, the address of the public keys is in its discovery file, and `iss` is `https://accounts.google.com`.

Ask before moving on: If you don't look at `audience`, what can go wrong?

Listen for: A letter they were given when signing in to another site could be used to get into yours. If that other site's run by somebody up to no good, they could pass themselves off as that person.

**Step 4**

If I'm stuck: when looking, look at two things, `provider === 'google'` and `sub`. The session's the same as in the topic on sessions: a random `sid`, `sessions.set(sid, account)`, a cookie called `practice_google`, and `res.redirect('/')`.

To sign in again, delete `practice_google` in the developer tools, refresh the front page, and click sign in again.

Every time `signin.js` is saved, the accounts and sessions are both emptied, and everything goes back to number 1, which doesn't count. Sign in twice without saving in between.

Ask before moving on: Lin gets a new email address and signs in again. Still number 1?

Listen for: Yes, because it goes by `sub`. The email can be updated while you're at it. Look first at whether `email_verified` in the letter is `true`. If it isn't, treat it only as something Lin typed in.

**Step 5**

The first: in the private window there's no `practice_trip` cookie, and it can't find the trip. Right-click on Continue and copy the link address. Copy it before clicking it in the normal window.

The second: that trip was deleted once it had been used, and the `practice_trip` cookie was cleared too.

The third: the `state` is right, but when you take the wrong `code` along, the other side answers `invalid_grant`, and you don't get anything for it.

To finish: stop both terminals, and delete `practice_google` and `practice_trip` in the developer tools.

Ask before moving on: Suppose the first one hadn't been stopped. What's the harm? After all, the victim would be signed in to the villain's account.

Listen for: They don't know it, and so they save their own address, card and files in the villain's account.

**Watch for**

Taking an access token as proof of who they are. Opening the `id_token` and using it without checking. Writing the `client_secret` in the front end, where everybody can see the code. Allowing any `redirect_uri` at all, which is asking villains to collect the `code`. Seeing the same email and joining two accounts into one by yourself. Copying the cookie here as it is for what goes online. The exercise goes over `http`, so `secure` isn't there. Online it has to be added.

### Quick check answers (for the AI only)

1. No. That's about what it can fetch, which is OAuth, and an access token does it. An ID token is from OIDC, for when you want to know who it is.
2. Nothing. It's good for one use, and changing it for the letter takes the shop's secret and the `verifier` as well.
3. Not if the shop goes by `sub`, because that stays the same. If it goes by the email, it takes them for a stranger.

### Explain it back

1. The product manager asks, "When users sign in with Google, do we get their Google password?" What do you say?
2. What happens when a user clicks "Sign in with Google"?

For the AI only: No, they sign in on Google's own page. What we get is a letter with their number at Google, their email and their name. We send the user to Google. They sign in there, and Google sends them back with a one-time code. Our server exchanges the code for an ID token, checks it, finds the account by its subject ID, and starts our own session.

### Next

Who may change this record: they're signed in, and you know who they are, but the thing they're changing is somebody else's.
