---
name: From typing an address to seeing a page
line: You press Enter and there’s the page. It’s been passed from hand to hand in under a second.
need: Open a terminal and type a command
time: 25 min
out: A map of the journey, drawn by you
checked: 2026-12-25
---
## Explanation

A friend tells you about a bookshop called the Lighthouse. Worth a visit, they say. You didn’t ask for the street number and they didn’t offer it. Neither of you would have remembered.

Before you set off, you type the name into a map. It gives you a street and a number. You follow the numbers to the right door, go in and ask for a book.

Type an address into your browser, press Enter, and it runs the same errand. It just takes less than a second.

### There’s a lot in one line

Take an address apart first. JavaScript comes with a tool for the job. Save this as `parts.mjs` and run `node parts.mjs`.

```js
const url = new URL(
  'https://shop.example.com/tea?size=small#notes'
);
console.log(url.protocol);
console.log(url.hostname);
console.log(url.pathname);
console.log(url.search);
console.log(url.hash);
```

It prints:

```text
https:
shop.example.com
/tea
?size=small
#notes
```

- **`https:`** is the protocol, the agreed way of talking.
- **`shop.example.com`** is the domain, or who we’re looking for.
- **`/tea`** is the path, what we’d like once we get there.
- **`?size=small`** is the query, a few extra conditions.
- **`#notes`** is the fragment, the part of the page to turn to. That’s the browser’s note to itself. It never gets sent.

Sometimes there’s a `:3000` after the domain. That’s the port, like the number of a counter inside the building. You don’t usually see one because `https` goes to 443 unless told otherwise.

### Swap the name for a number

Machines find each other by IP address, a string of numbers. The map that turns a domain into an IP address is called DNS. You can look one up yourself. This is what came back on 30 December 2026. Your numbers will probably be different.

```text
$ nslookup example.com
Server:		192.168.0.1
Address:	192.168.0.1#53

Non-authoritative answer:
Name:	example.com
Address: 172.66.147.243
Name:	example.com
Address: 104.20.23.154
```

The first two lines say who did the looking up. Here it was the router at home. The answer’s underneath. This name has two addresses, and either will do.

Answers are remembered for a while so nobody has to ask each time. That’s why, when someone moves a website and updates the listing, they can already be looking at the new place while a friend is still knocking on the old door. The friend has to wait for their copy to expire.

### You talk once you’re through the door

With an address in hand, the browser connects to that machine. For `https` they also check identity and agree on how to encrypt things. Only then does the browser say what it came to say. That’s the request. From `shop.example.com`, I’d like `/tea`, small, please.

The server sends back a response. First whether it worked, then the goods. The first thing handed over is some HTML.

### The first delivery is more like a shopping list

The HTML has words in it, and also notes like “there’s a picture here, at `/cup.png`”. The picture itself isn’t inside. Somebody has to make another trip.

To watch the trips happen, start a small server that writes down every visit.

```js not-run
import http from 'node:http';

const page = `<!doctype html>
<link rel="stylesheet" href="/tea.css">
<h1>Green tea</h1>
<img src="/cup.png" alt="A cup of tea">`;

http.createServer((req, res) => {
  console.log(req.url);
  const type = 'text/html; charset=utf-8';
  res.setHeader('Content-Type', type);
  res.end(req.url === '/' ? page : '');
}).listen(3000, '127.0.0.1');
```

Save it as `tea.mjs`, run it and open `http://127.0.0.1:3000` in a browser. If it says `EADDRINUSE` straight away, something else is using port 3000. Change it to 3001 here and in the address. Leave the program you don’t recognise alone.

You opened one address. This time the terminal had four lines.

```text
/
/tea.css
/cup.png
/favicon.ico
```

The first is the page itself. The browser found the next two missing as it read and went back for them. They set off together, so either might get there first. The last is the small icon for the tab. Nobody asked for one. Browsers check anyway. Some won’t check again once they’ve asked, so you might see only three lines.

The picture on the page is broken and doesn’t need fixing. This little server only keeps a log. Whoever comes for the styles or the picture gets a blank sheet. Press Ctrl + C to stop it when you’ve seen enough.

On a real site it isn’t three extras. It’s often dozens, or a hundred and something, and not all from the same place. Each new domain means going back to the map.

As things arrive, the browser puts structure and styles together, works out how big each part is and where it goes, and paints it. What you see is the very last step.

### Each stop has its own complaint

When a page won’t open, Chrome prints a line of capitals near the bottom. It tells you exactly how far you got.

| It says | You stopped at |
|---|---|
| `DNS_PROBE_FINISHED_NXDOMAIN` | The map. There’s nothing by that name on it. Check your spelling first. |
| `ERR_CONNECTION_REFUSED` | The door. The building’s there but nobody’s at that counter. On your own computer, the server probably isn’t running. |
| `ERR_CONNECTION_TIMED_OUT` | The door. You’ve been knocking for ages without a sound from inside. |
| `ERR_CERT_DATE_INVALID` | The identity check. The certificate has expired, or your computer has the wrong date. |

There’s one you’ve definitely met that isn’t in the table, 404. Where does that one stop? You’ll be asked in the exercise.

## Topic · From typing an address to seeing a page

### Before we start

What do you think happens after you type an address and press Enter? Say whatever comes to mind. Being wrong is fine.

### Starting code

No code needed. Keep a browser and a terminal open. We'll practise on https://developer.mozilla.org/en-US/docs/Web/HTML?plain=1#guides

### Quick checks

1. (Step 1) In `https://shop.example.com/search?q=mint#page2`, which part does the server never get to see?
2. (Step 2) You type an IP address into the address bar, and not a name. Is DNS needed?
3. (Step 3) The HTML mentions one stylesheet and three pictures. How many requests is that at least, the first time you open it?

### Goals

- Split an address into parts and say what each is for.
- Describe the steps from pressing Enter to seeing the page, in order.

### Leave out

TCP in detail, caching rules and certificates, which come later.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Split that address into five parts | Name all five and say what changing each would do |
| 2 | Use nslookup to find the address behind the domain, then ask about one that doesn't exist | I've seen real addresses and what a failed lookup looks like |
| 3 | Open the page, refresh with the Network panel open and see how much it asked for. Then draw the journey | Say what was requested first, and tell the story of the drawing in order |

### Tutor notes and answer key (for the AI only)

**Step 1**

An address is a set of instructions. How to talk, who to find, what to ask for, any extra conditions and where to look. The five parts are the protocol https, the domain developer.mozilla.org, the path /en-US/docs/Web/HTML, the query after the question mark and the fragment after the hash. The fragment is never sent to the server. The browser uses it to jump to a place on the page. Hints in order: find ://. What's before it is the protocol. The domain runs to the first single slash. Cut the rest at ? and #.

Ask before moving on: Change en-US to fr. Which part did you change, and will the server know?

Listen for: The path. Yes, and it can send different content.

**Step 2**

Machines use numeric addresses, not names. DNS translates. The address must be found before anyone can connect. If the lookup fails, the browser says it can't find the site and no web server has received a request. If nslookup is new, `nslookup domain` asks DNS for the address of that name. Hints in order: run `nslookup developer.mozilla.org` and read the Address lines at the end. Then try `nslookup no-such-course-page.example`. The Server at the top did the asking and isn't the answer. If a work network blocks nslookup, have me explain what it would do and record it honestly as not tried.

Ask before moving on: How is “can't find this site” different from 404?

Listen for: With the first, we don't even know where the server is. With 404, we reached the server and it said there's no such page.

**Step 3**

The browser gets the HTML first, finds it also needs styles, pictures and scripts, then asks for each. In order: split the address, look it up, connect, send the request, receive HTML, ask for the rest, draw. Hints in order: open Inspect, go to Network, then refresh. An empty panel usually means no refresh. Is the first row a document? The total number of requests is at the bottom left.

Ask before moving on: If a picture is very slow, can the text appear first? Why?

Listen for: Usually. The HTML arrived first, and the picture was asked for separately afterwards.

### Quick check answers (for the AI only)

1. `#page2`. That's the browser's own note about where on the page to go. `?q=mint` is sent along, as a condition for the server.
2. No. DNS turns a name into the machine's address, and you've already got that.
3. Five: the page, the stylesheet and the three pictures. Often there's one more, for the icon on the tab.

### Explain it back

Talk through your drawing in a minute. What happens when you type a URL and press Enter?

For the AI only: Split, look up, connect, request, response, ask for more and draw, in the right order. The browser finds the server's address with DNS, connects, sends a request, gets HTML, then fetches the other files and draws the page.

### Next

What requests and responses look like
