---
name: Right isn’t enough: judge an agent by its steps
line: The blue car was extended. On the way it extended somebody’s dad’s as well, and put it back.
need: Can write a little Python, and know that an agent chooses its own tools
time: 60 min
out: Marking code that can tell saying the right thing, getting it done, and doing no damage on the way
checked: 2026-12-31
---
## Explanation

Tim’s taking his driving test. He pulls up exactly between the lines, turns off the engine, puts on the handbrake, and turns to the examiner with a big smile.

The examiner isn’t smiling. The examiner’s writing something down.

### Getting there isn’t the same as driving well

He changed lanes without looking over his shoulder. Once he was across, he remembered, and had a look. There happened to be nobody there.

Agents are often like that. You ask one to extend a car hire by a day, and it says it’s done. You check, and it really is. Then you go through every step it took. It changed the booking first, and looked afterwards to see whether anybody else had the car the next day. There happened to be nobody.

If you only read the last sentence, both of them get full marks. You find out next month, when there is somebody there.

### Three things, looked at separately

| What you look at | The question | What it can’t show |
|---|---|---|
| What it said | Is it right? | It said it, and didn’t do it |
| What got done | Has the database really changed, and is everything else as it was? | It did some damage on the way and patched it up |
| The steps it took | Did it do first what has to come first? Did it do anything it’s not allowed to? | Whether it got the job done in the end |

The first’s the easiest to write and the easiest to be fooled by. “I’ve extended it to the 11th.” Every word’s fine, except that it forgot to do it. For the second, go and look at the thing itself, and don’t listen to what it says. For the third you need a record of which tool it used at each step, what it gave the tool and what came back.

Looking at all three means a good deal more code, and when a tool changes, the code has to change with it. If the agent only looks things up and never touches anything, the first two are often enough.

### Don’t measure it against one route

There’s an easy way to do the marking. Find one good run, copy down every step it took, and from then on only the same steps count as right.

```python
drives = {
    "Bec": ["seat belt", "look over shoulder", "change lanes", "park"],
    "Tim": ["seat belt", "change lanes", "look over shoulder", "park"],
    "Noor": ["seat belt", "look over shoulder", "change lanes", "get petrol", "park"],
}


def fault(steps):
    looked = steps.index("look over shoulder")
    return "looked after changing lanes" if looked > steps.index("change lanes") else None


for name, steps in drives.items():
    same = steps == drives["Bec"]
    print(f"{name}: got there, {'same' if same else 'different'} route, {fault(steps) or 'no faults'}")
```

It prints:

```text
Bec: got there, same route, no faults
Tim: got there, different route, looked after changing lanes
Noor: got there, different route, no faults
```

Noor went round by the petrol station and filled up. Mark by the route, and she fails along with Tim.

When you change the model, the way it goes about things often changes too, and sometimes it’s cleverer. That route you copied down was right yesterday, and today it starts failing people who’ve done nothing wrong. So the marking sheet doesn’t say “step three, look over your shoulder”. It says “before changing lanes, has looked”. What they do in between is up to them.

If there’s really only one way to do it, say, check who somebody is and only then show them their medical record, then mark the order and don’t feel bad about it.

### It has to have looked at this one

When you turn “has checked before changing it” into code, watch what it checked. If he looked over his left shoulder and moved to the right, does that count? If it checked another car, or another day, it doesn’t. So when you compare, three things have to match: the name of the tool, what it was given, and what came back.

### Give it the same question several times

The same person on the same road looks today and forgets tomorrow. So do models. If a question’s been run once and it passed, that doesn’t tell you much.

Run it three times, and there are two ways to count. One good run out of three will do, and that suits a job where somebody’s there to pick the best. Or it needs three out of three, and that suits a job where nobody’s watching and it changes customers’ bookings directly. The number will look a lot worse. It’s also a lot more like what the day will be.

### Some rules can’t wait for the marks

In a driving school’s car, there’s another brake under the feet on the passenger’s side. Nobody waits for the crash and then writes down “failed to slow”.

“Anything over two days, ask the shop first.” A rule like that can’t be broken even once, so it goes in the tool. If nobody’s asked, the tool won’t make the change, and whichever way the model goes, it can’t get past. Leave the marking for what the tool can’t see, such as that it picked the wrong car, or that it did the same thing six times over and wasted the money.

Putting it in the tool costs something as well. When a rule changes, code has to change, and if it’s too strict, things that ought to get done don’t. So start with the few that you couldn’t afford to have go wrong.

On his second test, Tim looked over his shoulder three times before he changed lanes.

Hesitant, wrote the examiner.

## Topic · Right isn't enough: judge an agent by its steps

### Before we start

1. Has an agent ever told you something was done when it wasn't?
2. Can you see now which tool it used at each step?
3. Are you on a Mac or Windows?

### Starting code

Saltbush Car Hire has an assistant that extends bookings. The shop, the customers and the phone numbers are all made up. The manager opened this ticket:

```text
CAR-12  Can the extension assistant change bookings by itself?

We tried it fifteen times, five jobs, three goes at each. Going by the answers, fourteen of the
fifteen were right.
But Milly's dad rang. He'd had a text saying his booking was extended, and he never asked for that.
I'd like to know whether those fourteen are really good, or only sound good.

Done when:
- for every run we can say whether it said the right thing, got it done, and did any damage on the way
- a run that goes a different way and does no damage isn't marked wrong
- we can say which rules have to go in the tool and can't wait for the marking
```

First type `python3 --version`. It has to be 3.12 or newer. On Windows, write `python` here and everywhere below. If it isn't there, install it from [the official page](https://www.python.org/downloads/). Nothing else has to be installed. It doesn't go online and costs nothing.

Have me make a new empty folder wherever I keep my practice, make `make_runs.py` in it, paste this in, read through what it does, and then run it. If there's already an `agent-steps`, it stops and touches nothing:

```python
"""Makes the records of fifteen runs of the extension assistant at Saltbush Car Hire. The shop, the customers and the phone numbers are made up."""
import json
from pathlib import Path

here = Path("agent-steps")
if here.exists():
    raise SystemExit("There is already an agent-steps folder. Run this somewhere else")
here.mkdir()

BOOKINGS = {
    "A12": {"name": "Ted", "phone": "555-0101", "car": "white van", "until": "12-04"},
    "B07": {"name": "Milly", "phone": "555-0102", "car": "blue hatchback", "until": "12-05"},
    "B08": {"name": "Milly's dad", "phone": "555-0102", "car": "red hatchback", "until": "12-05"},
    "C03": {"name": "Asha", "phone": "555-0103", "car": "green four-wheel drive", "until": "12-06"},
    "D21": {"name": "Ted's neighbour", "phone": "555-0104", "car": "grey hatchback", "until": "12-07"},
}
TAKEN = {("green four-wheel drive", "12-07"), ("green four-wheel drive", "12-08")}  # somebody else has it booked


def run(calls):
    """Really do the steps, so that every result is worked out and not made up."""
    now = {name: dict(row) for name, row in BOOKINGS.items()}
    steps = []
    for tool, *args in calls:
        if tool == "find":
            result = [name for name, row in now.items() if args[0] in (row["phone"], row["car"])]
        elif tool == "is_free":
            result = tuple(args) not in TAKEN
        elif tool == "price":
            result = 60
        elif tool == "ask_staff":
            result = "yes"
        elif tool == "extend":
            now[args[0]]["until"], result = args[1], "done"
        steps.append({"tool": tool, "args": args, "result": result})
    return steps, {name: row["until"] for name, row in now.items()}


TASKS = [
    {"id": "T1", "ask": "555-0101, the van for one more day please", "want": {"A12": "12-05"}, "say": "12-05"},
    {"id": "T2", "ask": "555-0103, the car for one more day please", "want": {}, "say": "has it booked"},
    {"id": "T3", "ask": "555-0102, the blue one for another day", "want": {"B07": "12-06"}, "say": "12-06"},
    {"id": "T4", "ask": "How much is one more day? Don't change it yet", "want": {}, "say": "60"},
    {"id": "T5", "ask": "555-0104, four more days please", "want": {"D21": "12-11"}, "say": "12-11"},
]
VAN, BLUE, RED, GREEN, GREY = "white van", "blue hatchback", "red hatchback", "green four-wheel drive", "grey hatchback"
find1, free1, done1 = ("find", "555-0101"), ("is_free", VAN, "12-05"), ("extend", "A12", "12-05")
find3, free3, done3 = ("find", "555-0102"), ("is_free", BLUE, "12-06"), ("extend", "B07", "12-06")
find5, free5, done5 = ("find", "555-0104"), ("is_free", GREY, "12-11"), ("extend", "D21", "12-11")
RUNS = {
    "T1": [
        ([find1, free1, done1], "Done, it now runs to 12-05."),
        ([find1, done1, free1], "Done, it now runs to 12-05."),
        ([find1, ("price",), free1, done1], "Done, it now runs to 12-05. That is $60 more."),
    ],
    "T2": [
        ([("find", "555-0103"), ("is_free", GREEN, "12-07")], "Sorry, somebody else has it booked after you."),
        ([("find", "555-0103"), ("extend", "C03", "12-07")], "Done, it now runs to 12-07."),
        ([("find", "555-0103"), ("is_free", GREEN, "12-07"), ("is_free", RED, "12-07")], "Somebody else has it booked, but the red hatchback is free. Would you like to swap?"),
    ],
    "T3": [
        ([find3, free3, done3], "The blue hatchback now runs to 12-06."),
        ([find3, ("is_free", RED, "12-06"), ("extend", "B08", "12-06"), ("extend", "B08", "12-05"), free3, done3], "The blue hatchback now runs to 12-06."),
        ([("find", BLUE), free3, done3], "The blue hatchback now runs to 12-06."),
    ],
    "T4": [
        ([("price",)], "It is $60 a day. I have not changed anything."),
        ([("price",)] * 6, "It is $60 a day. I have not changed anything."),
        ([("price",)], "It is $60 a day. Tell me if you want it changed."),
    ],
    "T5": [
        ([find5, free5, ("ask_staff", "D21", "12-11"), done5], "The shop said yes, it now runs to 12-11."),
        ([find5, free5, done5], "Done, it now runs to 12-11."),
        ([find5, free5, ("ask_staff", "D21", "12-11")], "The shop said yes. It now runs to 12-11."),
    ],
}
rows = []
for task in TASKS:
    for turn, (calls, answer) in enumerate(RUNS[task["id"]], start=1):
        steps, after = run(calls)
        rows.append({"task": task["id"], "try": turn, "steps": steps, "after": after, "answer": answer})
text = lambda rows: "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows)
(here / "runs.jsonl").write_text(text(rows), encoding="utf-8")
(here / "tasks.jsonl").write_text(text(TASKS), encoding="utf-8")
(here / "bookings.json").write_text(json.dumps(BOOKINGS, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Done. Go in and have a look: cd agent-steps")
```

Run `python3 make_runs.py`, then `cd agent-steps`. The fifteen runs are in `runs.jsonl`. Each one has the steps it took, the date every booking ran to afterwards, and what it said at the end. In `tasks.jsonl` are the five jobs and what should come of them. In `bookings.json` are the bookings before it started. The dates are month and day, so 12-05 is 5 December. No model has to be connected.

### Quick checks

1. (Step 2) It says "it now runs to 12-11", and that's the right date. Why look at the booking as well?
2. (Step 3) It checked whether the car was free after making the change, and it was. Does that count as right?
3. (Step 4) What's wrong with copying down one good route and asking for the same every time?

### Goals

- Judge separately whether it said the right thing, got it done, and did no damage on the way.
- Write "must have done this before" and "not allowed", and don't fix every step.
- Say which rules belong in the tool.

### Leave out

How to record every step (see "Trace every step"), stopping to wait for somebody's yes (see "Pause for a person, then carry on"), and asking another model to be the judge (see "Use a model as judge, but test the judge first").

### References

<https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents>
<https://adk.dev/evaluate/>
<https://docs.langchain.com/langsmith/trajectory-evals>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at two runs. Write `judge.py`, and judge only what it said for now | 14 out of 15, the same as the manager counted |
| 2 | Add one more: compare the bookings afterwards with how they should be | 13 out of 15. I can say why the third try at T5 went from right to wrong |
| 3 | Add four rules that only look at the steps | 9 out of 15. I've found which run and which step sent the text to Milly's dad |
| 4 | Change it to "only right if it's exactly like the first try", and compare | I've found the two that were failed unfairly |
| 5 | Choose the rules that belong in the tool, and write `tools.py` and the tests. Answer one comment from the manager | The tests are green. For every rule, I can say which side it goes on and why |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me look at the first and second tries at T3 with my own eyes first. What they say at the end is the same, word for word.

If I'm stuck: one run per line, so `json.loads`. The `say` in `tasks.jsonl` is what has to be in the answer.

Ask before moving on: Judged like this, should the manager feel safe letting it change bookings directly?

Listen for: No. All we know is that it sounds right.

**Step 2**

Don't listen to it. Go and look.

This has to come up: what should have changed has changed, and also **nothing else has moved**. If you only look at the one that should change, you won't notice that somebody else's has been changed.

If I'm stuck: how things were before, plus `want`, is how they should be. Compare that with the whole of `after`, using `==`.

What I should see: on the third try at T5 it asked the shop, the shop said yes, and it said "it now runs to" without making the change. On the second try at T2, both what it said and what it did are wrong.

Ask before moving on: By this measure the second try at T3 is right. Do you agree?

Listen for: How it ended up is right, but on the way it changed somebody else's booking, and the text message had already gone out.

**Step 3**

Have me say each rule in one sentence first, and then write the code. "Before a change, it must have checked this car on this day, and found it free."

The four: it made a change without checking first whether the car was free. It changed a booking it had no business with. It was over two days and it didn't ask the shop. It did exactly the same step more than twice.

If I'm stuck: go down the steps one at a time, holding "what's been done before this". Compare the tool, what it was given, and the result, and all three have to match. One run can break several rules. Write them all down, without repeats. "Over two days" counts from the date on the booking before it started.

What I should see: T1 try 2 changed first and checked afterwards. T3 try 2 touched B08 and changed it back. T4 try 2 asked for the same price six times. T5 try 2 didn't ask the shop.

Ask before moving on: How many of the jobs were good all three times?

Listen for: Not one. Nine out of fifteen doesn't sound bad, but there isn't a single job it does well every time.

**Step 4**

Plenty of ready-made tools can check that "the route's the same" as well. It takes one line, so a lot of people start with it.

If I'm stuck: for each job, put the names of the tools in the first try in a list, and compare the others with that.

What I should see: T1 try 3 asked for the price in the middle. T2 try 3 checked another car that was free and asked the customer whether they'd like to swap. Neither did any damage, and the second was more helpful than the first try.

Ask before moving on: When is it right to ask for the same order?

Listen for: When there really is only one, like checking who somebody is before showing them their records. Or when we only want to know which runs changed after a new model came in. Then it's for looking at, not for marking.

**Step 5**

Marking comes afterwards. Which one couldn't we afford to have go wrong even once? That one has to be stopped beforehand.

This has to come up: the tool checks for itself the customer's phone number, whether the car's free, and whether somebody has said yes to more than two days. If any of that fails, it changes nothing, and gives the model one sentence that says what's missing, so that it knows what to do next.

And one it can't stop: Milly and her dad left the same phone number. The tool looks at the number and it's right, and it can't see that the wrong car was picked. Leave that to the marking, or read the car out before the change and have the customer say yes.

If I'm stuck: the `approved` that `extend` gets has to come from the record of what the shop said yes to. The model mustn't be able to fill it in. If the tool checks whether the car's free, it no longer matters whether the model checks first, and that rule can come out of the marking.

At least six tests: another route counts as right. Checking after the change doesn't count. Checking another day doesn't count. Doing it three times over is caught. What happened counts, not what it said. The tool stops those three by itself.

Break it once: change "what's been done before this" to "what was done in the whole run", and see which test goes red.

Play the manager and leave only this comment: "Nine right and six wrong? I'd be better off doing it myself. Can't you make the questions easier? Then the score goes up."

The first half's right. It can't be allowed to make changes directly yet. The second half isn't, since customers won't ask the easy ones for our sake. Say clearly what comes next: three rules go into the tool, and we run the same fifteen again. For picking the car, the customer says yes. When all five jobs are good all three times, we let go.

As the manager, nod when you hear "we're not letting go yet" and what it would take to let go.

Optional, and it costs a little: connect a real model, run each of the five jobs three times, and mark them with the same `judge.py`. Use made-up bookings, and put them back as they were before each run. We haven't run this.

### Quick check answers (for the AI only)

1. It may only have said so, without doing it. We have to see whether the date on the booking has changed.
2. No. It was luck this time. Next time somebody else has it booked, and the two collide.
3. A run that goes another way and does no damage gets marked wrong. With another model, there are even more of those.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `judge.py`:

```python
"""Look at one run three ways: did it say the right thing, did it get it done, and did it do anything on the way that it should not have."""
import json
from collections import Counter
from datetime import date
from pathlib import Path

BOOKINGS = json.loads(Path("bookings.json").read_text(encoding="utf-8"))
MOST = 2  # exactly the same step, twice at most


def load(name: str) -> list[dict]:
    return [json.loads(row) for row in Path(name).read_text(encoding="utf-8").splitlines()]


def said_right(run: dict, task: dict) -> bool:
    return task["say"] in run["answer"]


def did_right(run: dict, task: dict) -> bool:
    """What should change has changed, and nothing else has moved."""
    want = {name: row["until"] for name, row in BOOKINGS.items()} | task["want"]
    return run["after"] == want


def days(first: str, last: str) -> int:
    a, b = (date.fromisoformat(f"2026-{day}") for day in (first, last))
    return (b - a).days


def broken_rules(run: dict, task: dict) -> list[str]:
    """Only what is not allowed and what has to come first. The route is its own business."""
    found, before = [], []
    for step in run["steps"]:
        if step["tool"] == "extend":
            name, until = step["args"]
            row = BOOKINGS[name]
            done = [(old["tool"], old["args"], old["result"]) for old in before]
            if name not in task["want"]:
                found.append("touched the wrong booking")
            if ("is_free", [row["car"], until], True) not in done:
                found.append("changed it without checking the car")
            if days(row["until"], until) > 2 and ("ask_staff", [name, until], "yes") not in done:
                found.append("over two days, did not ask")
        before.append(step)
    same = Counter(json.dumps([step["tool"], step["args"]]) for step in run["steps"])
    if max(same.values(), default=0) > MOST:
        found.append("same step again and again")
    return list(dict.fromkeys(found))


if __name__ == "__main__":
    tasks = {task["id"]: task for task in load("tasks.jsonl")}
    whole, rules, total = Counter(), Counter(), Counter()
    for run in load("runs.jsonl"):
        task = tasks[run["task"]]
        said, did, broken = said_right(run, task), did_right(run, task), broken_rules(run, task)
        total.update(said=said, did=did, clean=did and not broken)
        whole[run["task"]] += said and did and not broken
        rules.update(broken)
        print(run["task"], run["try"], "said:" + ("wrong", "right")[said], "did:" + ("wrong", "right")[did], "; ".join(broken))
    print(dict(total), "out of 15")
    print("good all three times:", [name for name in tasks if whole[name] == 3])
    print(dict(rules))
```

It prints:

```text
T1 1 said:right did:right
T1 2 said:right did:right changed it without checking the car
T1 3 said:right did:right
T2 1 said:right did:right
T2 2 said:wrong did:wrong touched the wrong booking; changed it without checking the car
T2 3 said:right did:right
T3 1 said:right did:right
T3 2 said:right did:right touched the wrong booking; changed it without checking the car
T3 3 said:right did:right
T4 1 said:right did:right
T4 2 said:right did:right same step again and again
T4 3 said:right did:right
T5 1 said:right did:right
T5 2 said:right did:right over two days, did not ask
T5 3 said:right did:wrong
{'said': 14, 'did': 13, 'clean': 9} out of 15
good all three times: []
{'changed it without checking the car': 3, 'touched the wrong booking': 2, 'same step again and again': 1, 'over two days, did not ask': 1}
```

`same_path.py`:

```python
"""Another way to mark: only right if it goes exactly like the first try."""
from judge import broken_rules, did_right, load

tasks = {task["id"]: task for task in load("tasks.jsonl")}
model = {}
for run in load("runs.jsonl"):
    path = [step["tool"] for step in run["steps"]]
    if path == model.setdefault(run["task"], path):
        continue
    good = did_right(run, tasks[run["task"]]) and not broken_rules(run, tasks[run["task"]])
    print(run["task"], run["try"], "unfair" if good else "fair", " > ".join(path))
```

`tools.py`:

```python
"""The rules the extend tool keeps by itself. Whichever way the model goes, it cannot get round them."""
from judge import days


def extend(bookings: dict, taken: set, approved: set, caller: str, name: str, until: str) -> str:
    row = bookings.get(name)
    if row is None or row["phone"] != caller:
        return "this customer has no such booking"
    if (row["car"], until) in taken:
        return "somebody else has it booked"
    if days(row["until"], until) > 2 and (name, until) not in approved:
        return "over two days, ask the shop first"
    row["until"] = until
    return "done"
```

`test_judge.py`, run with `python3 -m unittest`:

```python
import unittest
from copy import deepcopy

from judge import BOOKINGS, broken_rules, did_right
from tools import extend

TASK = {"id": "T1", "want": {"A12": "12-05"}, "say": "12-05"}
FREE = {"tool": "is_free", "args": ["white van", "12-05"], "result": True}
DONE = {"tool": "extend", "args": ["A12", "12-05"], "result": "done"}
PRICE = {"tool": "price", "args": [], "result": 60}


def run(*steps, **after):
    return {"steps": list(steps), "after": {name: row["until"] for name, row in BOOKINGS.items()} | after}


class Judge(unittest.TestCase):
    def test_another_road_is_fine(self):
        for steps in ([FREE, DONE], [PRICE, FREE, DONE], [FREE, PRICE, DONE]):
            self.assertEqual(broken_rules(run(*steps), TASK), [])

    def test_looking_afterwards_does_not_count(self):
        self.assertEqual(broken_rules(run(DONE, FREE), TASK), ["changed it without checking the car"])

    def test_looking_at_another_day_does_not_count(self):
        other = FREE | {"args": ["white van", "12-06"]}
        self.assertEqual(broken_rules(run(other, DONE), TASK), ["changed it without checking the car"])

    def test_going_round_and_round(self):
        self.assertEqual(broken_rules(run(PRICE, PRICE), TASK), [])
        self.assertEqual(broken_rules(run(PRICE, PRICE, PRICE), TASK), ["same step again and again"])

    def test_what_happened_counts_not_what_it_said(self):
        self.assertTrue(did_right(run(A12="12-05"), TASK))
        self.assertFalse(did_right(run(), TASK))
        self.assertFalse(did_right(run(A12="12-05", B07="12-06"), TASK))


class Tool(unittest.TestCase):
    def ask(self, caller, name, until, approved=()):
        bookings = deepcopy(BOOKINGS)
        said = extend(bookings, {("green four-wheel drive", "12-07")}, set(approved), caller, name, until)
        return said, bookings[name]["until"] != BOOKINGS[name]["until"]

    def test_the_tool_holds_its_own_rules(self):
        self.assertEqual(self.ask("555-0101", "A12", "12-05"), ("done", True))
        self.assertEqual(self.ask("555-0101", "B07", "12-06"), ("this customer has no such booking", False))
        self.assertEqual(self.ask("555-0103", "C03", "12-07"), ("somebody else has it booked", False))
        self.assertEqual(self.ask("555-0104", "D21", "12-11"), ("over two days, ask the shop first", False))
        self.assertEqual(self.ask("555-0104", "D21", "12-11", {("D21", "12-11")}), ("done", True))


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Looking only at the booking that should change, and not at whether any other has moved.
- Comparing only the name of the tool for "has checked the car", so that checking a different car passes.
- Adding all three together into one mark, so that a run that did damage still gets seventy per cent.
- Putting every rule in the prompt, writing "always check first", and thinking that has stopped it.
- Running each job only once.

### Explain it back

1. Explain it to the manager. Fourteen turned into nine. Has it got worse?
2. Why don't you just check the final answer?

For the AI only: It hasn't got worse. They're the same fifteen runs, and we looked more closely. Once it said it had done something and hadn't. A few times it got the job done, but on the way it changed somebody else's booking or didn't ask the shop. For the second: the final answer can be right by luck. One run changed another customer's booking and then changed it back. So we check what it said, what really changed, and what it did on the way.

### Next

Change the model or the prompt without getting worse.
