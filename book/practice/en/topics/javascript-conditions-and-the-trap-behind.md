---
name: Conditions, and the trap behind ===
line: Zero places left, and the site says you forgot to fill in the number.
need: Variables and strings
time: 25 min
out: A check that can tell full from missing
where: js-practice
checked: 2026-12-24
---
## Explanation

At bedtime you set the snooze interval to zero. Tomorrow you’ll get up at the first alarm. You’ve made up your mind.

The alarm goes off. Seven minutes later, it goes off again.

Your phone saved the zero. The code that reads the setting decided you’d left it blank and kindly gave you seven minutes. The one morning you didn’t want a favour.

### What question did you ask?

Put this in `alarm.mjs` and run `node alarm.mjs`. Try each example on its own. `saved` is the number of minutes on file. `minutes` is what the alarm will actually use.

```js
const saved = 0;
let minutes = 7;
if (saved) {
  minutes = saved;
}
console.log(minutes);
```

It prints:

```text
7
```

`if` treats the value in parentheses as a yes-or-no question. A truthy answer runs the block immediately after it. A falsy one skips that block and takes the `else` branch if there is one.

Look at `if (saved)`. Ordinary positive and negative numbers count as true here. Zero counts as false. So do an empty string and `undefined`. Several quite different answers have just walked out through the same door.

Let’s agree that only a setting that’s never been saved comes back as `undefined`.

```js
const saved = 0;
let minutes;
if (saved === undefined) {
  minutes = 7;
} else {
  minutes = saved;
}
console.log(minutes);
console.log(saved ?? 7);
```

It prints:

```text
0
0
```

Three equals signs ask a very specific question. Is the saved value strictly equal to `undefined`? The nice thing about being that specific is that anyone who actually wants zero minutes can have them.

The shorter spelling below it, `??`, takes the fallback on the right only when the left side is `undefined` or `null`. It keeps zero, empty strings and `false`. The two approaches agree here. If `null` later comes to mean “let the system decide” and you want to keep it, revisit the question.

### One fewer equals sign buys a lot of leeway

Now the settings page sends the minutes as text from an input box. Before we do any arithmetic, let’s see whether the two sides recognise each other.

```js
const typed = '07';
console.log(typed == 7);
console.log(typed === 7);
console.log(typed !== 7);
console.log(typed === '07');
```

It prints:

```text
true
false
true
true
```

`==` tests loose equality. With a string on one side and a number on the other, it converts the string to a number before comparing. There goes the leading zero. Try converting a string of spaces to a number too. If you’re investigating exactly what somebody typed, changing it before you compare can make for a very short investigation.

`===` tests strict equality. Different types won’t match. `!==` asks whether the two values differ under the same rules. Start with those two. When you need minutes as a number, check the format and convert the text where you read the input. The next bit of code can get on with the arithmetic.

A single `=` assigns a value. Put that inside a condition and the program may run quite happily, changing the very thing you meant to inspect.

### One alarm, one decision

Suppose only non-negative whole numbers reach this point. Zero switches snooze off. More than half an hour deserves a warning. Otherwise, set the timer.

```js
const minutes = 35;
if (minutes === 0) {
  console.log('Off');
} else if (minutes > 30) {
  console.log('Are you sure?');
} else {
  console.log('Timer set');
}
```

It prints:

```text
Are you sure?
```

An `else if` gets a turn only if the earlier branch didn’t. Read down the chain. The first matching branch runs and the rest are skipped. Put “set the timer for anything above zero” before “warn above half an hour” and the forty-minute sleeper sails straight through. The warning never gets a look in.

Change 35 to 30 and then 31. The rule says “more than”. The person who wants exactly half an hour is the one most likely to catch a stray equals sign.

## Topic · Conditions, and the trap behind ===

### Before we start

Can you run a file with Node? What do you expect when no places are left?

### Starting code

Use a separate js-practice folder in your home directory. Check existing files first. Run check.mjs with node.

```js
const left = 0;
if (left > 0) {
  console.log('Places available');
}
```

### Quick checks

1. (Step 1) The first test is if (seats > 0), and the next is else if (seats > 10). When does the second branch run?
2. (Step 2) Compare '0' == 0 with '0' === 0. What do they return?
3. (Step 3) Does the text '0' count as true or false in an if? And the text 'false'?

### Goals

- Handle different cases with `if`.
- Explain why I chose `===`.
- Keep zero distinct from missing data.

### Leave out

Exhaustive coercion tables and DOM input.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Report full, one or two left, or plenty | Try 0, 2 and 8 |
| 2 | Predict and run three comparisons | Explain '0' == 0, '' == 0 and '0' === 0 |
| 3 | Default an undefined capacity to ten but keep zero | undefined gives 10, 0 gives 0 and 5 gives 5 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Only the first matching branch runs in an if, else if, else chain. Test zero before a broader upper bound.

Ask before moving on: What if left <= 2 comes before the zero check?

Listen for: Zero matches the first branch and never reaches full.

**Step 2**

Loose equality can convert types. Prefer === and !==. Run each after making the prediction.

Ask before moving on: What does a single = do?

Listen for: Assignment. The three comparisons give true, true and false.

**Step 3**

Zero and an empty string are falsy. Compare with undefined explicitly instead of testing truthiness.

Ask before moving on: What goes wrong with seats or ten using the logical OR operator?

Listen for: A full course gains ten imaginary places.

### Quick check answers (for the AI only)

1. Never. Anything over 10 is over 0 as well, so the first branch takes it. Put the narrower test first.
2. The first is true and the second is false. === doesn't change either side before it compares.
3. Both count as true. Any text with something in it does. Only the empty string counts as false.

### Explain it back

Why use strict equality here?

For the AI only: It doesn't silently make different types comparable. Zero is information.

### Next

Arrays and loops
