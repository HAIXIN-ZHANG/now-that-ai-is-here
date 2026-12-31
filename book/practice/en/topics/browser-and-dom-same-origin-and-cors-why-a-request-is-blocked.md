---
name: Same origin and CORS: why a request gets blocked
line: It works in the terminal. Put it on a page and it’s blocked.
need: fetch, and reading request and response headers
time: 30 min
out: An API that says yes to your page and nobody else’s
checked: 2026-12-25
---
## Explanation

Halfway through the exam, somebody in the back row passes you a note.

It’s been written, folded and sent on its way. Two desks short of yours, the supervisor picks it up. The back row thinks you’ve got it. All you can see is someone standing there with something in their hand, not saying a word.

When your page asks another address for something and a red line with `CORS` in it turns up in the Console, that’s more or less what has happened.

### One seat over is somewhere else

The browser keeps track of where each page came from. That’s its origin. The scheme, the hostname and the port all have to match before two addresses count as the same place. Take a page on port 5173 and hold it up against a few others. Save this as `origin.mjs` and run `node origin.mjs`.

```js
const home = new URL('http://localhost:5173/seats');
const others = [
  'http://localhost:5173/menu?day=1',
  'http://localhost:8000/seats',
  'https://localhost:5173/seats',
  'http://127.0.0.1:5173/seats',
];
for (const link of others) {
  const same = new URL(link).origin === home.origin;
  console.log(same, link);
}
```

It prints:

```text
true http://localhost:5173/menu?day=1
false http://localhost:8000/seats
false https://localhost:5173/seats
false http://127.0.0.1:5173/seats
```

The last one seems harsh. `localhost` and `127.0.0.1` are both the computer in front of you. The browser compares what’s written, and what’s written is different. A lot of people who get blocked on their own machine get blocked right there.

The rule by default is that code on a page from one origin can’t read what another origin sends back. Why so strict? Here’s a hint. In the browser you’re using, you’re probably signed in to several sites at once. The exercise will ask you to follow that thought to the end.

### The note was passed all right

It’s the browser that stopped you. The network didn’t, and neither did the server at the other end.

Two small servers will show you. Put the page on 5173 and let 8000 be the API. The page asks, and the Console goes red. Now look at the terminal for 8000. The request arrived in perfect health and got its answer. Over there, nobody knows anything went wrong.

An ordinary `POST` ends the same way. The Console is red and the request still gets there. If the other end places an order whenever one comes in, the order has been placed, and your page is telling you it failed. “Blocked” and “it didn’t happen” are two separate facts, so think before you press the button again.

Ask the same address with `curl`, with Node.js or from somebody else’s server and you’ll get your answer. There’s no supervisor in those rooms. Which means this rule is there for the person sitting at the browser. It isn’t guarding your API. If the API needs to keep people out, it has to check who’s signed in and what they’re allowed to do.

Plenty gets through as well. Pictures from another origin still show, links still open and forms can still be sent there. The thing being stopped is code reading what another origin sent back.

### Ask the one who wrote the note

The supervisor will hand it over if whoever wrote it said beforehand that you may have it.

That goes in a response header, and the API being asked is the one that writes it. With the same two addresses, a page on 5173 and an API on 8000, the answer from 8000 needs this line.

```text
Access-Control-Allow-Origin: http://localhost:5173
```

The browser compares it with the page’s origin. If they match to the letter, your code gets the content. The arrangement is called CORS, cross-origin resource sharing. Note the word “sharing”. CORS is there to open a door. The rule about origins is what shut it.

So there’s nothing you can change in the front-end code that will help. The API has to change, either in its own code or in the settings of whatever gateway sits in front of it.

A `*` means anyone may look. That suits a public weather report or a public timetable. If the answer depends on who’s asking, name the origin.

### Some requests knock first

For an ordinary read, the browser just goes and asks, then decides whether you get to see the answer. Use `PUT` or `DELETE`, or put `Content-Type: application/json` in the request headers, and it sends an `OPTIONS` request ahead. This is where I’m from, this is the method I’d like to use, these are the headers I’ll bring. All right with you? The real request only sets out if the answer is yes.

It judges by the method and the headers. It doesn’t read the body. Label the very same JSON `text/plain` and it’s treated as an ordinary letter and posted straight away.

That trip ahead is called a preflight. If your terminal shows an `OPTIONS` and no sign of the `POST` you wrote, somebody knocked and was told no.

### The reason is in the red text

The error is long and two addresses in it matter. The one after `from origin` is your page. The one before it is the API you asked. The rest of the sentence says what was missing.

| The second half says | What happened |
|---|---|
| `No 'Access-Control-Allow-Origin' header is present` | The API didn’t send that line. Or it normally does, but something failed first and the error response went out without it. Check the status code. |
| `has a value 'http://localhost:3001' that is not equal to the supplied origin` | The line is there and names someone else. One extra slash makes it someone else. |
| `Response to preflight request doesn't pass access control check` | It got stuck at the knock. The API didn’t give `OPTIONS` a proper answer. |
| `from origin 'null'` | You opened the page by double-clicking the file, so it has no origin to show. Serve it from a small local server. |

### Which of these fixes anything?

- **Adding `mode: 'no-cors'` to `fetch`.** The red text goes away and so does the content. You’re handed a parcel you can’t see into.
- **Installing an extension that turns the check off.** The supervisor has left your room. Your users still have one in theirs.
- **Having your own server ask, and pass the answer to the page.** This one’s real. Between servers there’s no supervisor, and your page only talks to its own origin. The proxy in your development tools does exactly this, though only while you’re developing. You’ll have to set something up separately for the live site.

## Topic · Same origin and CORS: why a request gets blocked

### Before we start

Have you seen red text with CORS in it in the Console? How did you get past it?

### Starting code

Create a new folder, open it in VS Code and make this file. It starts two servers. Port 3000 is the web page and port 4000 is the API.

two.mjs

```js
import { createServer } from 'node:http';

const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Course enrolment</title>
<button>How many places are left?</button>
<p>Not asked yet</p>
<script>
  document.querySelector('button').addEventListener('click', async () => {
    const response = await fetch('http://localhost:4000/seats');
    const data = await response.json();
    document.querySelector('p').textContent = 'Places left: ' + data.left;
  });
</script>`;

createServer((request, response) => {
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(page);
}).listen(3000, '127.0.0.1');

createServer((request, response) => {
  console.log('API received:', request.method, 'from', request.headers.origin);
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ left: 3 }));
}).listen(4000, '127.0.0.1');

console.log('Page: http://localhost:3000  API: http://localhost:4000/seats');
```

Run node two.mjs. After changing the code, stop it and run it again.

### Quick checks

1. (Step 1) Do https://example.com and https://www.example.com have the same origin?
2. (Step 2) An API doesn't check who's signed in, but its CORS header only allows your own site. Can other people still get the data?
3. (Step 3) An endpoint returns my own orders, and it sends Access-Control-Allow-Origin: *. What's wrong with that?

### Goals

- Look at two addresses and say whether they share an origin.
- Read a CORS error and know which side has to change.

### Leave out

Every rule about preflight requests, cross-origin requests with cookies, and JSONP.

### References

<https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click the button, read the error in the Console, then judge five pairs of addresses | Point out both addresses in the error and get all five pairs right |
| 2 | Ask the same API with curl, then look at what the server printed | Explain whether the request arrived and who held the answer back |
| 3 | Make the API say yes to http://localhost:3000 and nobody else | The page shows Places left: 3. With the wrong origin allowed it's blocked again |

### Tutor notes and answer key (for the AI only)

**Step 1**

Scheme, hostname and port must all match for two addresses to share an origin. By default code on a page can't read what another origin sends back. In the error the page comes after "from origin" and the API's address comes before it. Compare each of these with https://a.com/x: https://a.com/y, http://a.com/x, https://api.a.com/x, https://a.com:8080/x and https://a.com/x?b=1. The path and anything after the question mark aren't part of the origin. Answers: same, different (scheme), different (hostname), different (port), same.

Ask before moving on: Suppose this rule didn't exist. You're signed in to your bank and you open a malicious site. What could happen?

Listen for: Its code might ask the bank with your sign-in attached and read your balance.

**Step 2**

Run `curl http://localhost:4000/seats` first, then click the button once more and compare the two. The browser enforces the rule. The request did arrive and the API did answer, but the browser won't give the content to the page. curl isn't a browser and doesn't apply the rule. If stuck: does the server's terminal gain a line after the click? What does that say about whether the request got there? At which point was the answer held back?

Ask before moving on: Can we say, then, that CORS stops other people calling my API?

Listen for: No. They can call it with curl or from their own server. Keeping people out takes sign-in and permissions.

**Step 3**

The side being read has to agree, so change the API and not the page. Add an Access-Control-Allow-Origin header naming the permitted origin. It goes in the server on port 4000, before end: `response.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');` with no slash on the end of the address. Then try http://localhost:3001, see how the error changes, and put it back.

Ask before moving on: A colleague says, "Just use a star, it's easier." When is that fine and when isn't it?

Listen for: Fine for public data anyone may read. Not for anything tied to a sign-in, where you name the origin. Browsers also refuse the star for requests that carry cookies.

Watch for mode: 'no-cors', which hides the error and the content along with it, and for extensions that switch the check off on one computer only. An origin written http://localhost:3000/ won't match because of the slash. A page opened by double-clicking has the origin null and is blocked too. A POST that sends JSON makes the browser send OPTIONS first. Bring that up only if they run into it.

### Quick check answers (for the AI only)

1. No. The hostnames are different. The scheme, the hostname and the port all have to match.
2. Yes. Only the browser enforces CORS. Anybody who asks with curl or from a server gets the answer.
3. The answer depends on who's signed in, so it isn't for everyone. Name the one origin that should have it.

### Explain it back

A front-end colleague says your API has a CORS problem. Which two things do you ask first? What is CORS, and which side do you fix?

For the AI only: Which origin the page was opened from and which address it's asking. Then check whether the API sent the header. CORS is how a server tells the browser which other origins may read its responses, so you fix it on the server that sends the response.
