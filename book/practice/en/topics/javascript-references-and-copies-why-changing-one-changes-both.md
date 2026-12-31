---
name: References and copies: why changing one changes both
line: You only touched the draft. The real one changed too.
need: Objects and arrays
time: 30 min
out: A function that leaves other people’s data alone
checked: 2026-12-24
---
## Explanation

You’ve written the menu for Christmas lunch and sent it to your brother to look over. He writes back, “I’ll knock a couple off and make it more my thing.”

A bit later you open yours. Eight dishes have become six.

You thought you’d sent him a file. You’d sent him a link.

### An equals sign sends a link too

To follow along, save the code as `menu.mjs` and run `node menu.mjs`. Each example runs on its own. Clear out the old one before trying the next.

```js
const mine = { pudding: 'pavlova', dishes: 8 };
const his = mine;
his.dishes = 6;
console.log(mine.dishes);
console.log(his === mine);
```

It prints:

```text
6
true
```

There’s one menu in memory, the one inside the braces. The variable `mine` doesn’t hold the menu. It holds where to find it, which is called a reference. And that’s all `const his = mine` copied, the directions.

So “change one and both change” isn’t quite right. There were never two. There was one menu that went by two names.

`===` asks the same question when you compare objects. Is this the very same one? Two menus can match word for word and still be two menus.

```js
const a = { pudding: 'pavlova', dishes: 8 };
const b = { pudding: 'pavlova', dishes: 8 };
console.log(a === b);
```

It prints:

```text
false
```

Arrays work like objects, and what gets passed on is where to find them. Numbers and text are different. You get the thing itself, and each name keeps its own.

### A function gets the original as well

Your grandparents would like something lighter. You write a function that takes a menu and swaps the main.

```js
function lighter(menu) {
  menu.main = 'grilled tofu';
  return menu;
}

const mine = { main: 'roast pork', plates: 4 };
const theirs = lighter(mine);
console.log(theirs.main, '|', mine.main);
```

It prints:

```text
grilled tofu | grilled tofu
```

Read `lighter(mine)` and it seems to say “give me a lighter one, based on mine”. What it did was cross out your pork. There’s no error, and the function did hand back a lighter menu, as promised. You find out on Christmas Day, with the whole family sitting around a plate of tofu.

Inside the function it’s called `menu`. Outside it’s `mine`. Two names and one menu, again. Mistakes like this are hard to track down because the line that did it is a long way from where the trouble shows. There could be five files in between.

### If you want two, make a copy

Online documents have a “Make a copy” button. JavaScript has three dots, called spread.

```js
function lighter(menu) {
  return { ...menu, main: 'grilled tofu' };
}

const mine = { main: 'roast pork', plates: 4 };
const theirs = lighter(mine);
console.log(theirs.main, '|', mine.main);
console.log(theirs === mine);
```

It prints:

```text
grilled tofu | roast pork
false
```

The outer braces make a new object. `...menu` carries over every entry from the old one, and the `main` written after it replaces the one that was carried over. Nobody touched the original.

Arrays copy the same way. `[...list]` is a new one, and `[...list, 'one more']` is a new one with something added.

### There’s still a link inside the copy

```js
const mine = {
  pudding: 'pavlova',
  cold: ['prawns', 'oysters'],
};
const his = { ...mine };
his.pudding = 'trifle';
his.cold.pop();
console.log(mine);
```

It prints:

```text
{ pudding: 'pavlova', cold: [ 'prawns' ] }
```

The pavlova is still a pavlova. The oysters are gone.

Three dots only deal with the outermost layer. `pudding` is a piece of text, so the copy has its own. What sits under `cold` was directions to begin with, and the copy got the same directions. The two menus are sharing one list of cold dishes. It’s like saving a document under a new name when the spreadsheet pasted into it is still live.

Here’s the rule. Whichever layer you’re about to change, copy every layer from the outside down to that one. `filter` gives you a new array, which is just what’s needed here.

```js
const mine = {
  pudding: 'pavlova',
  cold: ['prawns', 'oysters'],
};
const his = {
  ...mine,
  cold: mine.cold.filter((x) => x !== 'oysters'),
};
console.log(his.cold, mine.cold);
```

It prints:

```text
[ 'prawns' ] [ 'prawns', 'oysters' ]
```

Layers you don’t plan to touch can go on being shared. It does no harm. There’s also a way to copy the lot in one go, `structuredClone(mine)`, where every layer is new. If there’s a function somewhere inside, it throws an error.

### Which ones write on the original?

Some array methods change things on the spot and some give you a new one. You can’t tell from the names.

| Writes on the original | Gives you a new one |
|---|---|
| `push`, `pop`, `splice` | `[...list, x]`, `filter`, `slice` |
| `sort`, `reverse` | `toSorted`, `toReversed` |
| `menu.dishes = 6` | `{ ...menu, dishes: 6 }` |

`sort` catches the most people. It changes the original and then hands the original back to you. `const sorted = list.sort()` looks as though you’ve gained a sorted copy, and then you look back and the old order is gone as well.

`const` won’t help. All it promises is that the name `mine` can’t be pointed at another menu. The words on the menu are still open to anybody.

When some data changes and you can’t think why, don’t stare at the line that shows the wrong answer. Go and find out who else has the link.

## Topic · References and copies: why changing one changes both

### Before we start

You pass an object to a function and the function changes it. Does yours change too? Guess first.

### Starting code

Create a new folder, open it in VS Code and make copy.mjs. Run node copy.mjs.

```js
const course = { name: 'English', seats: 10, signed: ['Lin'] };
const draft = course;
draft.seats = 20;
console.log(course.seats, draft.seats);
```

### Quick checks

1. (Step 1) You write const draft = course and then draft.seats = 5. Does const stop you? What happens to course?
2. (Step 2) const copy = { ...course }, then copy.name = 'Art' and copy.signed.push('Lin'). What's different in course?
3. (Step 3) How do you take Lin off the list without touching the original?

### Goals

- Tell whether two names point at the same thing.
- Copy before you change, so nobody else's data is affected.

### Leave out

The details of structuredClone and libraries for immutable data.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess what it prints, run it, then draw the names and the objects | See 20 20, with only one object in the drawing |
| 2 | Copy with { ...course } and change the capacity, then push a name onto the copy's signed | The capacity changes on one side and the list changes on both. Explain why |
| 3 | On your own, write addPerson(course, name) that returns a new course with that person added | Afterwards the new course has two people and the original still has one |

### Tutor notes and answer key (for the AI only)

**Step 1**

An object or an array is kept in one place, and a variable remembers where to find it. That's a reference. = doesn't copy the object. It adds another name for it. Hints in order: draw the object first, then the two names. Arrows go from a name to an object. When the capacity changed, which thing on the drawing changed?

Ask before moving on: Try it with numbers: let a = 1; let b = a; b = 2; Does a change?

Listen for: No. With basic types such as numbers the variable holds the value itself.

**Step 2**

The three dots are called spread. They take the entries out one by one and put them into a new object. Spread copies one layer. Objects and arrays inside are still shared. Hints in order: `const draft = { ...course };`. Look at the capacity first, then at signed. The drawing gains a second object, but there's still one array.

Ask before moving on: How would you separate the lists as well?

Listen for: Give the copy a new array: `{ ...course, signed: [...course.signed] }`.

**Step 3**

State the task only. React code uses this pattern every day. If you change an object someone passed in, they won't know, and the mistake is hard to trace. Hints in order: return a new object. The list has to be new too. `return { ...course, signed: [...course.signed, name] };`

Ask before moving on: Using course.signed.push(name) inside seems to give the right result. What's wrong with it?

Listen for: It changes the caller's object, so the list changes everywhere else it's being used.

Watch for the belief that a const object can't change inside, when const only fixes what the name points at, and for comparing two lookalike objects with ===, which gives false because they aren't the same one.

### Quick check answers (for the AI only)

1. It doesn't stop you, and course has 5 seats as well. There's one object with two names.
2. Lin is on its list, and its name is as it was. The copy has a name of its own and shares the array.
3. signed.filter((name) => name !== 'Lin'). It gives you a new array with everyone else in it.

### Explain it back

Why did changing the copy change the original?

For the AI only: Because both names pointed to the same object. I need to make a new object first, and copy the inner array too.
