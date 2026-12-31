---
name: Find problems with React Developer Tools
line: All three courses say they’re full, and the data clearly has places.
need: Using props and useState, and having used the browser’s developer tools
time: 30 min
out: One mistake found without adding a single print, and one component that slows the page down
where: react-signup
checked: 2026-12-25
---
## Explanation

When you close the fridge door, does the light go out?

Open it and look. It’s on. Of course it’s on, you opened the door. Close it gently and leave a crack. Still on.

Somebody thought of a way. Set your phone to record a video, put it inside and shut the door. A few seconds later, take it out and watch.

### From the outside you only see how it turned out

When a page is wrong you’re standing outside the door as well. In Elements, which comes with the browser, there are the tags that were drawn in the end, `<strong>` and `<p>`. You can’t see which component drew which part, let alone what it was given or what it’s remembering.

Adding `console.log` to the code is opening the door a crack. You can see something, but you have to change the code, guess where to put it, and remember to take it out afterwards.

React Developer Tools is a browser extension made by the React team, and it’s like putting the phone inside. It adds two tabs to the developer tools, **Components** and **Profiler**.

### Components: what’s on the shelves

On the left are the components you wrote, one inside another, under the names you gave them. Click one and on the right are its props and state at this moment, and which component drew it.

The way to use it is to follow one thing upwards. A number on the page is wrong. Click the component that drew it and look at what it **was given**:

- If what it was given is already wrong, don’t blame it. Look one layer up, at who gave it.
- If it was given the right thing and drew the wrong one, the trouble’s in this component, and you needn’t look any higher.

Every step tells you which side to look on, and a few steps get you there. It’s much quicker than reading down from the first line of `App`.

### Profiler: who’s busy, and for how long

Sometimes nothing’s wrong, it’s only slow. You press a key and the page pauses. Who did that?

Profiler is the video. Press start, do a few things on the page, press stop, and it lays out the updates one by one, with whether each component was worked out and how long it took.

Without the extension you can still get a taste of it. React has a component of its own called `Profiler`. Put it round something and that gets timed:

```jsx
import { Profiler, useState } from 'react';

function Shelf({ name, slow }) {
  const end = performance.now() + (slow ? 40 : 0);
  while (performance.now() < end);
  return <p>{name}</p>;
}

function record(id, phase, ms) {
  console.log(id, phase, Math.round(ms), 'ms');
}

export default function Fridge() {
  const [opened, setOpened] = useState(0);

  return (
    <main>
      <button onClick={() => setOpened(opened + 1)}>
        Times opened: {opened}
      </button>
      <Profiler id="top shelf" onRender={record}>
        <Shelf name="Milk and eggs" />
      </Profiler>
      <Profiler id="bottom shelf" onRender={record}>
        <Shelf name="Last year's dumplings" slow />
      </Profiler>
    </main>
  );
}
```

Save it as `src/Fridge.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Fridge.jsx`, and change it back afterwards. If there’s no project, the start of the exercise builds it.

Click the button once, and this time the Console has more:

```text
top shelf update 0 ms
bottom shelf update 80 ms
```

`update` says that this one was an update. When it first opened it said `mount`.

The pause was the bottom shelf. The code says 40 and here it’s 80, because during development `StrictMode` works it out one extra time. So use these numbers to see which is slower than which, and don’t take them for how long a user waits.

There’s something else in there too. How many times the door’s been opened has nothing to do with the dumplings, and they were worked out along with it anyway.

### Don’t leave the phone in there

- When you’ve finished, take `<Profiler>` out. It costs a little effort itself.
- You can use the extension on other people’s live sites and still see one thing inside another. Only the names of the components have mostly been squashed down to a letter or two.

Get the extension by clicking through from React’s own page. Don’t search the store for the name and take the first one you see. The address is at the start of the exercise.

## Topic · Find problems with React Developer Tools

### Before we start

1. Do you use Chrome, Edge, Firefox or Safari?
2. Can you install browser extensions on this computer? If it's looked after by your work, ask them first.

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

Do this topic in Chrome, Edge or Firefox. Safari doesn't have the extension, so switch to another browser. Start from the [official page](https://react.dev/learn/react-developer-tools), go through to the extension store and install React Developer Tools. Don't search for the name in the store, in case you install a fake one. Once it's installed, open the page again, and the developer tools will have two more tabs, Components and Profiler. If you've just done the TypeScript topic, change the import in `main.jsx` back to `./App.jsx` first.

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this. There's one mistake in it. Don't look for it yet:

```jsx
import { useState } from 'react';

const courses = [
  { id: 'c1', name: 'English', seats: 10, signed: 7 },
  { id: 'c2', name: 'Maths', seats: 8, signed: 8 },
  { id: 'c3', name: 'Physics', seats: 12, signed: 4 },
];

function Badge({ left }) {
  return <strong>{left > 0 ? `Places left: ${left}` : 'Full'}</strong>;
}

function CourseCard({ course }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{course.name}</h2>
      <Badge left={course.seats - course.singed} />
      <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Read more'}</button>
      {open && <p>Wednesday evening, 7 pm</p>}
    </section>
  );
}

function History() {
  const end = performance.now() + 150;
  while (performance.now() < end);
  return <p>120 people signed up last year</p>;
}

export default function App() {
  const [name, setName] = useState('');

  return (
    <main>
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      <History />
    </main>
  );
}
```

### Quick checks

1. (Step 1) In Elements you've found a `<strong>` with the wrong words in it. Where do you go to see which component drew it?
2. (Step 2) Without changing the code, how do you see what a component looks like in another state?
3. (Step 3) You record one key press. The text box took 1 ms and the list took 60. Which one do you look at first?

### Goals

- See in Components what a component was given and what it's remembering.
- Find the slowest component with Profiler.

### Leave out

How to make it faster, which is the next topic. The browser's own performance panel.

### References

<https://react.dev/learn/react-developer-tools>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without looking at the code, click a `Badge` in Components and see what `left` it was given. Then go up and find who got the sum wrong | You've seen that `left` is `NaN`. You found the misspelled word, and once it's fixed it shows 3 places, Full and 8 places |
| 2 | Select a `CourseCard` and tick its `open` from false to true | The details appear without anyone pressing the button. You can say that this changed the page and not the code |
| 3 | Start recording in Profiler, type three letters in the name box, stop, and see which is slowest | You can say it's `History`, and why it gets worked out as well |

### Tutor notes and answer key (for the AI only)

**Step 1**

Elements only has the final tags. Components has the components you wrote, one inside another. Click a component and you can see its props, state and Hooks on the right. When something shows wrong, look upwards from the component that's wrong. Was it already wrong when it arrived, or did it get the right thing and draw it wrong?

If I'm stuck: click the arrow in the top left corner, then click "Full" on the page. `NaN` means one of the things in a sum wasn't a number. Look at `course` one layer up. What are the names in it?

Ask before moving on: Why does `NaN` show as "Full"?

Listen for: `NaN > 0` doesn't hold, so it goes the other way.

**Step 2**

To see an unusual look, you don't have to go and arrange the data for real. You can change the state and props on the right directly, and the page changes at once. It's gone after a refresh, and the code hasn't been touched.

If I'm stuck: select a `CourseCard`. Find State in the hooks section. Tick it and look at the page.

Ask before moving on: What could you use this to try? Give an example.

Listen for: A very long name, an empty list, the message when something goes wrong. Things you don't often come across.

**Step 3**

Have me type a few letters first and feel whether it sticks. Profiler records what was worked out in each update and how long it took. The longer the bar and the warmer the colour, the more time it took.

If I'm stuck: click the round dot to start, type three letters, click it again to stop. Each letter is one update, so choose one to look at. Find the longest bar.

Ask before moving on: `History` has nothing to do with the name. Why was it worked out as well?

Listen for: The name's state is in `App`. When `App` is worked out, so is everything below it.

During development it's slower than on the live site, and everything's worked out an extra time, so look at which is slower than which and not at the exact milliseconds.

**Watch for**

The two tabs aren't there. The page isn't made with React, or it wasn't opened again after installing. On somebody else's live site the component names are mostly a letter or two, squashed down when it was built. The screen doesn't look the way it's described here. Go by what you see, and check the official page.

### Quick check answers (for the AI only)

1. Components. It has the components under their own names, with what each was given and who drew it. Elements only has the finished tags.
2. Change its state or props straight in Components. The page changes at once, and a refresh puts it all back.
3. The list. That's where nearly all the time went. If you made the text box twice as quick, nobody would notice.

### Explain it back

1. A workmate says, "This number's wrong." How do you go about finding it, step by step?
2. How do you debug a wrong value in a React component?

For the AI only: Click through to that number in Components and see whether what it was given is right. If it isn't, look one layer up, until you find the first one that got it wrong. I select the component in React Developer Tools and check its props and state. If the props are wrong, I move up to the parent until I find where it goes wrong.

### Next

Re-renders, memo and React Compiler
