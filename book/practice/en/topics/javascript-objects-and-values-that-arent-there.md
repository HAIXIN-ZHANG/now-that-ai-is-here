---
name: Objects, and values that aren’t there
line: The teacher hasn’t been chosen. Why won’t the page open?
need: Arrays and loops
time: 25 min
out: A course record that copes with a missing teacher
where: js-practice
checked: 2026-12-24
---
## Explanation

The first thing you unpack in the new flat is the kettle. Good. The second thing you unpack is also the kettle.

They look identical. Your upstairs neighbour is missing one. You find this entry from moving day, `['K7', 4, 'Lee', 'upstairs']`. Does the 4 mean four kilograms or the fourth floor?

### Give each detail a name

Let’s rewrite the entry. Save each example on its own in `box.mjs` and run `node box.mjs`.

```js
const box = {
  code: 'K7',
  kg: 4,
  owner: { surname: 'Lee', floor: 'upstairs' }
};
console.log(box.kg, box.owner.surname);
box.kg = 5;
box.delivered = true;
console.log(box.code, box.kg, box.delivered);
```

It prints:

```text
4 Lee
K7 5 true
```

The braces enclose an object. Each entry is a property, with a name before the colon and a value after it. `kg: 4` saves you having to guess again next time you move. The value of `owner` is itself an object, keeping the surname and location together.

Read from the left. `box.owner` gets the owner’s record. One step further, `.surname` gets the surname. Each dot takes one step. There’s no need to remember the position of the surname. Move `kg` to the bottom and you’ll still get 4. Mind the commas when you move it.

The last two assignments do different jobs. Weigh the box again and update the existing `kg`. Return the kettle and add a new property called `delivered`. The name `box` still refers to the same object, so `const` is fine.

### The error mentions a surname. The whole person is missing

The other kettle’s box has no owner on the label. Take just one step.

```js
const box = { code: 'K8' };
console.log(box.owner);
```

It prints:

```text
undefined
```

The box exists. There’s no `owner` property, so you get `undefined`. What happens if you try `box.owner.surname`? Replace the last line above with `console.log(box.owner.surname);` and run it. The program stops at the second dot. Node’s `TypeError` includes the words `Cannot read properties of undefined (reading 'surname')`.

It’s tempting to concentrate on `surname` in parentheses and check your spelling. Read the first part too. When the program reached for the surname, what it had in hand was `undefined`. Cover the last dot and everything after it. What’s left on the page? We’ve just printed it. `box.owner` was already missing.

What if the label gives a location and only the surname is missing?

```js
const box = { code: 'K9', owner: { floor: 'upstairs' } };
console.log(box.owner.surname);
```

It prints:

```text
undefined
```

This time there’s an object to the left of the second dot. You can ask it for a surname. It just doesn’t have one. Neither kettle can tell us a surname, but the program gets further with this one.

### Which part may be missing?

We’re printing a list of unclaimed boxes. You can log a box before you know who owns it. Even with an owner on file, you might be missing the surname. Print a question mark in either case.

```js
const boxes = [
  { code: 'K7', owner: { surname: 'Lee' } },
  { code: 'K8' },
  { code: 'K9', owner: { floor: 'upstairs' } }
];
for (const box of boxes) {
  console.log(box.code, box.owner?.surname ?? '?');
}
```

It prints:

```text
K7 Lee
K8 ?
K9 ?
```

`?.` is optional chaining. If `owner` is `null` or `undefined`, the chain stops there and gives you `undefined` without trying to read a surname. With an object it reads the property as usual. Then `??` supplies a question mark only for `null` or `undefined`. An empty string would still leave a blank on the paper. That needs a separate check.

Why not put `?.` everywhere? Try misspelling `owner` as `owenr`. The program politely finishes with a list full of question marks. Even the kettle you’ve already taken upstairs is waiting to be claimed again.

Every entry here ought to be a box, so we kept `box.owner` at the start. If the entire box goes missing, we’d like to hear about it early.

## Topic · Objects, and values that aren’t there

### Before we start

Can you describe a course in a few fields?

### Starting code

Use course.mjs in the separate js-practice folder. Check for existing files first. Run node course.mjs.

```js
const course = { id: 1, name: 'English', seats: 10 };
console.log(course.name);
```

### Quick checks

1. (Step 1) How do you read a course name and change its capacity?
2. (Step 2) course.teacher.name stops with “Cannot read properties of undefined (reading 'name')”. Which one isn't there?
3. (Step 3) course.teacher is null. What does course.teacher?.name ?? 'To be decided' give?

### Goals

- Describe one thing with several properties in an object.
- Trace an error about reading a property of `undefined` back to the missing value.

### Leave out

Classes, prototypes and deep copying.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a teacher object and change the capacity to eight | Print Ms Wang and the record with seats set to 8 |
| 2 | Try a second course without a teacher | Show undefined for course2.teacher and a TypeError for course2.teacher.name |
| 3 | Print a fallback for a missing teacher | Ms Wang for one course and Teacher to be confirmed for the other |

### Tutor notes and answer key (for the AI only)

**Step 1**

Use a nested object with its own name. Compare course.name with course.teacher.name. The object can change even with a const binding.

Ask before moving on: Why use names instead of a list of values?

Listen for: An array would require remembering positions and their order.

**Step 2**

Read the chain one dot at a time. A missing property is one thing. Trying to read a property from undefined is another.

Ask before moving on: If the error mentions reading seats, what do you inspect?

Listen for: The value immediately before .seats.

**Step 3**

Use optional chaining at the uncertain boundary and a fallback such as ??. Don't hide a missing required field.

Ask before moving on: Should every course name get the same treatment?

Listen for: No. A missing required name can indicate bad data.

### Quick check answers (for the AI only)

1. course.name reads it, and course.seats = 8 changes the capacity.
2. teacher. Look at what's in front of the last dot, not at name.
3. 'To be decided'. ?. stops at the null and gives undefined, and then ?? puts in the words.

### Explain it back

What does “Cannot read properties of undefined” tell you?

For the AI only: Something to the left of a lookup isn't the object you expected. Trace the chain.

### Next

Functions: what goes in, what comes back
