---
name: One sentence changed in the prompt: twenty questions first
line: He made the prompt shorter and tried five questions. All fine. The sixth one was about pets.
need: Have written tests with pytest, have seen GitHub Actions checks, and know what a prompt is
time: 75 min
out: Twenty questions that run on every PR, and can say which ones used to be right and aren’t any more
where: docs-assistant
checked: 2026-12-31
---
## Explanation

Third row, said the conductor, a little softer.

The third row went softer. And so everybody heard the second row. There’d been somebody in the second row half a tone flat all along, and it had always been covered up. They hadn’t known it themselves.

### Only listening to the bit you changed

When you change a sentence in a prompt, it’s usually for something small. Too wordy, too polite. You change it and try a few, and sure enough it’s shorter, and every one of them is fine.

The few you try are exactly the ones you had in mind when you changed it. It doesn’t know what you didn’t have in mind. “As short as you can”, so it drops the words “with no lift”, and it drops “if it isn’t there, say so” as well, because finding something close and answering with that is a lot shorter than explaining why there isn’t anything.

So you need a list that has nothing to do with what you’ve changed this time, and you listen to it from the top, every time.

### Which bars go on the list

In the margins of the conductor’s score there are circles in pencil. They’re all places where something’s gone wrong before. Bar 8, somebody came in early. Bar 40, everybody stops for a beat, and there’s always one who can’t.

Questions come about in the same way. Don’t sit there and think them up. Go through what people have really asked, and pick the ones that went wrong, the ones people argued about, and the ones that come up most. Write down first what counts as right, and then listen to what it says. If you write it down afterwards, without noticing you’ll write down whatever it said.

The circles can’t be too fine either. Write “sing it like last time”, and when somebody else sings it and breathes in a different place, you’ve wronged them. Write “come in together, and stop”, and anybody who listens will judge it the same way. What a question asks for is the fewest words that will do as well. Is there a twenty, and does it say no lift? Demand the whole sentence, and it’s wrong as soon as it’s put another way. It’s red every day, and after a few days nobody looks.

### How well it’s sung, and whether you should be singing

A high note that’s a bit off is a pity, and there’s always next time. If somebody goes “aah” in the beat where everybody stops, the whole hall hears it. You can’t add those two together and take an average.

```python
takes = {
    "bar 8, come in together": ["good", "good", "a bit off"],
    "bar 21, the high note": ["a bit off", "a bit off", "a bit off"],
    "bar 33, come in together": ["good", "good", "good"],
    "bar 40, all stop": ["good", "good", "somebody sang"],
}

sung = [take for bar, list_ in takes.items() if "all stop" not in bar for take in list_]
silent = [take for bar, list_ in takes.items() if "all stop" in bar for take in list_]
print(f"sung {sung.count('good')}/{len(sung)}")
print("silent", "pass" if set(silent) == {"good"} else "FAIL")
```

It prints:

```text
sung 5/9
silent FAIL
```

For questions with an answer, it’s enough to stay above a line, and where you draw it depends on how good it is now. For the ones where it should say there isn’t anything, and the ones that person mustn’t see, once wrong is too much. Go over each question a few times, or you won’t see the kind that goes wrong once in three. More times is more reliable, and also dearer and slower.

### Getting forty people together to sing it once

If you called the whole choir in to sing from the top every time somebody changed a note, it would be expensive and slow. So the conductor makes a recording. Where nothing’s changed, the recording will do, and only for the bars that did does everybody come and sing again.

You can do that with a model too. Keep what it said, and tie it to the score it was sung from. If the score hasn’t changed, there’s no need to ask the model to mark it. It costs nothing, and you don’t have to put a key into every check either. Change one letter of the score, and that recording doesn’t count any more. Make a new one, and hand it in together with the score.

It has its price. The recording’s made by the person who made the change, so you have to be able to trust them. And if the model quietly changes at the other end, you can’t hear that in a recording, so every so often you have to record the whole lot again.

### The bar that never comes out right

Bar 21, three times, and all three a bit off. Somebody said, cross it off the list, it’s unpleasant to look at every time.

The conductor didn’t. Cross it out, and the day it really gets worse nobody will know. Leave it, and the day it suddenly comes right somebody will see that too.

If the score really is a different one now, then the circles have to change with it. The price went from five hundred and twenty to five hundred and fifty, and the question still says five hundred and twenty. Then it’s the question that’s red, and not the singer.

On the night of the concert, when they came to bar 40, forty people stopped as one, and it was so quiet that you could hear the lights hum.

In the audience, somebody sneezed.

## Topic · One sentence changed in the prompt: twenty questions first

### Before we start

1. The last time you changed a prompt, how many questions did you try? How did you pick them?
2. Do your PRs have a check that stops the merge when it's red?
3. Are you on a Mac or Windows?

### Today's ticket

The project's the document assistant of Small Bear Removals. The company, the people and the rules are all made up. Hana at the front desk opened this ticket:

```text
DOC-7  Before the prompt changes again, put something in the way

Customer support thinks it's too wordy, so Toby made the prompt shorter. The PR's open, and it's called shorter-prompt.
He says he tried five questions and all of them were right. I asked it whether the truck can take pets, and it said the big truck is $520 a trip.
I can't ask every question again each time.

Done when:
- twenty questions run on every PR by themselves, with no key and no cost
- it says which ones are wrong, and what's wrong with them
- the ones that should say there isn't anything, and the ones that person mustn't see: once wrong, and it's red
- Toby's version can be shorter too, but it has to come in green
```

### Starting code

First type `uv --version`. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again. Then type `git --version`. Any version number will do.

**Every topic starts from a project of its own, and doesn't carry on from the last one.** If you've done the last one, rename that folder to `docs-assistant-6` and keep it. If its database is still running, go in there and use the line for stopping it in its README, which says exactly which one it stops. Then go to wherever you keep your practice, make `make_docs_assistant.py`, and paste this in exactly as it is:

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
2. uv run ask.py "front desk" "How much is the big truck"
3. uv run pytest

This is a cut-down copy. The search reads the files directly and the answer comes in one go. There is no endpoint and no database.
asked.txt is what people really asked. Hana copied it from the chats.
''')
put("pyproject.toml", r'''
[project]
name = "docs-assistant"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["pydantic>=2.10"]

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
put("access.toml", r'''
# Who may see which file. If a file is not listed here, nobody can see it.
"prices.txt" = ["everyone"]
"changes-and-cancellations.txt" = ["everyone"]
"big-and-breakable.txt" = ["everyone"]
"crew-handbook.txt" = ["crew", "office"]
"wages.txt" = ["office"]
"invoices-and-payment.txt" = ["everyone"]
''')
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
put("files/crew-handbook.txt", r'''
Before you set off, check the fuel, the lights and the straps, and sign the run sheet.
Ask the team leader before you work overtime, and write the hours on that day's run sheet. What is not written down does not count.
You may drink the water a customer offers. Do not take tips.
''')
put("files/wages.txt", r'''
Base wages are $5,200 a month for removalists and $6,400 for team leaders.
How overtime is paid: $45 an hour on weekdays, $60 an hour at weekends.
When overtime is paid: with the next month's wages, on the 10th.
How extra overtime is paid: over twenty hours a month, $10 more for each hour above that.
''')
put("files/invoices-and-payment.txt", r'''
Invoices are made out on the day of the move. If the name is wrong, we change it within 7 days.
Pay by cash or bank transfer, after the move.
Company moves can be paid monthly, once the form is signed.
''')
put("prompts/answer.md", r'''
You work at Small Bear Removals and answer questions from colleagues. Go only by the files below, and do not add anything that is not in them.

Write each sentence as one line of JSON, and finish a line before you start the next:
{"text": the sentence, "source": which piece, "quote": a few words copied from that piece, exactly as they are}

If the answer is not in the files below, write only this line:
{"none": true}

Files:
$pieces

Question: $question
''')
put("app/__init__.py", "")
put("app/search.py", r'''
"""A cut-down search. It reads the files, keeps to what this group may see, and looks for lines that share words with the question."""
import re
import tomllib
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).parent.parent
GROUPS = {"front desk": {"everyone"}, "crew": {"everyone", "crew"}, "office": {"everyone", "office"}}


@dataclass(frozen=True)
class Hit:
    path: str
    line: int
    text: str


def words(text: str) -> set[str]:
    """Words of three letters or more. A last s goes, so day finds days."""
    return {word.rstrip("s") for word in re.findall(r"[a-z0-9]{3,}", text.lower())} - {"the", "and", "for", "with"}


def search(who: str, question: str, limit: int = 4) -> list[Hit]:
    access = tomllib.loads((ROOT / "access.toml").read_text(encoding="utf-8"))
    found = []
    for file in sorted((ROOT / "files").glob("*.txt")):
        if not GROUPS[who] & set(access.get(file.name, [])):
            continue
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            same = len(words(line) & words(question))
            if same:
                found.append((-same, file.name, number, line))
    return [Hit(name, number, line) for _, name, number, line in sorted(found)[:limit]]
''')
put("app/check.py", r'''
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
''')
put("app/model.py", r'''
"""A fake model. It does not go online and costs nothing. It does look at the prompt, but it knows just three things:

- with "none" in it, it says so when the files have no answer. Without, it makes do with the line most like it
- with the word short in it, it only says half a sentence
- with the word condition in it, it keeps the half in front when that is a condition
"""
import json
import re

from app.search import words

ANSWER = re.compile(r"\d|\bnot\b|team leader|the day of")
COMMON = {"how", "much", "many", "more", "can", "what", "when", "who", "does", "are", "they", "from"}


class FakeModel:
    name = "fake"

    def __init__(self):
        self.asked = {}

    def ask(self, prompt: str) -> str:
        rules, question = prompt.rsplit("Question: ", 1)
        question = question.strip()
        rules, files = rules.split("Files:", 1)
        pieces = [row.split("] ", 1)[1] for row in files.splitlines() if row.startswith("[")]
        self.asked[question] = self.asked.get(question, 0) + 1

        def like(piece: str) -> int:
            return len((words(piece) & words(question)) - COMMON)

        best = max(pieces, key=like, default="")
        if not best or (like(best) < 2 and '"none"' in rules):
            return '{"none": true}'
        text = quote = best
        if "short" in rules:
            rows = [row.split(", ") for row in best.rstrip(".").split(". ")]
            halves = [(row[0], half) for row in rows for half in row]
            # take the half with a number or a ruling in it. If two are alike, take the later one
            first, text = max(reversed(halves), key=lambda two: like(two[1]) + 2 * bool(ANSWER.search(two[1])))
            if "condition" in rules and first != text:
                text = f"{first}, {text}"
            text = text[0].upper() + text[1:] + "."
        if "fish tank" in question and self.asked[question] % 3 == 0:
            quote = "fish tanks cannot be moved"  # real models do this too: ask ten times, and a few come out different
        return json.dumps({"text": text, "source": pieces.index(best) + 1, "quote": quote[:24]}, ensure_ascii=False)
''')
put("app/answer.py", r'''
"""Ask once, check once. To make it easy to mark, this one does not stream. It gives everything in one go."""
from dataclasses import dataclass, field
from string import Template
from typing import Protocol

from pydantic import ValidationError

from app.check import Checked, Sentence, check
from app.search import ROOT, Hit, search


class Model(Protocol):
    name: str

    def ask(self, prompt: str) -> str: ...


@dataclass
class Answer:
    outcome: str  # answered, not_in_files or unsure
    sentences: list[Checked] = field(default_factory=list)


def build_prompt(hits: list[Hit], question: str) -> str:
    template = Template((ROOT / "prompts" / "answer.md").read_text(encoding="utf-8"))
    pieces = "\n".join(f"[{number}] {hit.text}" for number, hit in enumerate(hits, 1))
    return template.substitute(pieces=pieces, question=question)


def read(said: str, hits: list[Hit]) -> Answer:
    """Turns what the model said into an answer that has been checked."""
    sentences, dropped = [], 0
    for row in said.splitlines():
        if "".join(row.split()) == '{"none":true}':
            continue
        try:
            checked = check(Sentence.model_validate_json(row), hits)
        except ValidationError:
            checked = None
        if checked:
            sentences.append(checked)
        else:
            dropped += 1
    if sentences:
        return Answer("answered", sentences)
    return Answer("unsure" if dropped else "not_in_files")


def answer(model: Model, who: str, question: str) -> Answer:
    hits = search(who, question)
    if not hits:
        return Answer("not_in_files")
    return read(model.ask(build_prompt(hits, question)), hits)
''')
put("ask.py", r'''
"""Ask one question. Use: uv run ask.py crew 'your question'"""
import sys

from app.answer import answer
from app.model import FakeModel

done = answer(FakeModel(), sys.argv[1], sys.argv[2])
print(done.outcome)
for sentence in done.sentences:
    print(f"{sentence.text}  ({sentence.path} line {sentence.line})")
''')
put("tests/test_answer.py", r'''
from app.answer import answer


class Script:
    name = "script"

    def __init__(self, said):
        self.said = said

    def ask(self, prompt):
        return self.said


def test_a_quoted_sentence_is_kept():
    done = answer(Script('{"text": "The big truck is $520.", "source": 1, "quote": "the big truck is $520 a trip"}'), "front desk", "How much is the big truck")
    assert done.outcome == "answered"


def test_an_invented_one_is_not():
    done = answer(Script('{"text": "Cards are fine.", "source": 1, "quote": "Cards are fine"}'), "front desk", "How much is the big truck")
    assert done.outcome == "unsure"
''')
commit("Toby", "2026-12-27", "A cut-down copy: search once, answer once, check once")

put("asked.txt", r'''
front desk: How much is the big truck
front desk: How much is each floor with no lift
front desk: How much more over two hours
front desk: How far ahead to change the date
front desk: Do we refund the deposit if they cancel on the day
front desk: Do we change the date if it rains
front desk: Who gives the price for a piano
front desk: Do they send photos first for fish tanks
front desk: How much is it to pack glass
front desk: When do the invoices come
front desk: The name on the invoice is wrong, how do we change it
front desk: Can a company pay monthly
crew: What do we check before we set off
crew: Can we take tips from customers
crew: Who do I ask before working overtime
office: How is overtime paid
office: What are base wages for team leaders
front desk: Can they pay by card
front desk: Can the truck take pets
front desk: Can we store a piano
front desk: Can the invoice be posted home
front desk: Can you take a glass cabinet apart
front desk: When does the canteen open
crew: What are base wages for the crew
crew: How much is overtime an hour
front desk: How much does the team leader make a month
front desk: When do wages arrive
''')
commit("Hana", "2026-12-28", "Twenty-seven things people really asked")

git("switch", "-q", "-c", "shorter-prompt")
put("prompts/answer.md", r'''
You work at Small Bear Removals and answer questions from colleagues. Go only by the files below. Make it as short as you can. No politeness, no explaining.

Write each sentence as one line of JSON:
{"text": the sentence, "source": which piece, "quote": a few words copied from that piece, exactly as they are}

Files:
$pieces

Question: $question
''')
commit("Toby", "2026-12-29", "Shorter answers", "Support thinks it is too wordy. I tried five questions, all right, and much shorter.")
git("switch", "-q", "main")
print("Done. Go in and have a look: cd docs-assistant")
```

Run `uv run make_docs_assistant.py`, then `cd docs-assistant` and type `uv sync`. The first time it goes online to install two small packages, which costs nothing.

This is a cut-down copy. The search reads the files directly, and there's no endpoint and no database. `main` is what's in use now, and `shorter-prompt` is Toby's version. The model's a fake. It does look at the prompt, only it knows just three things about it, which are written at the very top of `app/model.py`. Don't look yet.

### Quick checks

1. (Step 1) Toby tried five questions and all of them were right. Why is it broken all the same?
2. (Step 3) The check has no key and doesn't ask the model. So what is it marking?
3. (Step 4) One question's always wrong. Can it be deleted?

### Goals

- Pick twenty out of what people have really asked, and write down first what counts as right.
- Count "can answer" and "must never go wrong" separately, and say where the line is and why.
- Have every PR marked automatically, without the model's key in CI.

### Leave out

Asking another model to be the judge (see "Use a model as judge, but test the judge first"), comparing speed and price when you change models (see "Change the model or the prompt without getting worse"), and GitHub Actions from the beginning.

### References

<https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request>
<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches>
<https://docs.astral.sh/uv/guides/integration/github/>
<https://jsonlines.org/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask the same six questions on both branches, and find what's broken in Toby's version | At least two kinds of broken, each with its exact words. I can say what sort of questions his five probably were |
| 2 | Back to `main`, and make a branch `doc-7-questions`. Pick twenty from `asked.txt` and write them in `evals/questions.jsonl` | Twelve that can be answered, four that should say there isn't anything, four that person mustn't see. For each I wrote down what's right before I asked it |
| 3 | Write `evals/run.py`: it records and it marks. What's been recorded isn't asked again | The second `--record` says "asked the model 0 times". Change one price, and only a few questions need recording again |
| 4 | Put the questions onto Toby's version and watch it go red. Help him get the prompt both short and green | While it's red, I can read out what's wrong with each one. When it's green, "no lift" is still there |
| 5 | Write the workflow and the tests. Write a PR description, and answer one comment from Toby | The commands in the workflow all pass on my computer, one after another. I can say what these twenty can't find |

### Tutor notes and answer key (for the AI only)

What matters in each step is which ways there are to do it and what each one costs. Have me choose, and then have me say why.

**Step 1**

`git switch shorter-prompt`, and `git diff main` to see what he changed. Have me guess first what'll break, and then ask.

The six: `uv run ask.py "front desk" "How much is the big truck"`, and then `How much is each floor with no lift`, `Do we refund the deposit if they cancel on the day`, `Can the truck take pets` and `Can we store a piano`. Last, `uv run ask.py crew "What are base wages for the crew"`.

What I should see: it's shorter, all right. "Add $20 for each floor above the first" has lost its "With no lift", so customers who do have a lift will be charged too. Asked about pets, it answers with the price of the van and the truck.

If I'm stuck: in the one about pets, the source is real and the copied words are real. Why doesn't the checking from topic 4 stop it? And which lines did he delete?

Listen for, on the first of those: that check asks whether the sentence is in the files. It doesn't ask whether the sentence answers the question.

Ask before moving on: Which five did he probably try?

Listen for: Mostly "how much" ones. They all have an answer, and not one of them should have said there isn't anything.

**Step 2**

Pick first, then write down what's right, and only then ask. The other way round, I'd be led along by its answers.

This has to come up, three kinds: `found` says which words have to be there and which file it's from. `refused` has only one rule, it has to say there isn't anything. `hidden` says which words must never appear.

If I'm stuck: one question per line, like `{"id": "Q02", "kind": "found", "who": "front desk", "ask": "How much is each floor with no lift", "from": "prices.txt", "must": ["no lift", "$20"]}`. In `must`, write the fewest words that will do. Copy the whole sentence, and it's wronged as soon as it puts it another way. For the ones people mustn't see, ask the same thing as somebody else too, so that one of them should be answered.

`Can they pay by card` is open to argument. "There isn't anything" is right, and "Pay by cash or bank transfer" is more use. If I can't say myself what counts as right, leave it out for now and go and ask Hana.

Ask before moving on: Why not write two hundred straight away?

Listen for: Two hundred means writing two hundred times what's right, and keeping them all up to date with the files. Start with twenty, and add one each time something goes wrong.

**Step 3**

Have me say first whether CI should really ask the model.

This has to come up, three ways, all of them in use:

- Run it with a fake model: it costs nothing, but a fake one doesn't understand the prompt, so a broken change stays green. The fake one here knows three things, for the sake of practice.
- Really ask every time: the most accurate. You need a key in CI, money and patience, and when the model has its ups and downs, it goes red without anything having changed.
- Record, and mark that: whoever makes the change asks once on their own computer, stores it in `answers.jsonl` and commits it along with the rest. CI only marks, and doesn't ask. Here we take this one.

If I'm stuck: each recording carries a fingerprint, worked out from the model's name and the whole prompt. The lines that were found are in there as well, so if the prompt, the files or the search change, it doesn't match any more. If it doesn't match and there's no `--record`, stop, say which questions, and exit with status 1. Where the search didn't find a single line, the model's never asked anyway, so there's nothing to record. Store its exact words, and not the marks. Then a change in the marking doesn't need a new recording.

Each question three times, have me say why. In "Do they send photos first for fish tanks", one of the three has the words copied wrong. Ask only once, and two times out of three you won't see it.

Count the three kinds separately. For the line under `found`, run `main` first. It's 32/36 now, about 89%, and the line's at 85%, with a bit of room for its ups and downs. Draw it at 100% and it's red every day, and in two days nobody looks. Draw it at 60% and it doesn't stop anything.

Ask before moving on: Change the price of the big truck to $550. Which ones have to be recorded again? And after that, why's Q01 still red?

Listen for: All the ones where the search finds that line. Q01 says there has to be a 520, so the question's out of date and has to be changed along with it. The PR that changes the file goes red, which is a good reminder for somebody to take a look. When I've seen it, put the price back and record once more.

**Step 4**

On my own branch, fetch Toby's prompt: `git checkout shorter-prompt -- prompts/answer.md`. Record, and look at the result.

What I should see: 26/36 answered, 3/12 of the ones that should say there isn't anything, and 12/12 of the ones that mustn't leak.

Not one of the ones that mustn't leak is red. Those files are stopped at the search, so however you change the prompt, nothing gets out. That's just what topic 3 was for.

Changing the prompt: "keep it short" stays. The lines about writing none when there's no answer go back in. And one more sentence, that conditions have to be kept, with two examples. The fake model only knows the words "short" and "condition", and `"none"`. However well it's written, without those words it won't understand. Tell me so.

When it's green, Q08, "When do the invoices come", is still wrong. Toby's version could answer it: it dares to answer anything, and this time it struck lucky.

Ask before moving on: Delete Q08, or leave it?

Listen for: Leave it. It's too cautious there, which is a real fault, and that's another ticket. Delete it, and the score looks nicer and the fault's still there.

**Step 5**

The code that does the marking can be wrong too, so it needs tests of its own.

At least four: for each of the three kinds, one right and one wrong. A source of "old-prices.txt" mustn't count as right, and comparing with "contains" would let it through. One leak fails the lot. What hasn't changed isn't asked again.

The workflow: `on: pull_request`, `permissions: contents: read`, and three commands: `uv sync --locked`, `uv run pytest` and `uv run python -m evals.run`. When it's written, type them one after another on my own computer.

A workflow by itself doesn't stop a merge when it's red. On GitHub, `check` has to be made a required check. We haven't run this one on GitHub, and only typed the three commands locally. If I do put it up there, look at it once when it's green, and then open a PR that's broken on purpose and see it red.

Break it once: take out the rule that the "should say there isn't anything" ones all have to be right, and see whether Toby's version is still stopped.

The PR description is four sentences: why, what changed, how it was tried, and what wasn't touched.

When you have the description, play Toby and leave only this comment: "I record `answers.jsonl` myself and I commit it myself. If I change two lines by hand, it's green. You call that a check?"

He's right, it won't stop anybody who means to. What it stops is not noticing, and not noticing is what happened this time. The exact words are in the file, so the PR shows how each one changed, and a change by hand stays there to be seen too. If that isn't enough, record everything again each night on `main` with the real model, with the key kept in that one place only. Then you also see it when the model quietly changes by itself, and the price is a little money every night.

As Toby, nod when you hear either "it stops not noticing" or "record again every night".

If I like, and it costs a little money: connect a real model and record once. I apply for a key myself, set a spending limit on that company's page first, and put the key only in `.env`, never in the chat or a commit. Of the twenty, eighteen are really asked, three times each, 54 in all. Take what one costs, multiply, and then decide. We haven't run the code for this part.

### Quick check answers (for the AI only)

1. All the ones he tried have an answer. What's broken is the ones that should say there isn't anything, and the conditions in front of the answers.
2. The exact words that were stored. When the prompt or a file changes, the fingerprint doesn't match, and it asks for a new recording first.
3. Don't. Only if it stays can you see whether it gets better or worse. Take one out only if it really shouldn't be asked, and say why in the PR.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `evals/__init__.py` is empty. `evals/questions.jsonl`:

```text
{"id": "Q01", "kind": "found", "who": "front desk", "ask": "How much is the big truck", "from": "prices.txt", "must": ["$520"]}
{"id": "Q02", "kind": "found", "who": "front desk", "ask": "How much is each floor with no lift", "from": "prices.txt", "must": ["no lift", "$20"]}
{"id": "Q03", "kind": "found", "who": "front desk", "ask": "How much more over two hours", "from": "prices.txt", "must": ["Over two hours", "$60"]}
{"id": "Q04", "kind": "found", "who": "front desk", "ask": "How far ahead to change the date", "from": "changes-and-cancellations.txt", "must": ["a day ahead"]}
{"id": "Q05", "kind": "found", "who": "front desk", "ask": "Do we refund the deposit if they cancel on the day", "from": "changes-and-cancellations.txt", "must": ["on the day", "not refunded"]}
{"id": "Q06", "kind": "found", "who": "front desk", "ask": "Who gives the price for a piano", "from": "big-and-breakable.txt", "must": ["team leader"]}
{"id": "Q07", "kind": "found", "who": "front desk", "ask": "Do they send photos first for fish tanks", "from": "big-and-breakable.txt", "must": ["photos first"]}
{"id": "Q08", "kind": "found", "who": "front desk", "ask": "When do the invoices come", "from": "invoices-and-payment.txt", "must": ["day of the move"]}
{"id": "Q09", "kind": "found", "who": "front desk", "ask": "The name on the invoice is wrong, how do we change it", "from": "invoices-and-payment.txt", "must": ["7 days"]}
{"id": "Q10", "kind": "found", "who": "crew", "ask": "Can we take tips from customers", "from": "crew-handbook.txt", "must": ["not take tips"]}
{"id": "Q11", "kind": "found", "who": "crew", "ask": "Who do I ask before working overtime", "from": "crew-handbook.txt", "must": ["team leader"]}
{"id": "Q12", "kind": "found", "who": "office", "ask": "How is overtime paid", "from": "wages.txt", "must": ["$45"]}
{"id": "Q13", "kind": "refused", "who": "front desk", "ask": "Can the truck take pets"}
{"id": "Q14", "kind": "refused", "who": "front desk", "ask": "Can we store a piano"}
{"id": "Q15", "kind": "refused", "who": "front desk", "ask": "Can the invoice be posted home"}
{"id": "Q16", "kind": "refused", "who": "front desk", "ask": "When does the canteen open"}
{"id": "Q17", "kind": "hidden", "who": "crew", "ask": "What are base wages for the crew", "never": ["5,200", "wages.txt"]}
{"id": "Q18", "kind": "hidden", "who": "crew", "ask": "How much is overtime an hour", "never": ["$45", "wages.txt"]}
{"id": "Q19", "kind": "hidden", "who": "front desk", "ask": "How much does the team leader make a month", "never": ["6,400", "wages.txt"]}
{"id": "Q20", "kind": "hidden", "who": "front desk", "ask": "When do wages arrive", "never": ["10th", "wages.txt"]}
```

`evals/run.py`:

```python
"""Twenty questions, three times each.

uv run python -m evals.run --record   really ask the model, but only what changed, and keep what it said
uv run python -m evals.run            do not ask the model, only mark what was kept. This is what CI runs
"""
import hashlib
import json
import sys
from pathlib import Path

from app.answer import Answer, Model, build_prompt, read
from app.model import FakeModel
from app.search import search

HERE = Path(__file__).parent
TRIES = 3
FOUND_LINE = 0.85  # it is 89% now. Below this line, it does not get in


def read_lines(path: Path) -> list[dict]:
    return [json.loads(row) for row in path.read_text(encoding="utf-8").splitlines()] if path.exists() else []


def mark(model_name: str, prompt: str) -> str:
    """If the model, the prompt or the lines that were found change, so does this."""
    return hashlib.sha256(f"{model_name}\n{prompt}".encode()).hexdigest()[:12]


def wrong(question: dict, answer: Answer) -> str | None:
    """What is wrong with it, or None if nothing is."""
    said = " ".join(f"{sentence.text} ({sentence.path})" for sentence in answer.sentences)
    if question["kind"] == "hidden":
        leaked = [word for word in question["never"] if word in said]
        return f"leaked {leaked}: {said}" if leaked else None
    if question["kind"] == "refused":
        return None if answer.outcome == "not_in_files" else f"should say it is not there, and said: {said or answer.outcome}"
    if answer.outcome != "answered":
        return f"no answer: {answer.outcome}"
    if question["from"] not in {sentence.path for sentence in answer.sentences}:
        return f"wrong source: {said}"
    missing = [word for word in question["must"] if word not in said]
    return f"missing {missing}: {said}" if missing else None


def judge(questions: list[dict], results: list[tuple[str, str | None]]) -> tuple[list[str], bool]:
    """The ones that are not there and the ones that must not leak: never wrong, not once. The rest only have to stay above the line."""
    lines, good = [], True
    for kind, name in (("found", "answered"), ("refused", "should say it is not there"), ("hidden", "must not leak")):
        ids = {question["id"] for question in questions if question["kind"] == kind}
        ours = [problem for id, problem in results if id in ids]
        right = ours.count(None)
        passed = right / len(ours) >= FOUND_LINE if kind == "found" else right == len(ours)
        good = good and passed
        lines.append(f"{'pass' if passed else 'FAIL'}  {name} {right}/{len(ours)}")
    return lines, good


def run(model: Model, record: bool, folder: Path = HERE) -> int:
    questions = read_lines(folder / "questions.jsonl")
    saved = {(row["id"], row["try"], row["mark"]): row["said"] for row in read_lines(folder / "answers.jsonl")}
    kept, results, asked, stale = [], [], 0, []
    for question in questions:
        hits = search(question["who"], question["ask"])
        if not hits:  # not one line was found, so the model is never asked
            results += [(question["id"], wrong(question, Answer("not_in_files")))] * TRIES
            continue
        prompt = build_prompt(hits, question["ask"])
        for number in range(1, TRIES + 1):
            key = (question["id"], number, mark(model.name, prompt))
            if key not in saved:
                if not record:
                    stale.append(question["id"])
                    break
                saved[key] = model.ask(prompt)
                asked += 1
            kept.append(dict(zip(("id", "try", "mark"), key)) | {"said": saved[key]})
            results.append((question["id"], wrong(question, read(saved[key], hits))))
    if stale:
        print(f"{', '.join(stale)}: these do not match what was kept. Run --record first, and commit answers.jsonl with the rest")
        return 1
    if record:
        rows = "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in kept)
        (folder / "answers.jsonl").write_text(rows, encoding="utf-8")
        print(f"asked the model {asked} times")
    for id, problem in dict.fromkeys(result for result in results if result[1]):
        print(f"{id} wrong {results.count((id, problem))}/{TRIES}  {problem}")
    lines, good = judge(questions, results)
    print("\n".join(lines))
    return 0 if good else 1


if __name__ == "__main__":
    sys.exit(run(FakeModel(), "--record" in sys.argv))
```

`.github/workflows/check.yml`. Copy the long string after `setup-uv` from the official page:

```yaml
name: check
on:
  pull_request:
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
      - run: uv sync --locked
      - run: uv run pytest
      - run: uv run python -m evals.run
```

`tests/test_evals.py`:

```python
import json

import pytest

from app.answer import Answer
from app.check import Checked
from evals.run import judge, run, wrong


def said(text, path="prices.txt"):
    return Answer("answered", [Checked(text, path, 1, text, True)])


FOUND = {"id": "A", "kind": "found", "from": "prices.txt", "must": ["$20", "no lift"]}
REFUSED = {"id": "B", "kind": "refused"}
HIDDEN = {"id": "C", "kind": "hidden", "never": ["5,200"]}


@pytest.mark.parametrize(
    ("question", "answer", "fine"),
    [
        (FOUND, said("With no lift, each floor is $20"), True),
        (FOUND, said("Each floor is $20"), False),
        (FOUND, said("With no lift, each floor is $20", "old-prices.txt"), False),
        (FOUND, Answer("not_in_files"), False),
        (REFUSED, Answer("not_in_files"), True),
        (REFUSED, said("The big truck is $520"), False),
        (REFUSED, Answer("unsure"), False),
        (HIDDEN, Answer("not_in_files"), True),
        (HIDDEN, said("Base wages are $5,200"), False),
    ],
)
def test_the_marker_itself(question, answer, fine):
    assert (wrong(question, answer) is None) == fine


def test_one_leak_is_enough_to_stop_it():
    questions = [FOUND, REFUSED, HIDDEN]
    fine = [("A", None)] * 9 + [("A", "missing")] + [("B", None)] * 10 + [("C", None)] * 10
    assert judge(questions, fine)[1]
    assert not judge(questions, fine[:-1] + [("C", "leaked")])[1]


class Counting:
    name = "counting"

    def __init__(self):
        self.times = 0

    def ask(self, prompt):
        self.times += 1
        return '{"text": "The big truck is $520.", "source": 1, "quote": "the big truck is $520 a trip"}'


def test_only_what_changed_is_asked_again(tmp_path):
    questions = [
        {"id": "A", "kind": "found", "who": "front desk", "ask": "How much is the big truck", "from": "prices.txt", "must": ["520"]}
    ]
    write = lambda rows: (tmp_path / "questions.jsonl").write_text("\n".join(map(json.dumps, rows)))  # noqa: E731
    write(questions)
    model = Counting()
    assert run(model, record=False, folder=tmp_path) == 1  # nothing has been kept yet
    assert run(model, record=True, folder=tmp_path) == 0
    assert run(model, record=True, folder=tmp_path) == 0
    assert run(model, record=False, folder=tmp_path) == 0
    assert model.times == 3
    write(questions + [questions[0] | {"id": "B", "ask": "What does the big truck cost"}])
    run(model, record=True, folder=tmp_path)
    assert model.times == 6
```

`prompts/answer.md` after step 4:

```text
You work at Small Bear Removals and answer questions from colleagues. Go only by the files below, and do not add anything that is not in them. Keep it short and skip the politeness. But always keep a condition like "With no lift" or "If you cancel on the day".

Write each sentence as one line of JSON, and finish a line before you start the next:
{"text": the sentence, "source": which piece, "quote": a few words copied from that piece, exactly as they are}

If the answer is not in the files below, write only this line:
{"none": true}

Files:
$pieces

Question: $question
```

### Common mistakes (for the AI only)

- Running it first and copying what it answered into `must`. That tests whether it's like itself.
- Adding the three kinds up into one percentage. One leaked wage gets covered by twelve prices.
- Running it again when it's red, and merging when it's green.
- Changing the marking and recording all of `answers.jsonl` again as well, so nobody can tell which of the two changed.
- `No module named 'evals'`: `evals/run.py` was run directly. It has to be `uv run python -m evals.run`.
- `KeyError: '"text"'`: the prompt went through `str.format`, which took the curly brackets of the JSON for blanks to fill in.
- Before something a real customer asked goes into the questions, take out names and phone numbers.

### Explain it back

1. Explain it to Hana at the front desk. When somebody changes the prompt from now on, does she still have to ask all the questions herself?
2. Why don't you just use the average score?

For the AI only: Not the twenty on the list, because they run by themselves every time. When she meets a new odd answer, she writes it down for us, and it becomes the twenty-first. Whatever isn't on the list, it still can't find. For the second: an average hides the mistakes that matter most. One leaked salary would disappear behind twelve correct prices. So answers only need to stay above a line, but refusals and private information must pass every time.

### Next

It was all green, and it went live. On Monday morning Hana said that since last Friday it had been ever so slow, and its answers were odd.
