---
name: Update objects and arrays
line: You changed the name, and the page takes no notice.
need: Using useState, and an array’s map and filter
time: 35 min
out: A page where five buttons all work and the old data is never touched
where: react-signup
checked: 2026-12-25
---
## Explanation

Your niece comes running up with a drawing. “Look, a new one!”

It’s yesterday’s. Yesterday it had two trees, and today there’s a sun in the corner. The grown-up takes one glance at the sheet, says “I’ve seen it, darling,” and goes back to their phone.

If she’d taken another sheet, copied the trees across and then drawn the sun, they’d have looked up.

### Grown-ups only know the paper

React is that grown-up. You hand an object to `setPicture`, and it doesn’t go through it item by item looking for what’s different. It takes one glance. Is it the same sheet as last time? If so, there’s nothing new.

In JavaScript you ask “is it the same sheet?” with `===`. Save this as `picture.mjs` and type `node picture.mjs`:

```js
const old = { trees: 2, sun: false };

const same = old;
same.sun = true;
console.log('Drawn on the old sheet:', same === old);

const fresh = { ...old, sun: true };
console.log('On a new sheet:', fresh === old);
```

It prints:

```text
Drawn on the old sheet: true
On a new sheet: false
```

`{ ...old, sun: true }` reads as “take another sheet, copy everything across, then draw the sun”.

### Show it a new sheet

```jsx
import { useState } from 'react';

export default function Drawing() {
  const [picture, setPicture] = useState({
    trees: 2,
    sun: false,
  });

  function addSun() {
    setPicture({ ...picture, sun: true });
  }

  function addTree() {
    setPicture((old) => ({ ...old, trees: old.trees + 1 }));
  }

  return (
    <main>
      <p>{'🌲'.repeat(picture.trees)}</p>
      <p>{picture.sun ? '☀️' : 'Cloudy'}</p>
      <button onClick={addSun}>Draw a sun</button>
      <button onClick={addTree}>Add a tree</button>
    </main>
  );
}
```

Save it as `src/Drawing.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, and change it back afterwards. If the project isn’t built, read on. The start of the exercise does that.

Press the two buttons in any order you like and the trees are there and so is the sun, because each time everything else was copied across too. Write only `setPicture({ sun: true })` and the trees are gone. React doesn’t merge the old one in for you. It keeps what you give it.

On the `addTree` line there’s a pair of round brackets after the arrow. Without them, the curly brackets become the body of the function and nothing’s handed back.

### What you didn’t touch is still the same piece

Copying it all onto a new sheet sounds like a lot of paper. It isn’t as much as you’d think. `...` copies the outermost layer, and the objects and arrays inside are shared by the old sheet and the new:

```js
const old = { sun: false, frame: { color: 'plain wood' } };
const fresh = { ...old, sun: true };
console.log(fresh.frame === old.frame);
```

It prints:

```text
true
```

What hasn’t been touched keeps its old piece, which suits React, because one glance tells it this part can be left alone. But what if the thing you want to change is in that inner layer? The rule’s the same. Whichever layer you touch, that layer gets a new sheet. How to write it, you’ll find out in Step 2 of the exercise, when a phone number goes missing.

### An array is a sheet of paper too

To change an array, choose the ways that hand you back a new one. Adding one, taking one away and swapping one, you do each of those once in the exercise. Here are two that are easy to forget.

Putting one in the middle:

```js
const trees = ['pine', 'willow', 'peach'];
const more = [...trees.slice(0, 1), 'bamboo', ...trees.slice(1)];
console.log(more, trees.length);
```

It prints:

```text
[ 'pine', 'bamboo', 'willow', 'peach' ] 3
```

Putting them in order: `sort` and `reverse` do it to the original sheet. Use `toSorted` and `toReversed`, which give you a new one.

### Two sheets that are really one

There’s one odd thing you’ll never work out by staring at the page. You change the first line, and the second changes with it. Most likely, when the second line was added, the object from the first was put in again just as it was, and the two lines point to the same sheet.

The other’s more like a ghost. You press a button and nothing happens. A bit later you press something that has nothing to do with it, and suddenly it changes. You’d drawn the sun on the old sheet long before, and nobody had looked up. Then some other state changed, the page was drawn again, and the sun came along with it.

You track them both down the same way. Look at that line and see whether it really made a new one. Is there a `...`, a `map`, a `filter`, or does it just say `picture.sun = true`?

## Topic · Update objects and arrays

### Before we start

1. `const a = { n: 1 }; const b = a; b.n = 2;`. What's `a.n` now, and why?

### Starting code

This group shares one project, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this:

```jsx
import { useState } from 'react';

export default function App() {
  const [person, setPerson] = useState({
    name: 'Lin',
    contact: { city: 'Perth', phone: '0400 000 000' },
  });
  const [courses, setCourses] = useState([
    { id: 'c1', name: 'English', left: 3 },
    { id: 'c2', name: 'Maths', left: 1 },
  ]);

  function rename() {
    person.name = 'Zhou';
    setPerson(person);
  }

  function move() {}
  function addCourse() {}
  function removeCourse(id) {}
  function signUp(id) {}

  return (
    <main>
      <p>{person.name}, {person.contact.city}, {person.contact.phone}</p>
      <button onClick={rename}>Change the name to Zhou</button>
      <button onClick={move}>Move to Melbourne</button>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}, places left: {course.left}
            <button onClick={() => signUp(course.id)}>Sign up</button>
            <button onClick={() => removeCourse(course.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <button onClick={addCourse}>Add Physics</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) You write `person.name = 'Zhou'` and then `setPerson({ ...person })`. Does the page change?
2. (Step 2) You only want to change the city in `contact`. How many layers do you copy?
3. (Step 3) Adding, removing and changing one. What do you write for each?

### Goals

- Always hand over a new one when changing objects and arrays.
- Change something deep inside without touching the old data.

### Leave out

Helpers such as Immer, and how to rearrange data that goes very deep.

### References

<https://react.dev/learn/updating-objects-in-state>
<https://react.dev/learn/updating-arrays-in-state>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press "Change the name to Zhou" and look at the page. Find out why and fix it, refresh the page and press it again | You can say why React took no notice. Once it's fixed, refresh first and see "Lin", then press once and it's "Zhou" |
| 2 | Write `move`, so the city becomes Melbourne and the phone number's still there | It shows "Zhou, Melbourne, 0400 000 000", with nothing lost |
| 3 | Write the three functions for adding a course, removing one and signing up | Physics is there with 5 places. After signing up, Maths has 0 and English hasn't changed. After removing English, only the other two are left |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me press it, then think about it in the Console. Did the name really not change? It did, but what was handed back is the same object. What React compares is "is it the same one?", and if it is, it doesn't draw again. So make a new one: `setPerson({ ...person, name: 'Zhou' })`.

If I'm stuck: is what `setPerson` receives the same one as before? `...person` copies everything in it across. The entry you're changing goes after it, because the later one counts.

Ask before moving on: What happens if `name` goes before `...person`?

Listen for: It's covered by the old name again, as if nothing had changed.

**Step 2**

Have me write it once the way I did in Step 1 and see what's lost. `...` only copies the outermost layer, and the `contact` inside is still the same one. To change something inside, copy both layers: `contact: { ...person.contact, city: 'Melbourne' }`.

If I'm stuck: if you write `contact: { city: 'Melbourne' }`, where did the phone number go? The outer layer copies `person`. The inner one copies `person.contact`.

Ask before moving on: You need to copy four or five layers. What does that tell you?

Listen for: The data's nested too deep, and you might flatten it, for example by putting the city right at the top.

**Step 3**

Nothing that changes the original array is allowed, such as `push`, `splice` or `sort`. To add, `[...courses, theNewOne]`. To remove, `filter` and keep the others. To change one, `map`. If it's the one, swap in a new one, and if not, return it as it is.

If I'm stuck: the `id` for Physics is `'c3'`. The condition for removing is "keep the ones whose `id` is different". For signing up, `course.id === id ? { ...course, left: course.left - 1 } : course`.

Ask before moving on: Press "Add Physics" twice. What does the Console say?

Listen for: There are two `c3`s, so the `key` is repeated. When you really add courses, each one needs a number of its own.

**Watch for**

Thinking `const copy = person;` makes a copy. It only gives it another name. Calling `courses.push(...)` and then `setCourses(courses)`. Writing `[...courses]` and then changing `copy[0].left`. The outside's new, but the course inside is still the old one.

### Quick check answers (for the AI only)

1. Yes, because what's handed over is a new object. But you've altered the old one as well, so put the change in the new one: `{ ...person, name: 'Zhou' }`.
2. Two, `person` and `contact`. If you don't copy what's in `contact`, everything in it except the city is gone.
3. Spread it out with `...` to add, `filter` to remove, `map` to change one. All three give you a new array.

### Explain it back

1. Why can't you just change it? Why go to the trouble of making a new one?
2. How do you update one item in an array in state?

For the AI only: React goes by "is it the same one?" to tell whether anything's changed. Leaving the old one alone also makes it easy to compare and undo. I use map to make a new array. For the matching item I return a copy with the change, and I return the others as they are.

### Next

What really happens in a render
