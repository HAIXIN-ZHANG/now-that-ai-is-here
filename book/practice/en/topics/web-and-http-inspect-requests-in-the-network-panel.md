---
name: Looking at requests in the Network panel
line: “The API’s broken.” Which one? Broken how?
need: Know methods, status codes and headers
time: 30 min
out: A problem report a colleague can act on straight away
checked: 2026-12-25
---
## Explanation

“Which tooth is it?”

“Over this side.”

The dentist doesn’t say anything. They turn the little mirror round and tap along your teeth with the handle, one at a time. At the third one you leave the chair.

“The API’s broken” is “over this side”. The Network panel is the handle of that mirror.

### One row, one tooth

Right-click the page, choose Inspect and go to Network. Every time the page asks for something, a row is added. It only records from the moment you open it, so have it open first, then refresh or click the button.

If there are too many rows, click Fetch/XHR at the top. Pictures and styles are put away and you’re left with the requests that code made.

Here’s how a row reads. This is a sketch, for a page where you choose your cinema seats.

```text
Name       Method  Status     Type   Time
seats      GET     500        fetch  1.24 s
movie      GET     200        fetch  31 ms
orders     POST    (pending)  fetch  Pending
```

You haven’t opened anything and you already know a fair bit. The film details are healthy. The seats got an answer, and the answer was that the server had failed. The order’s gone out and nobody’s replied. One page, three requests, three different conditions.

Method isn’t shown by default. Right-click the column headings and tick it.

### Four places to tap

Click a row and you get several tabs on the right. Each answers a different question.

- **Headers.** Who was called, with which method, what the status code was and which headers each side sent.
- **Payload.** What you handed over. If the tab isn’t there, you didn’t hand over anything.
- **Response.** The other side’s exact words. Preview next to it has the same thing, laid out more neatly.
- **Timing.** Where the time went. We’ll come back to it when something’s slow.

There’s also Initiator, which names the file and line that sent the request. If five places on a page all ask for seats, it tells you which one this was.

### Work down from the row

There’s an order to this. If you’re stuck on one question, don’t worry about the ones below.

| Look at | If it’s like this | Go here |
|---|---|---|
| Is there a row? | No | Check the filter’s off and you didn’t open the panel too late. If neither, the request never left. Look at the Console. The button isn’t connected, or some code before it failed. |
| Is there a status code? | It says `(failed)` or `CORS error` | It didn’t connect, or the browser held it back. The Console has the full sentence. |
| Status code | Starts with 4 | Start with what you sent. Go through the Payload and the address letter by letter. |
| Status code | Starts with 5 | Their side failed. Read the server’s logs. |
| Response | 200, but the contents are wrong | The data was wrong when it arrived. Still their side. |
| Response | Contents right, page wrong | The data got here and was drawn wrongly. Back to your own page code. |

The last two rows save the most time. When the front end and the back end both insist it isn’t them, open Response and see if the data’s right. That’s the argument over.

### Slow has more than one address

You waited three seconds for a request. Timing cuts those seconds up for you. Start with the longest piece.

- **Waiting for server response.** First find out what the server’s busy with. It may not be busy at all, just a long way away. Ask it for something equally small and compare.
- **Content Download.** First see if it’s too big and whether you could ask for less. If it isn’t big and it’s still slow, look at the connection.
- **Stalled** or **Queueing.** First count how many other requests are ahead of it. It may not have left the building.

Three kinds of slow, and three places to go first. Tell people only that it’s “a bit slow” and they’ll have to guess their way through all of them.

### Tell the person who’ll fix it

You’ve found the tooth. When you describe it, just say what you heard. You don’t have to make the diagnosis.

```text
Open the seat page for film 7. The seat map is empty and the spinner never stops.
GET /api/seats?show=88, status 500, took 1.24 s.
It returned {"error":"internal"}.
Only show 88 does this. Change it to 89 and it works.
I expected the seat map for that show.
Tried three times today at 14:20, same each time.
```

That line about 89 is worth several hours. The first thing anyone wants to know is when it breaks and when it doesn’t.

Before you paste a picture or any text, read it through. Headers often has a `Cookie` and an `Authorization` in it, and anybody holding those can pass for you for a while. Copy a row as cURL and both can go along for the ride. Export the lot as a HAR file and Chrome now leaves those headers out by default. The addresses, what you sent and what came back are all still in there. So are other people’s names and phone numbers.

### I definitely clicked. The list is empty

| What you see | Most likely |
|---|---|
| Not a single row | You opened the panel afterwards. Refresh. |
| Refreshed, still nothing | There’s something left in the filter box from last time. |
| The page changed and everything vanished | Tick Preserve log and it’ll keep the rows when you move on. |
| You changed the back end and still see the old version | Size says `disk cache` or `memory cache`. It never went to ask. Tick Disable cache and try again. That only works while the panel’s open. |

## Topic · Looking at requests in the Network panel

### Before we start

The data on a page hasn't appeared. What would you say to your back-end colleague?

### Starting code

Make a new folder, open it in VS Code and copy this file exactly. All I need to know for now is that three of the four buttons have a problem.

server.mjs

```js
import { createServer } from 'node:http';

const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Course enrolment</title>
<h1>Course enrolment</h1>
<button data-url="/api/courses">Courses</button>
<button data-url="/api/teacher">Teachers</button>
<button data-url="/api/signup" data-method="POST">Enrol</button>
<button data-url="/api/notice">Notices</button>
<p id="out">Press a button</p>
<script>
  for (const button of document.querySelectorAll('button')) {
    button.addEventListener('click', async () => {
      const out = document.querySelector('#out');
      out.textContent = 'One moment…';
      const response = await fetch(button.dataset.url, {
        method: button.dataset.method ?? 'GET',
        body: button.dataset.method ? JSON.stringify({ nmae: 'Lin' }) : undefined,
      });
      out.textContent = response.ok ? await response.text() : 'That didn’t work';
    });
  }
</script>`;

const server = createServer(async (request, response) => {
  const send = (status, type, text) => {
    response.statusCode = status;
    response.setHeader('Content-Type', type + '; charset=utf-8');
    response.end(text);
  };
  if (request.url === '/') return send(200, 'text/html', page);
  if (request.url === '/api/courses') return send(200, 'application/json', '["English","Maths"]');
  if (request.url === '/api/notice') {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return send(200, 'text/plain', 'Nothing on this Sunday');
  }
  if (request.url === '/api/signup') {
    let text = '';
    for await (const part of request) text += part;
    const { name } = JSON.parse(text);
    if (!name) return send(400, 'application/json', '{"error":"name is missing"}');
    return send(200, 'text/plain', name + ' is enrolled');
  }
  send(404, 'text/plain', 'No such address');
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000'));
```

Run node server.mjs and open http://localhost:3000 in Chrome or Edge.

### Quick checks

1. (Step 1) A colleague opens the panel on a page that's finished loading and says, "It's empty, so the page isn't asking for anything." What have they missed?
2. (Step 2) The list on the page is wrong. Which tab tells you whether it arrived wrong or was drawn wrong?
3. (Step 3) Timing says 40 ms waiting for the server and 3 seconds of Content Download. Where do you look first?

### Goals

- Find the request with the problem among many.
- Read what went out and what came back, and say which side the problem is probably on.
- Write a report that doesn't need follow-up questions.

### Leave out

Performance analysis as a whole, capturing other programs' traffic and tools for editing and resending requests.

### References

<https://developer.chrome.com/docs/devtools/network>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With Network open, press each button once and note its address, method, status code and time | All four rows are complete and I can point to the three with a problem |
| 2 | Open the Enrol row, read what went out and what came back, and find the cause | Say which word is wrong and which side it's on |
| 3 | Choose one of the three and write a report for a colleague | It has five things. How to reproduce it, address and method, status code, what came back and what should have happened |

### Tutor notes and answer key (for the AI only)

**Step 1**

Each thing a page asks for adds a row. Open the panel first, then press. It records only from then on. Fetch/XHR shows just what code requested. Hints in order: right-click, Inspect, Network, then the buttons. If there's no method, right-click a column heading and tick Method. The time is in the Time column. If the list is empty, look for leftover text in the filter.

Ask before moving on: All four buttons “did something”. What makes you say three have a problem?

Listen for: Teachers is 404, because the server has no /api/teacher. Enrol is 400, because the page sends nmae, not name. Notices is 200 but takes 3 seconds, because the server waits. Slow is a problem too.

**Step 2**

Click a row. Headers has the address, method, status and headers. Payload is what went out, Response is what came back. Read what they say first, then what you sent. With a 4, suspect your own side first. Hints in order: what does Response say is missing? Is it in the Payload? Go letter by letter. Is nmae written on the page's side or the server's?

Ask before moving on: Could the server accept nmae as well, so the page needn't change?

Listen for: Not a good idea. The misspelling would stay for ever and others would copy it. Fix the side that sends it.

**Step 3**

After “the API's broken” a colleague still has five questions. Answer them all at once and they can start. Before pasting, look for credentials, cookies and other people's details and remove them. Hints in order: begin with how to reproduce it, what to open and what to press. Copy the address, method and status exactly. End with what should have happened. No guesses needed.

Ask before moving on: You copy a row as cURL for a colleague. What should you watch for?

Listen for: It may contain your cookie and credentials. Whoever has them can act as you.

### Quick check answers (for the AI only)

1. It only records from the moment it's opened. Refresh with the panel open, and the requests turn up.
2. Response. If it's already wrong there, it's the server's side, and if it's right, the page drew it wrong. Payload is for what you sent.
3. At how much is coming back, and whether you could ask for less. The server itself answered quickly.

### Explain it back

Read your report aloud. Would a listener still need to ask anything? An API call fails on the page. How do you find out why?

For the AI only: All five things, no spare guesses. Open the Network panel, find the request, then check the status code, what we sent and what came back.

### Next

Cookies: how a site remembers you
