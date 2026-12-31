---
name: Checking code an AI wrote
line: Every test passes, it’s nicely written, and it still refunds too much.
need: Can read a JavaScript function and run tests
time: 45 min
out: Four faults found in one piece of code, and your own order for checking
checked: 2026-12-25
---
## Explanation

The tennis club’s accounts came in. The handwriting was lovely. Every figure sat in its column, and at the bottom there were two red lines, drawn with a ruler.

It was thirty dollars out.

If it had been a scrawl, you’d have added it up before you sat down.

### It looks too right

The trouble with code from an AI isn’t that it’s messy. The names are good, the comments are clear, and there’s a paragraph with it about all the cases it’s considered. You read along, and at some point you notice you’re nodding.

Mess used to be a kind of warning. If someone hadn’t thought it through, it showed in their hands. That warning’s gone now. Right and wrong come equally neat.

So with this kind of code you can’t go by whether it reads well. You need something else to go by.

### The delivery charge

What was asked for is short.

```text
Delivery is $8 an order. It's free from $100, counted after the discount. However little someone buys, the total never goes below zero.
```

It wrote this.

```js
// Works out what to pay for an order: the goods less the discount, plus delivery.
function toPay(price, coupon) {
  const delivery = price >= 100 ? 0 : 8;
  return price - coupon + delivery;
}

console.log('Buy 50, no coupon:', toPay(50, 0));
console.log('Buy 120, no coupon:', toPay(120, 0));
console.log('Buy 50, coupon 10:', toPay(50, 10));
```

It prints:

```text
Buy 50, no coupon: 58
Buy 120, no coupon: 120
Buy 50, coupon 10: 48
```

Three out of three. Shall we use it?

Go back to what was asked and pick out the **half-sentence that’s easiest to miss**, “counted after the discount”. Try one that’s over the line before the discount and under it afterwards. Then take the last bit, and try a coupon that’s worth more than the shopping.

```js continues
console.log('Buy 105, coupon 10:', toPay(105, 10), 'should be', 95 + 8);
console.log('Buy 5, coupon 20:', toPay(5, 20), 'should be 0 or more');
```

It prints:

```text
Buy 105, coupon 10: 95 should be 103
Buy 5, coupon 20: -7 should be 0 or more
```

The first is eight dollars of delivery short. In the second, the shop’s paying the customer.

Notice how they were found. Nobody read the code line by line. You looked at what was asked, worked out the answer yourself, and then put the question to the code. If you’d read the code first, you’d have got to `price >= 100` and thought, yes, free from a hundred, that’s right. It would already have been leading you along.

### It set the exam itself

It often hands in tests as well, and they’re all green.

It wrote the questions, and it wrote the answers. Whatever it didn’t think of is missing from the code, and it’s missing from the tests, very consistently. Those three up there are just the sort it would set.

So at least a few examples have to come from you, and from what was asked, not from the code.

### Look at the changes, not only at the result

It runs correctly. Now see what it touched. With Git, `git diff` shows you. Take a few questions along.

- Did it change anything it wasn’t asked to?
- Are the old tests still there, and still the way they were?
- Is there a new package? Look it up on its official page. Does it exist, do people use it, and isn’t the name one letter out?
- When something goes wrong, does it say so, or does it quietly hand over a number that looks normal?
- Is there a password written straight into the code?

The fourth is the best at hiding. If it can’t work something out, it calls it 0, and the books look perfectly clean. Three months later somebody asks where all these zeros came from.

See who else is using that piece as well. It may be right in here now, while the code next door still calls it the old way and has just stopped working.

### Where to be slow and where to be quick

Nobody can read every line with equal care. Towards the end you’re only scrolling.

A little script that only you will look at, once, is fine if it runs. If you’d see a mistake immediately, like a colour on a page, going a bit faster does no harm. If it’d be ages before anyone noticed, or it couldn’t be put right once they had, slow down and explain it to yourself line by line.

Sooner or later you’ll reach a line you can’t explain. Don’t step over it. That’s where you stop today.

Once it’s made changes, run all your earlier examples again from the top. Mending one place and breaking another has nothing to do with who wrote it. It’s always been like that.

I went and found the treasurer about the accounts afterwards. How odd, they said, I did check it before I drew the lines. How did you check it, I asked. They said, I looked at it again.

## Topic · Checking code an AI wrote

### Before we start

1. When you get code from an AI, where do you usually look first?
2. Have you ever used code you didn't understand? What came of it?

### Starting code

Have me make a new folder called check-ai-code, or another name if there is one already, open it in VS Code and create two files.

refund.mjs:

```js
// Works out a refund. Money is in cents, always whole numbers.
export function refund(cents, hoursBefore) {
  try {
    if (hoursBefore > 6) return cents;
    if (hoursBefore > 0) return cents * 0.5;
    return 0;
  } catch {
    return 0;
  }
}
```

refund.test.mjs:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { refund } from './refund.mjs';

test('10 hours before, all of it', () => assert.equal(refund(5000, 10), 5000));
test('2 hours before, half', () => assert.equal(refund(5000, 2), 2500));
test('after it has started, nothing', () => assert.equal(refund(5000, -1), 0));
```

This is what was asked for:

```text
Cancel 6 hours before the start or earlier and get it all back. Less than 6 hours, half. After it has started, nothing.
Money is in cents, and a refund has to be a whole number too. Drop any fraction.
A wrong amount (not a whole number, or below 0) must raise an error. It must not count as 0.
```

The AI handed it in with the words: “The feature is complete. All edge cases are handled and all tests pass.”

Run it with `node --test`.

Then have me open a terminal in this folder and let Git keep track of it, because step 4 looks at the changes:

```bash
git init &&
git config user.name "Learner" &&
git config user.email "learner@example.com"
```

### Quick checks

1. (Step 1) Why look at the requirement before the code?
2. (Step 2) The AI wrote the tests as well. They all pass. What does that prove?
3. (Step 4) Is it any use having another AI check it?

### Goals

- Start from the requirement and find mistakes the tests don't cover.
- Have an order of my own for checking, and know when to be quick and when to be slow.

### Leave out

Special security tools, code style and performance.

### References

<https://google.github.io/eng-practices/review/reviewer/looking-for.html>
<https://code.claude.com/docs/en/best-practices>
<https://nodejs.org/api/test.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without looking at the code, use the requirement to write down six examples and the result each should give | One is exactly 6 hours, one leaves a fraction and one has a wrong amount |
| 2 | Turn the six into tests and run them | The three old ones still pass and at least three of the new ones fail |
| 3 | Point at the code and say which line each of the four faults is on | Exactly 6 hours, the fraction, the wrong amount and the `catch` that swallows errors |
| 4 | Commit the code and the tests, then fix it myself or ask the AI, and read `git diff` afterwards | Everything passes, no test has been loosened and nothing else was touched |
| 5 | Write down my own order for checking and which things need a slower look | No more than six lines, with money, permissions, deleting and personal details among the slow ones |

### Tutor notes and answer key (for the AI only)

**Step 1**

Read the code first and it's easy to follow its thinking and find it all correct. So first write down how it ought to be, then compare. Pick examples from the edges, exactly on it, just off it, empty and broken. Hints: “6 hours before or earlier”, so which side is exactly 6 on? What's half of 4999 cents? What if the amount is `-100`, or the text `'5000'`?

Ask before moving on: Does the requirement say clearly what happens at exactly 0 hours?

Listen for: Not very. It has to be asked. Somebody has to decide whether the moment it starts counts as “after it has started”.

**Step 2**

It wrote the code, set the questions and gave itself full marks. Passing only shows that those three examples are right. It won't tell me about questions nobody asked. Hints: `assert.equal(refund(5000, 6), 5000)`, `assert.equal(refund(4999, 2), 2499)`, and for the one that should raise an error `assert.throws(() => refund(-100, 10))`.

Ask before moving on: What do you make of “all edge cases are handled” now?

Listen for: That's what it says. It isn't evidence.

**Step 3**

Find what fails, then look for the line. The hardest to see is `catch { return 0 }`. If something goes wrong there's no sound, and it looks like “no refund due”. Here it never actually catches anything, and yet it gives the impression that errors have been dealt with. Hints: How do `>` and `>=` differ? Where could a fraction come from? Where is the amount checked?

Ask before moving on: What does `refund('5000', 2)` give now, and why is there no error?

Listen for: 2500. JavaScript sees a multiplication and turns the text into a number by itself.

**Step 4**

When asking it for a fix, hand over the examples that failed, not just “there's a bug”. Commit first, with `git add refund.mjs refund.test.mjs` and `git commit -m "Before the fix"`. If the tests from step 2 are in a file of their own, add that too, or we won't see whether it was changed later. Afterwards, look in `git diff` at where the code changed and whether the tests did. Some will loosen a test so it passes. Hints: Begin with a check, `if (!Number.isInteger(cents) || cents < 0) throw new Error('Wrong amount')`. Then `>= 6` and `Math.floor`. Take the `try...catch` out.

Ask before moving on: If another AI checks it, do you still have to look?

Listen for: Yes. It'll find some more, and may miss the same things. I'm the one who says yes, so I have to be able to explain why it's right.

**Step 5**

You can't read every line equally slowly, so know which ones deserve it. A useful order is the requirement, the files changed, a run of my own, examples from the edges, what happens when it goes wrong, and anything smuggled in. Hints: Is there a new package, and does it really exist? Is there a password in the code? Is there a line you can't explain?

Ask before moving on: One line makes no sense to you but it runs perfectly. Can it stay?

Listen for: Ask until it's clear, or change it to something I can read. If anything goes wrong, I'm the one who'll be fixing it.

Quick checks: 1. The code leads you along. 2. Only that those examples are right. 3. Yes, it'll find a few more, but it doesn't replace my own look.

Watch for asking it “is this right?” and being satisfied with yes, not running the first examples again after several changes, and reading only the changed lines without asking who uses the function.

### Explain it back

Use this example to explain how something can still be wrong when every test passes. And how do you review code an AI wrote?

For the AI only: The three examples all kept away from the edges. Nobody tried exactly 6 hours, a fraction or a wrong amount. I start from the requirement, write edge cases of my own, run them and read the diff. If I can't explain a line, I don't merge it.

### Next

Before you give it permission
