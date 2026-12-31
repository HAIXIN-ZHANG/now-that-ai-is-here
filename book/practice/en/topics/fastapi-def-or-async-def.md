---
name: def or async def
line: One person’s waiting, and nobody behind them even gets a hello.
need: A few FastAPI endpoints of your own. Having used `await` in JavaScript helps
time: 45 min
out: A small ruler that shows who’s holding up whom, and an endpoint that doesn’t stop the whole shop
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

There’s one person working at the laundry downstairs. You come in with your arms round a doona, and they’re standing in front of a machine, watching it go round. You say hello. They don’t turn. Two more people come in behind you and say hello as well.

The machine takes forty minutes and they’ll be watching for forty minutes. You can’t call them lazy. They haven’t even blinked.

### There’s only one person in the shop

When FastAPI starts up, there’s just one of them at the door too, and it’s called the event loop.

One doesn’t sound like many, but usually it’s enough. An endpoint spends most of its time waiting and not working. It waits for the database, for somebody else’s API, for a model to make up its mind. The machine goes round by itself, and meanwhile they could be looking after the next person.

So only one thing matters. While it’s waiting, can they walk away?

```python
import asyncio
import time

from fastapi import FastAPI

app = FastAPI()


@app.get("/hello")
async def hello():
    return "Hello"


@app.get("/stare")
async def stare():
    time.sleep(3)
    return "All clean"


@app.get("/helper")
def helper():
    time.sleep(3)
    return "All clean"


@app.get("/ring")
async def ring():
    await asyncio.sleep(3)
    return "All clean"
```

The last three all wash for three seconds. Ask each one alone and you can’t tell them apart. The difference comes when there’s somebody else in the shop. First ask one of them, and straight after that say `/hello`. Then have three people come in together for the same wash. Measured, it looks like this:

| What’s being washed | How long until that hello is answered | Three people together, how long the last one waits |
|---|---|---|
| `/stare` | About 3 seconds | About 9 seconds |
| `/helper` | Straight away | About 3 seconds |
| `/ring` | Straight away | About 3 seconds |

### Stare at it, call a helper, or wait for the bell

`/stare` is the person downstairs. `async def` means “the one at the door does this personally”, and `time.sleep` is the kind of waiting where you stand and don’t move. Put the two together and the whole shop stops for three seconds.

`/helper` has lost its `async`. When FastAPI sees an ordinary `def`, it guesses there may be some standing and waiting in there. It keeps the one at the door out of it and gives it to a helper out the back. The helpers are threads. This one stands and waits just the same, only out the back where nobody’s blocked. There isn’t an endless supply of them. By default there are forty, and they’re also needed for handling uploads and sending files, so number forty-one has to queue. That figure is from Starlette’s documentation, looked up on 29 December 2026.

`/ring` uses another kind of machine, one that rings when it’s finished. `await` is the person at the door saying “you get going, and call me when it’s done”, before turning to somebody else. Nobody’s standing there, and no helper’s tied up.

The bell has to be part of the machine. If you force an `await` in front of something that stands and waits, `await time.sleep(3)` for instance, it doesn’t turn into the ringing kind. It stands there for the full three seconds and then gives you an error, `'NoneType' object can't be awaited`.

### Look at the package you’re using first

Which one to write doesn’t depend on your mood. It depends on the package you’ll be calling, and how its own docs say to call it:

| What happens inside | Write |
|---|---|
| The docs say `await client.get(…)` | `async def` |
| It uses the network, reads or writes files or queries a database, with no `await` in front | `def` |
| It doesn’t wait for anybody, just works something out and answers | `async def`, and `def` isn’t wrong either |
| You’re not sure | `def` |

The last line is the official advice. You can see why it’s the safe one from what each mistake costs. Pick `def` wrongly and mostly you’ve used up one more helper. Pick `async def` wrongly and the whole shop waits.

People used to JavaScript get caught here. `fetch` comes with a bell fitted, and there’s no stand-and-wait version, so you never had to choose. Python has both. The same people often make one of each, with only a few letters between the names, so it’s worth a look at the docs.

There’s one kind neither can save. If you’re scrubbing a carpet by hand you’re not waiting, you really are scrubbing. Adding up millions of numbers is like that, and so is processing a big picture. Written as `def`, the one at the door can still say hello in between. As `async def`, nobody gets a word. But the scrubbing doesn’t get any faster. Work like that has to move to another program, and that’s for another day.

### The docket’s written, and nobody’s pressed start

In JavaScript, call an `async` function and it’s running there and then. The `await` is only for the result. In Python it isn’t like that. Calling it just writes out a docket, and the machine doesn’t start until there’s an `await`.

Forget it, and what you `return` is the docket. FastAPI doesn’t know how to turn that into JSON, so the other side gets a 500 and the terminal says `'coroutine' object is not iterable`, sometimes with `was never awaited` after it. The coroutine is that unused docket. When you see the word, go back and look for a missing `await`.

### One person, two things to wash

There’s something else good about machines that ring. Two things belonging to the same customer can go round together.

```python
import asyncio
import time


async def wash(what: str, seconds: int):
    await asyncio.sleep(seconds)
    return what + " done"


async def main():
    began = time.perf_counter()
    await wash("doona", 2)
    await wash("jacket", 1)
    print(f"One after the other, {time.perf_counter() - began:.0f} seconds")

    began = time.perf_counter()
    print(await asyncio.gather(wash("doona", 2), wash("jacket", 1)))
    print(f"Going round together, {time.perf_counter() - began:.0f} seconds")


asyncio.run(main())
```

It prints:

```text
One after the other, 3 seconds
['doona done', 'jacket done']
Going round together, 2 seconds
```

Writing `async` doesn’t mean they go round together. In the first half each one is finished before the next goes in, so it’s still three seconds. `asyncio.gather` hands in several dockets at once and waits for the slowest. They come back in the order you gave them. It’s JavaScript’s `Promise.all`.

That only works if the two have nothing to do with each other. If you have to find the course before you know which teacher to ask about, then it’s one at a time, like it or not.

### You’ll never find it by yourself

| You see | Most likely |
|---|---|
| Fine whenever you try it, and with a crowd nothing answers any more | Something inside an `async def` is standing and waiting. `time.sleep`, `requests` and database packages without `await` all count. |
| But the line that waits is in a separate, ordinary little function | It blocks the door all the same. FastAPI only finds helpers for endpoints, and for the “dependencies” you’ll meet later. A function you call yourself inside an `async def` runs in the hands of the one at the door. |
| One endpoint needs both kinds of package | Write `async def` and hand over the one that stands and waits: `await run_in_threadpool(function, argument)`, from `fastapi.concurrency`. |

The first is the one that fools people. There’s no error, the status code is always 200, and when you click in `/docs` by yourself it’s fine every time. It only shows when two people come at once.

When you put a model behind an endpoint earlier, it was a `def`, because that package is the kind that stands and waits. Change to one with a bell and then it’s time for `async def`. Letting the answer come out a few words at a time uses that kind too.

## Topic · def or async def

### Before we start

1. Have you used `await` in JavaScript? What about `Promise.all`?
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

Open the folder in VS Code and make two new files. Leave `main.py` alone. `waiting.py` has something wrong with it, on purpose:

```python
import time

from fastapi import FastAPI

app = FastAPI(title="Signup: places left")


def ask_school(course_id: int):
    """Pretends to ask the school's old system. It takes 2 seconds each time."""
    time.sleep(2)
    return {"course_id": course_id, "left": 3}


@app.get("/health")
async def health():
    return {"ok": True}


@app.get("/seats/{course_id}")
async def seats(course_id: int):
    return ask_school(course_id)
```

`race.py` is the ruler for measuring time. You don't need to follow it or change it:

```python
"""Knocks on one address every 0.1 seconds and shows how long each one waited."""
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import httpx


def knock(path):
    began = time.perf_counter()
    answer = httpx.get("http://127.0.0.1:8000/" + path, timeout=60, trust_env=False)
    return f"{path}  {answer.status_code}  waited {time.perf_counter() - began:.1f} seconds"


with ThreadPoolExecutor(20) as people:
    waiting = []
    for path in sys.argv[1:]:
        waiting.append(people.submit(knock, path))
        time.sleep(0.1)
    for one in waiting:
        print(one.result())
```

If another server's still running, stop it with Ctrl + C. Then run `uv run fastapi dev waiting.py` and leave it running. Open another terminal, go into this folder there too and run `uv run python race.py health`. You should see `health  200  waited 0.0 seconds`.

You can put several addresses after `race.py`. They set off only 0.1 seconds apart, like a few people arriving at nearly the same time. Don't put a slash in front of them.

### Quick checks

1. (Step 1) There's a `time.sleep(2)` inside an `async def`. Somebody asks for `/health` just then. How long do they wait?
2. (Step 3) You call an `async` function and forget the `await`. What does the other side get?
3. (Step 5) The package you need has no `await` in front of its calls. Should the endpoint be `def` or `async def`?

### Goals

- Look at how a package is called and say whether the endpoint should be `def` or `async def`, and why.
- Use two requests arriving together to find out who's holding up whom.
- Take two things that have nothing to do with each other and can both be awaited, and let them wait together.

### Leave out

Details of threads and processes, raising the number of helpers, where to move heavy calculations, and sending an answer a bit at a time (“Streaming responses” covers it).

### References

<https://fastapi.tiangolo.com/async/>
<https://fastapi.tiangolo.com/async/#in-a-hurry>
<https://www.starlette.io/threadpool/>
<https://docs.python.org/3/library/asyncio-task.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Measure twice: `uv run python race.py seats/1 health`, then `uv run python race.py seats/1 seats/2 seats/3` | The first time, `health` waits about 1.9 seconds. The second time each waits longer than the last, about 2, 4 and 6 seconds. You can say why `health` is slow when it isn't waiting for anything itself |
| 2 | Change one thing only, so `/seats` doesn't hold anybody up, and measure both again | `health` is 0.0 seconds and the three are about 2 seconds each. Not a character of `ask_school` has changed |
| 3 | The school has a new system, and its functions can be awaited. Write `ask_new_school` and `/new-seats/{course_id}` and measure. Then take out the `await` on purpose, look, and put it back | Written properly, the three are about 2 seconds each and `health` is 0.0. Without it there's a 500, and in the terminal you can point to the line with `coroutine` |
| 4 | Write `/pair`, which asks the new system about two courses, English and Coding. Ask one after the other and measure. Then ask together and measure again | About 4 seconds, then about 2. English comes first in the answer both times |
| 5 | Write `/both`, which asks the old system and then the new one, and takes `left` from each. Write it the most direct way and measure it with `health`: `uv run python race.py both health`. Then change it until it doesn't hold anybody up | Before, `both` is about 4 seconds and `health` is held up for nearly 2. After, `both` is still 4 and `health` is 0.0. You can say why a plain `def` won't do here |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess first. `/health` is a single line, so how long will it take? Measure after that. The essential point: there's only one receiving everybody, the event loop. It runs `async def` functions itself. `time.sleep` is the kind of waiting where you don't move, so it can't get away and everybody behind it queues. Hints in order: find the line that waits those 2 seconds. It's inside `ask_school`, so who calls that? `health` sets off 0.1 seconds after `seats`, which is why it measures about 1.9. A few tenths either way is normal. What matters is whether it's “straight away” or “two seconds”.

Ask before moving on: Clicking in `/docs` by yourself, would you notice this?

Listen for: No. With one person both ways take 2 seconds, and the status code is 200 both times.

**Step 2**

Ask only for a change to `seats`, and don't say how. The essential point: when an endpoint is an ordinary `def`, FastAPI runs it in a thread to one side and the event loop doesn't have to wait with it. Hints in order: look at the word in front of `def seats`. Take away `async`. Save, wait for the terminal to finish restarting, then measure.

Ask before moving on: Now a hundred people ask for `/seats` at once. Is it 2 seconds for all of them?

Listen for: No. There are 40 threads by default, and later ones wait for earlier ones to finish, so some take 4 seconds and some 6.

**Step 3**

Start with this: a real new system would be a package whose docs say `await`. Here `asyncio.sleep` stands in for it, because it lets go while it waits. If I've never written one, show me another first:

```python
async def read_board():
    await asyncio.sleep(1)
    return "Closed today"


@app.get("/board")
async def board():
    return await read_board()
```

The essential point: `await` can only be written inside an `async def`. In Python, calling an `async` function doesn't start it. It runs when it's awaited, and that's different from JavaScript. Hints in order: add `import asyncio` at the top. Copy the shape of `ask_school` for `ask_new_school` and change the line that waits. To measure: `uv run python race.py new-seats/1 new-seats/2 new-seats/3 health`. With the `await` after `return` taken out, the last line in the terminal is a `ValueError` with `'coroutine' object is not iterable` in it. Sometimes there's `was never awaited` as well. It's normal if there isn't.

Ask before moving on: Couldn't we just put `await` in front of the `time.sleep(2)` in `ask_school` and make the function `async def`?

Listen for: No. `time.sleep` isn't something you can await. It stands there for the full 2 seconds and then gives an error. You need the kind that can be awaited to begin with.

**Step 4**

Have me write the most direct way first, two `await`s on two lines, and measure 4 seconds. The essential point: `await` means “don't go on until there's a result”. To wait together, use `asyncio.gather(…)`. It's the same as `Promise.all`, and the results are in the order you handed them in. Hints in order: English is 1 and Coding is 3. Inside the brackets of `gather` put the two function calls with a comma between them and no `await`. Put one `await` in front of the whole `gather(…)`.

Ask before moving on: When can't you write it this way?

Listen for: When the second needs the result of the first. Also when the other side limits how often you may ask, because if you hand over dozens at once some will be turned away.

**Step 5**

Give the request only, not how to write it. Have me use the most direct way, measure it, see that it holds people up and then change it. The essential point: when you call an ordinary function yourself inside an `async def`, FastAPI won't move it to a thread. It runs on the event loop. You have to hand it over yourself: `await run_in_threadpool(ask_school, 1)`, from `fastapi.concurrency`. Keep to the order given. If the new system is asked first, it's the last 2 seconds that hold people up. By then `race.py` has long finished knocking, so it won't show, and the trouble's still there. Hints in order: call the old one directly, and put `await` in front of the new one. Which line is holding everybody up? `run_in_threadpool` takes the function's name and its arguments, with no brackets after `ask_school`.

Ask before moving on: Why not make the whole endpoint a `def` and ask the new system from there?

Listen for: The new system's function has to be awaited, and `await` can only be written inside an `async def`.

### Quick check answers (for the AI only)

1. About 2 seconds, until the one before has finished sleeping.
2. A 500. What's handed over is a `coroutine` that never ran, and that won't turn into JSON.
3. `def`. Also use `def` when you're not sure.

### Common mistakes (for the AI only)

- Thinking `async def` is newer and faster and changing everything to it. Put something slow with no `await` in there and it holds everybody up.
- Taking the number for `/health` as a slow network. Knock on `health` alone first. If that's 0.0, it isn't the network.
- Measuring straight after saving. The server hasn't finished restarting and `race.py` says it can't connect. Wait for the terminal to go quiet.
- Writing `await` inside `gather`: `gather(await a(), await b())`. That waits for one after the other first, and then gives an error as well.
- If the port isn't 8000, the address in `race.py` has to change too.

### Explain it back

A colleague has changed every endpoint to `async def` and says it's faster. What do you look at first? When do you use `def` and not `async def` in FastAPI?

For the AI only: see whether the things called inside have an `await`. Anything that uses the network, reads files or queries a database without one holds everybody up. Then have two requests arrive together and measure. If the library can't be awaited, use `def`, and FastAPI runs it in a thread so it doesn't block the event loop. Use `async def` when the slow part can be awaited.

### Next

Streaming responses: the answer's still being written, and part of it's already on its way.
