---
name: Re-renders, memo and React Compiler
line: You’re only writing a note, and a list of two hundred people gets worked out along with it.
need: Knowing that the render comes before the commit, and passing functions as props
time: 40 min
out: Three ways to cure the same sluggish page, and your own choice between them
where: react-signup
checked: 2026-12-25
---
## Explanation

Somebody coughs on the third floor.

The light on the first floor comes on, then the second, and so on up to the sixth. They’re the sort that come on at a sound, and they’re far too keen. The person on the third floor gets out their keys, opens the door and goes in. The whole block stays lit a while longer, then goes dark one floor at a time.

The building manager says there’s nothing wrong with the lights.

### One cough, and everything below lights up

In React, when a component’s state changes it runs again, and by default all the components it draws run along with it, whether anything of theirs has changed or not.

There’s nothing wrong with that either. Running once is mostly very quick, and what hasn’t changed on the page isn’t touched. Most of the time, if the lights come on, let them.

When somebody really does complain that every key press makes the page pause, that’s the time to look at which floors needn’t light up.

### See where the person coughing is standing

```jsx
import { useState } from 'react';

function Floor({ n }) {
  console.log(`Floor ${n} lit up`);
  return <p>Floor {n}</p>;
}

function Stairs({ children }) {
  const [coughs, setCoughs] = useState(0);
  return (
    <section>
      <button onClick={() => setCoughs(coughs + 1)}>
        Coughs: {coughs}
      </button>
      <Floor n={3} />
      {children}
    </section>
  );
}

export default function Block() {
  return (
    <Stairs>
      <Floor n={5} />
      <Floor n={6} />
    </Stairs>
  );
}
```

Save it as `src/Block.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Block.jsx`, clear the Console and cough once. Change it back afterwards.

There’s only “Floor 3 lit up”, printed twice as usual during development. Nothing stirs on five and six.

On the page, all three `Floor`s are inside `Stairs`. The difference is who wrote them. `Stairs` wrote floor 3 itself, so when it runs again it writes it out again. Floors 5 and 6 were written by `Block` and handed in. `Block` hasn’t run again, so what’s handed in is the same two as before. React takes one look, sees they’re exactly the same ones, and goes no further.

So when something’s slow, the first thing to do isn’t to look for a tool. See whether the state’s been put too high up. In Step 2 of the exercise, moving it is all the cure you need.

### A note on the door

Sometimes it can’t be moved. Then you stick a note on the door, “If it’s not about me, don’t call me.” That’s `memo`. Wrap a component in it, and when the one above runs again, React first compares these props with the last ones. If every one of them is the same, it doesn’t call.

The trouble’s in the word “same”. It asks whether it’s **the very same one**, not whether it looks alike. Save this as `same.mjs` and type `node same.mjs`:

```js
const floor = () => ({
  n: 6,
  lamp: { color: 'yellow' },
});

const last = floor();
const now = floor();
for (const name of Object.keys(now)) {
  console.log(name, Object.is(last[name], now[name]));
}
```

It prints:

```text
n true
lamp false
```

Both times it was written the same to the letter. The numbers count as the same. The lamp doesn’t, because every run makes a new one.

If even one like that gets in among the props, the note might as well not be there, and you’ve spent the time comparing as well. Apart from the lamp, what else is made new on every run? Step 3 of the exercise has you run into it, and shows you how to keep hold of it.

### Let the machine stick them up

One note leads to three more, and if you miss one it was all for nothing. It’s a tiresome job for a person.

React Compiler is a tool from the React team. It reads your code when the project’s built and keeps what hasn’t changed for next time, so it’s as if every note that was needed had been stuck up for you. In a new project that uses it, you’ll write far fewer `memo`s, `useCallback`s and `useMemo`s by hand.

What it relies on is that your components are honest. The same things in, the same page out, and nothing outside gets changed while drawing. If one isn’t, it may skip it and leave it alone.

### Before you touch anything

- Measure first, and make sure which layer is slow. That’s what the Profiler in the last topic is for.
- Move the state first, then try `children`, and only if that won’t do, stick up a note.
- `memo` is only for speed. If the page goes wrong without it, there’s something the matter somewhere else, and it happened to be covering it up.
- If the note doesn’t work, take out the props from this time and last time and compare them one by one.

## Topic · Re-renders, memo and React Compiler

### Before we start

1. Have you ever used a web page where the typing couldn't keep up with your fingers? What do you think was slow?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this. Each person deliberately takes an extra millisecond, so that you can feel it's slow:

```jsx
import { useState } from 'react';

const people = Array.from({ length: 200 }, (_, index) => `Person ${index + 1}`);

function Person({ name }) {
  const end = performance.now() + 1;
  while (performance.now() < end);
  return <li>{name}</li>;
}

function PeopleList({ people, onPick }) {
  console.log('Worked out the list');
  return (
    <ul onClick={onPick}>
      {people.map((name) => <Person key={name} name={name} />)}
    </ul>
  );
}

export default function App() {
  const [note, setNote] = useState('');

  return (
    <main>
      <h1>Course sign-up</h1>
      <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Note" />
      <PeopleList people={people} />
    </main>
  );
}
```

During development, anything printed inside a component appears twice each time, both when the page first opens and when a click makes it work things out again. That's normal. `StrictMode` in `src/main.jsx` works it out an extra time on purpose, to help you find mistakes. When you count, two identical lines in a row are one. Chrome may fold them into one line with a 2 beside it. Only something printed in a click function appears once per click.

### Quick checks

1. (Step 1) A component halfway down the page changes its state. Does the one above it get worked out again?
2. (Step 2) The state has to stay where it is, and the list is written in that same component. What can you still do without a new tool?
3. (Step 3) It's wrapped in `memo` and still gets worked out again. What's the most likely reason?

### Goals

- Measure before you touch anything, and try the simplest way first.
- Say what `memo` compares, and what React Compiler does for you.

### Leave out

Drawing only the visible part of a list thousands of lines long, `useTransition` and `useDeferredValue`.

### References

<https://react.dev/reference/react/memo>
<https://react.dev/learn/react-compiler/introduction>
<https://react.dev/learn/react-compiler/installation>
<https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Type a few letters in a row in the note and see how many more "Worked out the list" lines are in the Console | You felt it stick. You can say why the list is worked out when you type a letter |
| 2 | No new tools: move the note and its state into a small component of its own | Type again and there isn't one "Worked out the list", and it doesn't stick any more |
| 3 | Go back to the starting code and use `memo`. Then pass an `onPick` function to the list, see what's gone wrong with it now, and fix it | You've seen `memo` stop working and can say why. Once it's fixed, typing gives no new "Worked out the list" |
| 4 | Install React Compiler by following the official page, take out `memo` and `useCallback`, and try again. If you can't install it, just read the settings and understand them | You can say which hand-written code it saves. If you installed it, typing gives no new "Worked out the list" |

### Tutor notes and answer key (for the AI only)

**Step 1**

Being worked out again isn't a mistake, and it's usually too quick to notice. This time the list really is slow. The state for the note is in `App`, so with every letter `App` is worked out again and the list below goes with it, though nothing about it has changed.

If I'm stuck: clear the Console and type just one letter. Whose state changed? Who draws the list?

Ask before moving on: How do you prove it's the list that's slow and not the text box?

Listen for: Take the list out and type, and it doesn't stick. Or look with Profiler.

**Step 2**

Think about where the state goes before anything else. The closer state is to where it's used, the less gets worked out along with it. Write a `NoteBox`, and move the text box and its state in together.

If I'm stuck: apart from the text box, who uses `note`? Nobody, so move them both. Then there's no `useState` left in `App`.

Ask before moving on: If the heading had to show the note too, would this still work?

Listen for: No, the state would have to stay in `App`, and then it's on to the next step.

**Step 3**

Have me keep a copy of what I made in Step 2 first. In another terminal, type `ls src`, choose a name that isn't taken, for example `cp src/App.jsx src/App-box.jsx`, then type `ls src` again. Once the new file is there, go back to the starting code, wrap it in `memo`, make sure it works, and then break it.

`const PeopleList = memo(function PeopleList(…) { … });`. When the one above is worked out again, it compares the props first, and if every one is the very same, it isn't worked out. Written directly, `onPick={() => …}` is a new function every time, and always comes out different. `useCallback` keeps the function the same one.

If I'm stuck: try typing without passing `onPick` first. Add `onPick={() => console.log('Clicked the list')}` and type again. Then `const pick = useCallback(() => console.log('Clicked the list'), []);`.

Ask before moving on: If you pass an object written on the spot, `style={{ … }}`, does it stop working too?

Listen for: Yes, that's new every time as well. Write it outside the component, or use `useMemo`.

**Step 4**

The job in the last step is fiddly and easy to get wrong. React Compiler does it for you when the project's built. It reads the code and remembers the parts that haven't changed. Open the official installation page first and follow the part about Vite, and go by that page. When this was written, you installed it with `npm install --save-dev @rolldown/plugin-babel @babel/core babel-plugin-react-compiler`. If it warns while installing that the Node version isn't suitable (`EBADENGINE`), change to the current LTS version first. Then change `vite.config.js`:

```js
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

If I'm stuck: after changing the settings, start `npm run dev` again. Make a copy of what you made in Step 3 as well, then go back to the version without `memo` and `useCallback`, and leave the `onPick` that's written on the spot. If you have React Developer Tools, there's a Memo mark beside the component's name.

Ask before moving on: With this, do you still have to care where the state goes?

Listen for: Yes. What it saves is the `memo` you'd write by hand. If a component isn't pure, it may skip it or odd things may happen. There's no hurry to delete the `memo`s already in an old project either. Read what the official page says first.

**Watch for**

Wrapping every component in `memo` before measuring anything. Leaving something out of the dependencies of `useCallback`, so the function goes on using an old value. Using `memo` to guarantee something's only worked out once. It's only for speed, and React can work it out again whenever it likes.

### Quick check answers (for the AI only)

1. No. It starts with the one that changed and goes downwards. What's above it or beside it is left alone.
2. Let the one above write the list and hand it in as `children`. What's handed in is still the very same one, so React goes no further.
3. One of its props is made new every time, usually a function or an object. It looks the same, but it isn't the very same one.

### Explain it back

1. A workmate says, "The page is slow, let's put `memo` on everything." What do you say?
2. How would you fix a slow React page?

For the AI only: Record it first and see which one's slow. Then see whether the state can go lower. If that won't do, use `memo` on that one, or turn on React Compiler. I measure first with the Profiler. Then I try moving state closer to where it's used. If that's not enough, I use memo on the slow part or turn on React Compiler.

### Next

Go on to the next group, Everyday React tools, and give your pages addresses.
