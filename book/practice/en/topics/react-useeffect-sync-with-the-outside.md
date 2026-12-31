---
name: useEffect: sync with the outside
line: One second’s gone by, and it says you’ve been looking for two.
need: Using useState, and knowing that the render comes before the commit
time: 40 min
out: Three Effects that switch off what they switched on, no more and no less
where: react-signup
checked: 2026-12-25
---
## Explanation

The first morning in the new flat there’s a newspaper on the mat. You never ordered one.

Next day there’s another. On the third day it’s raining, and there it is in a plastic bag.

It was the last tenant. When they moved out they took the sofa, the curtains and the light bulbs, and forgot to make one phone call.

### Things outside the flat

When a component draws its own piece of the page, that’s indoors. Sometimes it has to deal with the outside. It listens to the browser’s keyboard, or joins a chat room, or starts a timer. React has no say out there, so it’s up to you to tell it two things, **how to start when you move in, and how to stop when you move out**.

Both go in `useEffect`:

```jsx
import { useEffect, useState } from 'react';

export default function Flat() {
  const [pressed, setPressed] = useState('nothing yet');

  useEffect(() => {
    function hear(event) {
      console.log('Heard', event.key);
      setPressed(event.key);
    }
    window.addEventListener('keydown', hear);
    return () => {
      window.removeEventListener('keydown', hear);
    };
  }, []);

  return <p>You just pressed: {pressed}</p>;
}
```

Save it as `src/Flat.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, click on the page, press any key, and the words change. Change it back afterwards. If there’s no project, read on. The start of the exercise builds it.

The keyboard doesn’t belong to any one tag. It belongs to the whole `window`, and an `onKeyDown` indoors can’t hear all of it. So you go outside to listen.

`useEffect` takes a function. React draws the page first and calls it afterwards. The function it hands back is how to cancel. It’s called the cleanup function, and React calls it when you move out.

### The phone call nobody made

Take out the three lines `return () => { … };`, save, refresh, and press `a` once more. The Console has:

```text
Heard a
Heard a
```

You pressed once and it heard twice.

During development `StrictMode` has every component move out as soon as it’s moved in, and then move in again. If the cancelling’s been written, you won’t notice a thing. If it hasn’t, there’s an extra newspaper that nobody’s cancelled.

It does this on purpose. On a real page people go somewhere else and come back, and every time they come back there’s one more order, until by the end of the afternoon one key press is heard dozens of times. Better to see it on the mat the first morning than go hunting for it then.

When you’ve tried it, put the three lines back.

### The list at the end

The second thing `useEffect` takes is an array that says what this has to do with.

An empty `[]` says it has nothing to do with anyone. Order it once when you move in and that’s that, which is how it is with the keyboard. But if what you’ve joined is one particular chat room, then when the room number changes you have to leave the old one and join the new one, so the room number has to be on the list.

The list isn’t “when I’d like it to run”. It’s “what’s used inside”. Anything in the component that changes, if you’ve used it, write it down. React has an official lint rule for this called `exhaustive-deps`, and it tells you if you leave one out. If your project has it installed, listen to it. It’s nearly always right.

If you think it runs too often, don’t go crossing things off the list. See first whether there are two unrelated jobs in there, and split them.

### First ask whether there’s anyone outside

Before you write a `useEffect`, be able to say who’s out there. The keyboard, a timer, the title on the browser tab, a map somebody else wrote, a server. They all count.

If you can’t say, and all you’ve got in your hands is your own props and state, you don’t need it. The next topic is all about phone calls like that.

### Odd things on the list

| What you see | Most likely |
|---|---|
| Inside, it always reads the very first value | It’s missing from the list, and this function’s still holding the photo from the day you moved in. |
| It never stops running | It changes something, and that something is on its own list. |
| `useEffect must not return anything besides a function` | You wrote `useEffect(async () => …)`. Write a separate `async` function inside and call it. |

## Topic · useEffect: sync with the outside

### Before we start

1. Opening a chat room connects you. What has to happen when you leave? What if you forget?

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

function connect(courseName) {
  console.log('Connected to', courseName);
  return () => console.log('Disconnected from', courseName);
}

function Clock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    setInterval(() => setSeconds((now) => now + 1), 1000);
  }, []);

  return <p>Seconds you've been looking: {seconds}</p>;
}

export default function App() {
  const [left, setLeft] = useState(3);
  const [course, setCourse] = useState('English');

  return (
    <main>
      <h1>{course}, places left: {left}</h1>
      <button onClick={() => setLeft(left - 1)}>Sign up</button>
      <button onClick={() => setCourse('English')}>English</button>
      <button onClick={() => setCourse('Maths')}>Maths</button>
      <Clock />
    </main>
  );
}
```

### Quick checks

1. (Step 1) You want a name shown in capitals. Does that need an Effect?
2. (Step 2) `StrictMode` is on, and the Effect that starts the timer returns nothing. Why does it move twice a second?
3. (Step 3) The course is the only thing on the list, and you press a button that changes something else. Does it disconnect and connect again?

### Goals

- Say when an Effect runs and when it cleans up.
- Write an Effect that tidies up after itself.

### Leave out

Fetching data with an Effect, which has its own topic later. `useLayoutEffect` and `useEffectEvent`.

### References

<https://react.dev/learn/synchronizing-with-effects>
<https://react.dev/learn/lifecycle-of-reactive-effects>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make the title on the browser tab follow along: "English, places left: 3" | One sign-up and the tab says 2. It changes with the course too |
| 2 | Watch "Seconds you've been looking", find out why it runs fast, fix it, and refresh the page | Before, it moved twice a second. Fixed and refreshed, it's once a second, and you can say what the cleanup function did |
| 3 | Connect to news about places with `connect(course)`. Refresh the page and clear the Console, guess what changing to Maths will print, then click | It disconnects from English first, then connects to Maths. Signing up doesn't print a single extra line |

### Tutor notes and answer key (for the AI only)

**Step 1**

The title on the tab isn't React's job. When something outside has to follow the state, use an Effect: `useEffect(() => { … }, [what's used]);`. React runs it after the page has been changed. The list at the end is called the dependencies. If one thing on it changes, it runs again.

If I'm stuck: to change the title, `document.title = …`. Which two changing things does it use? Write both on the list.

Ask before moving on: What's the difference between writing no list and writing an empty `[]`?

Listen for: With none, it runs after every drawing. With an empty one, it runs once, when the component first appears.

**Step 2**

Have me count first and then look for the reason. During development `StrictMode` takes it round an extra time on purpose: run, clean up, run again. There was no cleanup, so two timers were left. To write one, `return` a function in the Effect that switches off what was just switched on.

If I'm stuck: how many timers were started, and how many stopped? Keep the number: `const id = setInterval(…)`. Then `return () => clearInterval(id);`. If it's still fast once it's fixed, refresh the page. The timers that were never stopped go on until you do.

Ask before moving on: Taking out `StrictMode` would make it look right too. Why not do that?

Listen for: The mistake's still there. On a real page, leave and come back and there's another one, only you wouldn't see it at the time.

**Step 3**

Have me write down the lines I expect before I click. When a dependency changes, React cleans up with the old value first and then runs with the new one. `connect` gives you back a function that disconnects, so call it when cleaning up.

If I'm stuck: what does this Effect use? Only `course`. When the page first opens you'll see it connect, disconnect and connect again. Think back to Step 2. Write the title and the connection as two Effects.

Ask before moving on: Why not write it together with the one that changes the title?

Listen for: Together, every sign-up changes `left`, and it would disconnect and connect again. One Effect does one job.

**Watch for**

Leaving one out of the dependencies, so it goes on using the old value. `npm run lint` warns you. Find out why first and then fix it, and don't just switch the warning off. Treating an Effect as "what to do after a click". What comes from a click goes in the click. Changing state in an Effect that has the same state in its dependencies, so it goes round and round.

### Quick check answers (for the AI only)

1. No, there's nobody outside. Work it out while drawing, with `name.toUpperCase()`. An Effect is for keeping something outside React in step.
2. During development it's put in, taken out and put in again. Nobody stopped the first timer, so there are two.
3. No. The component's drawn again, but nothing on the list has changed, so the Effect's left alone.

### Explain it back

1. Use the lights in a hotel room to explain running and cleaning up.
2. What is the cleanup function in useEffect for?

For the AI only: Light on when you go in, light off when you leave. When you change rooms, you switch off the old one first and then switch on the new one. It undoes what the effect did, like stopping a timer or closing a connection. React runs it before the effect runs again and when the component is removed.

### Next

When you don't need useEffect
