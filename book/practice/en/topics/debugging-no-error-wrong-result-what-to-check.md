---
name: No error, wrong answer: what to check
line: Two courses have places left. It lists one that’s over capacity.
need: map, filter and console.log
time: 35 min
out: A way of searching you can reuse, and a small check to stand guard
checked: 2026-12-25
---
## Explanation

The cake’s out of the oven. Lovely height, lovely colour. You cut a slice. It’s salty.

The oven didn’t say a word. A hundred and eighty degrees for forty minutes, it did everything you asked, so there’s no point questioning it. You’ll have to think back to the step where the sugar turned into salt.

### Pencil first

A car park charges $4 an hour, and part of an hour counts as a whole one. Each slip has a car number and the minutes it stayed. Save this as `park.mjs` and run `node park.mjs`.

```js
const slips = `A12,45
B07,80
C31,120
D05,10`;

const read = (text) => text.split('\n').map((line) => {
  const [car, minutes] = line.split(',');
  return { car, minutes: Number(minutes) };
});
const toHours = (cars) => cars.map((c) => ({ ...c, hours: Math.round(c.minutes / 60) }));
const toFee = (cars) => cars.map((c) => ({ ...c, fee: c.hours * 4 }));
const total = (cars) => cars.reduce((sum, c) => sum + c.fee, 0);

console.log(total(toFee(toHours(read(slips)))));
```

It prints:

```text
16
```

Sixteen dollars. Sounds about right. Before you look at the code, take a pencil and follow the rule. 45 minutes is 1 hour, 80 minutes is 2, 120 is 2 and 10 is 1. Six hours, $24.

Write it down. Expected 24, got 16. There’s no red text, so that one line is all the evidence you have. The order matters too. Work it out before you read the code. Otherwise you’ll be halfway down and starting to think the program has a point.

### Four slips, keep one

One fault hiding in a dozen lines makes your eyes swim. Shrink the data. Leave a single slip in there each time and run it again.

| Keep only | Expected | Got |
|---|---|---|
| `A12,45` | 4 | 4 |
| `C31,120` | 8 | 8 |
| `D05,10` | 4 | 0 |

Ten minutes in the car park and not a cent to pay. That’s much easier to chase. With one row of data you can run every step in your head.

The first two slips have something to tell us as well. A faulty program still gets some things right. Test it with only those two and you’d think it was fine. Choose examples near the edges. A few minutes. Just over an hour. An hour on the dot.

### Taste it halfway

There are four steps here. Read the slips, turn minutes into hours, work out the fee, add it up. If you could bake that cake again, you’d taste the mixture before it went in the oven. Same idea. You don’t have to go from top to bottom. Look in the middle first. Keep only `D05,10` and swap the last line for this one.

```js not-run
console.log(toHours(read(slips)));
```

It says:

```text
[ { car: 'D05', minutes: 10, hours: 0 } ]
```

The minutes are right and the hours are already wrong. Reading the slip went fine. The two steps after this haven’t had their turn, so they’re in the clear too. One look, and four steps are down to one.

Had the middle been right, you’d search the second half. Each look throws away half of what’s left, so sixteen steps take four looks. You’ll also get there by printing every line from the top. Bring a sandwich.

Now look at that one step. `Math.round` goes to the nearest whole number. Ten minutes is 0.17 of an hour, which becomes 0. Eighty minutes is 1.33, which becomes 1. Forty-five happens to round up to 1, and that’s why nobody noticed.

### Fix it where it goes bad

There’s a lazy fix. The total’s short, so add $8. Today’s four slips come out right. Tomorrow a fifth car turns up and they don’t.

The hours go wrong inside `toHours`, so change it there. Replace `Math.round` with `Math.ceil`, which takes any part of an hour up to the next whole one. If something else uses those hours later, it’ll be right as well.

Change one thing, then run it. If it didn’t help, put it back before you try your next idea. Change three things at once and get the right answer, and you won’t know which one to thank.

### Leave somebody on watch

Now it works, keep that ten-minute slip and have it checked every time.

```js
import assert from 'node:assert/strict';

const read = (text) => text.split('\n').map((line) => {
  const [car, minutes] = line.split(',');
  return { car, minutes: Number(minutes) };
});
const toHours = (cars) => cars.map((c) => ({ ...c, hours: Math.ceil(c.minutes / 60) }));
const toFee = (cars) => cars.map((c) => ({ ...c, fee: c.hours * 4 }));
const total = (cars) => cars.reduce((sum, c) => sum + c.fee, 0);
const pay = (slips) => total(toFee(toHours(read(slips))));

assert.equal(pay('D05,10'), 4);
assert.equal(pay('E09,60'), 4);
assert.equal(pay('E09,61'), 8);
console.log(pay('A12,45\nB07,80\nC31,120\nD05,10'));
```

It prints:

```text
24
```

`assert.equal` compares the two sides. If they match it keeps quiet. If they don’t, it stops the program with an error. Change `ceil` back to `round` and it speaks up at once.

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

0 !== 4
```

The silent fault finally has some red text of its own.

Work out the number on the right yourself, from the rule. Copy it from the program’s output and the check will nod along for ever.

## Topic · No error, wrong answer: what to check

### Before we start

Last time a result was wrong, where did you start looking?

### Starting code

Make a new folder called course-report, open it in VS Code and copy this file exactly.

report.mjs

```js
const text = `English,10,3
Maths,6,6
Coding,8,10
History,12,2`;

export function parse(input) {
  return input.split('\n').map((line) => {
    const [name, seats, signed] = line.split(',');
    return { name, seats, signed };
  });
}

export function onlyOpen(courses) {
  return courses.filter((course) => course.seats > course.signed);
}

export function addLeft(courses) {
  return courses.map((course) => ({ name: course.name, left: course.seats - course.signed }));
}

export function toLines(courses) {
  return courses.map((course) => course.name + ' places left: ' + course.left);
}

console.log(toLines(addLeft(onlyOpen(parse(text)))));
```

Each line holds a course name, its capacity and the number enrolled. The program should list the courses with places left and how many each has.

Run it with node report.mjs.

### Quick checks

1. (Step 1) A report with 300 rows has the wrong total. What do you do before you read the code?
2. (Step 2) There are eight steps, and the result after step four is right. Where do you look next?
3. (Step 3) The total is wrong because the first step read a price as text. Do you fix it where the total's added up?

### Goals

- Find a problem in order: state it, shrink it, halve it, fix the root, leave a check.
- Stop changing things here and there and hoping.

### Leave out

Test frameworks as a whole, git bisect and performance problems.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_went_wrong>
<https://nodejs.org/api/assert.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write down expected and actual, then shrink the data until one row shows the fault | One row that should be listed and isn't, or shouldn't be and is |
| 2 | Look halfway through the four steps, decide which half is bad and narrow it to one function | Name the function where a value is first wrong, and why |
| 3 | Fix it and write two small checks to guard it | English has 7 and History 10. Putting the fault back makes a check fail |

### Tutor notes and answer key (for the AI only)

**Step 1**

Without an error, the only clue is the gap between expected and actual. Less data is easier to see through, so keep one row if one is enough. Hints in order: work out by hand which courses have places and how many. Keep only English. Is it listed? Keep only Coding instead.

Ask before moving on: English has 10 places and 3 people, and the program says it's full. Coding has 8 and 10, and it says there's room. Do these look like the same fault?

Listen for: Probably. Both compare two amounts and both come out backwards. It's a guess to write down, not proof yet.

**Step 2**

The four steps read the data, keep the open courses, work out what's left and turn it into text. Look in the middle. If it's right, search later. If it's wrong, search earlier. Check the type of a value as well as its looks. Text inside a logged object has quotes. A bare 10 printed alone may still be text. Hints in order: print the result of the second step. If it's wrong, look at what it was given with `console.log(parse(text))`. Are there quotes around the capacity? Try `'10' > '3'` in Node.

Ask before moving on: How are two pieces of text compared?

Listen for: Character by character from the start. '1' comes before '3', so '10' is less than '3'.

**Step 3**

You could add Number where the comparison is made, or make numbers where the data is read. Have me weigh them up. Fix the place that produces the bad value. Fix only where it's used and the next use will go wrong too. If asserts are new, show this first.

```js
import assert from 'node:assert/strict';
assert.equal(1 + 1, 2);
```

It says nothing when both sides match and throws when they don't. Hints in order: in parse, write `seats: Number(seats), signed: Number(signed)`. Put checks at the end of the file, e.g. `assert.deepEqual(toLines(addLeft(onlyOpen(parse('English,10,3')))), ['English places left: 7']);`. Arrays need deepEqual. The second check uses the Coding row and expects `[]`. Have me work out expected values by hand, not copy them from the output. If several edits happened to work, undo them and go one at a time.

Ask before moving on: Why was the step that works out what's left right all along?

Listen for: Minus turns text into numbers first, which hid the fault. Greater-than doesn't when both sides are text.

### Quick check answers (for the AI only)

1. Cut it down to a row or two that still go wrong, and work out the right answer by hand. Then you can try each idea in seconds.
2. After step six, in the middle of what's left. Each look rules out half.
3. No, where the price is read. That's where it first goes wrong, and anything else that uses the price will be right too.

### Explain it back

Describe this way of searching to a colleague in five sentences. There's no error, but the result is wrong. Where do you start?

For the AI only: State expected and actual. Shrink to one row. Look in the middle and drop half. Find where it first goes wrong and fix it there. Leave a check behind.
