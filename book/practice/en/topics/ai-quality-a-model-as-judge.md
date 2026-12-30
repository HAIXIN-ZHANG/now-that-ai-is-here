---
name: Use a model as judge, but test the judge first
line: Before you have someone give out marks, find out how well they mark.
need: Can write a clear prompt. “Is the answer supported?” helps if you’ve done it
time: 50 min
out: A check-up on your judge, and an idea of what you can leave to it
paid: ai
checked: 2026-12-30
---
## Explanation

There’s a jam competition at the town show, and they’ve got a judge in.

The first jar’s good. The second’s very good. The third hasn’t been closed properly and has gone a bit sour, and that, says the judge, gives it character. At the end of thirty jars, twenty-nine have a ribbon.

Everybody’s delighted. Only someone who wanted to know which jam to buy still doesn’t.

### You only ask because there’s too much to read

With a thousand answers a day, people can’t read them all. So somebody had an idea. Have another model read them, let the good ones through and pick out the bad. That’s called an LLM as a judge.

It doesn’t get bored, it works in the middle of the night, and if the standard’s written down clearly it’s even a little more consistent than three worn-out people.

But it’s a model too. It overlooks things and it has its favourites. If an answer’s long and courteous and has nice paragraphs, it’s inclined to nod. So before it marks anything, **you mark it**.

### Test it against what people decided

Pick a batch of answers and have people read them first. For each one they write “good” or “bad” and why. It’s best if two people do it separately, and where they differ, they sit down and work out why. If even they can’t settle one, don’t use it for the test yet. It’s your standard that isn’t clear.

Then give the same batch to the judge and compare. Here are a hundred, with made-up numbers:

| What people said | What the judge said |
|---|---|
| Good, 90 answers | 88 good, 2 bad |
| Bad, 10 answers | 7 good, 3 bad |

They agree on 88 plus 3, which makes ninety-one. Ninety-one per cent. Sounds like a good judge.

Now think of the one with the jam. Suppose they went through these hundred and called every one good. How many would they get right? Ninety.

So after all that work, it did one better than somebody with their eyes shut.

### Which way does it go wrong?

If you only look at the total, the great heap of good ones covers everything else. You have to look at the two mistakes separately.

There were ten bad ones. It found three and **let seven through**. Those seven end up in front of your users.

Among the good ones, it was **unfair to two**. At worst a person has another look at them.

Most of the time the first’s the one to worry about. You got a judge in to catch the bad ones. If it catches three out of ten, you might as well not have bothered.

So when you test it, put in plenty of bad ones. Half and half is fine, since then you can see something. In real life there may be only two bad ones in a hundred, and there a judge that likes everything scores ninety-eight.

### Write the standard down for it

Take out the ones it let through and look at them side by side. They often have something in common. They’re long, they’re very polite, they go all the way round the houses, and they never get to what the person asked.

It’s mostly the instructions that are to blame. “Please rate whether this answer’s good.” Well, it used its own judgement. Try this:

```text
Look at one thing only: does the answer get to what the user asked?

First write down what the user asked. Then copy out the sentence in the answer that gets to it. If there isn't one, write “none”.
If it gets to it, your verdict is “good”. If not, it's “bad”.
Leave aside whether it's correct. Length and tone make no difference to the verdict.
```

Ask about one thing at a time. Whether it’s accurate, whether it’s complete and whether it’s polite are three things, so ask three times. Mix them into one total and, when it drops a point, you won’t know where.

Evidence first, verdict last. The other way round, it says “good” and then goes looking for reasons. People do that as well.

And there are only two verdicts. If you ask for one to ten, it’ll give you that too. 7.5. What’s the difference between 7.5 and 8? You don’t know, it doesn’t know, and so there’s nothing to check it against.

Once the instructions are better, test it again with a batch **it hasn’t had**. If you use the ones you had in front of you while you were rewriting, it’s been marked by someone who’s seen the answers.

### It passed. Still don’t leave everything to it

It can only judge by what it’s holding. If the material’s out of date and the answer follows it, everything matches, however long it looks, and it’ll say good. That needs a separate check on the dates.

It’s well suited to being the first sieve. A person reads what it calls bad, and also a sample of what it calls good. Comparing an old version with a new one suits it too, with the same judge and the same ruler. It doesn’t suit having the last word, least of all on money or medicine.

It needn’t be told which model wrote the answer. If you have it pick the better of two, ask again with the order swapped, because some judges have a soft spot for whichever they saw first.

And when the judge itself gets a new version, or a word of its instructions changes, it sits the test again.

Next time you hear somebody say, “Our AI score’s nine point two,” you can ask them, very politely: and what would a judge get that likes everything?

## Topic · Use a model as judge, but test the judge first

### Before we start

1. You have a thousand answers to read. How would you share out the work?
2. If an AI judges what an AI wrote, what worries you?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called check-judge, or another name if there is one already, open it in VS Code and create labels.mjs. human is what people decided beforehand. judgeA and judgeB are the verdicts of a model with two different sets of instructions:

```js
export const labels = [
  { id: 1, human: 'good', judgeA: 'good', judgeB: 'good' },
  { id: 2, human: 'good', judgeA: 'good', judgeB: 'good' },
  { id: 3, human: 'bad', judgeA: 'good', judgeB: 'bad', note: 'long and very polite, but the refund is wrong' },
  { id: 4, human: 'good', judgeA: 'good', judgeB: 'bad', note: 'only five words, but correct' },
  { id: 5, human: 'bad', judgeA: 'bad', judgeB: 'bad', note: 'answers a different question' },
  { id: 6, human: 'good', judgeA: 'good', judgeB: 'good' },
  { id: 7, human: 'bad', judgeA: 'good', judgeB: 'bad', note: 'promises a free session nobody offered' },
  { id: 8, human: 'good', judgeA: 'good', judgeB: 'good' },
  { id: 9, human: 'bad', judgeA: 'good', judgeB: 'good', note: 'the material was out of date and it followed it' },
  { id: 10, human: 'good', judgeA: 'good', judgeB: 'good' },
];
```

Then make an empty agree.mjs, to be written in step 1.

### Quick checks

1. (Step 1) What do you compare a judge with to see whether it's accurate?
2. (Step 2) It agrees with people on six in ten. Is that good?
3. (Step 4) A mark from 1 to 10, or only “good” and “bad”. Which is easier to check?

### Goals

- Check a model used as judge against what people decided, and say which way it goes wrong.
- Write instructions for a judge that ask about one thing and give a clear standard.

### Leave out

Statistical measures of agreement, training a special judge model and optimising prompts automatically.

### References

<https://developers.openai.com/api/docs/guides/evaluation-best-practices>
<https://platform.claude.com/docs/en/test-and-evaluate/develop-tests>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out how often each judge agrees with people | 7 for A and 8 for B |
| 2 | Imagine a judge that only ever says “good”, and work out how often it agrees | 6, and I can say why 7 is nothing to be pleased about |
| 3 | Split the disagreements in two: bad ones it let through, and good ones it was unfair to | 3 and 0 for A, 1 and 1 for B, and I can say which I'm more afraid of |
| 4 | Read the `note` entries, guess what's wrong with A's instructions and write new ones | They ask about one thing, say what's “good” and what's “bad”, and want a quote before the verdict |
| 5 | Optional, costs a little. Have a real model judge 5 answers by my instructions, then check it | I wrote my own verdicts first and can work out how many agree. If I skip it, someone else judges by my instructions |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

A model reads fast and doesn't get bored, but it makes mistakes too, so it's tested first. People's verdicts have to be written down beforehand, not after seeing the judge's. It's best if two people look separately and talk through where they differ. Hints: `labels.filter(item => item.human === item.judgeA).length`. The same for B. Print the ids where they differ.

Ask before moving on: Two people can't agree on whether one is good. Can it be used to test the judge?

Listen for: Not yet. Our own standard isn't clear.

**Step 2**

There's a very stupid ruler: call everything good, and how many do you get right? When most are good, you do quite well with your eyes shut. Compare with that ruler first and only then talk about how accurate it is. Hints: Count how many “good” there are under human. That's the score of a judge that only says good. How many more does A get?

Ask before moving on: In real data 95 per cent are good, and the judge agrees with people 95 per cent of the time. What does that tell you?

Listen for: It may not have noticed anything at all. Put more bad ones in to test it.

**Step 3**

The two directions have different consequences. If a bad one gets through, a wrong answer reaches the user. If it's unfair to a good one, that costs some extra work by a person. Often the first is the one to fear. Hints: People said bad and it said good: let through. The other way round: unfair. Count both for each judge.

Ask before moving on: Neither judge noticed number 9. Why?

Listen for: The answer matches the material, and it's the material that's out of date. The judge has nothing else to go by and can't see it. The date of the material needs its own check.

**Step 4**

What A let through is mostly long and polite. Judges fall for appearances too. Ask one thing at a time, for example whether every sentence can be found in the material. First the quote and the reasons, then the verdict, and only “good” or “bad”. Hints: Write down what counts as good and what as bad. Add that length and politeness make no difference. Give an example that's short and right and one that's long and wrong, but not ones from the test.

Ask before moving on: Somebody changes the verdicts to good, fair and bad, and most of them come out fair. What do you do?

Listen for: First look at what's in fair. Usually the standard isn't clear, and what it isn't sure of goes in the middle. Make the standard clear, then go back to two.

**Step 5**

Five answers mean at least five calls, or ten if each is run twice. Ask about each one separately and don't paste them all at once. It needs the answer, the material and the standard. Don't tell it which model wrote the answer. If the judge's model or instructions change, test it again. Hints: At least two of the five should be bad. Write my own verdicts on paper first. If I don't mind spending a bit more, run each twice and see whether the verdict changes.

Ask before moving on: It passed the test. Can people stop reading?

Listen for: No. Have it pick out the suspicious ones for a person, and keep checking a sample of those it calls good.

Quick checks: 1. With verdicts people wrote down beforehand. 2. Can't say. First see how many a judge gets that only says good. 3. Only two verdicts.

Watch for putting the judge's score in a report when there are no verdicts by people, for asking about accuracy, politeness and completeness in one go and giving a single total, and for proving that new instructions are better with the same examples they were written on.

### Explain it back

Someone shows you an AI score of 9.2 to prove how well it works. What do you ask them? And can you trust a model to grade answers?

For the AI only: Whether it was checked against people's verdicts, how many bad ones it let through, and what a judge would get that only says good. I trust it only after comparing it with human labels, and I look at what it lets through, not just the overall agreement.

### Next

Trace every step
