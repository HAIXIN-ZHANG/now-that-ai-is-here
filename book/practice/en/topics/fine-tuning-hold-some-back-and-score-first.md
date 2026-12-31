---
name: Keep a test back, and take it once before you start
line: She knew the cassette by heart. Then somebody else did the talking.
need: Can write a little Python (functions, dictionaries, reading and writing files). It helps to have done “Make the examples, and wash them”
time: 55 min
out: Three sets of examples kept apart, a test that nobody’s looked at, and a line written down before you start that says how many have to be right for it to be worth it
checked: 2026-12-31
---
## Explanation

Before her Italian exam, my cousin listened to a cassette every evening. Twenty little conversations, for a whole winter.

By the end, all the man on the cassette had to say was “Excuse me, could you tell me”, and she’d already ticked it: the railway station. Twenty conversations, all twenty right.

On the day of the exam, a different man came out of the loudspeaker.

### Knowing it by heart, and being able to listen

Fine-tuning means letting a model look at the examples many times over. When it’s seen them often enough, there are two ways it can have got better. One is that it’s really learned how to judge. The other is that it knows these few hundred by heart. Give it the same questions again, and either way the score’s just as high.

So before you train, take some of them out first and put them to one side, and nobody touches those during the training. At the end you test it on them, and what you’re testing then is whether it can listen.

You have to take them out **before you start**. If you train first and go looking for questions afterwards, all that’s left is what it’s already seen.

### New questions, same people

“Just take a hundred at random for the test.” That sounds fair. But examples often come in strings. The same customer asked three times over. All the orders from one shop were written by the same person. The same book was listed twice.

If you draw them one at a time, two of the three are in the training pile, and one’s in the test. It’s never seen the question, but the person’s an old friend. The score’s lovely, and then you go live, and everybody who comes in is new, and down it goes.

So when you draw, take out a whole person at a time. Either all of them is on the training side, or all of them is on the test side. What you draw by depends on what’ll be coming later. If it’s new customers who’ll be coming, draw by customer. If it’s next month’s orders, go by date, and test on the last month.

### And the test has to look like the real thing

It isn’t enough to draw fairly, it has to look right as well. The kinds that’ll really turn up have to be in the test, above all the ones that are rare and matter a lot. If only one in a hundred is about a refund and you draw twenty, there’s very likely not a single one in there, and then you’ve never tested refunds at all.

You can keep back a few extra of the rare ones on purpose. Only, when you report the score, report them separately: so many right of the ordinary ones, so many right of the ones that matter. If you stir it all into one number, two of the important ones can be wrong, and nobody can see it.

And have somebody go over the answers once more. If three of the answers in the test are wrong themselves, then whoever does best loses exactly three points for it.

### Three sets, not two

While you’re training there’s always something to choose: is three times through better, or six? Every time you choose, you have a look at the test score, and after ten times you know the test by heart. Not the model. You.

So take out one more small set, just for choosing:

- **To train on.** Look at it as much as you like.
- **To choose with.** Every time you try something, compare on this one.
- **To test on.** Open it once, at the very end.

If you’re not happy after the test and you go back and change something, you’ll need a new test next time.

### Test it once before any training

“After training, it gets eighty per cent right.” Is that good? That depends on what it was before.

You need at least two scores underneath it. One’s the silliest way there is, which is to say the most common grade every time. The other’s whatever you’re using now. If what you’ve trained only gets one more right than what you’ve already got, those few weeks were for nothing.

How many more have to be right for it to be really better? When there aren’t many questions, luck takes up a lot of the room:

```python
for asked, good in ((20, 15), (80, 60), (320, 240)):
    rate = good / asked
    swing = 2 * (rate * (1 - rate) / asked) ** 0.5
    print(f"{good} right out of {asked}: somewhere between {rate - swing:.0%} and {rate + swing:.0%}")
```

It prints:

```text
15 right out of 20: somewhere between 56% and 94%
60 right out of 80: somewhere between 65% and 85%
240 right out of 320: somewhere between 70% and 80%
```

All of them got three quarters right. The one with twenty questions has told you next to nothing. This is a rough sum, and it only works if the questions haven’t got much to do with each other. But for reminding yourself not to be happy about one more, it’ll do.

### Write it down first, and then start

What score it has to get for you to keep it, write that down before the training, with the date. If you leave it until afterwards, people are very good at putting in a word for themselves. Sixty per cent isn’t bad either, really, when you think how quick it is.

My cousin’s exam went so-so. On the day the results came, she turned the cassette over.

There were another twenty conversations on the back. She’d never listened to any of them.

## Topic · Keep a test back, and take it once before you start

### Before we start

1. Have you ever got everything right in practice, and then the real thing went badly? What did you think it was, afterwards?
2. Are you on a Mac or on Windows?

### Starting code

“Grey Whale Books” is made up, and the descriptions in it were put together by a program, so that there are enough of them and there's nothing from real people in there. The ticket:

```text
WHALE-21  Put the test aside first

Jo tried the simplest way there is: when a new one comes in, find the record that's most like it, and copy its grade.
All 64 out of 64, says Jo, and there's no need for any fine-tuning.

Marnie: Really? Then what are we still doing here?

Done means:
- we can say where the 64 comes from, and whether we believe it
- there's a test that nobody looks at from today on
- it's written down: how many have to be right after training for it to be worth it
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's nothing else to install, and no network.

Make a new folder called `whale-tune`, or use another name if there's one already. We need it again next time, so don't delete it. In it make `make_examples.py`, and paste this in as it is:

```python
"""Six hundred and forty made-up descriptions with their grades, written to examples.jsonl. No real sellers, and no real books."""
import json
import random
import sys
from pathlib import Path

GRADES = ["as new", "good", "worn", "damaged"]
FRESH = ["still in the plastic", "bought it and never opened it", "brand new", "not read, it's been in a cupboard all this time",
         "took the plastic off, never read it", "just like in the shop"]
READ = ["read once, nothing wrong with it", "read twice, I'm careful with my books", "read, nice and clean",
        "been through it a few times, no problems", "finished it, looked after it well", "normal reading"]
MARKS = {  # for each kind of mark: the best grade it can still get, and a few ways of saying it
    "stamp": (2, ["there's a library stamp", "ex-library, it's been stamped", "a school library's mark on the title page",
                  "the library threw it out, it has a number on it"]),
    "writing": (2, ["a name on the first page, in pen", "some lines in biro", "a lot of highlighter",
                    "the last owner wrote a few words in the front"]),
    "folds": (2, ["a few pages have their corners turned down", "the corners of the cover are bent",
                  "there's a crease down the middle", "lots of dog-ears"]),
    "yellow": (2, ["the paper's gone yellow", "yellow spots along the edge", "it's been lying around, the pages have yellowed",
                   "yellow all round the outside"]),
    "water": (3, ["a small water mark on the back", "got a bit of rain on it, it's dry now",
                  "it's been in the bath, you can still read it all", "a tide line on the bottom half"]),
    "missing": (3, ["the last page is gone", "no contents page any more", "somebody cut out one of the pictures",
                    "two pages missing, you can follow it without them"]),
    "loose": (3, ["the glue's gone", "the spine's cracked, a few pages are coming out", "falls apart when you open it",
                  "the thread's broken, it's in two halves"]),
}
HARMLESS = ["a few pencil marks, they rub out", "signed by the author", "the bookmark that came with it is gone",
            "it's heavy, postage is extra", "only selling because I bought it twice", "moving house, priced to go"]
JACKET = ["lost the dust jacket", "no dust jacket", "the jacket's gone"]


def grade(fresh, marks, no_jacket):
    worst = max([0 if fresh else 1] + [MARKS[m][0] for m in marks])
    return GRADES[min(worst + no_jacket, 3)]


def make(seed=11, sellers=40, books=8):
    pick = random.Random(seed)
    rows = []
    for seller in range(1, sellers + 1):
        habit = {name: pick.choice(words) for name, (_, words) in MARKS.items()}  # one person always says it the same way
        for book in range(1, books + 1):
            fresh = pick.random() < 0.5
            marks = pick.sample(list(MARKS), pick.choice([0, 0, 0, 1, 1, 2]))
            no_jacket = pick.random() < 0.2
            parts = [pick.choice(FRESH if fresh else READ)] + [habit[m] for m in marks]
            if no_jacket:
                parts.append(pick.choice(JACKET))
            if pick.random() < 0.5:
                parts.append(pick.choice(HARMLESS))
            for again in range(2):  # it didn't sell, so it's listed again a few days later, in a different order
                pick.shuffle(parts)
                rows.append({"seller": f"s{seller:02}", "book": f"s{seller:02}-{book}",
                             "text": ", ".join(parts), "grade": grade(fresh, marks, no_jacket)})
    return rows


if __name__ == "__main__":
    out = Path("examples.jsonl")
    if out.exists():
        sys.exit("There is an examples.jsonl already. Nothing was changed.")
    rows = make()
    out.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    print("wrote", len(rows), "examples")
```

Type `python3 make_examples.py`. If it says “wrote 640 examples”, it's right.

### Quick checks

1. (Step 2) You want to teach AI to know your own cat. You took fifty photos one after the other in the same afternoon, and picked out ten at random for the test. It gets full marks. What does that tell you?
2. (Step 3) What it'll have to judge is next year's contracts, and you've got five years of them. How do you keep back a test?
3. (Step 5) You tried all three ways on the test, took the one with the highest score, and that's the score you report. What's wrong with that?

### Goals

- See that “just draw at random” lets things leak, and prove it with a number.
- Split by seller into three sets: to train on, to choose with, to test on.
- Give the silliest way a score, and put it underneath.
- Write down before starting how many have to be right for it to be worth it.

### Leave out

How to collect test questions for a prompt, that's in “Collect test cases before changing a prompt”. Here there's only one new thing: the side that's trained mustn't have seen the test.

### References

<https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data>
<https://scikit-learn.org/stable/common_pitfalls.html#data-leakage>
<https://docs.python.org/3/library/random.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open `examples.jsonl` and look at the first twenty | I can say how often each book turns up, and whether things from the same seller sound alike |
| 2 | Write `check.py`: Jo's way, drawing 64 one at a time for the test | It prints 64 / 64. I've found a test question whose twin is in the training pile |
| 3 | Write `split.py`: keep one of each book, and split by seller into three sets | The sets are 224, 32 and 64. No seller is in two of them |
| 4 | Test Jo's way again on the new test, and then score “say the most common one every time” | 38 / 64 and 19 / 64. One sentence that says how 64 turned into 38 |
| 5 | Write `plan.md`: how many have to be right for us to keep it, and what the test's fingerprint is. Then answer a comment | The number was written before starting, with a date. I can say why it isn't “one more than 38 will do” |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: look at how the data came about, and only then decide how to draw.

What I should see: there are two of each book, with nearly the same words in a different order. When the same seller talks about the same kind of mark, it's always the same sentence.

Ask before moving on: The ones that'll be coming later, are they old sellers or new ones?

Listen for: Both, but it's the new ones that are hard. Test it on new ones, and with the old ones it can only do better.

**Step 2**

Tell me first: Jo wasn't lying. It really was 64.

Hints in order: “like it” can be worked out this way: cut each description into its words, and see how much of the two piles is the same. Shuffle with `random.Random(3).sample` first, use the first 64 for the test and the rest for training. To find a twin, take the `book` of a test question, and look for the same one in the training pile.

What I should see: 64 / 64. With other seeds it's between 60 and 64.

Ask before moving on: Does this way know anything about the condition of books?

Listen for: No. All it can do is look up old records. When it finds one, it looks as if it did.

**Step 3**

Hints in order: shuffle the sellers' names first. The first 8 are for the test, the next 4 for choosing, and the 28 that are left for training. Keep one of each book only, with `book` as the key in a dictionary. To check it, put the sellers of the three sets into three sets in Python, and no two of them may have anything in common.

Once they're split, save them as files. From then on read the files every time, and don't draw them again.

Ask before moving on: What if we only split by book, and not by seller. Would that be enough?

Listen for: No. The twins would be apart, but the same person's pet sentences would still be on both sides.

**Step 4**

What I should see: copying the one that's most like it, 38 / 64. Saying “damaged” every time, 19 / 64. If you split with other seeds, the copying gets between 34 and 47.

The 26 that went missing are what had leaked. What it can really do is 38, and not 64.

Be sure to say: the sentences in here were put together by a program, so the difference is especially big. How much leaks in real data, there's no telling, and you have to measure it yourself.

Ask before moving on: So is Jo's way no use?

Listen for: It is some use, it's a score to put underneath. If what we train only gets 41, we'd be better off with Jo's.

**Step 5**

Tell me first: with 64 questions and a bit over seventy per cent right, luck's worth about 7 either way. So it has to be at least seven or eight more than 38 before we can say that it's really better.

Hints in order: Marnie doesn't only care how many are right, but also which mistake matters most. If a damaged one is called as new, the customer sends it back. Count those separately. For the fingerprint, run `hashlib.sha256` over `test.jsonl` and write that in the plan. Then we can see if anybody's touched the test.

What the plan might look like: “Decided 2026-12-31. We only go on if it gets 45 or more right out of 64, and not one damaged book is called as new. If it doesn't, we use something else.”

The comment: “It's all split up now, so after each round of training I could try it on the test, and take the best round. Isn't that more exact?”

I should come up with: then the test turns into the set we choose with, and the score we've chosen comes out too high. Choose the round with the set of 32, and open the 64 once, at the end.

### Quick check answers (for the AI only)

1. That it knows that afternoon. Photos taken one after the other are nearly the same. Try it on another sofa, on another evening.
2. Split by date. Keep the last year for the test, train on the four before that, and don't mix them.
3. You chose and tested on the same set, so the score you report is too high. Test it once more on something that hasn't been touched.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `split.py`, which we need again next time:

```python
"""Three parts, split by seller: to train on, to choose with, to test on. Each seller is in one part only, and each book is kept once."""
import json
import random


def load(name):
    with open(name, encoding="utf-8") as lines:
        return [json.loads(line) for line in lines]


def save(name, rows):
    with open(name, "w", encoding="utf-8") as out:
        out.writelines(json.dumps(row) + "\n" for row in rows)


def by_seller(rows, test=8, dev=4, seed=3):
    names = sorted({row["seller"] for row in rows})
    random.Random(seed).shuffle(names)
    groups = {"test": names[:test], "dev": names[test:test + dev], "train": names[test + dev:]}
    once = list({row["book"]: row for row in rows}.values())
    return {name: [row for row in once if row["seller"] in who] for name, who in groups.items()}


if __name__ == "__main__":
    for name, rows in by_seller(load("examples.jsonl")).items():
        save(name + ".jsonl", rows)
        print(name, len(rows))
```

`check.py`:

```python
import hashlib
import random
from collections import Counter
from pathlib import Path

from split import by_seller, load, save


def pieces(text):
    return set(text.replace(",", "").split())


def copycat(train):
    """Doesn't understand a thing: finds the one that's most like it, and copies its answer."""
    seen = [(pieces(row["text"]), row["grade"]) for row in train]

    def guess(text):
        mine = pieces(text)
        return max(seen, key=lambda one: len(mine & one[0]) / len(mine | one[0]))[1]
    return guess


def right(guess, rows):
    return sum(guess(row["text"]) == row["grade"] for row in rows)


if __name__ == "__main__":
    rows = load("examples.jsonl")
    mixed = random.Random(3).sample(rows, len(rows))
    print("drawn one at a time:", right(copycat(mixed[64:]), mixed[:64]), "/ 64")

    parts = by_seller(rows)
    train, test = parts["train"], parts["test"]
    print("drawn one seller at a time:", right(copycat(train), test), "/", len(test))
    most = Counter(row["grade"] for row in train).most_common(1)[0][0]
    print("say", most, "every time:", right(lambda text: most, test), "/", len(test))

    for name, part in parts.items():
        save(name + ".jsonl", part)
        print(name, len(part))
    print("fingerprint of the test:", hashlib.sha256(Path("test.jsonl").read_bytes()).hexdigest()[:12])
```

### Common mistakes (for the AI only)

- Training first, and drawing the test afterwards.
- Only taking out the ones that are exactly the same. The twins in a different order are still on both sides.
- Drawing again every time it runs. Today's 40 and yesterday's 38 aren't from the same test.
- Only writing “80% accurate”, and not how many questions there were or what's underneath.

### Explain it back

Explain it to Marnie: Jo got 64, and you say that what it can really do is 38. What makes you say that? And how do you make sure your test set is honest?

For the AI only: 56 of Jo's 64 have a twin in the old records they were looked up in. Take sellers it's never seen before, and the same way only gets 38. Most of what's coming will be from new sellers. In general, I split by group, not by row, so the same customer never appears on both sides. I set the test set aside before any training, tune on a separate dev set, and open the test set once. I also score a dumb baseline, so the number means something.

### Next

The test's locked away, and it's written down how many have to be right. This time, we really train.
