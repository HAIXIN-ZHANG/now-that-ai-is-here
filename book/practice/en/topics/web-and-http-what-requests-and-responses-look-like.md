---
name: What requests and responses look like
line: The browser and the server are having a conversation. You can read it.
need: Run a file with node and write a function
time: 25 min
out: One exchange where you can read every line
checked: 2026-12-25
---
## Explanation

Someone’s on the phone on the bus.

“Yep.” “No, not that one.” “Three.” “Tomorrow? Yeah, all right.”

You’re in the seat behind for four stops and you still don’t know what they’re buying.

When a page misbehaves, we only get half the conversation as well. A chilly “Something went wrong” on the screen. The other half, what the browser said and how the server answered, is all there in plain words. Nobody put it on speaker, that’s all.

### Make the call yourself

No browser and no `fetch`. We’ll write a few lines, send them over and see what comes back. Save this as `call.mjs` and run `node call.mjs`.

```js
import http from 'node:http';
import net from 'node:net';

const server = http.createServer((req, res) => {
  res.sendDate = false;
  res.setHeader('Content-Type', 'text/plain');
  res.end('3 lemons left');
});
await new Promise((ok) => {
  server.listen(0, '127.0.0.1', ok);
});

const { port } = server.address();
const line = net.connect(port, '127.0.0.1');
line.setEncoding('utf8');
line.write('GET /lemons HTTP/1.1\r\n');
line.write('Host: localhost\r\n');
line.write('Connection: close\r\n');
line.write('\r\n');

let heard = '';
for await (const part of line) heard += part;
console.log(heard.replaceAll('\r', ''));
server.close();
```

It prints:

```text
HTTP/1.1 200 OK
Content-Type: text/plain
Connection: close
Content-Length: 13

3 lemons left
```

The top half opens a shop that can only tell you how many lemons are left. In the bottom half, those four `write` lines are everything we said to it. `\r\n` is a line break, written the way HTTP wants them. We take out the `\r` before printing so the terminal doesn’t get jumpy.

There’s no secret code. One side wrote a few lines and so did the other. HTTP is an agreement about how to write them.

### The asking half

- **The first line** is `GET /lemons HTTP/1.1`. What I’d like to do, what I’m after and which version I’m speaking. The first two are the method and the path. Almost every investigation starts with them.
- **The lines below are request headers**, one to a line, with a name before the colon and a value after. `Host` says which site we’re calling, because one machine may be home to several. `Connection: close` means hang up when you’ve answered.
- **A blank line.**
- **Sometimes there’s a body.** You’ll only see one when a form or some data is being sent, like this.

```text
POST /orders HTTP/1.1
Host: localhost
Content-Type: application/json
Content-Length: 12

{"lemons":3}
```

### The answering half

Same frame, different first line. `HTTP/1.1 200 OK`. The `200` is the status code, and those three digits tell you whether it worked. `OK` is there for people. Programs ignore it.

Response headers come next. Look back at the code and you’ll see we only wrote `Content-Type`. Node.js counted the length and filled it in for us. It would normally add the date and time too. We switched that off with `sendDate = false`, or your output would never match this page.

Then a blank line, then the body.

### The blank line means “that’s all from me”

Nobody knows in advance how many headers there’ll be. A blank line tells the other side the headers are finished and here comes the real business.

Delete the lone `line.write('\r\n')` and run it again. The program just sits there and prints nothing. It isn’t broken. Someone in the shop is still holding the phone, waiting for you to go on. Sit it out with them and after a minute and a half or so they’ll say `408 Request Timeout` and hang up. If you’ve got somewhere to be, press Ctrl + C and put the line back.

`Content-Length` does a similar job. Agree on the length up front, and after thirteen bytes you know that’s the lot. A plain English letter happens to take one byte, and so does a space. In UTF-8 an é takes two and most Chinese characters take three.

### Newer versions, different clothes

Most sites now speak HTTP/2 or HTTP/3. What travels down the wire is no longer lines like these. It’s packed tight and you can’t read it by eye. Inside are the same few things. Method, path, status code, headers, body. The Network panel in a browser and `curl -v` lay them out for you in readable form, so this is still the frame to read by.

### When you only hear half

The easiest way to put both sides on speaker is `curl -v` followed by the address. Lines that start with a greater-than sign are yours. Lines that start with a less-than sign are the other side’s. If you never get as far as a less-than sign, read the last thing it said.

| `curl` says | Where it went wrong |
|---|---|
| `Could not resolve host` | You never got to dial. The name wasn’t found. |
| `Failed to connect` | You dialled and nobody’s at that port. Check the server’s running. |
| `Empty reply from server` | They picked up and hung up without a word. The server probably tripped halfway. Look at its terminal. |
| Nothing happens at all | They picked up and heard you. They just never answered. There may be a route in the code that forgot to call `end`. |

None of these four has a status code. It’s written in the first line of the answer. No answer, no code.

## Topic · What requests and responses look like

### Before we start

Have you heard of requests and responses? What do you imagine is written in them?

### Starting code

Make a new folder, open it in VS Code and add this file.

server.mjs

```js
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end('Places left: 3\n');
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000'));
```

Run it with node server.mjs. It stays open until you press Ctrl and C. After a change, stop it and run it again. Open a second terminal for typing commands.

### Quick checks

1. (Step 1) A request starts with `DELETE /orders/7 HTTP/1.1`. What is it asking for?
2. (Step 2) A response starts with `HTTP/1.1 404 Not Found`. Which part does a program go by, and what does it say?
3. (Step 3) Two sites live on one machine, and both have an `/about`. How does the server know which one you want?

### Goals

- Tell the request from the response in one exchange.
- Point out the method, path, status code, headers and body.

### Leave out

What each method and status code means, which come next, and the HTTP/2 and HTTP/3 formats.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages>
<https://curl.se/docs/manpage.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask your own server once with curl -v and mark the request | Point to the method, the path and one request header |
| 2 | Mark the response in the same output | Point to the status code, the content type and the body, and say what separates headers from body |
| 3 | Have the server print the method and path it receives. Answer /courses with course names and leave the rest as it was | Two paths give different content. In a browser, spot the extra thing it asked for |

### Tutor notes and answer key (for the AI only)

**Step 1**

curl sends requests from a terminal and -v shows the whole exchange. Lines starting with > went out, lines starting with < came back and lines starting with * are curl talking to itself. The first line of a request says what to do and to what. The headers below add who's asking and which formats suit them. Hints in order: leave the server running and use another terminal for `curl -v http://localhost:3000/courses`. Read only the > lines. GET is the method and the path follows. Failed to connect means the server isn't running, or the command was typed in the window that runs it. EADDRINUSE means 3000 is taken, often by a run you didn't stop.

Ask before moving on: What's in the Host line?

Listen for: The site being asked for. One machine may hold several and this tells them apart.

**Step 2**

A response has the same three parts. A first line with the result, headers, a blank line, then the body. 200 is the status code and means it worked. Content-Type says what's inside. Hints in order: read only the < lines. The < on its own is the blank line. What's below it is the body.

Ask before moving on: Which lines did your code write, and which did Node.js add?

Listen for: The code wrote the content type and the body. Node.js filled in the status code, the date, the length and so on.

**Step 3**

request in the function is what we've just been reading. response is what you write back. The method is request.method and the path is request.url. The function runs once for each request. Hints in order: put `console.log(request.method, request.url);` first, stop and run again. Use `if (request.url === '/courses')`, with `response.end('English, Maths, Coding\n');` and then `return;` inside. Open it once in a browser and count the lines the server printed. If nothing changed, the server wasn't restarted. A missing return writes headers twice and stops the server with “Cannot set headers after they are sent”.

Ask before moving on: The browser opened one address. Why might there be a line for /favicon.ico?

Listen for: The browser asks for the site's small icon by itself. Nobody clicked it, but it's a request all the same. Some browsers remember it and don't ask each time.

### Quick check answers (for the AI only)

1. To delete order number 7. The method says what to do, and the path says to what.
2. The 404. It says there's nothing at that path. The words after it are for people.
3. The path says `/about`, and the `Host` header says which of the two sites.

### Explain it back

Read that exchange aloud in your own words. What's in an HTTP request and an HTTP response?

For the AI only: A request has a method, a path, headers and sometimes a body. A response has a status code, headers and usually a body.

### Next

GET, POST, PUT, PATCH, DELETE
