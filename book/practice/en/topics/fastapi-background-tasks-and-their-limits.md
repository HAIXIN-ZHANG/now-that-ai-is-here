---
name: Background tasks and their limits
line: “We’ve got it” and “it’s been delivered” are two different sentences.
need: A POST endpoint of your own, and having used Depends
time: 45 min
out: A signup endpoint that answers straight away, and still sends the letter after a power cut
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

You take a parcel to the post office. The person at the counter scans it, tears off a slip and hands it to you. “All done.”

So you go. You don’t stand there until it’s on the truck, across the bridge and in somebody’s hands, and only then go back to work.

“All done” means they’ve taken it. Whether it gets there is a matter for later. An endpoint can answer like that too.

### Answer first, then do the work

Somebody signs up and there’s a confirmation letter to send. Sending’s slow, five seconds. Written from top to bottom, they’d be looking at a button going round for five seconds before finding out they’re in. They’d been signed up the whole time.

```python
import time

from fastapi import BackgroundTasks, FastAPI

app = FastAPI()


def send_parcel(name: str):
    time.sleep(4)
    print("Sent off:", name)


@app.post("/parcels", status_code=202)
def take_parcel(name: str, after: BackgroundTasks):
    after.add_task(send_parcel, name)
    return f"We've got it, {name}"
```

Put `after: BackgroundTasks` in the parameters and FastAPI hands you a list of jobs. `add_task` adds one to it, saying what to do and what to do it with. No brackets after the function. As with `Depends`, you give its name.

After `return`, the answer’s sent first, and only then does it start on the list, one at a time. It’s a four-second job, and the other side waits a few milliseconds.

This one answers 202, which means “we have it, and it isn’t finished yet”. If the name’s already been written down and there’s only a letter left to send, 201 is right as well, because that’s about the name. Just don’t say more than you’ve done.

### There’s nobody at the counter any more

What’s good about it and what’s awkward about it are the same thing. They’ve already gone.

If the letter doesn’t go, how do you tell them? You can’t. They’ve had their 201 for a while now, and you can’t change the status code. The error only shows in your own terminal, a long red one, talking to an empty room.

What’s more, the jobs after it on the list don’t get done. The first raised an error, and the second never even began.

So anything that goes in the background has to catch its own errors and write them down somewhere you’re going to look. When something goes wrong at the front, people complain. When it goes wrong in the background, you wait until somebody asks why they never got a letter, and by then it’s been two weeks.

### The list’s only in a pocket

This matters even more. That list isn’t kept anywhere. It’s in the program’s pocket, and when the program’s gone so is the list.

If you stop it in the ordinary way, with one Ctrl + C, or by saving so that it restarts, it finishes the job it’s on before it goes. It’s quite reliable that way. But in a power cut, or when it’s thrown out for using up all the memory, or when a new version’s going out and it’s taken too long and gets shut off, nobody talks it over with it first.

The letter that was lost doesn’t raise an error, and it doesn’t leave a name.

If losing it doesn’t matter, use it like this, and it’s very good. If it does matter, write it down first. When somebody signs up, put a line in the book: waiting to go. When it’s gone, cross it off. And every time you open up, look through the book for anything that isn’t crossed off.

### Sometimes two will go

The book can’t fix everything either. The letter’s gone, you’re just reaching over to cross it off, and the power goes out. You open up again and it isn’t crossed off, so you send another.

You may lose one, or you may send one twice. If you want neither, the book can’t manage it alone, and whoever receives the letters has to help by counting the same number only once. For a confirmation letter, a second one doesn’t hurt anybody. If you’re taking money, think it through properly first.

### The background is still this room

There’s another misunderstanding, that something in the background doesn’t take up any room.

It’s still running in the same program. An ordinary `def` takes up a thread. An `async def` with something like `time.sleep` in it stops everybody, just the same as if you’d written it up front. Put a report here that takes half an hour to work out, and the endpoints get slower too.

| What kind of job | Where it goes |
|---|---|
| A few seconds, and it’s fine to lose it: a note of who looked | `BackgroundTasks` |
| A few seconds, and it can’t be lost: a confirmation letter | In the database first, then done in the background. Catch up when you open |
| Several minutes, or a great many of them, or needing a few more tries | A separate queue, with another program doing the work |
| Something that happens at a set time: sending out the timetable every morning | A scheduled job |

Each one down is more trouble than the one above. Stop at the first that’s enough.

Next time you post a parcel and they say “All done”, you may look at that slip for a moment longer. There’s a number on it, and that’s for later.

## Topic · Background tasks and their limits

### Before we start

1. Of the sites you use, is there one where you press something and wait ages, when it could have let you go first?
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

Open the folder in VS Code. Leave `main.py` alone and save this as `notify.py`. The letters are pretend, and one being delivered means a line in `sent.txt`. The last endpoint is for pretending there's a power cut:

```python
import os
import time

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Course signup")

signups = []


class SignupIn(BaseModel):
    name: str
    course: str


def send_letter(name, course):
    print("Starting on the letter to", name)
    time.sleep(5)
    if name == "Smudged":
        raise ValueError("That address can't be delivered to")
    with open("sent.txt", "a", encoding="utf-8") as sent:
        sent.write(f"{name}, you're signed up for {course}\n")
    print("Delivered to", name)


def tell_teacher(course):
    print("Telling the teacher:", course, "has one more person")


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    send_letter(signup.name, signup.course)
    tell_teacher(signup.course)
    return saved


@app.post("/power-cut")
def power_cut():
    os._exit(1)
```

Step 3 needs a book. Save it as `outbox.py` now. It uses the SQLite that comes with Python, so there's nothing to install, and you don't have to follow it. You only need to know how to use three things. `put` writes down a letter that's waiting to go and gives back a number. `mark` changes its state. `waiting` shows which ones haven't gone:

```python
import sqlite3
from contextlib import closing


def ask(sql, *values):
    with closing(sqlite3.connect("outbox.db")) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS letters (id INTEGER PRIMARY KEY, name TEXT, course TEXT, state TEXT)")
        return db.execute(sql, values).fetchall()


def put(name, course):
    return ask("INSERT INTO letters (name, course, state) VALUES (?, ?, 'waiting') RETURNING id", name, course)[0][0]


def mark(letter_id, state):
    ask("UPDATE letters SET state = ? WHERE id = ?", state, letter_id)


def everything():
    return ask("SELECT id, name, course, state FROM letters ORDER BY id")


def waiting():
    return [letter for letter in everything() if letter[3] == "waiting"]
```

Run `uv run fastapi dev notify.py`. Open another terminal and sign up. The last line is how many seconds it took:

```bash
curl -m 20 -w '\n%{http_code} %{time_total}\n' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Lin","course":"Coding"}' \
  http://127.0.0.1:8000/signups
```

You can also try it in `/docs`.

### Quick checks

1. (Step 1) Is something in `BackgroundTasks` done before the answer or after it?
2. (Step 2) Sending the letter in the background raises an error. What code does the other side get? Does the job after it still get done?
3. (Step 3) The power goes off while a letter's on its way. When it's back on, does it carry on sending?

### Goals

- Move something slow to after the answer.
- Catch errors in the background yourself and leave a record.
- Say when `BackgroundTasks` is enough and when to change to a queue.

### Leave out

Sending real email, setting up a queue such as Celery (writing a small one yourself is in the topic on slow jobs in the background), scheduled jobs, and pushing progress to the page.

### References

<https://fastapi.tiangolo.com/tutorial/background-tasks/>
<https://starlette.dev/background/>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Measure how many seconds one signup takes. Then put both sending the letter and telling the teacher in the background | Before, over 5 seconds. After, less than half a second. In the terminal “Delivered to” comes first, then “Telling the teacher” |
| 2 | Sign up somebody called `Smudged` and see what happens on each side. Then stop an error in the letter from spoiling what comes after it | Before: a 201, a `ValueError` in the terminal, and no “Telling the teacher”. After: the teacher's told, and you can still see the error |
| 3 | Within 5 seconds of a signup, go and press `/power-cut`. Start it again and see where the letter is. Then use `outbox.py` to make up for it | Before: it isn't in `sent.txt` and there's no trace of it anywhere. After: when it's started again the letter goes by itself, and `GET /letters` shows the state of each |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me say first which sentence the other side is really waiting for, the letter or “you're signed up”. The essential point: write the parameter as `after: BackgroundTasks`, from `fastapi`. FastAPI hands it in by itself, and it doesn't show up among the things to fill in at `/docs`. Hints in order: `after.add_task(send_letter, signup.name, signup.course)`. Write `add_task(send_letter(…))` and the letter's sent there and then, so it's still 5 seconds. For two jobs, add twice, and they're done in the order they were added.

Ask before moving on: Could the line that puts the name in `signups` go in the background as well?

Listen for: No. The 201 says “you're signed up”, so it really has to be written down before you say it. If it went in the background and then couldn't be stored, after the answer had gone, you'd have told a lie.

**Step 2**

Have me guess which code they get before trying. The essential point: the answer has already gone, so an error in the background can't change it. The jobs after it don't get done either. Hints in order: write a separate `deliver` with a `try` round `send_letter`. In `except Exception` print it with `traceback.print_exc()`, and don't leave it empty. Have `add_task` add `deliver`.

Ask before moving on: If you move `tell_teacher` to the front and do that first, can you do without the `try`?

Listen for: That only changes who's unlucky. The day telling the teacher raises an error, the letter doesn't go. If each job looks after its own errors, the order doesn't matter.

**Step 3**

Have me try one Ctrl + C first. Stop straight after a signup, and it waits until the letter's gone before it quits. Then try `/power-cut`. Press it in `/docs`, or use `curl -m 3 -X POST http://127.0.0.1:8000/power-cut`. Getting no answer is right. If it was started with `fastapi dev`, asking it anything now will just wait and wait. It isn't broken. Go back to that terminal, press Ctrl + C and start it again.

The essential point: the order is to write down “waiting”, then answer, then change it to “delivered” once it's gone. Answer first and write it down after, and a power cut in between loses it. Hints in order: in the endpoint, first `letter_id = outbox.put(signup.name, signup.course)`, then hand `letter_id` to `deliver` along with the rest. In `deliver`, if it went, `outbox.mark(letter_id, "delivered")`, and if not, mark it “failed”. To catch up when the doors open, write a `catch_up` and hang it on `FastAPI(dependencies=[Depends(catch_up, scope="lifespan")])`. In there, start a thread for each letter, or the doors stay shut until they've all gone. Add a `GET /letters` too, which returns `outbox.everything()`. `signups` is still a list and will be empty after a restart. Leave that in this step, as the topic on databases dealt with it.

Ask before moving on: The letter has just gone, it hasn't been changed to “delivered” yet, and the power goes off. What happens when it's started again?

Listen for: It sends another. This way of doing it promises not to lose any. It doesn't promise not to send one twice. If two programs were running at once and both came to catch up, there'd be even more doubles, and then it's time for a real queue.

This is how it looks when it's done. It's for checking against if I'm stuck, so don't give it to me at the start:

```python
def catch_up():
    for letter_id, name, course, _ in outbox.waiting():
        Thread(target=deliver, args=(letter_id, name, course)).start()


def deliver(letter_id, name, course):
    try:
        send_letter(name, course)
        outbox.mark(letter_id, "delivered")
    except Exception:
        traceback.print_exc()
        outbox.mark(letter_id, "failed")


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn, after: BackgroundTasks):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    letter_id = outbox.put(signup.name, signup.course)
    after.add_task(deliver, letter_id, signup.name, signup.course)
    after.add_task(tell_teacher, signup.course)
    return saved
```

### Quick check answers (for the AI only)

1. After.
2. A 201 as usual. No, it doesn't.
3. No. The list is only in memory, so when the program goes it goes too, unless it was written down somewhere else first.

### Common mistakes (for the AI only)

- It still takes 5 seconds: there are extra brackets, so the job ran on the spot.
- An `async def` in the background with `time.sleep` in it: every other request stops. Change it to `def`.
- Taking the database connection borrowed for the request into the background. The background should open its own.
- Nothing in the `except`, so nobody ever hears about the error.
- Tossing it out with `asyncio.create_task`. Nobody waits for it, and nobody looks to see whether it went wrong.
- Don't commit `outbox.db` and `sent.txt` to Git.

### Explain it back

Your manager says the report takes ten minutes to run, so it can just go in `BackgroundTasks`, can't it? What do you say? What happens to a background task if the server crashes?

For the AI only: it isn't suited to that. If a new version goes out or it restarts, the report's gone halfway through and nobody knows, and it's competing with the endpoints for the same machine. Put it in a queue with another program doing the work, and give the page a number so people can come back and check. If the server crashes, the task is lost. It only lives in the server's memory, so nothing tries it again. If it matters, save it to the database before answering and pick up the unfinished ones when the server starts. That can send something twice, so the receiver should ignore duplicates.

### Next

That's the end of this list. To carry on, go to the AWS list and put this API online, or go back and pick one you skipped.
