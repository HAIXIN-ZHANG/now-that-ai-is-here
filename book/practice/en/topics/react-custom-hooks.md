---
name: Custom Hooks
line: The same dozen lines, once in each of two components.
need: Using useState and useEffect
time: 35 min
out: Two Hooks of your own, and components less than half as long
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a kind of knot that comes undone with one pull.

Somebody showed you when you were small. Round once, leave an ear, round again, through, and pull tight. Since then you’ve tied your shoes with it, and rubbish bags, and once a curtain. The string’s different every time. What your hands do has never changed.

Whoever taught you didn’t give you a piece of string.

### Take the way of doing it out by itself

After you’ve written a few components you find that parts of them look alike. It isn’t the page that’s alike, it’s the few lines inside that remember something and change it.

If the page is the same, make a component. If the way of doing it is the same, make a Hook of your own:

```jsx
import { useState } from 'react';

function useKnot() {
  const [loops, setLoops] = useState(0);
  const tie = () => setLoops((n) => n + 1);
  const untie = () => setLoops(0);

  let look = 'undone';
  if (loops === 1) look = 'tied in a bow';
  if (loops > 1) look = 'in a tight knot';

  return { look, tie, untie };
}

function Shoe() {
  const { look, tie, untie } = useKnot();
  return (
    <p>
      Shoelace: {look}
      <button onClick={tie}>Tie it</button>
      <button onClick={untie}>Take the shoe off</button>
    </p>
  );
}

function RubbishBag() {
  const { look, tie } = useKnot();
  return <button onClick={tie}>Rubbish bag: {look}</button>;
}

export default function Hallway() {
  return (
    <main>
      <Shoe />
      <RubbishBag />
    </main>
  );
}
```

Save it as `src/Hallway.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Hallway.jsx`, and change it back afterwards. If you’ve never built the project, it’s at the start of the exercise.

`useKnot` is an ordinary function, and it isn’t registered anywhere. There’s only one special thing about it. It calls `useState` inside.

The shoe and the rubbish bag look nothing like each other. One has two buttons and the other is a button. And neither of them had to write out “once is a bow, twice is a knot” for itself. If one day it should take three to make a knot, you change one line.

### Everybody still has their own string

You’ve tied the lace twice and it’s in a tight knot, and the rubbish bag’s still undone.

Every time `useKnot()` is called, the `useState` in it asks for a new memory. What they share is the way of doing it. What each remembers is its own. If you really want both to see the same number, that’s the thing from earlier, where you move the state up.

### What it hands back is up to you

`useState` hands back an array because there are only two things, and whoever uses it can name them. When there are more, hand back an object, like the one above. You take the ones you use, and the rubbish bag didn’t take `untie`.

It’s best if what you hand back doesn’t need any knowledge of the inside. What `Shoe` sees is “how the lace is now, how to tie it, how to undo it”. It doesn’t know that underneath there’s a count of loops. Give it a `setLoops`, and it has to work out first how many loops mean what.

### Why it has to be called use

The name isn’t decoration. Hooks have two rules. They’re only called in components or in other Hooks, and they’re written at the top, not in an `if`, a loop or a click function. React tells which memory is whose by the order they’re called in. If the order’s muddled, it takes the wrong one.

Starting with `use` tells whoever reads the code, and the tools that check it, that there are Hooks in here and those two rules apply.

### Taking out the wrong thing

When two places look alike, stop first and see whether they’re really the same thing or it’s only chance. If it’s chance and you force them together, then one day you change the shoelace and the rubbish bag falls open.

There’s another kind, `useHallway()`, with everything to do with the hallway stuffed into it and a dozen things handed back. That isn’t a way of doing something. It’s just another cupboard to put the junk in.

If you’ve moved it and `Invalid hook call` turns up, go and see whether something starting with `use` is being called in a click function or outside a component.

## Topic · Custom Hooks

### Before we start

1. Two components need the same logic and look completely different. What do you do?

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
import { useEffect, useState } from 'react';

function StatusBar() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return <p>{online ? 'Connected' : 'Offline'}</p>;
}

function SignUpButton() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return <button disabled={!online}>{online ? 'Sign up' : 'Waiting for the network'}</button>;
}

function NoteBox({ label }) {
  const [text, setText] = useState('');

  return (
    <label>
      {label} <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export default function App() {
  return (
    <main>
      <StatusBar />
      <SignUpButton />
      <p><NoteBox label="Name" /></p>
      <p><NoteBox label="Note" /></p>
    </main>
  );
}
```

To see what it's like offline, go to Network in the developer tools and change No throttling to Offline. Change it back afterwards.

### Quick checks

1. (Step 1) A function has `useState` in it, and you call it `getKnot`. What's the harm?
2. (Step 2) One component calls `useKnot()` twice, once for each shoe. Is there one count or two?
3. (Step 3) What sort of function shouldn't be named like a Hook?

### Goals

- Move repeated state logic into a function that starts with `use`.
- Say that what a Hook shares is the way of doing it, not the data.

### Leave out

Hooks published for other people, and `useSyncExternalStore`.

### References

<https://react.dev/learn/reusing-logic-with-custom-hooks>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find what's repeated in the two components and move it into `useOnline()` | There's only one copy of the code that listens for the network. Switch to Offline and both places change |
| 2 | Write a `useSavedText(key)` so the name and the note are still there after a refresh | Write "Lin" as the name, refresh, and it's still there. The note's still empty, and the two haven't got mixed up |
| 3 | Look at the three functions in Step 3 below. Which should be named like a Hook and which shouldn't? | All three have an answer, and you can say how to tell |

### Tutor notes and answer key (for the AI only)

**Step 1**

A component lets you reuse a piece of the page. This time what's being reused is "how to know whether there's a network". A custom Hook is an ordinary function that uses other Hooks inside, with a name that starts with `use` and a capital. It returns what the components need, and here that's `online`.

If I'm stuck: which lines are exactly the same on both sides? Move them as they are into `function useOnline()`. End with `return online;`, and in the component write `const online = useOnline();`.

Ask before moving on: Does it run if the name doesn't start with `use`?

Listen for: It runs, but the tools that check the code don't recognise it, and won't warn you when it's written in an `if`.

**Step 2**

Say first how you'd like to use it: `const [text, setText] = useSavedText('signup-name');`, much like `useState`. It reads `localStorage` once at the start, and when it changes, both get written. Write the reading as a function, `useState(() => localStorage.getItem(key) ?? '')`, so it's only read the first time.

If I'm stuck: write a `save(next)` that changes the state first and then stores it. Return `[text, save]`. Each text box is stored under a different name. Give `NoteBox` one more prop, such as `saveAs="signup-name"`, and write `useSavedText(saveAs)`. The prop can't be called `key`. React keeps that one for itself, and the component never receives it.

Ask before moving on: The name and the note use the same Hook. Why don't their words get mixed up?

Listen for: Each time a Hook is called there's a separate state. If you gave them the same name to be stored under, they'd both read the same one after a refresh.

Add this: anyone who opens it on this computer can see it, so don't store passwords or ID numbers.

**Step 3**

Have me look at these: `getLeft(course)`, which returns the places minus those signed up. `getTimer()`, which uses `useState` and `useEffect` inside. `useFormatDate(date)`, which only turns a date into text.

Let me sort them first. If it uses Hooks inside, it should be named `use…`. If it doesn't, give it an ordinary name. An ordinary function can be called anywhere, but a Hook can only be written at the top of a component or another Hook.

If I'm stuck: look at what each one uses, one by one. How many of the names are misleading? Rename them.

Ask before moving on: Some logic is only used once, in one component. Should it move out?

Listen for: There's no hurry. Move it when it stops you seeing what the component does, or when a second place needs it.

**Watch for**

Using a custom Hook to share data. That needs lifting state up, or Context. Making a `useEverything` that returns a dozen things. Wrapping a single line of `useState`, which is one more turn in the road and saves nothing.

### Quick check answers (for the AI only)

1. Nobody can tell from the name that the two rules apply, so sooner or later someone calls it in an `if`. It should be `use` and then a capital letter, `useKnot`.
2. Two. Every call gets a memory of its own, even in the same component.
3. One with no other Hook in it, for example one that only works out a price. With an ordinary name, it can be called anywhere.

### Explain it back

1. Use a recipe and a dish to explain the difference between sharing a way of doing it and sharing data.
2. What is a custom hook?

For the AI only: Two families use the same recipe and each cooks its own dish. You eat yours up and mine's still there. It's a function that starts with use and calls other hooks. It lets components share stateful logic, but each call has its own state.

### Next

useReducer: when state gets complicated
