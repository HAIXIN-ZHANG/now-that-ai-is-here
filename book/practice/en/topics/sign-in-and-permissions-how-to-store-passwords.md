---
name: How to store passwords
line: You click “Forgot password”, and the site emails your old password straight back. How thoughtful. How alarming.
need: Being able to write a function and use async, and having run a file with Node.js
time: 45 min
out: Two functions, one that stores a password and one that checks it
where: signup-api
checked: 2026-12-30
---
## Explanation

You click “Forgot password”, and a little later there’s an email: “Your password is mittens2019.”

That’s the one, every letter of it. It saves trouble, certainly. But think about it for a second. How does it know?

If it can post it back to you, then what’s been kept can be turned back into what it was. Either it’s lying there just as it is, or it’s been locked up, and they’ve got the key as well. If one day somebody carries off the database along with the key, that somebody can read it too. And you use the same `mittens2019` on six other sites.

### A site shouldn’t know your password

That sounds a bit odd. You tell it your password every time you sign in, so how can it not know?

The way to do it is to keep only something that can be recognised, but can’t be turned back. You can put a piece of steak through the mincer, but you can’t turn mince back into steak. Next time another piece comes in, mince that too. If the two lots of mince are exactly the same, it counts as the same piece.

This kind of mincing is called hashing.

```js
import crypto from 'node:crypto';

const grind = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 20);
console.log(grind('mittens2019'));
console.log(grind('mittens2020'));
console.log(grind('mittens2019'));
```

It prints:

```text
b22d1c191f807ae15f07
22a73bd59a6a27e4bd1f
b22d1c191f807ae15f07
```

They’re nearly the same word, and they come out completely different. The same one comes out the same every time. This only takes the first 20 characters, so it’s easier to look at.

By the way, encryption is something else. Encryption is locking a thing in a box, and with the key it opens. A password shouldn’t open, so you use hashing and not encryption.

### But it minces much too fast

SHA-256 is a good thing, and for checking files there’s nothing better. For storing passwords it has two faults.

The first is that it’s too fast. It was designed to be fast. An ordinary computer can do a million or more in a second, and special graphics cards are a great deal faster. Whoever stole the table doesn’t have to turn anything back. They only need a list of common passwords, and they mince them one by one and compare them with the table. One like `123456` matches in the blink of an eye.

The second is that the same password comes out the same. If forty rows in the table look alike, you don’t have to guess to know that these forty people all use the same one, and it’s most likely one that’s easy to guess.

### Everyone gets a different pinch of salt

The second fault’s easily cured. Before mincing, add a short piece of random text for each person, called a salt:

```js continues
console.log(grind('salt-7f3a' + 'mittens2019'));
console.log(grind('salt-c01b' + 'mittens2019'));
```

It prints:

```text
50d22f1ba97fd3dede1b
cc0ca4f2f8e10019d4cc
```

It’s the same password, and what’s stored for two people is different. When the thief has worked out one lot, it only does for one person. For the next they have to start again from the beginning.

The salt doesn’t have to be secret. It’s written right beside the hash, or you couldn’t check it yourself next time. It isn’t there to hide anything. It’s there to make everybody different.

### Slow on purpose

For the first fault, you have to change the mincer. A few algorithms were made specially for passwords. They’re very slow on purpose, and some of them eat memory on purpose too, so that graphics cards can’t go fast either. There are three names you’ll often see: Argon2, scrypt and bcrypt.

Node.js comes with scrypt, so there’s nothing to install:

```js
import { randomBytes, scryptSync } from 'node:crypto';

const salt = randomBytes(16);
const start = performance.now();
const key = scryptSync('mittens2019', salt, 32, { N: 16384, r: 8, p: 5 });
const spent = performance.now() - start;
console.log(key.length, spent > 5);
```

It prints:

```text
32 true
```

On my computer, doing this once takes about a hundred milliseconds. Somebody signing in doesn’t notice. But guessing a million of them takes more than a day. It used to be a matter of seconds.

The three numbers `N`, `r` and `p` look after how slow it is and how much memory it eats. This set is one of several listed on OWASP’s page (looked up in December 2026). What that page recommends most is Argon2id, and newer versions of Node.js come with it too. The exercise uses scrypt because slightly older versions have that as well. Computers get faster every year, so go back in a few years and see which set to use.

### When you store it, store how you did it

Keep only a hash in the table, and you’re in trouble in two years’ time when you want to make it a bit slower. The old users have the old way, and how do you know which is which?

So the usual way to store it is to join up the algorithm, the three numbers, the salt and the result in one string, something like this:

```text
scrypt$16384$8$5$salt$result
```

When you check a password, you read from this string how it was done at the time, work it out again the same way, and then compare.

There’s something to know about the comparing as well. When `===` compares two pieces of text, it stops as soon as they’re different, and how early it stops lets slip a little. Node.js has `timingSafeEqual`, which takes the same time wherever the difference is.

### There are fewer other rules than you’d think

Plenty of sites want a capital, a small letter, a number and a symbol, and a new one every three months. The result is a world full of `Mittens2019!`, which next quarter becomes `Mittens2020!`.

What the American standards body, NIST, says now is just the opposite. Don’t lay down which kinds of characters there have to be, and don’t make people change it regularly, unless it really has leaked. What matters is that it’s long enough, and that it isn’t on that list of common passwords.

Let people paste as well. People with a password manager have long, messy ones. If you don’t let them paste, you’re asking them to choose a shorter one.

### Something ready-made, or your own?

In the exercise you write two functions yourself so as to see what goes on. In a real product, signing up, signing in, getting back in, and stopping people trying over and over add up to a big piece of work. Hand it to a library or a sign-in service that’s been used for many years, and you’ll sleep better.

On the FastAPI side `pwdlib` is often used. `hash()` stores, `verify()` checks, and the salt and the way it was done are both in that string. The idea’s the same.

So the next time you click “Forgot password” and what you get is “Let’s set a new one”, don’t be cross with it. It really doesn’t know.

## Topic · How to store passwords

### Before we start

1. How many sites do you use the same password on? Don't tell me what it is, a rough number will do.

### Starting code

This topic only uses what comes with Node.js, so there's nothing to install. It goes in the `signup-api` folder. If you haven't got that folder, make one where you keep your practice folders:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

If the terminal says `File exists`, there's already one here. Nothing after that ran, and what's in it wasn't touched, so just `cd signup-api` and carry on. Type `node -v` first. It has to be 22.18 or newer.

Open it in VS Code and make a new `leaked.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import { createHash } from 'node:crypto';

// Made-up accounts for practice. On the left the person, on the right the password they set.
const accounts = [
  ['lin@example.com', 'sunshine1'],
  ['may@example.com', 'three-red-umbrellas'],
  ['helen@example.com', 'sunshine1'],
  ['omar@example.com', 'qwerty123'],
];

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const plain = accounts.map(([email, password]) => ({ email, stored: password }));
const hashed = accounts.map(([email, password]) => ({ email, stored: sha256(password) }));

console.log('The first way, stored just as it is:');
console.table(plain);
console.log('The second way, storing SHA-256:');
console.table(hashed.map((row) => ({ ...row, stored: row.stored.slice(0, 16) + '…' })));

// Pretend somebody has taken the hashed table. These are a few of everybody's favourite passwords.
const common = ['123456', 'password', 'qwerty123', 'iloveyou', 'sunshine1', 'football'];
// From here down, write your password guesser.
```

Run `node leaked.js`. Use only made-up passwords in this exercise, and don't write a single real one of your own in it.

### Quick checks

1. (Step 1) A site has to print your home address on a parcel, and wants it kept safe in the database. Encryption or hashing?
2. (Step 2) You give everybody a salt of their own and go on using SHA-256. What's still wrong?
3. (Step 3) Somebody steals the table, and the salts are in it. Were the salts any use?

### Goals

- Say why a password can't be stored as it is, and can't just be stored as SHA-256 either.
- Write two functions with the built-in scrypt: one that stores, one that checks.
- Have a different salt for each person, and store how it was done together with the result.

### Leave out

The sign-in endpoint and sessions, which are the next topic, getting back in after forgetting, two-step verification, passkeys, and limiting people who try over and over.

### References

<https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
<https://nodejs.org/api/crypto.html>
<https://pages.nist.gov/800-63-4/sp800-63b.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `leaked.js` and look at the two tables | In the first you can read everybody's password. In the second you can't, but you can point to the two people who use the same one |
| 2 | Write a few lines at the very bottom of the file: work out the SHA-256 of every word in `common`, and look for it in the second table | It prints three people's passwords, omar, lin and helen. Only may's wasn't guessed |
| 3 | Make a new `passwords.js` and write `hashPassword(password)`: a random salt, then scrypt, handing back a string `scrypt$16384$8$5$salt$result`. Store the same password twice | Both strings begin with `scrypt$16384$8$5$`, and are completely different after that |
| 4 | Write `checkPassword(password, stored)`, which reads the salt and the three numbers from that string, works it out again and compares | Both strings match the original password. One letter in the wrong case is `false`. If the stored string is empty, or the last part's gone, that's `false` too |
| 5 | Measure it: SHA-256 1000 times, and `checkPassword` 10 times, how many milliseconds each? Use your own numbers to work out how long guessing a million passwords would take each way | You can write down two times, and they're several thousand times apart or more |

### Tutor notes and answer key (for the AI only)

Remind me to use only made-up passwords all the way through. If I paste a real one, ask me to go and change that password.

**Step 1**

Encryption has a key and can be undone. A hash hasn't, and can't be turned back. The site only needs "it matches", it doesn't need "I can see it", so it uses a hash.

Ask before moving on: The rows for lin and helen are the same. What does that tell you?

Listen for: They have the same password. Without knowing what it is, a bit has already got out, and guessing one means guessing two.

**Step 2**

Only give me the requirement. If I'm stuck: two loops, the words on the outside, and `hashed` on the inside. What's compared is `row.stored === sha256(word)`.

Nobody turned anything back. They were tried one after another. A real list has hundreds of millions of words, and SHA-256 is fast, so it doesn't stand up to it.

Ask before moving on: Why wasn't may's `three-red-umbrellas` guessed?

Listen for: It isn't on the list, and it's long. With a bigger list it might be guessed too, so each guess has to be made slow as well.

**Step 3**

If I'm stuck: `import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';`, then `promisify(scrypt)` to turn it into something you can `await`. The salt is `randomBytes(16)`, and the length is 32: `await slow(password, salt, 32, { N: 16384, r: 8, p: 5 })`. Turn the salt and the result into text with `.toString('base64')`, and join them with `join('$')`. There's no `$` in base64, so they don't get mixed up.

The `scryptSync` in the explanation makes the whole server stop and wait for it. When you write an endpoint, use the one without `Sync`.

When `N` is made bigger you'll get `Invalid scrypt params … memory limit exceeded`. That's because Node.js only allows 32 MB by default, and you have to give it `maxmem` too. You won't run into it with this set.

Ask before moving on: The salt's written right beside it and gets stolen along with it. Wasn't it added for nothing?

Listen for: No. What's been worked out only does for one person. The next one has a different salt, and it has to be worked out again from the beginning.

**Step 4**

If I'm stuck: `const [, N, r, p, salt, key] = stored.split('$');`, and the three numbers have to be turned into numbers. Turn the salt and the result back with `Buffer.from(…, 'base64')`. `timingSafeEqual` needs both sides to be the same length, so when you work it out again, use `expected.length` for the length.

Have a look at what you've read first. It has to be exactly six parts, begin with `scrypt`, have three numbers that are the set you've used yourself, and a result of 32 bytes. If any of those is wrong, answer `false` and don't work it out. If the last part's empty, you're comparing empty with empty, and any password at all will match.

The three numbers are read from the string, and not fixed in the code. When you make it slower later on, the old users still match, and the next time each one signs in you change theirs to the new one.

Ask before moving on: A user has forgotten their password. Can you tell them what it was?

Listen for: No, we don't know either. All we can do is let them set a new one.

**Step 5**

If I'm stuck: `performance.now()`, before and after, and take one from the other.

For reference: in a container on a Mac, SHA-256 1000 times was about 1 millisecond, and `checkPassword` 10 times was about 1100. Going by that, a million would be about 1 second for the first, and about 30 hours for the second. It doesn't matter if my numbers are different, as long as there are a few noughts between them.

Ask before moving on: Then make it 10 seconds a time. Safer?

Listen for: The person signing in has to wait, and when a lot of people come at once the server can't keep up. Somebody could drag you down that way on purpose. OWASP says generally less than 1 second.

**Watch for**

Everybody having the same salt, fixed in the code. Then it's back to the same password giving the same result. Making the salt with `Math.random()`, or using the email address as the salt. Use `randomBytes`. Thinking that putting it through SHA-256 before storing it is enough. Using bcrypt without knowing that it only looks at the first 72 bytes, and what comes after doesn't count. Writing the password to the log with `console.log(req.body)`. However well the hash is stored, there's already a copy in the log.

### Quick check answers (for the AI only)

1. Encryption. It has to be turned back into an address, and a hash can't be. A password never has to be read again, so that gets hashed.
2. It's still far too fast. They can pick one person and try a great many common passwords in a second. Use one that's slow on purpose, such as scrypt.
3. Yes, they don't have to be secret. The same password still looks different for everybody, and a list worked out beforehand is no good, so they have to start again for each person.

### Explain it back

1. A workmate says, "The database has a password on it, so it's fine to keep them as they are inside." What do you say?
2. How would you store user passwords?

For the AI only: Backups, logs, staff with access, one injection: any of those could let the table out. A lot of people use the same password everywhere, so it's not only ours that leaks. If we store hashes, the table getting out isn't the same as the passwords getting out. I'd never store the password itself. I'd use a slow password hash like Argon2id or scrypt, with a different random salt for each user, and save the settings with the hash so I can make it stronger later.

### Next

Sessions and cookies: the password matched. When the next request comes, how do you still know who it is?
