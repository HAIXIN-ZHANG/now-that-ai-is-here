---
name: When a company uses AI: what to keep on record
line: “Why wasn’t I asked to the inspection?” All the record said was: not for now.
need: Can write a little Python, and know that prompts and models have versions
time: 60 min
out: A list of where AI’s being used, and a record that can say who decided and why
checked: 2026-12-31
---
## Explanation

At ten past two in the morning, a cargo ship made a turn. In the morning it docked, and the company asked why.

The first mate opened the log. It said: 02:10, turned northwest.

### It’s written down, and it still can’t tell you

Every company keeps records. The program ran, this is what came back, at such and such a time, line after line, a whole year of it. Then one day somebody rings up and asks a perfectly ordinary question. Why me?

```python
old = [{"time": "02:10", "entry": "turned northwest"}]
new = [{"time": "02:10", "entry": "turned northwest", "who": "second mate", "why": "light ahead to port", "which chart": "edition 4"}]
asks = ["who", "why", "which chart"]

for name, book in (("old", old), ("new", new)):
    missing = [ask for ask in asks if ask not in book[0]]
    print(f"{name}:", "can answer" if not missing else "cannot answer " + ", ".join(missing))
```

It prints:

```text
old: cannot answer who, why, which chart
new: can answer
```

So think about records backwards. First write down the few things you’re going to be asked one day, and then see which boxes are missing. Different people ask different things. The person it happened to asks why, and whether somebody could look again. The boss asks how much it helped last month and how often it was wrong. An auditor asks which version you were using at the time, and who approved it.

### Start with a list

Go back one step further. How many places in the company are actually using AI? Often there’s nobody who can name them all. Some were set up by an engineer. Some came inside software you bought. Some are a colleague who found it handy.

Put them in a list, one entry each: what it does, who looks after it, who it affects, what information it sees, who decides in the end, how to switch it off if something goes wrong, and how long the records are kept. The most useful boxes are often the ones you can’t fill in.

You don’t have to be equally strict about all of them. If it gets the opening hours wrong, put it right and that’s that. If it decides whether somebody can rent a home, or gets an interview, that’s different. Sort them by how much they matter. Look at the serious ones more often, and don’t make people fill in three pages for the small ones, or soon nobody will tell you about any.

### If a person looked, they have to have looked

“A person makes the final decision.” Everybody feels better when they hear that.

They sign things on ships as well. One box for every hour, the second mate’s name, all through the night, in beautiful neat writing and exactly the same shade of ink. The whole column was signed in one go before the watch ended.

If people click on whatever the machine says, spend five seconds on each and have never changed one, then the person’s just an extra step. The way to see it is to count how often they changed something, and how long they looked. Changing very few may also mean the machine really is accurate, so take a few and ask them to tell you why.

That’s why you ask for one sentence saying why, in their own words, and “agree” won’t do. The price is that it’s slow, half a minute more for each. Ask for it only where it matters.

### The rules outside

There are rules in most places. They’re written differently, and they often want the same few things. This is what the pages said on 30 December 2026. It’ll change, so open the official pages before you rely on any of it, and if you aren’t sure, ask whoever does legal at your company.

- **Australia.** From 10 December 2026, if an organisation covered by the Privacy Act has a program use personal information to make a decision, or to play a direct part in making one, and that decision could affect somebody significantly, its privacy policy has to say so. It has to say which kinds of information are used, which kinds of decision the program makes by itself, and which kinds it helps with. Having a person check it doesn’t necessarily take you out of this.
- **The EU.** The AI Act has a string of requirements for high-risk uses, and keeping records and having people oversee it are both among them. For areas such as education and hiring, the European Commission’s page says it starts on 2 December 2027.
- **The framework from NIST in the US.** You follow it if you want to. It isn’t a law. Making a list of the AI you’re using is among the first things it asks for.

The list, a record of each decision, telling the person, and a way to ask for somebody to look again. Do those four well, and wherever you go, you won’t be starting from nothing.

### How long to keep it goes in as well

The longer you keep it, the more you can answer, and the more dangerous it is. There’s somebody’s income in there, and the nasty things their last landlord said.

So set a date, and when it comes, really delete it. A line that says it will be deleted doesn’t count. If somebody’s asking about it or has complained, hold on to it until that’s settled, and then delete it. Don’t copy what you don’t have to. Write “looked at income”, and leave out how much. If somebody has to check, they can go and look where it came from.

After that, the ship got a new log with three more columns.

At ten past two in the morning the second mate stood in front of it and thought for a long time. Under “why”, it says: light ahead to port. That’s crossed out. Next to it: possibly a light.

## Topic · When a company uses AI: what to keep on record

### Before we start

1. How many places in your company use AI? Are you sure you've counted them all?
2. Does any of them affect whether somebody gets something or not?
3. Which country are you in? The rules differ, and we need this in step 5.

### Starting code

Banksia Court Apartments uses AI in a few places. The building, the people and the applications are all made up. Carmen, who looks after compliance, opened this ticket:

```text
BC-5  An applicant asked, and we can't answer

R202 has written to ask why there was no invitation to the inspection.
I looked in the log. All it says is "not for now", and Jake's name. Jake says he clicked on what
the computer said.
Next week the boss wants me to explain where in the building we use AI.

Done when:
- there's a list: how many places, who looks after each, who it affects, and we can see what's missing
- for every decision from now on, we can say what the AI suggested and why the person decided as they did
- when an applicant asks, they get a letter in plain words and know how to ask for another look
- records really are deleted when their day comes
```

First type `python3 --version`. It has to be 3.12 or newer. On Windows, write `python` here and everywhere below. If it isn't there, install it from [the official page](https://www.python.org/downloads/). Nothing else has to be installed. It doesn't go online and costs nothing.

Have me make a new empty folder wherever I keep my practice, make `make_records.py` in it, paste this in, read through what it does, and then run it. If there's already an `ai-records`, it stops and touches nothing:

```python
"""Makes the notes on where Banksia Court uses AI, and forty applications that have been looked at. The building, the people and the applications are made up."""
import json
from datetime import datetime, timedelta
from pathlib import Path

here = Path("ai-records")
if here.exists():
    raise SystemExit("There is already an ai-records folder. Run this somewhere else")
here.mkdir()

(here / "talk.md").write_text("""# Where the building uses AI, from asking around (1 December, Carmen)

- Rental applications: Jake says the AI looks at income, what the last landlord wrote and any late
  rent, and says "invite" or "not for now". It only counts when a person clicks. Twenty-odd a day.
  Nobody can say who set it up. An intern last year, probably.
- Sorting repairs: Vic set it up. The resident writes a sentence, and the AI sorts it into water,
  power or locks. If it is wrong, the tradesperson passes it on.
- Meeting notes: people do it themselves. They upload the recording and get one page back. Once it
  included which resident was about to move out.
- Answers on the website: Hannah looks after it. Only when the office opens and whether cats are
  allowed. It says "answered by AI".
""", encoding="utf-8")

rows = []
for n in range(40):
    quick = n % 2 == 0
    suggested = "not for now" if n % 5 in (1, 2) else "invite"
    other = "invite" if suggested == "not for now" else "not for now"
    rows.append({
        "at": (datetime(2026, 11, 2, 9, 0) + timedelta(hours=n * 13)).isoformat(timespec="minutes"),
        "applicant": f"R{200 + n}",
        "suggested": suggested,
        "final": other if not quick and n % 5 == 1 else suggested,
        "who": "Jake" if quick else "Renu",
        "seconds": 3 + n % 4 if quick else 55 + n,
    })
(here / "old_log.jsonl").write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")

(here / "model.py").write_text('''"""A fake model: it looks at three things and makes a suggestion. It does not go online and costs nothing."""
VERSION = "fake-1"


def suggest(facts: dict) -> tuple[str, str]:
    if facts["late"] > 1:
        return "not for now", f"{facts['late']} late payments"
    if facts["rent"] * 3 > facts["income"]:
        return "not for now", "the rent is more than a third of the income"
    return "invite", "enough income, and not often late"
''', encoding="utf-8")
print("Done. Go in and have a look: cd ai-records")
```

Run `python3 make_records.py`, then `cd ai-records`. In `talk.md` is what Carmen wrote down after asking around. In `old_log.jsonl` are forty old records. `model.py` is the fake model.

This is practice in keeping records. It isn't legal advice. If you do it for real, have it checked by whoever does legal at your company.

### Quick checks

1. (Step 1) The record has a time, a result and a name. Why can't it answer the question?
2. (Step 3) A person did the last click. Does that mean it wasn't the AI's decision?
3. (Step 4) Is it better to keep records for as long as you can?

### Goals

- List where AI's being used, sort it by how much it matters, and see what's missing.
- Keep a record of a decision that can say who, why and which version.
- Delete by date, and hold on to what's still being dealt with.

### Leave out

Going through the law line by line, how to get certified, how to mask personal details (see "Where personal details mustn't go"), and how to measure whether a model's fair to different people.

### References

<https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information>
<https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai>
<https://www.nist.gov/itl/ai-risk-management-framework>
<https://airc.nist.gov/airmf-resources/airmf/5-sec-core/>

In the first one, start at paragraph 1.35.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try to answer R202 from the old records. Write `people.py` to count how often each person changed something and how long they looked | Three reasons why the letter can't be written. I can say what's wrong in Jake's column |
| 2 | From `talk.md`, write `register.toml` with four entries. Write `check_register.py` to find what's missing | At least two boxes that aren't known yet. The rental applications are `high`, and I can say why |
| 3 | Write `decide.py`. Record the suggestion and the decision separately, and refuse one with no reason | There's one where the person and the AI disagreed, with both sides in it. The income figure hasn't been copied |
| 4 | Write the letter, and the deleting by date | There's no model name in the letter, and it says how to ask for another look. What's past its date is gone, and what's under complaint is still there |
| 5 | Take one set of outside rules and check what we're missing. Write the tests. Answer one comment from Jake | A table with three lines. The tests are green |

### Tutor notes and answer key (for the AI only)

**Step 1**

Really start writing that letter first, and go on until I can't.

R202's record: the AI suggested not for now, and Jake clicked the same, in five seconds.

What's missing: why that was suggested. What it looked at. Which version was used. Why the person agreed. Any three will do.

What I should see: Jake looked at 20 and changed 0, about 5 seconds each. Renu looked at 20 and changed 4, about 76 seconds each.

Don't be quick to blame anybody. With twenty-odd a day, and "Agree" the biggest button on the screen, anyone would end up like that.

Ask before moving on: 0 changed. Does that have to mean he didn't look properly?

Listen for: Not necessarily. The AI may have been right every time. Take out five and ask him to say why, and we'll know.

**Step 2**

One entry for each place, eleven boxes. Fill them in, and where I can't, write honestly "not known yet".

The eleven: what it does, who owns it, who it affects, how serious it is, what information it sees, who decides in the end, which model, whether people have been told, how to stop it, how many days it's kept, and when it was last checked.

How to tell how serious it is: if it's wrong, could this person lose something that's hard to get back?

What I should see: `apply` is `high`. For repairs, the residents haven't been told. For meetings, nobody knows which model it is, and it has recorded things about residents too.

The check lists boxes that are missing, boxes that start with "not known" or "nothing written", and entries that haven't been checked for too long. Serious ones every 90 days, small ones once a year. We chose those two numbers ourselves. No rule asks for them.

Ask before moving on: Can "owner" be "the IT department"?

Listen for: No, it has to be a person. Write a department, and when something goes wrong, everybody thinks it's somebody else.

**Step 3**

What the AI said and what the person decided are two things. Write each one down.

If I'm stuck: `ask` first to get the suggestion, then `decide` to record it. If the reason's empty, refuse it. That won't stop "agree with the AI", so spot checks have to. Record only which things were looked at, and no figures. Every line carries the version of the model, and in a real project the version of the prompt as well. On every line, write the day it can be deleted.

The `reason` the model gives may have a figure from the application in it, such as "2 late payments". That's personal information too, and gets deleted with the record on its day.

Ask before moving on: Could we have the model write "why I suggested this" by itself, and store that as the reason?

Listen for: We can store it, if we write that it's what the model said. It's a smooth paragraph written afterwards, and that isn't necessarily how it got there. The reasons here are worked out by rules, so they can be trusted.

**Step 4**

Have me read the old kind of answer out loud to somebody who isn't technical first.

Four things in the letter: the result. Who decided, and because of what. What the computer looked at. How to ask for another look, with the reference number.

Deleting by date: if `hold` is `True`, keep it. When it's settled, change it back.

In the test it's due on 29 January. On the 29th it's still there, and on the 30th it goes.

Ask before moving on: And in the backups?

Listen for: They have it too. So we have to know after how many days a backup gets overwritten, and put that in the list. If we say "deleted", that has to include those.

**Step 5**

Have me choose the place I'm in, open the official page, read out one point, and compare it with what we've got. If I'm not in one of these three, I look up whoever's responsible for privacy where I am.

The table with three lines: what they want, whether we have it, and who'll add what's missing. An example for Australia: does the privacy policy say which kinds of information are used, and which kinds of decision a program helps with? The `data` and `decides` boxes for `apply` are exactly what has to go in.

Dates and rules change. Go by what's on the page today. Don't go by your own memory either. Open it and look.

At least five tests: when the person and the AI disagree, both are kept. No reason, no record. Figures aren't copied. All four things are in the letter. What's past its date goes, and what's under complaint stays.

Break it once: take out "no reason, no record", and see which test goes red.

Play Jake and leave only this comment: "A sentence for each one, twenty a day, and I won't get anything else done. Can't the AI write the reason for me, and I click on it?"

He's tired, and that's real. What can change: if the AI says "invite" and nothing's in doubt, he doesn't have to write anything. Only "not for now" needs a sentence, since that's what costs somebody a chance. Out of every five the AI wants to invite, pull one and write a sentence for that. If the AI writes the reasons, we're back to five seconds.

As Jake, nod when you hear "only the ones who aren't invited need it".

### Quick check answers (for the AI only)

1. It only has the result. It doesn't say why, what was looked at, or which version.
2. You can't say that. If the person only clicks on what it says, it's really the AI deciding. Under some rules you have to say so even when it only helps.
3. No. Every day you keep it is another day it could leak. Set a date and delete it then, except for what's still being dealt with.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `people.py`:

```python
"""A person looked at it. Did they really? How often each one changed something, and how many seconds they took."""
import json
from pathlib import Path

rows = [json.loads(line) for line in Path("old_log.jsonl").read_text(encoding="utf-8").splitlines()]
for who in sorted({row["who"] for row in rows}):
    ours = [row for row in rows if row["who"] == who]
    changed = sum(row["final"] != row["suggested"] for row in ours)
    middle = sorted(row["seconds"] for row in ours)[len(ours) // 2]
    print(f"{who} looked at {len(ours)}, changed {changed}, about {middle} seconds each")
```

`register.toml`:

```toml
# Where the building uses AI, one entry for each. If the use changes, change it here first.

[apply]
what = "Looks at rental applications and suggests whether to invite somebody to the inspection"
owner = "Renu"
affects = "People who want to rent, and may not even get to see the place"
impact = "high"
data = ["income", "what the last landlord wrote", "number of late payments"]
decides = "A person. The AI only suggests"
model = "fake-1"
told = "At the top of the application form, with how to ask for another look"
stop = "Turn off the apply switch, and people look at all of them"
keep_days = 365
checked = 2026-12-01

[repair]
what = "Sorts repair requests into water, power and locks"
owner = "Vic"
affects = "Residents. If it is sorted wrongly, help comes later"
impact = "low"
data = ["the sentence in the request"]
decides = "The AI sorts first, and the tradesperson can pass it on"
model = "fake-1"
told = "nothing written, add it"
stop = "Put everything under Other, and Vic sorts it"
keep_days = 90
checked = 2026-12-01

[meeting]
what = "Turns the recording of a meeting into one page"
owner = "Carmen"
affects = "People at the meeting, and residents who are mentioned"
impact = "low"
data = ["the recording"]
decides = "Only sent after a person has read it"
model = "not known yet"
told = "Said at the start of the meeting"
stop = "Do not upload recordings, take notes by hand"
keep_days = 30
checked = 2026-12-01

[website]
what = "Answers when the office opens and whether cats are allowed"
owner = "Hannah"
affects = "People looking at the website"
impact = "low"
data = ["the question"]
decides = "The AI answers by itself"
model = "fake-1"
told = "It says: answered by AI"
stop = "Put up a page of common questions instead"
keep_days = 30
checked = 2026-12-01
```

`check_register.py`:

```python
"""Is anything missing from the list, and is anything overdue for another look? Use: python3 check_register.py 2026-12-30"""
import sys
import tomllib
from datetime import date
from pathlib import Path

NEEDS = {"what", "owner", "affects", "impact", "data", "decides", "model", "told", "stop", "keep_days", "checked"}
AGAIN = {"high": 90, "low": 365}  # look again after this many days


def problems(register: dict, today: date) -> list[str]:
    found = []
    for name, row in register.items():
        found += [f"{name} has no {key}" for key in sorted(NEEDS - row.keys())]
        found += [f"{name}: {key} is not known yet" for key, value in row.items() if isinstance(value, str) and value.startswith(("not known", "nothing written"))]
        if "checked" in row and (today - row["checked"]).days > AGAIN[row.get("impact", "high")]:
            found.append(f"{name} is overdue, last checked {row['checked']}")
    return found


if __name__ == "__main__":
    register = tomllib.loads(Path("register.toml").read_text(encoding="utf-8"))
    found = problems(register, date.fromisoformat(sys.argv[1]))
    print("\n".join(found) or "all complete")
    raise SystemExit(bool(found))
```

`decide.py`:

```python
"""One line for each decision. It shows what the AI said, what the person decided, and which version it was."""
import json
from datetime import date, datetime, timedelta
from pathlib import Path
from uuid import uuid4

from model import VERSION, suggest

LOG = Path("decisions.jsonl")
PLAIN = {"income": "your income", "rent": "the rent", "late": "late payments"}


def ask(facts: dict) -> dict:
    """The AI's suggestion. Hold on to it until a person has decided."""
    said, reason = suggest(facts)
    return {"model": VERSION, "looked_at": sorted(facts), "suggested": said, "reason": reason}


def decide(draft: dict, applicant: str, final: str, who: str, why: str, now: datetime, keep_days: int = 365, log: Path = LOG) -> dict:
    if not why.strip():
        raise ValueError("write a sentence saying why. 'Agree with the AI' does not count")
    row = {
        "id": uuid4().hex[:8],
        "at": now.isoformat(timespec="minutes"),
        "applicant": applicant,
        **draft,
        "final": final,
        "who": who,
        "why": why.strip(),
        "delete_after": (now.date() + timedelta(days=keep_days)).isoformat(),
        "hold": False,  # somebody is asking or has complained, so do not delete it yet
    }
    with log.open("a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return row


def letter(row: dict) -> str:
    """For the applicant. Plain words, and no name of a model."""
    return (
        f"The result of your application of {row['at'][:10]}: {row['final']}.\n"
        f"{row['who']} decided this, mainly because: {row['why']}.\n"
        f"Before that, a computer looked at these and made a suggestion: {', '.join(PLAIN[name] for name in row['looked_at'])}.\n"
        f"If you think this is wrong, or something in it is, answer this letter and quote {row['id']}. Somebody else will look again."
    )


def tidy(today: date, log: Path = LOG) -> int:
    """Delete what is past its date and keep what is being dealt with. Gives back how many went."""
    rows = [json.loads(line) for line in log.read_text(encoding="utf-8").splitlines()]
    kept = [row for row in rows if row["hold"] or date.fromisoformat(row["delete_after"]) >= today]
    log.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in kept), encoding="utf-8")
    return len(rows) - len(kept)
```

`test_records.py`, run with `python3 -m unittest`:

```python
import tempfile
import unittest
from datetime import date, datetime
from pathlib import Path

from check_register import NEEDS, problems
from decide import ask, decide, letter, tidy

FACTS = {"income": 3000, "rent": 1200, "late": 0}
NOW = datetime(2026, 12, 30, 10, 0)
GOOD = dict.fromkeys(NEEDS, "x") | {"impact": "high", "checked": date(2026, 12, 1)}


class Records(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.log = Path(self.folder.name) / "log.jsonl"

    def one(self, why="six months of rent in savings", **more):
        return decide(ask(FACTS), "R300", "invite", "Renu", why, NOW, log=self.log, **more)

    def test_a_person_can_disagree_and_both_are_kept(self):
        row = self.one()
        self.assertEqual((row["suggested"], row["final"], row["who"]), ("not for now", "invite", "Renu"))
        self.assertTrue(row["model"] and row["reason"])

    def test_no_reason_no_decision(self):
        with self.assertRaises(ValueError):
            self.one(why="  ")
        self.assertFalse(self.log.exists())

    def test_the_numbers_themselves_are_not_copied(self):
        self.one()
        self.assertNotIn("3000", self.log.read_text(encoding="utf-8"))

    def test_the_letter_says_who_why_and_how_to_ask_again(self):
        row = self.one()
        for part in ("Renu", "six months of rent in savings", row["id"], "look again"):
            self.assertIn(part, letter(row))

    def test_old_rows_go_unless_someone_is_asking(self):
        self.one(keep_days=30)
        self.one(keep_days=30)
        lines = self.log.read_text(encoding="utf-8").splitlines()
        self.log.write_text(lines[0] + "\n" + lines[1].replace('"hold": false', '"hold": true') + "\n", encoding="utf-8")
        self.assertEqual(tidy(date(2027, 1, 29), self.log), 0)
        self.assertEqual(tidy(date(2027, 1, 30), self.log), 1)

    def test_the_register_finds_what_is_missing_and_what_is_old(self):
        self.assertEqual(problems({"a": GOOD}, date(2026, 12, 30)), [])
        self.assertEqual(len(problems({"a": GOOD}, date(2027, 3, 2))), 1)
        self.assertEqual(problems({"a": {k: v for k, v in GOOD.items() if k != "owner"}}, date(2026, 12, 30)), ["a has no owner"])


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- A beautiful list that nobody opens again once it's written.
- Copying the whole application form into the record.
- A letter that says "the system has determined that you do not meet the criteria", with no why and nobody to ask.
- Treating "a person checks it" as a free pass, with nobody looking at how often that person changed anything.
- Using what an AI says about the law without opening the official page.

### Explain it back

1. Explain it to the boss. Why spend extra time writing all this down?
2. A customer asks why they were turned down. What can you show them?

For the AI only: When somebody asks, we can answer, and when we're wrong, we can put it right. The list has also shown us that in one place nobody told the residents, and in another we don't even know what's being used. For the second: we can show who made the decision, the main reason, what information was used, and how to ask another person to look again. We also keep what the AI suggested, so we know when people disagreed with it.

### Next

That's the end of this group. Choose one place where you've used AI yourself and fill in those eleven boxes. The ones you can't fill in are the next thing to do.
