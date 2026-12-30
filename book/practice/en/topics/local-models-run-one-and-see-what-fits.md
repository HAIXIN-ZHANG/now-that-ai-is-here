---
name: Run a model on your own computer, and see first whether it fits
line: You can lift it empty. What about when it’s full of water?
need: Can write a little Python (functions, dictionaries), and have used a terminal. A computer with 4 GB of free memory and 5 GB of free disk
time: 60 min, plus the wait for 1.4 GB to download
out: A model that answers on your own computer, a table of how much memory it takes, measured, and a one-page answer to “will this machine do?”
checked: 2026-12-31
---
## Explanation

Uncle Frank bought an old bath from some people who were pulling a house down. Cast iron, four feet, a lovely thing.

It took three of them to get it up to the third floor, and they had to stop four times. Uncle Frank stood next to it, wiping his face, and said that was that, then.

The neighbour from downstairs came up to have a look. “You haven’t put the water in yet,” she said.

### Bringing it home

Usually, when you use AI, your words go off to somebody else’s machine, get worked on there, and the answer’s sent back. But you can also download a model to your own computer. Pull out the network cable, and it still answers.

Why would anybody go to that trouble? It’s mostly one of three things. The words mustn’t leave this computer. It has to work where there’s no network. Or you want to ask it tens of thousands of times a day, and not pay for every one.

It costs you three things as well. The ones that fit are mostly small, and they’re not as clever as the big ones. How fast it is depends on your machine. And if it breaks, there’s nobody to ring.

To run one you need a program that puts the model into memory and then listens to what you say. Ollama is one of those, and it’s what we use further down.

### How heavy is the empty bath?

A model’s a very big heap of numbers. “Seven billion parameters” means seven billion of them. To see how big the download is, look at how much room one number takes:

```python
count = 7e9  # seven billion numbers

for bits in (16, 8, 4):
    print(f"{bits} bits for each number: {count * bits / 8 / 1e9:.1f} GB")
```

It prints:

```text
16 bits for each number: 14.0 GB
8 bits for each number: 7.0 GB
4 bits for each number: 3.5 GB
```

If you write each number down a bit more roughly, it takes less room. That’s called quantization. Most of what people download has around 4 bits, and the real file’s a bit bigger than the sum says, because there are a few places where you can’t be too rough.

Fitting on the disk is only the first gate. While it’s answering, the whole thing has to be in memory.

### Then you put the water in

The water’s what the two of you say.

For every bit of text it reads, it has to make a note in memory. How much you let it read at most in one go is called the context length, and a space that big is usually taken right at the start, whether you end up saying that much or not.

Here’s the same model, a file of 1.4 GB, measured on a Mac with 24 GB of memory (an M4 Pro):

| Most tokens it can read | Memory it takes |
|---|---|
| 4,096 | 1.45 GB |
| 16,384 | 2.96 GB |
| 40,960 | 6.12 GB |

It’s still the same bath, and the water’s heavier than the iron. So when somebody asks, “Can I run this model?”, you have to ask back: how long are the things you want to show it?

### When it doesn’t fit

In a computer with a graphics card, the model goes into the card’s memory first. What doesn’t fit there is left in the ordinary memory, and it gets slower. In an Apple computer the two are one and the same. If there still isn’t enough, the computer starts using the disk instead, and even your mouse moves in jerks.

And don’t give it all the memory in your sums. The browser with thirty tabs open has to live in there too.

So start from the small ones. First see how much this computer usually has free. Leave half of that for everything else, choose one that fits in the other half, and test it with ten questions of your own. If it isn’t good enough, go one size up. The other way round, downloading the biggest one first, mostly means you wait for a whole evening and then watch it say three words a minute.

Those are the kinds you can at least feel. There’s another kind that you can’t.

### The part that runs over

If you leave the tap on too long, the bath runs over, it comes through the ceiling downstairs, and the neighbour knocks on your door. If what you say is too long, nobody knocks.

Some programs quietly take away the part that doesn’t fit, often the front, and answer you all the same, and they don’t sound the least bit guilty. You give it a contract of thirty pages and ask what it says on page one. It never saw page one, and it doesn’t tell you that either.

So measure how long it is yourself beforehand, and if it’s too long, stop, and don’t send it. When the answer’s there, look at how many tokens it says it read. If it’s a lot fewer than you’d expect, some of it’s run over.

### On your own computer doesn’t mean nobody can see it

You don’t have to send your words away any more, and that’s true. But there are still a few things to look at yourself:

- Some of these programs sell models in the cloud as well, and the names are all mixed up in one list. Choose the wrong one, and your words leave the house after all.
- Unless you say otherwise, it only listens to this computer. Somebody changes the address to `0.0.0.0` so that a colleague can use it too, and now everybody else on the same network can.
- The logs you write yourself are a copy too.

And the one on your own computer won’t get better by itself. Small models talk very smoothly, and smooth isn’t the same as right. You still have to ask it every single test question.

They got the bath plumbed in, in the end. Uncle Frank had somebody come and look at the floor. She worked on it for a while, and said yes, all right. Half full.

Every evening now, Uncle Frank has half a bath.

## Topic · Run a model on your own computer, and see first whether it fits

### Before we start

1. How much memory has your computer got? And how much of the disk is free? If you don't know, we'll look together first.
2. Are you on a Mac, Windows or Linux?
3. Has Ollama been installed on this computer before? Are there any models in it that you want to keep?

### Starting code

“Wattle Lane Vets” and all the messages in it are made up. Today's ticket:

```text
VET-19  Last night's messages, one line each

Tess (front desk): There are thirty-odd of them when I come in. I'd like AI to boil each one down
to a line first, and mark whether it's urgent.
The boss says customers' words mustn't leave the clinic's computers.
The one at the front desk is old, 8 GB of memory, and the browser and the roster program are always open.
If that works, I'd like to show it the old records too, and ask it who's allergic to what.

Done means:
- we can say whether it fits on the one at the front desk
- can we use those single lines as they are?
- will it do for the old records?
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/).

Make a new folder called `vet-notes`, or use another name if there's one already. In it make `notes.py`, and paste this in as it is:

```python
"""Messages left overnight at an animal clinic. The people and the animals are all made up."""

NOTES = [
    "Hi, my dog Biscuit ate a piece of chocolate this morning, about the size of my thumb, and he's been panting ever since. Should I bring him in right now?",
    "You said to come back four weeks after the cat's injection. Could I move it to Saturday afternoon? Any time after three is fine.",
    "Not about an animal. Is the pot of mint by your front door for sale? If not, could you cut me a couple of sprigs?",
]
OLD = "Biscuit, four years old, allergic to penicillin.\n" + "\n".join(
    f"Visit {n}: weight {8 + n % 5} kg, bright, eating normally, nothing prescribed." for n in range(1, 401)
)
```

Don't install Ollama yet. That comes in step 2.

### Quick checks

1. (Step 1) A model has thirty billion numbers, with 4 bits for each. About how big is the file? A laptop has 12 GB of memory free. Can it run it?
2. (Step 3) A colleague says, “The model's only a 2 GB file, and I've got 3 GB free. That'll do.” What did he forget to count?
3. (Step 4) You give it a novel of a hundred thousand words, and ask what colour coat the heroine has on in chapter one. It answers straight away: blue. Do you believe it?

### Goals

- Work out before the download how much memory the model needs, and how much the conversation does.
- Run a model on my own computer, and measure how much it really takes and how fast it is.
- Notice when something was too long and got cut off quietly, and not let that happen.
- Write a one-page answer: which machine will do, for what, and what hasn't been tried.

### Leave out

How quantization is done, how to switch between models from a program, and when it's worth running one yourself. Those come later in this list. What a token is, that's in “Tokens and the context window”.

### References

<https://docs.ollama.com/context-length>
<https://docs.ollama.com/faq>
<https://docs.ollama.com/api/generate>
<https://ollama.com/library/qwen3/tags>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See how much memory and disk my computer has. Write `guess.py`, and work out how much three lengths would need | It prints three lines. I write down “I guess it'll take this much”, to compare later |
| 2 | Install Ollama and download the model. Write `vet.py`, and boil the three messages down to a line each | All three lines are printed. Next to each I write “is it right, and if not, what's wrong” |
| 3 | Measure how much memory it really takes at the three lengths, and how many tokens a second it does | There's a table with the guess and the measurement next to each other. I can say why longer takes more |
| 4 | Give it the old records with four hundred visits, and ask what Biscuit is allergic to. Write `fits`, which doesn't send anything that's too long | I've seen it lose the beginning once. `fits` can stop that one |
| 5 | Write `reply.md` to answer the ticket, one page at most. Stop the model, and decide whether to keep it | All three questions are answered, and it says that we haven't tried it on the front desk's computer. `ollama ps` is empty |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory, with Ollama 0.40.18 and `qwen3:1.7b` (2026-12-31). Mine won't be the same. Go by what I get printed, and don't treat these as the right answers.

**Step 1**

To see the memory: on a Mac it's under “About This Mac”, or type `sysctl -n hw.memsize`. On Windows it's under “Performance” in Task Manager. On Linux type `free -h`. Look at how much is free, and not only at how much there is.

Give me these numbers, they're this model's own: 2 billion numbers, with about 5 bits for each on average. 28 layers, with 8 groups in each, and 128 numbers in a group. For every token it keeps two sets, and each number takes two bytes.

Hints in order: model = how many numbers × bits ÷ 8. Conversation = 2 × layers × groups × numbers in a group × 2 bytes × length. Divide by 1e9 and it's GB.

What I should see: 1.72 GB for 4,096, 3.13 for 16,384 and 5.95 for 40,960.

If I've got less than 8 GB of memory, or less than 4 GB free, use `qwen3:0.6b`. Its page says 523 MB. Nobody's tried this topic with that one, so go by what I see.

Ask before moving on: The one at the front desk has 8 GB. Can you count on 8 GB?

Listen for: No. The system, the browser and the roster program all live in there. You have to look at how much it usually has free.

**Step 2**

Install it from [the official download page](https://ollama.com/download). When that's done, type `ollama pull qwen3:1.7b`, 1.4 GB. If I've got Ollama already, don't touch the models I had and don't touch the settings.

Only connect to `127.0.0.1`. If I want to be surer still, turn off the part that's in the cloud with `OLLAMA_NO_CLOUD=1`, the way the official page says, and then start Ollama again.

Hints in order: `POST /api/generate`, with `stream` set to `False`, so the whole answer comes at once. Add `"think": False`, or this model will think for several hundred tokens first. Here that took twenty to fifty times as long, and it still thought the mint was urgent. A fixed `seed` makes it a bit easier to compare, but with another version or another machine it'll change all the same.

The three lines we got here: “Urgent. Bring Biscuit in immediately.” “Urgent: Move cat's injection to Saturday afternoon.” “Urgent. Cut me a couple of sprigs of mint.”

What's wrong with them: the first one was right this time. The other two aren't urgent at all. And the third doesn't say that it's not about an animal, and it's got the boss out of bed for a sprig of mint.

Let me find what's wrong first, and don't say it for me. If all three are right for me, make up five harder ones.

Ask before moving on: All three lines read smoothly. What does that tell you?

Listen for: That it can talk. Whether it got “urgent” right, you only know by holding it up against the answers.

**Step 3**

Hints in order: every time you change the length, ask it some little thing first, because only then does it load itself again with the new one. In `GET /api/ps`, `size` is how much it takes altogether, and `size_vram` is the part on the graphics card. The speed is `eval_count` divided by `eval_duration`, and that second one is in billionths of a second.

What we measured here: 1.45, 2.96 and 6.12 GB. About a hundred and forty to a hundred and sixty tokens a second. The first message took half a second to a second longer, and that was the model being loaded.

If `size_vram` is smaller than `size`, part of it didn't get onto the graphics card, and it'll be slow. On an Apple computer the two are the same, and all that tells you is that the graphics part is doing all the work.

Ask before moving on: The guess is a little way off the measurement. Do we have to change it until they're exactly the same?

Listen for: No. The guess is there so that you know before you download whether it's two or three times too big, not to get the last few megabytes right.

**Step 4**

Tell me first: the records come to 27,847 characters. The first line says that Biscuit's allergic to penicillin, and after that there are four hundred perfectly ordinary visits.

What we saw here: with a length of 4,096 it says that it only read 2,050 tokens, and it answers that “there is no mention of allergies” in the records. With 16,384 it read 7,778, and answers “Biscuit is allergic to penicillin.”

Be sure to say: there was no error. The front had been taken away, it didn't see it, and so for the model it wasn't there. If a vet reads that sentence, something terrible can happen.

Hints in order: roughly, count one token for every three characters. In English it's mostly nearer four, so that's too many, and too many is the safe side. Odd words and emoji can take more. Leave three hundred for the answer as well. If it doesn't fit, don't send it, and say why.

If mine gets it right both times, look first at how many tokens it read, and then put the visits up to a thousand.

Ask before moving on: If it's got enough length, can we safely ask it about allergies?

Listen for: Not then either. It did read it, but it can still miss it or say it wrong. For something like an allergy, go to that box in the record and look. Nobody needs it to guess.

**Step 5**

The answer should have in it: the one at the front desk may have room for the shortest kind, which takes about one and a half GB, but it has to be measured on that machine. The single lines are all right for a person to run their eye over first, but don't go by what it says about urgent. It won't do for the old records. For allergies, look in that box.

Play the boss, and leave one comment: “It's on our own computer, so it can look at any records it likes. There's no harm in that, is there?”

I should come up with: the words haven't left this computer, and that's good. But we still have to look after who can use it, and what's been left in the logs. And if it misses something, that can hurt a dog just as much.

To finish: `ollama stop qwen3:1.7b`, and `ollama ps` should be empty. We need it for three more topics. If I want the room back, type `ollama rm qwen3:1.7b` then, and read the name carefully first.

### Quick check answers (for the AI only)

1. About 15 GB. No, the model alone is more than what's free, and that's without the conversation.
2. The part for the conversation, and the other programs on the computer. It depends on how much he wants it to read in one go.
3. Not yet. See how many tokens it read. Chapter one was very likely thrown out long ago.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `guess.py`:

```python
def guess(count, bits, layers, groups, size, context):
    """How many GB the model needs, and how many the place where it notes down the conversation."""
    model = count * bits / 8
    talk = 2 * layers * groups * size * 2 * context  # two sets for every token, two bytes for every number
    return model / 1e9, talk / 1e9


for context in (4_096, 16_384, 40_960):
    model, talk = guess(2.0e9, 5, 28, 8, 128, context)
    print(context, f"{model:.2f} + {talk:.2f} = {model + talk:.2f} GB")
```

`vet.py`:

```python
import json
import urllib.request

from notes import NOTES, OLD

HOST = "http://127.0.0.1:11434"
MODEL = "qwen3:1.7b"


def call(path, body=None):
    data = json.dumps(body).encode() if body else None
    request = urllib.request.Request(HOST + path, data, {"content-type": "application/json"})
    with urllib.request.urlopen(request, timeout=300) as answer:
        return json.load(answer)


def ask(prompt, context=4096):
    return call("/api/generate", {
        "model": MODEL, "prompt": prompt, "stream": False, "think": False,
        "options": {"num_ctx": context, "seed": 7},
    })


def fits(prompt, context, room=300):
    """Rough: three characters count as one token, and leave a bit of room for the answer."""
    return len(prompt) / 3 + room <= context


def short(note):
    return ask("Boil the message below down to one line of no more than twelve words. First say whether it's urgent "
               "or not, then what has to be done. Write only that one line.\n\nMessage: " + note)


if __name__ == "__main__":
    for note in NOTES:
        got = short(note)
        speed = got["eval_count"] / got["eval_duration"] * 1e9
        print(got["response"], f"| {got['total_duration'] / 1e9:.1f} seconds, {speed:.0f} tokens a second")

    for context in (4096, 16384, 40960):
        ask("Hello", context)
        now = call("/api/ps")["models"][0]
        print(context, f"{now['size'] / 1e9:.2f} GB, {now['size_vram'] / 1e9:.2f} GB of it on the graphics card")

    question = OLD + "\n\nWhat is Biscuit allergic to? Write only the name of the medicine."
    for context in (4096, 16384):
        got = ask(question, context)
        print(context, "fits" if fits(question, context) else "doesn't fit", got["prompt_eval_count"], got["response"])
```

### Common mistakes (for the AI only)

- Only looking at how big the model's file is, and not counting the conversation.
- All three lines read smoothly, so you write “can be used” on the ticket.
- Seeing “no mention of allergies”, thinking the model's stupid, and not looking at how much it read.
- It runs on your own computer, so you write that it runs on the one at the front desk too.

### Explain it back

Explain it to Tess: it's the same record, so why can it sometimes tell you about the allergy, and sometimes it says there isn't one? And how do you know if a model will fit on a machine?

For the AI only: it can only read so much in one go. The record's longer than that, so the front is quietly taken away, and the allergy happens to be on the first line. It didn't see it, so it says there isn't one. For the fit, I add two things: the weights, which is parameters times bits per weight, and the memory for the conversation, which grows with the context length. Then I leave room for everything else on the machine, and I measure it on the real one.

### Next

Now it's answering on your own computer. Next, have one program ask the one at home today, and one you pay for tomorrow, without writing the code again.
