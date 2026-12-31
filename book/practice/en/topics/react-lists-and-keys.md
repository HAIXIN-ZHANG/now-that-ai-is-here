---
name: Lists and keys
line: You wrote a note for English, and it’s wandered off to Coding.
need: Using map on an array, and using props
time: 30 min
out: A list where adding a course doesn’t mix up the notes
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a rail of clothes going round the dry cleaner’s, with seven or eight black coats on it that look exactly alike.

You hand over your ticket. The woman has a look, presses a button, and the rail starts to move. Coat after coat goes past you. It stops, she takes one down, and it’s yours. There’s a scrap of cloth pinned to the collar with the same number as your ticket.

Nobody remembers where on the rail it was. Once the rail moves, “the fourth one along” doesn’t mean a thing.

### One list, one row of clothes

```jsx
const rack = [
  { no: 'A17', what: 'Black coat' },
  { no: 'A18', what: 'Black coat' },
  { no: 'B02', what: 'Wool blanket' },
];

export default function Shop() {
  return (
    <ul>
      {rack.map((item) => (
        <li key={item.no}>{item.what}</li>
      ))}
    </ul>
  );
}
```

There are three entries in `rack` and three lines on the page. `map` picks them up one at a time and swaps each for an `<li>`, and what you end up with is an array of three pieces of page. When React gets an array, it puts out the things in it one after another.

Add an entry to `rack` and the page has another line. The code that draws it doesn’t change.

Save it as `src/Rack.jsx`, change `./App.jsx` in `main.jsx` to `./Rack.jsx`, and there it is. Change it back afterwards. It uses `react-signup` from the exercise, so if you haven’t got that yet, just read on.

### The scrap of cloth is for React

`key={item.no}` doesn’t appear on the page, and you won’t find it with Inspect. It has one use.

Say A17’s been collected and the list goes from three to two. React has the old one and the new one, and has to work out what to touch on the rail. It goes by the cloth. A18 is on the new list, leave it. B02 is there, leave it. A17 has gone, take it down. There are three things on the rail and it touched one.

What if there were no scraps of cloth? Both are called “Black coat”, and you can’t tell by looking which one left. All it can do is go by position. Now somebody hangs a new one at the front of the rail. Which coat has your note got pinned to it?

Without them the page still comes up, and the Console mentions it:

```text
Each child in a list should have a unique "key" prop.
```

### What to write on the cloth

- **Write the number the data came with.** An order number, a user’s id, a web address. It belongs to this entry and stays with it when it moves.
- **No two the same on one rail.** There’s an A17 at the shop next door too, and that’s fine. It’s a different array.
- **Once it’s on, it stays.** Write it when the coat comes in, not when somebody comes to collect.

And if the data has no number? Give it one at the moment it’s **made**. When the user presses “Add”, say, make one with the browser’s own `crypto.randomUUID()` and store it in that entry.

Pin it on the outermost layer, the tag that `map` hands over directly. Pinned to a button on the inside, nobody sees it when the rail goes round.

### A few other small things

You can put a `filter` in front of `map`, to choose first and then draw. The original list isn’t affected.

If you want them in order of price, remember that `sort` changes the original. `toSorted` gives you a new one.

The list may be empty, and then that part of the page is blank and people think it’s broken. Check `rack.length === 0` first, and if so, say “Nothing to collect today”.

### An empty rail

| What you see | Most likely |
|---|---|
| Not a single line, and no error | The arrow function has curly brackets and no `return`. Every entry was swapped for `undefined`. |
| `rack.map is not a function` | What arrived isn’t an array. Print it. The array may be one layer further in, such as `rack.items`. |
| `Cannot read properties of undefined (reading 'map')` | The data hasn’t arrived yet, or the name’s misspelled. |
| `Encountered two children with the same key` | Two entries have the same number. See first whether something was added twice. |

## Topic · Lists and keys

### Before we start

1. What does an array's `map` do? Give it three, and how many do you get back?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this. `useState` comes later. For now think of it as a list that makes the page update, and just copy it:

```jsx
import { useState } from 'react';

const start = [
  { id: 'c1', name: 'English', left: 3 },
  { id: 'c2', name: 'Maths', left: 0 },
  { id: 'c3', name: 'Physics', left: 5 },
];

export default function App() {
  const [courses, setCourses] = useState(start);

  function addFirst() {
    setCourses([{ id: 'c4', name: 'Coding', left: 8 }, ...courses]);
  }

  return (
    <main>
      <button onClick={addFirst}>Add Coding at the top</button>
      <ul>
        <li>English, places left: 3</li>
      </ul>
    </main>
  );
}
```

### Quick checks

1. (Step 1) `map` goes through five entries, and for two of them you hand back `null`. How many lines are on the page?
2. (Step 2) When does using the array index as the `key` go wrong?
3. (Step 3) You write `key={Math.random()}`. No two are ever the same, so what's wrong with it?

### Goals

- Turn data into a list with `map`.
- Say who the `key` is for and why it has to stay the same.

### Leave out

Lists thousands of lines long, and dragging things into order.

### References

<https://react.dev/learn/rendering-lists>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Draw all three courses from `courses`, and add an `<input placeholder="Note" />` to the end of each line | All three lines come from the data. You've seen the warning about `key` in the Console |
| 2 | Use the index as the `key`, and the warning goes. Write a note for English, then press "Add Coding at the top" | You've watched the note move to the Coding line and can say why |
| 3 | Change it to the course's own `id`, refresh the page, write a note, and add Coding again | The note is still on the English line, and there's no warning in the Console |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give React an array of JSX and it draws them one by one. `map` happens to turn a course into a line. Write `{courses.map((course) => (<li>…</li>))}`. With round brackets it returns by itself. With curly ones you write the `return`.

If I'm stuck: `<ul>` on the outside, curly brackets inside it. Use `course.name` in each line. If the list's empty, check first whether anything's returned.

Ask before moving on: You only want to show courses with places. Where does the extra step go?

Listen for: `filter` before `map`.

**Step 2**

Have me write it the way it's often written online first: `map((course, index) => <li key={index}>`. A `key` is a name tag React uses to recognise things. When the list changes, it goes by the tags to tell who's who. With the index, the new Coding course gets number 0 and React takes it for the old English one, so the box and the words in it are left to Coding.

If I'm stuck: which number was English before? Who's number 0 afterwards? React only goes by the number, not the name.

Ask before moving on: The warnings have all gone and the problem's still there. What does that tell you?

Listen for: The warning only checks whether there's a `key`, not whether it's the right one.

**Step 3**

A name tag goes with the person, not with the chair. Use the `id` the data came with. It can't be repeated in one list, and it can't be different each time.

If I'm stuck: `key={course.id}`. It goes on the layer `map` returns directly. Refresh and do it again, and add Coding only once. Twice gives two `c4`s and a new warning.

Ask before moving on: Would `key={Math.random()}` do?

Listen for: No. It's a new tag every time, so React takes everything apart and starts again. What you'd written is lost, and it's slow.

**Watch for**

Putting the `key` on an element further in and not on the outer one. Trying to read `props.key` in the component, which you can't. If you need it, pass an `id` as well. Data with no number, so one's made up while drawing. Give it one when the data's made.

### Quick check answers (for the AI only)

1. Three. You still get five things back, but React doesn't draw `null`.
2. When entries are added at the front or in the middle, deleted or put in another order, and each row has something of its own, such as typed words. The words stay with the position and end up beside somebody else.
3. It's different every time it's drawn, so React takes every row for a new one and builds it again. Anything typed in a row is gone.

### Explain it back

1. Use name tags or number tags to explain `key`.
2. Why is the array index a bad key?

For the AI only: If you give out numbers by seat and someone pushes in, the numbers go to the wrong people. Give each person a name tag and you know them wherever they sit. If items are added, removed or sorted, the index points to a different item. Then React mixes up their state.

### Next

Keep components pure
