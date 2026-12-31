---
name: Rougher numbers: what quantization saves, and what it loses
line: With eight colours it’s still Grandpa. With three it’s a teapot.
need: Can write Python, and have an idea that “a model’s a big heap of numbers”. 4 GB of free memory and 5 GB of free disk. If you’ve done “Train it once for real”, you already have the model and the packages
time: 55 min, plus the wait for a model of about 1 GB and a few big packages to download
out: A table you’ve measured yourself, “how many bits, how big, how many right”, and a sentence that says clearly which one to download
checked: 2026-12-31
---
## Explanation

Nan did Grandpa in cross-stitch, from a photo. One square, one stitch.

There are tens of thousands of colours in a photo. There are forty in Nan’s box of thread. She screwed up her eyes, and for every square she took the nearest one.

When it was finished it went up on the wall, and everybody who came through the door said, oh, that’s him. That’s him exactly.

### Every number goes to the nearest mark

A model’s a big heap of numbers, and each one’s written down very finely. Fine takes room. Quantization means giving them a ruler with fewer marks on it. Every number moves to the nearest mark, and all you write down is which mark that is.

With eight bits there are over two hundred marks. With four there are about fifteen. With two there are only three or four. They’re counted from zero, half of them each way:

```python
numbers = [0.12, -0.03, 0.41, -0.38, 0.07, 0.88, -0.22, 0.15]

for bits in (8, 4, 3, 2):
    top = 2 ** (bits - 1) - 1
    step = max(abs(one) for one in numbers) / top
    print(bits, "bits:", *(f"{round(one / step) * step:.2f}" for one in numbers))
```

It prints:

```text
8 bits: 0.12 -0.03 0.41 -0.38 0.07 0.88 -0.22 0.15
4 bits: 0.13 0.00 0.38 -0.38 0.13 0.88 -0.25 0.13
3 bits: 0.00 0.00 0.29 -0.29 0.00 0.88 -0.29 0.29
2 bits: 0.00 0.00 0.00 0.00 0.00 0.88 0.00 0.00
```

With eight bits, you can’t see that anything’s been touched. With four, some of them have moved a little. With two there’s only the biggest one still standing, and all the others have sat down.

### How many numbers share a ruler?

Look at that 0.88. It’s big, all on its own, so the ruler has to be stretched for it. The marks get further apart, and all the small ones are squashed onto zero.

That’s why a whole model never shares one ruler. What people usually do is take a few dozen numbers at a time and measure a ruler for each little pile. If there’s nobody big in the pile, the marks can be closer together.

That’s how Nan did it too. For the face she put together seven skin colours. For the background, a great big piece of it, two were enough.

The price is that for every pile you have to write down how far apart the marks on its own ruler are. So a “four-bit” file, shared out over all the numbers, is always a bit more than four bits each. In real files there are also a few places that matter so much that they’re kept finer. When a name looks like `Q4_K_M`, the 4 at the front tells you roughly how many bits, and the letters after it say which way of mixing them was used.

### It saves room, and often time as well

Here’s one and the same model, qwen3 in its 1.7b size. There are three kinds of it on the website (looked at on 31 December 2026):

| The name says | How big |
|---|---|
| `fp16` | 4.1 GB |
| `q8_0` | 2.2 GB |
| `q4_K_M` | 1.4 GB |

For every bit of the answer, that whole heap of numbers has to be gone through in memory. If the heap’s smaller, it’s carried faster. How much faster depends on the machine, though, and you have to measure that yourself.

What it doesn’t save is the part for the conversation. The longer you talk to it, the bigger that gets, and it’s got nothing to do with the bits we’re talking about here.

### Where do you see what’s gone?

It isn’t that “everything gets a tiny bit worse”. Mostly, what it used to get right it still gets right, and the things it could only just do go first. Sums, unusual names, rules that are a bit longer: those are often at the front of the queue.

And if you squeeze harder, it doesn’t get slowly sillier, either. At a certain mark it suddenly starts talking gibberish. Where that mark is, that’s different for every model, and for small ones it comes sooner.

So don’t only ask other people, “Is four bits all right?” Take your own questions. Put them to the original once, and to the squeezed one once. And if the total’s the same, look whether it’s the same questions that are right. The score may not have changed at all, and half of what it says may be different.

Later on there wasn’t enough thread left in the box, and Nan did a small one, with eight colours. It was still him.

My cousin wanted to learn it too. She took three colours, and worked on it for two months.

We all said what a lovely teapot it was.

## Topic · Rougher numbers: what quantization saves, and what it loses

### Before we start

1. Have you ever downloaded a model to your own computer? Was there anything like `Q4` or `Q8` in the name? How did you choose?
2. What sort of computer have you got? How much memory and how much disk is free?

### Starting code

“Wattle Lane Vets” is made up. The ticket:

```text
VET-26  The one at the front desk: can we download the smallest?

Eli: The same model comes in three sizes, and I'd like the smallest for the front desk.
I've even seen people offering two-bit ones, only a few hundred megabytes!
The boss: If it's smaller, does it get stupid? Find that out first, and then tell me which one to download.

Done means:
- you've squeezed one yourself, and there's a table
- we can say where it stops being any use
- we can say whether that table tells us anything about the model at the front desk
```

We're not going to change the one in Ollama. We take a different one, smaller still, and squeeze that, so that we can see how it's done.

Use Python 3.13. PyTorch may not have caught up with one that's too new. If I've done “Train it once for real”, open the environment in `whale-tune` and use the packages and the model there. If not, on a Mac or Linux:

```bash
mkdir -p vet-squeeze && cd vet-squeeze && python3.13 -m venv .venv && source .venv/bin/activate && pip install torch==2.16.0 transformers==5.27.1
```

On Windows use PowerShell, and type these one line at a time:

```powershell
mkdir vet-squeeze; cd vet-squeeze
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install torch==2.16.0 transformers==5.27.1
```

Then download the model, [Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct). It's about 1 GB, the licence is Apache 2.0, and you don't have to sign in:

```bash
hf download Qwen/Qwen2.5-0.5B-Instruct --local-dir qwen2.5-0.5b-instruct
```

Make `quiz.py`, and paste this in as it is:

```python
"""Twenty small questions: the question, and a word that has to be in a right answer. Where there's a bar, either will do."""

QUIZ = """What is the capital of France? Paris
What is the capital of Japan? Tokyo
What is the capital of Australia? Canberra
What is the chemical formula of water? H2O|H₂O
What does ice turn into when it melts? water
Which side does the sun come up on? east
How many months are there in a year? 12|twelve
How many days are there in a week? 7|seven
How many minutes are there in an hour? 60|sixty
How many sides does a triangle have? 3|three
What is 7 plus 5? 12|twelve
What is 9 times 6? 54|fifty-four
What is 100 minus 37? 63|sixty-three
What is the opposite of “tall”? short
What is the French word for “apple”? pomme
What is the French word for “water”? eau
How do you say “thank you” in Spanish? gracias
Who wrote “Hamlet”? Shakespeare
Who wrote “Pride and Prejudice”? Austen
What is the longest river in Australia? Murray"""
QUIZ = [line.rsplit(" ", 1) for line in QUIZ.splitlines()]
```

### Quick checks

1. (Step 1) A model has eight billion numbers. It's squeezed from 16 bits to 4. Roughly, how big was the file, and how big is it now?
2. (Step 3) After squeezing, it gets two more of the twenty right than before. Does squeezing make it cleverer?
3. (Step 5) The part of the memory for the conversation is too big, and it doesn't fit. You change to a file with fewer bits. Does that part get smaller?

### Goals

- Squeeze a heap of numbers to a few bits with a dozen lines of code, and say what each step throws away.
- Work out how big it is afterwards, and know why it's a bit more than “bits times numbers”.
- Use the same questions to measure where it stops being any use.
- Read the names on a download page, choose one, and say clearly what hasn't been tried.

### Leave out

How real tools choose which places to keep finer, and squeezing while training. What we do here is the simplest way there is. At four bits, a real tool usually does better than this.

### References

<https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md>
<https://huggingface.co/docs/transformers/main/en/quantization/concept_guide>
<https://ollama.com/library/qwen3/tags>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `rough`: a few numbers share a ruler, and each moves to the nearest mark. Try it on eight numbers first | It prints a line each for 8, 4, 3 and 2 bits. I can point to the ones that have turned into zero |
| 2 | Write `load` and `answer`, and put the twenty questions to the model as it is | There's a score to start from. I've looked at the ones it got wrong |
| 3 | Squeeze it to 8, 6, 5, 4 and 3 bits, and test it each time | There's a table: how big, how many right, how many answers are different from the original's |
| 4 | Still 4 bits, but now a whole row shares one ruler. Test it again | I can say how much smaller it got, how many fewer it got right, and why |
| 5 | Type `ollama show qwen3:1.7b` and see how many bits it has. Write on the ticket which one to download, and answer a comment | There's a choice, and it says whether these twenty questions tell us anything about the front desk |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory (2026-12-31, torch 2.16.0, transformers 5.27.1). Run again on the processor only, every score was the same. Other machines may be a question or two out. Go by what I get.

**Step 1**

Tell me first: the biggest of the eight is 0.88, and the ruler goes from zero up to that. Hints in order: with so many bits there are 2 to the power of that many marks, and on the plus side there are `2 ** (bits - 1) - 1`. The distance between two marks is the biggest one divided by that. Divide every number by the distance, round it, and multiply it back.

Ask before moving on: If you take the 0.88 away, what happens to the line with 3 bits?

Listen for: The biggest is then 0.41, the marks are less than half as far apart, and some of the small ones don't turn into zero any more. Have me really take it out and try.

**Step 2**

Hints in order: `do_sample=False` means it always takes the likeliest next piece, so that we can compare. If the word's in the answer it counts as right. It doesn't matter that that's a bit rough, but read them all through yourself.

What I should see: 988 MB, and 19 right. The one it gets wrong is the capital of Australia. It says Sydney.

Be sure to say: we don't start from full marks. What it got wrong before we touched it can't be blamed on the squeezing.

Ask before moving on: Why don't we squeeze a clever one?

Listen for: With a big one you'd wait a long time every go, and it wouldn't fit. What we want to look at here is the line where it breaks. Bigger models usually stand up to squeezing better, but you'd have to measure that as well.

**Step 3**

We only squeeze the big rows in the layers in the middle. The big table where it looks up words isn't touched. There are more than a hundred and thirty million numbers in that, so with 4 bits it's still 474 MB, and not a quarter of what it was.

In the program the model still does its sums the old way, and all we see is what gets lost. How big it is has been worked out. We didn't really save it as a small file, and it doesn't show how much faster it'd be.

What I should see:

| Bits | How big | Right | Different from the original |
|---|---|---|---|
| 16, as it is | 988 MB | 19 | 0 |
| 8 | 653 MB | 19 | 2 |
| 6 | 563 MB | 17 | 7 |
| 5 | 518 MB | 18 | 7 |
| 4 | 474 MB | 16 | 17 |
| 3 | 429 MB | 0 | 20 |

With 5 bits it gets one more right than with 6. Be sure to say: having fewer bits didn't do it any good. One or two out of twenty is luck.

With 4 bits, 9 times 6 is 12, 100 minus 37 is 93, and the French for “apple” is “poire”, which is a pear. It still knows who wrote “Hamlet”.

With 3 bits, ask it the capital of France, and it says “( ) ) (2)(20)” and goes on like that. One look at what it really said is more use than looking at a 0.

Ask before moving on: Between 5 and 6 bits, 5 has the better score, and it's smaller. So is 5 better?

Listen for: Twenty questions can't tell 5, 6 and 8 bits apart. Either write more questions, or choose by how much room there is.

**Step 4**

What I should see: 474 MB turns into 452, and 16 right turns into 8.

There are 896 numbers in a row, or more, and there's always somebody big in there who pulls the marks apart.

One of those 8 only counts because the right number turns up in the middle of some nonsense, so have me read them.

Ask before moving on: So wouldn't a ruler for every single number be the most exact?

Listen for: Then you'd have to write down a 16-bit ruler for each of them as well, and it'd be bigger than it was to begin with.

**Step 5**

What I should see: on the line `quantization` it says `Q4_K_M`.

That's the one we used in the last two topics, 1.4 GB. The three sizes are in the table in the explanation. We haven't downloaded the two bigger ones here to compare.

What it should say: use `q4_K_M` at the front desk to start with. If there's room to spare, download `q8_0` as well, and compare them on the same messages. Don't download a two-bit one. The table above comes from a smaller model, squeezed in the simplest way. All it shows is that if you go too far it breaks all of a sudden. It doesn't show how many `q4_K_M` gets right.

Eli's comment: “It got sixteen out of twenty, and it was nineteen before. That's only three. Four bits it is, then.”

I should come up with: seventeen of the twenty answers are different already, and it can't do its sums any more. And those were questions about capitals and times tables. What the front desk needs is reading messages, so we have to test it with messages.

### Quick check answers (for the AI only)

1. From 16 GB to a bit more than 4 GB. All the rulers, and the few places that are kept finer, take room of their own.
2. No. Twenty questions are too few, and two more is luck. See how many of its answers have changed, and then write more questions.
3. No. That part depends on how much you want to let it read. To make it smaller, make that length shorter, or squeeze that part as well, which is a separate thing.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `squeeze.py`, which takes about twenty seconds to run once:

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

from quiz import QUIZ

MODEL = "qwen2.5-0.5b-instruct"
WHERE = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(MODEL)


def rough(numbers, bits, group):
    """Every `group` numbers share a ruler, and there are only 2 to the power of `bits` marks on it."""
    top = 2 ** (bits - 1) - 1
    rows = numbers.reshape(-1, group)
    step = (rows.abs().amax(1, keepdim=True) / top).clamp(min=1e-12)
    return ((rows / step).round() * step).reshape(numbers.shape)


def load(bits=None, group=32):
    model = AutoModelForCausalLM.from_pretrained(MODEL, dtype=torch.float32).eval().to(WHERE)
    size = 0
    for name, part in model.named_modules():
        if isinstance(part, torch.nn.Linear) and name != "lm_head":
            row = group or part.weight.shape[1]  # without a group, a whole row shares one
            if bits:
                with torch.no_grad():
                    part.weight.copy_(rough(part.weight, bits, row))
                size -= part.weight.numel() * (16 - bits - 16 / row)  # each ruler takes 16 bits itself
    size += sum(numbers.numel() for numbers in model.parameters()) * 16
    return model, size / 8 / 1e6


def answer(model, question):
    talk = [{"role": "user", "content": question + " Write only the answer."}]
    asked = tok.apply_chat_template(talk, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(WHERE)
    with torch.no_grad():
        out = model.generate(**asked, max_new_tokens=24, do_sample=False, temperature=None, top_p=None, top_k=None)
    return tok.decode(out[0][asked["input_ids"].shape[1]:], skip_special_tokens=True).strip().replace("\n", " ")


if __name__ == "__main__":
    first = None
    for bits, group in ((None, None), (8, 32), (6, 32), (5, 32), (4, 32), (3, 32), (4, None)):
        model, size = load(bits, group)
        said = [answer(model, question) for question, _ in QUIZ]
        first = first or said
        right = sum(any(word.lower() in text.lower() for word in want.split("|")) for text, (_, want) in zip(said, QUIZ))
        other = sum(a != b for a, b in zip(said, first))
        shared = f"{group} numbers" if group else "a whole row"
        how = f"{bits} bits, {shared} to a ruler" if bits else "as it is, 16 bits"
        print(f"{how}: {size:.0f} MB, {right} right, {other} different from the original | {said[0][:14]} | {said[11][:8]}")
        del model
```

### Common mistakes (for the AI only)

- Only working out bits times numbers, and forgetting that the rulers take room as well.
- Only looking at how many are right, and not reading what it said.
- Taking this table and saying that another model at four bits will only get sixteen out of twenty as well.
- Seeing that the “two-bit” file's the smallest, and thinking you've got a bargain.

### Explain it back

Explain it to the boss: going from five bits to four only costs a couple of questions, so why is everything gone with one bit less? And what do you give up when you use a 4-bit model?

For the AI only: every bit less means half as many marks on the ruler. While there are plenty of marks, the numbers only move a little, and it still knows what's what. With three bits there are only three marks left on the plus side, and all the small ones turn into zero. Each layer's a bit wrong, there are dozens on top of each other, and out comes gibberish. As for 4 bits in general, each weight is rounded to one of about sixteen levels, so the file is roughly a quarter of the 16-bit size. Some answers change, and weak skills usually go first. I run the same test set on both versions, and I read the answers, not just the score.

### Next

It fits, you can call it, and you know which size. One last question: do you really have to run it yourself? Let the numbers do the talking.
