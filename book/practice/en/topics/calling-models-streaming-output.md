---
name: Streaming output
line: It’s the same ten seconds. Word by word, they don’t feel like ten.
need: Have made a first call, can write an `async` function and have used `fetch`
time: 60 min
out: A page that shows the answer as it’s written and can be stopped at any time
paid: ai
checked: 2026-12-30
---
## Explanation

You press Ask and nothing happens. One second, two, five. Perhaps you missed the button, so you press it again. At ten seconds the whole paragraph lands with a thump, and right behind it comes another, word for word the same.

It was writing all that time. Nobody told you.

### No faster, but you see it sooner

A model writes its answer a small piece at a time. With an ordinary call, you get it when the last piece is done, all in one go. With streaming, each piece is sent as soon as it’s written.

They finish at about the same time. What differs is when the first word gets to you. In this example the model’s a fake and so is the clock. Each piece takes one second, and there are five. We’ll collect them both ways:

```js
let clock = 0;
async function* pretendModel() {
  for (const piece of ['Some', ' equal', ' parts of', ' one', ' whole.']) {
    clock += 1;
    yield piece;
  }
}

let all = '';
for await (const piece of pretendModel()) all += piece;
console.log(`All in one go:\n  second ${clock}: ${all}`);

clock = 0;
console.log('Piece by piece:');
for await (const piece of pretendModel()) console.log(`  second ${clock}:`, piece.trim());
```

It prints:

```text
All in one go:
  second 5: Some equal parts of one whole.
Piece by piece:
  second 1: Some
  second 2: equal
  second 3: parts of
  second 4: one
  second 5: whole.
```

Both are done at second five. One has you looking at an empty page until then, and the other gives you something to read at second one.

An `async function*` is a function that can deliver in instalments, one piece for each `yield`. The `for await` stands at the other end and takes them in, going round once per piece.

People will wait if something’s moving, and they can read while they do. And if two sentences in you see you’ve asked the wrong thing, you needn’t hear it out.

### One pipe, and nobody in the middle saving up

Between the model and your eyes, the words pass through two pairs of hands:

```picture
The model writes a piece | The back end sends it straight on | The page adds it to the end
If any one of the three saves them up, you’re back to one big lump.
```

The back end normally hands everything over at once with `response.end(everything)`. For streaming it does a `response.write(piece)` each time one comes, and at the end an empty `response.end()`, meaning that’s the lot.

The page normally uses `await response.text()`, which means call me when it’s all here. For streaming you use a reader instead and fetch the pieces yourself. Each `read()` gives you a piece, called `value`, and a `done` that says whether that was the end.

If it works on your computer and turns back into one big lump on the internet, there’s probably another stop along the way. A proxy that passes requests on for you, say. They like to save up too.

### Some letters can be cut in half

What `read()` gives you isn’t letters but bytes. A plain English letter is one byte. The ë in Zoë is two, an emoji’s often four, and where the network makes its cuts has nothing to do with where your letters end. Here’s “Zoë”, cut on purpose right through the ë:

```js
const bytes = new TextEncoder().encode('Zoë');
const pieces = [bytes.slice(0, 3), bytes.slice(3)];

const careless = pieces.map(piece => new TextDecoder().decode(piece)).join('');
console.log('Each on its own:', careless.includes('\uFFFD') ? 'garbled' : careless);

const decoder = new TextDecoder();
let text = '';
for (const piece of pieces) text += decoder.decode(piece, { stream: true });
console.log('Minding the last piece:', text);
```

It prints:

```text
Each on its own: garbled
Minding the last piece: Zoë
```

`{ stream: true }` says there’s more to come, so if half a letter’s left over, hold on to it and join it to the next piece. Use the same `decoder` all the way through, or it has nothing to hold on with.

This one’s good at hiding. You can test in plain English a hundred times and never see it. Then along comes Zoë.

### When someone presses Stop, the back end has to hear of it

You put a Stop button on the page. Press it, no more words appear, and it looks as if it’s stopped. The back end knows nothing about it. The model goes on writing, and all of it goes on your bill.

A stop has to travel the whole way. JavaScript has something ready-made for that, called `AbortController`. Think of a remote control. You give the `signal` to whoever’s doing the work, you press `abort()` at your end, and they know to pack up.

```js
async function* pretendModel(signal) {
  for (const piece of ['First', ' find', ' a common', ' denominator', '.']) {
    if (signal.aborted) return console.log('Model: right, stopping here');
    yield piece;
  }
}

const remote = new AbortController();
let shown = '';
for await (const piece of pretendModel(remote.signal)) {
  shown += piece;
  if (shown.length >= 10) remote.abort();
}
console.log('Left on the page:', shown);
```

It prints:

```text
Model: right, stopping here
Left on the page: First find
```

On a real page you need two of these, because the page and the back end are two programs and neither can reach into the other. The page presses its own, and the connection drops. The back end sees the connection drop and presses its own, and that stops the model. When someone simply closes the tab, it goes the same way.

What was read and written before the stop usually still costs money. The provider’s pricing page has the last word on that.

### It said all was well, and then it wasn’t

An ordinary request either works or it doesn’t, and the status code tells you. With streaming, by the time the first piece goes out, “200, all good” has gone out with it. Halfway through, the model’s end gets too busy and the line drops. You can’t take the 200 back.

So there on the page sits half a sentence. “You can cancel up to a day before, but”. But what? If you say nothing, whoever’s reading will think it was finished.

The receiving end has to tell three endings apart. It came through to the end. The person pressed Stop. Or it broke off. If it broke off, leave what’s there and put an honest line underneath to say that it isn’t complete. Real APIs also send a mark at the end that means done. If you never saw it, don’t treat what you have as a whole answer.

### Some things shouldn’t be streamed

Anything that has to be checked as a whole before it’s used, JSON for one. Half of a JSON is nothing at all. Anything two words long, like “refund” or “new time”, since it’s there in a moment anyway. And think twice about anything you couldn’t take back. If each piece goes straight to the screen, you never get to look at it first.

### What a real API sends

From a real API you get a string of events. It’s started, here’s some more text, this is how much was used, it’s finished. Send on only the ones with more text. For the others it’s enough to know them when you see them. The usage isn’t complete until the end.

## Topic · Streaming output

### Before we start

1. Have you seen an AI's answer appear a few words at a time? Why do you think it's done that way?
2. What does `node -v` print?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called ai-stream, or another name if there is one already, open it in VS Code and create three files.

fake-model.mjs:

```js
// A fake model that writes one small piece at a time. It costs nothing and isn't online.
const words = 'Sunday at 10 am has 3 places left. To come along, press Enrol.'.match(/\S+\s*/g);

export async function* streamModel({ signal, breakAt } = {}) {
  for (const [index, word] of words.entries()) {
    await new Promise(done => setTimeout(done, 200));
    if (signal?.aborted) return console.log('model: someone said stop, so I stopped');
    if (index === breakAt) throw new Error('the line dropped');
    yield word;
  }
  console.log('model: finished');
}
```

server.mjs:

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { streamModel } from './fake-model.mjs';

createServer(async (request, response) => {
  if (request.url === '/') {
    response.setHeader('content-type', 'text/html; charset=utf-8');
    return response.end(readFileSync('index.html'));
  }
  if (request.url !== '/ask') return response.writeHead(404).end();
  response.setHeader('content-type', 'text/plain; charset=utf-8');
  let all = '';
  for await (const word of streamModel()) all += word;
  response.end(all);
}).listen(3000, '127.0.0.1', () => console.log('open http://127.0.0.1:3000'));
```

index.html:

```html
<!doctype html>
<html lang="en-AU">
<meta charset="utf-8">
<title>Ask</title>
<button id="ask">Any places left on Sunday?</button>
<button id="stop">Stop</button>
<p id="answer"></p>
<script type="module">
  const answer = document.querySelector('#answer');
  document.querySelector('#ask').addEventListener('click', async () => {
    answer.textContent = '...';
    const response = await fetch('/ask');
    answer.textContent = await response.text();
  });
</script>
</html>
```

Run it with `node server.mjs`. After a change to the back end, press Ctrl + C and run it again.

### Quick checks

1. (Step 1) Does streaming make the model write faster?
2. (Step 3) Someone presses Stop. Is it enough to stop on the page?
3. (Step 4) It breaks off halfway. Should the half that's showing be removed?

### Goals

- Get each small piece onto the page as soon as the model has written it.
- Handle two things: the person presses Stop, and the line drops halfway.

### Leave out

WebSocket, streamed JSON and formatting Markdown as it arrives.

### References

<https://platform.claude.com/docs/en/build-with-claude/streaming>
<https://developers.openai.com/api/docs/guides/streaming-responses>
<https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams>
<https://nodejs.org/api/http.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press the button once as the code is now, and count the seconds until any words show | I can say where the words were during those seconds |
| 2 | The back end sends each piece as it comes, and the page adds each piece as it arrives | The first word shows soon after I press, and the rest grows bit by bit |
| 3 | Make Stop really stop. The page stops waiting, and the back end tells the model to stop writing | After I press Stop, the back end's terminal says “someone said stop, so I stopped” |
| 4 | Have the line drop after 5 pieces, and deal with that on the page | The words already there stay, with “This isn't complete. Please try again.” underneath |
| 5 | Optional, costs a little. Swap in a real streaming API | A real answer comes out bit by bit, and the usage is printed at the end |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

A model writes piece by piece anyway. The ordinary way is to wait until it's all done and send it in one go. Streaming doesn't make it write faster, it only lets people see the first word sooner. Hints: Press the button and count in your head. See when “finished” appears in the terminal. Find the line in server.mjs that saves the words up.

Ask before moving on: During those seconds, where were the words?

Listen for: On the back end, being saved up in all.

**Step 2**

Both ends have to change. The back end stops saving up and sends each piece as it comes. The page stops waiting for the lot and takes each piece as it arrives. The back end sends a piece with `response.write(word)` and ends with `response.end()`. The page uses `response.body.getReader()`, and each `read()` gives `{ value, done }`. value is bytes, which TextDecoder turns into text, with `{ stream: true }` because a letter such as ë or an emoji may be cut across two pieces. Show me these forms first, then have me put them together. Hints: Change the back end first and use `curl -N http://127.0.0.1:3000/ask` to see whether it comes bit by bit. On the page, empty the paragraph, write a `while (true)` and leave it when done is true. Each time, `answer.textContent += decoder.decode(value, { stream: true })`.

Ask before moving on: Why textContent and not innerHTML?

Listen for: What a model writes comes from outside too. Treated as page code, it could have something nasty slipped into it.

**Step 3**

If the back end isn't stopped, the model writes to the end, and it costs the same. An AbortController is a remote control. Hand out the signal, press abort(), and whoever holds the signal knows to stop. The front end and the back end need one each. Hints: On the page, `fetch('/ask', { signal: stop.signal })`, with Stop calling `stop.abort()` and a try...catch around it. On the back end, `response.on('close', () => stop.abort())`. Then hand the back end's signal on with `streamModel({ signal: stop.signal })`.

Ask before moving on: Someone just closes the tab. Does the back end find out?

Listen for: Yes. The connection drops, and that leads to close as well.

**Step 4**

Streaming has an awkward side. It says all is well first and goes wrong afterwards, and the status code has already gone out and can't be changed. The back end catches the error and cuts the connection with `response.destroy()`, and then the page's read() fails. The words already showing stay, with a line added. Hints: On the back end, start with `streamModel({ signal: stop.signal, breakAt: 5 })`. Use try...catch on the back end and on the page. On the page, tell the two apart. If the person pressed Stop, write “Stopped”. If not, write “This isn't complete. Please try again.”

Ask before moving on: If it broke off and you said nothing, what would people think?

Listen for: That this was the whole answer, and they'd act on half a sentence.

**Step 5**

Everything outside is done, so only the inside of streamModel changes. The official package gives a string of events, and I pick out only the ones with more text. The usage comes last. Estimate the number of calls first and set a limit on the length of the answer. Hints: Find the smallest streaming example on the official page. In the loop, yield whenever there's text. Hand signal to the official package too, in the way its documentation says.

Ask before moving on: Someone pressed Stop. Is the part that was already written charged?

Listen for: Usually yes, both what was read and what was written so far. The provider's pricing rules decide.

Quick checks: 1. No, they only see it sooner. 2. No. The back end and the model have to stop as well, or it goes on costing money. 3. No, but say clearly that it isn't complete.

Watch for a changed server.mjs that wasn't restarted, for = instead of += on each piece, which leaves only the last word on the page, and for something that works locally and comes in one lump online. There a proxy in between is saving it up, and its settings need checking.

### Explain it back

What kind of feature isn't suited to streaming? And why do you stream the answer in the first place?

For the AI only: Things that have to be checked whole before use, such as JSON or a category, and things so short that they're there at once. People see the first words right away. It isn't faster overall, but the wait feels shorter, and they can stop it.

### Next

Timeouts, rate limits and retries
