---
name: What HTTPS protects
line: The address bar says it’s secure. So is it safe to type your password?
need: Requests, responses and cookies
time: 25 min
out: A table of what it looks after and what it doesn’t
checked: 2026-12-25
---
## Explanation

Anyone who’s sent a postcard home from a holiday knows the person it’s addressed to is often not the first to read it.

Whoever sorts it can see it. So can whoever delivers it. The neighbour gets it by mistake and has a quick look too. Nobody means any harm. The words are on the outside.

HTTP sends postcards. Between you and the site there’s the café Wi-Fi, an internet provider and several machines whose owners nobody could name for you. Every one of them can read it. They can change it, too.

### An envelope that shows if it’s been opened

HTTPS is the same HTTP with a layer called TLS around it. That gets you three promises for the journey.

1. If someone gets hold of it, they can’t read it.
2. If someone’s touched it, the person receiving it will know.
3. The other end really is the domain in the address bar.

People forget the second. It matters just as much as the first. Try it with a small piece of encryption. We’ll lock a message, then pretend somebody meddled with it on the way. Save this as `seal.mjs` and run it with `node seal.mjs`.

```js
import {
  createCipheriv, createDecipheriv, randomBytes,
} from 'node:crypto';

const kind = 'aes-256-gcm';
const key = randomBytes(32);
const once = randomBytes(12);

const lock = createCipheriv(kind, key, once);
const sealed = Buffer.concat([
  lock.update('See you Friday', 'utf8'), lock.final(),
]);
const seal = lock.getAuthTag();

function open(letter) {
  const box = createDecipheriv(kind, key, once);
  box.setAuthTag(seal);
  const words = box.update(letter);
  return Buffer.concat([words, box.final()]).toString();
}

console.log(sealed.length, open(sealed));
sealed[0] ^= 1;
try {
  open(sealed);
} catch (error) {
  console.log('Cannot open it:', error.message);
}
```

It prints:

```text
14 See you Friday
Cannot open it: Unsupported state or unable to authenticate data
```

No need to remember the code. The last few lines are the interesting part. `sealed[0] ^= 1` flips a single bit. The person at the other end doesn’t get a slightly odd sentence. They can’t open the thing at all. TLS often uses this kind of lock. The two sides cut new keys for each conversation and throw them away afterwards.

Without this layer, somebody along the way could slip an ad into a page, or swap the Download button for something else. Neither you nor the site would notice.

### There’s still writing on the envelope

It has to say where it’s going or it won’t get there. So the people carrying it can’t open it, but they don’t know nothing.

HTTPS locks up what you say to each other. It can’t hide that you’re talking. For anything you’re unsure about, ask whether it’s written on the letter or can be seen from outside. There are seven things for you to sort in the exercise.

### How do you know it’s them?

The best lock in the world is no help if you’ve posted it to a crook. So the site has to show a certificate first.

Certificates come from organisations the browser trusts. Before they issue one, they set a small test. You say this domain’s yours, so put this string we’ve chosen on it. If you can, you’re in charge of it, and here’s your certificate. This is one seen with `openssl` on 30 December 2026. Only four lines are shown.

```text
subject=CN=example.com
issuer=C=US, O=SSL Corporation, CN=Cloudflare TLS Issuing ECC CA 3
notBefore=Nov 24 23:48:34 2026 GMT
notAfter=Feb 22 23:53:08 2027 GMT
```

Who it’s for, who issued it, the first day and the last. This one is good for three months. It has to be replaced before it runs out, usually by a program. One day the program doesn’t run, and some morning nobody can open the site.

Look at what was checked. Do you control this domain? Not whether you’re a nice person, and not whether the handbags are real. Somebody can register a domain one letter away from a bank’s and get a perfectly genuine certificate for it. So if there’s no warning in the address bar, all you know is that you’ve reached the domain written there. Whether that’s the right one is up to you. Read it letter by letter.

### Out of the envelope, out of its hands

The letter’s arrived and it’s been opened. The envelope has no say in what happens next.

- How the site stores what it receives, and in what form.
- Whether people who work there can look through it.
- Who wrote the code in the page, and whether anything came in with it.
- Whether some other program on your computer is watching you type.

When somebody says “but we use HTTPS, how did it leak?”, it’s usually one of these.

### When the browser stops you

| It says | It means |
|---|---|
| `ERR_CERT_DATE_INVALID` | The certificate has expired, or your computer has the wrong date. |
| `ERR_CERT_COMMON_NAME_INVALID` | The certificate was made out to another domain. Common when someone adds a subdomain and forgets to include it. |
| `ERR_CERT_AUTHORITY_INVALID` | The browser doesn’t know whoever issued it. You get this with a certificate you signed yourself, and on some company networks that open traffic to inspect it. |
| The page is HTTPS and the Console says `Mixed Content` | Something in the page still asks for an `http://` address. Change it to `https://`. |

If you meet one of the certificate errors on someone else’s site, stop there. Don’t click through. On your own site, fix it quickly, and don’t teach people to click through either.

`http://localhost` on your own computer isn’t blocked. The words never leave the machine, so the browser treats it as safe. You don’t need a certificate to practise.

## Topic · What HTTPS protects

### Before we start

Has a browser ever told you a site was “not secure”? What did you do?

### Starting code

No code needed. Keep a browser and a terminal open.

### Quick checks

1. (Step 1) A shop's domain is sold, and the new owner gets a certificate for it. There's no warning. Does the certificate tell you anything's changed?
2. (Step 2) With HTTPS, what can someone on the same Wi-Fi still see?
3. (Step 3) A link in an email opens a page that looks like your bank's, and there's no warning. What do you still have to check?

### Goals

- Name the three things HTTPS looks after.
- Say what it can't do, so it isn't mistaken for all-round insurance.

### Leave out

The mathematics of encryption, getting your own certificate and each step of the TLS handshake.

### References

<https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security>
<https://letsencrypt.org/how-it-works/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open an HTTPS site and look at its certificate, then open a practice site whose certificate has expired | Say which domain the certificate is for and when it ends. I've seen a browser step in |
| 2 | Sort seven things into what someone along the way can see and what they can't | A reason for each of the seven |
| 3 | Decide whether HTTPS helps in four situations and put them in a table | All four are right, each with a line on what you'd rely on instead |

### Tutor notes and answer key (for the AI only)

**Step 1**

HTTPS is HTTP wrapped in TLS. It looks after three things. Nobody along the way can read it, a change is noticed, and the other end really is this domain. The third relies on a certificate from an organisation everyone trusts, which first checks that you control the domain. Hints in order: click the icon left of the address, then the line that says the connection is secure. The wording varies between browsers. Find who it's for and when it ends. The practice site is https://expired.badssl.com, made to show what an expired one looks like. Stop at the warning. There's no need to continue. If it won't open, skip it and say so honestly.

Ask before moving on: If a certificate has expired, was the site set up by a crook?

Listen for: Not necessarily. Usually someone forgot to renew it. But the browser can't confirm who's there, so it stops you. If it's your workplace's site, tell a colleague at once and don't teach users to click through.

**Step 2**

You're on café Wi-Fi and someone in between is watching the traffic. The seven are the password you type, the contents of the page, the cookie, the words after the question mark in the address, which domain you're connected to, roughly how much was sent and when. What's said is encrypted. Who you're talking to mostly isn't, and the domain can usually still be made out. Hints in order: the password, contents and cookie are inside the request and response, so they can't be seen. The words after the question mark are inside the request too, so not on the way. They do stay in the browser history and the server's logs. The other three can be seen.

Ask before moving on: If nobody along the way can see it, can a password go in the address?

Listen for: No. It stays in the history and in server logs, and goes along when you copy the address to someone.

**Step 3**

It looks after the journey. What happens at either end is beyond it. The four are a fake bank with a certificate, a site that stores passwords exactly as typed, a page that shows code someone else entered through innerHTML, and malware on your computer. Secure in the address bar means the route is secure and the other end is that domain. It doesn't mean the people are trustworthy. Hints in order: for each, is the problem on the way or at one end? The fake site's certificate is real, issued for its own look-alike domain. HTTPS helps with none of the four, so write what does. Those are reading the domain carefully, storing passwords only after running them through an algorithm made for the job, showing other people's input as text, and system updates with security software.

Ask before moving on: Then why should a course page with no sign-in and no passwords use HTTPS?

Listen for: Without encryption, someone along the way can change it and add ads or a fake enrolment form.

### Quick check answers (for the AI only)

1. No. It proves that whoever's there controls the domain. It doesn't say what they're like, or whether they were there last year.
2. Mostly the domain you're connected to, when, and roughly how much was sent. Not the page, what you type, or what comes after the domain in the address.
3. The domain, letter by letter. A fake site can have a perfectly genuine certificate for a domain of its own.

### Explain it back

Someone at home asks whether every site with a padlock is safe. Answer in three sentences. What does HTTPS protect, and what doesn't it protect?

For the AI only: Nobody along the way can read or change it. It says nothing about whether the other side is a crook. Check the domain before you type. It keeps data private and unchanged between browser and server and proves the domain. It doesn't prove the site is honest or its code safe.
