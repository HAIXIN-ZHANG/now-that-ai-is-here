---
name: Arrays and loops
line: Three courses. Surely we don’t need three print statements.
need: Use an if statement
time: 25 min
out: A count of full courses
where: js-practice
checked: 2026-12-24
---
## Explanation

The last box on moving day contains tape, scissors and a marker pen. You close the lid, tape it down and remember that you still need to write the contents on the outside.

Next time, print a list first. You can move house without learning to program, of course. A packing list just happens to be a good way to watch a program do a repetitive job.

### Say “first” and reach for zero

Save this in `move.mjs` and run `node move.mjs` in the same directory. Replace the previous example each time. They run independently.

```js
const box = ['tape', 'scissors', 'pen'];
console.log(box[0]);
console.log(box.length);
console.log(box[box.length]);
console.log(box[box.length - 1]);
```

It prints:

```text
tape
3
undefined
pen
```

Square brackets hold the items together and commas separate them. This is an array. Each item here is a string, in packing order. Another roll of tape can go on the list too. Arrays don’t mind duplicates.

Put the same brackets after `box` and they do a different job. Supply an index to get the value at that position. Starting at the beginning, you move zero places to reach the tape. Its index is 0. Move two places and you reach the pen.

`length` tells you how many items this list contains. That’s one more than the last index. Subtract one to get the last item as we did above. The advantage shows up when you rescue the pen. Remove the trailing `, 'pen'` and run it again. The final line follows the change.

The line before it reaches beyond the list. The program carries on, handing back `undefined`. If you ever see “Box 4: undefined” printed neatly on a page, count the boxes on the list first.

### The movers find one more thing

```js
const box = ['tape', 'scissors', 'pen'];
box.push('gloves');
for (const item of box) {
  console.log(item);
}
```

It prints:

```text
tape
scissors
pen
gloves
```

`push` adds an item at the end. The earlier ones stay put. How can you add to `box` when it’s declared with `const`? You’re holding the original list and adding a line. Assigning a different list to `box` would run into the restriction.

`for (const item of box)` starts at the beginning and takes one thing at a time. It calls that thing `item` for this turn. Everything between the braces happens before it picks up the next thing. Each turn gets its own `item`, so `const` works nicely. An empty list takes no turns at all.

Move the line that adds the gloves below the loop. The gloves still end up in the box. They’re missing from the printed list. Check where the gloves were when the printer started.

### How many “Team lift” stickers?

The movers want a sticker on every box over 12 kilograms. You’ve written down the weights. How many stickers should you take downstairs?

```js
const weights = [8, 17, 12, 14, 6];
let labels = 0;
for (const kg of weights) {
  if (kg > 12) {
    labels = labels + 1;
  }
}
console.log(labels);
```

It prints:

```text
2
```

Follow along with a pencil. The first box is light. The next earns a mark. Exactly twelve doesn’t count under the word “over”. The fourth earns another mark and the last is light. We’re counting boxes, so each mark adds one, regardless of the weight.

Keep `labels` outside the loop so the running count survives from one box to the next. Start every turn with a fresh sheet and a zero and all you’ll remember is the last box. Try moving the print inside the loop, just after the check, to see the count develop. Move it back afterwards or the movers might think you’re planning five trips downstairs.

Now there’s a list of contents and another of weights. Once you need to keep a box number, a weight and a destination room together, remembering which position means what gets a little precarious.

## Topic · Arrays and loops

### Before we start

Can you run Node? Have you seen an array before?

### Starting code

Use list.mjs in your separate js-practice folder, checking existing files first. Run node list.mjs.

```js
const names = ['English', 'Maths', 'Coding'];
console.log(names);
```

### Quick checks

1. (Step 1) How would you read the second item? What about the tenth item in a list of three?
2. (Step 2) After for (const item of box) { ... } you print item on the next line. What do you get?
3. (Step 3) Five names go through the loop, and the counter says 1 at the end. Where should you look?

### Goals

- Store values in an array and look up one by index.
- Use a loop to do the same thing to each item.

### Leave out

Array methods and page rendering.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Print the second course, the length and the tenth course | Maths, 3 and undefined |
| 2 | Print one course per line with for…of and add History | Four lines without changing the loop |
| 3 | Count full courses in [3, 0, 5, 0] | Get 2, then verify a different list |

### Tutor notes and answer key (for the AI only)

**Step 1**

Array positions start at zero. Compare names.length with a bracket lookup. An absent position returns undefined.

Ask before moving on: What's the last index in a list of three?

Listen for: Two, one less than the length.

**Step 2**

Give the current value a name inside the loop. Use push to append an item.

Ask before moving on: How can a const array gain an item?

Listen for: The binding hasn't changed. The contents have.

**Step 3**

Initialise full once before the loop, increase it only at zero, and print it afterwards.

Ask before moving on: What if you declare full inside the loop block?

Listen for: It starts over and isn't visible outside the block.

### Quick check answers (for the AI only)

1. names[1], if the list is called names, because you count from 0. There's no tenth item, so you get undefined.
2. An error, item is not defined. It only exists inside the braces, one at a time.
3. At the line that sets it to 0. If it's inside the loop, the counting starts again on every turn.

### Explain it back

How would you count full courses without knowing the length?

For the AI only: Visit each value, test for zero and increment one shared counter.

### Next

Objects, and values that aren’t there
