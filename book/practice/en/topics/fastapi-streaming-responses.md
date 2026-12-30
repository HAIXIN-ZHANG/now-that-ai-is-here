---
name: Streaming responses
line: Nothing comes out until everything’s ready, and the garlic bread’s gone cold.
need: A FastAPI endpoint that takes a POST. Having read “def or async def” helps
time: 50 min
out: An endpoint that sends while it writes, and can tell finished from broken off from left
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

A family goes out for dinner and orders three things. The garlic bread’s done in five minutes and it sits on the pass. The chips are done and they sit there too. When the fish is finally ready, all three come out together. The garlic bread’s cold, and the chips have gone soft.

The waiter didn’t get it wrong. They’d been told to bring it when it was all ready.

Ordinary endpoints all bring it when it’s all ready. They `return` once and send once. However busy it is inside the function, from outside you’re looking at an empty table. For looking up one record you won’t notice the wait. Have a model write a paragraph that takes ten seconds, and the table’s empty for ten seconds.

### When one’s ready, take it out

In a Python function, `return` hands something over and goes home. `yield` hands one thing over and is still there, getting on with the next. Write `yield` in an endpoint and FastAPI sends things out one by one:

```python
import asyncio

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def kitchen():
    for dish in ["garlic bread", "chips", "baked fish"]:
        await asyncio.sleep(1)
        yield dish


@app.get("/together")
async def together():
    return [dish async for dish in kitchen()]


@app.get("/one-by-one", response_class=StreamingResponse)
async def one_by_one():
    async for dish in kitchen():
        yield dish + "\n"
```

The kitchen makes one a second. `/together` waits three seconds and gives you the lot. `/one-by-one` shows you the garlic bread after the first second, and it’s all out in three seconds as well. The cooking hasn’t got any faster. People just got to start eating.

`async for` waits and collects at the same time. If the next one isn’t ready it lets go, so other customers aren’t held up.

To see it with your own eyes, use `curl -N http://127.0.0.1:8000/one-by-one`. The `-N` tells it to print things as they arrive and not to save them up itself.

`response_class=StreamingResponse` means “send it just as it is”. Leave it out and it still goes one by one, but FastAPI turns each into JSON, one per line, and whatever the model writes ends up with quote marks round it.

### Somebody has to say that’s everything

The third dish is out and the kitchen’s gone quiet. Is that everything, or is there something they’ve run out of? The people at the table look at each other, and nobody wants to be the one to take the last chip.

Text sent just as it is has only the content. There’s nothing extra to read into it. To be able to say “this is a dish”, “that’s everything” and “the fish is off”, each thing you send needs a name on it. The web has had an agreed shape for this for years, called SSE (Server-Sent Events), and FastAPI comes with it. This goes after the piece above:

```python
from fastapi.sse import EventSourceResponse, ServerSentEvent


@app.get("/announced", response_class=EventSourceResponse)
async def announced():
    async for dish in kitchen():
        yield ServerSentEvent(event="dish", raw_data=dish)
    yield ServerSentEvent(event="done", raw_data="That's everything")
```

This is what the other side receives, two lines for each event with a blank line between:

```text
event: dish
data: garlic bread

event: dish
data: chips

event: dish
data: baked fish

event: done
data: That's everything
```

If it goes quiet before there’s a `done`, you haven’t had everything.

`raw_data` puts it in just as it is. Real answers often have line breaks in them, and then one event turns into several `data:` lines, which the reader has to know how to put back together. `data=` saves you the trouble. It turns it into JSON first, so an event is always one line. The price is that quote marks and line breaks look a bit odd in `curl`, `\n` where you expected a new line. In the front end a `JSON.parse` brings it all back.

It also does two small chores without being asked. It tells any proxies on the way not to store it or save it up. And if fifteen seconds go by with nothing new, it quietly says it’s still here, so nobody decides the line’s dead and hangs up.

### You can’t take back “coming right up”

A customer orders and the waiter says “coming right up”. That’s the 200. An ordinary endpoint only says it once the food’s ready, so if it goes wrong there’s still time to say 500. With streaming you say it first and cook afterwards.

So if you `raise HTTPException(status_code=404)` once it has started sending, it’s too late. The other side still gets a 200, followed by a line that’s gone dead. Every “no” that can be said early has to be said before you’re in the function. If the question’s too long or the wrong shape, let Pydantic turn it back at the door. Not signed in, or no such course, goes to the “dependencies” in the next topic.

If it goes wrong halfway, all you can do is send that as an event too. Catch it with `except` and `yield` an explanation. Don’t take away the dishes that are already on the table. Just add that the fish is off.

### The customer’s gone and the kitchen’s still cooking

People who can’t wait close the page. With the kind that brings it when it’s all ready, the kitchen doesn’t know the table’s empty and goes on to make all three. If it’s a model writing, you pay for the rest of the words as well.

With the kind that sends as it writes, FastAPI knows they’ve gone as soon as the line drops, and it stops the function that’s waiting. Put the clearing up in `finally`. Finished, broken off or left, all three endings go through there. Write down how much was used in there and you won’t miss one.

You can only rely on that if it’s an `async def`. An ordinary `def` with `yield` can send things too, but when we tried it on 29 December 2026, a few seconds after the person had gone its `finally` still hadn’t run.

### Put in a real model

The function keeps its shape. You just change the kitchen. This needs a key and costs money, so it hasn’t been run here. Just look at the shape:

```python
from anthropic import AsyncAnthropic

client = AsyncAnthropic()


async def kitchen():
    async with client.messages.stream(
        model="the name you copied from the official models page",
        max_tokens=800,
        messages=[{"role": "user", "content": "What shall we eat this weekend?"}],
    ) as stream:
        async for text in stream.text_stream:
            yield text
        final = await stream.get_final_message()
    if final.stop_reason != "end_turn":
        raise RuntimeError(f"It didn't finish: {final.stop_reason}")
```

This one’s `AsyncAnthropic`, the kind that lets go while it’s waiting. `async with` looks after hanging up properly on the way out.

The last three lines ask it why it stopped. It also stops when it reaches `max_tokens`, without an error, with the words cut off mid-sentence. If you don’t ask, “That’s everything” still gets called out at the front, and the fish is still in the oven.

### It still comes to the table all at once

| You see | Most likely |
|---|---|
| The words still arrive together | See whether the back end’s saving them up, with `curl -N`. If they come bit by bit there, the page is using `response.text()`, which means exactly “give it to me when it’s all ready”. |
| Fine on your computer, and online it’s one big lump again | A proxy in between is saving it up. SSE tells Nginx not to do that with this kind. For other proxies you’ll have to look at their own settings. |
| It says there’s no `fastapi.sse` | Your FastAPI is too old. It arrived in 0.135.0. |
| You’re using the browser’s own `EventSource`, and when the answer finishes it starts again from the beginning | It connects again by itself when it sees the line drop, so it’s asked a second time. For questions to a model, use `fetch` and read it yourself. If you do use it, close it when `done` arrives. |

Don’t go to this trouble for short answers. “There are three places left” gets there in the time it takes to say “coming right up”. And don’t stream something that can only be used once it’s been checked whole, a piece of JSON for example. Half of one isn’t anything.

## Topic · Streaming responses

### Before we start

1. Have you done “Streaming output”, or read an answer piece by piece with `fetch` yourself? It's fine if not. The page is ready-made.
2. Do you still have the `fastapi-signup` folder? Are you on Mac or Windows?

### Starting code

Everything in the FastAPI list shares one folder, `fastapi-signup`, and the `main.py` in it grows step by step. Type `uv --version` first. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again.

If you already have `fastapi-signup`, go into it and run `uv add "fastapi[standard]"`. It does no harm if it's installed already. If you don't have the folder, go to wherever you keep your practice work, not inside another project, and run this:

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12" &&
uv add "fastapi[standard]"
```

If your computer doesn't have Python 3.12 or later, uv downloads one itself. If the terminal says `File exists`, there's already a `fastapi-signup` here. The commands after that didn't run and nothing inside was touched. Look at what's in it with `ls fastapi-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change `fastapi-signup` in both places above.

Open the folder in VS Code and make three new files. Leave `main.py` alone. `slow_model.py` is a fake model. It doesn't use the network and costs nothing:

```python
import asyncio

ANSWER = "There's English and Coding on Saturday. English has 3 places left and Coding has 1. Leave your name."


async def write_answer(question: str):
    """A fake model. It writes 8 characters every 0.3 seconds. With “break” in the question it fails halfway."""
    print("Model: starting")
    try:
        for start in range(0, len(ANSWER), 8):
            await asyncio.sleep(0.3)
            if "break" in question and start == 40:
                raise ConnectionError("the model's end dropped out")
            yield ANSWER[start : start + 8]
        print("Model: finished writing")
    finally:
        print("Model: pen down")
```

`live.py`:

```python
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI
from fastapi.responses import FileResponse, PlainTextResponse
from pydantic import BaseModel, StringConstraints

from slow_model import write_answer

app = FastAPI(title="Signup assistant: sending as it writes")
here = Path(__file__).parent


class Question(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]


@app.get("/")
def page():
    return FileResponse(here / "live.html")


@app.post("/ask", response_class=PlainTextResponse)
async def ask(question: Question):
    answer = ""
    async for piece in write_answer(question.text):
        answer += piece
    return answer
```

`live.html` is a finished page. You don't need to change it or follow it. It can read both kinds of answer, plain text and one event at a time:

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <title>Signup assistant</title>
  <label for="question">What would you like to ask?</label><br />
  <textarea id="question" rows="3" cols="40">What's on this Saturday?</textarea><br />
  <button id="send">Ask</button>
  <button id="stop">Stop</button>
  <p id="reply"></p>
  <p id="state" role="status"></p>
  <script>
    const find = (id) => document.querySelector('#' + id);
    let leaving;

    // An event ends with a blank line. The network may cut one in half, so the rest waits for the next piece.
    function readEvents(text, handle) {
      const parts = text.split('\n\n');
      const rest = parts.pop();
      for (const part of parts) {
        const lines = part.split('\n');
        const event = lines.find((line) => line.startsWith('event: '))?.slice(7);
        const data = lines.find((line) => line.startsWith('data: '))?.slice(6);
        if (event) handle(event, data ? JSON.parse(data) : '');
      }
      return rest;
    }

    find('stop').addEventListener('click', () => leaving?.abort());

    find('send').addEventListener('click', async () => {
      const began = performance.now();
      const seconds = () => ((performance.now() - began) / 1000).toFixed(1) + ' seconds';
      let first = '';
      let ending = '';
      const show = (piece) => {
        first ||= `First words: ${seconds()}. `;
        find('reply').textContent += piece;
      };

      leaving = new AbortController();
      find('send').disabled = true;
      find('reply').textContent = '';
      find('state').textContent = 'Waiting…';
      try {
        const response = await fetch('/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: find('question').value }),
          signal: leaving.signal,
        });
        if (!response.ok) throw new Error('status code ' + response.status);
        const events = response.headers.get('content-type')?.startsWith('text/event-stream');
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let rest = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (!events) show(value);
          else {
            rest = readEvents(rest + value, (event, data) => {
              if (event === 'piece') show(data);
              if (event === 'done') ending = 'Finished.';
              if (event === 'problem') ending = data;
            });
          }
        }
        ending ||= 'It stopped. The back end didn’t say whether it finished or broke off.';
      } catch (error) {
        ending = leaving.signal.aborted ? 'You pressed Stop.' : `Something went wrong: ${error.message}.`;
      }
      find('state').textContent = `${first}${ending} ${seconds()} altogether.`;
      find('send').disabled = false;
    });
  </script>
</html>
```

If another server's still running, stop it with Ctrl + C. Then run `uv run fastapi dev live.py`, leave it running and open `http://127.0.0.1:8000` in a browser.

### Quick checks

1. (Step 2) When it sends as it writes, does the whole thing take less time?
2. (Step 3) Why send a `done` specially? When the line closes, doesn't that mean it's finished?
3. (Step 4) A few words have already gone and then something goes wrong. Can you still change the status code to 500?

### Goals

- Change an endpoint that saves everything up into one that sends as it writes.
- Use SSE to send three kinds of message: a bit more text, finished, and something went wrong.
- Say what happens at the back end when the person leaves, and keep a record in all three endings.

### Leave out

Putting in a real model (it costs money, see “Streaming output” and “Put a model behind your API”), how the page reads it, picking up again after a break, and WebSocket.

### References

<https://fastapi.tiangolo.com/advanced/stream-data/>
<https://fastapi.tiangolo.com/tutorial/server-sent-events/>
<https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events>
<https://docs.python.org/3/reference/expressions.html#asynchronous-generator-functions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask “What's on this Saturday?” and read the times on the bottom line of the page. Ask again, wait 1 second, press “Stop” and watch the terminal | The first words and the total are both about 3.9 seconds. When you pressed Stop, “Model: finished writing” still turned up in the terminal. You can point to the variable where the words were saved up all that time |
| 2 | Change only `/ask`, so it sends each piece as it's written, just as it is | The first words are at about 0.3 seconds and the total is still about 3.9. At the end the page says the back end didn't say whether it finished or broke off |
| 3 | Change to SSE. Each piece of text is a `piece`, and at the end there's a `done` | The page ends with “Finished.” With the `curl` below you can see one `event:` after another, and the last is `done` |
| 4 | Ask “Will it break?” and see what the page says. Then catch the error and send a `problem` with a sentence for a person to read | Before, something like `network error`. After, the words are still there with your own sentence below them, and the real reason is in the terminal |
| 5 | Count the characters sent, and print a line however it ends. Try all three endings: finished, broken off, Stop | The terminal shows 100 characters, 40 characters, and a number under 100. With Stop there's no “Model: finished writing” |

For the `curl` in step 3, first save `{"text": "What's on this Saturday?"}` as `question.json`:

`curl -N -H 'Content-Type: application/json' -d @question.json http://127.0.0.1:8000/ask`

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me leave the code alone at first, ask once and read the times. Then go and find who's saving it up. The essential point: `return` can only send once, so it has to wait until everything's written. If the person leaves, this kind of endpoint doesn't know, and the model writes on to the end. With a real model those words are charged for too. Hints in order: the times are on the bottom line. Look for `+=`. After pressing Stop, watch the terminal for three more seconds.

Ask before moving on: If slowness is all you mind, would a faster model do?

Listen for: That's good too, but even a fast one has to write. Seeing the first words sooner and writing faster are two different things, and you can do both.

**Step 2**

Start with this: `yield` hands over one thing and carries on with the next. If I haven't seen it, show me another first:

```python
from fastapi.responses import StreamingResponse


@app.get("/countdown", response_class=StreamingResponse)
async def countdown():
    for number in [3, 2, 1]:
        yield str(number)
```

The essential point: `PlainTextResponse` in the decorator has to become `StreamingResponse`, which means send it as it is, piece by piece. Hints in order: `answer` isn't needed any more, and neither are the line that adds to it and the `return`. Inside the loop, just `yield piece`. If it still arrives all at once, see whether the `import` and the decorator were changed.

Ask before moving on: Why `async for` and not `for`?

Listen for: `write_answer` has to wait for each piece, so it's the `async` kind. `async for` lets go while it waits, and other people's requests still get looked after.

**Step 3**

Start with this: text sent as it is only has words in it and can't say “this is the last piece”. SSE gives each one a name. The essential point: take `EventSourceResponse` and `ServerSentEvent` from `fastapi.sse`. The first goes in the decorator and the second is what you `yield`. The names have to be agreed with the page, and this page knows three: `piece`, `done` and `problem`. Hints in order: `yield ServerSentEvent(event="piece", data=piece)`. The `done` goes outside the loop, with `data=""`. Use `data` and not `raw_data`, because this page reads JSON. The quote marks round each piece in `curl` are JSON's way of writing text and nothing's broken. In PowerShell on Windows use `curl.exe`.

Ask before moving on: Could you leave out `done` and let the page take the end as finished?

Listen for: It isn't safe. If the back end packs up early, or the model stops because it reached its limit, that looks like the end too. You can only tell if somebody says so.

**Step 4**

Have me ask “Will it break?” first and see how it was before. In Network the status code is still 200. The essential point: as soon as the first piece goes, the 200 goes with it. It can't be changed afterwards, and raising `HTTPException` doesn't help. Bad news has to be sent as one more event. Catch only the `ConnectionError` you know about, not every error. Hints in order: put the `try` round the whole loop. In `except ConnectionError as error:`, `print` first and then `yield` a `problem`. The `done` has to be inside the `try` and after the loop, or it'll say “Finished” when it broke off too.

Ask before moving on: If the question's empty, does that go by way of `problem` as well?

Listen for: No. An empty question is turned back at `Question` before the function runs, and the other side gets a 422. Whatever can be refused before it starts should be refused before it starts.

**Step 5**

Give the request only, not how to write it. The essential point: as soon as the person leaves, FastAPI stops the function that's waiting. The lines after that don't run. Only `finally` does. So the record goes in `finally`. Hints in order: `sent = 0` goes before the `try`. Add `len(piece)` before the `yield`. `finally` lines up with `try` and `except`, and only prints. Don't `yield` in there, as there's nobody left to receive it. With Stop, the number depends on how quickly I press it. Any multiple of 8 under 100 is right.

Ask before moving on: If the print goes after the loop, with no `finally`, which ending gets missed?

Listen for: Stop is always missed. Breaking off is missed too if the print is inside the `try`.

### Quick check answers (for the AI only)

1. No. Only the first words come sooner.
2. If it breaks off or stops early, that looks like silence too. Only when somebody says “finished” can the other side take it as complete.
3. No. The 200 went with the first piece. You can only send one more message to say something went wrong.

### Common mistakes (for the AI only)

- Writing `yield` and leaving in `return answer`. Python doesn't allow a function like this to `return` a value, so there's a `SyntaxError` as soon as you save.
- Writing `yield` without a `response_class`. The words come piece by piece, but each has quote marks round it. That's JSON.
- `No module named 'fastapi.sse'`: this FastAPI is older than 0.135.0. Run `uv sync --upgrade-package fastapi` and start again.
- Putting `raise HTTPException(…)` at the top of the function and expecting a 404. By the time a function like this runs, the 200 has already gone.
- After changing to a real model, sending `done` when the loop ends without asking why it stopped. If it was cut off at its limit, that gets called “finished” too.
- Something in the endpoint that stands and waits, such as `time.sleep` or a package without `await`. It sends piece by piece and it holds other people up piece by piece as well.
- Printing every piece in the terminal because it looks lively. The questions and answers of real people shouldn't be left in a log like that.

### Explain it back

The product manager says answers are too slow, so let's stream them. What do you tell them first? How do you handle an error in the middle of a streamed response?

For the AI only: the total time doesn't change. What changes is how soon you see the first words. There are three endings to think about: finished, broken off and the person left. Very short answers, and ones that have to be checked whole, aren't suited to it. For an error in the middle, the 200 has already been sent, so the status code can't change. Send an error event, keep the text that's already on the screen, and send a done event only when it really finished.

### Next

Dependency injection with Depends.
