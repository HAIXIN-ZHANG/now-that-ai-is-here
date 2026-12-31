---
name: Variables and basic types
line: Ten places. Does it matter if you put quotes around the ten?
need: Run a file with Node.js
time: 25 min
out: A message that changes with the number of places
where: js-practice
checked: 2026-12-24
---
## Explanation

You leave a note on the counter. “Still short of 6.”

The afternoon shift leaves you a note in return. “Of what?”

That’s the person to think of when you name a variable. After a weekend away, it’ll probably be you.

### Give it a name once

Everyone is bringing something to Saturday’s picnic. You’re keeping track of how many cups are still missing. Save these lines in `picnic.mjs` and run `node picnic.mjs` in the same directory. A file ending in `.mjs` is JavaScript too. For now, treat it just like `.js`. Each example stands alone. Replace the old one before you try the next.

```js
const item = 'cups';
let missing = 6;
console.log(item, missing);
missing = missing - 4;
console.log(item, missing);
```

It prints:

```text
cups 6
cups 2
```

`item` and `missing` are variable names. Declare a name with `const` or `let`. The equals sign assigns the value on the right to that name. `console.log` prints its arguments in the terminal. Give it these two values separated by a comma and you get a space between them on the screen.

Somebody brings four cups. As an equation, `missing = missing - 4` looks hopeless. Cover up the left side with your hand. On the right, take the current value, 6, and subtract 4. Lift your hand. The result, 2, is what you’ll get next time you ask for `missing`. The first line of output stays put. Nobody goes back with an eraser.

Leave off `let` when assigning again. Declaring the same name twice in the same scope would stop the file before the first print. Try changing the original `let` to `const` instead. The first print works. The error comes when you try to assign a new value. A name declared with `const` can’t be reassigned. Start with that and use `let` when you know you’ll need to reassign.

### Two identical notes

Someone has filled in the missing quantity on a web page. You print it and it looks right. Two more people are coming, so add two cups.

```js
const count = 6;
const entry = '6';
console.log(count, entry);
console.log(count + 2, entry + 2);
console.log(typeof count, typeof entry);
console.log(Number(entry) + 2);
```

It prints:

```text
6 6
8 62
number string
8
```

The first line looks fine. By the second line we’re out by more than fifty cups.

`6` is a number. `'6'` is a piece of text, a string, just like `'cups'` or a phone number in quotes. With two numbers here, plus does arithmetic. Give it a string on either side and it joins the pieces as text. On the third line `typeof` asks for the type of each value, the detail the first line left out.

The `value` of an ordinary text input on a web page is a string, even if somebody typed a single digit. Once you’ve checked that it’s a number you want, convert it with `Number` before doing the sum. As for phone numbers, when did you last add two of those together?

### “No” and “Haven’t asked yet”

```js
const packed = false;
let driver;
console.log(packed, 'false');
console.log(typeof packed, typeof 'false');
console.log(driver);
driver = null;
console.log(driver);
```

It prints:

```text
false false
boolean string
undefined
null
```

Have the cups been packed? A boolean gives you two possible answers, `true` and `false`. Put quotes around `false` and you’ve got five letters. They print just like the boolean here, but the types tell a different story.

`let driver;` declares a name without giving it a value. Reading it gives you `undefined`. Misspell the name and try to read a variable you never declared and you’ll get an error.

Later you find out nobody’s driving. Everyone’s taking the train. Here we’ve chosen `null` to mean “asked and confirmed there’s nobody”. That’s an agreement between people. The program doesn’t make the phone call. Check what other people mean by `null` before relying on it in their data.

On Saturday, look at `missing`. If the cups are all accounted for, hang on to that zero. When we get to conditions, there’s a surprisingly convenient way to lose it.

## Topic · Variables and basic types

### Before we start

Can you run node -v? Have you seen variables before?

### Starting code

Create or inspect js-practice in your home folder. Open it in VS Code. Keep seats.mjs separate from the site. Run it with node seats.mjs.

```js
const name = 'English';
let seats = 10;
console.log(name, seats);
```

### Quick checks

1. (Step 1) You write const seats = 10; and then seats = seats - 1;. What happens?
2. (Step 2) What is '10' + 1?
3. (Step 3) You write let total; and then total = total + 5;. What's in total?

### Goals

- Name a value and change it when needed.
- Tell strings, numbers and booleans apart, and recognise a missing value.

### Leave out

Objects, arrays and browser code.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Reassign seats to 9 below the existing lines and print it | See 10 then 9, try const, read the error and restore let |
| 2 | Compare seats + 1 with 10 and with '10' | Show both results and explain the difference |
| 3 | Inspect the name, capacity, open flag and unassigned teacher with typeof | Explain string, number, boolean and undefined |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give a value a name. Start with const and use let only for a binding you'll reassign. Save before running the file again.

Ask before moving on: Which would you use for a course name that won't change?

Listen for: const tells a reader this name won't be reassigned.

**Step 2**

Reset the starting value for each run. A string on either side of + here joins text, so look at the quotes before predicting.

Ask before moving on: A text field gives you '3'. What does adding 1 produce?

Listen for: '31'. Convert to a number with Number before doing arithmetic.

**Step 3**

Try a boolean and a declared variable without an assignment. Contrast undefined with a deliberate null.

Ask before moving on: Are false and 'false' the same?

Listen for: One is a boolean, the other a string.

### Quick check answers (for the AI only)

1. It stops with an error, because a const can't be given a new value. Use let for something that changes.
2. '101'. '10' is text, so plus joins the two.
3. NaN. It was undefined to begin with, and that isn't 0. Start with let total = 0.

### Explain it back

When would you use let? What would you check if adding a place gave you 101?

For the AI only: Use let to reassign. Inspect the types of both operands.

### Next

Conditions, and the trap behind ===
