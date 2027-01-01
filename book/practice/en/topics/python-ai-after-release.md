---
name: After it goes live: what to watch, and what to do when the model stops
line: On Monday morning it went round for a minute and gave back a blank. The log said 200.
need: Have written FastAPI endpoints and pytest tests, and know that tokens cost money
time: 75 min
out: One line in the log for every question, a way out when the model stops, and a page to follow when there’s trouble
where: docs-assistant
checked: 2026-12-31
---
## Explanation

There’s a ferry across the river. On Monday morning about twenty people stood on the far side and waited for the best part of an hour, and no ferry came.

Walt, who looks after the crossing, opened his book. There was one line for each day: Ferry normal.

### Normal

It hadn’t sunk, and it hadn’t sprung a leak, so “normal” wasn’t wrong. Only those twenty people were still on the other side.

A program’s log is often like that. A question came in, a 200 went back, it took sixty seconds, and it handed over a blank. A 200 says that the trip’s finished. It doesn’t say whether anybody got across.

So it isn’t enough to write down whether it finished. Write down how it ended as well: whether it answered, whether somebody else answered in its place, or whether it only handed over the original text.

### Three parts, and which one’s slow

Walt changed the way he wrote it down, with three numbers for each trip:

```python
trips = [
    {"boarding": 4, "crossing": 11, "landing": 3},
    {"boarding": 16, "crossing": 10, "landing": 3},
    {"boarding": 18, "crossing": 11, "landing": 4},
]
for trip in trips:
    slow = max(trip, key=trip.get)
    print(sum(trip.values()), "minutes, and the longest part is", slow, trip[slow])
```

It prints:

```text
18 minutes, and the longest part is crossing 11
29 minutes, and the longest part is boarding 16
33 minutes, and the longest part is boarding 18
```

If he’d only looked at the total, he’d have sent for somebody to fix the engine. Taken apart, the engine’s fine, and it’s the boarding. There was a new ticket machine on Friday, and everybody has to tap twice.

The finer you take it apart, the better you can see, and the more you write down, the more there is to leaf through. To begin with, it’s enough to split it into the parts that can get slow by themselves: one for the search, and one for asking the model. Give every trip a number too. When somebody complains, they tell you the number, and you’re there at once.

Anybody can leaf through the book, so it doesn’t say who was on the boat, or what they were going across for. It’s the same with the exact words of a question. Don’t copy them in. The price is one more step when you want to look up a wrong answer.

### Two things that came together

Boarding got slow on Friday, ten minutes and more on every trip. That there was no boat on Monday morning was something else. There was fog on the river.

Everybody said the same thing: “It’s been funny since Friday.” Follow that sentence and look for one cause, and whichever you find, it won’t explain everything. Put every hour of every day in a table, draw a line where something was changed, and the two things come apart by themselves. One starts at the line and never gets better. The other’s only there for the one morning.

When you look at the table, don’t only look at the average. Nine people wait five minutes and one waits an hour, and the average’s a little over ten minutes, which sounds all right. But the one who rings up is that one. So look at how long the slowest few had to wait, too.

### Not here in fifteen minutes? Take the small boat

Walt put a sign up on both banks: If it hasn’t come in fifteen minutes, take the small boat next to it. If that isn’t running either, there’s a bridge three kilometres upstream.

The small boat’s slow, it rocks, and it takes six at a time. The bridge is the furthest and you have to walk, but it’s there in the fog as well. Each way out is a bit worse than the last, and you have to say plainly what’s worse about it, so that nobody sits in the small boat thinking it’s the ferry.

Where does the fifteen minutes come from? From how long people can stand to wait. And you have to leave some time for the small boat, and not use up all their patience at the ferry.

Walt writes down the ones who took the small boat and the ones who walked as well. Otherwise everybody’s got across, the book looks as if all’s well, and nobody knows that the ferry’s been stopped for three days.

And if there wasn’t a sign? More and more people wait, until they fill the whole landing, and somebody who only wants to drop off a letter can’t get through.

### Stop waiting for it

The fog hadn’t lifted, and everybody who came still waited fifteen minutes at the ferry before they took the small boat.

After three lots in a row had waited for nothing, Walt took down the ferry’s flag. No flag, straight to the small boat. Every half hour he sent one boat out to have a look, and only when it got through did the flag go up again. There was no need for every lot of people to go and try.

The price is that if the fog had lifted after five minutes, everybody would have been in the small boat for another twenty-five.

At noon the fog lifted, and the flag went up. Out of those twenty, four or five still walked upstream. You can see the pelicans from the bridge, they said.

Walt wrote in his book: Ferry normal. Boarding 4 minutes.

## Topic · After it goes live: what to watch, and what to do when the model stops

### Before we start

1. If your project got slow right now, where would you look first?
2. The last time something went wrong, did you find it first, or did somebody using it tell you?
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Hana at the front desk opened this ticket on Monday:

```text
DOC-8  Since last Friday, the assistant's been slow and odd

Since Friday afternoon, every question takes a bit longer.
This morning was odder still. It went round for a minute and came out blank. Then it was fine again.
Toby had a look, and says the log is all 200s and there weren't any errors.

Done when:
- we can say whether it's one thing or two, and what time each one started
- from now on we can look up which part of a question was slow and what it cost
- five seconds at most. If the main model can't, something else steps in, and we can see who answered
- there's one page that somebody other than me can follow when there's trouble
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `git --version`. Any version number will do.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-7` and keep it. If the database of another topic is still running, go into its folder and use the line for stopping it in its README, which says exactly which one it stops. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

```python
"""Makes the project for this topic: the document assistant of Small Bear Removals. The company, the people and the rules are made up."""
import os
import subprocess
import sys
from pathlib import Path

root = Path("docs-assistant")
if root.exists():
    sys.exit("There is already a docs-assistant here. Nothing was touched")


def put(name, text):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.lstrip("\n"), encoding="utf-8", newline="\n")


def git(*args, **env):
    subprocess.run(["git", *args], cwd=root, env={**os.environ, **env}, check=True)


def commit(who, day, message, note=""):
    key = {"NAME": who, "EMAIL": "docs@example.com", "DATE": f"{day}T17:20:00+11:00"}
    git("add", "-A")
    git("commit", "-q", "-m", message, *(["-m", note] if note else []),
        **{f"GIT_{role}_{k}": v for role in ("AUTHOR", "COMMITTER") for k, v in key.items()})


root.mkdir()
git("init", "-q", "-b", "main")
git("config", "user.name", "Me")
git("config", "user.email", "practice@example.com")
git("config", "commit.gpgsign", "false")
git("config", "core.autocrlf", "false")

put("README.md", r'''
# docs-assistant

Ask about the company files: what the fifth floor costs, how many days ahead you can cancel.

1. uv sync
2. uv run uvicorn --factory app.main:create_app
3. In another terminal: uv run ask.py "How much is the big truck"

This is a cut-down copy. The search reads the files directly. Signing in, who may see what and checking each sentence are left out for now.
weather.txt says how the fake main model is today: ok is normal, slow is very slow, down means stopped. A change counts at once, with no restart.
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["fastapi[standard]>=0.115"]

[dependency-groups]
dev = ["pytest>=8"]

[tool.pytest.ini_options]
pythonpath = ["."]
''')
put(".gitignore", r'''
__pycache__/
.venv/
.env
log/now.jsonl
''')
put("weather.txt", "ok\n")
put("files/prices.txt", r'''
The small van is $260 a trip and the big truck is $520 a trip, both with two removalists for two hours.
With no lift, add $20 for each floor above the first.
Over two hours, add $60 for every half hour.
''')
put("files/changes-and-cancellations.txt", r'''
Tell us a day ahead to change the date. It is free, twice at most.
If you cancel on the day, the $100 deposit is not refunded.
If it rains, the customer decides whether to change the date. That is free.
''')
put("files/big-and-breakable.txt", r'''
For pianos and fish tanks, send photos first. The team leader gives a price.
Glass and televisions are packed by the crew, for $30 each.
If the customer packed the box, we do not pay for what breaks in it.
''')
put("files/invoices-and-payment.txt", r'''
Invoices are made out on the day of the move. If the name is wrong, we change it within 7 days.
Pay by cash or bank transfer, after the move.
Company moves can be paid monthly, once the form is signed.
''')
put("files/crew-handbook.txt", r'''
Before you set off, check the fuel, the lights and the straps, and sign the run sheet.
Ask the team leader before you work overtime, and write the hours on that day's run sheet. What is not written down does not count.
You may drink the water a customer offers. Do not take tips.
''')
put("app/__init__.py", "")
put("app/search.py", r'''
"""A cut-down search. It reads the files and looks for lines that share words with the question."""
import re
from dataclasses import dataclass
from pathlib import Path

FILES = Path(__file__).parent.parent / "files"


@dataclass(frozen=True)
class Hit:
    path: str
    text: str


def words(text: str) -> set[str]:
    """Words of three letters or more. A last s goes, so day finds days."""
    return {word.rstrip("s") for word in re.findall(r"[a-z0-9]{3,}", text.lower())} - {"the", "and", "for", "with"}


def search(question: str, limit: int = 4) -> list[Hit]:
    found = []
    for file in sorted(FILES.glob("*.txt")):
        for line in file.read_text(encoding="utf-8").splitlines():
            found.append((-len(words(line) & words(question)), file.name, line))
    return [Hit(name, line) for _, name, line in sorted(found)[:limit]]
''')
put("app/model.py", r'''
"""Two fake models. They do not go online and cost nothing. The prices are made up, in dollars for a million tokens."""
import time
from dataclasses import dataclass
from pathlib import Path

from app.search import words

WEATHER = Path(__file__).parent.parent / "weather.txt"


class ModelError(Exception):
    """It stopped, or took too long."""


@dataclass(frozen=True)
class Said:
    text: str
    tokens_in: int
    tokens_out: int


class FakeModel:
    def __init__(self, name: str, price_in: float, price_out: float, pause: float, follows_weather: bool = False):
        self.name, self.price_in, self.price_out = name, price_in, price_out
        self.pause, self.follows_weather = pause, follows_weather

    def ask(self, prompt: str, timeout: float = 60) -> Said:
        weather = WEATHER.read_text().strip() if self.follows_weather else "ok"
        if weather == "down":
            raise ModelError("stopped")
        tokens_in = len(prompt) // 4  # real ones count differently. Here four letters make one
        wait = 30.0 if weather == "slow" else self.pause + tokens_in * 0.0025
        time.sleep(min(wait, timeout))
        if wait > timeout:
            raise ModelError("took too long")
        body, question = prompt.rsplit("Question: ", 1)
        lines = [line for line in body.splitlines() if line.startswith("[") and words(line) & words(question)]
        best = max(lines, key=lambda line: len(words(line) & words(question)), default="It is not in the files.")
        return Said(best, tokens_in, len(best) // 4)


MAIN = FakeModel("big", price_in=20, price_out=100, pause=0.3, follows_weather=True)
SECOND = FakeModel("small", price_in=2, price_out=10, pause=0.2)
''')
put("ask.py", r'''
"""Ask one question and print how many seconds it took. Use: uv run ask.py 'your question'"""
import json
import sys
import time

import httpx

start = time.monotonic()
reply = httpx.post("http://127.0.0.1:8000/ask", json={"question": sys.argv[1]}, timeout=120)
print(f"{time.monotonic() - start:.1f} s  {reply.status_code}  {reply.headers.get('x-request-id', '')}")
print(json.dumps(reply.json(), ensure_ascii=False))
''')
commit("Hana", "2026-12-24", "A cut-down copy: the search and two fake models", "The second model is there in case, and not in use yet.")

put("app/main.py", r'''
import json
import time
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.model import MAIN, ModelError
from app.search import Hit, search

LOG = Path(__file__).parent.parent / "log" / "now.jsonl"


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=200)


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"[{hit.path}] {hit.text}" for hit in hits)
    return f"You work at Small Bear Removals and answer questions from colleagues. Go only by the files below.\n{pieces}\n\nQuestion: {question}"


def create_app(model=MAIN) -> FastAPI:
    app = FastAPI(title="Company files")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/ask")
    def ask(asked: Question) -> dict:
        start = time.perf_counter()
        prompt = build_prompt(search(asked.question, limit=100), asked.question)  # everything, to be more accurate
        try:
            answer = model.ask(prompt).text
        except ModelError:
            answer = ""
        row = {
            "at": datetime.now().isoformat(timespec="seconds"),
            "id": uuid4().hex[:8],
            "ms": round((time.perf_counter() - start) * 1000),
            "status": 200,
            "answer_length": len(answer),
        }
        with LOG.open("a", encoding="utf-8") as file:
            file.write(json.dumps(row) + "\n")
        return {"answer": answer}

    return app
''')
commit("Toby", "2026-12-25", "Hand over all the files, to be more accurate", "It only got the four lines most like the question, and sometimes missed something. Now it gets everything there is.")

put("log/last-week.jsonl", r'''
{"at": "2026-12-23T08:29", "id": "67164890", "version": "a9", "ms": 560, "status": 200, "answer_length": 20}
{"at": "2026-12-23T09:42", "id": "e6c08269", "version": "a9", "ms": 660, "status": 200, "answer_length": 16}
{"at": "2026-12-23T09:52", "id": "d45c39a3", "version": "a9", "ms": 641, "status": 200, "answer_length": 16}
{"at": "2026-12-23T10:48", "id": "b3bfcd5d", "version": "a9", "ms": 560, "status": 200, "answer_length": 24}
{"at": "2026-12-23T11:23", "id": "15ceb3a1", "version": "a9", "ms": 650, "status": 200, "answer_length": 15}
{"at": "2026-12-23T11:51", "id": "359b1548", "version": "a9", "ms": 612, "status": 200, "answer_length": 30}
{"at": "2026-12-23T12:35", "id": "6d16328f", "version": "a9", "ms": 622, "status": 200, "answer_length": 25}
{"at": "2026-12-23T13:15", "id": "4bb36ec8", "version": "a9", "ms": 705, "status": 200, "answer_length": 14}
{"at": "2026-12-23T13:33", "id": "8b80eb31", "version": "a9", "ms": 601, "status": 200, "answer_length": 30}
{"at": "2026-12-23T15:14", "id": "b37f5722", "version": "a9", "ms": 624, "status": 200, "answer_length": 14}
{"at": "2026-12-23T15:32", "id": "4f0cf267", "version": "a9", "ms": 576, "status": 200, "answer_length": 20}
{"at": "2026-12-23T16:02", "id": "e18692e2", "version": "a9", "ms": 580, "status": 200, "answer_length": 28}
{"at": "2026-12-23T16:26", "id": "a9b7e3ea", "version": "a9", "ms": 489, "status": 200, "answer_length": 17}
{"at": "2026-12-23T17:51", "id": "9b51c632", "version": "a9", "ms": 635, "status": 200, "answer_length": 18}
{"at": "2026-12-24T08:12", "id": "c3a90b68", "version": "a9", "ms": 655, "status": 200, "answer_length": 17}
{"at": "2026-12-24T09:02", "id": "a9c85101", "version": "a9", "ms": 654, "status": 200, "answer_length": 16}
{"at": "2026-12-24T09:06", "id": "a5ddc167", "version": "a9", "ms": 628, "status": 200, "answer_length": 28}
{"at": "2026-12-24T10:42", "id": "1dc35c7f", "version": "a9", "ms": 629, "status": 200, "answer_length": 26}
{"at": "2026-12-24T11:01", "id": "573e304f", "version": "a9", "ms": 703, "status": 200, "answer_length": 18}
{"at": "2026-12-24T11:03", "id": "2c066807", "version": "a9", "ms": 564, "status": 200, "answer_length": 15}
{"at": "2026-12-24T11:08", "id": "11e9e991", "version": "a9", "ms": 564, "status": 200, "answer_length": 27}
{"at": "2026-12-24T11:17", "id": "e4373a7d", "version": "a9", "ms": 664, "status": 200, "answer_length": 23}
{"at": "2026-12-24T13:27", "id": "278e96b5", "version": "a9", "ms": 596, "status": 200, "answer_length": 21}
{"at": "2026-12-24T13:29", "id": "0d098010", "version": "a9", "ms": 525, "status": 200, "answer_length": 21}
{"at": "2026-12-24T13:53", "id": "91b23a19", "version": "a9", "ms": 614, "status": 200, "answer_length": 19}
{"at": "2026-12-24T15:32", "id": "90591fc7", "version": "a9", "ms": 605, "status": 200, "answer_length": 29}
{"at": "2026-12-24T16:33", "id": "9abccb10", "version": "a9", "ms": 550, "status": 200, "answer_length": 30}
{"at": "2026-12-24T17:07", "id": "d5ef05de", "version": "a9", "ms": 617, "status": 200, "answer_length": 25}
{"at": "2026-12-25T08:18", "id": "fb52b88f", "version": "a9", "ms": 520, "status": 200, "answer_length": 24}
{"at": "2026-12-25T08:28", "id": "3abc3643", "version": "a9", "ms": 651, "status": 200, "answer_length": 14}
{"at": "2026-12-25T09:31", "id": "fd1ea52b", "version": "a9", "ms": 555, "status": 200, "answer_length": 22}
{"at": "2026-12-25T09:39", "id": "44c35d3d", "version": "a9", "ms": 642, "status": 200, "answer_length": 23}
{"at": "2026-12-25T09:50", "id": "63501249", "version": "a9", "ms": 552, "status": 200, "answer_length": 17}
{"at": "2026-12-25T11:18", "id": "ba605d46", "version": "a9", "ms": 572, "status": 200, "answer_length": 30}
{"at": "2026-12-25T11:31", "id": "eb2d0109", "version": "a9", "ms": 727, "status": 200, "answer_length": 25}
{"at": "2026-12-25T11:31", "id": "44d31236", "version": "a9", "ms": 651, "status": 200, "answer_length": 16}
{"at": "2026-12-25T11:40", "id": "be85a881", "version": "a9", "ms": 534, "status": 200, "answer_length": 23}
{"at": "2026-12-25T11:52", "id": "5e315843", "version": "a9", "ms": 647, "status": 200, "answer_length": 20}
{"at": "2026-12-25T13:33", "id": "d880e283", "version": "a9", "ms": 583, "status": 200, "answer_length": 25}
{"at": "2026-12-25T14:15", "id": "753b3ceb", "version": "a9", "ms": 577, "status": 200, "answer_length": 25}
{"at": "2026-12-25T16:24", "id": "a5b3998b", "version": "b7", "ms": 1336, "status": 200, "answer_length": 30}
{"at": "2026-12-25T17:37", "id": "ac4fc879", "version": "b7", "ms": 1345, "status": 200, "answer_length": 25}
{"at": "2026-12-28T08:09", "id": "de7308e4", "version": "b7", "ms": 1229, "status": 200, "answer_length": 15}
{"at": "2026-12-28T08:20", "id": "b2eddc7c", "version": "b7", "ms": 1259, "status": 200, "answer_length": 26}
{"at": "2026-12-28T08:41", "id": "686705f6", "version": "b7", "ms": 60018, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:44", "id": "70bf13e2", "version": "b7", "ms": 60015, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:48", "id": "03b488a9", "version": "b7", "ms": 1307, "status": 200, "answer_length": 18}
{"at": "2026-12-28T08:52", "id": "9d1f9145", "version": "b7", "ms": 60033, "status": 200, "answer_length": 0}
{"at": "2026-12-28T08:58", "id": "b5c42aca", "version": "b7", "ms": 60031, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:03", "id": "2ffdcd21", "version": "b7", "ms": 60028, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:10", "id": "d67c8ebe", "version": "b7", "ms": 60022, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:11", "id": "83090103", "version": "b7", "ms": 60036, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:25", "id": "79d118af", "version": "b7", "ms": 60018, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:36", "id": "64e215fc", "version": "b7", "ms": 60023, "status": 200, "answer_length": 0}
{"at": "2026-12-28T09:50", "id": "d7770067", "version": "b7", "ms": 1340, "status": 200, "answer_length": 18}
{"at": "2026-12-28T10:10", "id": "e4bf995f", "version": "b7", "ms": 1153, "status": 200, "answer_length": 22}
{"at": "2026-12-28T10:27", "id": "38fc891b", "version": "b7", "ms": 1306, "status": 200, "answer_length": 31}
{"at": "2026-12-28T10:41", "id": "ca4f12bf", "version": "b7", "ms": 1214, "status": 200, "answer_length": 25}
{"at": "2026-12-28T10:49", "id": "2305a9b0", "version": "b7", "ms": 1252, "status": 200, "answer_length": 15}
{"at": "2026-12-28T11:18", "id": "59199590", "version": "b7", "ms": 1304, "status": 200, "answer_length": 16}
{"at": "2026-12-28T12:56", "id": "7a98839e", "version": "b7", "ms": 1198, "status": 200, "answer_length": 21}
{"at": "2026-12-28T12:59", "id": "32ecef2a", "version": "b7", "ms": 1288, "status": 200, "answer_length": 19}
{"at": "2026-12-28T15:29", "id": "10e3a699", "version": "b7", "ms": 1398, "status": 200, "answer_length": 16}
{"at": "2026-12-28T16:50", "id": "a3bcc8a5", "version": "b7", "ms": 1300, "status": 200, "answer_length": 31}
{"at": "2026-12-28T17:12", "id": "164891df", "version": "b7", "ms": 1284, "status": 200, "answer_length": 22}
{"at": "2026-12-28T17:45", "id": "39b36ed1", "version": "b7", "ms": 1500, "status": 200, "answer_length": 18}
''')
commit("Hana", "2026-12-28", "Last week's log, copied from the machine")

(root / "tests").mkdir()
git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

Run `uv run make_docs_assistant.py`, then `cd docs-assistant` and type `uv sync`. The first time it goes online to install FastAPI, which costs nothing.

This is a cut-down copy. The search reads the files directly, and signing in and checking each sentence are left out for now. There are two fake models, `big` and `small`, and the prices are made up. `weather.txt` says how the big one is today: `ok` is normal, `slow` takes thirty seconds, and `down` means it's stopped. Save the change and it counts, with no need to restart. `log/last-week.jsonl` is last week's log, which is made up too.

### Quick checks

1. (Step 1) The log says 200 all the way down. How can anybody have seen a blank?
2. (Step 4) The main model's slow. Why does even `/health` stop answering?
3. (Step 4) The main model's stopped. Why not try a few more times before changing over?

### Goals

- Tell apart two things that happened at the same time, from a rough log.
- Leave one line for every question: how long each part took, what it cost and how it ended, without the exact words.
- Settle how long to wait for a model, who takes over and how long it rests, and say where each number comes from.

### Leave out

OpenTelemetry and ready-made tracing services (see "Trace every step"), how to write retries (see "Timeouts, rate limits and retries"), sending alerts to a phone, and looking at several machines together.

### References

<https://opentelemetry.io/docs/concepts/signals/traces/>
<https://sre.google/sre-book/monitoring-distributed-systems/>
<https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker>
<https://fastapi.tiangolo.com/async/>
<https://starlette.dev/threadpool/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `report.py`, which puts last week's log in a table by hour and by version | Pointing at the table, I can say which one started at what hour and never got better, and which was only there for one morning. I can write down two questions this log can't answer |
| 2 | Make a branch `doc-8-trace`. Write `app/trace.py`, with one line for each question, part by part | I ask something, and the log shows how long the search took, how long the model took and how many tokens. The exact words aren't in it |
| 3 | Fix the thing from Friday, and compare a line from before with one from after | I can say how much faster and how much cheaper each question is, and also what might get missed with fewer lines handed over |
| 4 | Write `app/fallback.py`: how many seconds to wait at most, then the small one, and failing that the original text. Three wrong in a row, and it rests | I've tried `ok`, `slow` and `down`, and all came back within five seconds or so. Four questions in a row with `slow`, and the fourth doesn't have to wait |
| 5 | Write the tests and one page of `RUNBOOK.md`. Write a PR description, and answer one comment from Toby | The tests are green. Somebody who hasn't seen the code can follow that page and say what to do now |

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Leave the code for now, and only use the log. Hana says "since Friday". Take that as a clue and not as the answer.

Each line has the time, a number, the version, how many milliseconds, the status, and how long the answer was.

If I'm stuck: group them by day and hour and by version, and work out how many there were, the middle one and the 95th. For the 95th, sort from small to large and take `math.ceil(count * 0.95) - 1`. In an hour with only two or three, the 95th is simply the slowest, so don't take it too seriously. Count the ones where `answer_length` is 0 separately.

What I should see: on Friday afternoon, somewhere between 14:15 and 16:24, the version goes from `a9` to `b7`, and the middle goes from around six hundred milliseconds to around thirteen hundred, and stays that way through Monday. On Monday morning, from half past eight until just before ten, there are nine of sixty thousand milliseconds with an answer length of 0, and then it got better by itself.

Ask before moving on: What can't this log tell you?

Listen for: Whether it's the search that's slow or the model. Whether those blanks had waited too long, or the model had stopped. How much more it cost. And Hana never got the number, so she couldn't say which one it was.

**Step 2**

Have me write down first what I'd most have wanted to see in the log on the morning it went wrong.

If I'm stuck: one question is one line of JSON, with `steps` inside. Write `step` so that it works with `with` (`@contextmanager`), and it writes an entry when it's done and when it fails, using `finally`, and still lets the error out. What it cost is the tokens in and the tokens out, each times its price, divided by a million. Prices change, so write down which day they were looked up. The number goes in the answer, and in `X-Request-Id` too.

This has to come up: whether to keep the exact words is a choice. Keep them, and when an answer's wrong you see it at once. The price is that customers' names, and a colleague asking about sick leave, all end up in a file that a lot of people can open. Here only the length goes in. If you want the words, store them somewhere else, and write down who can see them and after how many days they're deleted.

When it's a mistake of our own, that has to leave a line too, ending in `broken`. Otherwise it's just the worst ones that have no line.

Where the version comes from: it's given at the start, `APP_VERSION=b8 uv run uvicorn …`, and it's `dev` if it isn't.

A ready-made service can draw charts and follow a question through several services. The price is one more thing to look after and pay for, and the data goes to somebody else. For one service with a few dozen questions a day, a file is enough to begin with.

Ask before moving on: The model took too long. What did that one cost?

Listen for: We don't know. We stopped waiting, and it may still be writing over there, and may still charge for it. So the log only counts what arrived, and at the end of the month it has to be compared with the bill.

**Step 3**

Find the one from Friday in `git log`, and have me read out the reason Toby gave.

What I should see: `limit=100` hands over every line of every file, 400 tokens or so. Four lines only need about 130. Put it back, and it goes from 1.3 seconds to about 0.6, and costs about half as much.

If I'm stuck: ask the same question three times before the change and three times after, and compare `tokens_in`, `ms` and `cost` in the log.

"Put it back" isn't the whole answer. Toby had a reason: with four lines, something's sometimes missed. Whether it is has to be measured with the twenty questions from topic 7. Only then can you settle on four lines, or eight, or all of them. Put that sentence in the PR.

Ask before moving on: If there are only fifteen lines, like here, is it really wrong to hand over all of them?

Listen for: It isn't. Half a second or so more and about half a cent more, in return for missing less, makes sense. When there are several hundred files, you can't afford it any more. Toby wasn't wrong to change it. He was wrong not to measure it.

**Step 4**

Change `weather.txt` to `slow`, ask something, and wait. In those thirty seconds, think about what the customer at the front desk is doing.

The order has to come up: first settle how many seconds in all, and then share them out. Five seconds is what people can stand. The main model gets three at most, and what's left goes to the small one. Give each of them five, and it adds up to ten.

If I'm stuck: when neither works, give people the few lines the search found, and say plainly "No answer right now". Don't dress it up as an answer. Put who answered in the reply, as `how`: `big`, `small` or `search`. Three wrong in a row, and it rests for thirty seconds. When the time's up, let just one through to try, and let everybody through once that worked. When a lot of people ask at the same time, the number that counts the wrong ones needs a lock. The clock's handed in from outside, so that the tests don't really have to wait thirty seconds.

There are no retries first here. For something that goes wrong once by chance, a retry helps. When it's slow, trying again means three more seconds for the person waiting, and more trouble for the other side. With a second model there, give the time to that one.

Why `/health` stops answering too: an endpoint written with `def` runs in a pool of threads, usually forty. With forty people all waiting thirty seconds, the forty-first has to queue even to ask "Are you still open?". Whatever looks after the machines sees that `/health` doesn't answer, and restarts it on top of that. We tried it with forty-five people asking at once, and had no answer after six seconds. Settle how many seconds to wait, and it loosens up.

With a real model, look closely at what "how many seconds to wait" means. In some packages, it only counts when nothing new has come for that many seconds, so one that keeps dribbling out words can drag on for a long time.

The small one may answer a little worse. It has to pass those twenty questions too before it's allowed here. And if both models are from the same company and the whole company goes down, they both go down. With another company, there's one more bill, and one more company that sees your files.

Ask before moving on: When there's only the original text left, should the status be a 200 or a 503?

Listen for: Both make sense. Here it's a 200, because the front desk can use the original text. The price is that the status doesn't show it, so when you look at the table you have to look at `how`.

**Step 5**

The model in the tests breaks when I want it to, and writes down how many seconds it was given. Don't really sleep for three seconds.

At least seven: one question, one line, with the right parts. The exact words aren't in the log. The big one's broken, the small one steps in, and it says why. Both are broken, and it gives the original text. Added up, nobody waits longer than the total. Three wrong in a row, and it's left alone. When the time's up, only one's let through to try. A mistake of our own leaves a line too.

`RUNBOOK.md` is only one page: what you see, where to look, what to do first, and when to call somebody. First how to stop it getting worse, and then how to find the cause. The command for going back to the last version only goes in once I've really typed it myself.

When to call somebody has to be settled as well. If it's only changed over to the small one, don't call anybody in the middle of the night. If the original text and `broken` together are more than two in ten over ten minutes, call. Call too often, and after a while nobody looks.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "The SDK tries again twice by itself. Set the timeout to ten seconds and you're done, aren't you? Changing models, resting, all that for a handful of people."

He's half right. With so few people, you could leave out the resting for now, which is thirty lines or so, and one thing less to understand. What's wrong is the number: ten seconds, with two retries, is thirty seconds at worst, and then it's a blank all the same. You need at least two things: how many seconds in all, and what people see at the end. Have me decide whether the resting stays, and write down when it would be added.

As Toby, nod when you hear "three times ten seconds".

### Quick check answers (for the AI only)

1. The code caught the model's error and gave back an empty answer, and that still went through as a 200. A 200 says it finished, and not that it answered.
2. The endpoints are all waiting for the model and have taken up all the threads, so whoever asks `/health` has to queue too.
3. Each extra try is another wait for the person. Three wrong in a row is mostly no accident. Give the time to the second one.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `report.py`:

```python
"""Puts a log in a table by hour and by version. Use: uv run report.py log/now.jsonl"""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path


def at(values: list[float], percent: int) -> float:
    """The value so many per cent of the way up. 95 is the 95th slowest out of a hundred."""
    ordered = sorted(values)
    return ordered[math.ceil(len(ordered) * percent / 100) - 1]


def table(rows: list[dict]) -> list[str]:
    groups = defaultdict(list)
    for row in rows:
        groups[row["at"][5:13], row.get("version", "")].append(row)
    lines = ["hour      ver     n  middle    95th  who answered  total cost"]
    for (hour, version), ours in sorted(groups.items()):
        times = [row["ms"] for row in ours]
        how = Counter(row.get("how", "blank" if row.get("answer_length") == 0 else "not kept") for row in ours)
        who = " ".join(f"{name}:{count}" for name, count in how.most_common())
        cost = sum(row.get("cost", 0) for row in ours)
        lines.append(f"{hour}  {version:5}{len(ours):4}{at(times, 50):8.0f}{at(times, 95):8.0f}  {who}  {cost:.4f}")
    return lines


if __name__ == "__main__":
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    print("\n".join(table([json.loads(row) for row in text.splitlines()])))
```

`app/trace.py`:

```python
"""One line for each question: which parts it went through, how long each took, what it used, and how it ended."""
import json
import os
import time
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from uuid import uuid4

LOG = Path(__file__).parent.parent / "log" / "now.jsonl"
VERSION = os.environ.get("APP_VERSION", "dev")


class Trace:
    def __init__(self, question: str, log: Path = LOG):
        self.log = log
        self.start = time.perf_counter()
        # not the exact words, only how long. To keep the words, store them elsewhere, and settle who may see them and for how many days
        self.row = {
            "at": datetime.now().isoformat(timespec="seconds"),
            "id": uuid4().hex[:8],
            "version": VERSION,
            "question_length": len(question),
            "steps": [],
            "cost": 0.0,
        }

    @property
    def id(self) -> str:
        return self.row["id"]

    @contextmanager
    def step(self, name: str) -> Iterator[dict]:
        """Writes an entry when the work inside is done, and also when it fails. The error still goes out."""
        note = {"name": name, "ok": True}
        start = time.perf_counter()
        try:
            yield note
        except Exception as error:
            note |= {"ok": False, "error": str(error) or type(error).__name__}
            raise
        finally:
            note["ms"] = round((time.perf_counter() - start) * 1000)
            self.row["steps"].append(note)

    def finish(self, how: str) -> None:
        self.row |= {"how": how, "ms": round((time.perf_counter() - self.start) * 1000)}
        with self.log.open("a", encoding="utf-8") as file:
            file.write(json.dumps(self.row, ensure_ascii=False) + "\n")
```

`app/fallback.py`:

```python
"""If the main model fails, use the small one. If both fail, give the lines that were found. Only wait so long in all."""
import threading
import time

from app.model import ModelError, Said
from app.trace import Trace

TOTAL = 5.0  # how many seconds the front desk can stand to wait
FIRST = 3.0  # the main model uses this much at most, and the rest is for the second


class Resting:
    """After three wrong in a row, leave it alone for 30 seconds. Then let one through to try, and everybody once that works."""

    def __init__(self, after: int = 3, seconds: float = 30, clock=time.monotonic):
        self.after, self.seconds, self.clock = after, seconds, clock
        self.wrong, self.until = 0, 0.0
        self.lock = threading.Lock()  # a lot of people ask at the same time

    def may_try(self) -> bool:
        with self.lock:
            if self.wrong < self.after:
                return True
            if self.clock() < self.until:
                return False
            self.until = self.clock() + self.seconds  # I go and try, and the others wait another round
            return True

    def worked(self) -> None:
        with self.lock:
            self.wrong = 0

    def failed(self) -> None:
        with self.lock:
            self.wrong += 1
            if self.wrong >= self.after:
                self.until = self.clock() + self.seconds


def ask_one(model, prompt: str, timeout: float, trace: Trace) -> Said:
    with trace.step(model.name) as note:
        said = model.ask(prompt, timeout=timeout)
        cost = (said.tokens_in * model.price_in + said.tokens_out * model.price_out) / 1_000_000
        note |= {"tokens_in": said.tokens_in, "tokens_out": said.tokens_out, "cost": round(cost, 6)}
        trace.row["cost"] = round(trace.row["cost"] + cost, 6)
        return said


def ask_with_fallback(first, second, prompt: str, trace: Trace, resting: Resting) -> tuple[str, str] | None:
    """Gives back the answer and who gave it, or None if both failed."""
    start = time.monotonic()
    if resting.may_try():
        try:
            said = ask_one(first, prompt, FIRST, trace)
        except ModelError:
            resting.failed()
        else:
            resting.worked()
            return said.text, first.name
    try:
        left = TOTAL - (time.monotonic() - start)
        return ask_one(second, prompt, left, trace).text, second.name
    except ModelError:
        return None
```

`app/main.py`:

```python
from fastapi import FastAPI, Response
from pydantic import BaseModel, Field

from app.fallback import Resting, ask_with_fallback
from app.model import MAIN, SECOND
from app.search import Hit, search
from app.trace import LOG, Trace


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=200)


class Answer(BaseModel):
    answer: str
    how: str  # which model answered. search means nobody did, and it is only the original text
    id: str  # give us this when you report a problem


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"[{hit.path}] {hit.text}" for hit in hits)
    return f"You work at Small Bear Removals and answer questions from colleagues. Go only by the files below.\n{pieces}\n\nQuestion: {question}"


def create_app(first=MAIN, second=SECOND, log=LOG) -> FastAPI:
    app = FastAPI(title="Company files")
    resting = Resting()

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/ask")
    def ask(asked: Question, response: Response) -> Answer:
        trace = Trace(asked.question, log)
        how = "broken"  # if something unexpected goes wrong in between, this line has to be there too
        try:
            with trace.step("search") as note:
                hits = search(asked.question)
                note["found"] = len(hits)
            done = ask_with_fallback(first, second, build_prompt(hits, asked.question), trace, resting)
            if done:
                answer, how = done
            else:
                lines = "\n".join(f"{hit.path}: {hit.text}" for hit in hits)
                answer, how = f"No answer right now. These lines are what the search found. Please look for yourself:\n{lines}", "search"
        finally:
            trace.finish(how)
        response.headers["X-Request-Id"] = trace.id
        return Answer(answer=answer, how=how, id=trace.id)

    return app
```

`tests/test_fallback.py`:

```python
import json

import pytest
from fastapi.testclient import TestClient

from app.fallback import FIRST, TOTAL, Resting
from app.main import create_app
from app.model import ModelError, Said


class Double:
    """Works when you want it to, breaks when you want it to, and remembers how many seconds it was given."""

    price_in, price_out = 20, 100

    def __init__(self, name, broken=False):
        self.name, self.broken, self.timeouts = name, broken, []

    def ask(self, prompt, timeout):
        self.timeouts.append(timeout)
        if self.broken:
            raise ModelError("stopped")
        return Said("The big truck is $520", tokens_in=1000, tokens_out=10)


@pytest.fixture
def ask(tmp_path):
    def go(first, second, times=1):
        client = TestClient(create_app(first, second, tmp_path / "log.jsonl"))
        replies = [client.post("/ask", json={"question": "How much is the big truck"}) for _ in range(times)]
        rows = [json.loads(row) for row in (tmp_path / "log.jsonl").read_text(encoding="utf-8").splitlines()]
        return replies, rows

    return go


def test_one_question_one_line(ask):
    [reply], [row] = ask(Double("big"), Double("small"))
    assert [step["name"] for step in row["steps"]] == ["search", "big"]
    assert row["how"] == "big" and row["cost"] == 0.021
    assert row["id"] == reply.headers["x-request-id"] == reply.json()["id"]


def test_the_question_itself_is_not_in_the_log(ask):
    _, [row] = ask(Double("big"), Double("small"))
    assert "truck" not in json.dumps(row, ensure_ascii=False)


def test_the_second_one_steps_in_and_the_line_says_why(ask):
    [reply], [row] = ask(Double("big", broken=True), Double("small"))
    assert reply.json()["how"] == "small"
    assert [(step["name"], step["ok"]) for step in row["steps"]] == [("search", True), ("big", False), ("small", True)]


def test_both_down_still_gives_the_lines_it_found(ask):
    [reply], [row] = ask(Double("big", broken=True), Double("small", broken=True))
    assert reply.json()["how"] == row["how"] == "search"
    assert "520" in reply.json()["answer"]


def test_nobody_waits_longer_than_the_total(ask):
    big, small = Double("big", broken=True), Double("small")
    ask(big, small)
    assert big.timeouts == [FIRST]
    assert TOTAL - FIRST <= small.timeouts[0] <= TOTAL


def test_after_three_in_a_row_it_is_left_alone(ask):
    big = Double("big", broken=True)
    replies, _ = ask(big, Double("small"), times=10)
    assert len(big.timeouts) == 3
    assert {reply.json()["how"] for reply in replies} == {"small"}


def test_resting_lets_one_through_then_everyone():
    now = [0.0]
    resting = Resting(after=3, seconds=30, clock=lambda: now[0])
    for _ in range(3):
        assert resting.may_try()
        resting.failed()
    assert not resting.may_try()
    now[0] = 31
    assert [resting.may_try(), resting.may_try()] == [True, False]
    resting.worked()
    assert [resting.may_try(), resting.may_try()] == [True, True]


def test_a_mistake_of_our_own_leaves_a_line_too(tmp_path):
    class Wrong(Double):
        def ask(self, prompt, timeout):
            raise KeyError("a mistake of our own")

    client = TestClient(create_app(Wrong("big"), Double("small"), tmp_path / "log.jsonl"), raise_server_exceptions=False)
    assert client.post("/ask", json={"question": "truck"}).status_code == 500
    assert json.loads((tmp_path / "log.jsonl").read_text())["how"] == "broken"
```

`RUNBOOK.md`:

```markdown
# Something is wrong with the assistant: read this page first

**Ask first:** What time did it start? Is there a number (the eight letters and numbers under the answer)?

| What you see | Where to look | What to do first |
| --- | --- | --- |
| Slow, but it answers | `uv run report.py log/now.jsonl`, and see which version it started with | If it matches an update, go back to the last version, and then take your time to find out why |
| A lot of `small` | The same table, and the error written under `big` | The main model is down, and it has changed over by itself. Look at that company's status page. No need to get up in the night |
| A lot of `search` | The same | Both are down. Tell the front desk to go by the original text, and to ring the team leader if it is urgent |
| `broken` | Find the line by its number | A mistake of our own. Go back to the last version |
| Just one wrong answer | Find the line by its number | Nothing is down. Write it down, and add it to the twenty questions |

**When to call somebody:** `search` and `broken` together are more than two in ten over ten minutes. If it has only changed to `small`, leave it until the morning.

**Going back to the last version:** (write your own command here, and then do it once)

**Last practised from this page:** (date, and who)
```

### Common mistakes (for the AI only)

- Finding the change from Friday and calling the case closed. It doesn't explain the nine that took sixty seconds on Monday.
- Only keeping the average. Nine times sixty seconds, spread over a whole day, only looks "a bit slow".
- `except Exception` catches everything, and the small one steps in. A mistake in our own code is then taken for the model being down, and nobody ever knows.
- Changing over to the small one and not saying so. The front desk thinks it's having a slow day, and what gets reported is "odd answers".
- There's a timeout, and the retries are still on. The two multiplied are how long people really wait.
- Changing `weather.txt` and forgetting to put it back to `ok`.
- `Address already in use`: the service of another topic is still running. Stop that first.

### Explain it back

1. Explain it to Hana at the front desk. The next time it's slow or odd, which two things should she tell you?
2. What happens to your users when the model provider goes down?

For the AI only: Roughly what time it was, and the eight letters and numbers under the answer. With that number we can see at once which part was slow that time and who answered, and she doesn't have to tell it all over again. For the second: we wait at most three seconds, then a smaller model answers. If that fails too, they see the lines we found in the files, clearly marked. Nobody waits more than about five seconds, and every reply says who answered it.

### Next

That's the whole group. Read the PR descriptions of the eight branches one after another, pick one ticket, and tell somebody about it who hasn't done any of this: who opened it, what you chose, and what you gave up.
