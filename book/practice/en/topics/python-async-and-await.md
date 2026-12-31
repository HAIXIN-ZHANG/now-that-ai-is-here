---
name: async and await
line: The kettle hasn’t boiled yet. Put the toast in.
need: Python functions, and having used async and await in JavaScript
time: 35 min
out: A program that turns six seconds of waiting into three
where: python-practice
checked: 2026-12-30
---
## Explanation

Breakfast is a cup of tea, two bits of toast and an egg. The kettle takes three minutes. The toast takes two, and so does the egg.

Nobody stands watching the kettle for three minutes and then goes to find the bread. You put the kettle on, drop in the toast and turn round to crack the egg. There’s only one of you, but while things are cooking your hands are free.

That’s what `async` is about. While you wait, your hands can be doing something else.

### You’ve written it. It hasn’t started

You know all the words. `async def` is a function that can stop partway. `await` is where it waits:

```python
import asyncio


async def toast():
    print("Toast goes in")
    await asyncio.sleep(0.2)
    print("Toast's done")


async def main():
    bread = toast()
    print("Nothing's started yet")
    await bread


asyncio.run(main())
```

It prints:

```text
Nothing's started yet
Toast goes in
Toast's done
```

Look at the order. This is where it isn’t like JavaScript.

In JavaScript you call `toast()` and it gets moving there and then. The `await` is only for the result. In Python you call `toast()` and nothing happens. All you’ve got is a sheet of paper with the steps on it. Nobody does them until there’s an `await`.

So if you forget the `await`, the job doesn’t get done. It won’t stop and tell you off, either. The most you’ll get is a mention that something `was never awaited`.

There’s one more thing. In a browser and in Node there’s always somebody in the background looking after all this. Python doesn’t have anyone unless you ask. `asyncio.run(main())` gets somebody in, and when the work’s done they go home. Usually you ask once for the whole program.

### Wait for one, then the next, or all together

Three `await`s in a row is watching the kettle until it’s finished and then going for the bread. It isn’t wrong, it’s just slow. To wait for them together you have to hand over all three at once:

```python
import asyncio
import time


async def make(thing, seconds):
    await asyncio.sleep(seconds)
    return thing


async def main():
    begin = time.perf_counter()
    done = await asyncio.gather(make("tea", 0.3), make("toast", 0.2), make("egg", 0.2))
    print(done, f"{time.perf_counter() - begin:.1f} seconds")


asyncio.run(main())
```

It prints:

```text
['tea', 'toast', 'egg'] 0.3 seconds
```

It takes as long as the slowest one takes. `gather` is like `Promise.all`. The results come back in the order you gave, not in the order they were ready.

In newer code you’ll also see `asyncio.TaskGroup`. The difference is in what happens when something goes wrong. If one of them burns, `TaskGroup` stops the others too and then tells you. `gather` only tells you, and the rest are still on the stove.

### One pair of hands doesn’t turn into three

Change `await asyncio.sleep(…)` up there to `time.sleep(…)` and it’s back to one after the other.

There’s still only one of you. `time.sleep` really does stand there without moving and won’t talk to anybody. It has to be the kind of waiting that lets go before there’s time for anything else.

So `async` can only help with waiting: for the network, for a database, for a model to answer. If the job itself is heavy, adding up a million numbers, say, your hands are never free, and writing `async` won’t make it any faster.

When you use somebody else’s library, find out which kind it is. The popular `requests` stands there without moving. You’d swap it for something made for `async`, like `httpx`.

And if there’s nothing in your program to wait for, or only one thing at a time, write an ordinary `def`. There’s no need to give a simple job overtime.

The tea had gone a bit cold. When the egg was ready, somebody happened to be looking at their phone.

## Topic · async and await

### Before we start

1. In JavaScript you write `const p = getSeats()` without an `await`. Has the request gone out?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `seats.py`. If you already have one with that name, choose another. `ask` pretends to ask another server, and there's a wait each time:

```python
import asyncio
import time


async def ask(course, seconds):
    print("Asking about", course)
    await asyncio.sleep(seconds)
    print("Heard about", course)
    return f"{course} has places"


async def main():
    begin = time.perf_counter()
    english = ask("English", 2)
    coding = ask("Coding", 3)
    maths = ask("Maths", 1)
    print(english)
    print(f"Took {time.perf_counter() - begin:.1f} seconds")


asyncio.run(main())
```

Run it with `python3 seats.py` on a Mac and `python seats.py` on Windows.

### Quick checks

1. (Step 1) You call an `async def` function without `await`. Did the code inside run?
2. (Step 2) Three `await`s in a row take 2, 3 and 1 seconds. How long altogether? And if they wait together?
3. (Step 3) If there's a `time.sleep` inside, is `gather` still faster?

### Goals

- Say how Python and JavaScript differ on “call it and it starts”.
- Use `gather` to wait for several things together.
- Spot the kind of waiting that holds up everything else.

### Leave out

Cancelling and time limits, queues, threads and processes, and how to write `async with`.

### References

<https://docs.python.org/3/library/asyncio-task.html>
<https://docs.python.org/3/library/asyncio-dev.html>
<https://www.python-httpx.org/async/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and say why “Asking about” never prints. Put in the `await`s so all three get asked | First 0.0 seconds and `was never awaited`. Then all three get an answer and it takes about 6 seconds |
| 2 | Change it so they wait together | The three “Asking about” lines come out one right after another and it takes about 3 seconds in all. The answers are in the order English, Coding, Maths |
| 3 | Change the wait in `ask` to `time.sleep` and run it. Say what happened and change it back. Then make the Coding one raise an error and see what becomes of the other two | With the change it's 6 seconds again. With the error you can say who carries on and where the program stops |

### Tutor notes and answer key (for the AI only)

**Step 1**

Going by what I know from JavaScript, have me guess whether “Asking about” will print. The essential point: calling it only gives you a coroutine, which is like a sheet of steps. It's done when you `await` it. Hints in order: `english = await ask("English", 2)`, and the same in all three places. `await` can only go inside an `async def`. `print(english)` gives `<coroutine object ask at …>`. Have me remember what that looks like, so that next time I'll know at once there's an `await` missing.

Ask before moving on: The same code in JavaScript, without `await`. How many “Asking about” lines would it print?

Listen for: Three. Over there it starts as soon as you call it. Here it doesn't.

**Step 2**

Give the request only. If I've never written one, show me the breakfast in the explanation. Hints in order: hand all three to `asyncio.gather(…)` with one `await` in front. What comes back is a list in the order you gave, so you can take it apart into three names. Don't write `gather(await ask(…), …)`. That's still one after another.

Ask before moving on: Coding took the longest. Why is its answer in the middle?

Listen for: `gather` goes by the order you gave, not by who heard back first.

**Step 3**

Have me guess how many seconds. The essential point: `await asyncio.sleep` lets go while it waits, and `time.sleep` stands still. One of them standing still stops everybody. Hints in order: raise the error in the Coding one, after the wait: `if course == "Coding": raise RuntimeError("nobody answered")`. In `main`, catch the `gather` with `try`, then `await asyncio.sleep(2)` afterwards and see whether another “Heard about” appears. Coding doesn't fail until 3 seconds are up, and by then the other two are long finished. Have me move the error to before the wait and look again. English and Maths go on and hear back after the error.

Ask before moving on: What kind of program gets no faster with `async`?

Listen for: One that's working the whole time and never waiting, or one that only waits for one thing at a time.

### Quick check answers (for the AI only)

1. No, not one line.
2. 6 seconds. 3 seconds.
3. No. It's still one after another.

### Common mistakes (for the AI only)

- Writing `await` at the outer level, which gives `'await' outside function`. Put it in `async def main()` and start with `asyncio.run(main())`.
- Using `asyncio.run` twice, one inside the other, which gives `cannot be called from a running event loop`.
- Using `requests` or `time.sleep` inside an `async def` and holding everybody up.
- Making a function `async def` to look modern when there's nothing in it to wait for. Everyone who calls it has to change too.

### Explain it back

A colleague has changed every function to `async def` and says it's faster. What do you tell them? What's one difference between async functions in Python and JavaScript?

For the AI only: `async` only saves time while waiting, and only if there are several things that can wait together. If nothing waits, or a library inside stands still, it's no faster and more trouble. In JavaScript, calling an async function starts it right away. In Python it only gives you a coroutine, and nothing runs until you await it or hand it to something like gather.

### Next

Writing tests with pytest: you've made your change, so have it looked over for you.
