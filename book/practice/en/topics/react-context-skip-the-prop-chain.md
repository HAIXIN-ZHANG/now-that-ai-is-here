---
name: Context: skip the prop chain
line: Neither of the two in the middle needs big text, and both have to help pass it on.
need: Using props, and knowing where state lives
time: 30 min
out: A big-text switch that still reaches a component several layers down
where: react-signup
checked: 2026-12-25
---
## Explanation

“Next stop, Gosford.”

One person at the front of the train says it once, and all eight carriages hear. Nobody has to walk from the first carriage to the last, telling it to one seat after another.

Whoever wants to get off looks up. The rest go on sleeping.

### Passing it along, one by one

Between components it’s normally the other way. For something the top one knows to reach the innermost, you write it as a prop and hand it to the next layer, which hands it to the next.

For two or three layers that’s the clearest way. Follow the code and you can see who gave what to whom. With more of them, the components in the middle turn into messengers. They’ve no use for it themselves. They take it and pass it on.

### Put in a loudspeaker

```jsx
import { createContext, useContext, useState } from 'react';

const StopContext = createContext('nothing announced yet');

function Passenger({ name, to }) {
  const stop = useContext(StopContext);
  return <li>{name}: {stop === to ? 'time to get off' : 'back to sleep'}</li>;
}

function Carriage() {
  return (
    <ul>
      <Passenger name="The one in the hat" to="Gosford" />
      <Passenger name="The one holding a watermelon" to="Newcastle" />
    </ul>
  );
}

export default function Train() {
  const [stop, setStop] = useState('Central');

  return (
    <StopContext value={stop}>
      <button onClick={() => setStop('Gosford')}>Gosford</button>
      <button onClick={() => setStop('Newcastle')}>Newcastle</button>
      <Carriage />
    </StopContext>
  );
}
```

Press “Gosford” and it’s time for the one in the hat to get off. Press “Newcastle” and it’s the turn of the one with the watermelon. Save it as `src/Train.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Train.jsx`, and change it back afterwards. If there’s no project, the start of the exercise builds it.

Three places put together make one announcement:

- `createContext` settles on a channel. It’s written outside the components, where everyone can reach it.
- `<StopContext value={stop}>` is the loudspeaker. Whatever’s inside it can hear, however many layers down.
- `useContext(StopContext)` is somebody pricking up their ears. What they hear is what’s on this channel now.

From start to finish `Carriage` never mentions which stop it is. Add another carriage, or put a luggage rack in between, and it still doesn’t need changing.

### Letting the passengers press the bell

If you want the innermost ones to be able to change it too, there’s no new trick. Announce the way to change it as well. Put an object in `value` that has both the current value and a function.

When the value changes, every component that’s listening runs again. For the stops that’s no trouble, once for each. If you announced the speed, several times a second, nobody on the train would get any sleep.

### It’s handy, and it costs something

Take `Passenger` out and put it somewhere without a loudspeaker, and it can’t hear the stops. You can’t tell from its props that it depends on a channel either. Passing props is long-winded, but it’s all out in the open.

So think first whether that many people really need to hear it. If there’s only one, with three layers in between, try the `children` you’ve used before. Write that one component up at the top and hand it in whole, and the layers in between only have to leave room for it.

What suits an announcement is mostly something the whole train may need and that doesn’t change often, such as which language the page is in. For anything else you’ve got in your hand, hold it up against those two. There are three waiting for you in the last step of the exercise.

### Didn’t hear it

| What you see | Most likely |
|---|---|
| The same component puts in the loudspeaker and listens, and can’t hear its own | `useContext` starts looking above itself and doesn’t look at what it `return`s. It already has that value, so use it directly. |
| The value is `undefined` | The loudspeaker’s there, but you forgot to write `value`. |
| In another file you can’t hear it | Both sides wrote their own `createContext`, and now there are two channels. Write it in one place and import it in the others. |

## Topic · Context: skip the prop chain

### Before we start

1. Is there a component that takes a prop, doesn't use it, and only hands it on?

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

function Price({ price, big }) {
  return <p style={{ fontSize: big ? 28 : 16 }}>${price}</p>;
}

function CourseCard({ course, big }) {
  return (
    <section>
      <h2>{course.name}</h2>
      <Price price={course.price} big={big} />
    </section>
  );
}

function CourseList({ courses, big }) {
  return courses.map((course) => (
    <CourseCard key={course.id} course={course} big={big} />
  ));
}

const courses = [
  { id: 'c1', name: 'English', price: 60 },
  { id: 'c2', name: 'Maths', price: 45 },
];

export default function App() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>{big ? 'Normal text' : 'Big text'}</button>
      <CourseList courses={courses} big={big} />
    </main>
  );
}
```

### Quick checks

1. (Step 1) Which component really uses `big`?
2. (Step 2) There's one Context round the whole page with the value `true`, and the same one again round a single card with `false`. What does a component in that card get?
3. (Step 3) When nobody above provides one, what do you get?

### Goals

- Use Context to send a value a long way down.
- Say which two simpler ways to try before using it.

### Leave out

State libraries, and how to split a very large Context.

### References

<https://react.dev/learn/passing-data-deeply-with-context>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press "Big text", then draw who `big` goes through on its way down | There are four components in the picture, marked with which really use it and which only pass it on |
| 2 | Send `big` with Context and delete everything that was passed through the middle | The switch still works. There's no `big` in `CourseList` or `CourseCard` any more |
| 3 | Add a price at the bottom that's always in big text. Then take away the outermost provider and see what happens | You can say that the nearest one decides, and what's used when nobody provides one |
| 4 | Decide whether three things should go in Context: who's signed in, what's typed in a text box, dark or light | All three have an answer and a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me draw it first, from `App` down to `Price`. Handing something down layer by layer is called prop drilling. For two or three layers it's quite normal, and clear. Only when there are many layers and everybody needs it is it worth changing.

If I'm stuck: where does `big` start? Search for how many times it turns up. Which of those only pass it on?

Ask before moving on: Is anything broken as it is now?

Listen for: No. It's just that to add a new value, every layer in the middle has to change.

**Step 2**

Context is like an announcement. It's said once at the top, and whoever wants to hear it below listens. There are three steps. Make one, `const BigTextContext = createContext(false);`. Wrap it round at the top, `<BigTextContext value={big}>…</BigTextContext>`. In the component that needs it, `const big = useContext(BigTextContext);`.

If I'm stuck: import the two functions from `react`. The line that makes it goes outside the components. Get `Price` to receive it first, then delete what's in the middle.

Ask before moving on: Older code says `<BigTextContext.Provider value={…}>`. Is it the same?

Listen for: Yes. It's how it was written before React 19, and it still works.

**Step 3**

Guess first, then do it. A component looks upwards, finds the nearest provider and uses its value. If there isn't one at all, it uses what's in the brackets of `createContext`.

If I'm stuck: under the list, write `<BigTextContext value={true}><Price price={99} /></BigTextContext>`. Switch big text off and see which one's still big. Change the outermost wrapper to `<>…</>`, press the switch again, and look at the button and the prices.

Ask before moving on: If you forget to wrap a provider round it, is there an error?

Listen for: No. It quietly uses the default, and the switch does nothing. When you see that, check first whether it's wrapped.

**Step 4**

Have me answer first. Before using Context, try two things: just pass props, or put the inner component in as `children`, so the layer in the middle doesn't have to pass anything on. When the value changes, every component that uses it is worked out again, so don't put in what changes often.

If I'm stuck: how many places need it? How often does it change? Are they far apart?

Ask before moving on: Does a Context remember anything itself?

Listen for: No, it only delivers. The remembering is still done by state, like the `useState` here.

**Watch for**

Stuffing all the state into one big Context, so changing one thing works everything out again. Writing `createContext` inside a component, where it's new every time and nobody below receives it. Importing from other files and ending up with two different Contexts.

### Quick check answers (for the AI only)

1. `Price`. The ones in between only take it and pass it on.
2. `false`. `useContext` looks upwards and takes the nearest one.
3. The default, the one in the brackets of `createContext`. There's no error, so it's easy not to notice.

### Explain it back

1. Use an announcement and passing a message along to explain Context and props.
2. What should you try before using context?

For the AI only: Passing a message along goes through everybody. An announcement is said once, and whoever wants to hears it, but it's less clear who's listening. Just passing props, or passing components as children so the middle layers don't need the data. Context is for values many distant components need.

### Next

Error boundaries
