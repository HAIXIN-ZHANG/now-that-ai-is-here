---
name: Compare it, and know when to throw it out
line: He spent a whole Sunday on a stand for his phone. It lost to a book.
need: Have done “Train it once for real”, with `whale-tune` and the `adapter` in it still there
time: 55 min
out: A table with a few ways of doing it side by side, and one page that decides whether it stays or goes, who looks after it, and what would make us throw it out
checked: 2026-12-31
---
## Explanation

Dad spent a whole Sunday making a wooden stand for his phone. He measured it, sanded the edges and gave it two coats of oil, and when he put the phone on it, it fitted to a hair.

He called everybody in to see. Very nice, said Mum. Then she leaned her own phone against a thick book, and went on watching her programme.

Two phones, and one stood just as steady as the other.

### It’s not the only one that has to take the test

That it’s better after the training than it was before, you can nearly count on that. But nobody has to choose between the trained one and the same one untrained. When you’re really choosing, there are others on the table:

- A model one size up, not trained at all, with the rules written out properly.
- Twenty lines of ordinary program that go by the words.
- Whoever’s doing the job now.

They all take the same test. Those are the ones it has to beat, and not itself as it was yesterday.

### Once doesn’t count

There’s a bit of luck in training: which example it sees first, and what numbers happened to be in the little tables when it started. Train it twice more on the same examples, and the score jumps up and down.

If you’ve only trained it once, you don’t know whether you’ve got the ordinary one or the lucky one. So train it at least three times, and write all three scores down. And if the gap between two ways of doing it is smaller than the jumps, don’t say that one of them won.

Don’t only compare the totals, either. Say two of them each get ten wrong. One calls good books worse than they are, and a seller writes in to grumble. The other calls a book with pages missing as new, and the customer sends it back. It’s the same total, and you can’t have the second one.

### Say it another way, and does it still know?

The test and the examples often come from the same people, and from the same few weeks. When it’s live, somebody’s going to say it in a way that nobody’s ever said it.

So write another dozen or so, new ones. Make them up yourself, without looking through the examples. If it gets eighty per cent on the old test and half of these, you know how much of what it’s learned is sense, and how much is just the way those people talk.

### Has it forgotten anything else?

When you practise one thing and nothing else, other things sometimes get worse. If this is the only job it has, that doesn’t matter. If it has to answer letters and translate as well, then test those too. The longer you’ve trained it and the narrower the examples were, the harder you should look.

### Somebody has to keep it fed

Once a stand’s made, you can forget about it. You can’t with a model.

```python
rows, minutes, wage = 300, 1.5, 40

for name, share in (("read all the examples again", 1), ("only the tenth that it changes", 0.1)):
    hours = rows * share * minutes / 60
    print(f"{name}: {hours:.2f} hours, ${hours * wage:.0f}")
```

It prints:

```text
read all the examples again: 7.50 hours, $300
only the tenth that it changes: 0.75 hours, $30
```

The numbers are made up. How you work it out is real. When a rule changes and it’s in the instructions, you change a line. When it’s been trained in, you have to find the examples that it changes, change the answers, train it again, and test it again. The training only takes a few minutes. It’s what comes before and after that needs people.

And there’s one thing that isn’t up to you: which model it’s clipped onto. When nobody keeps the old one up to date any more and you want to change to a new one, the little tables can’t come along. You start training from the beginning.

### When to throw it out

Write these few sentences down before you decide to keep it. When the time comes you do what they say, and nobody has to argue all over again:

- The rules have changed and it hasn’t been trained again yet, so it’s switched off until it has.
- There’s a way that’s less trouble, and it does just as well on the same test.
- There’s nobody looking after it any more.
- Every month it’s tested on a few dozen new ones, and it’s dropped below the line.

It’s the model you throw out. The test, the examples, and the notes on how you trained it, you keep. If you ever want to train one again, that’s where you start, and an afternoon will do.

A year later Dad got a new phone. It was two millimetres thicker, and it didn’t fit in the stand.

The stand hasn’t been thrown out. It’s in the kitchen now, holding the bills. As for the book, Mum’s finished it. She’s on another one, and it’s even thicker.

## Topic · Compare it, and know when to throw it out

### Before we start

1. Is the `adapter` from last time still there? How many did it get right on the test?
2. Have you ever made something and been very proud of it, and then found out that there was a way with less trouble?
3. Have you got Ollama and `qwen3:1.7b` on the computer? It doesn't matter if you haven't, there'll just be one line less in step 2.

### Starting code

“Grey Whale Books” is made up. The ticket:

```text
WHALE-23  Do we keep it

44 out of 64. The line's 45. Jo says nobody's going to argue about one book,
and wants to put it on the machine in the shop tomorrow.

Walter: I've looked at the ones it got wrong. Some of them I'd get right with my eyes shut.
And from next month, no dust jacket doesn't cost a grade any more.

Marnie: One page, please. Do we keep it or not? If we do, who looks after it, and if we don't, what do we use?
```

We go on in `whale-tune`, so switch on its environment first: on a Mac or Linux type `source .venv/bin/activate`, on Windows `.venv\Scripts\Activate.ps1`. It should have `make_examples.py`, `split.py`, `model.py`, `train.py`, the three sets of examples and `adapter` from last time in it. If one's missing, go back to last time first.

If I got another number last time than 44, use mine, here and in everything below.

Then make `new.py`, and paste this in as it is:

```python
"""Twelve new ways of saying it, and not one of them was in the training. Three small jobs that have nothing to do with books. And a rule that's changed."""
import make_examples

NEW = [
    ("something's eaten a hole in it, half a word is missing", "damaged"), ("coffee went over it, chapter three is all brown", "damaged"),
    ("the cover's come off and it's all single sheets inside", "damaged"), ("a child has been at two pages with crayons", "worn"),
    ("stamped on the front, property of some high school", "worn"), ("whoever had it before ticked everything in red", "worn"),
    ("the sun's bleached it and the paper's brittle", "worn"), ("read it on the train, not a scratch", "good"),
    ("took me three days, I was very careful", "good"), ("a present, haven't read a page", "as new"),
    ("only just arrived, still wrapped", "as new"), ("the writer put her name in the front, I haven't read it", "as new"),
]
OTHER = [
    ("Translate this sentence into French. Write only the translation.", "The book will be posted tomorrow."),
    ("Answer the customer in one sentence.", "Are you open on Sundays? We open at ten on Sundays."),
    ("How many books are there in this sentence? Write only the number.", "I bought three novels."),
]


def after_change(rows):
    """The new rule: no dust jacket doesn't cost a grade any more. Works out again which grade each one should get."""
    old = make_examples.grade
    make_examples.grade = lambda fresh, marks, no_jacket: old(fresh, marks, False)
    now = {row["text"]: row["grade"] for row in make_examples.make()}
    make_examples.grade = old
    return [{**row, "grade": now[row["text"]]} for row in rows]
```

### Quick checks

1. (Step 1) The trained one gets ninety per cent on the test, and 11 out of twenty that you've just written. Which one do you believe first?
2. (Step 2) An ordinary program and the trained one get the same score, on the test and on the new ones. Which do you keep?
3. (Step 4) There's a new version of the original model, and it's cleverer. Can you just clip the `adapter` onto that?

### Goals

- Put the trained one next to a few ways that are less trouble, all on the same test.
- Use ways of saying it that it's never seen, to find out whether it's learned sense or only the way people talk.
- Say how much work it is for each of them to keep up when one rule changes.
- Write a page that decides, with who looks after it, and what would make us throw it out.

### Leave out

How to turn it into a service that a lot of people use at once, and how to fold the little tables into the original model.

### References

<https://developers.openai.com/api/docs/guides/model-optimization>
<https://huggingface.co/docs/peft/package_reference/lora>
<https://docs.ollama.com/capabilities/structured-outputs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `compare.py`: the trained one takes the test, the twelve new ways of saying it, and the three small jobs | There's a result for all three. I can say which of the new ones it can't do |
| 2 | Write `words_only.py`: twenty lines or so that go by the words, and I may only look at `train.jsonl` to write it. If I've got Ollama, test the one a size up as well | There are two scores for every way, the test and the new ones, all in one table |
| 3 | Change the seed and train it twice more, and test each one | The three scores side by side. I can say what the honest way is to put it |
| 4 | Use `after_change` to bring in the new rule, and test again. Then work out what has to be changed for each | There's a score under the new rule, and one sentence for each way on “what we'd have to do to keep up” |
| 5 | Write `decision.md`, one page at most. Answer a comment, and clean up the way we decided | All of Marnie's questions are answered. It's clear what's thrown out and what stays |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory (2026-12-31). Mine will be different. Go by what I get.

**Step 1**

Tell me first: last time we only looked at the test. What's in the test was put together by the same program as the examples.

What I should see: test 44 / 64, new ways of saying it 7 / 12, 0.05 seconds each. It got the wormhole, the crayons and the red ticks. The coffee and the loose cover it calls worn, when they're damaged, and “read it on the train, not a scratch” is worn as well.

The three small jobs: the translation and the number are the same as before, and the customer now gets “we are open” where it used to say “I am open”. That's no worse. But three's very few. All we can say is that these three aren't broken.

Ask before moving on: It got 7 out of twelve right. Can we say that it's 58% good?

Listen for: Not as exactly as that, twelve's too few. All we can say is that we can't rely on it when somebody says it in a new way.

**Step 2**

Tell me first: write the one that's the least trouble first. If the trained one can't beat it, there isn't much left to compare.

Hints in order: keep a list of words for each grade, and when one of them turns up, go towards the worse grade. “not read” has “read” in it, so take that out first. If there's “jacket” in it, go down one more. I'm not allowed to look at the test to add words, or this one's only learned it by heart too.

What I should see: the program in the answers gets 64 / 64 on the test, and 3 / 12 on the new ones. Mine may miss a few on the test, that's fine.

Be sure to say: all 64 looks wonderful, and it's worth very little. These descriptions were put together by a program, from about fifty phrases, and every one of them's in the training set. So whoever makes a list of them has got everything. Real people write in a much messier way. On the new ones it falls to 3, and there the trained one's better, with 7. So measure it yourself, on real ones, and don't copy the conclusion from here.

The one a size up: with Ollama running, start `bigger.py`. It has the rules and five examples, and `format` only lets it choose from the four grades. Here it got 34 / 64 on the test and 5 / 12 on the new ones, in 0.13 seconds each.

Have me look at “read it on the train, not a scratch”. The program says it's damaged. Let me find out for myself why.

It's because there's “rain” in “train”.

Ask before moving on: They both get some of the new ones wrong. What's the difference in how they get them wrong?

Listen for: If the program doesn't know a word, it takes it that there's nothing wrong with the book. You can find the word that did it, and add it or put it right. The trained one can't tell you why. On the other hand, it got some right that nobody ever wrote down for it.

**Step 3**

Hints in order: in `train.py`, change the 0 in `manual_seed` and in `random.Random` to 1, and then to 2. Rename `adapter` first each time, so that it's kept and nothing gets written over it.

What I should see: 44, 47 and 53. The same examples, the same way of doing it, and only the seed's changed.

The honest way to put it: “We trained it three times, and it got between 44 and 53 out of 64.” If you only report the 53, you're picking. If you only report the 44, you're not telling the whole story either.

On the new ways of saying it they got 7, 5 and 8. None of the three ever called a damaged one as new.

If Jo says, “Two of the three are over the line, so we've passed,” ask me what I think of that. The line was meant for one go. If you may go again until you're over it, it isn't a line any more. If we have to choose one of the three, then by the set for choosing: there they got 23, 27 and 25, so it's the second one, with 47, and not the 53.

Ask before moving on: Does the program that goes by the words have to run three times too?

Listen for: No, it's the same every time. That's one of the good things about it.

**Step 4**

What I should see: the answer changes for 8 of the test questions. The trained one falls from 44 to 40. The other two go from 47 to 45, and from 53 to 48. The program that goes by the words, with `jacket_matters` set to `False`, stays at 64.

To keep up: in the program we change one place. For the one a size up, one sentence in the instructions. For the trained one, we have to find every one with a dust jacket among the 224, there are 48, look at the answers, train it again, and test it on a test with the new answers.

Ask before moving on: The rule changes on the first of next month, and the model won't be trained until the fifth. What about the four days in between?

Listen for: It's switched off, and we use another way for now, or people decide. The old model isn't going to find out by itself that the rule's changed.

**Step 5**

What we might decide: we don't install it. It's one short, the rule changes next month, and nobody's put their hand up to look after it. Until then we go by the words, but only where the program knows a word. When it doesn't know any, it goes to Walter, and it mustn't say “as new” just because nothing rang a bell. That means a small change to the program. We'd look at the trained one again when sellers say it in so many ways that the program can't keep up, because that's where it was better. What “can't keep up” means has to be written down as a number, such as “more than thirty per cent went to Walter in one month”.

If I decide to keep it, that's fine too, as long as it says who looks after it, how it's tested every month, on which day the new rule gets trained in, and at how many we stop. And it has to say why 45 wasn't the line after all.

If I say that we should've trained it for longer, that's a fair point. With twelve rounds it got 53 here. But it doesn't help with the rule that's about to change, or with who looks after it.

Jo's comment: “We've trained it now, it'd be such a waste not to use it. How about using both, and if either one says damaged, it's damaged?”

I should come up with: we could try that. But we'd have to measure it on questions that nobody's looked at, and see how many more damaged ones it catches, and how many good ones it blames for nothing. And then we'd have two things to look after. That we've already spent an afternoon on it isn't a reason to keep it.

To clean up: if we decide not to keep it, delete the three `adapter` folders. Look at the path first, they're the ones inside `whale-tune`. The test, the examples, `train.py` and the page with the decision all stay.

### Quick check answers (for the AI only)

1. The twenty new ones are more like what's coming tomorrow, so don't go round saying ninety per cent. Write some more new ones, and measure again.
2. The ordinary program. You can read it, you can change it quickly, it doesn't need a graphics card, and it's the same every time.
3. No. The little tables were trained on the original model, and if you change that you have to train them again. If the sizes happen to match, that doesn't make it right.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `compare.py`:

```python
import time

from peft import PeftModel

from model import answer, load_model, right, score
from new import NEW, OTHER, after_change
from split import load

words, model = load_model()
before = [answer(words, model, task, text, 30) for task, text in OTHER]
tuned = PeftModel.from_pretrained(model, "adapter")

test = load("test.jsonl")
start = time.time()
results = score(words, tuned, test)
print("test", right(results), "/", len(test), f"{(time.time() - start) / len(test):.2f} seconds each")
print("damaged ones called as new", sum(row["grade"] == "damaged" and said == "as new" for row, said in results))
print("with the new rule", right(score(words, tuned, after_change(test))), "/", len(test))

results = score(words, tuned, [{"text": text, "grade": grade} for text, grade in NEW])
print("new ways of saying it", right(results), "/", len(NEW))
for row, said in results:
    if said != row["grade"]:
        print("  ", row["text"], "| should be", row["grade"], "| it said", said)
for (task, text), old in zip(OTHER, before):
    print(task, "| before:", old, "| after:", answer(words, tuned, task, text, 30))
```

`words_only.py`:

```python
from new import NEW, after_change
from split import load

GRADES = ["as new", "good", "worn", "damaged"]
READ = ["read", "been through", "finished"]
WORST = {"worn": ["stamp", "library", "in pen", "biro", "highlighter", "wrote", "corners", "crease", "dog-ears", "yellow"],
         "damaged": ["water", "rain", "bath", "tide line", "last page", "contents page", "cut out", "missing", "glue", "spine",
                     "falls apart", "thread"]}


def by_words(text, jacket_matters=True):
    text = text.replace("not read", "").replace("never read", "")
    worst = 1 if any(word in text for word in READ) else 0
    for grade, found in WORST.items():
        if any(word in text for word in found):
            worst = max(worst, GRADES.index(grade))
    return GRADES[min(worst + (jacket_matters and "jacket" in text), 3)]


if __name__ == "__main__":
    test = load("test.jsonl")
    print("test", sum(by_words(row["text"]) == row["grade"] for row in test), "/", len(test))
    print("new ways of saying it", sum(by_words(text) == grade for text, grade in NEW), "/", len(NEW))
    for text, grade in NEW:
        if by_words(text) != grade:
            print("  ", text, "| should be", grade, "| it said", by_words(text))
    print("with the new rule", sum(by_words(row["text"], False) == row["grade"] for row in after_change(test)), "/", len(test))
```

`bigger.py`, which needs Ollama running with `qwen3:1.7b` in it:

```python
import json
import time
import urllib.request

from new import NEW
from split import load

RULES = """Give this second-hand book a grade: as new, good, worn or damaged.
as new: not read, nothing wrong with it. good: read, nothing wrong with it. worn: folds, yellowing, writing, a library stamp.
damaged: pages missing, coming apart, water marks, however small.
No dust jacket: one grade down. Pencil that rubs out and the author's signature don't count as anything wrong.
Examples:
brand new, page numbers in pencil → as new
read, lost the dust jacket → worn
never opened, there's a library stamp → worn
read, one page missing → damaged
read, nothing wrong with it → good"""
SHAPE = {"type": "object", "required": ["grade"],
         "properties": {"grade": {"type": "string", "enum": ["as new", "good", "worn", "damaged"]}}}


def ask(text):
    body = {"model": "qwen3:1.7b", "system": RULES, "prompt": text, "stream": False, "think": False,
            "format": SHAPE, "options": {"num_ctx": 2048, "temperature": 0}}
    request = urllib.request.Request("http://127.0.0.1:11434/api/generate", json.dumps(body).encode(),
                                     {"content-type": "application/json"})
    with urllib.request.urlopen(request, timeout=300) as got:
        return json.loads(json.load(got)["response"])["grade"]


if __name__ == "__main__":
    ask("brand new")
    test = load("test.jsonl")
    start = time.time()
    good = sum(ask(row["text"]) == row["grade"] for row in test)
    print("one size up, with rules and examples", good, "/", len(test), f"{(time.time() - start) / len(test):.2f} seconds each")
    print("new ways of saying it", sum(ask(text) == grade for text, grade in NEW), "/", len(NEW))
```

### Common mistakes (for the AI only)

- Only comparing it with itself untrained, and writing “two and a half times as good”.
- Training it three times, and only reporting the best.
- Looking at the test to add words to the program, until they're all right.
- Writing “fine-tuning's no better than a list of words”. That's only so on this data, which a program put together. On the twelve new ones it was the other way round.

### Explain it back

Explain it to Jo: it's only one short, and two of the three are over the line. Why aren't we installing it? And you fine-tuned a model. When would you throw it away?

For the AI only: we drew the line before we started, so that we wouldn't have to argue about one book now. And it isn't only about the one. The same training gives us 44 one day and 53 another, the rule changes next month and it would have to be trained again, and nobody's looking after it. The examples and the test stay, so when there are too many ways of saying it for the program, we can have another go very quickly. In general, I throw it away when something simpler scores as well on the same test set, when the policy it learned has changed, when nobody owns it, or when fresh samples show it slipping. I keep the test set, the data and the training script, so I can rebuild it if I need to.

### Next

That's the end of this list. The thing most worth keeping may be the table from the very first one: open the ones it got wrong, and read them.
