---
name: Show progress while it works
line: Twenty seconds of a spinning circle. Is it busy, or is it dead?
need: Have done the topic on streaming, know a little JavaScript for web pages
time: 55 min
out: A page that shows how far it’s got, and picks up again after the connection drops
checked: 2026-12-30
---
## Explanation

There’s a little window in the oven door.

It doesn’t bake the cake any faster. But an oven without one, you can’t help opening. And every time you do, the middle sinks a bit.

People who are waiting for an AI open the door as well. They press the button again, they reload the page, they close it and start over.

### Twenty seconds is a long time

For a model to answer one question takes a few seconds. If it’s working by itself, step after step, looking this up and that up and thinking again, twenty seconds or two minutes are nothing unusual.

If all there is on the page is a circle going round, people believe it for the first five seconds. At ten they start to wonder. At twenty they think, has it died?

But it had finished with the flights by the third second and with the hotels by the eighth. It’s done a great deal and never said a word.

### Leave the door open and pass things out

An ordinary web page asks once, gets one answer, and then the door’s shut. If you want to say something while it’s working, the door has to stay open, and every time the back end finishes something, it passes it out.

Browsers have a way of doing that built in, called SSE, server-sent events. It’s very plain to look at. It’s just lines of text, and an empty line means that’s one thing finished:

```text
id: 1
data: {"kind":"doing","what":"flights"}

id: 2
data: {"kind":"doing","what":"hotels"}

id: 3
data: {"kind":"words","words":"There's one"}

id: 4
data: {"kind":"end"}
```

On the page, an `EventSource` takes them in and deals with each as it comes.

They aren’t all the same kind of thing. Some say **what it’s doing now**, and they replace that small line of text. Some are **a bit of the answer**, and they’re added at the end. Some say that **it’s finished**, or that **something went wrong**. Say which kind each of them is, or the page won’t know where to put it. Sending only the words of the answer is what we call streaming. For the first half of its work an agent often hasn’t got a single word yet, so it needs the first kind all the more.

One small thing to remember. When “finished” arrives, the page has to shut the door itself. If it doesn’t, and the back end ends the connection, `EventSource` thinks it’s been cut off. Being very conscientious, it connects again, and the whole job’s done a second time.

### Say it so a person understands

What the back end knows is `flights`. What people should see is “Looking at flights for Friday”.

Put a small table in between, one phrase for each. If somebody added a tool last month called `legacy_refund_check_v2` and forgot to put it in the table, that still mustn’t turn up on the page the way it is.

Some things shouldn’t be passed out at all. An internal error, say, with a long string of paths and line numbers that only frightens people. Or something that isn’t settled. If you’re just finding out whether a flight can be changed, don’t write “Changing your flight”. Go through your own program and see what else there is.

Don’t make up a percentage. It doesn’t know itself how many steps there’ll be, and we’ve all seen the kind of bar that gets to 99 and stays there.

If nothing’s happened for a long time, there should be a sentence too, to say how things stand. And a button for not waiting any longer.

### Into the lift

A phone goes into a lift and the connection’s gone. It comes out, and it’s back.

When `EventSource` loses its connection it tries again by itself, and it brings along a message: I’ve had number 2. That’s what the `id` in there was for. The back end sees it and goes on from number 3.

For that to work, one thing has to be changed first. **Whoever does the job and whoever passes things out have to be two different parts.**

If they’re written as one, every connection that comes in starts the job from the beginning. Just imagine what happens when somebody goes up and down in a lift.

Once they’re apart, the job only starts once, and as each thing’s finished, it’s written in a book. Whoever connects gets it read out from the number they ask for. They could even be on another computer. Before you read it out, though, remember to check whether it’s their book.

### Then you put it online and it doesn’t work

This happens all the time. On your own computer it comes one thing after another. You put it online, and there’s nothing for twenty seconds and then the whole lot at once.

The program hasn’t changed. There’s another layer in between now. In front of a website there’s often a proxy, and it means well, and saves things up until it’s worth sending them. Look at the settings of that layer and tell it not to. See as well after how long without anything it shuts the door. If there’s been nothing new for a good while, send a line with nothing in it every fifteen seconds or so, to say you’re still there.

And not everything needs this. If it’s done in two seconds, a circle’s fine. If it takes half an hour, don’t make anybody watch. Say you’ll let them know, and let them get on with something else.

## Topic · Show progress while it works

### Before we start

1. You're waiting for a program for twenty seconds. What would make you happy to go on waiting?
2. Have you ever sent text to a page bit by bit?

### Starting code

Have me make a new folder called agent-progress, or another name if there is one already, open it in VS Code and create two files.

server.mjs:

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

// A made-up agent. It hands over one event each time a step is done.
async function* runAgent() {
  const events = [
    { type: 'step', name: 'search' },
    { type: 'step', name: 'getSeats' },
    { type: 'text', text: 'Saturday is full, ' },
    { type: 'text', text: 'but there are 2 places on Sunday afternoon.' },
    { type: 'done' },
  ];
  for (const event of events) {
    await wait(1000);
    yield event;
  }
}

createServer(async (request, response) => {
  if (request.url === '/') {
    response.setHeader('content-type', 'text/html; charset=utf-8');
    return response.end(readFileSync('index.html'));
  }
  if (request.url !== '/run') return response.writeHead(404).end();
  let all = '';
  for await (const event of runAgent()) all += event.text ?? '';
  response.setHeader('content-type', 'text/plain; charset=utf-8');
  response.end(all);
}).listen(3000, '127.0.0.1', () => console.log('Open http://127.0.0.1:3000'));
```

index.html:

```html
<!doctype html>
<html lang="en-AU">
<meta charset="utf-8">
<title>Change the day</title>
<button id="ask">Can I change to Saturday?</button>
<p id="status" role="status"></p>
<p id="answer"></p>
<script type="module">
  const status = document.querySelector('#status');
  const answer = document.querySelector('#answer');
  document.querySelector('#ask').addEventListener('click', async () => {
    status.textContent = '…';
    answer.textContent = await (await fetch('/run')).text();
    status.textContent = '';
  });
</script>
</html>
```

Run it with `node server.mjs`. After a change to the back end, stop it and run it again.

### Quick checks

1. (Step 2) Besides the words of the answer, what else should be sent?
2. (Step 3) Can getSeats be shown to the user just like that?
3. (Step 4) After the connection dropped, how do you know where to go on from?

### Goals

- Send different kinds of events with SSE and have the page deal with each.
- Pick up again after a drop, with nothing twice and nothing missing.

### Leave out

WebSocket, notifications on phones, and how to estimate a percentage.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events>
<https://developer.mozilla.org/en-US/docs/Web/API/EventSource>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click once, count the seconds with nothing happening, and write down what I was thinking | About 5 seconds, and one honest sentence |
| 2 | Change the back end to SSE, sending each event as it comes | `curl -N http://127.0.0.1:3000/run` shows a bit more every second, and I can see five events |
| 3 | Take them in on the page with `EventSource` and turn each kind into words for people | I see “Reading the rules”, then “Looking up places”, then the answer. When it's finished, the button works again |
| 4 | Give each event a number. After a drop, send only what hasn't been sent | After one drop in the middle, the answer at the end is exactly the same as without |
| 5 | Write down what shouldn't be shown, and what to say when it's been stuck for too long | At least three things not to show, and a sentence for when it's taken over 15 seconds |

### Tutor notes and answer key (for the AI only)

**Step 1**

It's the same amount of work, but if people can see something moving, they'll wait. An agent takes several steps and is often much slower than a single answer, so it needs this all the more. Hints: Count the seconds. Is anything happening in the terminal? At which second did you feel like closing it?

Ask before moving on: In the first two seconds, what had it already done?

Listen for: After one second it had read the rules, after two it had looked up the places. It just hadn't told anybody.

**Step 2**

SSE is a response that stays open while the back end writes line after line into it. Browsers have something built in for taking it. The format's simple: `data: ` with a line of JSON after it, then an empty line, and that's one event. The type at the beginning is text/event-stream. Hints: `response.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' })`. `` response.write(`data: ${JSON.stringify(event)}\n\n`) ``. Only call response.end() after the loop.

Ask before moving on: You left out one of the line breaks. What happens?

Listen for: The browser thinks this event isn't finished yet and never deals with it.

**Step 3**

The back end speaks like a program, and the page has to put it into words for people. When done arrives, source.close() is a must. Without it the browser thinks the connection was lost and connects again by itself, and the whole thing runs once more. Hints: `const source = new EventSource('/run')`, then `source.onmessage = message => { const event = JSON.parse(message.data); … }`. Use a table: `{ search: 'Reading the rules', getSeats: 'Looking up places' }`. Add text to the end of the answer with +=.

Ask before moving on: What should be shown for a step that isn't in the table?

Listen for: “Still working on it”, so that no internal name gets out.

**Step 4**

A phone loses its connection in a lift. EventSource connects again by itself and even says how far it had got. For that, the running and the sending have to be separate. The agent runs only once, and each event is noted first. Whoever connects gets what they haven't had yet. Hints: Add a line `id: number` in front of each event. When it reconnects, the number is in `request.headers['last-event-id']`. Make an array log, only start running when the first one connects, and put each event in it as it comes. Each connection sends from its own number on, and if there's nothing new, waits a moment and looks again.

Leave the drop out of it at first and get the page to work as before, with all five events sent from log. Then add the numbers and the drop. To try the drop, after sending the third event call `response.destroy()` once on the first connection. There's only one run in this step, so one log is enough. In real life every question needs its own, stored by the number of the run, and it has to be checked whose it is.

Ask before moving on: What happens on reconnecting if they aren't separate?

Listen for: It runs from the beginning again and costs more. If a booking gets changed in there, it's changed twice.

**Step 5**

Say just enough: it should reassure people, not puzzle them, and not give away anything about others. Not to be shown are the details and raw results of tools, internal errors, information about other people, and promises that aren't settled. Hints: Could there be other people's names in the result of looking up places? What do you say after 15 seconds with nothing new? Can the user stop it?

Ask before moving on: Would it be good to show “The model is thinking: the user seems very cross …”?

Listen for: No. That's an internal draft. It isn't reliable, and it may hurt somebody.

Quick checks: 1. Which step it's on, that it's finished, that something went wrong. 2. No, it has to be put into words for people. 3. Each event has a number, and the browser brings along the last one it had when it reconnects.

Watch for not closing on done, so the words on the page repeat over and over, for a real line break inside the JSON, which JSON.stringify avoids, and for something that works at home and comes all at once online, because a proxy in between saved it up, so look at the settings of that layer.

### Explain it back

What's the difference between streaming an answer and sending progress events? And how do you keep users informed during a long agent run?

For the AI only: One sends the words of the answer, the other what's being done at the moment. An agent often needs both. I send events for each step, turn them into plain words on the page, and let the browser reconnect without starting the run again.

### Next

Pause for a person, then carry on
