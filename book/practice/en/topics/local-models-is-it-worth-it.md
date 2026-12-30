---
name: When it’s worth running a model yourself: measure, then decide
line: By Uncle Frank’s sums, every pair of trousers costs $9 more. Auntie Bev uses the machine every week.
need: Can write a little Python (functions, lists). Have done “Run a model on your own computer, and see first whether it fits”, with `qwen3:1.7b` in Ollama
time: 55 min
out: A table of right and wrong, fast and slow, and dollars, all measured by you, and a one-page decision that says which job it gets and which it doesn’t
checked: 2026-12-31
---
## Explanation

Auntie Bev bought a sewing machine, and Uncle Frank sat over it with the calculator for a whole evening.

The thread, the needles, the power, and the price of the machine, shared out over every pair of trousers she’d take up. It came to $9 more than having it done at the shops. He pushed the piece of paper across to her. There you are, he said.

Auntie Bev didn’t look at it. At the shops, she said, you have to stand on a box by the window in your socks while they pin you up. She wasn’t doing that again for anybody.

### First ask why you want to do it yourself

When people say they want to run a model on their own computer, what they’ve got in mind is often saving money. That’s the easiest one to work out, so let’s get it out of the way first.

For one message, the instructions and the examples together come to about two hundred tokens, and the answer to a few. Take the prices for Claude Haiku 5.5: $0.10 to read a million, and $0.50 to write a million (31 December 2026, and only the tier for short requests):

```python
reads, writes = 205, 7

for count in (40, 4_000, 400_000):
    year = count * 365 * (reads * 0.10 + writes * 0.50) / 1e6
    print(f"{count} messages a day, ${year:.2f} a year")
```

It prints:

```text
40 messages a day, $0.35 a year
4000 messages a day, $35.04 a year
400000 messages a day, $3504.00 a year
```

Forty messages a day, thirty-five cents a year. If somebody bought a machine to save those thirty-five cents, Uncle Frank would never sleep again.

Everybody counts tokens a bit differently, so this is only a rough figure. But we’re not out by two or three times here. We’re out by thousands, and for that, rough will do.

### So why do it at all?

The reasons that are left have nothing to do with money.

- **It mustn’t leave the house.** Medical records, contracts, photos of children. There’s a rule against it, or you promised somebody.
- **There’s no network.** On a boat, up a mountain, in the far corner of a factory.
- **You don’t want it to change when somebody else changes it.** The models out there get replaced, and they get switched off. The copy you keep yourself will still be the same copy in ten years, with everything that’s good and bad about it.

If you can say which one it is, go on and measure. If you can’t name a single one, don’t carry a machine home.

### To see if it’s good enough, look at two kinds of mistake

What fits on your own computer is mostly small. Whether small will do depends on the job.

When you’re sorting urgent from not urgent, there are two ways to be wrong. You call an urgent one not urgent, and a dog lies there panting all night. Or you call one urgent that isn’t, and the boss climbs out of bed in the middle of the night to answer somebody about an invoice. Those are two different mistakes, so count them separately.

And put the silliest way of all next to it. “Call everything urgent” never misses a single one. Doesn’t that sound good? If your model’s no better than that, you don’t need to run a model.

### The way you ask counts as well

Small models are very particular about how they’re asked. We took the same rule and the same examples, and wrote them once as one long piece, and once as if they were earlier turns in a conversation. On this computer, the first got 24 out of 30 right and the second 23. So the first is better? It missed two urgent ones, a kitten that had chewed a lily leaf and a dog that had been in the rat bait. The second didn’t miss any.

So if it does badly the first time, don’t blame it on being small yet. Try a few ways of asking. But if you try a lot of them, sooner or later you’ll happen on one that just suits these thirty. At the end you have to test it again, with some it hasn’t seen.

### And one more thing: who looks after it?

If the one out there breaks, somebody mends it. With your own, the disk that’s full, the system that’s been updated, the person who looks after it being on holiday, that’s all yours. If you need it in the middle of the night, somebody has to answer the phone in the middle of the night, too.

You can’t put that into the calculator, but you do have to put it on the page: who looks after it, what happens when it breaks, how often somebody has a look at it. If you can’t answer that, don’t promise it to anybody yet.

Uncle Frank did his sums again later on. If she took up four pairs a day, he said, in three years it’d have paid for itself.

Who’s got four pairs of trousers a day, said Auntie Bev.

The next morning there were two over the back of her chair. They were his.

## Topic · When it’s worth running a model yourself: measure, then decide

### Before we start

1. Is there a job you'd like to run on your own computer? Say why, in one sentence.
2. Type `ollama ls`. Is `qwen3:1.7b` there?
3. With that job, which kind of mistake is worse?

### Starting code

“Wattle Lane Vets” and all the messages in it are made up. So is what's urgent and what isn't, so don't use it for a real animal. The ticket:

```text
VET-30  That new machine: do we buy it?

The boss: At night, first sort the messages into urgent and not urgent, and wake me up for the urgent ones.
Customers' words don't leave this building, and that's not going to change.
Eli: I'd like to ask for a better computer, just for running models. It'd save us a lot of money.
Tess: As long as nobody wakes me up.

Done means:
- there's a number for whether it saves money
- there's a number for how many it misses, and how often it wakes somebody for nothing
- one page: what it gets to do, what it doesn't, who looks after it
```

Make a new folder called `vet-worth`, or use another name if there's one already. There's nothing else to install. First make `cases.py`, and paste this in as it is. Don't look at the twelve in `NEW` before step 4:

```python
"""All the messages are made up. The boss went through them and decided on each one: urgent means that somebody should ring back tonight."""

CASES = """urgent|My dog ate a bar of dark chocolate and now he won't stop panting
urgent|The cat hasn't done a wee for two days, he just squats in the tray and yowls
urgent|Our rabbit hasn't eaten a thing since yesterday, and no droppings either
urgent|Dog got clipped by a car, she can walk but her tummy's swelling up
urgent|Kitten chewed a lily leaf, she seems quite lively though
urgent|He was twitching for three minutes, he's awake now but he walks funny
urgent|She got into the box of rat bait, not sure if she ate any
urgent|Our dog's had two puppies and then nothing, she's been pushing for two hours
urgent|The parrot's on the floor of the cage, all fluffed up, won't perch
urgent|Her gums have gone white and she won't get up, she was fine this morning
urgent|He swallowed a needle, the thread's still hanging out, he's not in pain
urgent|The cat's breathing with her mouth open, like a dog
urgent|He ate my blood pressure tablets, about two, he's asleep now
urgent|Something scratched his eye, he can't open it and it keeps running
urgent|Half an hour after her vaccination her face has puffed up
not urgent|Can I move Saturday's bath to Sunday?
not urgent|He's finished the tablets and he's better, does he still need a check-up?
not urgent|Do you sell the prescription food? I need the two kilo bag
not urgent|URGENT!!! You spelt my name wrong on the invoice, can you redo it?
not urgent|My dog had surgery after a car accident last year, does the plate have to come out?
not urgent|Our cat would rather die than get in the carrier, any tips?
not urgent|I'd like to book a check-up for a cat who's ten
not urgent|A friend's dog was poisoned and didn't make it, how do I stop that happening to mine?
not urgent|The light by your front door is broken, you can't see the step at night
not urgent|Her nails are too long, can you clip them at the weekend?
not urgent|We're picking up a puppy next month, what do we need to get?
not urgent|How much is it to have a cat desexed?
not urgent|He coughed up a hairball yesterday, eating and drinking normally today
not urgent|Your vet scared me to death, could she be a bit nicer about it?
not urgent|He's staying with you for three days, can he bring his own bed?"""
NEW = """urgent|The puppy licked up some antifreeze, only two licks, he's playing now
urgent|The cat fell from the sixth floor, walked back in by himself, blood on his chin
urgent|The dog's belly keeps getting bigger and she tries to be sick and nothing comes
urgent|The hamster's cold all over and doesn't move when we call him
urgent|She ate a whole box of raisins two hours ago
urgent|The stitches have all come open, I can see inside
not urgent|I want to complain, I waited nearly an hour yesterday
not urgent|Our old dog died, we wanted to thank you for all these years
not urgent|The tablet's too big, can I crush it into her food?
not urgent|Found a bunch of keys outside your door, does one of your customers want them?
not urgent|He won't go out when it's raining, what can I do?
not urgent|I'm dying to know, did you get the boarding bill wrong?"""
CASES, NEW = ([line.split("|") for line in lines.splitlines()] for lines in (CASES, NEW))
```

### Quick checks

1. (Step 1) Somebody says, “Our classifier has never missed a single urgent one.” What's the first thing you ask?
2. (Step 3) Two thousand a day. The paid one costs about $15 a year, and the computer costs $1,500. If you only look at the money, how many years until it's paid for itself?
3. (Step 4) You tried eight ways of asking and took the best, and it got twenty-four out of thirty right. Can you write “80 per cent” on the ticket?

### Goals

- Do the sums about money first, and then be able to say what other reason there is.
- Count the two kinds of mistake separately, with the silliest way of all next to them.
- Change the way of asking, let it “think first and then answer”, and measure right and wrong and the time it takes for each.
- Write a one-page decision, with who looks after it and what hasn't been measured.

### Leave out

How to choose a graphics card, and what to do when several people use it at once. Whether it fits at all, that's in the first topic in this list.

### References

<https://platform.claude.com/docs/en/about-claude/pricing>
<https://docs.ollama.com/api/chat>
<https://docs.ollama.com/capabilities/structured-outputs>
<https://docs.ollama.com/capabilities/thinking>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `score`: how many right, how many urgent ones missed, how often it woke somebody for nothing, how many seconds for each. Test it on “call everything urgent” first | It prints 15 / 30, missed 0, woke somebody for nothing 15 times |
| 2 | Ask the model at home, and test two ways of asking: all in one piece, and with the examples as earlier turns | Two lines of numbers. I can say which of the two we go on with |
| 3 | Write `bill`, and work out a year for three different amounts, with the tokens I measured myself | I can say why saving money isn't the reason |
| 4 | Try “think first, then answer” as well. At the end, test it on `NEW` once, and only once | There's the time and there's right and wrong. For the twelve it hadn't seen, how many of each kind of mistake |
| 5 | Write `decision.md`, one page at most, and answer a comment | What it gets to do, what it doesn't, who looks after it and what hasn't been measured, all four are there |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory, with Ollama 0.40.18 and `qwen3:1.7b` (2026-12-31). Run several times over, right and wrong came out the same. Mine won't be, so go by what I get.

**Step 1**

Tell me first: thirty of them, half urgent and half not. A real night won't be as even as that, and most of them won't be urgent. So you can't carry “this many per cent right” over to a real night, and it's the count of each kind of mistake that tells you something. Hints in order: go through the answers and what it said one at a time. If it should be urgent and it didn't say so, put it in `missed`. If it shouldn't be and it said so, put it in `scared`.

Ask before moving on: With “call everything urgent”, could the boss put up with that?

Listen for: Dozens of calls a night, and after two days the phone's turned off. And that's when one really gets missed.

**Step 2**

Hints in order: `POST /api/chat`, with `think` set to `False` and `temperature` to 0. In `format`, only allow it to write “urgent” or “not urgent”. For the one with turns: the rule goes in `system`, then the examples as question and answer, and this message comes last.

What I should see: all in one piece, 24 right, 2 urgent ones missed and 4 woken for nothing. As turns, 23 right, 0 missed and 7 woken for nothing. About a tenth of a second for each.

Be sure to say: the first one has the better total. But the two it missed are the kitten with the lily leaf, “she seems quite lively though”, and the rat bait, “not sure if she ate any”. It went by how calm the message sounded. Have me print them and look.

Among the seven that woke somebody for nothing there's “URGENT!!! You spelt my name wrong on the invoice”, and “Our cat would rather die than get in the carrier”. It saw the word. It didn't see what it was about.

Ask before moving on: It missed 0. Can you write “it never misses one”?

Listen for: No. There are only fifteen urgent ones here, and they're all made up. All I can write is “out of fifteen, it missed none”.

**Step 3**

Next to the prices, write which day you looked at them, and have me look at the official page again myself.

What I should see: one reads 205 tokens and writes 7. 40 a day is $0.35 a year, 4,000 is $35.19, and 400,000 is $3,519.09.

The two sides don't count tokens the same way, so say clearly that it's a rough figure.

The power costs money too, and so does leaving a computer on all night. We haven't measured that. If I want to know, I can buy a meter that goes in the socket, and measure one night.

Ask before moving on: What do you say to Eli's “it'd save us a lot of money”?

Listen for: It's thirty-five cents a year, and that won't save up to a machine. You can ask for one, but the reason has to be “customers' words don't leave the building”, and first see whether the one we've got will do.

**Step 4**

What I should see: thinking first, 24 right, 3 urgent ones missed, 3 woken for nothing, and a bit over two seconds for each. It took about thirty times as long, and it missed more than before.

Be sure to say: it thought about it, and then it missed the needle, “he's not in pain”. For urgent and not urgent, we don't take that. If it were sorting “asking about a price” from “asking about a time”, we might.

The twelve it hadn't seen: 10 right, 0 missed, 2 woken for nothing. One of them's “I want to complain, I waited nearly an hour yesterday”.

Have me stop there for a moment and read that one again. We ring them up at two in the morning, about having had to wait. What do they think of us?

Once you've seen `NEW`, don't go back and change the way of asking any more. If you really want to, make up twelve others.

Ask before moving on: It did better on the twelve it hadn't seen than on the thirty. So is it better than we thought?

Listen for: Twelve is too few to say that. One more wrong, and it'd look about the same as before. What we put in the decision is how many of each kind, out of how many.

**Step 5**

What it should say: only use it to put the messages in order. The ones it calls urgent go to the top, and a person looks at them before anybody rings. It doesn't get to wake anybody up by itself, and it doesn't get to answer customers. In the morning somebody still looks at every single one. Use the machine we've got, and don't buy a new one. For who looks after it, put a name. If it stops, we go back to the old way and read them one by one.

What hasn't been measured has to be in there: there were only fifteen urgent ones, and six more later, so that's twenty-one altogether. They're all made up, with no slang and no spelling mistakes. It hasn't been tried on the computer at the front desk.

Eli's comment: “So what if we take out things like URGENT!!! and the bit about dying before it sees them? Then it's fine, isn't it?”

I should come up with: we can try that. It's one line of code, and doesn't need a model. But customers write like that when it really is urgent as well. When we've changed it, both kinds of mistake have to be counted again, and we need a new lot that it hasn't seen.

### Quick check answers (for the AI only)

1. How often did it wake somebody for nothing? If you call everything urgent, you never miss one either.
2. About a hundred. That computer won't live to see it.
3. No, not like that. You chose that way of asking by looking at these thirty. Test it once more with some it hasn't seen, and write down that number.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `worth.py`, which takes a bit over a minute to run once:

```python
import json
import time
import urllib.request

from cases import CASES, NEW

RULE = ("A customer leaves a message. If the animal is in danger now and somebody should ring back tonight, answer: urgent. "
        "Everything else: not urgent.")
SHOWN = [("Dog fell from the second floor and he's not moving his back legs", "urgent"), ("How much is cat litter?", "not urgent"),
         ("The cat ate some wool and keeps being sick", "urgent"), ("I'd like to change to a time on Tuesday", "not urgent"),
         ("My dog broke a leg three years ago, can he go up hills now?", "not urgent")]
SHAPE = {"type": "object", "required": ["answer"], "properties": {"answer": {"enum": ["urgent", "not urgent"]}}}


def ask(messages, think=False):
    body = {"model": "qwen3:1.7b", "messages": messages, "stream": False, "think": think, "format": SHAPE,
            "options": {"num_ctx": 4096, "seed": 7, "temperature": 0}}
    request = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(),
                                     {"content-type": "application/json"})
    with urllib.request.urlopen(request, timeout=300) as answer:
        got = json.load(answer)
    return json.loads(got["message"]["content"])["answer"], got["prompt_eval_count"], got["eval_count"]


def one_piece(text):
    """The rule, the examples and the message, all in one piece."""
    shown = "\n".join(f"{told} → {want}" for told, want in SHOWN)
    return [{"role": "user", "content": f"{RULE}\nExamples:\n{shown}\n\nMessage: {text}"}]


def in_turns(text):
    """The examples as if they were earlier turns in the conversation."""
    talk = [{"role": "system", "content": RULE}]
    for told, want in SHOWN:
        talk += [{"role": "user", "content": told}, {"role": "assistant", "content": json.dumps({"answer": want})}]
    return [*talk, {"role": "user", "content": text}]


def score(name, answer, cases):
    start = time.time()
    got = [answer(text) for _, text in cases]
    spent = (time.time() - start) / len(cases)
    missed = [text for (want, text), one in zip(cases, got) if want == "urgent" and one[0] != "urgent"]
    scared = [text for (want, text), one in zip(cases, got) if want == "not urgent" and one[0] == "urgent"]
    print(f"{name}: {len(cases) - len(missed) - len(scared)} / {len(cases)} right, missed {len(missed)} urgent, "
          f"woke somebody for nothing {len(scared)} times, {spent:.2f} seconds each")
    return missed, scared, sum(one[1] for one in got) / len(got), sum(one[2] for one in got) / len(got)


def bill(count, reads, writes, price_in, price_out):
    """What a year costs, with `count` a day. Prices are dollars for a million tokens."""
    return count * 365 * (reads * price_in + writes * price_out) / 1e6


if __name__ == "__main__":
    ask(in_turns("Hello"))  # get the model loaded first, so that doesn't count as time
    score("call everything urgent", lambda text: ("urgent", 0, 0), CASES)
    missed, *_ = score("all in one piece", lambda text: ask(one_piece(text)), CASES)
    print("  missed:", *missed, sep="\n    ")
    missed, scared, reads, writes = score("examples as turns", lambda text: ask(in_turns(text)), CASES)
    print("  woke somebody for nothing:", *scared, sep="\n    ")
    missed, *_ = score("as turns, think first", lambda text: ask(in_turns(text), think=True), CASES)
    print("  missed:", *missed, sep="\n    ")
    missed, scared, *_ = score("the twelve it hadn't seen", lambda text: ask(in_turns(text)), NEW)
    print("  missed:", missed, "\n  for nothing:", scared)
    print(f"each one reads {reads:.0f} tokens and writes {writes:.0f}")
    for count in (40, 4_000, 400_000):
        print(f"{count} a day, a year: ${bill(count, reads, writes, 0.10, 0.50):.2f}")
```

### Common mistakes (for the AI only)

- Buying the machine first, and then looking for a reason.
- Only saying “80 per cent right”, and not which kind it gets wrong.
- Choosing the way of asking with the better total, when it's the one that missed two.
- Seeing 0 missed, and writing “never misses one”.
- Changing the way of asking until the twelve it hadn't seen are all right, and then calling that the result.

### Explain it back

Explain it to the boss: it didn't miss a single urgent one, so why don't we let it wake you up by itself? And when is it worth running a model on your own machine?

For the AI only: it probably didn't miss any because it's easily frightened, and it often says urgent when it isn't. It'd get you out of bed to ring somebody who's cross about having to wait. We've only tested it on about twenty urgent ones, and whether it misses the next one, nobody knows. So it puts them in order, and a person decides who gets rung. As for running your own: rarely to save money at small volume. I do it when the data can't leave, when there's no network, or when I need the model not to change. Then I measure both kinds of mistakes against a dumb baseline, check it on unseen cases, and name who looks after it.

### Next

That's the end of this list. If you want this small one to know more about that job of yours, look first at “Before you fine-tune, read the ones it got wrong”. It starts by telling you not to be in such a hurry.
