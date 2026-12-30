---
name: Store less state: calculate what you can
line: The place has gone, and neither number on the page has moved.
need: Knowing which component state belongs in, and using an array’s find
time: 30 min
out: A page that goes from four pieces of data to two, and never disagrees with itself again
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a note next to a name in your phone. “Cousin, 8.”

She got her driver’s licence last week.

It was perfectly right on the day it was written. The trouble is that 8 goes off, and whoever wrote it had no plans to come back every year and fix it. If they’d put “born 2008”, it would still be right.

### Write down the birthday, not the age

Some numbers are the source, and some are worked out from it. Keep the source and work out the rest when you need it, and nothing goes off. Save this as `cousin.mjs` and type `node cousin.mjs`:

```js
const born = 2008;
const ageIn = (year) => year - born;

console.log(ageIn(2016));
console.log(ageIn(2026));
```

It prints:

```text
8
18
```

(Whether she’s had her birthday yet makes a year’s difference. We won’t be fussy about it here.)

It’s the same in a component. Every time the page is drawn it runs from the top, which is just the moment to work things out:

```jsx
import { useState } from 'react';

const born = 2008;

export default function Cousin() {
  const [year, setYear] = useState(2026);
  const age = year - born;
  const adult = age >= 18;

  return (
    <main>
      <p>In {year} she's {age}</p>
      <p>{adult ? 'She can sign for herself' : 'A parent has to sign'}</p>
      <button onClick={() => setYear(year - 1)}>
        Back a year
      </button>
    </main>
  );
}
```

Put it in `src/Cousin.jsx` in `react-signup`, in place of `./App.jsx` in `main.jsx`, and change it back afterwards. If there’s no project, the start of the exercise takes you through it.

Go back a year and the age becomes 17, and the line under it changes too. Three things are changing and there’s only one `useState`. `age` and `adult` are two ordinary `const`s above the `return`. They’re worked out fresh every time and never get the chance to go off.

### One more copy is one more thing to remember

You could give the age a `useState` of its own. Then every place that changes the year has to change the age as well. With one button, you’ll remember. Next month there’s a “Forward a year” and a “Back to this year”, somebody else is writing it, one place gets missed, and the page has a cousin who’s 18 in 2025, next to “She can sign for herself”.

There’s no error. Each piece of data is quite all right by itself. They just aren’t from the same year.

So before you write a `useState` for something, see whether it’s already hiding in some other state. How many there are altogether, how many are selected, whether it can be submitted, which ones the search found. They’re mostly in there somewhere.

### Don’t copy what was handed to you either

There’s another way of storing too much that’s harder to spot:

```jsx
import { useState } from 'react';

function Badge({ age }) {
  const [printed] = useState(age);
  return <p>The badge says {printed}, the person is {age}</p>;
}

export default function Reunion() {
  const [age, setAge] = useState(18);

  return (
    <main>
      <Badge age={age} />
      <button onClick={() => setAge(age + 1)}>Another year goes by</button>
    </main>
  );
}
```

Save it as `Badge.jsx`, run it and press once. “The badge says 18, the person is 19”. `useState(age)` takes one look at `age` the first time, prints the badge, and never looks again.

To show something that was handed in, just use `age`.

### Some things are meant to stay as they were

Not everything should be worked out on the spot. The receipt from the shop says the eggs were $6. Tomorrow they go up to $7, and yesterday’s receipt shouldn’t change with them.

The price on a receipt, the address a parcel was sent to, the date on a contract. What they record is **that moment**. It isn’t the same thing as today’s price any more, and it should be stored separately.

To tell which is which, ask one question. If the source changes, should this change too? If it should, work it out. If it shouldn’t, store it.

## Topic · Store less state: calculate what you can

### Before we start

1. The same number was written down in two places, and later they didn't agree. Has that ever happened to you?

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
  const [courses, setCourses] = useState([
    { id: 'c1', name: 'English', seats: 10, signed: 7 },
    { id: 'c2', name: 'Maths', seats: 8, signed: 8 },
  ]);
  const [totalSigned, setTotalSigned] = useState(15);
  const [selected, setSelected] = useState(courses[0]);

  function signUp(id) {
    setCourses(courses.map((course) => (
      course.id === id ? { ...course, signed: course.signed + 1 } : course
    )));
  }

  return (
    <main>
      <p>Signed up altogether: {totalSigned}</p>
      {courses.map((course) => (
        <button key={course.id} onClick={() => setSelected(course)}>{course.name}</button>
      ))}
      <h2>{selected.name}</h2>
      <p>Places left: {selected.seats - selected.signed}</p>
      <button onClick={() => signUp(selected.id)}>Sign up</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) You clicked to sign up. Which piece of data changed, and which didn't?
2. (Step 2) There's a search box, and a list that shows what matches. Which of the two goes in state?
3. (Step 3) For the selected course, do you store the whole course or its `id`?

### Goals

- Find state that needn't be stored, and work it out instead.
- Say why storing the `id` is better than storing a whole copy.

### Leave out

What to do when working it out is slow, and storing data in the browser.

### References

<https://react.dev/learn/choosing-the-state-structure>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click "Sign up" once and look at the two numbers. Then click "English" and look at "Places left" | You can say that signing up did work, and which two pieces of data didn't keep up |
| 2 | Delete the `totalSigned` state and work it out instead | One sign-up takes it from 15 to 16. There's no `setTotalSigned` left in the code |
| 3 | Store only the `id`, not the whole course, and use it to look in the list | One sign-up takes "Places left" straight from 3 to 2 |
| 4 | When a course is full, the button can't be pressed. Say which two pieces of state are left | The button for Maths is grey, and there's no new state for it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me click first and say what I see. `signUp` only changes `courses`. `totalSigned` is a separate record, and `selected` is a course that was copied down at the start and nobody's gone back to change.

If I'm stuck: click to sign up, then click "English". Did "Places left" change? What does that tell you about the list? Which of these numbers can really be got from `courses`?

Ask before moving on: Why not add two more lines to `signUp` and change the other two as well?

Listen for: That's fine today. Tomorrow there's a "Cancel", and you have to remember all three again. Miss one and they don't agree.

**Step 2**

A component runs from the top every time, which is just the moment to work it out. Anything that can be worked out from props or other state isn't stored. One line above the `return` will do, and it's up to date at every drawing.

If I'm stuck: use `reduce` to add up everyone's `signed`. If you don't know `reduce`, a loop's fine. Delete that `useState` and see where the errors are.

Ask before moving on: Isn't it wasteful to work it out every time?

Listen for: With tens or hundreds of them it's too fast to notice. If it really is slow, measure first.

**Step 3**

Say the goal first and let me think what to store. Store `selectedId`, and when it's needed, `courses.find((course) => course.id === selectedId)`. There's only one copy of the data, and the `id` is a slip of paper that points to it.

If I'm stuck: it starts as `'c1'`. When a course name is clicked, store `course.id`. `selected` is now looked up each time, and the code below needn't change.

Ask before moving on: The selected course gets deleted. What does `find` give you?

Listen for: `undefined`, and the page breaks. Decide what to show then, such as "Choose a course first".

**Step 4**

Have me say first whether it needs an `isFull` state. It doesn't. `selected.signed >= selected.seats` is the answer.

If I'm stuck: it goes in the button's `disabled`. Click over to Maths and look. Count how many `useState`s are left.

Ask before moving on: How do you decide whether something belongs in state?

Listen for: Does it change? Was it passed in? Can it be worked out? Only if it changes, wasn't passed in and can't be worked out.

**Watch for**

Using `useEffect` to update another piece of state that could be worked out. Storing `isSending` and `isDone` together, so one day both are true. A single `status` is safer. Copying props into state, which then doesn't change with them.

### Quick check answers (for the AI only)

1. `courses` changed. The total and the selected course didn't, because they're separate copies and nobody touched them.
2. The words in the box. What matches is worked out from those words and the full list, every time.
3. The `id`. Look the course up in the list by it and it's always the latest one. A whole course would be one more copy to go off.

### Explain it back

1. A workmate's component has three pieces of state: `items`, `count` and `isEmpty`. What do you say in the review?
2. How do you decide what belongs in state?

For the AI only: `count` and `isEmpty` can both be worked out from `items`, so one is enough, and then they can't disagree one day. Only things that change over time, don't come from props, and can't be calculated from other state or props.

### Next

Keep and reset state
