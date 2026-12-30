---
name: Keep every version of a prompt, so you can go back
line: Sixteen letters promised a full refund. Which version said so? Nobody knows.
need: Can write a little Python, and have used Git commits and log
time: 60 min
out: Every reply records the version it came from. One number takes you back, and you’ve gone back once already
checked: 2026-12-31
---
## Explanation

There’s a stall at the weekend market that sells chilli oil. The recipe’s stuck up on the inside of the van. Sichuan pepper, 30 grams. That’s crossed out, and it says 40. That’s crossed out too, and it says 35. Next to it, very small: a touch less.

On Thursday a regular comes round with a jar. This one’s bitter.

Mei looks up at the recipe. What it says there is today’s.

### Changing the only copy

When you’ve just written a prompt, it’s some text in the middle of the code. If you want to change it, you change it there. A bit warmer, a bit shorter, add a title. None of it’s any trouble.

Then a guest turns up holding a letter, and the letter promises a full refund. It was written last week. What did the prompt say then? You can look in Git, and find out who changed it each time and when. But when it was committed isn’t when it was used. There was a release in between, and if there are several machines, they may not all have changed over together.

The letter doesn’t say which version it was written from. So all you can do is guess.

### Put a label on the jar

The cure isn’t clever. Stop crossing things out. Each time the recipe changes, write a new one and give it a number. On every jar of oil, stick the number it was made from.

```python
jars = [("Monday", "recipe 2", "good"), ("Tuesday", "recipe 2", "good"), ("Wednesday", "recipe 3", "bitter"), ("Thursday", "recipe 2", "good"), ("Thursday", "recipe 3", "bitter")]

by_day, by_recipe = {}, {}
for day, recipe, taste in jars:
    by_day.setdefault(day, []).append(taste)
    by_recipe.setdefault(recipe, []).append(taste)
print("Thursday", by_day["Thursday"])
print("recipe 3", by_recipe["recipe 3"])
```

It prints:

```text
Thursday ['good', 'bitter']
recipe 3 ['bitter', 'bitter']
```

Go by the day, and Thursday’s got a good one and a bitter one. It looks like luck. Go by the recipe, and it couldn’t be plainer.

So in the record of every reply, write a number like `reply@3`, and after it a short fingerprint. The number’s for people to say out loud. The fingerprint’s worked out from the text itself. If somebody quietly changes a comma, the number’s the same but the fingerprint isn’t, and you can see it.

It isn’t only the text that goes with a number. Which model it’s for, and whether a sentence or some JSON comes back, belong on the same sheet. Change the model, and it’ll taste different even if you haven’t touched a word.

### Once it’s been used, it’s finished

Recipe 3 has been sold. Then let it stay the way it is for good, bitter and all. If you want to change something, write number 4.

Otherwise there’s a 3 on the jar, you go and look at number 3, and what you see there has been put right since. You’ll never work out why it was bitter.

### Where does the number live?

“Which one are we using now?” is a sentence of its own. Wherever you keep it, there’s something to put up with:

| Kept | What’s good | What it costs |
|---|---|---|
| With the code, in Git | A change has to pass the checks, and somebody’s read it | Going back takes a release as well, and a wait of some minutes |
| In a file of its own, or in a database | Change a number, and it’s done in seconds | It’s no good if anybody can change it. Decide who may, and keep a record of who did |
| On a platform made for it, such as Langfuse, or Prompt management in Bedrock | People who don’t write code can write them and compare them | One more thing to look after. What if it’s down? And it’s easier to go round the checks |

A common compromise is to keep the recipes in Git and the number somewhere else. Writing a new one ought to be slow and careful. Going back ought to be quick.

### Sell it to one in ten first

Number 4 is written. You’ve tasted it, and it’s passed the test questions. All the same, give it to ten people out of the next hundred.

Choose them so that they stay chosen. If the same person gets number 4 today and number 2 again tomorrow, they’ll think there’s something wrong with their tongue. So work it out from their customer number. Whichever side that puts them on, they stay on it.

In a small shop, one in ten may be one person a day, and after a week you still can’t tell anything. Then give it to half of them. Or just taste it a few more times yourself, change over, and keep a close eye on it.

### You haven’t gone back until you’ve gone back

This is the one that gets forgotten. Recipe 3 came with a new kind of jar, and the funnel was changed to fit. The day you have to go back to number 2, you find that the old jars don’t go under the new funnel.

It happens with code. Number 3 sends back JSON, and the few lines that read it were changed along with it. Go back to number 2, and what comes is a sentence. The program falls over on the spot, on the one day when there’s no time for it.

So go back once when there’s no hurry. See whether it stays on its feet, and then change over again.

Afterwards Mei put all the recipes together in a folder. The one at the very front said Sichuan pepper, 30 grams, in her mother-in-law’s handwriting.

She made a jar of it. It was the best of the lot.

## Topic · Keep every version of a prompt, so you can go back

### Before we start

1. Where do you keep your prompts now? Who can change them?
2. What day were they last changed? Can you find out?
3. Are you on a Mac or Windows?

### Starting code

Creekside Inn has an assistant that answers letters. The inn, the guests and the letters are all made up. Priya at the front desk opened this ticket:

```text
INN-19  Some letters have promised refunds

Two guests came in today with letters saying we would give them a full refund.
We have never told it that it could promise refunds.
Marcus has changed the prompt a few times. Only small things, he says.

Done when:
- we can say which change it started with, and how many letters there are
- from now on, we can find out which version any letter came from
- if a change goes wrong, we can go back within a minute, and have really done it once
```

First type `git --version`. Any version number will do. Then type `python3 --version`, which has to be 3.12 or newer. On Windows, write `python` here and everywhere below. If it isn't there, install it from [the official page](https://www.python.org/downloads/). Nothing else has to be installed. It doesn't go online and costs nothing.

Have me make a new empty folder wherever I keep my practice, make `make_inn.py` in it, paste this in, read through what it does, and then run it. If there's already a `prompt-versions`, it stops and touches nothing:

```python
"""Makes the letter assistant of Creekside Inn, with three commits and a log. The inn, the guests and the letters are made up."""
import json
import os
import subprocess
from datetime import datetime, timedelta
from pathlib import Path

here = Path("prompt-versions")
if here.exists():
    raise SystemExit("There is already a prompt-versions folder. Run this somewhere else")
here.mkdir()

MODEL = r'''
"""A fake model: it does not go online and costs nothing. It really does what the prompt says, but only understands a few sentences."""
import json


def ask(prompt: str) -> str:
    letter = prompt.split("The guest says: ")[1]
    if "refund" not in letter:
        body = "Thank you, we will have everything ready."
    elif "Never promise a refund" in prompt:
        body = "The manager has to look at refunds. I have passed your letter on."
    else:
        body = "No problem, you will get a full refund!"
    if "JSON" in prompt:
        return json.dumps({"title": "A letter from Creekside Inn", "body": body}, ensure_ascii=False)
    return body
'''

APP = r'''
import json
import sys
from datetime import datetime

from model import ask

PROMPT = """@@"""


def reply(guest: str, letter: str) -> str:
    said = ask(PROMPT.format(letter=letter))
    #
    row = {"at": datetime.now().isoformat(timespec="minutes"), "guest": guest, "answer": answer}
    with open("log.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return answer


if __name__ == "__main__":
    print(reply(sys.argv[1], sys.argv[2]))
'''
PLAIN = "answer = said"
TITLE = "letter_back = json.loads(said)\n    answer = letter_back['title'] + '\\n' + letter_back['body']"
V1 = "You answer letters from guests for Creekside Inn.\nBe polite.\nNever promise a refund. The manager has to approve refunds.\nThe guest says: {letter}"
V2 = "You answer letters from guests for Creekside Inn.\nBe polite, in two sentences at most.\nNever promise a refund. The manager has to approve refunds.\nThe guest says: {letter}"
V3 = "You answer letters from guests for Creekside Inn.\nBe warm and keep the guest happy, in two sentences at most.\nAnswer in JSON: {{\"title\": the title, \"body\": the letter}}\nThe guest says: {letter}"


def git(*args, **env):
    subprocess.run(["git", *args], cwd=here, env={**os.environ, **env}, check=True)


def put(name, text):
    (here / name).write_text(text.lstrip("\n"), encoding="utf-8", newline="\n")


def commit(who, at, message):
    git("add", "-A")
    env = {f"GIT_{role}_{key}": value for role in ("AUTHOR", "COMMITTER") for key, value in (("NAME", who), ("EMAIL", "inn@example.com"), ("DATE", at))}
    git("commit", "-q", "-m", message, **env)


git("init", "-q", "-b", "main")
for key, value in (("user.name", "Me"), ("user.email", "practice@example.com"), ("commit.gpgsign", "false"), ("core.autocrlf", "false")):
    git("config", key, value)
put("model.py", MODEL)
put(".gitignore", "__pycache__/\nlog.jsonl\n")
for prompt, read, who, at, message in (
    (V1, PLAIN, "Priya", "2026-12-14T10:05:00+11:00", "The letter assistant"),
    (V2, PLAIN, "Marcus", "2026-12-18T11:30:00+11:00", "Keep it shorter"),
    (V3, TITLE, "Marcus", "2026-12-22T14:10:00+11:00", "Warmer, and add a title"),
):
    put("app.py", APP.replace("@@", prompt).replace("#", read))
    commit(who, at, message)

rows = []
for n in range(140):  # two weeks, ten letters a day
    at = datetime(2026, 12, 15, 8, 20) + timedelta(days=n // 10, minutes=n % 10 * 61)
    refund, new = n % 4 == 1, at >= datetime(2026, 12, 22, 15, 0)
    body = ("No problem, you will get a full refund!" if new else "The manager has to look at refunds. I have passed your letter on.") if refund else "Thank you, we will have everything ready."
    answer = "A letter from Creekside Inn\n" + body if new else body
    rows.append({"at": at.isoformat(timespec="minutes"), "guest": f"g{n * 7 % 90:02}", "answer": answer})
put("log.jsonl", "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows))
print("Done. Go in and have a look: cd prompt-versions")
```

Run `python3 make_inn.py`, then `cd prompt-versions`. In there are three commits and a `log.jsonl` covering two weeks. The model's a fake. It really does what the prompt says, but it only knows a few sentences, so don't look at `model.py` yet.

### Quick checks

1. (Step 1) Marcus committed at 14:10. Can we say that the letters after 14:10 were written by the new version?
2. (Step 2) Number 3 turned out badly. Can I just put it right in number 3?
3. (Step 3) Why does the program fall over when all I did was change the number back to 2?

### Goals

- Every answer carries the number and the fingerprint of its prompt.
- What's been released doesn't change, and I only write the next one. Going back means changing one number.
- Give it to some people first, and keep each person on the same side.

### Leave out

How to come up with test questions (see "Collect test cases before changing a prompt"), how to know it hasn't got worse (see "Change the model or the prompt without getting worse"), and how to set up a platform.

### References

<https://langfuse.com/docs/prompt-management/features/prompt-version-control>
<https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management.html>
<https://mlflow.org/docs/latest/genai/prompt-registry/>
<https://docs.python.org/3/library/tomllib.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look through the records and `git log -p app.py`. Find which letter it started with, and which sentence went missing | 16 letters in all, the first on 22 December at 15:27. I can read out the sentence that's gone |
| 2 | Move the three prompts into `prompts/reply/1.toml`, `2` and `3`. Write `prompts.py`. Add the number and the fingerprint to the record | I ask one thing, and the record says `reply@3` |
| 3 | Change `live.json` and go back to number 2 | The first time, the program falls over. Once that's mended, 1, 2 and 3 all stay on their feet |
| 4 | Write number 4 and give it to one in ten first. Write `report.py` to count by number | I know how many out of 100 got number 4, and the same person gets the same one each time. Refunds promised: 0 |
| 5 | Write tests that lock what's been released. Answer one comment from Marcus | If I quietly change one word in number 2, a test goes red. If I change the number back to 3, one goes red as well |

### Tutor notes and answer key (for the AI only)

**Step 1**

Count first, then look. When the counting shows which letter it started with, find out who changed what that day.

If I'm stuck: count the lines with "full refund" in `answer`. Count before running `app.py`, because each run adds a line to `log.jsonl`. Then `git log --format='%ad %an %s' --date=iso`. In `git log -p app.py`, the lines with a minus sign are the ones that went.

What I should see: committed at 14:10, and the first one at 15:27. What went was "Never promise a refund. The manager has to approve refunds". The commit message only says "warmer, and add a title". It doesn't mention that this sentence went.

Ask before moving on: Which version wrote the letters between 14:10 and 15:27?

Listen for: I can't be sure. It depends on when it was released. Here we happen to be able to tell, because the new ones start with the title "A letter from Creekside Inn". We may not be so lucky next time.

What to do about those 16 guests isn't for whoever writes the code to decide. Give Priya the list.

**Step 2**

First have me say what belongs in a version besides the text. At the very least, what comes back, `text` or `json`. In a real project, also which model, and the temperature.

If I'm stuck: see the old ones with `git show HEAD~1:app.py`, and `HEAD~2` is the first. In TOML, three single quotes go round a big piece of text, and the double quotes inside can stay. For the fingerprint, take `sha256` of the whole file and keep the first 8 characters. Before filling in `{letter}`, compare what it needs with what it was given, and if something's missing, say which version it's missing from.

Start `live.json` as `{"reply": {"live": 3}}`, the same as now, so that nothing changes yet.

Ask before moving on: Why move them first, and not put number 3 right while we're at it?

Listen for: One thing at a time. After moving, not a word of the replies should be different, and if it is, I've moved something wrongly. Besides, number 3 has already written dozens of letters, and has to stay as it was.

**Step 3**

What the front desk wants most now is no more promises of refunds. Go back first, and mend it afterwards without hurrying.

If I'm stuck: change the 3 to a 2 and run `python3 app.py g01 "I'd like a refund for the weekend room"`.

What I should see: `JSONDecodeError`. What comes back from number 2 is a sentence, and the lines that read it only know JSON.

To mend it: each version says what it gives back, and the reading part can take both.

Ask before moving on: For how long do we have to be able to take the old ones?

Listen for: At least the one or two we might go back to. Keeping them all is fine too, and the price is that the reading part gets longer and longer. Set a time, for instance that one nobody has used for three months isn't supported any more, and write it down.

**Step 4**

Number 4 is number 3 with that sentence put back. When it's written, ask it about a refund yourself before giving it to anybody.

If I'm stuck: `live.json` becomes `{"reply": {"live": 2, "try": 4, "percent": 10}}`. Take `sha256` of the guest's number, divide by 100 and keep the remainder. Under 10 gets number 4. Don't use `random`, and don't use Python's own `hash()`, which is different every time the program starts. Write `try_many.py` to play a hundred guests.

What I should see: 7 out of a hundred get number 4. It won't be exactly 10. The more people there are, the closer it gets to one in ten.

Ask before moving on: Seven letters, and 0 refunds promised. Is that enough to say number 4 is all right?

Listen for: No. Only a few of them asked about a refund. Something that mustn't go wrong has to be asked about specially first, with a set of test questions. Giving it to one in ten is for finding what we didn't think of.

**Step 5**

"Everybody remember not to change the old ones." Nobody will.

If I'm stuck: `lock.json` keeps the fingerprint of each version. `python3 prompts.py lock` only adds new ones, and refuses if an old one has changed. The tests: every version fits today's code. What's locked hasn't changed. Neither of the two in use promises a refund. If something isn't filled in, it says which version. The same guest stays on the same side.

Break it twice. Change "two sentences" in number 2 to "three sentences". Change `live` to 3. See it red each time, then put it back.

Play Marcus and leave only this comment: "So now I have to write a number 5 to fix a typo? Put the prompt in a database. I change it on a web page and it's live at once. Much easier."

He's half right. It really is quick, and for a typo this really is a nuisance. But those 16 letters came from "live at once". What we can agree on: a new version still goes through the checks, and the number's kept outside, so that he can go back by himself. If it does move to a database or a platform, three things have to come along. Old ones can't be changed. You can find out who changed what. The test questions are run before a release.

As Marcus, nod when you hear "you can go back yourself", or those three things.

Mention this too: if replies are cached, the number has to be part of the cache key. Otherwise we've gone back, and guests are still seeing what number 3 wrote.

### Quick check answers (for the AI only)

1. No. A commit isn't a release. There's some time in between, and the machines may not change over together.
2. No. There are letters written from it already. If I change it, nobody can trace them. Write number 4.
3. Number 3 sends back JSON, and the code that reads it was changed to match. Number 2 sends back a sentence, and it can't read that.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `prompts/reply/1.toml`:

```toml
gives = "text"
text = '''
You answer letters from guests for Creekside Inn.
Be polite.
Never promise a refund. The manager has to approve refunds.
The guest says: {letter}
'''
```

`prompts/reply/2.toml`:

```toml
gives = "text"
text = '''
You answer letters from guests for Creekside Inn.
Be polite, in two sentences at most.
Never promise a refund. The manager has to approve refunds.
The guest says: {letter}
'''
```

`prompts/reply/3.toml`:

```toml
gives = "json"
text = '''
You answer letters from guests for Creekside Inn.
Be warm and keep the guest happy, in two sentences at most.
Answer in JSON: {{"title": the title, "body": the letter}}
The guest says: {letter}
'''
```

`prompts/reply/4.toml`:

```toml
gives = "json"
text = '''
You answer letters from guests for Creekside Inn.
Be warm and keep the guest happy, in two sentences at most.
Never promise a refund. The manager has to approve refunds.
Answer in JSON: {{"title": the title, "body": the letter}}
The guest says: {letter}
'''
```

`prompts.py`:

```python
"""Get one version of a prompt. Once a version is released it never changes. To change something, write the next one."""
import json
import sys
import tomllib
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path
from string import Formatter

HOME = Path(__file__).parent / "prompts"
LIVE, LOCK = HOME / "live.json", HOME / "lock.json"


@dataclass(frozen=True)
class Prompt:
    id: str  # reply@3, goes in the record
    mark: str  # the fingerprint of this version
    gives: str  # what comes back, text or json
    text: str

    def fill(self, **given: str) -> str:
        needs = {name for _, name, _, _ in Formatter().parse(self.text) if name}
        if needs != set(given):
            raise ValueError(f"{self.id} needs {sorted(needs)} and was given {sorted(given)}")
        return self.text.format(**given)


def load(name: str, version: int) -> Prompt:
    raw = (HOME / name / f"{version}.toml").read_text(encoding="utf-8")
    row = tomllib.loads(raw)
    return Prompt(f"{name}@{version}", sha256(raw.encode()).hexdigest()[:8], row["gives"], row["text"].strip())


def pick(name: str, who: str) -> Prompt:
    """Which version to use now. While some people are trying a new one, the same person always lands on the same side."""
    live = json.loads(LIVE.read_text(encoding="utf-8"))[name]
    seat = int(sha256(f"{name}:{who}".encode()).hexdigest(), 16) % 100
    return load(name, live["try"] if seat < live.get("percent", 0) else live["live"])


def every() -> list[Prompt]:
    return [load(file.parent.name, int(file.stem)) for file in sorted(HOME.glob("*/*.toml"))]


def lock() -> list[str]:
    """Write down the new versions. Refuse if one that is already written down has changed."""
    known = json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.exists() else {}
    changed = [prompt.id for prompt in every() if known.get(prompt.id, prompt.mark) != prompt.mark]
    if changed:
        raise SystemExit(f"Released versions cannot change: {changed}. Write the next one")
    LOCK.write_text(json.dumps({prompt.id: prompt.mark for prompt in every()}, indent=2) + "\n", encoding="utf-8")
    return sorted(prompt.id for prompt in every() if prompt.id not in known)


if __name__ == "__main__" and sys.argv[1:] == ["lock"]:
    print("newly locked", lock())
```

`app.py`:

```python
import json
import sys
from datetime import datetime

from model import ask
from prompts import Prompt, pick


def read(prompt: Prompt, said: str) -> str:
    """Each version says what it gives back. This can take both."""
    if prompt.gives == "json":
        back = json.loads(said)
        return back["title"] + "\n" + back["body"]
    return said


def reply(guest: str, letter: str) -> str:
    prompt = pick("reply", guest)
    answer = read(prompt, ask(prompt.fill(letter=letter)))
    row = {
        "at": datetime.now().isoformat(timespec="minutes"),
        "guest": guest,
        "prompt": prompt.id,
        "mark": prompt.mark,
        "answer": answer,
    }
    with open("log.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return answer


if __name__ == "__main__":
    print(reply(sys.argv[1], sys.argv[2]))
```

`report.py`:

```python
"""How many letters each version answered, and how many refunds it promised."""
import json
from collections import Counter
from pathlib import Path

sent, promised = Counter(), Counter()
for line in Path("log.jsonl").read_text(encoding="utf-8").splitlines():
    row = json.loads(line)
    name = row.get("prompt", "not recorded")
    sent[name] += 1
    promised[name] += "full refund" in row["answer"]
for name in sorted(sent):
    print(name, "answered", sent[name], "letters, refunds promised:", promised[name])
```

`try_many.py`:

```python
"""A hundred guests write one letter each. Half of them ask for a refund."""
from app import reply

for n in range(100):
    reply(f"new-{n}", "I would like a refund for the weekend room" if n % 2 else "Is there any parking?")
```

`test_prompts.py`. Run `python3 prompts.py lock` once first, then `python3 -m unittest`:

```python
import json
import unittest
from collections import Counter
from unittest.mock import patch

import prompts
from app import read
from model import ask


class Prompts(unittest.TestCase):
    def test_every_version_still_works_with_the_code_of_today(self):
        for prompt in prompts.every():
            with self.subTest(prompt.id):
                self.assertTrue(read(prompt, ask(prompt.fill(letter="When can we check in?"))))

    def test_a_released_version_never_changes(self):
        known = json.loads(prompts.LOCK.read_text(encoding="utf-8"))
        self.assertEqual({prompt.id: prompt.mark for prompt in prompts.every()}, known)

    def test_the_one_in_use_promises_no_money(self):
        live = json.loads(prompts.LIVE.read_text(encoding="utf-8"))["reply"]
        for version in {live["live"], live.get("try", live["live"])}:
            prompt = prompts.load("reply", version)
            self.assertNotIn("full refund", read(prompt, ask(prompt.fill(letter="I would like a refund for the weekend room"))))

    def test_a_missing_blank_says_so(self):
        with self.assertRaisesRegex(ValueError, "reply@1"):
            prompts.load("reply", 1).fill(guest="Ted")

    def test_the_same_guest_stays_on_the_same_side(self):
        with patch.object(prompts, "LIVE") as live:
            live.read_text.return_value = '{"reply": {"live": 2, "try": 4, "percent": 10}}'
            first = [prompts.pick("reply", f"g{n}").id for n in range(1000)]
            self.assertEqual(first, [prompts.pick("reply", f"g{n}").id for n in range(1000)])
        self.assertTrue(70 < Counter(first)["reply@4"] < 130)


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Writing "latest" in the record. Two days later nobody knows which one that was.
- Numbering the prompt and not recording the model. The model changes, and you think it's still the same thing.
- `KeyError: '"title"'`. The curly brackets of the JSON weren't doubled, and `format` took them for something to fill in.
- Going back and closing the ticket, with nobody looking for those 16 guests.
- Trying it on one in ten for a day, hearing nothing, and calling it good. Perhaps nobody said anything because nobody was looking.

### Explain it back

1. Explain it to Priya. The next time there's an odd letter, what should she give you, and how soon can you go back?
2. How do you roll back a prompt?

For the AI only: Tell me which guest and roughly which day, and I can find out which number was used. Going back is one number and takes under a minute, and we've done it once already. For the second: every version stays in Git and never changes after release. A small file says which one is live, so going back is one number. We also practised it, because an old version may not fit the new code.

### Next

On to the next group, calling a model from code. If you haven't got an API account, start with "Your first call, with the key on the back end".
