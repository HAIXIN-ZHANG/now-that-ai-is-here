---
name: Train it once for real
line: Nobody touched the guitar. One little clip, and the whole song went up.
need: Can write Python. It helps to have done “Keep a test back, and take it once before you start”. A computer with 16 GB of memory and 5 GB of free disk
time: 60 min, plus the wait for a model of about 1 GB and a few big packages to download
out: A small model trained on your own computer, two scores, before and after, and which ones it still gets wrong
checked: 2026-12-31
---
## Explanation

Too low, said the singer. Could we have it a bit higher?

The guitarist didn’t learn the song again. She took a little clip out of her pocket and put it on the second fret. Her fingers did just what they’d done before, and the whole song came out two frets higher.

When it was over she took the clip off, and it was the same guitar it had always been.

### Leave the guitar alone, and add a clip

A model’s a very big heap of numbers. The most straightforward kind of fine-tuning goes through the examples and changes all of them. With a big model you also have to keep several notes next to each number while you’re changing it, and the computer’s soon out of memory.

LoRA does it another way. The numbers that were there aren’t touched at all. Next to a few of the places that matter, you add two very narrow little tables, and in training you only change those.

How little? Say there’s a big table, four thousand by four thousand, and next to it you put two that are only 8 wide:

```python
size, narrow = 4096, 8

big = size * size
small = size * narrow * 2
print(f"big table {big:,} numbers, little tables {small:,} together, {small / big:.2%}")
```

It prints:

```text
big table 16,777,216 numbers, little tables 65,536 together, 0.39%
```

And that’s all you save when the training’s done, those little tables. The original model’s a few hundred megabytes, or a few GB, and the little tables are often only a few megabytes. They can’t talk by themselves. They have to be clipped onto that same model to be any use. On another guitar, the clip doesn’t fit.

### What goes on when you train it

You take an example, show it the question, and look at how much it wants to say the right answer. If it doesn’t want to enough, you push the numbers in the little tables a tiny bit towards the right side. And so on, one example after another. When it’s been through all of them, that’s one round.

How much it doesn’t want to say the right thing is written down as a number, and that’s called the loss. Round after round it goes down, and that shows it knows the examples better and better by heart. But that’s only by heart, and not the same as being able to do it. So after every round you also measure it on the set you kept back.

There are three numbers for you to decide:

- **How many rounds.** Too few and it doesn’t learn it. Too many and all it can do is recite.
- **How far to push each time.** Too far, and it learns this one and forgets the last. Too little, and you’ll be there until it’s dark.
- **How wide the little tables are.** The wider they are the more fits in, and the easier it is for it to learn whole examples by heart.

You don’t have to guess right the first time. With a small model, one round only takes from a few seconds to a minute, so try it a few times, and choose with the set that’s there for choosing.

### Start with a small one

Training takes more memory than using. When you’re using it, the numbers only have to be there. When you’re training it, it also has to remember how it worked out every step, or it wouldn’t know which way to push. If a computer can run a model, that doesn’t mean it can train it.

So take the smallest one first, and go the whole way with it in a few minutes. Are the examples read in properly? Can what’s been saved be loaded again? Does the test give you a score? Once you’ve been all the way through, change to a bigger one. If you start by renting an expensive machine, and find out at the end that the examples were in the wrong format, you still have to pay for those hours.

That a small one can be trained doesn’t mean that a big one’s sure to be better, either. If you change it, test it again.

### Count the answer, not the question

There’s a question in every example, and an answer. The answer’s all you want it to learn. If you count the question as well, it spends its strength on learning how sellers talk.

So when you work out the loss, cover up the part with the question. That row of -100s you’ll see further down, that’s the cloth.

### Only open the test when the training’s done

Once you’ve chosen a round, now the test gets opened, and only once. When you do, the one from before the training has to sit the same test, and you put the two numbers side by side.

Before any training, a small model often gets a score that makes you laugh. Sometimes it doesn’t know, and sometimes it just isn’t answering the way you want: you ask for one word, and it gives you a paragraph. After the training it’s a good deal better. How much of that is learning to judge, and how much is learning to be brief? For that, you have to go through the ones it still gets wrong, and look for yourself.

The next day she picked up the guitar to play a different song, and it was wrong from the first note. Two frets too high.

The clip was still on.

## Topic · Train it once for real

### Before we start

1. What sort of computer have you got, how much memory, and has it got a graphics card? If you don't know, we'll look together first.
2. Is the `whale-tune` folder from last time still there? Are `train.jsonl`, `dev.jsonl` and `test.jsonl` in it?
3. Have you ever installed PyTorch? In which environment?

### Starting code

“Grey Whale Books” is made up, and a program put the descriptions together. The ticket:

```text
WHALE-22  Train a small one, for the machine in the shop

The one in the shop isn't on the network, and a big model doesn't fit on it. Try it once with the smallest open model.
224 to train on, 32 to choose with, 64 for the test at the end.

Marnie: We wrote it down last time. 45 or more right out of 64, and not one damaged book called as new.

Done means:
- before training and after, the same test, two scores
- we've looked at the ones that are still wrong, and can say which kind they are
```

Use Python 3.13. PyTorch may not have caught up with one that's too new. On a Mac or Linux:

```bash
mkdir -p whale-tune && cd whale-tune && python3.13 -m venv .venv && source .venv/bin/activate && pip install torch==2.16.0 transformers==5.27.1 peft==0.22.0
```

On Windows use PowerShell, and type these one line at a time:

```powershell
mkdir whale-tune; cd whale-tune
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install torch==2.16.0 transformers==5.27.1 peft==0.22.0
```

Then download the model, [Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct). It's about 1 GB, the licence is Apache 2.0, and you don't have to sign in:

```bash
hf download Qwen/Qwen2.5-0.5B-Instruct --local-dir qwen2.5-0.5b-instruct
```

If I haven't got `make_examples.py` and `split.py` from last time any more, make these two, type `python make_examples.py`, and then `python split.py`. `make_examples.py`:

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

`split.py`:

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

Last, make `model.py`. It loads the model, asks it something and gives it a score, and we use it before the training and after:

```python
"""Load the model, ask it one thing, score it once. Used before training and after."""
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

FOLDER = "qwen2.5-0.5b-instruct"
ASK = "Give this second-hand book a grade: as new, good, worn or damaged. Write only the grade."
RULES = ASK + """
as new: not read, nothing wrong with it. good: read, nothing wrong with it. worn: folds, yellowing, writing, a library stamp.
damaged: pages missing, coming apart, water marks, however small.
No dust jacket: one grade down. Pencil that rubs out and the author's signature don't count as anything wrong."""
WHERE = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"


def load_model():
    words = AutoTokenizer.from_pretrained(FOLDER)
    return words, AutoModelForCausalLM.from_pretrained(FOLDER, dtype=torch.float32).to(WHERE)


def wrap(words, task, text):
    talk = [{"role": "system", "content": task}, {"role": "user", "content": text}]
    return words.apply_chat_template(talk, tokenize=False, add_generation_prompt=True)


def answer(words, model, task, text, most=6):
    asked = words(wrap(words, task, text), return_tensors="pt").to(WHERE)
    with torch.no_grad():
        out = model.generate(**asked, max_new_tokens=most, do_sample=False)
    return words.decode(out[0, asked.input_ids.shape[1]:], skip_special_tokens=True).strip()


def score(words, model, rows, task=ASK):
    """A capital letter or a full stop doesn't make it wrong."""
    model.eval()
    return [(row, answer(words, model, task, row["text"]).lower().rstrip(".")) for row in rows]


def right(results):
    return sum(row["grade"] == said for row, said in results)
```

### Quick checks

1. (Step 3) By round ten, nearly everything in the training set is right. On the set for choosing it hasn't moved since round four, and has even dropped a little. Which round do you keep?
2. (Step 3) You only copy the `adapter` folder to another computer, one without the model. Does it work there?
3. (Step 5) A model for sorting letters got 20 out of 100 before training, and 60 after. If you say “complaint” every time, you get 35. Can you say that it's three times as good?

### Goals

- Train a small model on my own computer, with a few hundred examples.
- Say what LoRA changes, what it doesn't, and what gets saved.
- Only count the answer, and use the set for choosing to decide which round to keep.
- Open the test once at the end, and put before and after side by side.

### Leave out

Ways of training that take less memory, training on several graphics cards, and training by comparing two answers. Whether it's worth keeping is the next topic.

### References

<https://arxiv.org/abs/2106.09685>
<https://huggingface.co/docs/peft/package_reference/lora>
<https://huggingface.co/docs/transformers/chat_templating>
<https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Install everything, and ask the untrained model about three books | All three answers are printed. I can say whether it judged wrongly, or didn't answer the way we want |
| 2 | Write `batch` in `train.py`: cover up the question, and only count the answer | I print one. Everything covered up is -100, and what isn't reads back as exactly that grade |
| 3 | Add LoRA and train six rounds. After each one measure it on the set of 32, and keep the best | It prints what percentage of the numbers is being changed, and six lines of scores. There's a new folder called `adapter` |
| 4 | Write `exam.py`: before training and after, on the same test of 64 | The two scores side by side. The 45 we wrote down last time, did it get there? |
| 5 | Go through the ones that are still wrong, and sort them into kinds. Write five lines on the ticket | I can say which kind there's most of. It says which machine, how long, how many examples and what score |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory (2026-12-31, Python 3.13, PyTorch 2.16.0, Transformers 5.27.1, PEFT 0.22.0). With another machine or another seed they'll be different. Go by what I get.

**Step 1**

Tell me first: look at what it's like now, or there's nothing to compare with later. Hints in order: `words, model = load_model()`, and then `answer(words, model, ASK, "still in the plastic")`. If PyTorch won't install, look first whether it's Python 3.13. If there isn't enough memory, close the browser and Docker first.

What I should see: here it said “good” to “still in the plastic”, “good” to “two pages missing”, and “good” to the library stamp. It answers the way we want, one word from the list. It just isn't judging anything.

Ask before moving on: If we put all the rules in with `RULES`, does it get better?

Listen for: Try it. Here the library stamp turned into “worn”, which is right, and the two pages missing were still “good”. On all 64 it's no better in the end, we'll see that in step 4.

**Step 2**

Tell me first: it sees the question and the answer joined up in one string, and only the places with the answer in them count. Hints in order: use `wrap` for the question, exactly the way it'll be asked later on. After the answer there has to be `words.eos_token`, or it never learns to stop. They're not all the same length, so in a batch the short ones are filled up at the end. The filling gets -100 as well, and 0 in the `attention_mask`.

To check it: read the ones that aren't -100 back with `words.decode`. It should be “damaged” and an end mark.

Ask before moving on: If you forget to cover up the question, do you get an error?

Listen for: No. The loss goes down just the same, only most of it's learning how sellers talk. That's why you have to look at one with your own eyes.

**Step 3**

Tell me first: the two little tables are 8 wide, they go next to `q_proj` and `v_proj`, and none of the numbers that were there are touched. Hints in order: after `get_peft_model`, only the little tables have to be changed, so hand those to `AdamW`. 8 examples in a batch, and push by 5e-4. Use `model.train()` for training and `model.eval()` for measuring. Shuffle before every round.

What I should see: 494,573,440 numbers altogether, and 540,672 of them are being changed, 0.11%. Before the training 8 / 32, and then the six rounds are 13, 17, 18, 20, 22 and 23, so the sixth is kept. A round takes 8 to 12 seconds. With only the processor it was 16 seconds, so that works too.

The little tables saved in `adapter` come to 2.2 MB. The original model's 988 MB.

If it's stuck for a long time, the processor's got nothing to do and there's no error, it's most likely the graphics side that isn't answering, and not something I wrote. Stop it, wait a few minutes and run it again, and if that doesn't help, restart the computer.

If the score doesn't move at all, look at the cloth first, and then whether it was changed back to `train` after `eval`.

Ask before moving on: In the sixth round it's still going up. Why don't we train a hundred?

Listen for: We can train more than six, as long as the set for choosing decides which one to keep. Here we tried twelve: the seventh got 27, and after that it went up and down between 23 and 26. The loss went on falling the whole time, to 0.001. From there on, it was only learning the examples by heart. If I'd like to train twelve as well, let me, now, before the test's been opened. It's the number in `ROUNDS`, and `adapter` has to be renamed first.

**Step 4**

Tell me first: nobody's opened the test since last time. Now we open it, and only this once.

What I should see: untrained 17 / 64, with the rules added 16 / 64, trained 44 / 64. None of the damaged ones is called as new. The line was 45. It's one short.

Be sure to say: so it hasn't passed. We wrote 45 down before we started, and that's exactly what it was for, for the moment when it's 44 and everybody's tired. And 44 isn't bad, look at where it began. But put what we had last time next to it: saying “damaged” every time gets 19, which is more than it managed untrained, and Jo's copying gets 38.

If mine gets 45 or more, it's passed, and that's fine too. Then have me read “seven either way” again.

Ask before moving on: It's one short. Could we change something and test it on the same 64 once more?

Listen for: Not on the same 64. Once in a while you might get away with it. Do it often, and it's turned into the set we choose with. If we want another test, we need new sellers.

If I ask what twelve rounds would have got, tell me now, and not before: here it was 53. So six was too few. That's worth knowing, and we should've found it out with the set for choosing, before the test was opened.

**Step 5**

Tell me first: the score says how many are wrong, and not why. Go through them one at a time, like in the first topic of this list.

What we got here: of the 20 wrong ones, 8 were worn and it said damaged, 4 were damaged and it said worn, 3 were good and it said worn, 4 were as new and it said something lower, and 1 was worn and it said good. So most of the time it's too hard on the book.

“The last page is gone” is in the test twice, and it was wrong both times. In the 224 it's in there once. “Yellow spots along the edge” is in there once too, and in the test it was wrong two times out of four.

In 14 of the 20 there's something that has nothing to do with it, like “postage is extra” or “a few pencil marks”. Don't say yet that that's what did it. Half of the test has something like that in it: 14 wrong out of 33 with it, and 6 out of 31 without. It looks as if it does distract the model, but have me count it first and say it afterwards.

The five lines should have in them: which model, how many examples, on what machine and how long, the two scores and whether it passed, and which kind of mistake there's most of.

To finish: don't delete `adapter` yet, we need it next time.

### Quick check answers (for the AI only)

1. Around round four, whichever was best on the set for choosing. After that it's only learning the examples by heart.
2. No. There are only the little tables in there. They have to be clipped onto the original model, and it has to be the same one.
3. No. The 20 was worse than saying the same thing every time, so three times that doesn't tell you much. Say 60, and put the 35 next to it.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `train.py`:

```python
import random
import sys
import time
from pathlib import Path

import torch
from peft import LoraConfig, get_peft_model

from model import ASK, WHERE, load_model, right, score, wrap
from split import load

ROUNDS = 6


def batch(words, rows):
    """Puts a batch of examples into one block. Only the tokens of the answer count. Everything before them is -100, which doesn't."""
    pairs = []
    for row in rows:
        asked = words(wrap(words, ASK, row["text"])).input_ids
        said = words(row["grade"] + words.eos_token).input_ids
        pairs.append((asked + said, [-100] * len(asked) + said))
    long = max(len(ids) for ids, _ in pairs)
    ids = torch.tensor([ids + [words.pad_token_id] * (long - len(ids)) for ids, _ in pairs])
    marks = torch.tensor([marks + [-100] * (long - len(marks)) for _, marks in pairs])
    seen = torch.tensor([[1] * len(ids) + [0] * (long - len(ids)) for ids, _ in pairs])
    return {"input_ids": ids.to(WHERE), "labels": marks.to(WHERE), "attention_mask": seen.to(WHERE)}


if __name__ == "__main__":
    if Path("adapter").exists():
        sys.exit("There is an adapter already. Nothing was changed.")
    torch.manual_seed(0)
    words, model = load_model()
    train, dev = load("train.jsonl"), load("dev.jsonl")
    print("before training", right(score(words, model, dev)), "/", len(dev))

    model = get_peft_model(model, LoraConfig(
        r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"))
    model.print_trainable_parameters()
    steps = torch.optim.AdamW((p for p in model.parameters() if p.requires_grad), lr=5e-4)
    best, pick = -1, random.Random(0)
    for turn in range(1, ROUNDS + 1):
        model.train()
        pick.shuffle(train)
        start, total = time.time(), 0
        for at in range(0, len(train), 8):
            rows = train[at:at + 8]
            loss = model(**batch(words, rows)).loss
            loss.backward()
            steps.step()
            steps.zero_grad()
            total += loss.item() * len(rows)
        took = time.time() - start
        good = right(score(words, model, dev))
        print(f"round {turn}: loss {total / len(train):.3f}, {good} / {len(dev)} right on dev, {took:.0f} seconds", flush=True)
        if good > best:
            best = good
            model.save_pretrained("adapter")
    print("kept the round with", best, "right")
```

`exam.py`:

```python
from collections import Counter

from peft import PeftModel

from model import ASK, RULES, load_model, right, score
from split import load

test = load("test.jsonl")
words, model = load_model()
for name, task in (("untrained, one sentence", ASK), ("untrained, with the rules", RULES)):
    results = score(words, model, test, task)
    print(name, right(results), "/", len(test), Counter(said for _, said in results).most_common(3))
model = PeftModel.from_pretrained(model, "adapter")
results = score(words, model, test)
print("trained, one sentence", right(results), "/", len(test))
for row, said in results:
    if said != row["grade"]:
        print(" ", row["text"], "| should be", row["grade"], "| it said", said)
```

### Common mistakes (for the AI only)

- In training, the sentence with the job isn't in front of the question, and in the test it is. The score's low, and nobody knows why.
- Opening the test after every round, and reporting the highest.
- Leaving out the end mark after the answer. It says “damaged”, and then it goes on talking.
- It got 44, so now you write that the line was 44.
- Writing the score on the ticket without how many questions there were, or what it was before the training.

### Explain it back

Explain it to Marnie: we haven't made a new AI, so what have we really been doing for those few minutes? And what does LoRA change, and what does it leave alone?

For the AI only: we took one that was there already. We didn't touch a single one of its numbers, put something very small next to it, and had it look at 224 examples until it was better at grading and nothing else. On the same test, one it had never seen, it used to get 17, and now it gets 44. That's one short of what we'd agreed. As for LoRA, the base weights stay frozen. It adds small matrices next to a few layers and trains only those, here about a tenth of one percent of the parameters. What I save is a file of a few megabytes, and it only works on top of the same base model.

### Next

44, and the line's at 45. Before anybody starts arguing about that one, there are a few others who haven't taken the test yet.
