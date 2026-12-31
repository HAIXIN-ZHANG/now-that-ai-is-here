---
name: useRef and the DOM
line: The countdown’s started, and “Stop” does nothing.
need: Using useState, and responding to a click
time: 30 min
out: A page that jumps to the text box by itself, and that you can stop
where: react-signup
checked: 2026-12-25
---
## Explanation

What’s in your coat pocket?

A key. A parking ticket, crumpled. Half a packet of tissues. You go out, come in, sit down, stand up, and they’re there all the time. Nobody can see them, and you don’t make an announcement to the room every time you feel in your pocket.

React’s components have pockets too. They’re called refs.

### Put it in, and there’s nobody to tell

```jsx
import { useRef, useState } from 'react';

export default function Coat() {
  const coins = useRef(0);
  const [shown, setShown] = useState(0);

  return (
    <main>
      <p>On the table: {shown}</p>
      <button onClick={() => { coins.current += 1; }}>
        Put a coin in your pocket
      </button>
      <button onClick={() => setShown(coins.current)}>
        Turn it out and count
      </button>
    </main>
  );
}
```

`useRef(0)` hands you a little box with one compartment in it, called `current`.

Press “Put a coin in your pocket” three times and the page still says 0. Nothing stirs. Then press “Turn it out and count” and it’s 3. The three were in the pocket all along, only nobody knew.

Save it as `src/Coat.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Coat.jsx`, and change it back afterwards. If you’ve never built the project, the start of the exercise does.

It’s clearer with them side by side:

| | Still there after the page is drawn again? | Does changing it change the page? |
|---|---|---|
| Ordinary variable | No, it starts again | No |
| State | Yes | Yes |
| Ref | Yes | No |

If it’s for people to look at, put it in state. If you only need it to get things done, it goes in your pocket.

### A key in the pocket

What it holds most often is a real element on the page.

Normally you only say what the page should look like and React does the handling, so you never touch the real tags. But some things can’t be said as a look, and you have to go and find the element itself. Put the cursor in a box, scroll to a line, play a sound, open a dialog.

```jsx
import { useRef } from 'react';

export default function Door() {
  const box = useRef(null);

  return (
    <main>
      <button onClick={() => box.current.showModal()}>
        Go through your pockets
      </button>
      <dialog ref={box}>
        <p>A key, a parking ticket, half a packet of tissues</p>
        <button onClick={() => box.current.close()}>
          Put them back
        </button>
      </dialog>
    </main>
  );
}
```

`<dialog>` is a dialog that comes with the browser. `showModal()` is something it can do itself, and you have to ask it in person.

`ref={box}` means: once it’s drawn, put this element in the compartment of `box`. When it’s taken away, React empties the compartment again. By the time you press the button, `box.current` is the real `<dialog>`. Save this one as `Pocket.jsx` and run it the same way.

### When to put your hand in

React only puts the element in the pocket after the page has been drawn. If you reach in from a click function, it was drawn long ago and it’s sure to be there. If you reach in any earlier, while the component’s still being drawn, what will you feel? Step 1 of the exercise asks.

Once you’ve got the real element there’s a lot you can do with it. Hold back a little. Asking it to focus, scroll or play is fine. Don’t use it to change the words or take out the tags inside, because that patch is React’s job. When two people try to move the same table, sooner or later somebody drops it.

What about a text box inside a component you wrote yourself? How does the outside get hold of it? Somebody has to pass the key in, and that’s Step 2 of the exercise.

### There’s nothing in it

You’ll meet this sentence sooner or later: `Cannot read properties of null (reading 'showModal')`. It says there’s nothing in `current`.

See first whether the tag has `ref={box}` on it. If you forgot, nobody’s putting anything in the pocket. If it’s there, look at when you reached in and whether that element had been drawn at the time. Something after an `&&` that doesn’t hold just now hasn’t been drawn either.

There’s one that looks very like it, `box.showModal is not a function`. This time there is something in the pocket, but you were talking to the pocket and not the key inside it. The `.current` is missing.

## Topic · useRef and the DOM

### Before we start

1. In plain JavaScript, how do you make the cursor jump into a text box?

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

function TextBox({ label }) {
  return (
    <label>
      {label} <input />
    </label>
  );
}

export default function App() {
  const [seconds, setSeconds] = useState(10);

  function start() {
    setInterval(() => setSeconds((now) => now - 1), 1000);
  }

  function stop() {}

  return (
    <main>
      <p><label>Name <input /></label></p>
      <p><TextBox label="Phone" /></p>
      <button>Go to name</button>
      <button>Go to phone</button>
      <h2>Holding your place for {seconds} seconds</h2>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) `box` is a ref on a text box. What do you write in a click function to put the cursor in it?
2. (Step 2) The text box is inside a component you wrote. How does the outside get hold of it?
3. (Step 3) Does the timer's number go in state or in a ref?

### Goals

- Use a ref to put the cursor in a text box.
- Tell what belongs in state from what belongs in a ref.

### Leave out

Drawing your own charts, connecting other UI libraries, and `useImperativeHandle`.

### References

<https://react.dev/learn/manipulating-the-dom-with-refs>
<https://react.dev/learn/referencing-values-with-refs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press "Go to name" and the cursor jumps into the name box | Start typing straight after pressing it and the letters go in the name box |
| 2 | Press "Go to phone" and the cursor jumps into the box inside `TextBox` | You can type straight into the phone box too |
| 3 | Press "Start" twice and watch how it runs. Then make "Stop" work, with only one countdown however many times you press Start. Refresh the page once it's fixed and try again | Before, it jumped twice a second. Fixed and refreshed, it's once a second even after two presses, and it stops when you press Stop |

### Tutor notes and answer key (for the AI only)

**Step 1**

Normally you only say what the page should look like and never touch the real elements. But "put the cursor there" isn't a look, so you have to go and ask it. Write `const nameRef = useRef(null);` and on the text box `<input ref={nameRef} />`. Once it's drawn, `nameRef.current` is the real text box.

If I'm stuck: import `useRef` from `react`. Use it in the button's click. `nameRef.current.focus()`.

Ask before moving on: What if you write `nameRef.current.focus()` straight in the component and not in a click?

Listen for: The first time it's worked out there's no text box yet. `current` is `null` and there's an error. Refs aren't read or changed while drawing.

**Step 2**

Have me write `<TextBox ref={phoneRef} />` the same way first and see whether it works. `TextBox` was given a prop called `ref` and didn't pass it on. Have it take `ref` and write it on the `<input>` inside.

If I'm stuck: add `ref` to the arguments. Write `<input ref={ref} />`. On the outside you use it as in Step 1.

Ask before moving on: There's a `forwardRef` in older code. What's it for?

Listen for: Before React 19, `ref` couldn't be passed like an ordinary prop, and you wrapped the component in this. New code doesn't need it, but know it when you see it.

**Step 3**

Have me press "Start" twice first and count how many times it jumps in a second. `setInterval` gives you back a number, and you need it to stop the timer. The number has to survive from one drawing to the next, but it isn't shown on the page and changing it shouldn't draw anything again, so it goes in a ref: `timerRef.current = setInterval(…)`.

If I'm stuck: to stop, `clearInterval(timerRef.current)`. Before starting, stop the last one. Would an ordinary variable do? Is it still there after the component's worked out again?

Ask before moving on: Could `seconds` go in a ref as well?

Listen for: No, it has to show on the page. Changing a ref doesn't change the page.

Add this: if this page might be closed, the timer has to stop with it. The next topic covers that.

**Watch for**

Forgetting `.current`. Using a ref to change text that React looks after. At the next drawing it's covered over again, or there's an error. Using `document.querySelector` for everything. When the page has two of the same component, it finds the wrong one.

### Quick check answers (for the AI only)

1. `box.current.focus()`. `box` is only the pocket. The real text box is in `current`.
2. The component takes `ref` as a prop and puts it on the text box inside. The outside makes it with `useRef` and hands it in.
3. In a ref. Nobody looks at it, and it only has to be there when you want to stop the timer.

### Explain it back

1. State and refs can both remember things. How do you choose?
2. When would you use a ref instead of state?

For the AI only: If the page has to change when it changes, state. If you're only remembering it for yourself, or you need the real element, a ref. When I need to remember something that doesn't affect what's on screen, like a timer ID, or when I need the real DOM element, like for focus.

### Next

useEffect: sync with the outside
