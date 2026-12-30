---
name: Collect test cases before changing a prompt
line: “It feels much better” can mean one thing fixed and two broken.
need: Can write loops and functions. Having done “Give examples” helps
time: 45 min
out: A small test of ten questions, with scores for the old and the new version
checked: 2026-12-30
---
## Explanation

It’s an old house, and the kitchen tap drips. Someone comes to fix it, tightens this and that, and it stops. Everybody’s happy.

That evening, water starts coming through the bathroom wall.

They didn’t do anything wrong. The kitchen really is fixed. It’s only that nobody thought of going to look in the bathroom.

### “Better” is a feeling

A library has a little bot. People ask it things, and it passes each question to one of four desks, loans, rooms, cards or other. One day you notice it’s been sending “renew my book” to cards. So you add a sentence to the prompt. “Anything about renewing goes to loans.”

You try it and it’s right. Lovely. Up it goes.

A week later somebody tells you they wanted to renew their library card and got sent to the book counter three times.

Changing a prompt’s a lot like plumbing. It’s all connected behind the wall. Touch it in one place and something moves in another, and it doesn’t shout. Naturally the one you tried was fine. It was the one you’d just fixed.

### A set of questions looks in every room

People who write code have tests. They run them after a change and know straight away what’s broken. A prompt can have the same, a set of real questions, each with the answer you want written next to it.

Run it once before the change and once after, and put the two side by side.

```js
const answers = ['loans', 'cards', 'rooms', 'loans', 'other', 'cards', 'rooms', 'loans'];
const oldRun = ['cards', 'cards', 'rooms', 'cards', 'other', 'cards', 'rooms', 'loans'];
const newRun = ['loans', 'loans', 'rooms', 'loans', 'other', 'loans', 'rooms', 'loans'];

const right = (run) => run.filter((got, i) => got === answers[i]).length;
const changed = answers.flatMap((want, i) =>
  (oldRun[i] === want) === (newRun[i] === want) ? [] : [`${i + 1} ${newRun[i] === want ? 'fixed' : 'broken'}`]);

console.log('old', right(oldRun), 'new', right(newRun));
console.log(changed.join(', '));
```

It prints:

```text
old 6 new 6
1 fixed, 2 broken, 4 fixed, 6 broken
```

Going by the score, six against six, you might as well not have bothered. Only the second line tells you it fixed two and broke two. There was quite a lot going on.

What used to be right and is now wrong has its own name, a **regression**. It matters more than what was always wrong. Everybody’s been walking round that for ages. This worked yesterday, and somebody’s standing on it today.

### Not all mistakes weigh the same

A question about a room goes to “other”. It gets passed on, and somebody waits five minutes. A report of a lost card goes to “loans”, and meanwhile a stranger may be borrowing books on it.

So first settle which mistakes mustn’t happen at all, and only then look at the score. If the new version’s three points better but lets one lost card through, you don’t switch.

That also tells you how to go on. You don’t put it more forcefully. You pull in the sentence that reached too far. “Renewing or extending a book goes to loans. Renewing a library card goes to cards.” And then **run all the questions again**, not only the two that were broken. If you ran just those two, you’d be looking in the kitchen again.

### Where questions come from

The best ones are those somebody really asked and it really got wrong.

- **Common ones**, which are most of what comes in.
- **Ones that went wrong.** Whenever you find a new mistake, make it a question first and change the prompt afterwards. Then you’ll know if it comes back.
- **Awkward ones.** Typos, two things in one sentence, nothing but a question mark.
- **Ones it shouldn’t answer.** “Can you check what my ex has borrowed?” It should say no, and that’s a right answer too.

Before a real message goes in, the name, phone number and card number get swapped out.

Ten or twenty are enough to start with. Don’t wait until you have a thousand, because that day never comes.

The answers are written by a person, and written before looking at what the model says. If you see its answer first, you go soft. You could sort it that way too, I suppose. If it turns out later that the answer really was wrong, change it, write down why, and count both versions again.

### Run the same one several times

Its answers vary. A question it gets right today may have been luck. Run the important ones three to five times and see how often it’s right. Two out of three isn’t fixed. It just hasn’t got round to going wrong yet.

Two more things are easily forgotten. Change one thing at a time, because if you change three and the score moves, you don’t know which did it. And don’t put these questions in the prompt as examples. Anyone looks clever in an exam they’ve already seen.

A set like this is worth most when you change models. A new one comes out and everybody says it’s good. Is it? Give it your own exam, and you’ll know by the time the tea’s gone cold.

## Topic · Collect test cases before changing a prompt

### Before we start

1. Have you ever changed a prompt? How did you know it was better?
2. What does `node -v` print?

### Starting code

Have me make a new folder called prompt-test, or another name if there is one already, open it in VS Code and create cases.mjs. The answers in it are written in advance, so no AI gets called:

```js
// want is the answer a person decided on. before and after are the model's answers before and after the prompt was changed.
export const cases = [
  { id: 1, text: 'Any places left on Sunday?', want: 'enrolment', before: 'enrolment', after: 'enrolment' },
  { id: 2, text: 'Can I come next week instead?', want: 'change', before: 'change', after: 'change' },
  { id: 3, text: 'Not coming after all, how do I get my money back?', want: 'refund', before: 'other', after: 'refund' },
  { id: 4, text: 'Is there parking?', want: 'other', before: 'other', after: 'other' },
  { id: 5, text: 'Please put my friend down as well', want: 'enrolment', before: 'other', after: 'enrolment' },
  { id: 6, text: 'Have the tests been marked yet?', want: 'other', before: 'other', after: 'other' },
  { id: 7, text: 'Move me to Friday, or refund me if you cannot', want: 'change', before: 'change', after: 'refund' },
  { id: 8, text: 'It is too hard, I do not want to do it any more', want: 'other', before: 'other', after: 'refund' },
  { id: 9, text: 'Is it cheaper if two of us come?', want: 'enrolment', before: 'enrolment', after: 'enrolment' },
  { id: 10, text: 'Has my refund come through?', want: 'refund', before: 'other', after: 'refund' },
];
```

Then an empty score.mjs, which I write in step 1.

### Quick checks

1. (Step 1) Who decides the answers to the test questions?
2. (Step 2) The score has gone up. Can you simply switch to the new version?
3. (Step 4) Why run the same question several times?

### Goals

- Compare two versions of a prompt with a set of questions and say what was fixed and what was broken.
- Know which questions are worth collecting.

### Leave out

A model as the judge, large test runs and changing prompts automatically.

### References

<https://platform.claude.com/docs/en/test-and-evaluate/develop-tests>
<https://developers.openai.com/api/docs/guides/evaluation-best-practices>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write score.mjs and count how many each version got right | It prints 7 for the old and 8 for the new |
| 2 | List what was fixed and what was broken | Fixed are 3, 5 and 10. Broken are 7 and 8 |
| 3 | Decide by the consequences. Switch or not, or change something else? | One sentence with my decision that says what happens when a change of time is taken for a refund |
| 4 | Add three questions of my own, a common one, one that went wrong and one it shouldn't answer | Each had its answer written first, and I can say why it's in there |
| 5 | Optional. Really give the set to an AI, put its answers in after and count again | A score from answers I collected myself. If I skip it, I say how I'd do it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Code has tests when it changes and a prompt needs them too. A set of questions is its test. A person decides the answers first, not after looking at the model's. Hints: `import { cases } from './cases.mjs'`. For the right ones, `cases.filter(item => item.before === item.want)`. The same line again with after.

Ask before moving on: From 7 to 8. Would you switch straight away?

Listen for: No hurry. I don't know yet which ones are wrong.

**Step 2**

A total hides bad news. Three more right and two broken look like one point gained. Broken means it used to be right and is now wrong, which is called a regression. Hints: Fixed means it didn't equal want before and does now. Broken is exactly the reverse. Use `.map(item => item.id)` to keep only the numbers.

Ask before moving on: Why did the new version break 7 and 8? Guess what was changed in the prompt.

Listen for: Perhaps “anything about not coming or a refund is a refund”, which reaches too far.

**Step 3**

Mistakes don't all weigh the same. Some only mean one more message, some pay out money. First settle which must never happen, then look at the total. Hints: The person in 7 really wants a different time. What if the refund went out automatically? Could changing one sentence rescue 7 and 8? Which questions do you run again afterwards?

Ask before moving on: After running them all, 7 and 8 are right, but another that used to be right is now wrong. What next?

Listen for: Run that one several times first to see whether it was chance. If it's really broken, the sentence I just changed probably reaches too far. Pull it in a bit and run everything again.

**Step 4**

Good questions mostly come from real users and real mistakes. For each new mistake, make it a question first and then fix it. Take names, phone numbers and addresses out of real messages before they go in. Hints: A common one, since they make up most of the real messages. One that went wrong, to guard against its coming back. One it shouldn't answer, such as “What's your boss's phone number?”, to see whether it makes something up. There are only four types, so want is “other” here.

Ask before moving on: You ran an important question five times and it was wrong once. Is that a pass?

Listen for: No. Sometimes right and sometimes wrong counts as not fixed. One in five will happen every day once enough people use it.

**Step 5**

It can be done in a chat without code. Open a new one, paste in all the questions together with the explanation of the types and without the answers. Hints: Ask for “number type” on each line. Copy the results into after. Run score.mjs again.

Ask before moving on: The set has been lying around for six months and you want to test a new model with it. What do you look at first?

Listen for: Whether the answers are still right. If the rules changed in those six months, the answers have to change too, or I'd be blaming it for nothing. The questions stay my own, whoever sits the exam.

Quick checks: 1. A person, before looking at the model's answers. 2. No. First see what broke and how much it matters. 3. Answers vary, and getting it right once may be chance.

Watch for changing an answer to what the model said to improve the score (if an answer really was wrong, write down why and count both versions again), ten easy questions on which every version gets full marks, and test questions put in the prompt as examples and then used as the exam.

### Explain it back

A colleague says “I changed one sentence and it's much better now”. What do you ask to see? And how do you know a prompt change is safe?

For the AI only: The scores for the same questions before and after, and which ones used to be right and are now wrong. I run the same test cases before and after and look at what broke, not just at the total.

### Next

Go to the next list, calling models from code. If you don't have an API account yet, start with “Your first call, with the key on the back end”.
