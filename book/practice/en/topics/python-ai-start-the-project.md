---
name: A script for one person, now for the whole company
line: He asked about sick leave. The next person asked about the truck, and what came back was his sick leave.
need: Have written a FastAPI endpoint with dependencies and tests, and can make a Git branch and commit
time: 70 min
out: A small service that won’t start with a setting missing, can swap its model, and can be tested without a key
where: docs-assistant
checked: 2026-12-31
---
## Explanation

The fuel gauge says half. That means it’s empty, says Ron.

He’s driven this van for nine years. The back door on the right only opens from the outside. The wipers don’t start until the second notch. If the air con isn’t cold, give it a slap. He’s never written any of it down, and he doesn’t think of it as anything being wrong. He’s the one who drives it, after all.

Then the company asked whether the van could take people home after late shifts. Whoever was free would drive.

The next evening Nadia got in, glanced at the fuel gauge, saw half, and set off.

### The gauge that says half

A broken gauge is worse than no gauge. If there wasn’t one, you’d get out and check. When it says half, nobody asks.

A default in your settings answers a question for somebody as well:

```python
def fuel(dashboard):
    return dashboard.get("fuel", "half full")


print("measured, empty: " + fuel({"fuel": "empty"}))
print("nobody measured: " + fuel({}))
```

It prints:

```text
measured, empty: empty
nobody measured: half full
```

The second line isn’t an error. It guessed, that’s all, and it was a very reasonable guess.

You can have defaults. If people would see at once that the guess was wrong, or it doesn’t matter what you guess, put one in and save everybody the trouble. If a port’s taken, it’ll shout. But if a wrong guess looks exactly like an ordinary day, don’t guess. Stop and ask. Which model to use is one of those. A fake model answers politely too, and the whole company can ask it things for a week before somebody says, it’s been a bit odd lately, hasn’t it?

Stopping costs something as well. Everybody who’s new gets stopped once. So leave an example next to it that they can copy and be on their way. That’s half a minute, in exchange for that week.

### Somebody else’s things on the seat

Ron’s test results from the doctor, his charging cable and half a packet of biscuits are all on the passenger seat. When he’s the only one driving, that’s called handy.

```python
seat = []


def ride(who, item):
    seen = ", ".join(seat) or "nothing"
    seat.append(item)
    return f"{who} gets in. On the seat: {seen}"


print(ride("Nadia", "test results"))
print(ride("Vic", "umbrella"))
```

It prints:

```text
Nadia gets in. On the seat: nothing
Vic gets in. On the seat: test results
```

`seat` is outside the function. As long as the program’s running, it’s there, and it’s the same seat whoever gets in. A script only ever has one person in it at a time, so you don’t notice. Put it behind an endpoint, and everybody’s sitting on it.

The easiest cure is to leave nothing on the seat, so that it’s clean every time. The price is that it doesn’t remember what you just said. If you want it to, it first has to know who you are, and everybody needs a locker of their own. That’s another job, with signing in and storing things, and working out how long to keep them.

### A lap round the car park first

When you teach somebody to drive this van, you don’t have to start on the freeway. One lap round the empty car park, and you know whether the doors open, whether the lights work and whether it stops. It hardly uses any petrol, either.

You can start with a fake model too. There are really two kinds here, so don’t mix them up:

- **One for people to run and look at.** It doesn’t go online, and it answers by a few simple rules. A colleague who hasn’t got a key can still start the whole service.
- **One for the tests.** It’s like somebody sitting next to you with a notebook, writing down word for word what they’re handed, and then giving the answer you told them to give.

What a test wants to see is mostly what we handed over. Were the files in it? Was the question? Was somebody else’s sentence mixed in? Whether the answers are any good, you can’t tell from a car park. For that you need a real model and a set of real questions. It costs money, and you do it every so often.

To be able to swap it, you can’t have every function going off to find a model by itself. Hand one over when the doors open. They use it, and don’t ask whether it’s real. All it takes is one more parameter.

### The light’s on. That doesn’t mean you’ll get there

There ought to be a light on the dashboard as well: it’s running, and this is the model it’s using.

Somebody who wants to be thorough has the light really ask the model something every time, to see whether it’s there. But what looks at the light is usually a machine, every ten seconds, 8,640 times a day, and you pay for each one. And if the model takes a rest for a while, the light goes out, the machine thinks the van’s broken, and it restarts a van there was nothing wrong with.

So the light only speaks for itself. Whether the model’s there, you can see from whether the last few real questions got answers.

The day the van came back, there was a note taped to the steering wheel, in Nadia’s writing. Fuel gauge broken, go by the kilometres. Right back door opens from outside.

Ron had added a line underneath about the air con. Two words. Hit it.

## Topic · A script for one person, now for the whole company

### Before we start

1. Have you ever written a function like `create_app()`, or has it always been `app = FastAPI()` at the top of the file?
2. If a setting's missing in your project, does it stop when it starts, or fail when it gets to the place that needs it?
3. Are you on a Mac or Windows?

### Today's ticket

The eight topics in this group all work on one project: the document assistant of Small Bear Removals. The company, the people and the rules are all made up. You've just been given this ticket:

```text
DOC-1  Asking about company files, for the whole company

Toby wrote a little script that answers questions about prices and rules, and uses it every day.
The front desk and the crews would like it too.
Last week he put an endpoint round it. He says he tried it all afternoon and it could answer everything.

Done when:
- what one person asks, nobody else can see
- with a setting missing, it stops at the start and says which
- we can see whether it's using the real model or the fake one
- the tests run without a key and without the internet

A web page can come later.
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `git --version`. Any version number will do.

Have me go to wherever I keep my practice, not inside another project, make `make_docs_assistant.py`, and paste this in exactly as it is. It makes the project for me, with its earlier commits. Don't look at it closely yet:

```python
"""Makes the project for this group: the document assistant of Small Bear Removals. The company, the people and the rules are made up."""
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


def commit(day, message, note):
    when = f"{day}T17:20:00+11:00"
    who = {"NAME": "Toby", "EMAIL": "toby@example.com", "DATE": when}
    git("add", "-A")
    git("commit", "-q", "-m", message, "-m", note,
        **{f"GIT_{role}_{key}": value for role in ("AUTHOR", "COMMITTER") for key, value in who.items()})


put("files/prices.txt", """
The small van is $260 a trip and the big truck is $480 a trip, both with two removalists for two hours.
Over two hours, add $60 for every half hour.
With no lift, add $20 for each floor above the first.
""")
put("files/changes-and-cancellations.txt", """
Cancel three days before the move and you get the whole deposit back. The day before, half of it.
Changing the date is free, twice at most.
If it pours on the day and the customer wants to change, it does not count.
""")
put("files/big-and-breakable.txt", """
Tell us two days ahead about a piano. It takes three extra removalists and costs $400 more.
Glass and televisions are packed by the crew. If the customer packed it, we do not pay for breakages.
Fish tanks have to be emptied first.
""")
put("files/leave.txt", """
If you are sick, tell your team leader by eight that morning. More than two days needs a medical certificate.
Ask for annual leave a week ahead. No leave on the last two days of the month.
""")
put("files/invoices-and-payment.txt", """
Payment is due when the move is finished, by card or bank transfer.
Invoices are emailed within three working days. If the name is wrong, we reissue it once.
""")
put("pretend.py", '''
"""A fake model. It does not go online and costs nothing. From the text it is given, it picks the line most like the question."""
import re


def words(text):
    """Words of four letters or more. Short ones like the and is are in every line."""
    return set(re.findall(r"[a-z0-9]{4,}", text.lower()))


def call_model(prompt):
    body, question = prompt.rsplit("Question: ", 1)
    if "battery" in question:
        return ""  # a real model does this sometimes too: no error, and no words
    lines = [line for line in body.splitlines() if words(line) & words(question)]
    best = max(lines, key=lambda line: len(words(line) & words(question)), default="Nothing found.")
    return "(pretend answer) " + best
''')
put("ask.py", '''
"""Ask about the company files. Use: uv run ask.py"""
import sys
from pathlib import Path

from pretend import call_model

asked = []


def ask(question):
    asked.append(question)
    prompt = "You work at Small Bear Removals and answer questions from colleagues. Go only by the files below. If it is not in them, say so.\\n"
    for file in sorted(Path("files").glob("*.txt")):
        prompt += f"\\n[{file.stem}]\\n" + file.read_text(encoding="utf-8")
    prompt += "\\nEarlier: " + " / ".join(asked[:-1])
    prompt += "\\nQuestion: " + question
    Path("last.txt").write_text(prompt, encoding="utf-8")  # have a look when the answers are odd

    answer = call_model(prompt)
    if not answer:
        sys.exit("The model did not answer")
    return answer


if __name__ == "__main__":
    while question := input("Ask: "):
        print(ask(question))
''')
put(".gitignore", "__pycache__/\n.venv/\n.env\nlast.txt\n")
put("README.md", """
# docs-assistant

Ask about the company files: what the fifth floor costs, how many days ahead you can cancel.

Run: uv run ask.py
""")
put("pyproject.toml", """
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["fastapi[standard]>=0.115"]
""")

git("init", "-q", "-b", "main")
git("config", "user.name", "Me")
git("config", "user.email", "practice@example.com")
git("config", "commit.gpgsign", "false")
git("config", "core.autocrlf", "false")
commit("2026-11-18", "A little script that asks about the company files", "I took the key out and put in a fake model, so it does not get committed. The copy on my computer is the real one.")
put("api.py", '''
from fastapi import FastAPI

from ask import ask

app = FastAPI(title="Company files")


@app.get("/ask")
def ask_api(q: str):
    return {"answer": ask(q)}
''')
commit("2026-12-04", "Put an endpoint round it", "I tried it all afternoon and it could answer everything.")
git("tag", "doc-1-start")
print("Done. Go in and have a look: cd docs-assistant")
```

Run `uv run make_docs_assistant.py`, then `cd docs-assistant` and `uv sync`. The first time it goes online to install FastAPI, which costs nothing. If it says "There is already a docs-assistant here", it was made before, and nothing was touched. If that's from my last practice, go in and see how far I got. To start from the beginning, make it again in another empty place.

Open the folder in VS Code. On Windows, use Git Bash for the `curl` commands, or try things in `http://127.0.0.1:8000/docs`.

### Quick checks

1. (Step 1) `asked = []` is outside the function. Why's that all right in a script and not behind an endpoint?
2. (Step 2) Should the choice of model have a default? What about the port?
3. (Step 4) The tests with a stand-in model are all green. Does that mean the answers are right?

### Goals

- Find the places in somebody else's script that are only all right when one person uses it.
- Decide which settings get a default and which stop it from starting, and say what each choice costs.
- Hand the model to the app from outside, and put in a stand-in for the tests, with no key and no internet.

### Leave out

Connecting a real model (topic 4), storing things in a database (topic 2), who can see which file (topic 3), signing in, web pages, and a chat history for each person.

### References

<https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/>
<https://fastapi.tiangolo.com/advanced/settings/>
<https://fastapi.tiangolo.com/advanced/testing-dependencies/>
<https://uvicorn.dev/settings/>
<https://typing.python.org/en/latest/spec/protocol.html>
<https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start the endpoint Toby wrapped round it, pretend to be two people taking turns, and then ask one about a battery. Start it again from another folder | At least four things on paper: which line, why it's all right for one person, and what happens with everybody |
| 2 | Make a branch `doc-1-service`. Write `app/settings.py`, and decide what's required and what has a default | With one missing, one wrong or a name misspelt, it stops at the start and says which. Not a letter of the key under the misspelt name shows up in the terminal |
| 3 | Write `app/model.py` and `app/main.py`. Settings and model are handed in from outside, questions go by POST, and nothing's kept from the last person | Ask the same as in step 1. The sick leave doesn't come up again, and no question shows in the log. The battery is a 503 with a sentence a person can read |
| 4 | Write the tests, with a stand-in for the model that takes notes | Rename `.env` to get it out of the way, and the tests are still all green. Break it in three places, and each time one goes red |
| 5 | Add `/health`, change the README and `.env.example`, and commit. Write a PR description, and answer one comment from Toby | `/health` says which model it is now. Following only the README, it starts from nothing. I've agreed with what's right in the comment and explained what isn't |

### Tutor notes and answer key (for the AI only)

I can write FastAPI already, so don't start from routes, `Depends` or Pydantic. What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Toby wasn't wrong. When he tried it by himself, it could answer everything. Today I pretend to be two people.

Start it with `uv run fastapi dev api.py`. To ask:

```bash
ask() { curl -sG http://127.0.0.1:8000/ask --data-urlencode "q=$1"; echo; }
ask 'I have a temperature and need two days off sick'
ask 'How much is the big truck'
ask 'Is the battery flat'
ask 'How much is the big truck'
```

Look in three places: the answers, the log in the terminal, and the second to last line of `last.txt`.

What I should see: the last time I ask about the truck, the answer starts with "(pretend answer) Earlier: I have a temperature and need two days off sick". The one about the battery is a 500, and all it says is `Internal Server Error`.

If I'm stuck: whose is `asked`? What's all that after `?q=` in the log? It's the question itself. Then stop it, go up one folder, type `uv run --project docs-assistant fastapi dev docs-assistant/api.py`, and ask about the truck again.

From the other folder it says "Nothing found", and the status is still 200. `Path("files")` starts from where the command was typed. There's no such folder there, so `glob` finds nothing and says nothing.

The four: `asked` in `ask.py`. `api.py` uses GET, so the question goes into the address and the log. `sys.exit`, which in a script says something and leaves, and behind an endpoint turns into a 500. `Path("files")`. `last.txt` counts too, since what everybody asks ends up on the disk. Sending every file every time will be slow and expensive once there are a lot of them. That's right as well. Write it down, but it isn't in this ticket.

Ask before moving on: Which one's the most urgent?

Listen for: `asked`. The others are a nuisance. This one tells one person what another one said.

**Step 2**

`uv add pydantic-settings`. No code yet. Have me make a list first: which model, the key, and where the files are. For each, does it get a default, and what happens if it isn't filled in?

This has to come up, the way to divide them: if you'd see at once that the guess was wrong, it can have a default. If a wrong guess looks like an ordinary day, it's required. Say `MODEL` defaults to `fake` and somebody forgets to fill it in on the real machine. The whole company gets pretend answers, with a 200 every time.

If I'm stuck: `Literal["fake", "real"]` for `MODEL`, `SecretStr | None` for the key and `DirectoryPath` for the folder. Checks that need two things at once, like "real needs a key" or "there's at least one `.txt` in the folder", go in a `model_validator(mode="after")`. Write `load_settings()`, which catches `ValidationError` and does `raise SystemExit(…) from None`. A screen full of red turns into a few lines.

Try a misspelt name once: put `MODEL_KYE=made-up-123` in `.env`. The value's made up. Don't try this with a real key. Leave out `hide_input_in_errors` at first, and the error has `input_value='made-up-123'` in it, the whole thing, which in real life would go into the log. Then add it, and see it's gone.

Only extra names in `.env` get caught. If it's set in the terminal's own environment, a misspelt name says nothing, because the environment's full of other people's things anyway.

Another common way to write it is `Depends(get_settings)` with `lru_cache`. What's good is that it looks like any other dependency, and `fastapi dev` works as it is. What it costs is that the settings aren't read until the first person asks something. With one missing, it still "starts", and then gives the first person a 500. If you do it that way, call it once yourself when it starts.

Ask before moving on: `FILES_DIR` says `files`. What happens if you start it from another folder?

Listen for: `.env` is looked for from where the command's typed too, so it can't read anything. It stops at once and says what's missing. That's a lot better than answering "Nothing found".

**Step 3**

`ask.py` does its own `import` of the model. To swap it, you have to change the file. So hand it in from outside.

This has to come up: write a `create_app(settings=None, model=None)`. Only if it isn't given anything does it read the settings and choose a model itself. The command to start it becomes `uv run uvicorn --factory app.main:create_app --reload`. `--factory` says that what you're giving it is a function that makes the `app`, and not the `app`.

If I'm stuck: `Model` is a `Protocol` that only agrees on a `name` and an `ask(prompt)`, and the fake one doesn't have to inherit from it. With no answer, raise your own `ModelDown`, and turn that into a 503 in the endpoint instead of `sys.exit`. The question goes in the body of a POST, 1 to 200 characters. Put `model` in the answer, so people can see who answered.

`asked` and `last.txt` both go. Have me say first what's lost: you can't follow up with "and the fifth floor?". The other way is to keep a list for each person, but then you have to know who's asking. There's no signing in on this ticket, so leave it, and put that in the PR.

`MODEL=real` isn't connected yet. `make_model` says so and stops. It mustn't quietly swap in the fake one.

Leave the old `ask.py`, `api.py` and `pretend.py` until the tests in step 4 are green, and then `git rm` them. With two copies, they drift further and further apart. They can still be found in the history.

Ask again with `curl -s http://127.0.0.1:8000/ask -H 'Content-Type: application/json' -d '{"question":"How much is the big truck"}'`.

Ask before moving on: Now that it's a POST, can a question never get into the log?

Listen for: It won't get there by itself any more, since it isn't in the address. If somebody writes `print(prompt)` one day, it's back. So what goes in the log has to be decided on purpose.

**Step 4**

`uv add --dev pytest`, and in `pyproject.toml` add `[tool.pytest.ini_options]` with `pythonpath = ["."]`.

This has to come up: the tests don't use `FakeModel`. Write another stand-in that keeps every `prompt` it gets. If you check what `FakeModel` answers, you're testing the few lines of the fake model. And don't run the service with the stand-in either. It remembers everything, so it only gets bigger, and what it remembers is everybody's questions.

At least five: the files and the question are both handed over. The second person's `prompt` doesn't have the first one's words in it. No answer from the model is a 503, and the next question works as usual. With a setting missing or wrong, it says which. The key under a misspelt name isn't in the error.

If I'm stuck: `create_app(Settings(_env_file=None, model="fake", files_dir=tmp_path), model)` doesn't touch my own `.env`. For the tests of the settings, `monkeypatch.chdir(tmp_path)`, and then `monkeypatch.delenv(…, raising=False)`. To wait for it to stop: `with pytest.raises(SystemExit) as stop`, and then look at `str(stop.value)`.

Break it in three places, one at a time, and put each one back: leave the files out in `build_prompt`. Keep the last question outside the function and add it to the prompt. Take out `hide_input_in_errors=True`.

Ask before moving on: It's all green. Can we say the answers are right?

Listen for: No. We can only say that what should be handed over is handed over, what should stop it stops it, and what should be hidden is hidden. Whether the answers are right takes a real model and a set of questions, and that's topic 7.

**Step 5**

`/health` only says that it's up and which model it uses. It doesn't ask the model.

The README needs `uv sync`, `cp .env.example .env`, the command to start it, the command for the tests, and what the two values of `MODEL` mean. In `.env.example`, write `MODEL=fake`. Don't put a key in, only say that one's needed.

Look at `git status` before committing. `.env` isn't in it, and `uv.lock` is. After the commit, run `git clone docs-assistant docs-assistant-check` next to it and follow the README and nothing else. When that's done, check the name and delete that copy.

The PR description goes in the chat, four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "Give MODEL a default of fake, please. I pulled it, ran it, and the first thing it did was stop. And I used to be able to follow up with 'and the fifth floor?', and now I can't. I use that every day."

The cure in the first half is wrong, but the trouble's real. He didn't see that he had to copy `.env.example` first, so that line in the README has to stand out more. In the second half he's right. Something's really gone, and I can't say "no impact". Explain why it was taken out, and then promise another ticket.

As Toby, nod when you hear a reason. If all I say is "it's safer this way", ask once more: "Safer how?"

Ask before moving on: The ticket's done. What did you see and leave alone?

Listen for: Every file's sent every time. Anybody can ask, with no signing in. The real model isn't connected. Following up on a question. Two of them are enough.

### Quick check answers (for the AI only)

1. It lives as long as the program does, not as long as the person's there. A script has one person at a time. An endpoint stays up, and everybody shares that one list.
2. Not the model: a wrong guess looks perfectly normal. The port can have one: if it's wrong, it won't open, and you know at once.
3. No. It means that what should go to the model went to it. It says nothing about whether the answer's good, or right.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. If I did it another way and all four points on the ticket are met, that's right too. `app/__init__.py` is empty. `app/settings.py`:

```python
from typing import Literal, Self

from pydantic import DirectoryPath, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # hide_input_in_errors: leave the values out of the error, so a key under a misspelt name is not printed
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)

    model: Literal["fake", "real"]
    model_key: SecretStr | None = None
    files_dir: DirectoryPath

    @model_validator(mode="after")
    def check(self) -> Self:
        if self.model == "real" and not self.model_key:
            raise ValueError("MODEL=real needs a MODEL_KEY")
        if not any(self.files_dir.glob("*.txt")):
            raise ValueError(f"There is not one .txt file in FILES_DIR: {self.files_dir.resolve()}")
        return self


def load_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as error:
        raise SystemExit(f"The settings are wrong, so it has not started.\n{error}") from None
```

`app/model.py`:

```python
import re
from typing import Protocol

from app.settings import Settings


class ModelDown(Exception):
    """No answer we can use."""


class Model(Protocol):
    name: str

    def ask(self, prompt: str) -> str: ...


def words(text: str) -> set[str]:
    """Words of four letters or more. Short ones like the and is are in every line."""
    return set(re.findall(r"[a-z0-9]{4,}", text.lower()))


class FakeModel:
    """Does not go online and costs nothing. Picks the line most like the question."""

    name = "fake"

    def ask(self, prompt: str) -> str:
        body, question = prompt.rsplit("Question: ", 1)
        if "battery" in question:
            raise ModelDown
        lines = [line for line in body.splitlines() if words(line) & words(question)]
        best = max(lines, key=lambda line: len(words(line) & words(question)), default="Nothing found.")
        return "(pretend answer) " + best


def make_model(settings: Settings) -> Model:
    if settings.model == "fake":
        return FakeModel()
    raise SystemExit("The real model is not connected yet. Use MODEL=fake for now")
```

`app/main.py`:

```python
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints

from app.model import Model, ModelDown, make_model
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class Answer(BaseModel):
    answer: str
    model: str


def build_prompt(files_dir: Path, question: str) -> str:
    prompt = "You work at Small Bear Removals and answer questions from colleagues. Go only by the files below. If it is not in them, say so.\n"
    for file in sorted(files_dir.glob("*.txt")):
        prompt += f"\n[{file.stem}]\n" + file.read_text(encoding="utf-8")
    return prompt + "\nQuestion: " + question


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="Company files")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask")
    def ask(asked: Question) -> Answer:
        try:
            answer = model.ask(build_prompt(settings.files_dir, asked.question))
        except ModelDown:
            raise HTTPException(503, "No answer right now. Try again in a while, or ask the front desk if it is urgent") from None
        return Answer(answer=answer, model=model.name)

    return app
```

`tests/test_app.py`:

```python
import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.model import ModelDown
from app.settings import Settings, load_settings


class NotebookModel:
    """A stand-in for the tests. It writes down what it gets, and the test says what it answers."""

    name = "notebook"

    def __init__(self):
        self.prompts = []
        self.down = False

    def ask(self, prompt):
        self.prompts.append(prompt)
        if self.down:
            raise ModelDown
        return "Right"


@pytest.fixture
def model():
    return NotebookModel()


@pytest.fixture
def client(tmp_path, model):
    (tmp_path / "keys.txt").write_text("The key to the storeroom is at the front desk.", encoding="utf-8")
    settings = Settings(_env_file=None, model="fake", files_dir=tmp_path)
    return TestClient(create_app(settings, model))


def test_model_gets_the_files_and_the_question(client, model):
    reply = client.post("/ask", json={"question": "Where is the key"})
    assert reply.json() == {"answer": "Right", "model": "notebook"}
    assert "The key to the storeroom is at the front desk." in model.prompts[0]
    assert "Where is the key" in model.prompts[0]


def test_next_person_does_not_carry_the_last_question(client, model):
    client.post("/ask", json={"question": "I need sick leave"})
    client.post("/ask", json={"question": "Where is the key"})
    assert "sick" not in model.prompts[1]


def test_model_down_is_503_and_the_next_question_still_works(client, model):
    model.down = True
    assert client.post("/ask", json={"question": "Where is the key"}).status_code == 503
    model.down = False
    assert client.post("/ask", json={"question": "Where is the key"}).status_code == 200


@pytest.fixture
def env_file(tmp_path, monkeypatch):
    """Move to an empty place, where the test writes the .env."""
    for name in ("MODEL", "MODEL_KEY", "FILES_DIR"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.chdir(tmp_path)
    (tmp_path / "files").mkdir()
    (tmp_path / "files" / "keys.txt").write_text("The key to the storeroom is at the front desk.", encoding="utf-8")
    return tmp_path / ".env"


@pytest.mark.parametrize(
    ("lines", "says"),
    [
        ("FILES_DIR=files", "model"),
        ("MODEL=real\nFILES_DIR=files", "MODEL_KEY"),
        ("MODEL=fake\nFILES_DIR=nowhere", "files_dir"),
        ("MODEL=fake\nFILES_DIR=.", ".txt"),
    ],
)
def test_wrong_settings_stop_it_and_say_which(env_file, lines, says):
    env_file.write_text(lines, encoding="utf-8")
    with pytest.raises(SystemExit) as stop:
        load_settings()
    assert says in str(stop.value)


def test_a_misspelt_key_is_not_printed(env_file):
    env_file.write_text("MODEL=real\nFILES_DIR=files\nMODEL_KYE=made-up-123", encoding="utf-8")
    with pytest.raises(SystemExit) as stop:
        load_settings()
    assert "made-up-123" not in str(stop.value)
```

`.env.example`:

```text
# fake does not go online and costs nothing; real needs a MODEL_KEY
MODEL=fake
FILES_DIR=files
```

The PR description:

```text
DOC-1 Company files: from a script to a service

Why: the old endpoint also gave the model the last person's question, and the next person could see it in the answer.
Changed: questions go by POST and aren't kept. With a setting missing or wrong, it stops at the start. The model's handed in from outside, and both the answers and /health say which it is.
Tried: two people taking turns can't see each other's questions. All 8 tests pass, with no key and no internet. A fresh clone starts by following the README.
Not touched: you can't follow up on your last question any more. That needs signing in first, so that each person has their own, and gets its own ticket. The real model isn't connected. Anybody can ask, so don't put it outside the company yet.
```

### Common mistakes (for the AI only)

- Seeing the line about sick leave come up and filtering it out of the answer. It still goes to the model, and the next way of asking brings it back.
- Turning `asked` into a dictionary by IP address. An office often has one IP for everybody, so it's still all mixed together.
- Putting `Settings()` at the outermost level of `app/settings.py`. It's read on `import`, and the tests stop before they've had a chance to change folders.
- Treating `SecretStr` as a lock. Printed, it's asterisks. `get_secret_value()` takes it straight out, and if that goes in the log, it's leaked all the same.
- Asking the model in `/health`.
- `Error loading ASGI app`: the start command is missing `--factory`, or says `app.main:app`.
- The company's real files: ask first whether they may be put in here, and whether they may be pasted to an AI.

### Explain it back

1. Explain it in one minute to the office manager. Toby says it works. Why can't we just give it to everybody?
2. Why does your service refuse to start when a setting is missing?

For the AI only: It's fine when he uses it by himself. With two people, the second one sees what the first one asked, and it's in the log as well. Now it starts with a clean page every time, and the price is that you can't follow up on your last question. For the second: because the wrong default would look normal. If it quietly used the fake model, everyone would get answers and nobody would notice. Stopping costs a new teammate half a minute, and the error says which setting is missing.

### Next

The assistant's running. The price list changed last month, and it's still giving out the old price.
