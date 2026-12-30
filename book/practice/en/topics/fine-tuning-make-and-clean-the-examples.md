---
name: Make the examples, and wash them
line: The parrot learned to say hello. It learned the cough as well.
need: Can write a little Python (loops, functions, dictionaries, reading and writing files). It helps to have done “Before you fine-tune, read the ones it got wrong”
time: 55 min
out: A washed set of examples, a table that says which ones were thrown out and why, and a sentence that says clearly what’s still missing
checked: 2026-12-31
---
## Explanation

The man next door got a parrot, and he wanted to teach it to say hello. He was at work all day, so he recorded himself, put the thing next to the cage, and let it play over and over.

After a month the parrot could do it. “Hello,” it said. Then there was a little gap, and it coughed twice, and then came the sound of a drawer being shut. It did that one very well.

He went back and listened to the recording. It was all on there.

### It doesn’t know which part you wanted to teach it

An example for fine-tuning is a question and an answer: when you show it this, it should say that. You put a few hundred of them together, and the model goes through them again and again, until what it says is about right.

It won’t ask you, “Am I supposed to learn this too?” Whatever’s in every one of them, it learns. If the examples are always polite, it’s polite. If they always spell the same word wrong, so does it. When you’re writing instructions and you leave something out, you can add a sentence. If it’s been trained in, you have to train it all over again to get it out.

So before you do any training, most of the work goes into the recording.

### What an example looks like

The usual way’s one to a line, with a little conversation in it:

```json
{"messages": [{"role": "user", "content": "What time do you close?"}, {"role": "assistant", "content": "Nine. A bit earlier on Sundays, six."}]}
```

When you really use it later on, there’ll be a sentence in front that says what the job is, something like “You work in the shop. Keep it short.” That sentence has to be in every example too, word for word the same. If you train it on one and then use another, it’ll stand there for a moment, wondering who you are.

And write the answer the way you’d really like to get it. If you want it to write one word, there’s one word in the example, and not “I hope this helps” after it.

### Five kinds to pick out

| What to pick out | What happens if you don’t |
|---|---|
| The same sentence, many times over | It thinks that one’s especially important |
| The same sentence with two answers | It believes a bit of both, and answers as if it were tossing a coin |
| From before the rule was changed | The old rule comes back to life |
| The answer’s already in the question | It learns to look for those words, and not to judge |
| Even a person couldn’t answer from this alone | It learns to guess, and to be very sure about it |

With the second kind, don’t choose the one you like better and keep it. Put both answers aside and go and ask. When you’ve asked, put one of them back.

### Names and phone numbers: once they’re trained in, you can’t get them out

If there’s a phone number in a table, you delete that box, and it’s gone. In a trained model there’s no box to delete. You can only throw the model away and train another one. And one day it may say it out loud, to somebody else.

So covering them up comes before the training. With phone numbers and order numbers there’s a pattern, and a program can find most of them. A name has no pattern. With “for Billie”, a program can’t see whether that’s a person or a book. For that you need people, looking at one after another. And when they’re covered up, look again. Don’t believe that it’s done just because the program says so.

And there’s something that comes even before that. Customers said these things to the shop. Whether you may train on them, ask whoever’s in charge of that first.

### Count how many of each kind you’ve got

```python
from collections import Counter

told = ["opening", "opening", "address", "opening", "refund", "opening", "address", "opening", "opening", "opening"]
count = Counter(told)

print(dict(count))
print("say opening to everything, and you're right", count["opening"], "times")
```

It prints:

```text
{'opening': 7, 'address': 2, 'refund': 1}
say opening to everything, and you're right 7 times
```

Out of ten, there’s only one about a refund. When it’s been through them all, the least trouble for it is to say “opening” for ever, and it’ll still get seven right. And the refund’s the one you can least afford to get wrong.

If there’s too little of one kind, you have to go and find more, real ones, and all different. If you copy that one out ten times, the count looks nice, and what it’s learned is still that one.

### How many are enough?

There’s no exact number. With a few dozen, you can see whether it’s any use at all. With a few hundred, you can often see whether it’s good or bad. What matters more than how many is whether they’re clean. Five hundred with fifty wrong ones in them aren’t as good as four hundred that are all right.

And don’t really throw away what you throw out. Write down which one it was, and why. In two months somebody’s going to ask, “Where’s that one of Walter’s?”, and you’ll have an answer.

The man next door made another recording. He shut the doors and the windows, and only said hello.

The parrot’s learned that one too. These days it says hello, coughs twice, shuts the drawer, and says hello again.

## Topic · Make the examples, and wash them

### Before we start

1. Have you got a table somewhere that's been going for years, with everybody writing in it? Which column's the messiest?
2. Are you on a Mac or on Windows?

### Starting code

“Grey Whale Books” and all the people in it are made up. A seller writes a line about the condition, and Walter gives it a grade: as new, good, worn or damaged. The ticket:

```text
WHALE-20  Wash Walter's old records

The rules are settled and it gets the photo now, and it still keeps getting the same few kinds wrong.
Marnie says we can try fine-tuning once.
First turn Walter's records from the last six months into examples we can train on.

Jo: We changed a rule on 1 March. Anything with a water mark used to be worn, and now it's damaged.
I think there are customers' phone numbers in some of them.

Done means:
- every one we keep, we'd be happy to show Marnie
- with the ones we throw out, we can say why
- we can say which grade we haven't got enough of
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's nothing else to install, and no network.

Make a new folder called `whale-clean`, or use another name if there's one already. In it make `raw.py`, and paste this in as it is:

```python
"""Walter's old records: date|what the seller wrote|the grade. The people, phone numbers and books are made up.
The rule changed on 2026-03-01: anything with a water mark went from worn to damaged."""

RAW = """
2025-11-02|Read it once, nothing wrong|good
2025-11-05|Got rained on, there's a mark on the back|worn
2025-11-09|Never opened, still in the plastic|as new
2025-12-01|Pages have yellowed, corners turned down|worn
2025-12-03|It's been in water, dried it out|worn
2026-01-08|Bought it, didn't read it|as new
2026-01-15|Name in it in pen|worn
2026-02-11|Water mark in the bottom corner|worn
2026-02-20|Read it twice, looked after it|good
2026-03-02|Got rained on, there's a mark on the back|damaged
2026-03-04|Read it once, nothing wrong|good
2026-03-04|Read it once,  nothing wrong.|good
2026-03-06|Still wrapped, phone 0491 570 006, needs to go|as new
2026-03-09|A few pages of highlighter|worn
2026-03-10|Condition as pictured|worn
2026-03-12|I'd call this one good, read once|good
2026-03-15|Read it, there's a dedication in the front: for Billie, happy birthday|worn
2026-03-18|Not opened|as new
2026-03-20|Smells of cigarettes, otherwise fine|worn
2026-03-21|Inside looks untouched, cover's faded|good
2026-03-27|Smells of cigarettes, otherwise fine|good
2026-04-02|Last page is missing|damage
2026-04-03|Been through it, clean|good
2026-04-05|Yellow spots along the edges|worn
2026-04-08|WhatsApp whale_demo_22, haven't read it|as new
2026-04-11|Same again|good
2026-04-12|Ex-library, stamped|worn
2026-04-15|Finished it, kept it nicely|good
2026-04-19|Lots of corners turned down|worn
2026-04-20|Opened the plastic, didn't read it|as new
2026-04-22|Lines in biro|worn
2026-04-25|Normal reading, no problems|good
2026-04-28|Not read, it's been in a cupboard|as new
2026-05-01|Spine's cracked, two pages have fallen out|damaged
2026-05-03|Paper's gone yellow, I've read it|worn
2026-05-06|Been through it once, phone 0491 570 156 ask for Leo|good
2026-05-08||worn
2026-05-10|Bought it twice, never opened|as new
"""

rows = [dict(zip(("day", "text", "grade"), line.split("|"))) for line in RAW.strip().split("\n")]
```

### Quick checks

1. (Step 2) Somebody writes “I need an invoice”, and three people at the help desk have answered it in three different ways. Can you take the one from whoever's been there longest, and train on that?
2. (Step 3) The program has covered up all the phone numbers. You search, and there isn't a single figure left. What might still be in there?
3. (Step 4) There are only two complaints. What happens if you have AI make up another hundred like them, so that the number looks right?

### Goals

- Turn a messy set of records into examples with a question and an answer, one to a line.
- Pick out the ones that are there twice, contradict each other, are out of date, give the answer away, or can't be judged.
- Cover up phone numbers and the like before training, and know what a program can't cover.
- Count how many there are of each grade, and say what's still missing.

### Leave out

Keeping test questions back and scoring, that's the next topic. Really training it once is the one after that. How to choose a few examples for the instructions, that's in “Give examples”.

### References

<https://huggingface.co/docs/transformers/chat_templating>
<https://docs.python.org/3/library/json.html>
<https://docs.python.org/3/library/re.html>
<https://csrc.nist.gov/pubs/ai/100/2/e2025/final>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read all 38 from beginning to end, and write down what doesn't look right | At least four things that aren't right, and I can point to one of each |
| 2 | Write `clean.py`: a grade nobody knows, can't be judged, the answer's in the question, graded under the old rule, contradicts another, there twice. Each with its own reason | 38 went in, 27 stay, 11 are thrown out. There's a reason for each one thrown out |
| 3 | Cover up the phone numbers and the like, and then go through what's left with my own eyes | Searching for `0491` and `whale_demo` finds nothing. I can say which one the program missed |
| 4 | Write `examples.jsonl` and `dropped.csv`, and count how many there are of each grade | All 27 lines can be read back in. I can say which grade has only 3, and what I'd do about it |
| 5 | Write half a page on the ticket, and answer a comment | How many stay, how many were thrown out, what we have to ask Walter, what's still missing |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: read first, and write the program afterwards. A program only looks for the kinds you've thought of.

What I should find: the same one's in there three times. “Smells of cigarettes” is worn once and good once. “Got rained on” used to be worn, and later it's damaged. “I'd call this one good”. “Same again”. An empty one. Two phone numbers and a WhatsApp. “damage”.

Ask before moving on: With “Same again”, people knew what it meant at the time. Why can't we use it now?

Listen for: Back then it came after the one before. Take them apart one by one, and the one before isn't there any more.

**Step 2**

Tell me first: for every one you throw out there has to be a reason, and one's enough. Check first what you can see from one of them alone, and then what you have to compare with others. Hints in order: “damage” is another way of writing “damaged”, so change it and don't throw it out. Make everything small letters and take out the extra spaces and the full stop at the end, and only then compare. First collect which answers each sentence has had, and then take out all those with more than one.

The order changes the result: the ones graded under the old rule have to go first, and then you look for the ones that contradict each other. The other way round, both of the “Got rained on” are gone, and there was nothing wrong with the new one.

What I should see: graded under the old rule 3, there twice 2, can't be judged 3, the answer's in the question 1, same sentence with two answers 2.

Ask before moving on: “I'd call this one good, read once”. Could we take out the first half and keep it?

Listen for: Yes, as long as we write down that we changed it ourselves. It's only one, so throwing it out is fine too.

**Step 3**

Tell me first: cover them up before you write the file, and don't write it first and change it afterwards. Hints in order: after “phone” come figures and spaces, and after “WhatsApp” come letters, figures and underscores. “ask for Leo” comes straight after the phone number, so take it out along with it.

Be sure to say: the program has missed “for Billie, happy birthday”. There's no pattern to look for. That one can be changed to “there's a dedication in the front”, or thrown out.

The phone numbers are still in the original records, so don't go and commit `raw.py` to a public place while you're at it.

Ask before moving on: It's been trained, and only then do you remember that one wasn't covered up. What now?

Listen for: We don't use that model any more. We wash the examples and train again. Telling it “don't say that” won't stop it.

**Step 4**

Hints in order: one `{"messages": [...]}` to a line, with three parts: the job, what the seller wrote, and what it should answer. The sentence with the job has to be word for word the same in training and in use later on. When it's written, read it straight back in and count.

What I should see: as new 8, good 7, worn 9, damaged 3.

There are only 3 damaged ones, and that's the grade it can least afford to get wrong. Go to Walter for more real ones, or look for books that people have sent back. “We don't train yet” is an answer as well.

Ask before moving on: What if we copy each of the 3 damaged ones out three times, and make it 9?

Listen for: It's still only seen three ways for a book to be broken. If the next one's been eaten by worms, it won't know it any better.

**Step 5**

There's only one thing to ask Walter: everything's fine except that it smells of cigarettes, is that worn or good? Once we've asked, one of the two goes back in.

The comment: “You've thrown out nearly a third of them. Isn't that a waste? Those from the old rule, couldn't you just change the grade and use them?”

I should come up with: we can, where it's as clear as day what the rule says, and all three of those can be changed. But we have to write down that we did, and Walter has to say yes to it. Where there's no rule to go by, like the cigarettes, we can't change it ourselves.

### Quick check answers (for the AI only)

1. Not yet. Having been there longest doesn't mean that it's what the shop has decided. Settle on one answer first, and then train on it.
2. Names, addresses, companies, and sentences that you can put together until you know who it is. That needs people to look.
3. It learns the complaints that AI thought up, and they're all much the same. Go and find real ones. Made-up ones are fine for trying out a program. For training, mark them, use few of them, and have somebody look at them.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `clean.py`:

```python
import csv
import json
import re
from collections import Counter

from raw import rows

TASK = "Give this second-hand book a grade: as new, good, worn or damaged. Write only the grade."
SAME = {"damage": "damaged"}
GRADES = ("as new", "good", "worn", "damaged")
CONTACT = re.compile(r"\b(phone [0-9 ]+|WhatsApp \w+)( ?ask for \w+)?", re.IGNORECASE)
NEW_RULE = "2026-03-01"


def hide(text):
    """Covers up phone numbers and the like. It can't find every name, so people have to look."""
    parts = [" ".join(part.split()) for part in CONTACT.sub("", text).split(",")]
    return ", ".join(part for part in parts if part).rstrip(".")


def why_drop(row, text, grade):
    if grade not in GRADES:
        return "unknown grade"
    if len(text) < 3 or re.search("as pictured|same again", text, re.IGNORECASE):
        return "can't be judged"
    if any(re.search(rf"\b{name}\b", text, re.IGNORECASE) for name in GRADES):
        return "answer is in the question"
    if row["day"] < NEW_RULE and re.search("water|rain", text, re.IGNORECASE):
        return "old rule"
    return None


def clean(rows):
    kept, dropped, said = [], [], {}
    ready = [(row, hide(row["text"]), SAME.get(row["grade"], row["grade"])) for row in rows]
    for row, text, grade in ready:
        if not why_drop(row, text, grade):
            said.setdefault(text.lower(), set()).add(grade)
    seen = set()
    for row, text, grade in ready:
        why = why_drop(row, text, grade)
        if not why and len(said[text.lower()]) > 1:
            why = "same sentence, two answers"
        if not why and text.lower() in seen:
            why = "there twice"
        if why:
            dropped.append({**row, "why": why})
        else:
            seen.add(text.lower())
            kept.append({"text": text, "grade": grade})
    return kept, dropped


if __name__ == "__main__":
    kept, dropped = clean(rows)
    with open("examples.jsonl", "w", encoding="utf-8") as out:
        for row in kept:
            talk = [{"role": "system", "content": TASK}, {"role": "user", "content": row["text"]},
                    {"role": "assistant", "content": row["grade"]}]
            out.write(json.dumps({"messages": talk}) + "\n")
    with open("dropped.csv", "w", encoding="utf-8-sig", newline="") as out:
        table = csv.DictWriter(out, ["day", "text", "grade", "why"])
        table.writeheader()
        table.writerows(dropped)
    print("went in", len(rows), "| stay", len(kept), "| thrown out", len(dropped))
    print("why:", dict(Counter(row["why"] for row in dropped)))
    print("each grade:", dict(Counter(row["grade"] for row in kept)))
```

This program does nothing about “for Billie, happy birthday”, so the name stays in `examples.jsonl`. I have to change it to “there's a dedication in the front” in `raw.py` myself and run it again. The counts don't change: 27 stay, and 11 are thrown out.

### Common mistakes (for the AI only)

- Not reading them, going straight to taking out the ones that are there twice, and ending up with a pile that contradict each other.
- Of two that contradict each other, quietly keeping the one you agree with.
- Only saying how many stay, and not which ones were thrown out.
- Seeing that all the phone numbers are covered up, and saying “there's nothing personal in there any more”.

### Explain it back

Explain it to Marnie: Walter wrote down 38, so why are we only using 27? And how would you prepare data for fine-tuning?

For the AI only: of those 11, some are the same one again, some were graded before the rule was changed, with some you can't tell what the book's like, one gives the answer away, and there are two where the same sentence got two grades. Train on those, and it gets as muddled as they are. The ones we threw out are all written down, and once we've asked, they can go back. In general, I read the raw rows first. Then I remove duplicates, old-policy labels and anything a person couldn't answer. Conflicting labels go back to the expert. I strip contact details before training, count the examples for each grade, and keep a list of what I dropped and why.

### Next

We've got the examples, and now don't rush into training. Keep back a set of test questions that nobody's allowed to look at, and write down what the score is now.
