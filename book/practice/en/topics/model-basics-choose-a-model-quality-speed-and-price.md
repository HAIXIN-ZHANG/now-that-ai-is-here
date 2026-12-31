---
name: Choosing a model: quality, speed and price
line: You may not need the dearest, and the cheapest may not do. Try them on your own questions.
need: Know what a token is
time: 40 min
out: A comparison you ran yourself, and a choice you can give reasons for
checked: 2026-12-30
---
## Explanation

A clock repairer has opened up beside the bakery. Very good, by all accounts, and said to have worked on the clocks in a museum.

Someone brought in an alarm clock with a flat battery. The repairer looked it over, put in a new one, charged the price of repairing a clock and took the time it takes to repair a clock.

It was beautifully done. There was nothing wrong with it whatsoever.

### Big ones and small ones

Every company that makes models makes more than one. There’s usually a big one that thinks things through, costs more and takes its time. There’s a small one, quick and cheap, that trips more easily over hard questions. And there are one or two in between.

The names and the rankings change every few months, so there’s no point learning them. What’s worth remembering is that three things are always pulling at each other, **quality, speed and price**. If someone offers you the best of all three, you’re probably reading an advertisement.

Some models now come with another dial, for thinking a bit longer or a bit less. The same model does better when it thinks longer, and it’s slower and dearer too. So what you’re comparing is sometimes not only which one, but which one at which setting.

### Rankings test someone else’s questions

First place on a leaderboard means it did well in that exam. The exam was mostly maths olympiad problems, code, and multiple choice for people with doctorates.

What you’ve got is a crumpled receipt, and you want the name of the shop and the amount paid. No leaderboard has ever tested your local supermarket.

So set the questions yourself. You don’t need many. Start with ten receipts and choose them with a bit of care. A few clear ones, one with a grease stain, one with a discount, one where “total” and “paid” aren’t the same. **Write down the answer to each before you show it to a model.** If you do it the other way round, you look at its answer and catch yourself nodding. Mm, yes, I suppose you could put it like that.

### Then put it in a table

Three models, ten receipts. These numbers are made up, and they’re not from the same shop as the sums further down. They’re just for practising how to read one.

| | How many right | Seconds each | Price for 10,000 |
|---|---|---|---|
| Small | 7 | 1 | $6 |
| Medium | 10 | 2 | $22 |
| Large | 10 | 6 | $110 |

First cross out what isn’t good enough. The small one got three wrong. Go and see how, and it turns out it took “total” for “paid” every time. So add a sentence to the instructions and test it again. If that puts it right, it’s back in, and it’s still the cheapest.

Among those left, compare speed and price. The large and the medium both got full marks. The extra eighty-eight dollars didn’t buy anything.

Mind you, ten out of ten doesn’t mean ten thousand out of ten thousand. And if they’re only one or two apart, don’t be in a hurry to name a winner. Run the same receipt several times, and one model can be right once and wrong once all by itself. If you’re in doubt, add questions.

### A small sum

Prices are usually given as “so much per million tokens”, with reading and writing counted separately. Writing often costs several times as much.

For a receipt, it reads the instructions and the receipt, 900 tokens together, and writes 60. Say reading costs $1 and writing costs $5.

```js
const perCall = (900 * 1 + 60 * 5) / 1_000_000;
console.log('One: $' + perCall);
console.log('Ten thousand: $' + (perCall * 10_000).toFixed(0));

const thinking = (900 * 1 + (60 + 800) * 5) / 1_000_000;
console.log('Ten thousand, thinking for 800 first: $' + (thinking * 10_000).toFixed(0));
```

It prints:

```text
One: $0.0012
Ten thousand: $12
Ten thousand, thinking for 800 first: $52
```

Watch that last line. When a model thinks before it answers, you may not get to see what it thought, and you usually pay for it at the price of writing. The answer’s one line long. The bill’s seen more of it than that.

Real prices differ from company to company, and they change. Look at the official price page on the day you need it and write the date beside it.

### Which end to start from

There are two ways, and Claude’s own documentation describes both.

One starts cheap and moves up only if it isn’t good enough. That suits big numbers of simple jobs where a mistake is easy to see.

The other starts strong, shows that the thing can be done at all, and then moves down to see how cheap it can get. That suits hard jobs, where you don’t know yourself whether it’s possible. It saves you three days of struggling with a small model and thinking it’s the way you write prompts.

One product needn’t stick to one model either. The small one can do the sorting and the big one the long letter to a customer, each at what it’s good at.

### Write down when you’d change your mind

When a mistake starts costing money, say. When there’s ten times as much of it. When people complain it’s slow. When a new model comes out.

And keep the questions. When something new arrives, give it the same exam, and by the end of the afternoon you’ll know whether to switch, without waiting for anybody’s review.

## Topic · Choosing a model: quality, speed and price

### Before we start

1. Which AIs can you use? Can you change the model in each?
2. How do you usually choose? Whatever's set, or the most expensive?

### Starting code

No code needed. Have me make a table with these headings: question, what counts as a pass, model A, model B, seconds for A, seconds for B.

### Quick checks

1. (Step 1) Why isn't a leaderboard enough?
2. (Step 3) Do input and output cost the same?
3. (Step 4) Both models got everything right. Which do you choose?

### Goals

- Compare two models with my own questions.
- Work out roughly what a feature costs in a month.

### Leave out

Which model to recommend, how leaderboards are scored, and running a model yourself.

### References

<https://platform.claude.com/docs/en/about-claude/models/choosing-a-model>
<https://platform.claude.com/docs/en/about-claude/pricing>
<https://developers.openai.com/api/docs/guides/model-selection>
<https://developers.openai.com/api/docs/pricing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Choose a small job and set six questions, writing down first what counts as a pass | All six have it, and there's a hard one and one that's easy to misread |
| 2 | Put them to two models and note pass or fail and the seconds | The table's full, and every box says pass or fail, never “not bad” |
| 3 | Find the prices of the two on their official pages and work out the cost of 1,000 calls | The sum's there, with input and output separate and the date I looked it up |
| 4 | Choose one, write down why, and say when I'd change my mind | The reasons cover quality, speed and price, using numbers from the table |

### Tutor notes and answer key (for the AI only)

**Step 1**

A leaderboard tests other people's questions. My feature only has to do one thing well, so that's what I test. Write what counts as a pass before looking at any answer, or I'll go easy on it without noticing. This example will do: “Sort a message into one of four kinds, enrolment, change of time, refund or other. Reply with the kind only.” Hints: Six messages, with at least one of each kind. The hard one asks for a new time and a refund in one sentence. The one that's easy to misread is “You've been wonderful. I won't dare come back.”

Ask before moving on: Why isn't “a good answer” enough for a pass?

Listen for: Another person, or the same person on another day, would judge it differently. It has to be written so someone else could mark it the same way.

**Step 2**

The same questions in the same words, with a new chat for each. If I only have one model, I compare it with the free version of another. Hints: Finish all six with A before starting B. Time it with your phone, roughly is fine. If you're unsure about one, ask twice more and see how often it passes.

Ask before moving on: They're one question apart. Can you say which is better?

Listen for: Hardly. There are too few questions, and answers change. Add some, or try more often.

**Step 3**

We use API prices because I'll be putting this into a program of my own later. The monthly plan for a chat is a different account. Prices change, so look them up now and don't quote from memory. They're usually per million tokens, and output is often dearer than input. Hints: Estimate the tokens going in for one call, the instructions plus the message. Estimate what comes out, here only the name of a kind. Multiply each by 1,000 calls, divide by a million, multiply by its price, and add the two at the end. With a model that thinks first, the thinking usually counts as output too.

Ask before moving on: If you make the instructions twice as long, what happens to the cost?

Listen for: The input part nearly doubles as well, because the instructions are read again every time.

**Step 4**

Among those that are good enough, take the cheap, quick one. If it isn't good enough, no price is low enough. Keep the questions, so a new model can sit the same exam. Hints: Cross out what didn't pass. Compare price and speed for the rest. A reason to change might be “one mistake costs us money” or “ten times as many”.

Ask before moving on: None of them pass. What can you do besides paying for a better one?

Listen for: Make the instructions clearer, give a few examples or split the job up. That's often cheaper than changing the model.

Quick checks: 1. It doesn't test my job. 2. Usually not, output is often dearer. 3. The cheap, quick one, and I keep the questions.

Watch for deciding what counts as a pass after reading the answers, wording the question differently for each model, and working from remembered prices. Always look them up.

### Explain it back

Your boss says “just use the strongest one”. What do you say? How did you choose the model?

For the AI only: Let my own questions answer. If the cheap one passes them all as well, how many times more does the strongest cost, and what do we get for it? The hard part can have the strong one to itself. I wrote a few test cases, compared two models and picked the cheapest one that passed them all.

### Next

What fine-tuning, RAG and prompting each solve
