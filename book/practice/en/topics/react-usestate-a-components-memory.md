---
name: useState: a component’s memory
line: The number did go down, and the page still says 3.
need: Responding to a click
time: 30 min
out: Two cards that each remember their own places
where: react-signup
checked: 2026-12-25
---
## Explanation

The hotel pillow is too high. You swap it for the cushion on the armchair, and move the lamp to beside the bed.

You go out and come back, and the room’s been made up. The pillow’s the same old pillow, and the lamp’s on the desk again. Next day you swap them, go out, come back, and it’s all where it was.

On the third day you ring the front desk. Room 417, a lower pillow, please. From then on, however many times they do the room, there’s a low pillow on the bed.

### They start from scratch every time

A component is a function. Every time React draws the page it runs the function from top to bottom, like making up a room, going by the same list each time.

An ordinary variable in that function is the lamp you moved yourself. It’s by the bed for this round. Next time, the first line puts it back on the desk.

If you want something to stay, you have to tell the front desk. In React you make that call with `useState`:

```jsx
import { useState } from 'react';

export default function Room() {
  const [pillow, setPillow] = useState('high pillow');
  console.log('Making up the room with a', pillow);

  return (
    <main>
      <h1>Room 417: {pillow}</h1>
      <button onClick={() => setPillow('low pillow')}>
        Ring the front desk
      </button>
    </main>
  );
}
```

Save it as `src/Room.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Room.jsx`, and change it back when you’ve looked. If you haven’t got the project, the start of the exercise takes you through it.

It opens with “Room 417: high pillow”. Press the button and it’s “Room 417: low pillow”, with no refresh.

### Two things, one to look at and one to change it

`useState` gives you back an array with exactly two things in it, and square brackets take them apart:

- `pillow` is what the front desk has written down now.
- `setPillow` is for ringing them. You tell it the new one, it writes that down, and then it has the room done again.

You choose both names, and people usually pair `something` with `setSomething`. What the front desk has written down is called state.

One phone call, and two things get done. It’s written down, and the room’s done again. If you only change the variable, you get neither. In Step 1 of the exercise the page and the Console each tell a different story, and you’ll be the judge.

### You only said “high pillow” once

Look at the Console again:

```text
Making up the room with a high pillow
Making up the room with a high pillow
Making up the room with a low pillow
Making up the room with a low pillow
```

After the click, the function really did run from the top again, `useState('high pillow')` and all, and yet it got “low pillow”. What’s in the brackets is the arrangement for the day you checked in. It only counts the first time. After that the front desk looks in its own book and ignores it.

Each line’s printed twice, and that’s nothing to worry about. A project made by Vite is wrapped in `StrictMode`, which does the room one extra time during development, to see whether your list stands up to it. Once the site’s live, it’s only once.

### What to tell the front desk

Not everything needs a phone call. Ask two things. Does it change? And when it does, does the page have to change with it?

- Room 417 hasn’t changed since you checked in. An ordinary `const` will do.
- How many letters there are in “low pillow” can be worked out from the pillow. Work it out when you need it, and don’t write it down separately.
- Which tab the user has opened, what they’ve typed in a box, what’s in the basket. Those need writing down.

And it’s only written down in this page. Refresh, and it’s as if you’d checked out and in again. High pillow. To keep it longer, store it in `localStorage` or on a server.

### You can’t get through

| What you see | Most likely |
|---|---|
| You click, the data changes, the page doesn’t | You changed the variable itself and never called `setPillow`. |
| `setPillow is not a function` | You took it apart with curly brackets. `useState` gives an array, so use square ones. |
| `Too many re-renders` | You wrote `onClick={setPillow('low pillow')}`. It rang before anyone clicked. Ringing starts the room again, and starting again rings. |
| `useState is not defined` | `import { useState } from 'react';` is missing from the top. |
| It’s gone after a refresh | It was only ever written down in this page. |

## Topic · useState: a component's memory

### Before we start

1. When a function has finished running, are the variables in it still there?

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
function CourseCard({ name }) {
  let left = 3;

  function signUp() {
    left = left - 1;
    console.log(name, 'places left:', left);
  }

  return (
    <section>
      <h2>{name}</h2>
      <p>Places left: {left}</p>
      <button onClick={signUp}>Sign up</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <CourseCard name="English" />
      <CourseCard name="Maths" />
    </main>
  );
}
```

### Quick checks

1. (Step 1) You change an ordinary variable from 3 to 2. Then something else makes the component run again. What does the page show?
2. (Step 2) You write `const [left] = useState(3)`. What can't you do?
3. (Step 4) Can you write `useState` inside an `if`?

### Goals

- Use `useState` to have a component remember what changes.
- Say which two things an ordinary variable can't do.

### Leave out

Why it's still the old value when you read it straight after a change, and changing it several times in a row. The next two topics cover those.

### References

<https://react.dev/learn/state-a-components-memory>
<https://react.dev/reference/rules/rules-of-hooks>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click "Sign up" on English twice and compare the Console with the page | You can say that the variable changed, and why the page didn't |
| 2 | Change to `useState`, delete the `console.log` in `signUp`, and one click takes a place off the page | English goes from 3 to 2 without a refresh |
| 3 | Click the English card and watch the Maths one. When there are no places, the button can't be pressed | Maths still says 3. English goes down to 0 and won't click any more |
| 4 | On purpose, write another `useState` inside `if (left < 3)`, save, refresh, click once more and read the error. Then change it back | You've seen `Rendered more hooks` and can say where a Hook has to be written |

### Tutor notes and answer key (for the AI only)

**Step 1**

The Console says 1 left and the page says 3 left, and neither of them is lying. An ordinary variable is missing two things. When you change it, React doesn't know it should draw again. And even if it did draw again, the function starts from the top and it's back to 3.

If I'm stuck: when was the 3 on the page worked out? Did the component run again after the click? If it did, what would the first line do?

Ask before moving on: Then what if the variable went outside the component?

Listen for: No. React still doesn't know to draw again, and the two cards would share one number.

**Step 2**

State is a component's memory. Change it and React draws again. In `const [left, setLeft] = useState(3);` the first is the value now and the second is for changing it. The 3 is only used the first time. To change it, call `setLeft(...)` and don't assign to `left` directly. The `console.log` has to go first. Leave it, and the page says 2 while it says 3 left. The next topic explains why.

If I'm stuck: import `useState` from `react`. Replace `let left = 3`. On a click, `setLeft(left - 1)`.

Ask before moving on: The component runs again, and so does `useState(3)`. Why doesn't it go back to 3?

Listen for: React remembers it for this component. After the first time it gives back what it remembered and ignores the 3.

**Step 3**

Guess first whether Maths will change too. Every `<CourseCard />` you put down has a memory of its own, and they've nothing to do with each other.

If I'm stuck: add `disabled` to the button. The condition is `left === 0`. Click each card a few times.

Ask before moving on: You want "places left altogether" at the top of the page. Can you do it now?

Listen for: No, each card is holding its own number. The state has to move up, which comes later.

**Step 4**

Have me do it first and see why it isn't allowed. If the page is empty before I've clicked anything, the places were already below 3, so refresh and click again. A function that starts with `use` is called a Hook. React tells them apart by their order. The first is the places, the second is the note. In an `if`, the order can change. So they're only written at the top of the component, never in an `if`, a loop or a click function.

If I'm stuck: how many `useState`s were there the first time it drew? How many after one click? To use one under a condition, write it first and do the checking further down.

Ask before moving on: Can you write `useState` after an early `return`?

Listen for: No. Sometimes it's reached and sometimes it isn't, so the order still changes.

**Watch for**

Writing `left = left - 1` directly. Leaving out the square brackets, `const left = useState(3)`. Putting everything in state. What doesn't change, or can be worked out from something else, needn't go in.

### Quick check answers (for the AI only)

1. 3. The function starts from the top, and its first line puts it back. Only state is remembered from one run to the next.
2. Change it. The second thing is the function that does that, and you've left it out.
3. No. React tells them apart by the order they're called in, so it has to be the same every time. Put them at the top of the component.

### Explain it back

1. What's the difference between state and props?
2. Why can't I just use a normal variable?

For the AI only: Props are given by someone else, and you only look at them. State is what you remember yourself, and it changes. Changing a normal variable doesn't tell React to render again, and its value is lost on the next render. State does both.

### Next

State is a snapshot
