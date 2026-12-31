---
name: What really happens in a render
line: One place fewer. How many spots on the page did React touch?
need: Using useState and the Console
time: 30 min
out: A timeline from the click to the change on the page
where: react-signup
checked: 2026-12-25
---
## Explanation

The trousers are three centimetres too long, so you take them to be altered.

The tailor doesn’t make you a new pair. You put them on, he runs the tape down the leg, draws a line in chalk, compares it with where the hem is now, and snip, off comes the extra. The pockets, the waistband and the zip, he never lays a hand on.

When one number changes on a page, React goes through the same steps.

### Somebody asks, it’s measured, and only then the scissors

1. **Somebody asks.** That’s the trigger. Opening the page for the first time counts as one, and so does every later call to a `setSomething`.
2. **It’s measured.** That’s the render. React calls your component functions and gets back “what it should look like”.
3. **Out come the scissors.** That’s the commit. The old and the new are compared, and only what’s different on the page gets changed.

The second one is easy to get wrong. “Render” sounds like painting something on the screen. When React says it, it’s only **working things out**. The page hasn’t been touched yet, and the scissors are still on the table.

When all the cutting’s done, the browser paints the result on the screen, and that’s its own affair.

### Compare first, then cut

What comes out of “measuring” is ordinary data, so it isn’t hard to compare. Here’s the smallest version. Save it as `tailor.mjs` and type `node tailor.mjs`:

```js
function measure(length) {
  return { waist: 78, pockets: 'slanted', length };
}

const before = measure(105);
const after = measure(102);

for (const part of Object.keys(after)) {
  if (after[part] === before[part]) continue;
  console.log('Cut', part, before[part], '→', after[part]);
}
```

It prints:

```text
Cut length 105 → 102
```

Three things were measured and one was cut. What React compares is a whole tree of tags, and there’s a lot more care in it, but that’s the idea.

### See it on a real page

```jsx
import { useState } from 'react';

export default function Trousers() {
  const [length, setLength] = useState(105);
  console.log('Measured, length', length);

  function cut() {
    setLength(length - 1);
    const shown = document.querySelector('p').textContent;
    console.log('Right now the page says', shown);
  }

  return (
    <main>
      <h1>A pair of trousers</h1>
      <p>Length {length}</p>
      <button onClick={cut}>Take off a centimetre</button>
    </main>
  );
}
```

Save it as `src/Trousers.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Trousers.jsx`, and change it back afterwards. If you haven’t got the project yet, the start of the exercise builds it.

Click once, and three new lines appear in the Console:

```text
Right now the page says Length 105
Measured, length 104
Measured, length 104
```

Look at the first one. `setLength` has already been called, and the page still says 105. All it did was ask. The tailor waits for you to finish talking before he starts measuring.

The next two are the measuring. During development `StrictMode` measures an extra time on purpose, to see whether the two agree. Count it as once.

Now open Inspect, keep your eye on the `<p>` and click. Only the number in it flickers. The heading didn’t move and neither did the button. If you’d selected a few letters in the heading, they’re still selected.

### A lot of measuring isn’t a lot of cutting

When people are new to this and see their component running again and again, they start to worry that the page is being redrawn again and again. Measure ten times, get the same answer every time, and the scissors never move.

So who else gets measured along with it? These trousers are only one component, so you can’t tell. There are two cards in the exercise. Touch one, and have a guess about the other.

### Which step went wrong

| What you see | Which step to look at |
|---|---|
| You click and it doesn’t even print “Measured” | Nobody asked. See whether the `setSomething` was really called. |
| It measured, and the page didn’t change | It came out the same as last time. See whether the `return` uses that state at all. |
| You read the page straight after a click and get the old one | It hasn’t been cut yet. Anything that has to wait until it’s drawn goes in an Effect. |
| It never stops measuring from the moment it opens, until there’s an error | It asked again while it was measuring. There’s a `setSomething` inside the component and outside any click function. |

## Topic · What really happens in a render

### Before we start

1. When you hear "re-render", do you think the whole page is redrawn, or only a bit of it?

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

function CourseCard({ name, left }) {
  console.log('Working out card:', name);
  return (
    <section>
      <h2>{name}</h2>
      <p>Places left: {left}</p>
      <input placeholder="Note" />
    </section>
  );
}

export default function App() {
  const [left, setLeft] = useState(3);
  console.log('Working out App');

  return (
    <main>
      <button onClick={() => setLeft(left - 1)}>Sign up for English</button>
      <button onClick={() => setLeft(3)}>Back to 3 places</button>
      <CourseCard name="English" left={left} />
      <CourseCard name="Maths" left={5} />
    </main>
  );
}
```

During development, anything printed inside a component appears twice each time, both when the page first opens and when a click makes it work things out again. That's normal. `StrictMode` in `src/main.jsx` works it out an extra time on purpose, to help you find mistakes. When you count, two identical lines in a row are one. Chrome may fold them into one line with a 2 beside it. Only something printed in a click function appears once per click.

### Quick checks

1. (Step 1) You click to sign up for English. Is the Maths card worked out again?
2. (Step 2) A card has a picture, a name and a number. It's been worked out again, and only the number's different. What does React touch on the page?
3. (Step 3) What happens if you set the state to the value it already has?

### Goals

- Say in what order the trigger, the render and the commit come.
- Tell "the component was worked out again" from "the page really changed".

### Leave out

How to work things out less often. That's the last topic in this set.

### References

<https://react.dev/learn/render-and-commit>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Clear the Console. Guess which lines one click on "Sign up for English" will print and in what order, then click | You wrote your guess down. You've seen `App` and both cards worked out, each line twice, which counts as once |
| 2 | Write something in the note on the English card, keep hold of the heading in the Console, sign up again, and see whether they're still there | The note's still there and the heading is the very same one. You can say where the page really changed |
| 3 | With 3 places, press "Back to 3 places" and see what's printed. Then draw a timeline from the click to the change on the page | The cards weren't worked out again. The timeline has a trigger, a render and a commit |

### Tutor notes and answer key (for the AI only)

**Step 1**

Most people guess that only the English card gets worked out. It starts with whichever component's state changed, and then everything below it. `left` is in `App`, so all of it was worked out. This step is called the render, and it's just calling your functions.

If I'm stuck: whose state is `left`? Who draws the Maths card? Its props didn't change, so was it worked out or not?

Ask before moving on: If you put `left` back inside `CourseCard` and click, what gets worked out?

Listen for: Only that one card.

**Step 2**

Have me write the note, then run `const title = document.querySelector('h2')` in the Console, click to sign up, and run `title === document.querySelector('h2')`. When the working out is done, React compares the new with the last one and changes only what's different. That's the commit. Here it only changed that one number. The heading and the text box weren't touched.

If I'm stuck: the answer's `true`. What does that tell you? If the whole page were redrawn, would the note still be there? Open the Elements panel, click again, and see which characters change. The line with the text box may flicker too. That's React checking it in passing, and what's in it hasn't changed.

Ask before moving on: So was all that working out for nothing?

Listen for: Without it you can't know whether anything changed. Working things out is usually quick. Changing the page is what costs.

**Step 3**

Have me check that it says 3 places first, then press "Back to 3 places". If the value's the same as before, React goes no further. Sometimes it works `App` itself out once more to make sure, but it doesn't go on to the cards below, and the page isn't changed.

If I'm stuck: is there a "Working out card"? What was the trigger? The `setLeft` in the click. The timeline goes click → `setLeft` → work out `App` and the cards → compare → change that number → the browser paints it.

Ask before moving on: The very first time, when the page has just opened, what triggers it?

Listen for: The `render(...)` in `main.jsx`. That time there's nothing old to compare with, so all of it goes on.

**Watch for**

Hearing "re-render", thinking "slow", and rushing off to optimise. Thinking a component isn't worked out again if its props haven't changed. By default it is. Taking the double printing for a mistake. It's `StrictMode`.

### Quick check answers (for the AI only)

1. Yes. The state is in `App`, which is above both cards, and everything below it gets worked out along with it.
2. Only the number. The whole card was worked out, but nothing's changed on the page where it came out the same.
3. Nothing on the page changes. React sees it's the same and doesn't carry on to the components below.

### Explain it back

1. Use a restaurant to explain the trigger, the render and the commit.
2. Does a re-render mean the whole page is redrawn?

For the AI only: The customer orders, the kitchen cooks what's on the order, the waiter brings it to the table. And when bringing it, they only swap the plate that's changed. No. React calls the components again and compares the result. Then it only changes the parts of the page that are different.

### Next

Controlled forms
