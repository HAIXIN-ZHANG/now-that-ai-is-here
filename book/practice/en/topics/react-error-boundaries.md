---
name: Error boundaries
line: One course has no teacher’s name, and the whole page goes white.
need: Writing components, and using children and key
time: 30 min
out: A page where one card breaks and the rest go on working
where: react-signup
checked: 2026-12-25
---
## Explanation

The kettle, the toaster and the little heater, all on at once.

Click.

The kitchen goes dark. The lamp in the lounge is still on, people are still talking on the television, and the fridge is on another circuit and hasn’t stopped either.

In the switchboard on the wall there’s a row of switches, and one of them has dropped. The label says “Kitchen”.

### A house without a switchboard

By default a React page is a whole house on one wire. If a component throws an error while it’s being drawn and nobody catches it, React takes the whole page away and leaves it white. There was nothing wrong with the lounge, and it goes dark too.

It does this on purpose. When something breaks halfway through, it doesn’t know which parts can still be trusted, and it’d rather show you nothing.

If you want it to be only the kitchen, you have to put the switches in yourself. That kind of switch is called an error boundary:

```jsx
import { Component, useState } from 'react';

class Breaker extends Component {
  state = { off: false };

  static getDerivedStateFromError() {
    return { off: true };
  }

  render() {
    if (!this.state.off) return this.props.children;
    return (
      <p>
        {this.props.room} has tripped
        <button onClick={() => this.setState({ off: false })}>
          Push it back up
        </button>
      </p>
    );
  }
}

function Room({ name }) {
  const [plugs, setPlugs] = useState(0);
  if (plugs > 2) throw new Error(`${name}: too much plugged in`);
  return (
    <p>
      {name}, plugged in: {plugs}
      <button onClick={() => setPlugs(plugs + 1)}>Plug in one more</button>
    </p>
  );
}

export default function House() {
  return (
    <main>
      <Breaker room="Kitchen"><Room name="Kitchen" /></Breaker>
      <Breaker room="Lounge"><Room name="Lounge" /></Breaker>
    </main>
  );
}
```

Save it as `src/House.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, and change it back afterwards. If there’s no project, read on. The start of the exercise builds it.

Plug one thing in in the lounge. Then plug three into the kitchen, one after another. At the third, the kitchen’s line turns into “Kitchen has tripped”, and the lounge carries on with its one thing plugged in. There’s red text in the Console. Something really did go wrong, and React still writes it down for you.

### It’s written in rather an old way

`class`, `extends`, `this`. It isn’t like the components you normally write. To this day React only lets class components catch errors, so a project always has one of these, and once it’s written nobody touches it much. You only need to know two places:

- `getDerivedStateFromError`. Something below has gone wrong and React calls it. It says, “then change the state to tripped”.
- `render`. If it hasn’t tripped, put out what’s inside as usual. If it has, put out something else.

If you’d rather not write one, there’s a package called `react-error-boundary` that does the same thing.

### Pushing it back up isn’t mending it

Press “Push it back up” and the kitchen’s back, with nothing plugged in.

When it tripped, the broken `Room` was taken away. Pushing it back up puts in a new one that starts from the beginning. If the reason for the error’s still there, say the data from the server is bad, it drops again as soon as you push it up.

So before you give people a “Try again” button, see what kind of error it is. If it’s a passing one, it helps. If the data’s broken, pressing it a hundred times makes no difference.

### Where to put them

There’s no fixed number. Think of it in rooms. If this part breaks, are the others still any use? If they are, give it one of its own. A broken list of suggestions at the side shouldn’t bring down the form somebody’s filling in. But if half the form’s missing, it’s better for the whole form to say “You can’t fill this in just now”.

### What it can’t see

A switchboard only looks after errors while drawing. If it breaks itself it can’t look after itself either, and needs another one above it.

So what about when the page was drawn long ago, somebody presses a button, and only then does something go wrong? Does that count as “while drawing”? Will the switch drop? Step 3 of the exercise has you press it.

## Topic · Error boundaries

### Before we start

1. You open a website and the whole page is white. Do you wait or leave?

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
const courses = [
  { id: 'c1', name: 'English', teacher: { name: 'May' } },
  { id: 'c2', name: 'Maths', teacher: null },
  { id: 'c3', name: 'Physics', teacher: { name: 'Zhou' } },
];

function CourseCard({ course }) {
  function signUp() {
    throw new Error('It broke while signing up');
  }

  return (
    <section>
      <h2>{course.name}</h2>
      <p>Teacher: {course.teacher.name}</p>
      <button onClick={signUp}>Sign up</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>Course sign-up</h1>
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </main>
  );
}
```

Then make a new file `src/ErrorBoundary.jsx` and copy this in. You won't need it until Step 2. It's a class component, written differently from the usual, and a rough idea of it is enough:

```jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.log('Written down:', error.message);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
```

### Quick checks

1. (Step 1) There are twenty courses in a list and one boundary round the whole list. One course goes wrong while it's being drawn. What's left?
2. (Step 2) You put a boundary round every single button. Is that better?
3. (Step 3) Can a boundary catch an error in a click function?

### Goals

- Use an error boundary to keep what's broken small.
- Say which kinds of error it can't catch, so you catch them yourself.

### Leave out

Sending errors to a monitoring service, and `Suspense`.

### References

<https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the page and find from the Console which component and which entry is broken. Don't fix it yet | You can say it's `CourseCard`, and that the `teacher` for Maths is `null` |
| 2 | Wrap each card in an `ErrorBoundary` that shows "This course can't be shown just now" when it breaks | English and Physics are as usual, and only Maths has the message |
| 3 | Click "Sign up" on English and see whether the boundary catches it. Catch it yourself and say so on the card | Afterwards you can see "It broke while signing up" on the page, and the card's still there |
| 4 | Fix the real trouble with Maths. When there's no teacher, show "Teacher to be confirmed", then refresh the page | All three cards are fine, and the boundary's still there |

### Tutor notes and answer key (for the AI only)

**Step 1**

The page is empty, so look in the Console. When something goes wrong while drawing and nobody catches it, React takes the whole page away. It thinks showing the wrong thing is worse than showing nothing, like money being sent to the wrong person.

If I'm stuck: in the red text, what was being read from what? There's another line underneath that names the component. Of the three courses, whose teacher is different?

Ask before moving on: Why did the two good ones go as well?

Listen for: The error travelled all the way up, and when nobody had caught it by the very top, the whole lot was taken away.

**Step 2**

An error boundary is like a fuse. The circuit that's broken is cut off, and the other lights stay on. It catches errors from drawing the components below it and shows `fallback` in their place. For now it has to be a class component, and some people use the ready-made package `react-error-boundary`.

If I'm stuck: wrap it inside the `map`, one for each card. The `key` goes on the outermost layer, which is now the boundary. `fallback={<p>…</p>}`.

Ask before moving on: Would a single one at the very outside do?

Listen for: It's better than none, since the page isn't all white. But one broken card still hides everything. Usually there's one at the outside and one more round each important part.

**Step 3**

Have me click first and look at the page and the Console. A boundary only covers drawing. An error in a click, or one that happens a while later, isn't caught. The page is still there, but the person doesn't know they haven't been signed up. Use `try … catch` yourself and show it with state.

If I'm stuck: has the page changed? Is there red text in the Console? Wrap it inside `signUp`. In the `catch`, store what you want to say, and show it on the card.

Ask before moving on: When a click goes wrong, why doesn't the page have to be taken away?

Listen for: The page was drawn long ago. An error in a click doesn't affect what's already been drawn.

**Step 4**

A boundary is a safety net. It hasn't fixed anything. Having no teacher yet is quite normal, and should be written as one of the ways a card can look, not left to an error.

If I'm stuck: look first at whether there's a teacher. `course.teacher ? … : …`, or `course.teacher?.name ?? 'to be confirmed'`. Don't delete the boundary.

Ask before moving on: Now it's fixed, what's the boundary still for?

Listen for: Next time it'll be a different error, one you haven't thought of.

**Watch for**

Catching it and behaving as if nothing happened, without writing it down, so the error's still there and nobody knows. Showing the user the error's own text. Wrapping every small component, until the code's nothing but boundaries.

### Quick check answers (for the AI only)

1. The rest of the page. In place of the list there's the message, and the nineteen good ones have gone with it.
2. Not really. If a button's missing, what's next to it is often no use either. Put one round the outside and one round each part that can stand by itself.
3. No. It only looks after errors while drawing. In a click function, catch it with `try` and `catch`, and put the message in the state.

### Explain it back

1. Explain to someone who doesn't write code why one small error turned the whole page white, and what you did about it.
2. What doesn't an error boundary catch?

For the AI only: There was a short circuit in one place, and with no separate fuses the whole house lost power. I gave each part a fuse of its own. Errors in event handlers, in async code like timers, and during server rendering. I handle those with try/catch and show a message.

### Next

Components in TypeScript
