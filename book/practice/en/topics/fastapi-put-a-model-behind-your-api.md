---
name: Put a model behind your API
line: The model’s thinking. The page is going round and round. The person who asked has left.
need: A FastAPI endpoint that takes a POST and can answer with `HTTPException`
time: 55 min
out: A small page you can ask questions, with a model behind it and the key only on the server
where: fastapi-signup
paid: ai
checked: 2026-12-30
---
## Explanation

At the lodge at the bottom of the mountain, there’s a notice on the wall. For track conditions, ask at reception.

The receptionist doesn’t know the mountain. What they have is a phone number, and at the other end there’s a ranger who knows everything, talks slowly and charges by the minute. When a guest asks, the receptionist rings, listens to the end and passes it on. The number’s in a drawer, and nobody’s ever seen it.

Somebody once asked why they don’t just stick the number on the wall and let people ring for themselves. They did, for a day. Then the bill came at the end of the month and the notice came down.

Putting a model behind your own API means being that receptionist.

### There’s more to it than passing messages on

The page doesn’t ask the model. It asks your API, and your API asks the model, using the key, and brings the answer back. The key is in `.env` on the server. The browser never sees it from start to finish.

Just passing things on would take three lines. The rest is what’s worth having: which questions don’t go up the mountain, how long is long enough to wait, and what to say when you come back with nothing.

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints

app = FastAPI()


def phone_the_mountain(text: str) -> str:
    """Pretends to ring. When the real one goes in, only this function changes."""
    if "fog" in text:
        raise TimeoutError
    if "thunder" in text:
        raise ConnectionError
    return "The north track's open. Take something warm."


class Asked(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)]


@app.post("/trail")
def ask_about_trail(asked: Asked):
    try:
        answer = phone_the_mountain(asked.text)
    except TimeoutError:
        raise HTTPException(status_code=504, detail="They still haven't finished up there. Please ask again in ten minutes.")
    except ConnectionError:
        raise HTTPException(status_code=503, detail="We can't get through. Please use the map on the wall for now.")
    return {"answer": answer}
```

`phone_the_mountain` is a fake. It doesn’t use the network and it costs nothing. Ask “Is the north track open tomorrow?” and you get `{"answer":"The north track's open. Take something warm."}`. With “fog” in the question it’s a 504, with “thunder” it’s a 503, and if you type a single letter it’s a 422 and nobody even picks up the phone.

### The longer the question, the more it costs

You pay for what the model reads as well. An input box with no limit is an invitation to paste in a whole book, and you’ll be paying for the reading.

So `max_length` isn’t here to keep things tidy. It’s here because of the bill. The least trouble is to put it on the Pydantic model. Anything too long is turned back at the door. The function doesn’t run, the call isn’t made, and it doesn’t cost a cent.

Put a limit on what comes out, too, by telling the model how much it may write. In Claude’s package that’s `max_tokens`. Don’t make it too small. Some models think before they answer, and the thinking counts towards it. If it all goes on thinking there’s nothing left for the answer, and you pay just the same.

### Somebody has to say that’s long enough

Sometimes the ranger’s in the middle of a sentence and goes off to chase a possum out of the hut, leaving the phone on the table. If the receptionist just stands there holding theirs, everybody behind waits as well.

The official packages are willing to wait a long time. As we found on 29 December 2026, Claude’s Python package waits 10 minutes, and tries twice more if that fails. For a script that runs slowly through the night that’s fine. For somebody sitting in front of a page it’s far too long. They’ll have closed it ages ago.

The real one would look something like this. It needs a key and costs money, so it hasn’t been run here. Just look at the shape:

```python
import anthropic

client = anthropic.Anthropic(timeout=15.0, max_retries=1)


def phone_the_mountain(text: str) -> str:
    try:
        message = client.messages.create(
            model="the name you copied from the official models page",
            max_tokens=800,
            messages=[{"role": "user", "content": text}],
        )
    except anthropic.APITimeoutError as error:
        raise TimeoutError from error
    except anthropic.APIError as error:
        raise ConnectionError from error
    return "".join(block.text for block in message.content if block.type == "text")
```

If there’s not a sound from the other end, that’s 15 seconds, then another 15 for the second try, with a short rest between them. A bit over half a minute altogether. You have to read the two numbers together.

That’s an estimate, not a promise. The 15 seconds is about how long since anything new arrived. It isn’t about how long the whole thing takes. If the ranger says “mm” every fourteen seconds, the receptionist goes on holding the phone. If you really mean “there’ll be an answer of some kind within thirty seconds”, you need a separate watch, started when you dial and stopped when you hang up, with the retries inside it.

The two `except`s can’t change places. A timeout is one kind of `APIError`, so if the big one comes first it takes the small one too.

The function’s name, what goes in and what comes out are all the same, so nothing on the endpoint’s side has to move. That’s the good of keeping it in a function of its own. You practise with the fake one for nothing, and it can be “foggy” whenever you like. When it’s time to go live, swap in the real one.

### Say it for the guest

All sorts of things go wrong at the model’s end. The key’s wrong, the credit has run out, it’s too busy, the name’s misspelt. The guest only wants to know one thing. What do I do now?

You’ll mostly use two. 504 means it took too long. 503 means there’s no answer just now, so come back in a while. The real reason goes in your own log and not in the answer. It’s no use to a guest to know that the credit’s run out. It’s a good deal of use to you.

Don’t miss the case where there’s no error and no answer either. What comes back is a row of small blocks, and there may be no text in them. Pass an empty answer straight on and the screen’s just white. It’s more honest to say you didn’t get one.

There’s also stopping halfway. When it reaches `max_tokens` it stops in the middle of a sentence, again without an error. The only sign is `max_tokens` written in `message.stop_reason`. The code above doesn’t look at that, to keep it short. For real use you have to. “You can take the north track, but” is worse to bring back than nothing.

### Why it says def here

A lot of examples write `async def` and then wait for the model inside in the ordinary way. That wait holds up everybody. Other requests can’t even get a hello. Written as a plain `def`, FastAPI puts it in a thread to one side to do its waiting, and other people can still come in. When to change over has a topic of its own.

### The number’s hidden and people still come to the desk

The key hasn’t got out, but anybody can ask at reception, and every time they do, you pay. Before this goes online it needs signing in, a limit on how many times a day one person can ask, and a cap with the provider that really does stop.

One more thing won’t stay hidden. The answer you bring back isn’t always right. Rangers misremember now and then, and models do it more often, in the same confident voice. If it matters, put a line beside it asking people to check.

After every call the receptionist adds a few words of their own. “They say it’s open. Have a look at the sky yourself.”

## Topic · Put a model behind your API

### Before we start

1. Have you done “Your first call, with the key on the back end”? Do you have an API key that works? Just say yes or no, and don't paste it in.
2. Do you usually use Claude or ChatGPT?
3. Are you on Mac or Windows?

### Cost first

Once I've answered “Before we start”, tell me the points below and then go to step 1. At step 3, before anything real is called, say how many calls there'll be at most and roughly what they'll cost. Wait until I say in my own words that I understand and that I'll pay for it myself.

- **The first two steps use a fake model and cost nothing.** Step 3 is where real AI calls start, and those two steps can be skipped.
- Real calls go through the API. That's separate from the monthly fee for Claude or ChatGPT, it's charged by use, and what it costs is mine to pay.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that and want the last two steps, I should do it first. **Turn off auto top-up before anything else.**
- Which provider: whichever I normally use. Pick the cheapest model it has now, which is enough for practice. Look the name and the price up on the official pricing page there and then. Don't quote them from memory.
- If I don't want to spend anything, stop at step 2. Talk me through the last two steps without doing them, and it still counts as finished.

While you're guiding me:

- Before any loop, retry or batch of calls, work out how many calls it'll make. The official packages retry by themselves when something fails, and those count too.
- Don't ask for my card number or my key. If I paste a key in by accident, ask me to go to the website and revoke it at once, and get a new one.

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

Open the folder in VS Code and make three new files. Leave `main.py` alone. `fake_model.py` is the fake model. With “slow” in the question it keeps you waiting, and with “busy” it says it can't answer:

```python
import time


class ModelTimeout(Exception):
    """Waited too long and there's still no answer."""


class ModelBusy(Exception):
    """The other end can't answer now."""


def ask_model(question: str, timeout: float = 3.0) -> str:
    if "slow" in question:
        time.sleep(timeout)
        raise ModelTimeout()
    if "busy" in question:
        raise ModelBusy()
    return f"(A fake answer) I got {len(question)} characters: {question[:20]}"
```

`assistant.py`:

```python
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from pydantic import BaseModel

from fake_model import ask_model

app = FastAPI(title="Signup assistant")
here = Path(__file__).parent


class Question(BaseModel):
    text: str


@app.get("/")
def page():
    return FileResponse(here / "ask.html")


@app.post("/ask")
def ask(question: Question):
    return {"answer": ask_model(question.text)}
```

`ask.html` is a finished page. You don't need to change it:

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <title>Signup assistant</title>
  <label for="question">What would you like to ask?</label><br />
  <textarea id="question" rows="4" cols="40">What's on this Saturday?</textarea><br />
  <button id="send">Ask</button>
  <p id="reply" aria-live="polite"></p>
  <script>
    const send = document.querySelector('#send');
    const reply = document.querySelector('#reply');

    send.addEventListener('click', async () => {
      send.disabled = true;
      reply.textContent = 'Thinking…';
      try {
        const response = await fetch('/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: document.querySelector('#question').value }),
        });
        const data = await response.json();
        if (response.ok) reply.textContent = data.answer;
        else if (response.status === 422) reply.textContent = 'A question needs 1 to 300 characters.';
        else reply.textContent = data.detail;
      } catch {
        reply.textContent = 'Something went wrong. No idea what.';
      }
      send.disabled = false;
    });
  </script>
</html>
```

If another server's still running, stop it with Ctrl + C. Then run `uv run fastapi dev assistant.py`, open `http://127.0.0.1:8000` in a browser and press “Ask”.

### Quick checks

1. (Step 1) Why limit the length of a question? Isn't a limit on the page enough?
2. (Step 2) The model timed out. What should your own API answer? Can you give people the original error?
3. (Step 4) The time limit is 20 seconds, with 1 retry, and there's not a sound from the other end. Roughly how long is the wait? Is that number guaranteed?

### Goals

- Write an endpoint that asks a model on behalf of a page, with the key only on the server.
- Give it a length limit, a time limit and errors people can understand.
- Estimate how long the wait could be and say when the estimate doesn't hold. Know where most of the money can go and what's still missing before it goes live.

### Leave out

Showing the answer a bit at a time (“Streaming responses” covers it), remembering the last question, signing in and limits per person, and actually putting it online.

### References

<https://fastapi.tiangolo.com/tutorial/handling-errors/>
<https://fastapi.tiangolo.com/async/>
<https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python>
<https://platform.claude.com/docs/en/api/errors>
<https://platform.claude.com/docs/en/about-claude/pricing>
<https://github.com/openai/openai-python>
<https://developers.openai.com/api/docs/pricing>
<https://docs.astral.sh/uv/concepts/configuration-files/#env>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask once with nothing in the box, then once with a great long passage. Then let the endpoint accept only 1 to 300 characters, not counting spaces at either end | Before, both got an answer. After, both show “A question needs 1 to 300 characters.” and an ordinary question still works |
| 2 | Ask “Take it slow”, then “Are you busy?”, and see what the page says. Turn the two failures into a 504 and a 503, each with its own sentence | Before, “Something went wrong. No idea what.” After, the two sentences are different, and each says how things are and what to do. What was typed is still in the box |
| 3 | Costs a little: put the key in `.env`, write `real_model.py` with an `ask_model` of its own, swap it for the fake one and really ask once | The page has a real answer. The terminal shows how many tokens were read and written. In `assistant.py` only the `import` at the top changed |
| 4 | Costs a little: look for the key in the developer tools. Change the time limit to 0.01 seconds and ask once more, then change it back | The key isn't anywhere in Network or Sources. You see your own sentence about waiting too long from step 2. You can estimate the wait when there's not a sound, and say why it's no guarantee |

### Clean-up

This is the first thing to do when finishing, before the chat is closed. Ask me to confirm each item and paste the result when it's done.

- Press Ctrl + C to stop the local server.
- If I only went as far as step 2, that's all. Nothing was spent.
- If I did the last two steps, the time limit has been changed back. If I'm carrying on with these topics, I keep the key, and note its name and whether it was made this time. If I'm not, I go to the keys page, match the name and delete only the one made this time. A key borrowed from somewhere else isn't deleted, as another program may be using it. Taking that line out of this `.env` is enough.
- Look at the usage page and compare it with what this should have cost. Auto top-up is the same as it was at the start, and hasn't been turned on.

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with this: you pay for what's read as well, so length is about money. It's a fake for now, so it's safe to try. The essential point: the rule goes on `Question`. What doesn't fit is turned back at the door and `ask_model` isn't called. The page can have a limit too, but anybody can go round the page and ask directly. Hints in order: the rule goes inside `Annotated[str, …]`. To take off spaces, use `StringConstraints` from `pydantic`. `strip_whitespace=True, min_length=1, max_length=300`. For the long passage, select all of any article and copy it. Don't paste anything from work.

Ask before moving on: Is 300 characters enough? How would you decide on the number?

Listen for: There's no standard one. See how many characters people usually need, leave a bit of room, then work out what a question that fills it would cost.

**Step 2**

Start with the terminal. Both times there's a long error, and the last lines are `ModelTimeout` and `ModelBusy`. The page only knows it was a 500. The essential point: only the line that asks the model goes in the `try`. Catch the two kinds you know and turn them into `HTTPException`. Don't write `except Exception`, or your own mistakes in the code will be reported as the model being busy. Hints in order: take two more names from `fake_model`, `ModelBusy` and `ModelTimeout`. 504 is for waiting too long and 503 for no answer just now. The page shows the sentence in `detail` as it is.

Ask before moving on: Say the real reason is that the credit has run out. Should that be in the sentence?

Listen for: No. The person can't do anything about it, and they'd know something about you that they needn't. Write it in your own log and tell the outside only that it can't answer now.

**Step 3**

Start with this: one or two questions are enough for this step. The order can't change. First, `.gitignore` has to have two lines, `.env` and `.venv/`. If there's no such file, make it. If there is, open it and add whichever is missing. Second, type `git check-ignore .env`, and only go on if it prints `.env`. Third, make `.env`, or add a line at the end if it's there already and touch nothing else. Write `ANTHROPIC_API_KEY=` or `OPENAI_API_KEY=` and let me fill in the rest myself, not in the chat. Fourth, `uv add anthropic` or `uv add openai`. Fifth, write `real_model.py`. Sixth, start with `uv run --env-file .env fastapi dev assistant.py` from now on.

If the second one says `not a git repository`, this isn't a Git repository yet, and it's enough to see a line with only `.env` in `.gitignore`. If it prints nothing at all, stop, follow the first of the “Common mistakes” and only then go on.

The essential point: the function in `real_model.py` has the same name as the fake one, takes the same thing and hands back the same thing. The two failures still raise `ModelTimeout` and `ModelBusy`, taken from `fake_model`. So the endpoint doesn't have to change.

If I use Claude, guide me towards this shape and have me write it. If I can't, give it to me a piece at a time. When this prompt was written it wasn't run with a real key, so check it against the official docs before running it:

```python
import os

import anthropic

from fake_model import ModelBusy, ModelTimeout

MODEL = "the name you copied from the official models page"

if not os.environ.get("ANTHROPIC_API_KEY"):
    raise RuntimeError("No key found. Start with --env-file .env")

client = anthropic.Anthropic(timeout=20.0, max_retries=1)


def ask_model(question: str) -> str:
    try:
        message = client.messages.create(
            model=MODEL,
            max_tokens=1000,
            system="You answer questions about signing up at a school. Use two or three sentences, and say so if you don't know.",
            messages=[{"role": "user", "content": question}],
        )
    except anthropic.APITimeoutError as error:
        raise ModelTimeout() from error
    except anthropic.APIError as error:
        print("The model didn't answer:", type(error).__name__)
        raise ModelBusy() from error

    print("Usage: read", message.usage.input_tokens, "wrote", message.usage.output_tokens)
    answer = "".join(block.text for block in message.content if block.type == "text")
    if not answer or message.stop_reason not in ("end_turn", "max_tokens"):
        print("No usable answer. It stopped because of:", message.stop_reason)
        raise ModelBusy()
    if message.stop_reason == "max_tokens":
        answer += "… (too long, it didn't finish)"
    return answer
```

If I use OpenAI, change these: `from openai import OpenAI`, and `OpenAI(timeout=20.0, max_retries=1)`. The call is `client.responses.create(model=…, instructions=…, input=question, max_output_tokens=1000)`. The answer is in `response.output_text` and the usage in `response.usage`. If `response.status` is `incomplete` it didn't finish, and the reason is in `response.incomplete_details.reason`, which is `max_output_tokens` when it reached the limit. The errors have the same names, `openai.APITimeoutError` and `openai.APIError`. Check these against the official docs there and then.

Hints in order: look for the “Usage” line in the terminal first. In `assistant.py`, change it to `from real_model import ask_model`, and still take the other two names from `fake_model`. If it says no key was found, `--env-file .env` was probably left out when starting. After changing `.env`, stop it and start again. If the answer is empty and the terminal says it stopped because of `max_tokens`, some models think before answering and that counts too. Make the limit a bit larger and try once more.

Ask before moving on: Why not leave `max_retries` at its default?

Listen for: By default it tries twice more, and each try may wait the full time. Somebody's sitting in front of the page, so it's better to say no sooner.

**Step 4**

Start with opening the developer tools, refreshing the page and asking again. Search Network and Sources for the first few characters of the key, and don't take a screenshot while searching. The essential point: roughly how long the wait is comes from the time limit times the number of tries, plus the rest between them. 20 seconds with 1 retry is a little over 40 seconds. That's an estimate, and it assumes there's not a sound from the other end, so each try only stops when the time's up.

Another essential point: it's no guarantee. This limit is about how long since a new piece arrived, not how long in all. If a little comes every 15 seconds, a 20-second limit never goes off, and the total can go far past 40 seconds. To guarantee “no more than 30 seconds altogether” you have to set one deadline for the whole thing, with the retries inside it. For example, change to `AsyncAnthropic` and put `asyncio.timeout(30)` round the whole call. This topic doesn't do that. Knowing about it is enough.

The time limit is in `anthropic.Anthropic(timeout=…)`. Change it to 0.01, save, ask once and change it back at once. This one probably breaks off before it's even sent. Look at the usage page to see whether it was charged, and don't guess. Hints in order: if you can't find the key, search for `ask` and see what the page really sent. Is the sentence you see the one from step 2? Change the time limit back when you've seen it.

Ask before moving on: The key's well hidden. Can it go online now?

Listen for: Not yet. Anybody can keep asking, and each time you pay. It needs at least signing in, a limit per person, and a spending cap with the provider that really stops.

### Quick check answers (for the AI only)

1. You pay for what's read. Anybody can get round a limit on the page, so the server has to stop it.
2. 504, with a sentence people can understand. The original error stays in your own log.
3. A little over 40 seconds, 20 for each of the two tries. It isn't guaranteed. If a little keeps arriving now and then, the time limit never goes off and it takes longer.

### Common mistakes (for the AI only)

- `git check-ignore .env` prints nothing: don't put anything in `.env` yet. Type `git ls-files .env`. If that prints nothing either, the line in `.gitignore` is wrong or it's in another folder's file. Fix it and check again. If it prints the name, the file was committed long ago and `.gitignore` alone can't stop it. If it ever held a real key, revoke that and get a new one first. Then run `git rm --cached .env` and commit once. The file stays, it just isn't tracked any more. Then check again.
- Making `ask` an `async def` and waiting inside in the ordinary way. One person waits and everybody's stuck. Use `def` here.
- Writing the key in `ask.html` or straight into the code. Ask me to revoke it on the website at once and get a new one.
- `except anthropic.APIError` written before `APITimeoutError`, so a timeout becomes “busy” as well. The smaller one goes first.
- A 401: check first whether the key was read. Print only yes or no, never the key.
- Putting the answer in the page with `innerHTML`. What a model writes is written by somebody else too. Use `textContent`.

### Explain it back

Why doesn't the page ask the model directly, and go through your server? Name three things the server does. How do you handle a slow model call in your API?

For the AI only: the key stays on the server. It limits length and how often people ask, which keeps the cost under control. It sets a time limit and turns the various errors into something people can understand. If you change to another model, the page doesn't change. For a slow call, set a timeout and limit the retries, so the wait can be estimated. For a hard limit, put one overall deadline round the whole call. If it fails, return a 504 or a 503 with a clear message, and log the real reason on the server.

### Next

def or async def: a proper look at why it says `def` here. After that comes “Streaming responses”, where the answer comes out a few words at a time.
