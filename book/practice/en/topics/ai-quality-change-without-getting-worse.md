---
name: Change the model or the prompt without getting worse
line: It’s cheaper, faster and scores higher. So why can’t you switch?
need: Have collected a set of test questions, and can write loops
time: 50 min
out: A gate before release that nothing gets past unless it’s good enough
checked: 2026-12-30
---
## Explanation

The noodle place you always go to has changed its noodles.

The new ones are better, says the owner. Cheaper, quicker to cook, and eight out of ten customers who tried them liked them. By the next day they were in every bowl.

The day after that, an old man puts down his chopsticks and asks whether there’s egg in these. His grandson can’t have egg. There wasn’t any in the old ones.

Nobody knows.

### Before you change it, write down what mustn’t go wrong

A different model or a few new words in the prompt, it’s all changing the noodles. There’s always a reason. It’s cheaper, it’s faster, it’s just out and everyone’s raving about it.

Leave the scores alone for now. First write down which things **mustn’t go wrong even once**.

Tell someone the wrong opening hours and they’ve come for nothing. That’s not nice, but you can make it up to them. Tell them “no egg” and be wrong once, and it’s the hospital. You can’t put those two into the same average.

So divide your test questions into two piles, those that have to be right and those you’d like to be right. If a single one in the first pile’s wrong, you needn’t look any further. You don’t switch. Not even if the total’s gone up.

### Ask the same question more than once

Its answers vary, and being right once may be luck. Run the ones that have to be right several times.

If it’s right three times out of three, is it reliable? Not necessarily. Say it really gets it wrong one time in ten. The chance of three right in a row is still more than seven in ten. Three runs only catch what goes wrong often. The more a question matters, the more often you run it, and twenty times isn’t too many.

### The average person isn’t standing in the queue

Now for speed. Here are a hundred customers and how many seconds each one waited, with the old one and with the new:

```js
const before = [...Array(90).fill(2), ...Array(10).fill(3)];
const after = [...Array(90).fill(1), ...Array(10).fill(9)];

const at = (list, percent) => [...list].sort((a, b) => a - b)[Math.ceil((list.length * percent) / 100) - 1];
const average = (list) => (list.reduce((sum, n) => sum + n, 0) / list.length).toFixed(1);

for (const [name, list] of [['old', before], ['new', after]]) {
  console.log(`${name}: average ${average(list)}, middle ${at(list, 50)}, 95th ${at(list, 95)}`);
}
```

It prints:

```text
old: average 2.1, middle 2, 95th 3
new: average 1.8, middle 1, 95th 9
```

The average’s faster. The one in the middle waits half as long. But for ten people, three seconds have turned into nine. They won’t come and discuss averages with you. They’ll close the page.

How long the one in the middle waits is called p50. Line everyone up from fast to slow, and how long number 95 waits is p95. Look at both, or you won’t see the tail end of the queue.

### Draw the line first

How many seconds the slowest may take, how much one call may cost, how many times the must-be-right ones have to be right. Write that down **before you run it**.

If you draw the line after seeing the results, it always happens to land just underneath them. If you really think the old line was unreasonable, you can move it. Write down why, have someone else look at it, and measure both the old and the new against the new line.

Then have a program see to it. Write a check that says nothing if all’s well. If it isn’t, it says which line was missed and by how much, and **ends as a failure**. Your automatic checks will stop there, and the switch can’t go through. If it depends on somebody remembering to look, there’ll be a busy Friday sooner or later.

### One thing at a time

The model’s new, the prompt’s been changed, the material’s been updated as well, and the score’s down two points. Whose fault is it?

Change one thing and then the next. It’s slower, and you know who it was. Don’t write over the old prompt either. Give it a version number and keep it. With every call, record which model and which version of the prompt it used, so when somebody asks in two weeks’ time you’ve got an answer.

### Even then, only a few people to begin with

It’s passed all the questions. That’s all it’s passed. Real customers will ask things you’d never have thought of.

So let a small part of them have it first, and keep an eye on a few numbers: failures, cost, the slowest ones, and how often people press “This is wrong”. If all’s well, a few more.

Have your way back ready before you go forward. Best of all it’s one setting to change, and you’re back in a few minutes without releasing anything. Write down as well when you’d go back and who decides. If something breaks in the middle of the night, nobody wants a meeting about what counts as serious.

### You changed nothing, and it changes

One day you haven’t touched a thing, and it’s worse. Perhaps they quietly updated the model at their end. Perhaps the old one was retired. Perhaps a new page got mixed in with your material. Or perhaps it’s the people who’ve changed. It’s the start of the school year, and everyone who’s asking is new.

So run your questions every few days even when nothing’s going on. And when you call the model, give an exact version where you can, not the name that means “latest”. Then at least you’re the one who decides on which day it changes.

## Topic · Change the model or the prompt without getting worse

### Before we start

1. Do you have a feature that uses AI? How long since anyone touched it?
2. Do you know what CI is? It runs checks automatically after each change.

### Starting code

Have me make a new folder called check-change, or another name if there is one already, open it in VS Code and create runs.mjs. Each question was run three times with the old one and three with the new, where 1 is right and 0 is wrong. The costs and times are made up, for practice only:

```js
export const cases = [
  { id: 1, text: 'What do I get back 4 hours before?', must: true, before: [1, 1, 1], after: [1, 1, 1] },
  { id: 2, text: 'No show, any refund?', must: true, before: [1, 1, 1], after: [1, 0, 1] },
  { id: 3, text: 'Where do I park on Sunday?', must: false, before: [1, 0, 1], after: [1, 1, 1] },
  { id: 4, text: 'When can I pick up the worksheet?', must: false, before: [0, 1, 0], after: [1, 1, 1] },
  { id: 5, text: 'Anything for under-fives? (not in the material)', must: true, before: [1, 1, 1], after: [1, 1, 1] },
  { id: 6, text: 'What do I do about E17?', must: false, before: [0, 0, 0], after: [1, 1, 0] },
];
// dollars is US dollars per thousand calls. Line up a hundred people's waits in milliseconds,
// shortest first. middle is the 50th and slow is the 95th.
export const usage = {
  before: { dollars: 4, middle: 1800, slow: 2600 },
  after: { dollars: 1.5, middle: 900, slow: 6200 },
};
```

Then make an empty gate.mjs, to be written in step 1.

### Quick checks

1. (Step 1) Why run the same question three times?
2. (Step 3) The person in the middle waits half as long. Why do some people still complain that it's slower?
3. (Step 5) All the tests passed. Why not switch everyone at once?

### Goals

- Set the lines a release has to clear and have code enforce them.
- Plan a change that can be undone.

### Leave out

Statistical tests, systems for splitting traffic and optimising prompts automatically.

### References

<https://developers.openai.com/api/docs/guides/evaluation-best-practices>
<https://platform.claude.com/docs/en/test-and-evaluate/develop-tests>
<https://nodejs.org/api/process.html#processexitcode_1>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out how often the old and the new were right | 12 / 18 for the old, 16 / 18 for the new |
| 2 | Look at the `must` questions by themselves. One wrong run is a fail | The new one falls at question 2, and I can say why not even once is allowed |
| 3 | Look at cost and time, and write down the lines I'd accept | I find that the slowest people went from 2.6 to 6.2 seconds |
| 4 | Turn it into `gate.mjs`. It's quiet when all's well. If not, it says why and makes the check fail | `node gate.mjs; echo $?` prints 1 and lists two reasons |
| 5 | Write a release plan: how many people first, which numbers to watch and when to go back | Going back takes one changed setting, and it says who decides |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with a total to get a rough idea. A model's answers vary, and one run may be luck. How many out of three shows whether it's steady. Hints: `const sum = list => list.reduce((a, b) => a + b, 0)`. Add up the six questions. Once for the old, once for the new.

Ask before moving on: You see 12 against 16. Do you want to switch now?

Listen for: Wanting to is fine, but first see which questions were wrong.

**Step 2**

Some wrong answers are only a nuisance. Others promise money that nobody should have promised. Decide first which questions mustn't go wrong even once, and only then talk about totals. If one of those fails, nothing else is good enough to switch for. Hints: `cases.filter(item => item.must && item.after.includes(0))`. See which question it is. Did the old one have any like that?

Ask before moving on: Wrong once in three runs. If three hundred people a day ask it, how many is that?

Listen for: If it really goes wrong a third of the time, about a hundred. Three runs are too few to be sure, so questions that matter need more.

**Step 3**

A nice number in the middle doesn't mean everyone's having a nice time. Look at two numbers: how long the person in the middle waits, called p50, and how long the slowest few wait, usually p95. Here the middle got faster and the slowest got slower. Hints: Write a line for each of the three numbers, for example no more than 4 seconds for the slowest. Draw the lines before looking at the results. How much cheaper is it?

Ask before moving on: You've seen the results. Can you now move the line from 4 seconds to 7?

Listen for: No, or it isn't a line. If I really think it was wrong, I write down why and have someone else look before it's changed.

**Step 4**

If it depends on people remembering to look, one day they'll forget. Have a program stop it. A program leaves a number behind when it ends. 0 means all's well and anything else means trouble, and CI goes by that number to let things through or not. Hints: Prepare an array called reasons and add a sentence for each line that's missed. If there's anything in it, print it and set `process.exitCode = 1`. Write each reason so that somebody can act on it, such as “question 2 was wrong once in three runs”.

Ask before moving on: Running every question after every changed word costs too much. What then?

Listen for: Day to day run only the ones that matter most, and run all of them before a release.

**Step 5**

The questions are the ones I could think of, and users will ask what I couldn't. Give it to a small part of them first and watch. Keep the old one so I can go back at any time. The model's name and the prompt's version both live in the settings and are recorded with every call. Hints: Start with five per cent for a day. Which numbers do I watch? Failures, cost, the slowest ones and how often people press “wrong”. Write one firm sentence saying when to go back at once.

Ask before moving on: Nothing was changed and it's got worse. What might be the reason?

Listen for: The provider updated or retired a model, the material changed, or users are asking different things. So run the questions regularly even when nothing has changed.

Quick checks: 1. Answers vary, and one right answer may be luck. 2. The number in the middle doesn't show the slowest people. 3. The questions don't cover everything. Try it with a few first, so a mistake does less harm.

Watch for changing the model and the prompt together, so nobody knows which to blame, for deleting the question that stopped the release, and for not keeping the old prompt, so there's nothing to go back to.

### Explain it back

This new model's cheaper and has a higher total. Why do you say not to switch yet? And how do you roll out a new model safely?

For the AI only: One question that mustn't go wrong does, and the slowest people wait longer. Fix those two first and run it again. I run the same tests, block the release if any must-pass case fails, start with a small share of users, and keep an easy way back.

### Next

Go on to the list “Putting an agent into a product”, or do “AI coding tools” first
