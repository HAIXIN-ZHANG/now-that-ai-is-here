---
name: Tracking down a problem with console.log
line: No error message. Just 1,068 places in three tiny courses.
need: Functions, loops and reading errors
time: 25 min
out: A repaired program and a way to find silent mistakes
where: js-practice
checked: 2026-12-25
---
## Explanation

“How much fabric have you got?”

“As much as you like. Will a seam do?”

It won’t. The curtain needs one continuous length. There are four cardboard tubes on the shelf. Five metres on the first, an empty tube, seven metres on the third and four on the last. Pencil in the answer. The longest piece is seven metres. Best get that on paper before the program has a chance to talk you out of it.

### A surprisingly plausible answer

Save this as `cloth.mjs` and run `node cloth.mjs` in the same folder. For each later example, replace the whole file and run the same command.

```js
const rolls = [5, 0, 7, 4];
let longest = 0;
for (const metres of rolls) {
  if (metres > longest) longest = metres;
  if (metres === 0) break;
}
console.log(longest);
```

It prints:

```text
5
```

Five metres. You could take an actual five-metre roll off the shelf and show it to a customer. But there’s a seven on your piece of paper. Now we have a narrow question. **Given these four tubes, we expected seven metres and got five.** Resist the urge to make it print seven. Someone will buy a length before the next customer arrives.

`longest` keeps the record for the longest piece seen so far. On paper the record after each tube should read five, five, seven, seven. The empty tube can hardly beat the first roll. Write those four readings next to your answer. Now we’ve got something to check along the way.

### Two voices missing from the roll call

Printing `longest` a few more times at the end will only get us a row of fives. Move inside the loop. Just after the comparison, ask for both the length in hand and the record so far.

```js
const rolls = [5, 0, 7, 4];
let longest = 0;
for (const metres of rolls) {
  if (metres > longest) longest = metres;
  console.log({ metres, longest });
  if (metres === 0) break;
}
console.log(longest);
```

It prints:

```text
{ metres: 5, longest: 5 }
{ metres: 0, longest: 5 }
5
```

Two lines with braces and one bare number. Cover that last five. It’s the original answer. The first two lines agree with the paper. Where’s the third?

Print a lone `5` and you’ll need to remember whether it’s the length you’re holding or the previous record. The braces in `{ metres, longest }` make a temporary object with both values and their names. `console.log` gets the lot. In this Node output, watch for a pair of quotes around a number, too. A measurement copied from a spreadsheet might have arrived as text. Print `typeof metres` as well if you’re unsure.

This time **two missing lines** tell the story. The print sits outside the part that only runs when a roll beats the record. Every tube that reaches this point gets a line. Put the print inside that condition and an empty tube would stay silent anyway. You couldn’t use its silence to prove it never came by.

### There’s more shelf after the empty tube

Right after the second reading we check for zero. When we get it, `break` leaves the whole loop. A zero means we’ve sold the last of the fabric on this tube. Who said we’d run out of shelf?

Take out just the line with `break`. Keep the extra print for one more run. Two more readings appear. Seven sets the record and four leaves it at seven. Now take out the temporary print. Here’s the version for the shop.

```js
const rolls = [5, 0, 7, 4];
let longest = 0;
for (const metres of rolls) {
  if (metres > longest) longest = metres;
}
console.log(longest);
```

It prints:

```text
7
```

Try putting the empty tube first. The longest piece is still seven metres. Put the old code back and the program sees an empty tube in the doorway and never goes into the stockroom. That’s a much easier way to show someone what you fixed than telling them you changed the loop.

## Topic · Tracking down a problem with console.log

### Before we start

What would you expect this program to print from the records alone?

### Starting code

Save total.mjs unchanged in your separate js-practice folder. Predict before running node total.mjs.

```js
const courses = [
  { name: 'English', seats: 10 },
  { name: 'Maths', seats: '6' },
  { name: 'Coding', seats: 8 },
];

function totalSeats(list) {
  let total = 0;
  for (const course of list) {
    total = total + course.seats;
  }
  return total;
}

function bigCourses(list) {
  const result = [];
  for (const course of list) {
    if (course.seats >= 8) {
      result.push(course.name);
    }
    return result;
  }
}

console.log('Total', totalSeats(courses));
console.log('At least 8 places', bigCourses(courses));
```

### Quick checks

1. (Step 1) Which is more useful, “wrong total” or “10, 6 and 8 should give 24 but I get 1068”?
2. (Step 2) The console prints { total: '24' }. What's odd about it?
3. (Step 3) What could explain a log inside a loop appearing only once?

### Goals

- Describe the expected and actual results before changing anything.
- Log values where they first go wrong.
- Remove temporary logging when I’m done.

### Leave out

Breakpoints and logging libraries.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/console/log_static>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_went_wrong>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Predict both lines from the data before running the file | Record expected and actual values side by side before editing |
| 2 | Trace totalSeats and fix the first wrong value | Name the iteration and the cause, then show a total of 24 |
| 3 | Find the problem in bigCourses yourself and remove the temporary logs | English and Coding qualify. Only the two intended lines remain |

### Tutor notes and answer key (for the AI only)

**Step 1**

Add the capacities by hand. Eight counts as at least eight. Does 1068 look added or joined?

Ask before moving on: Why predict before looking at the output?

Listen for: It's easy to talk yourself into whatever you see.

**Step 2**

Log an object just after addition, e.g. console.log({ total, seats: course.seats }). Look for quotes from the second iteration. Correct the string '6' at the data source.

Ask before moving on: What if the number came from an input?

Listen for: Convert it with Number at the boundary instead of compensating everywhere.

**Step 3**

Initially give no solution. If stuck, count course names logged at the top of the loop. Look where return sits relative to the closing brace.

Ask before moving on: Why clear the tracing output?

Listen for: Stray messages muddle later work and might expose private data.

### Quick check answers (for the AI only)

1. The second. You know what the right answer is, and which numbers to try it with.
2. The quotes. This total is text and not a number. The name also tells you which value you're looking at.
3. Something left the loop early, such as a break or a return. Or there was only one item to go through.

### Explain it back

How can you debug without an error message?

For the AI only: Compare expected and actual, find the first divergence, change one cause and retest.

### Next

For the project, return to course-signup for localStorage. On the debugging checklist, try breakpoints.
