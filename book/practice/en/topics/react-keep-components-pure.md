---
name: Keep components pure
line: Three people, and they’re numbers 2, 4 and 6.
need: Using props, and rendering a list
time: 30 min
out: Two hidden mistakes, and components that give the same answer however often you ask
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s something wrong with the bathroom scales.

You step on. 62. You didn’t quite see, so you step off and on again. 63. The third time it’s 64. You haven’t eaten anything. You’ve only stepped on three times.

You decide that’ll do for today.

### Good scales and bad scales

In code there’s very little between them. Save this as `scale.mjs` and type `node scale.mjs`:

```js
let times = 0;

function badScale(kg) {
  times = times + 1;
  return kg + times - 1;
}

function goodScale(kg) {
  return kg;
}

console.log(badScale(62), badScale(62), badScale(62));
console.log(goodScale(62), goodScale(62), goodScale(62));
```

It prints:

```text
62 63 64
62 62 62
```

Every time you use the bad ones they make a secret note somewhere outside, and each result is affected by the one before. Give the good ones the same thing and they always say the same thing, and they don’t touch anything that isn’t theirs.

A function of the second kind is called pure. React asks the same of components. The same props and state draw the same page, and nothing outside gets changed while drawing.

### Why be so particular?

Because how often you step on isn’t up to you.

React decides when your component runs and how many times. If the layer above changes, yours may run again to keep it company. During development `StrictMode` goes further and runs everything one extra time, to see whether you say the same thing twice.

Good scales don’t mind that. There’s a bad set waiting in the exercise, and it’s going to give three people some very odd numbers.

### Looking at the clock isn’t pure either

Even if you change nothing outside, reading something that’s always different will get you into trouble:

```jsx
import { useState } from 'react';

function Lucky() {
  return <p>Lucky number: {Math.random()}</p>;
}

export default function Bathroom() {
  const [towels, setTowels] = useState(2);

  return (
    <main>
      <Lucky />
      <p>{towels} towels</p>
      <button onClick={() => setTowels(towels + 1)}>
        Hang up a towel
      </button>
    </main>
  );
}
```

Towels have nothing to do with lucky numbers, yet the number changes every time you press the button. `Bathroom` runs again, `Lucky` runs with it, and `Math.random()` throws the dice again. `new Date()` and `crypto.randomUUID()` have the same temperament.

If you only want to throw once, have it remembered. Change `Lucky` to this, press again, and it stays put:

```jsx
function Lucky() {
  const [number] = useState(() => Math.random());
  return <p>Lucky number: {number}</p>;
}
```

There’s a function in the brackets of `useState`. React calls it once, at the very beginning, and after that uses what it wrote down.

Save it as `src/Bathroom.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Bathroom.jsx` to see it, and change it back afterwards. If there’s no project, the start of the exercise builds one.

### There has to be somewhere to do things

Sending a request, saving a file, showing a message, changing the title. All of them touch something outside, and somebody has to do them. Just not while drawing:

| What you want to do | Where it goes |
|---|---|
| Work out what to show from props and state | While drawing, as much as you like |
| Something that should happen only when the user clicks | In the click function |
| Something that has to match the outside for as long as this component’s on the page | In an Effect, which has a topic of its own later |

A click function only runs when somebody clicks. One click is one run, and nobody presses it an extra time for you.

### How to recognise bad scales

- You refresh a few times and it shows something different each time, though the data hasn’t changed.
- You press a button that has nothing to do with it, and something else jumps.
- You put the same component on the page twice with the same props and state, and they don’t show the same thing.

## Topic · Keep components pure

### Before we start

1. If you give a function the same thing every time and get different answers, what trouble does that cause?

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
const names = ['Lin', 'Zhou', 'May'];
const courses = [
  { id: 'c1', name: 'English', left: 3 },
  { id: 'c2', name: 'Maths', left: 0 },
  { id: 'c3', name: 'Physics', left: 5 },
];

let count = 0;

function Person({ name }) {
  count = count + 1;
  return <li>Number {count}: {name}</li>;
}

function MostSeats({ courses }) {
  courses.sort((a, b) => b.left - a.left);
  return <p>Most places: {courses[0].name}</p>;
}

function CourseList({ courses }) {
  return <p>In starting order: {courses.map((course) => course.name).join(', ')}</p>;
}

export default function App() {
  return (
    <main>
      <ul>
        {names.map((name) => <Person key={name} name={name} />)}
      </ul>
      <MostSeats courses={courses} />
      <CourseList courses={courses} />
    </main>
  );
}
```

### Quick checks

1. (Step 1) A component adds 1 to a number outside it every time it's drawn, and uses that as a ticket number. There's no `StrictMode` on the finished site. Is it all right there?
2. (Step 2) While it's being drawn, a component makes an empty array and pushes three things into it. Is that allowed?
3. (Step 3) Does `courses.sort()` change the original array?

### Goals

- Say what a pure component is and why React needs it.
- Find the mistake where something else gets changed while drawing.

### Leave out

Where to put things like fetching data and changing the page title. That comes with `useEffect` later.

### References

<https://react.dev/learn/keeping-components-pure>
<https://react.dev/reference/react/StrictMode>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Before running it, guess what the first list will show. Then look at the page and say why | You've seen numbers 2, 4 and 6 and can say who counted an extra time |
| 2 | Change the list so the number depends only on what's passed in | It shows numbers 1, 2 and 3, and there's no `count` left in the code |
| 3 | "In starting order" should be English, Maths, Physics. Find who mixed it up and fix it | The starting order is right, and "Most places" is still Physics |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down my guess first. Most people guess 1, 2, 3. During development, `StrictMode` in `src/main.jsx` deliberately runs every component one extra time to help you find mistakes. An honest component gives the same answer twice, and a dishonest one gives itself away. From now on, anything printed inside a component appears twice each time, both when the page first opens and when a click makes it run again. Two identical lines in a row count as one run, and Chrome may fold them into one with a 2 beside it. Only something printed in a click function appears once per click.

If I'm stuck: is `count` written inside the component or outside? How much does it add each time? How many times did each person run?

Ask before moving on: If you delete `StrictMode`, is it fixed?

Listen for: You just can't see it any more. When the page updates later and the component runs again, the numbers will be wrong again.

**Step 2**

Pure means that the same props give the same page every time, and nothing elsewhere is changed. The number should come from outside. The second argument of `map` is the index, so add one and pass it to `Person`.

If I'm stuck: who knows which number they are? The list does, not `Person`. Add a `number`. Delete the `count` outside.

Ask before moving on: You make a new array inside the component and `push` things into it. Is that impure?

Listen for: No. You made it yourself during this run and nobody else can see it. Changing something that already existed outside is what isn't allowed.

**Step 3**

Say the goal and let me look for it. `sort` changes the original array. `MostSeats` only wanted a peek at who had the most, and rearranged the list everyone shares. Copy it before sorting, `[...courses].sort(...)`, or use `toSorted`.

If I'm stuck: are both components using the same `courses`? Which runs first, and what does it do to the list? How do you sort without touching the original?

Ask before moving on: Swap the two components round and it looks right when it first opens. Is that fixed?

Listen for: No. When the page updates again, it'll be wrong again. It only happened to draw the good one first.

**Watch for**

Writing `document.title = …` or sending a request directly in the component. Using `Math.random()` or the current time while drawing, so it's different each time. Thinking React's broken because it runs twice, and searching for how to switch that off.

### Quick check answers (for the AI only)

1. No. React may draw it again whenever something above it changes, and then the ticket gets another number.
2. Yes. The array was made in this drawing and nobody else has it. What you leave alone is what was there before you started.
3. Yes, the original gets put in order too. Use `toSorted`, or copy it first with `[...courses].sort()`.

### Explain it back

1. Use a recipe to explain what a pure component is.
2. What does it mean for a component to be pure?

For the AI only: With the same ingredients and the same recipe you get the same dish however often you make it, and you don't go into the neighbour's fridge while you're cooking. Given the same props and state, it always returns the same UI, and it doesn't change anything outside itself while rendering.

### Next

Respond to clicks and typing
