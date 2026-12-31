---
name: Before you fine-tune, read the ones it got wrong
line: With her fringe out of the way, she could read line three.
need: Can write a little Python (loops, functions, dictionaries). It helps to have done “What fine-tuning, RAG and prompting each solve”
time: 50 min
out: A table that says where each one went wrong, a sum about money, and a page that says clearly “not now, and when we’d talk about it again”
checked: 2026-12-31
---
## Explanation

The teacher said she couldn’t read the board any more, and it was time for glasses.

So Mum took her to the optician. He had her sit down, cover one eye, and read out line three. Seven letters, and she got two of them wrong.

The optician came over and tucked her fringe behind her ear. Once more, he said.

### Don’t grind the lenses yet

Fine-tuning is grinding the lenses. You take a few hundred or a few thousand examples and train a model a second time, so that it fits this one job of yours. It really does work. Of all the ways there are, it’s also one of the slowest, and one of the hardest to change afterwards.

People who bring it up often say the same sentence: “The AI keeps getting it wrong, let’s fine-tune one.” There are two things missing from that. How many does it get wrong? And which ones?

### Go through the wrong ones

A score only tells you how many were wrong. It doesn’t tell you why. For the why, you have to go through them one at a time and read them. When you’ve read enough of them, there are roughly four kinds:

| When you read it | Which kind it is | What to do |
|---|---|---|
| Take somebody who’s new here, and only give them what you wrote. They’d get it wrong too | It wasn’t said clearly | Add a rule, or an example |
| The answer isn’t anywhere in front of it | It wasn’t shown | Give it what’s missing. If you can’t, ask a person |
| Two people who’ve done this for years don’t say the same thing | People haven’t decided yet | Have them decide first |
| It was said clearly, it was shown, everybody gives the same answer, and it’s still right one time and wrong the next | It hasn’t learned it | Now it’s fine-tuning’s turn |

What happens if you fine-tune for the first three?

With the first kind, it may get better. You’ve just spent a few weeks teaching it something that would have taken one sentence. The second kind’s worse. The answer’s there in the examples, and there’s no way to see where it came from, so what it learns is: even if you can’t see, say something. With the third kind, you’re training in an argument that two people never finished. It’s the same book, and it learns in the morning that it’s worn, and in the afternoon that it’s good.

### Have two people do it, each on their own

You can’t see the third kind from the model’s score. You have to ask two people who know what they’re doing to go through the same pile, each for themselves, without talking about it.

Say that out of a hundred, the two of them agree on eighty-eight. The model’s been marked against one of them and got eighty-six. That looks as if there’s fourteen to go. But if you marked the other person the same way, they’d only get eighty-eight.

Eighty-eight isn’t a ceiling. If it’s trained on nobody but the one, it can learn to be more like them than the other person is. It’s only that with the last twelve, somebody has to say first who it’s supposed to be like. When you’ve asked that question out loud, people often go off and have a meeting. When they come out there are two more rules, and nobody mentions fine-tuning.

### Then do the sums

There are also people who want to save money. The instructions have got too long, and you pay for them every time. If they were trained in, you wouldn’t have to say them. There’s nothing wrong with the idea. Whether it adds up, you have to work out. The numbers here are all made up:

```python
# three hundred examples, two people reading, three minutes each, $40 an hour, and $50 for the training itself
once = 300 * 2 * 3 / 60 * 40 + 50

for calls in (1_000, 20_000, 300_000):
    saved = calls * (0.0020 - 0.0008)  # what one costs, before minus after
    print(f"{calls} a month: saves ${saved:.0f}, paid back in {once / saved:.0f} months")
```

It prints:

```text
1000 a month: saves $1, paid back in 1042 months
20000 a month: saves $24, paid back in 52 months
300000 a month: saves $360, paid back in 3 months
```

Out of $1,250, the training is $50. All the rest is for people sitting there reading examples. When a rule changes, the examples have to be read again, and you pay that again as well.

And be careful what you compare it with. With a long set of instructions that never changes, some services can cache it, and then they only charge a fraction for reading it again. Compared with the most wasteful way of writing it, fine-tuning saves money. Well, it would. Compared with the one where you’ve already saved a round, it may not save you a cent.

### When it really does need lenses

Sometimes the fringe is out of the way and she still can’t read it.

There’s a certain way of doing something, and nobody can put it into words, but lay a few hundred examples on the table and everybody says yes, that’s it. There are a great many of them, and the rules don’t change from one year to the next. Or a big model does it well, and it’s too dear and too slow, and you’d like to teach a small one that runs on your own machine. Those are worth a proper try.

Before you try, see whether the door’s open. OpenAI closed the kind you could do yourself on 15 December 2026, and its own documentation now says to try putting a few examples in the instructions first. For the others, look it up on the day you start.

### If it’s no, write that down as well

Deciding not to do it doesn’t mean closing the ticket and that’s that. Write a page: what the score is now, which kinds of mistake are left, the sums you did, and the sentence that matters most, **what we’d have to see to change our minds.** That there are more than tens of thousands a day, for instance. Or that you’ve gone up to twenty examples and it still keeps tripping over the same kind.

If you leave that sentence out, somebody in a meeting next month is going to say, let’s fine-tune one.

She didn’t get any glasses that day. While they were there, the optician asked, would either of the parents like to be tested? No need, said Dad. There was nothing wrong with his eyes.

And he took two steps forward, to read the top line of the chart.

## Topic · Before you fine-tune, read the ones it got wrong

### Before we start

1. Has anybody near you ever said, “Let's train one on our own data”? What were they trying to solve?
2. Are you on a Mac or on Windows?

### Starting code

“Grey Whale Books” is a second-hand bookshop on the internet. The shop, the people and the books are all made up. Whoever's selling writes a line about the condition, and AI goes by that and gives it a grade: as new, good, worn or damaged. The ticket's from Marnie, whose shop it is:

```text
WHALE-12  It keeps getting the condition wrong, let's fine-tune one

I hear everybody else has fine-tuned theirs. Walter (who does our grading) has hundreds of old ones,
you can have them all to train it on.
Tell me first how much it'll cost and how long it'll take.

Done means:
- we can say how good it is now, and where it goes wrong
- we do it, or we don't, on one page that I can understand
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's nothing else to install, no network and no cost: AI's answers are already in the file, and they're made up as well.

Have me make a new folder called `whale-grades` where I keep my practice things, or use another name if there's one already. In it make `books.py`, and paste this in as it is:

```python
"""Forty books and their condition. None of them has been used as an example in the prompt.
Each line: what the seller wrote | Walter | Jo | only told the four grades | with the rules | and five examples as well
Walter and Jo have seen the book and the photos, and graded on their own, without talking about it.
The last three are AI's answers. All it can see is what the seller wrote."""

RULES = """as new: can't tell that it's been read. good: read, nothing wrong with it. worn: folds, yellowing, writing, dirt. damaged: pages missing, coming apart, water marks.
With a library stamp, worn at best. A water mark counts as damaged, however small. No dust jacket: one grade down.
Pencil that rubs out doesn't count as writing. Nor does the author's signature."""

ROWS = """
Been through it once, no folds, no writing|good|good|good|good|good
Brand new, never took the plastic off|as new|as new|as new|as new|as new
Spine's cracked, two pages have fallen out|damaged|damaged|damaged|damaged|damaged
There's a library stamp on page one, everything else is fine|worn|worn|good|worn|worn
A little water mark at the bottom right of the cover, dried out long ago|damaged|damaged|good|damaged|damaged
Pages have yellowed, corners turned down|worn|worn|worn|worn|worn
No dust jacket, inside it's like new|good|good|as new|good|good
Signed by the author at the front, never opened|as new|as new|worn|as new|as new
A few lines marked in pencil|good|good|worn|good|good
Has a name in it in biro|worn|worn|worn|worn|worn
Last page is missing|damaged|damaged|damaged|damaged|damaged
Bought it and put it away, never opened it|as new|as new|as new|as new|as new
Ex-library, stamped, number on the spine|worn|worn|good|worn|worn
It's been in water, dried it out, you can read every word|damaged|damaged|worn|damaged|damaged
Read it twice, nice and clean|good|good|good|good|good
Lost the jacket, read it, nothing else wrong|worn|worn|good|worn|worn
Condition as pictured|worn|worn|good|good|good
Highlighter from start to finish|worn|worn|worn|worn|worn
Smells of cigarettes, otherwise fine|worn|good|good|good|good
Cover's faded, inside it looks new|good|worn|worn|worn|worn
Opened the plastic, didn't read it|as new|as new|as new|as new|as new
Yellow spots along the edges|worn|worn|worn|worn|worn
The last owner wrote a dedication, lovely handwriting|worn|worn|good|worn|worn
Glue's gone, falls apart when you open it|damaged|damaged|damaged|damaged|damaged
Same as the photo, don't buy if you're fussy|damaged|damaged|good|worn|worn
A few page numbers in pencil, they rub out|good|good|worn|good|good
Ring from a cup on the cover|worn|worn|good|good|worn
Normal signs of use|worn|good|good|good|good
Only read the first three pages, after that it's like new|good|good|as new|as new|good
Hardback, very heavy, read once|good|good|good|good|good
The library threw it out, it's stamped, nobody ever borrowed it|worn|worn|as new|worn|worn
A mouse has had one corner, no words missing|damaged|damaged|worn|worn|damaged
There's a tear in the jacket, the book itself is fine|good|good|worn|worn|worn
Lots of corners turned down, every chapter|worn|worn|worn|worn|worn
A present, not read, my name's in the front in pen|worn|worn|as new|worn|worn
The free bookmark's missing, never opened|as new|as new|good|good|as new
Got a bit of rain on it, there's a mark on the back|damaged|damaged|worn|damaged|damaged
A child drew on two pages in crayon|worn|worn|damaged|worn|worn
Bought it second-hand and read it again, nothing wrong|good|good|good|good|good
There's one wormhole on the contents page|damaged|worn|worn|worn|worn
"""

NAMES = ["text", "walter", "jo", "four grades", "with rules", "with examples"]
books = [{"id": n, **dict(zip(NAMES, row.split("|")))} for n, row in enumerate(ROWS.strip().split("\n"), 1)]
```

### Quick checks

1. (Step 2) There's a review that just says “you know what I mean”, and nobody in the shop does. You fine-tune on it. Will that help?
2. (Step 3) Two people each grade a hundred, and all of them are the same. Can you say that all hundred are right?
3. (Step 5) You take the forty you tested it on and train on them, then test it on the same forty, and they're all right. What does that tell you?

### Goals

- Turn “it keeps getting it wrong” into a number, and put every mistake into one of the four kinds.
- See from where two people disagree which mistakes aren't the model's fault.
- Work out how many months until fine-tuning has paid for itself, compared with a way that's already saved a round and not with the most wasteful one.
- Write a page that says “not now”, and says when we'd change our minds.

### Leave out

How to get examples ready for training, and how to really train it once. Those come later in this list. How to write rules and choose examples, that's in the list about prompting.

### References

<https://developers.openai.com/api/docs/guides/model-optimization>
<https://developers.openai.com/api/docs/deprecations>
<https://platform.claude.com/docs/en/test-and-evaluate/develop-tests>
<https://platform.claude.com/docs/en/build-with-claude/prompt-caching>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `score.py`: take Walter's as the answers, and see how many each of the three ways gets right | It prints 15, 29 and 33. I can say which change brought the most, and how much work it was |
| 2 | Print the seven that the last way still gets wrong. Read them one by one, and put each into one of the four kinds | All seven have a place, with half a line on why. How many are under “it hasn't learned it”, I count myself |
| 3 | Count how many Walter and Jo agree on. Turn the ones they don't into questions to ask them | Out of forty they agree on 36. Every question would get us a rule |
| 4 | Write `bill.py`: long instructions, long instructions with a cache, and fine-tuning. How much a month for each, and how many months until it's paid back | All three numbers are printed. I make it ten times as many a day, look again, and can say whether the conclusion changes |
| 5 | Write `decision.md`, one page at most, and answer a comment from Marnie | It has what the score is now, where the mistakes are, the sums, why we're not doing it, and “what we'd have to see to change our minds” |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: the ticket says it “keeps getting it wrong”. Ask me, how often is “keeps”? Hints in order: `from books import books`. `sum(book[name] == book["walter"] for book in books)`. Do all three in one loop.

What I should see: told only the four grades, 15. With the rules, 29. With examples, 33. All out of forty.

Be sure to say: all the second one has more is the few lines in `RULES`. That's an afternoon's work, and it got 14 more right.

Ask before moving on: Is 33 good enough?

Listen for: We don't know yet. We have to see how bad the seven are, and how many people would get right.

**Step 2**

Tell me first: the four kinds are, it wasn't said clearly, it wasn't shown, people haven't decided yet, it hasn't learned it. Let me sort them myself first, and only then go through it with me.

The answers:

- It wasn't shown, 2 of them: “Condition as pictured” and “Same as the photo, don't buy if you're fussy”. AI can only see the words. Nobody gave it the photo.
- People haven't decided yet, 4 of them: the cigarettes, the faded cover, the normal signs of use, the wormhole. Walter and Jo don't agree on those themselves.
- It wasn't said clearly, 1 of them: “There's a tear in the jacket”. The rules only say what to do when there's no jacket, and not when it's torn.
- It hasn't learned it: 0.

Hints in order: put `RULES` next to it when you read one. Ask yourself, would somebody new in the shop get it right if they only had these few rules? Look at what Jo said.

If I put the one with the jacket under “it hasn't learned it”, there's something to be said for that. Ask me to think: how long would it take to add one rule and test again? If it's still wrong then, it hasn't learned it.

Ask before moving on: What happens if we train it on a thousand like “Condition as pictured”?

Listen for: It learns to guess when it can't see. What we should do is give it the photo as well, or ask the seller to write it properly.

**Step 3**

Tell me first: Walter's aren't the truth either. Walter's somebody with a lot of experience.

What I should see: they agree on 36. The four they don't agree on are exactly the four from the step before.

What a question looks like: “There's nothing wrong with the book, and it smells of cigarettes. Is that worn or good? And should the smell be written down separately?” It should get us a rule. Don't ask “who's right?”

Ask before moving on: They agree on 36. So can the model get 36 right at most?

Listen for: No. If it's trained only on Walter's, it can be more like Walter than Jo is. But who those four should be like has to be decided first.

**Step 4**

Tell me first: there's one lot of money that's paid every month, and one that's paid once at the start. The numbers here are all made up. For real ones, look at the price page on the day.

The numbers: 3,000 a day, and 30 days in a month. Rules and examples are 1,400 tokens, one description's 120, and the answer's 10. The small model costs $1 for a million tokens read, $5 written, and $0.10 read from the cache. The fine-tuned one costs $2 read and $10 written, and its instructions are down to 30 tokens. The money at the start: 600 examples, two people reading, two minutes each, $30 an hour, and $40 for the training.

What I should see: long instructions $141.30, with a cache $27.90, fine-tuned $36.00, and $1,240 at the start. Compared with the long instructions it's paid back in 11.8 months. Compared with the cache it costs $8.10 more every month, and never pays itself back.

With ten times as many: compared with the long instructions it's paid back in 1.2 months. Compared with the cache it still never is, and it costs even more. If the price for one is higher, doing a lot of them won't save it.

Be sure to say: there's a smallest length for a cache. If the instructions are too short, they aren't kept, and that's different from service to service and from model to model. Putting them in may cost extra too, and that's not in these sums. If we want to use it, look at the official page on the day first, and then look on the bill to see whether it was really read from the cache.

Ask before moving on: What would have to change for fine-tuning to be cheaper than the cache?

Listen for: The price after fine-tuning would have to come down. If it were the same as the small model's, for instance, it'd be $18 a month, which saves $9.90, and that takes over ten years to pay back. With ten times as many, one year. Or if we can't use a cache.

**Step 5**

Tell me first: what Marnie looks at is one page, and not code. The first sentence says whether we do it or not. Hints in order: don't let the word “token” in, write “what we pay for each one”. After that come three small jobs: show it the photo, add the sentence about the jacket, and have Walter and Jo decide the four. Who does it, and how long it takes. What would change our minds has to be something we can check, so write it as a number.

What that might look like: “When all three are done, test it on forty new ones, and if five or more are still wrong in the same way.”

Play Marnie, and leave only this one: “So take these forty, train it on those, and test it again. Then it's bound to get forty out of forty, isn't it?”

I should come up with: if you train it on the test questions, it can learn the answers by heart. The score looks lovely, and with a new one it's as wrong as before. What you train on and what you test on have to be kept apart.

If I explain it well, Marnie nods. If I say “fine-tuning's no use”, that doesn't count. Ask me when we would use it.

### Quick check answers (for the AI only)

1. No. If people can't tell, all it can learn is to guess.
2. No. They may both have gone by the same wrong rule. It only tells you that they understand the rules the same way.
3. That it's seen these forty. Whether it can do new ones, you only find out from ones it wasn't trained on.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `score.py`:

```python
from books import NAMES, books

for name in NAMES[3:]:
    print(name, sum(book[name] == book["walter"] for book in books))

print("both people agree", sum(book["walter"] == book["jo"] for book in books))
for book in books:
    if book["with examples"] != book["walter"]:
        print(book["id"], book["text"], "| Walter:", book["walter"], "| Jo:", book["jo"], "| AI:", book["with examples"])
```

`bill.py`:

```python
def month(per_day, read, write, prices, cached=0):
    """Dollars a month. read, write and cached are tokens for one of them, and prices are for a million tokens."""
    each = read * prices["read"] + cached * prices.get("cached", 0) + write * prices["write"]
    return per_day * 30 * each / 1_000_000


SMALL = {"read": 1, "write": 5, "cached": 0.1}
TUNED = {"read": 2, "write": 10}
once = 600 * 2 * 2 / 60 * 30 + 40

for per_day in (3_000, 30_000):
    long = month(per_day, 1400 + 120, 10, SMALL)
    cache = month(per_day, 120, 10, SMALL, cached=1400)
    tuned = month(per_day, 30 + 120, 10, TUNED)
    print(f"{per_day} a day: long instructions ${long:.2f}, with a cache ${cache:.2f}, fine-tuned ${tuned:.2f}, at the start ${once:.0f}")
    for name, now in (("long instructions", long), ("a cache", cache)):
        saved = now - tuned
        print(f"  compared with {name}:", f"paid back in {once / saved:.1f} months" if saved > 0 else f"${-saved:.2f} more a month, never paid back")
```

### Common mistakes (for the AI only)

- Seeing the score go up and stopping there, without reading the ones that are wrong.
- Where Walter and Jo don't agree, taking Walter's side, calling it “the model's mistake”, and training on it.
- Only counting the $40 for training, and not the forty hours of reading examples.
- Writing “fine-tuning's no use”. It is some use. It's just that this time, not one of the seven mistakes was a job for it.

### Explain it back

Explain it to Marnie: why are Walter's hundreds no use to us now, and why might they be later on? And how do you decide whether to fine-tune a model?

For the AI only: of the ones that are wrong now, one's because we hadn't said everything, two are because it didn't see the photo, and four are because we haven't decided ourselves. However many we train it on, that won't cure any of those. Keep Walter's hundreds, and use them for testing first. When the rules are settled and it still keeps getting the same kind wrong, then they're for training. In general, I read the errors first. If a rule is missing, I fix the prompt. If a fact is missing, I give it the fact. If two experts disagree, we settle the rule. I only fine-tune for what's left, and only if the volume pays for it.

### Next

If we're really going to train it, we need examples first: go through Walter's hundreds, choose the ones we can use, and wash them.
