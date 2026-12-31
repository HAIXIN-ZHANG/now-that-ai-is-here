---
name: Destructuring and spread
line: Take out three things at once without writing course three times.
need: References and copies
time: 25 min
out: A function that’s shorter and easier to read
checked: 2026-12-24
---
## Explanation

You’re away for two nights. At the hotel you open your suitcase and take out a toothbrush and pyjamas. Everything else stays where it is.

Nobody carries the whole suitcase into the bathroom, opens it for the toothbrush, shuts it, then opens it again for the towel.

You see it in code all the time, though. `bag.brush`, `bag.pyjamas`, `bag.umbrella`. One item, one trip with the suitcase.

### Take what you need in one go

Save this as `bag.mjs` and run `node bag.mjs`. Do the same with the examples after it, replacing the old one each time.

```js
const bag = {
  brush: 'toothbrush', pyjamas: 'striped pyjamas', umbrella: 'umbrella',
};
const { brush, pyjamas } = bag;
console.log(brush, '+', pyjamas);
```

It prints:

```text
toothbrush + striped pyjamas
```

The braces have moved to the left of the equals sign, which looks odd the first time. They aren’t making an object. They’re unpacking one. Whatever’s called `brush` in there comes out and goes into a variable that’s also called `brush`. The same goes for `pyjamas`. This is called destructuring.

It goes by name and not by order. Write `{ pyjamas, brush }` and you get the same things. The suitcase hasn’t been disturbed. All three are still in it.

### If it isn’t in there, nobody says so

```js
const bag = { umbrella: 'umbrella' };
const { charger, plug = 'ask at reception' } = bag;
const { umbrella: rain } = bag;
console.log(charger, '+', plug, '+', rain);
```

It prints:

```text
undefined + ask at reception + umbrella
```

You didn’t pack `charger`, so you get `undefined` and no error. A misspelt name ends the same way. When something you’ve unpacked turns out to be blank, check the spelling first.

You didn’t pack `plug` either, but there’s an equals sign after it, and what follows is the fallback. It’s used when that entry is `undefined`. If the suitcase says `null`, it assumes you left it empty on purpose, and `null` is what you get.

The third one has a colon in it. That means take it out and call it something else. Read `umbrella: rain` as “the thing called `umbrella`, which I’ll call `rain`”. That’s handy when there’s already an `umbrella` outside.

You can unpack an array this way too, with square brackets. React code does it every day. An array has no names to go by, so position decides. The first name gets the first item.

### Unpack at the door

When a function is given an object, it can unpack it right there in the round brackets.

```js
function shirts({ days, spare = 0 }) {
  return `${days + spare} shirts`;
}
console.log(shirts({ days: 2 }));
console.log(shirts({ spare: 1, days: 3 }));
```

It prints:

```text
2 shirts
4 shirts
```

There are two good things about it. Anyone reading the function can see from the first line what it needs, without searching below for `trip.days`. And whoever calls it doesn’t have to remember the order. Compare `shirts(3, 1)`. Is that three days and one spare, or three spares for one day? In a fortnight, even the person who wrote it won’t be sure.

### Same as last time, plus a raincoat

You’re off again next week. You won’t write a new list from scratch. You’ll say, same as last time, only it’s Hobart, and bring a raincoat.

```js
const last = { city: 'Adelaide', days: 2, shirts: 2 };
const next = { ...last, city: 'Hobart', raincoat: true };
console.log(next);
console.log(last.city);
```

It prints:

```text
{ city: 'Hobart', days: 2, shirts: 2, raincoat: true }
Adelaide
```

The three dots are called spread. They tip everything in `last` into a new suitcase. Whatever’s written later covers what came earlier, so put your changes after it. Last time’s list still says Adelaide. Nobody has touched it.

It takes covering very seriously. It’ll do it with nothing at all.

```js
const last = { city: 'Adelaide', days: 2 };
const form = { city: undefined, days: 3 };
console.log({ ...last, ...form });
```

It prints:

```text
{ city: undefined, days: 3 }
```

Somebody left the city blank on the form, so it was sent in as `undefined`, and that blank has just replaced Adelaide. If you only want the boxes people filled in, take the empty ones out first.

### Laptop with you, the rest checked in

The same three dots on the left of an equals sign work the other way. Now they mean “everything that’s left”.

```js
const bag = { laptop: 'laptop', book: 'novel', shoes: 'sandals' };
const { laptop, ...checked } = bag;
console.log(checked);
```

It prints:

```text
{ book: 'novel', shoes: 'sandals' }
```

It’s the neatest way to take one thing out of an object. Pull out the part you don’t want, and what’s left is what you do want. People often do this to remove a password before sending a user’s details to a web page. It’s safer the other way round, though, picking out only what you mean to give. Otherwise, the day somebody adds a passport number to the record, it’ll go out obediently with everything else that’s left.

How can you tell whether the dots are gathering or tipping out? Look at which side they’re on. Left of the equals sign, or in a function’s parameters, they gather up what’s left. Anywhere else, they tip things out.

### When unpacking goes wrong

| What you see | What it probably is |
|---|---|
| `Cannot destructure property 'days' of 'undefined' as it is undefined.` | The suitcase never arrived. The whole object is missing. Most likely the call forgot to pass it, or the data isn’t here yet. |
| You get `undefined` and no error | The name is misspelt, or it’s one layer further in. |
| `Rest element must be last element` | There’s something after the `...` on the left. “Everything that’s left” has to come last. |
| You changed the new one and something inside the old one changed too | Three dots only tip out the outer layer. Arrays and objects further in are still shared. |

## Topic · Destructuring and spread

### Before we start

Have you seen const { name } = course before? Can you guess what it does?

### Starting code

Create a new folder, open it in VS Code and make unpack.mjs. Run node unpack.mjs.

```js
const course = { name: 'English', seats: 10, teacher: 'Ms Wang' };
const name = course.name;
const seats = course.seats;
console.log(name, seats);
```

### Quick checks

1. (Step 1) You write const { name, seats } = course, and later course.seats becomes 5. Does your seats change too?
2. (Step 2) The function is show({ name, seats }), and somebody calls show('English', 12). What's in seats?
3. (Step 3) course has 12 seats. What's the capacity in { seats: 20, ...course }?

### Goals

- Take out just the values you need by destructuring.
- Change one field with spread and leave the others as they were.

### Leave out

Deeply nested destructuring.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Turn the two middle lines into one line of destructuring, then also take a room that isn't there, with To be confirmed as its default | Print the course name, the capacity and To be confirmed |
| 2 | Write describe({ name, seats }) that returns English, 10 places | Calling describe(course) gives that sentence, and course. never appears inside the function |
| 3 | On your own, make a new course with a capacity of 20 and a new array of course names with History added | The original object and the original array are unchanged |

### Tutor notes and answer key (for the AI only)

**Step 1**

Destructuring takes several values out by name in one go and puts each in a variable of the same name. A default is used when that entry is undefined, and not when it's null. Hints in order: the braces go on the left of the equals sign. The names have to match the ones in the object, and a misspelt one gives undefined with no error. Write the default as `room = 'To be confirmed'`.

Ask before moving on: Arrays can be destructured too: const [first] = names. What does it go by?

Listen for: Position, not name.

**Step 2**

With destructured parameters you can see at a glance which values the function uses. Hints in order: write describe(course) first and swap once it works. There are round brackets on the outside and braces inside them. The call still passes the whole object.

Ask before moving on: What if someone calls describe() and forgets the argument?

Listen for: A TypeError, because nothing can be taken out of undefined.

**Step 3**

The same three dots on the right-hand side are spread. State the task only. When an object is spread, what's written later covers what came earlier, so order matters. Hints in order: `{ ...course, … }`, then `[...names, 'History']`, then print the originals to confirm they haven't changed.

Ask before moving on: Write { seats: 20, ...course } instead. What's the capacity?

Listen for: 10. The spread comes later and covers the 20 again.

### Quick check answers (for the AI only)

1. No. You took the number out, and yours stays as it was.
2. undefined, and there's no error. It wants one object, so write show({ name: 'English', seats: 12 }).
3. 12. Whatever's written later covers what came before, and this time that's the old course.

### Explain it back

How do you change one field without touching the original object?

For the AI only: I spread the old object into a new one and write the new value after it.
