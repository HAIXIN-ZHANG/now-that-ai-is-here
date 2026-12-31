---
name: map, filter and find
line: Pick the courses you want out of a whole row of them.
need: Functions, arrays and objects
time: 30 min
out: A course picker you can explain in three lines
checked: 2026-12-24
---
## Explanation

There are four thousand photos on your phone. You type “cat” in the search box and you’re looking at three hundred or so.

None of the photos have gone. Clear the word and all four thousand are back.

It didn’t make an empty album and drag them in one at a time, either. All you did was say which ones you wanted.

### Which ones? filter

Four thousand is a lot to look at, so try four. Save this as `album.mjs` and run `node album.mjs`.

```js
const photos = [
  { what: 'cat', year: 2024 },
  { what: 'noodles', year: 2025 },
  { what: 'cat', year: 2026 },
  { what: 'beach', year: 2026 },
];
const cats = photos.filter((p) => p.what === 'cat');
console.log(cats);
console.log(photos.length);
```

It prints:

```text
[ { what: 'cat', year: 2024 }, { what: 'cat', year: 2026 } ]
4
```

What you hand to `filter`, between its brackets, is a function. `filter` walks from one end to the other by itself. Each time it picks up a photo it calls your function and asks, do you want this one?

`(p) => p.what === 'cat'` is how you answer. `p` is the photo in hand, and you can call it what you like. If the part after the arrow comes out true, the photo stays. If it’s false, it’s passed over. An arrow function is a short way to write a function. When there’s only one expression, even the `return` is left out.

The loop, the empty array and the `push` are all off your page. They haven’t gone anywhere. `filter` is doing them now.

### Every one, made into something else: map

Carry on from there and write a caption for each photo.

```js continues
const notes = photos.map((p) => `${p.year}, ${p.what}`);
console.log(notes);
```

It prints:

```text
[ '2024, cat', '2025, noodles', '2026, cat', '2026, beach' ]
```

It picks them up one at a time and calls your function, just as before. The question is different. What does this one become? Whatever you hand back goes in that position. Four go in and four come out, every time.

You can put one after the other. Choose first, then change.

```js continues
const years = photos
  .filter((p) => p.what === 'cat')
  .map((p) => p.year);
console.log(years);
```

It prints:

```text
[ 2024, 2026 ]
```

### Just the one: find

```js continues
const first = photos.find((p) => p.year === 2026);
const dog = photos.find((p) => p.what === 'dog');
console.log(first);
console.log(dog);
```

It prints:

```text
{ what: 'cat', year: 2026 }
undefined
```

Two photos are from 2026. It stopped at the first and never looked at the rest. What you get is the photo itself, not an array with a photo in it, so `first.what` works straight away.

There’s no dog, so it hands back `undefined`. Ask for `dog.year` now and the program stops right there. With `find`, decide in advance what you’ll say when there’s nothing to find.

### Say it in words first

If you’re not sure which to use, say what you’re after in plain English and see which word it leans on.

| What you’d say | Use | What you get |
|---|---|---|
| Take every one and **turn it into** something | `map` | An array of the same length |
| Keep **all the ones that** match | `filter` | An array, possibly empty |
| Find **the one that** matches | `find` | One item, or `undefined` |
| **Are there any** that match? | `some` | `true` or `false` |
| **Do something** with each one, no result needed | `for…of` | Nothing |

The last row is a warning. If you only want to print each photo, `map` will do it. It will also line up a neat row of `undefined` for you, very conscientiously, and whoever reads your code will go looking for where that row gets used.

### Add some braces and the cats disappear

```js
const photos = [{ what: 'cat' }, { what: 'noodles' }];
const cats = photos.filter((p) => {
  p.what === 'cat';
});
console.log(cats);
```

It prints:

```text
[]
```

The only difference is a pair of braces. With those, an arrow function stops returning things for you. The comparison inside is worked out and nobody hands over the answer. `filter` never once hears a yes, so it keeps nothing.

Add `return`, or take the braces away.

There’s one time you do need braces, and that’s when you want to make an object. Wrap it in round brackets so the program can tell it’s an object and not the body of the function: `(p) => ({ name: p.what })`.

### A new list of the same old photos

None of these three changes the original array. Watch out, though. What’s inside the new array is still the original objects.

```js
const photos = [{ what: 'cat' }, { what: 'noodles' }];
const cats = photos.filter((p) => p.what === 'cat');
cats[0].what = 'tiger';
console.log(photos[0]);
```

It prints:

```text
{ what: 'tiger' }
```

It’s like opening a photo from the search results and renaming it. Go back to all your photos and it has the new name there too. If you want changed copies, make new ones with `map`: `cats.map((p) => ({ ...p, what: 'tiger' }))`.

## Topic · map, filter and find

### Before we start

You have three courses and want the ones that still have places. How would you write that with what you know now?

### Starting code

Create a new folder, open it in VS Code and make pick.mjs. Run node pick.mjs.

```js
const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Coding', left: 5 },
];
```

### Quick checks

1. (Step 1) Twelve courses go through filter and five are kept. You use map on those. How many come out?
2. (Step 2) You write courses.filter((c) => c.seats). Which courses are left out?
3. (Step 3) const c = courses.find(...) and then c.name worked all week. Today the program stops there. Why?

### Goals

- Choose the right one of the three from a description of the job.
- Keep the program going when `find` finds nothing.

### Leave out

reduce, sort and long chains.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Use map to get a list of course names | Print ['English', 'Maths', 'Coding'] |
| 2 | Use filter to keep the courses with places, then get their names | Print ['English', 'Coding'] while courses still holds all three |
| 3 | Write findCourse(id) that gives the course name, or says No such course | Try 2 and 99 without an error |

### Tutor notes and answer key (for the AI only)

**Step 1**

map hands each item to your function and lines up what comes back in a new array of the same length. The arrow function `(course) => course.name` turns a course into its name. All three methods return a new result and leave the original array alone. Hints in order: say it in a sentence first, what does each course become? Then `courses.map((course) => …)`. Keep the result with const names =.

Ask before moving on: Put braces after the arrow and forget return. What do you get?

Listen for: Three undefined values. With braces you write return yourself.

**Step 2**

filter asks one question about each item and keeps those where the answer is true. Hints in order: what's the question, written so that it comes out true or false? `course.left > 0`. Then add the map from step 1.

Ask before moving on: If no course has places, what does filter give back?

Listen for: An empty array, not undefined, so a loop over it still works.

**Step 3**

find gives the first match, as the item itself and not in an array. When nothing matches it gives undefined, so check before using it. Hints in order: `courses.find((course) => course.id === id)`. Read .name without a check first and see what 99 does. Then add `if (!course)`. If they reach for filter, they'll get an array with one item in it.

Ask before moving on: The ID in a web address is the text '2'. Will it be found as it is?

Listen for: No. === doesn't convert types. Convert it with Number first.

### Quick check answers (for the AI only)

1. Five. filter decides how many are left, and map gives back one for each.
2. The ones with 0 seats, because 0 counts as false. Leaving them out may be what you want, but say it with c.seats > 0.
3. Nothing matched today, so c is undefined. Check before you ask for its name.

### Explain it back

Which one turns each course into a card? Which one gives you the full courses? What does find return when nothing matches?

For the AI only: map, then filter. find returns undefined, so I check for that before I use the result.
