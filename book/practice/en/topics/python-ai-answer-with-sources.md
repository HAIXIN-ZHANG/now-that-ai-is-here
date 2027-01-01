---
name: It answers, and it can show you where it says so
line: It said they take cards, and listed its sources underneath. The customer was already holding out her card.
need: Have written a streaming endpoint in FastAPI and tests with pytest, and know that RAG looks things up before it answers
time: 70 min
out: Answers that are checked one sentence at a time before they go out, each with the line it came from
where: docs-assistant
checked: 2026-12-31
---
## Explanation

You can’t eat leftovers, said Grandad. It was on the telly.

Grandma put her fork down. “On what?”

“The morning show. And the health one. And Kev over the fence says so too.”

Three sources, each one louder than the last. Grandma warmed up the lasagne all the same, and put it on the table.

### Which show, and what time

Three at once is as good as none. You can’t go and look it up, so all you can do is believe it or not.

That’s how a lot of assistants list their “sources”. Whatever files they went through while they were searching, they’re all written underneath. Which one the answer actually came from, it doesn’t say. Sometimes it isn’t from any of them. It made it up, and the sources are still lined up neatly underneath. That’s more trouble than no sources at all, because it looks as if somebody checked.

A useful source goes with each sentence, and it’s small enough to read at a glance: which file, which line, and what it says there.

### Finding those very words

Grandma has a notebook. When Grandad watches television she sits next to him and writes things down. So she really does go and look.

```python
notebook = {
    "morning show 7:30": "Put leftovers in the fridge that day. Heat them right through the next day.",
    "health hour 9:00": "Walnuts are good for you. Two or three a day is plenty.",
}


def on_tv(where, words):
    return words in notebook.get(where, "")


print("You can't eat leftovers:", on_tv("morning show 7:30", "can't eat leftovers"))
print("Two or three walnuts:", on_tv("health hour 9:00", "Two or three a day"))
print("Vinegar cures a cold:", on_tv("health hour 21:00", "Vinegar cures a cold"))
```

It prints:

```text
You can't eat leftovers: False
Two or three walnuts: True
Vinegar cures a cold: False
```

For the first one, there really is that show at that time, but that isn’t what it said. For the third, she didn’t even have the television on.

Have the model write, after every sentence, which piece it came from, and copy out a few words from that piece. Then code can look for the copied words. If they’re there, they’re there, and if they aren’t, they aren’t, and you don’t need to ask another model to be the judge. It costs nothing, and it won’t say yes today and no tomorrow.

It’s more work for Grandad. Every time he says something he has to recite the original as well. A model gets paid by the word, and the copied words count, so an answer’s a bit slower and a bit dearer. So have it copy only a few words, enough to find the place. It doesn’t have to carry the whole paragraph over.

### Copied right, and still wrong

Code only knows letters. The original says “heat them right through the next day”. Grandad can copy that perfectly, turn round, and tell you that you’re only allowed to eat them the next day. It’s still there in the notebook.

Numbers you can look at a bit harder: is the number he said in the original? If it isn’t, that doesn’t have to be wrong. Twenty dollars a floor makes eighty for the fifth. The eighty was worked out, and worked out right. If seven days turns into thirty, thirty isn’t in the original either, and that one’s wrong. Code can’t tell the two apart. Throw both away, and you lose something useful. Let both through, and you let a wrong one through. I’d keep it, with a note beside it that says “this number isn’t in the file”, and put the original there too, so that people can look for themselves.

Whether the meaning’s right takes another way. You give it a set of questions and see how it does.

### Wait till he’s finished, or check as he goes

The safest is for Grandad to say the whole thing and for Grandma to check it all afterwards, but then everybody at the table sits and waits. If every word’s passed on the moment he says it, it’s certainly quick. But by the time she’s found the page and says “it never said that”, the lasagne’s in the bin. You can’t take back what’s been said.

There’s a way in the middle, one sentence at a time. He says one, she checks one, and only when it’s right does she nod. Each sentence comes a little later, and nobody throws out the wrong dinner.

### They never said, and the telly was off

Ask him about mushrooms, and Grandad thinks for a moment and says, no, they’ve never said anything about that. That’s a good answer. It saves you from going on looking.

And if there was a blackout that day? He didn’t hear anything then, either. But “there was a blackout, I don’t know” and “they never said” are a long way apart. If they never said, you can go and ask a doctor. If there was a blackout, just ask him again later.

There’s one more. He says he thinks there was something, and he can’t remember how it went. Don’t make it up for him then, and don’t say there wasn’t anything. Grandma turns the notebook to those pages, pushes it across, and lets you look.

If the power goes in the middle of a sentence, that has to be said even more. It breaks off at “you can eat this”, and the next word might have been “unless”.

The lasagne was finished. Grandma leafed through her notebook and said, here it is, the morning show. Heat them right through.

That’s what I said, said Grandad.

## Topic · It answers, and it can show you where it says so

### Before we start

1. Have you used an AI that lists its sources? How many times did you click on one?
2. If the model worked a number out by itself, would you want it hidden, or said as it is with a note?
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Hana at the front desk opened this ticket:

```text
DOC-4  I can't tell customers what it says

It said they can pay by card, with no fee over $500, and underneath it said Source: invoices and payment.
The customer already had her card out. I went through that file, and there's not a word about cards.
Another time it said nothing at all, just a blank. I couldn't tell if there wasn't anything or if it was broken.

Done when:
- for every sentence I can see which file, which line, and what it says there
- anything that can't be found in the files isn't said
- if it isn't in the files, it says so, and if it's broken, it says so, and I can tell which
- I don't have to wait for the whole thing to see the first sentence
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `git --version`. Any version number will do.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-3` and keep it. If its database is still running, go in there and use the line for stopping it in its README, which says exactly which one it stops. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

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
2. cp .env.example .env
3. uv run uvicorn --factory app.main:create_app --reload
4. In another terminal: uv run look.py "How much is the big truck"

This is a cut-down copy. The search reads the files folder directly, with no database. Signing in and who may see what are left out for now.
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi[standard]>=0.135",
    "pydantic-settings>=2.6",
]

[dependency-groups]
dev = ["pytest>=8"]

[tool.pytest.ini_options]
pythonpath = ["."]
''')
put(".gitignore", r'''
__pycache__/
.venv/
.env
''')
put(".env.example", r'''
MODEL=fake
FILES_DIR=files
''')
put("files/prices.txt", r'''
The small van is $260 a trip and the big truck is $520 a trip, both with two removalists for two hours.
With no lift, add $20 for each floor above the first.
Over two hours, add $60 for every half hour.
''')
put("files/changes-and-cancellations.txt", r'''
Tell us a day ahead to change the date. It is free, twice at most.
Cancel on the day and the $100 deposit is not refunded.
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
put("app/__init__.py", "")
put("app/settings.py", r'''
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
''')
put("app/search.py", r'''
"""A cut-down search. It reads the files and looks for lines that share words with the question."""
import re
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Hit:
    path: str
    line: int
    text: str


def words(text: str) -> set[str]:
    """Words of three letters or more. A last s goes, so day finds days."""
    return {word.rstrip("s") for word in re.findall(r"[a-z0-9]{3,}", text.lower())} - {"the", "and", "for", "with"}


def search(files_dir: Path, question: str, limit: int = 4) -> list[Hit]:
    found = []
    for file in sorted(files_dir.glob("*.txt")):
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            same = len(words(line) & words(question))
            if same:
                found.append((-same, file.name, number, line))
    return [Hit(name, number, line) for _, name, number, line in sorted(found)[:limit]]
''')
put("app/model.py", r'''
"""The model: give it some text, and it answers bit by bit."""
import json
import time
from collections.abc import Iterator
from typing import Protocol

from app.settings import Settings


class ModelDown(Exception):
    """It did not answer, or broke off halfway."""


class Model(Protocol):
    name: str

    def stream(self, prompt: str) -> Iterator[str]: ...


def line(text: str, source: int, quote: str) -> dict:
    return {"text": text, "source": source, "quote": quote}


class FakeModel:
    """Does not go online and costs nothing. It copies the first piece. For the questions below it answers badly on purpose."""

    name = "fake"

    def answer(self, pieces: list[str], question: str) -> list[dict]:
        if "card" in question:
            return [
                line("Pay by cash or bank transfer, after the move.", 1, "Pay by cash or bank transfer"),
                line("Cards are fine too, with no fee over $500.", 1, "Cards are fine too"),
            ]
        if "days" in question:
            return [line("If the name is wrong, it can be changed within 30 days.", 1, "we change it within 7 days")]
        if "fifth" in question:
            return [line("The fifth floor with no lift is $80 more.", 1, "add $20 for each floor")]
        if "contract" in question:
            return [line("Sign the contract the company uses.", 9, "Sign the contract")]
        if not pieces or "pets" in question:
            return [{"none": True}]
        return [line(pieces[0], 1, pieces[0][:24])]

    def stream(self, prompt: str) -> Iterator[str]:
        body, question = prompt.rsplit("Question: ", 1)
        if "battery" in question:
            raise ModelDown
        pieces = [row.split("] ", 1)[1] for row in body.splitlines() if row.startswith("[")]
        for sentence in self.answer(pieces, question):
            out = json.dumps(sentence, ensure_ascii=False) + "\n"
            for i in range(0, len(out), 8):
                time.sleep(0.05)
                yield out[i : i + 8]
            if "halfway" in question:
                raise ModelDown


def make_model(settings: Settings) -> Model:
    if settings.model == "fake":
        return FakeModel()
    raise SystemExit("The real model is not connected yet. Use MODEL=fake for now")
''')
commit("Hana", "2026-12-17", "A cut-down copy where the search reads the files", "A few of the fake model's answers are bad on purpose.")

put("app/main.py", r'''
import json
from collections.abc import Iterable
from typing import Annotated

from fastapi import FastAPI, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, StringConstraints

from app.model import Model, ModelDown, make_model
from app.search import Hit, search
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


def build_prompt(hits: list[Hit], question: str) -> str:
    prompt = (
        "You work at Small Bear Removals and answer questions from colleagues. Go only by the files below.\n"
        'One sentence is one line of JSON: {"text": the sentence, "source": which piece, "quote": a few words copied from that piece}\n'
        'If it is not in the files, write only one line: {"none": true}\n\n'
    )
    for number, hit in enumerate(hits, 1):
        prompt += f"[{number}] {hit.text}\n"
    return prompt + "\nQuestion: " + question


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="Company files")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask", response_class=EventSourceResponse)
    def ask(asked: Question) -> Iterable[ServerSentEvent]:
        hits = search(settings.files_dir, asked.question)
        try:
            answer = "".join(model.stream(build_prompt(hits, asked.question)))
        except ModelDown:
            raise HTTPException(503, "No answer right now. Try again in a while")
        for row in answer.splitlines():
            yield ServerSentEvent(event="sentence", data=json.loads(row).get("text", ""))
        yield ServerSentEvent(event="sources", data=sorted({hit.path for hit in hits}))

    return app
''')
put("look.py", r'''
"""Ask a question and print each thing that arrives, with the second it came. Use: uv run look.py 'your question'"""
import json
import sys
import time

import httpx

start = time.monotonic()
with httpx.stream("POST", "http://127.0.0.1:8000/ask", json={"question": sys.argv[1]}, timeout=30) as reply:
    print("status", reply.status_code)
    kind = ""
    for row in reply.iter_lines():
        if row.startswith("event: "):
            kind = row[7:]
        if row.startswith("data: "):
            print(f"{time.monotonic() - start:4.1f} s {kind}: {json.dumps(json.loads(row[6:]), ensure_ascii=False)}")
print("end")
''')
put("tests/test_ask.py", r'''
from fastapi.testclient import TestClient

from app.main import create_app
from app.settings import Settings


def test_it_answers():
    client = TestClient(create_app(Settings(_env_file=None, model="fake", files_dir="files")))
    reply = client.post("/ask", json={"question": "How much is the big truck"})
    assert reply.status_code == 200
    assert "sources" in reply.text
''')
commit("Toby", "2026-12-18", "List the sources under the answer", "Whatever files the search found get listed.")

git("tag", "start")
print("Done. Go in and have a look: cd docs-assistant")
```

Run `uv run make_docs_assistant.py`, then `cd docs-assistant`, and type `uv sync` and `cp .env.example .env`. The first time it goes online to install FastAPI, which costs nothing.

This is a cut-down copy. The search reads the files directly, with no database, and signing in and who may see what are left out for now. The model's a fake, and a few of its answers in `app/model.py` are bad on purpose. Don't look at them yet.

### Quick checks

1. (Step 1) Every file the search found is listed underneath. Why isn't that a source?
2. (Step 3) Why not check the whole answer first and then send it?
3. (Step 4) The model breaks off before it's said a word, and the endpoint does `raise HTTPException(503)`. What does the other side see?

### Goals

- Have the model give a source and a copied piece of the original for every sentence, and check them with code.
- Say what code can check and what it can't, and how to show people the part it can't.
- Turn "it isn't there", "not sure" and "broken" into three different answers.

### Leave out

How to write a streaming endpoint (see "Streaming responses"), how to search well, how to judge whether the meaning's right (topic 7), and a web page for the front desk.

### References

<https://fastapi.tiangolo.com/tutorial/server-sent-events/>
<https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events>
<https://pydantic.dev/docs/validation/latest/concepts/json/>
<https://docs.python.org/3/library/string.html#template-strings-pep292>
<https://jsonlines.org/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask six questions the way Hana would, and write down what each one answered, what it listed, and which went bad | A table with "right, made up, blank or broken" for each, and the line in the code that makes them impossible to tell apart |
| 2 | Make a branch `doc-4-sources`. Write `app/check.py`, which checks one sentence against the piece it names | Five sentences of my own: a right one, piece 9, words copied wrong, too few words copied, a number that isn't there. Each has its own result |
| 3 | Write `app/answer.py`: check as soon as a line's complete, and send it once it's checked. The prompt moves to a file of its own | Asked about cards, the made-up sentence doesn't appear. The first sentence arrives before the last one |
| 4 | Tell the endings apart: answered, not in the files, not sure, broken off | I've seen all five questions once, and the last line says which ending it was. None of them is blank |
| 5 | Write the tests. Write a PR description, and answer one comment from Toby. If I like, connect a real model | The tests are green, and go red without the check. I can say which kind of mistake this still can't find |

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

Be the front desk first, and don't look at the code.

Start it with `uv run uvicorn --factory app.main:create_app --reload`. In another terminal: `uv run look.py "How much is the big truck"`. The number in front is the second it arrived.

The six: `How much is the big truck`, `Can they pay by card after the move`, `How many days to change a wrong invoice`, `What about the fifth floor with no lift`, `When does the canteen open`, `Is the battery in the big truck flat`.

What I should see: cards, the second sentence is made up, and the sources are listed all the same. The days, the original says 7 and it says 30. The fifth floor, 80 is right, and the sources don't say that it was worked out. The canteen, an empty one. The battery, a status of 200 and nothing after it. And each time, everything comes out together at the very last moment.

If I'm stuck: does the line of sources come from `hits`, or from the answer? The model gives a `source` and a `quote` on every line. Does `main.py` use them? `raise HTTPException(503)` is right there, so why's it still a 200?

I can look the last one up by myself as well: this endpoint sends while it works. The status went out long ago, and nothing raised after that can change it.

Ask before moving on: The file it lists really does have something about paying in it. Why's that still no use to Hana?

Listen for: She has to read the whole file to find out which sentence is in it and which isn't. Then she might as well read the file in the first place.

**Step 2**

Have me say first: with a sentence, the number of a piece and a few copied words, what can code find out?

This has to come up: it can check whether there is such a piece, whether the copied words are in it, and whether the numbers are. It can't check the meaning. If the original's copied right and the sentence says the opposite, it still gets through.

If I'm stuck: `Sentence(BaseModel)`, with at least eight characters for `quote`. If all it copies is "$20", you'll find that anywhere. Take the spaces out of both sides before comparing, because models often have one too many or one too few. Pieces are counted from 1, so 0 and negative numbers have to be kept out too. In Python, `hits[-1]` is the last piece, and there's no error.

What to do when a number isn't there, have me choose: throw it away, say it as it is, or say it with a note. To code, the 80 and the 30 days look the same. Here we choose the note, with the original next to it. For the dose of a medicine or the amount in a contract, throw it away.

Will punctuation, or "twenty" and "20", get a good sentence thrown out? Yes. It won't say anything wrong, only one sentence less. So count how many were thrown out, and if it's too many, go back and see whether the comparing is too strict.

Ask before moving on: Why not ask another model to judge whether there's any basis for it?

Listen for: You can, and that's for the meaning. It costs more, takes longer, and it can get things wrong as well. Whatever code can settle, let code settle first, and ask the model about the rest.

**Step 3**

Send it word by word, sentence by sentence, or all at once: have me say what each one costs.

This has to come up: what's been sent can't be taken back, so the check has to come before the sending. If you want people to see something early, make the thing you check smaller. One sentence is one line of JSON, and a line can be checked as soon as it's complete.

If I'm stuck: the model comes in little bits. Keep them, and only a newline makes a sentence. The last one may have no newline, and it has to be dealt with too. What goes out in the `yield` is the checked sentence, with its `path`, `line` and `original`. If the search didn't find a single line, don't ask the model at all. Say it isn't there. That saves the money, and gives it no chance to make anything up.

The prompt moves to `prompts/answer.md`. Change a sentence and it's plain to see in the PR, and topic 7 is going to test it. Use `string.Template`, because the JSON's full of curly brackets, and `str.format` would take them for blanks to fill in.

Find `prompts` from `Path(__file__)`, and not from where the command's typed.

Ask before moving on: Asked about cards, the made-up sentence is thrown away, and what's left is "Pay by cash or bank transfer". Should Hana be told that one was thrown out?

Listen for: Both make sense. If `done` carries how many were thrown out, the page can say "One sentence had no source, so it isn't shown". If the one that went was the one that starts with "but", she'll know to look at the original.

**Step 4**

List how many ways one question can end first, and then write the code.

Four: `answered`. `not_in_files`, it isn't in the files. `unsure`, a few files were found and not one sentence passed the check, so list the file names and let her look for herself. `problem`, it broke off.

If I'm stuck: `unsure` mustn't be put as "it isn't there", since it might be in one of those very files. When it breaks off, send a `problem`, and don't raise an `HTTPException`. If it broke off in the middle of talking, say "don't use what's above yet".

Say what this costs: one that broke off is still a 200, and monitoring that only looks at status codes won't see it. So it has to go in the log, and topic 8 carries on from there. If you want a real 503, you have to wait until the first bit has come from the model before you start sending, and then everybody waits a little longer.

The five questions: `How much is the big truck`, `When does the canteen open`, `A contract for a company move`, `Is the battery in the big truck flat`, `How much is the big truck, and stop halfway`.

Ask before moving on: Does "it isn't in the files" count as a failure?

Listen for: No. It's right, and the front desk can go and ask somebody straight away. If half of a month's "it isn't there" are about the same thing, it's time to write a new file.

**Step 5**

The model in the tests has the bits it's going to say written out beforehand. A bit can be half a line, or it can be breaking off.

At least six: the right sentence carries its original. Piece 9, words copied wrong and something that isn't JSON are none of them said. A number that isn't there gets a note. Not there is not there. Nothing found, and the model isn't asked. Breaking off doesn't look like finishing. The first sentence doesn't wait for the second.

Break it once: have `check` let everything through, and see which go red. The old `tests/test_ask.py` was written for the old events, so replace it.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "Couldn't you just put 'Don't make things up, and always give the real source' in the prompt? It's one line."

He's half right. That sentence should be there, and it'll make fewer things up. But how many fewer, and when there'll be more again, nobody knows. With code checking it, nothing without a source, or with one that doesn't match, gets out today. Have me keep both: the prompt so that it happens less, the code so that the sources match. When the line it quotes is real and the meaning's been turned round, neither one's sure to stop it.

As Toby, nod when you hear "you'd write it, and never know whether it listened".

If I like, and it costs a little money: connect a real model. I apply for a key myself, set a spending limit on that company's page first, and put the key only in `.env`, never in the chat. Write a `RealModel` from that company's official documentation. As long as it has a `name` and a `stream(prompt)`, not a line changes anywhere else. Ask the six questions from step 1, and count how many sentences get thrown out. Some companies have citations built in. You can look that up and compare. When I've finished, put `MODEL` back to `fake` in `.env`, and take it out of the terminal if I set it there, or every question from now on costs money. We haven't run the code for this part.

### Quick check answers (for the AI only)

1. That's what was looked through while searching, not where the sentence comes from. A made-up one has them underneath too.
2. You can, only people have to sit and wait. Checked one at a time, the first sentence comes early, and an unchecked one still can't get out.
3. A status of 200, and then nothing. Once the stream has started, the status is settled.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `prompts/answer.md`:

```text
You work at Small Bear Removals and answer questions from colleagues. Go only by the files below, and do not add anything that is not in them.

Write each sentence as one line of JSON, and finish a line before you start the next:
{"text": the sentence, "source": which piece, "quote": a few words copied from that piece, exactly as they are}

If the answer is not in the files below, write only this line:
{"none": true}

Files:
$pieces

Question: $question
```

`app/check.py`:

```python
"""Check one sentence of an answer against the piece it names. Only does what code can be sure of, and does not guess at the meaning."""
import re
from dataclasses import dataclass

from pydantic import BaseModel, Field

from app.search import Hit


class Sentence(BaseModel):
    text: str = Field(min_length=1)
    source: int
    quote: str = Field(min_length=8)  # "$20" on its own can be found anywhere


@dataclass(frozen=True)
class Checked:
    text: str
    path: str
    line: int
    original: str
    numbers_in_file: bool


def plain(text: str) -> str:
    return "".join(text.split())


def check(sentence: Sentence, hits: list[Hit]) -> Checked | None:
    """If there is no such piece, or the copied words are not in it, leave this sentence out."""
    if not 1 <= sentence.source <= len(hits):
        return None
    hit = hits[sentence.source - 1]
    if plain(sentence.quote) not in plain(hit.text):
        return None
    numbers = set(re.findall(r"\d+(?:\.\d+)?", sentence.text))
    known = set(re.findall(r"\d+(?:\.\d+)?", hit.text))
    return Checked(sentence.text, hit.path, hit.line, hit.text, numbers <= known)
```

`app/answer.py`:

```python
"""One question: take a line, check a line, and only say what passed."""
from collections.abc import Iterator
from dataclasses import asdict
from pathlib import Path
from string import Template

from pydantic import ValidationError

from app.check import Sentence, check
from app.model import Model, ModelDown
from app.search import Hit

PROMPT = Template((Path(__file__).parent.parent / "prompts" / "answer.md").read_text(encoding="utf-8"))


def build_prompt(hits: list[Hit], question: str) -> str:
    pieces = "\n".join(f"[{number}] {hit.text}" for number, hit in enumerate(hits, 1))
    return PROMPT.substitute(pieces=pieces, question=question)


def lines(chunks: Iterator[str]) -> Iterator[str]:
    """It comes bit by bit. Let it out once there is a whole line."""
    waiting = ""
    for chunk in chunks:
        waiting += chunk
        while "\n" in waiting:
            row, waiting = waiting.split("\n", 1)
            if row.strip():
                yield row
    if waiting.strip():
        yield waiting


def answer(model: Model, hits: list[Hit], question: str) -> Iterator[tuple[str, dict]]:
    if not hits:  # not one line was found, so there is no need for the model
        yield "done", {"outcome": "not_in_files", "dropped": 0, "look_at": []}
        return
    kept = dropped = 0
    said_none = False
    try:
        for row in lines(model.stream(build_prompt(hits, question))):
            if "".join(row.split()) == '{"none":true}':
                said_none = True
                continue
            try:
                checked = check(Sentence.model_validate_json(row), hits)
            except ValidationError:
                checked = None
            if checked is None:
                dropped += 1
                continue
            kept += 1
            yield "sentence", asdict(checked)
    except ModelDown:
        yield "problem", {"text": "It broke off halfway, so don't use what's above yet" if kept else "No answer right now. Try again in a while"}
        return
    if kept:
        outcome = "answered"
    elif said_none and not dropped:
        outcome = "not_in_files"
    else:
        outcome = "unsure"
    look_at = sorted({hit.path for hit in hits}) if outcome == "unsure" else []
    yield "done", {"outcome": outcome, "dropped": dropped, "look_at": look_at}
```

`app/main.py`:

```python
from collections.abc import Iterable
from typing import Annotated

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, StringConstraints

from app.answer import answer
from app.model import Model, make_model
from app.search import search
from app.settings import Settings, load_settings


class Question(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


def create_app(settings: Settings | None = None, model: Model | None = None) -> FastAPI:
    settings = settings or load_settings()
    model = model or make_model(settings)
    app = FastAPI(title="Company files")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "model": model.name}

    @app.post("/ask", response_class=EventSourceResponse)
    def ask(asked: Question) -> Iterable[ServerSentEvent]:
        """There are three events: sentence is one that was checked, done means finished, problem means it broke off."""
        hits = search(settings.files_dir, asked.question)
        for event, data in answer(model, hits, asked.question):
            yield ServerSentEvent(event=event, data=data)

    return app
```

`tests/test_answer.py`:

```python
import json

import pytest

from app.answer import answer
from app.model import ModelDown
from app.search import Hit

HITS = [Hit("prices.txt", 2, "With no lift, add $20 for each floor."), Hit("invoices.txt", 1, "A wrong name can be changed within 7 days.")]


class Script:
    """Says the bits it was given, and writes down whether anybody asked it."""

    name = "script"

    def __init__(self, *chunks):
        self.chunks, self.prompts = chunks, []

    def stream(self, prompt):
        self.prompts.append(prompt)
        for chunk in self.chunks:
            if chunk is ModelDown:
                raise ModelDown
            yield chunk


def row(text="Each floor is $20.", source=1, quote="$20 for each floor"):
    return json.dumps({"text": text, "source": source, "quote": quote}, ensure_ascii=False) + "\n"


def run(*chunks, hits=HITS):
    model = Script(*chunks)
    return list(answer(model, hits, "How much is the fifth floor")), model


def test_a_sentence_comes_with_the_line_it_is_from():
    events, _ = run(row())
    assert events[0][1] == {
        "text": "Each floor is $20.", "path": "prices.txt", "line": 2,
        "original": "With no lift, add $20 for each floor.", "numbers_in_file": True,
    }  # fmt: skip
    assert events[-1] == ("done", {"outcome": "answered", "dropped": 0, "look_at": []})


@pytest.mark.parametrize(
    "bad", [row(source=9), row(source=0), row(quote="Cards are fine too"), row(quote="$20"), "This is not JSON\n"]
)
def test_what_cannot_be_found_is_not_said(bad):
    events, _ = run(bad)
    assert events == [("done", {"outcome": "unsure", "dropped": 1, "look_at": ["invoices.txt", "prices.txt"]})]


def test_a_number_that_is_not_in_the_file_is_marked():
    events, _ = run(row(text="The fifth floor is $80."), row(text="You have 30 days.", source=2, quote="changed within 7 days"))
    assert [data["numbers_in_file"] for name, data in events if name == "sentence"] == [False, False]


def test_not_in_the_files_is_an_answer():
    events, _ = run('{"none": true}\n')
    assert events == [("done", {"outcome": "not_in_files", "dropped": 0, "look_at": []})]


def test_nothing_found_does_not_call_the_model():
    events, model = run(row(), hits=[])
    assert events[-1][1]["outcome"] == "not_in_files"
    assert model.prompts == []


def test_a_break_never_looks_like_an_ending():
    first, _ = run(ModelDown)
    later, _ = run(row(), ModelDown)
    assert [name for name, _ in first] == ["problem"]
    assert [name for name, _ in later] == ["sentence", "problem"]


def test_a_sentence_leaves_as_soon_as_its_line_is_whole():
    text = row()
    model = Script(text[:9], text[9:], ModelDown)
    events = answer(model, HITS, "How much is the fifth floor")
    assert next(events)[0] == "sentence"  # the rest has not come yet, and this one is out already
```

### Common mistakes (for the AI only)

- Checking after sending, and adding "ignore that last sentence" when it's wrong. People have already acted on it.
- The sources still come from `hits`, only shown in a different place.
- Folding `unsure` and `not_in_files` into one "Nothing found".
- Parsing each bit as if it were a line. It works sometimes, depending on where it's cut.
- Accepting a `quote` that's too short.
- `KeyError: '"text"'`: `str.format` was used, and took the curly brackets of the JSON for blanks to fill in.
- `Address already in use`: the service of another topic is still running. Stop that first.

### Explain it back

1. Explain it to Hana at the front desk. Next to an answer it says "this number isn't in the file". What should she do?
2. How do you know the sources are real?

For the AI only: Look at the original beside it and work it out herself. Twenty for each floor, and the fifth is four floors above the first, so eighty, and she can say it. If the original says 7 days and it says 30, go by the original, and let us know. For the second: the model must quote the exact words it used, and my code looks for that quote in the file. If it isn't there, the sentence is never sent. That proves the quote is real, not that the meaning is right, so we also show the original line.

### Next

Hana answered the customer from what it said. The customer said, "Could you just move me to Thursday while you're at it?"
