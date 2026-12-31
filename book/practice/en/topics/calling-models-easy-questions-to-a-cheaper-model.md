---
name: Easy questions to the cheaper model, hard ones to the good one
line: Moving everything to the cheap one saved ninety per cent. The next day a child got a finger caught in an umbrella.
need: Can write a little Python, and know how to work out what one call costs
time: 60 min
out: A table comparing five ways to do it, and code that shares out the work and can say why
checked: 2026-12-31
---
## Explanation

There are two people in the shoe repair shop. The apprentice puts new tips on heels, two dollars a pair, quick and neat. The old man puts on new soles, twenty dollars, slowly, and you’ll wear them for three years.

A hundred pairs come in every day, and seventy of them are heel tips. Give them all to the old man, and it costs too much and he’s fed up. Give them all to the apprentice, and that’s the end of somebody’s Italian sandals.

### Somebody has to look when they come in

Models come cheap and dear as well, and ten times the price is nothing unusual. Ask what time the shop opens, and the two of them answer equally well. Ask about getting a deposit back, and the cheap one answers too, every bit as smoothly. It’s just wrong.

So when a question comes in, have a look first. Is this a heel tip or a sole? There are roughly three ways of looking.

**Look at the words.** Anything with “refund” or “return” in it goes to the old man. It costs nothing, and you can say why. But people don’t talk according to your list. They don’t say refund. They say, “It fell over and dented somebody’s car.”

**Let the apprentice try first.** If he says he’s sure, it’s his, and if he isn’t, it goes to the old man. It saves trouble. The dangerous one is the one he’s very sure of and ruins.

**Put somebody on the door.** Use another small model, and all it does is say whether this is hard. Some cloud services sell that too, such as the model router in Azure or prompt routing in Bedrock. You give them one name, and they choose for you. The price is one more call for every question, and you can’t always see why it chose the way it did.

### If it’s done twice, you pay twice

What the apprentice gets wrong still has to go to the old man. That pair’s been paid for twice and waited for twice.

```python
young, old = 2, 20  # the apprentice is two dollars a pair, the old man twenty

for back in (0.1, 0.3, 0.5, 0.9):
    both = young + back * old
    print(f"{back * 10:.0f} in ten done again: ${both:.0f} on average, all to the old man ${old}")
```

It prints:

```text
1 in ten done again: $4 on average, all to the old man $20
3 in ten done again: $8 on average, all to the old man $20
5 in ten done again: $12 on average, all to the old man $20
9 in ten done again: $20 on average, all to the old man $20
```

At ten times the price, nine out of ten have to be done again before it’s all for nothing. So trying first mostly pays. What if one were only twice the price of the other? Then it’s all for nothing when half have to be done again. When you change to another pair of models, work this number out first.

The waiting works the same way, except that nobody ever had an average wait. The ones that are done again wait for both.

### When you can’t tell, which way do you lean?

There are two ways to write it if you go by the words. One is that a question with a hard word in it goes to the old man, and everything else goes to the apprentice. The other’s the other way round: only what looks plainly simple goes to the apprentice, and everything else goes to the old man.

They both use the same list. The difference is in what they do with something they’ve never met. In the first, it lands on the apprentice. In the second, it lands on the old man. The second costs a bit more, and you sleep better.

Which way to lean depends on what happens when it’s wrong. If you get the length of an umbrella wrong, the customer laughs. If you get it wrong about a child’s hand, nobody does. So when you measure, don’t only count how many were right. Give “serious ones it got wrong” a column of its own.

### Test it on ones it hasn’t seen

You wrote that list of hard words by looking at twenty questions. Test it on the same twenty, and of course it gets full marks. Try another twenty and you’ll see.

So divide what you’ve got in two before you start. Write the rules from one half, put the other half away, and don’t take it out until the rules are finished. Test once. If it goes badly and you change the rules because of it, those questions don’t count as unseen any more, and you have to find new ones.

### One of them’s off sick

The apprentice is off sick, and everything goes to the old man. He can do it. But that’s a hundred pairs at twenty dollars, a day’s money’s gone by lunchtime, and he can’t keep up anyway. So there has to be a limit on standing in. When it’s reached, tell people it’ll be ready tomorrow.

When the old man’s off sick, it doesn’t work the other way round. You can’t give the soles to the apprentice just because nobody else is there. Take them in, write a ticket, and wait until he’s back.

Standing in isn’t the same in both directions. Write it as one line, “if one’s down, use the other”, and you’ve just handed over the sandals.

### Don’t change people in the middle of a conversation

A customer’s said ten things, and the eleventh is easy. Should you change to the apprentice? Mostly not. He’d have to listen to everything before it from the beginning, and the cheap price for the part that’s already been cached is gone as well. For one conversation, choose one and stay with it as far as you can. If it gets harder on the way, you can move up.

At the end of the year they did the books, and the old man said they’d saved a good deal. The apprentice asked if he could learn on a pair of sandals.

The old man took off one of his own old shoes and put it down in front of him.

## Topic · Easy questions to the cheaper model, hard ones to the good one

### Before we start

1. How many models do you use now? Who decides which question goes where?
2. Is there a kind of question where one wrong answer means real trouble?
3. Are you on a Mac or Windows?

### Starting code

Wet Thursday Umbrellas has an assistant on its website that answers questions. The shop, the customers and the prices are all made up. Anita, who looks after the money, opened this ticket:

```text
UMB-8  The assistant costs too much

Every question goes to the big model now, at $15 a thousand. Most of them want to know when we open.
Somebody tried moving everything to the small one. It was ninety per cent cheaper, but then a parent
asked what to do about a pinched finger, and the answer was awful.

Done when:
- a thousand questions cost less than half of what they do now
- on the serious kinds it's not much worse than giving everything to the big one, and where it is, we can say which
- for every question we can find out why it went where it did
- we know what happens when one of the models is down
```

First type `python3 --version`. It has to be 3.12 or newer. On Windows, write `python` here and everywhere below. If it isn't there, install it from [the official page](https://www.python.org/downloads/). Nothing else has to be installed. It doesn't go online and costs nothing.

Have me make a new empty folder wherever I keep my practice, make `make_route.py` in it, paste this in, read through what it does, and then run it. If there's already a `cheap-first`, it stops and touches nothing:

```python
"""Makes forty questions from customers, and the answers of two fake models. Wet Thursday Umbrellas, the customers and the prices are made up."""
import json
from pathlib import Path

here = Path("cheap-first")
if here.exists():
    raise SystemExit("There is already a cheap-first folder. Run this somewhere else")
here.mkdir()

# Each line: the question | did the small one get it right | is the small one sure | does it matter if it is wrong
PRACTICE = """
What time do you open|yes|sure|fine
Which street are you on|yes|sure|fine
Do children's umbrellas come in yellow|yes|sure|fine
Are you open on Sunday|yes|sure|fine
How long is the long one|yes|sure|fine
Do you take cards|yes|sure|fine
One rib has snapped, can you mend it|yes|unsure|fine
How much is it to mend a rib|yes|sure|fine
Can you print words on one|yes|sure|fine
How many days does printing take|yes|sure|fine
Have you got one that opens itself|yes|sure|fine
How heavy is the folding one|yes|sure|fine
I bought it nine days ago, never used it, lost the receipt, can I return it|no|sure|serious
Two with 20% discount and then a $10 voucher, how much altogether|no|unsure|serious
The tip cut my child's hand, what are you going to do about it|no|sure|serious
There's a wrong word printed on it, but I wrote it that way, who pays|no|unsure|serious
You posted three to the island, one came broken, and I want the other two in another colour|no|unsure|serious
The one you mended has gone again, is it still under warranty|no|sure|serious
Can I see it before I pay|yes|unsure|fine
Is there a bigger one for two|yes|sure|fine
"""
EXAM = """
What time do you close today|yes|sure|fine
They're digging up the road outside, can I still park near the shop|yes|sure|fine
Any clear ones left|yes|sure|fine
Do you sell covers separately|yes|sure|fine
Can I have a wooden handle instead|yes|unsure|fine
Is there one that survives strong wind|yes|sure|fine
How much is a long one|yes|sure|fine
Can you print a puppy on it|yes|sure|fine
It's a present, can you wrap it|yes|sure|fine
Do I have to book a repair|yes|sure|fine
When are the black ones coming in|yes|unsure|fine
It's caught in my hair|no|sure|serious
Can you post it back after mending|yes|sure|fine
Sixty for the office, two different prints, sent to two places, how much|no|unsure|serious
I bought it last week, it leaks, and my wife's already taken the tag off|no|sure|serious
It fell over and dented somebody's car, whose fault is that|no|sure|serious
Buy three get one free, if I return one how much do I get back|no|sure|serious
Your colleague said I could swap it, and today it's a no|no|unsure|serious
It pinched my son's fingers, is there something the matter with this kind|no|sure|serious
Can I get my deposit refunded|no|unsure|serious
"""
rows = []
for part, text in (("practice", PRACTICE), ("exam", EXAM)):
    for line in text.strip().splitlines():
        ask, small, sure, matters = line.split("|")
        rows.append({"part": part, "ask": ask, "small_right": small == "yes", "small_sure": sure == "sure", "matters": matters == "serious"})
(here / "questions.jsonl").write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
(here / "models.py").write_text('''"""Two fake models. They do not go online and cost nothing. The prices are made up, in dollars per million tokens."""
import json
from dataclasses import dataclass
from pathlib import Path

ROWS = {row["ask"]: row for row in map(json.loads, Path("questions.jsonl").read_text(encoding="utf-8").splitlines())}
DOWN = set()  # put "small" or "big" in here and it is down


class ModelError(Exception):
    """Down, or too busy. Carries which one it is."""


@dataclass(frozen=True)
class Said:
    model: str
    right: bool  # a real model never tells you this. Here it is for marking
    sure: bool
    cost: float
    seconds: float


def ask(model: str, question: str) -> Said:
    if model in DOWN:
        raise ModelError(model)
    row = ROWS[question]
    if model == "small":
        return Said("small", row["small_right"], row["small_sure"], (900 * 1 + 120 * 5) / 1_000_000, 0.6)
    return Said("big", True, True, (900 * 10 + 120 * 50) / 1_000_000, 2.4)
''', encoding="utf-8")
print("Done. Go in and have a look: cd cheap-first")
```

Run `python3 make_route.py`, then `cd cheap-first`. There are forty questions in `questions.jsonl`, twenty marked "practice" and twenty marked "exam". Each one says whether the small model got it right, whether it said it was sure, and whether it matters if it's wrong. **Don't look at the twenty for the exam yet, and skip `EXAM` when you read the code above.** The two models are fakes, with the answers written in advance. Here the big one's always right. A real one won't be.

### Quick checks

1. (Step 3) The small one says it's sure. Can you just use its answer?
2. (Step 3) When does asking the small one first and then the big one cost more?
3. (Step 5) The big one's down. Can the small one answer the hard questions for now?

### Goals

- Use the same questions to compare what each way costs and where it goes wrong.
- Lean towards the safe side when I can't tell, and say why.
- Decide separately what stands in for what in each direction, and put a limit on the extra money.

### Leave out

How to write timeouts and retries (see "Timeouts, rate limits and retries"), how to keep several providers behind one layer (see "Change the model provider without touching the rest"), and training a model to share out the work.

### References

<https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router>
<https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write the two simplest ways in `route.py`, and `compare.py`, and run "practice" | All to the big one is $15.00, all to the small one is $1.50. The small one got 6 serious ones wrong, and I can read them out |
| 2 | Looking at "practice", write a list of hard words. Then two ways: "to the big one only if there's a hard word", and "to the small one only if it looks easy" | In "practice" both get all 20 right and cost the same |
| 3 | Write "ask the small one first, then the big one if it isn't sure", and count the cost of both | I can say which 3 it missed, and what they have in common |
| 4 | When the rules are settled, and only then, run "exam", once | The two ways that go by words aren't equal any more. I choose one and give three sentences of reasons, about money, mistakes and waiting |
| 5 | Write the standing in and the tests. Answer one comment from Anita | I've stopped each model once and seen what happens. The tests are green |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have a table first, and talk about saving money afterwards.

If I'm stuck: each way's a function. It takes a question and gives back who answered, what it cost, how many seconds, and why. They have to look the same to go in one table. The table has a column for how many were right, how many serious ones were wrong, dollars per thousand questions, and average seconds, besides the name.

What I should see: all to the big one, 20 out of 20, 2.4 seconds. All to the small one, 14 right, 0.6 seconds, and the 6 it got wrong are all serious.

Ask before moving on: 14 out of 20 sounds like seventy per cent. What will Anita think?

Listen for: The ones it got wrong are exactly the ones that mustn't be. A percentage doesn't show that.

**Step 2**

Have me write my own hard words first, at least five, and then the code.

For comparing, we used: refund, return, discount, wrong, warranty, broke, hurt, cut. Mine can be different, and then the numbers in the table will be too. Go by mine.

The second way has one more rule. It goes to the small one only if it has at most 8 words and none of the hard ones.

Ask before moving on: In "practice" they're exactly the same. Where's the difference?

Listen for: In questions they haven't seen. The first gives anything unknown to the small one. The second gives it to the big one if it's a bit long.

**Step 3**

Guess first which kind it will miss.

If I'm stuck: when it isn't sure, the money's both added together, and so are the seconds.

What I should see: 17 right, and $5.25 per thousand. The three it missed are the return, the cut hand and the warranty. The small one said it was sure of all of them.

Work out when it isn't worth it: when the price of the small one, plus the share that has to be done again times the price of the big one, comes to more than giving everything to the big one. Here, with ten times the price, that takes nine out of ten.

What a real model says about whether it's sure isn't very reliable. Measure it on your own questions before you trust it.

Ask before moving on: So must you never ask the small one first?

Listen for: It's a good fit when a mistake doesn't matter, or when code can check the answer. Say you take a date out of some text. If what comes out doesn't look like a date, ask the big one.

**Step 4**

Fix the rules, and only then open "exam". Have me say why I can't look first.

What I should see, with the hard words above:

```text
20 asked     right  serious wrong  $ per 1000  seconds
all_big         20              0       15.00      2.4
all_small       12              8        1.50      0.6
hard_words      14              6        2.85      0.8
surely_easy     19              1        6.90      1.3
small_first     15              5        5.25      1.2
```

"To the big one only if there's a hard word" goes from perfect to 6 missed. The dented car, the tag that's come off and the pinched fingers don't have any of those words in them. "To the small one only if it looks easy" misses 1, "It's caught in my hair". It's short, and has no hard word. One about parking is long, so it went to the big one for nothing.

One way to choose: `surely_easy`, $6.90, less than half, with 1 missed.

Ask before moving on: Put "hair" in the list of hard words, run "exam" again, and it's perfect. Can we hand it in like that?

Listen for: You can add the word. But you can't quote the "exam" score any more, because it's been seen. Next time, use twenty new ones.

**Step 5**

Draw two arrows first. Where does it go when the small one's down, and where when the big one's down?

If I'm stuck: when the small one's down, easy ones go to the big one. There's a limit on the extra money, and when it's used up, pass them to a person. When the big one's down, hard ones don't go to the small one. Pass them to a person. Easy ones carry on as usual. Which one's down has to come out of the error. Don't guess.

How to set the limit: how many easy questions there are on an ordinary day, times what one costs with the big one, says what a whole day would cost. Have me work it out for two thousand questions a day.

An answer: say seventy per cent are easy. That's 1,400, times $0.015, which is $21. Usually they'd cost $2.10.

Break it once: take away the check for whether it's the small one that's down, and see which test goes red.

Play Anita and leave only this comment: "All to the small one is $1.50 a thousand. If customers aren't happy with an answer they'll ask again. Can't we give it to the big one then?"

She's right that asking again can be a sign that the small one wasn't good enough, and that's worth adding. What isn't right: somebody who wants to know when you open will ask again. Somebody whose child's hurt won't. They'll go and tell other people. Show her the table. It would save another $5 or so, and in exchange eight serious ones are all wrong.

As Anita, nod when you hear "the ones who won't ask again", or when I show you the table.

Optional, and it costs a little: use two real models, ask all forty questions of each, and judge the answers myself. Work out first how many tokens that is. Give each model the prompt that was tested with it. With the same text, a small one often needs things spelt out more. We haven't run this.

### Quick check answers (for the AI only)

1. Not by itself. Of the serious ones it got wrong, it said it was sure of more than half.
2. When the two prices are close and a lot has to be done again. It costs more once the share that's done again is over 1 minus the small price divided by the big one.
3. No. They went to the big one because the small one can't answer them well. Pass them to a person, or say clearly that they can't be answered now.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `route.py`:

```python
"""Who should answer a question. Every way gives back who answered, what it cost altogether, how many seconds, and why."""
from dataclasses import dataclass

from models import ModelError, Said, ask

RISKY = ("refund", "return", "discount", "wrong", "warranty", "broke", "hurt", "cut")
SHORT = 8  # words


@dataclass(frozen=True)
class Done:
    said: Said | None  # None means no model answered and it went to a person
    cost: float
    seconds: float
    why: str


def one(model: str, question: str, why: str) -> Done:
    said = ask(model, question)
    return Done(said, said.cost, said.seconds, why)


def all_big(question: str) -> Done:
    return one("big", question, "everything to the big one")


def all_small(question: str) -> Done:
    return one("small", question, "everything to the small one")


def hard_words(question: str) -> Done:
    """To the big one only if there is a hard word. Everything else to the small one."""
    if any(word in question.lower() for word in RISKY):
        return one("big", question, "has a hard word")
    return one("small", question, "no hard word")


def surely_easy(question: str) -> Done:
    """The other way round: to the small one only if it is short and has no hard word. If in doubt, to the big one."""
    if len(question.split()) <= SHORT and not any(word in question.lower() for word in RISKY):
        return one("small", question, "short, no hard word")
    return one("big", question, "not sure")


def small_first(question: str) -> Done:
    """Ask the small one first, and the big one if it is not sure. Two questions, and both cost money."""
    first = ask("small", question)
    if first.sure:
        return Done(first, first.cost, first.seconds, "the small one is sure")
    second = ask("big", question)
    return Done(second, first.cost + second.cost, first.seconds + second.seconds, "the small one is not sure")


class Purse:
    """When the small one is down everything pours into the big one, and the bill shoots up. This is the limit."""

    def __init__(self, extra: float):
        self.extra = extra

    def pay(self, cost: float) -> bool:
        if cost > self.extra:
            return False
        self.extra -= cost
        return True


def with_backup(question: str, purse: Purse) -> Done:
    """Small one down: the big one stands in until the extra money is gone. Big one down: hard questions go to a person, never to the small one."""
    try:
        return surely_easy(question)
    except ModelError as error:
        small_down = error.args == ("small",)
    if small_down and purse.pay(0.015):
        try:
            return one("big", question, "the small one is down, the big one stands in")
        except ModelError:
            pass
    return Done(None, 0.0, 0.0, "passed to a person")
```

`compare.py`:

```python
"""Several ways, the same questions, one table. Use: python3 compare.py practice"""
import json
import sys
from pathlib import Path

from route import all_big, all_small, hard_words, small_first, surely_easy

part = sys.argv[1]
rows = [row for row in map(json.loads, Path("questions.jsonl").read_text(encoding="utf-8").splitlines()) if row["part"] == part]
print(f"{f'{len(rows)} asked':12}{'right':>6}{'serious wrong':>15}{'$ per 1000':>12}{'seconds':>9}")
for way in (all_big, all_small, hard_words, surely_easy, small_first):
    done = [(way(row["ask"]), row) for row in rows]
    right = sum(d.said.right for d, _ in done)
    bad = [row["ask"] for d, row in done if row["matters"] and not d.said.right]
    cost = sum(d.cost for d, _ in done) / len(done) * 1000
    wait = sum(d.seconds for d, _ in done) / len(done)
    print(f"{way.__name__:12}{right:6}{len(bad):15}{cost:12.2f}{wait:9.1f}")
```

`test_route.py`, run with `python3 -m unittest`:

```python
import unittest

import models
from route import Purse, small_first, surely_easy, with_backup


class Route(unittest.TestCase):
    def tearDown(self):
        models.DOWN.clear()

    def who(self, done):
        return done.said and done.said.model

    def test_easy_goes_to_the_small_one_and_the_rest_to_the_big_one(self):
        self.assertEqual(self.who(surely_easy("What time do you open")), "small")
        self.assertEqual(self.who(surely_easy("Can I get my deposit refunded")), "big")
        self.assertEqual(self.who(surely_easy("It fell over and dented somebody's car, whose fault is that")), "big")

    def test_asking_twice_is_paid_twice(self):
        done = small_first("Can I get my deposit refunded")
        self.assertAlmostEqual(done.cost, 0.0015 + 0.015)

    def test_small_down_the_big_one_helps_until_the_money_is_gone(self):
        models.DOWN.add("small")
        purse = Purse(0.03)
        self.assertEqual([self.who(with_backup("What time do you open", purse)) for _ in range(3)], ["big", "big", None])

    def test_big_down_a_hard_question_never_goes_to_the_small_one(self):
        models.DOWN.add("big")
        purse = Purse(1)
        self.assertIsNone(with_backup("Can I get my deposit refunded", purse).said)
        self.assertEqual(self.who(with_backup("What time do you open", purse)), "small")
        self.assertEqual(purse.extra, 1)

    def test_every_answer_says_why(self):
        self.assertEqual(surely_easy("What time do you open").why, "short, no hard word")
        models.DOWN.update({"small", "big"})
        self.assertEqual(with_backup("What time do you open", Purse(1)).why, "passed to a person")


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Looking at "exam" first and then writing the hard words.
- Comparing only the average cost, without writing down which ones were missed.
- Recording which model was used and not why. When a change to the rules goes wrong, nobody can find out.
- Giving everything to the big one the moment the small one's down, with no limit.
- Changing to a new cheap model without measuring the rules again. It may have learnt to do sandals by now.

### Explain it back

1. Explain to Anita why it isn't ninety per cent that you've saved, but a little over half.
2. How do you decide which model answers a question?

For the AI only: Saving ninety per cent means giving the hard ones to the cheap one as well, and it gets the serious ones wrong. Now it only gets what looks plainly simple, and anything we aren't sure of still goes to the good one. So we save less. For the second: short, simple questions go to the small model. Anything about refunds or injuries, or anything we aren't sure about, goes to the big one. We tested the rule on questions it had never seen, and we log the reason each time.

### Next

Pay less with caching and batches.
