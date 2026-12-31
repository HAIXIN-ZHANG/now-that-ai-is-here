---
name: Where state lives: lifting and sharing
line: Two cards have signed up, and the top still says 0.
need: Using useState and props, and updating arrays
time: 35 min
out: A page where the cards and the number at the top always agree
where: react-signup
checked: 2026-12-25
---
## Explanation

There are three unopened bottles of soy sauce in the cupboard.

You remembered it had run out and picked one up after work. Your housemate Amara remembered too, and also brought one home. As for who bought the third, you both say it wasn’t you.

Nobody remembered wrong. You were each remembering on your own.

### Two memories, two bottles

In React, each component’s `useState` is its own memory. Put down two `<Person />`s and there are two of them. One changes to “bought”, and the other doesn’t know and has no way of reaching over to look.

Later on, a piece of paper went up on the cupboard door. Whoever buys something ticks it off, and everybody looks there:

```jsx
import { useState } from 'react';

function Person({ name, bought, onBuy }) {
  return (
    <p>
      {name}: {bought ? 'we have soy sauce' : 'we need soy sauce'}
      <button onClick={onBuy}>Bought it</button>
    </p>
  );
}

export default function Kitchen() {
  const [bought, setBought] = useState(false);

  return (
    <main>
      <Person
        name="You"
        bought={bought}
        onBuy={() => setBought(true)}
      />
      <Person
        name="Amara"
        bought={bought}
        onBuy={() => setBought(true)}
      />
    </main>
  );
}
```

Whichever of you presses “Bought it”, both lines turn to “we have soy sauce” together. Save it as `src/Kitchen.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Kitchen.jsx`, and change it back afterwards. If you haven’t built the project, it’s at the start of the exercise.

`Person` doesn’t remember anything itself any more. It looks at the `bought` that was handed down, and when the button’s pressed it calls the `onBuy` that was handed down.

Moving the state out of two people’s heads and up to the layer they share is called lifting state up.

### Three things to move, each its own way

- **What’s remembered** moves up, and there’s only one.
- **What’s looked at** is handed down: `bought`.
- **What changes it** is handed down as well, as a function: `onBuy`.

The people below don’t write on the paper, they just call out. The one that picks up the pen is always that one line above, `setBought(true)`. If you want to note down what time it was bought as well, that’s the only line to change.

The name handed down is `onBuy` and not `setBought`. You could hand down `setBought` itself and it would run. What the difference is, Step 2 of the exercise will ask you.

### Don’t move everything up to the roof

Once people know state can move up, they tend to move all of it to the very top in one go, to save thinking. That brings two sorts of trouble. Every time one word on the paper changes, every floor from the roof down has to run again. And the component on the roof is remembering thirty things that have nothing to do with it.

So move it only as far as you **need** to. Take the ones that have to look at it and count upwards. It goes in the first place where they meet.

| Who needs it | Where it goes |
|---|---|
| Only this one component | In the component itself |
| Two components side by side | The layer above that they share |
| It should still be there after a refresh, or you want to send it to someone | In the address |
| It should be there on another computer | On a server |

If later on it doesn’t need sharing any more, move it back down. There’s no shame in it.

### If another bottle turns up

If the two sides still don’t agree after the move, count the `useState`s first. There’s one in `Kitchen`. If there’s still one in `Person`, the old place wasn’t cleared out, and there’s one on paper and another in somebody’s head.

If you click and nothing happens and there’s no error either, walk up from the button. Is `onClick` joined to `onBuy`? And does the one above hand it down under that name? If either end is missing, nobody hears you call.

And sometimes nothing’s broken, it’s only tiresome. To get one thing to the innermost layer, three layers in between have each grown two more props. See first whether `children` can get those layers out of the way. If it can’t, there’s a later topic about Context.

## Topic · Where state lives: lifting and sharing

### Before we start

1. Two components need to know the same thing. Which one would you have remember it?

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

const courses = [
  { id: 'c1', name: 'English', about: 'Learn to order a coffee in English' },
  { id: 'c2', name: 'Maths', about: 'Work out what paying in instalments costs' },
];

function CourseCard({ course }) {
  const [signed, setSigned] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{course.name}</h2>
      {open && <p>{course.about}</p>}
      <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Read more'}</button>
      <button onClick={() => setSigned(!signed)}>{signed ? 'Cancel' : 'Sign up'}</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <p>Signed up for: 0</p>
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </main>
  );
}
```

### Quick checks

1. (Step 1) Can `App` read the `signed` in a card directly?
2. (Step 2) There are three cards, and each calls `onToggle()` with nothing in the brackets. How does `App` know which one it was?
3. (Step 3) The top of the page now has to say how many cards are open. Where does "is it open?" go?

### Goals

- Find the component where a piece of state belongs.
- Pass data down, and call up when something should change.

### Leave out

Context and state libraries, which come later.

### References

<https://react.dev/learn/sharing-state-between-components>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click "Sign up" on both cards and look at the number at the top. Draw a small picture of who remembers what | You can say why the top always says 0. The picture has `App` and two cards in it |
| 2 | Move "which courses I've signed up for" to `App`, kept as a list of `id`s. The cards only show it and call out | There's no `signed` state in the card any more, and clicking still switches between "Sign up" and "Cancel" |
| 3 | Show the real number at the top. Then decide whether "is it open?" should move, and say why | Two sign-ups show 2, cancelling one shows 1. `open` is still in the card |

### Tutor notes and answer key (for the AI only)

**Step 1**

Only the card itself knows what's in its memory. A component above can't read the state below it. If both need it, it moves up to the layer they share. That's called lifting state up.

If I'm stuck: who needs to know whether you've signed up? What's the layer above that they all share? Put a circle round `signed` in the picture and draw an arrow to move it up.

Ask before moving on: Without moving it, could a card also tell `App` when it's clicked, so `App` keeps a note too?

Listen for: It would run, but the same thing is written down twice, and sooner or later one of them doesn't get changed.

**Step 2**

There are three parts to the move. Remember it above, pass it down, call out from below. In `App`, `useState([])` keeps the `id`s you've signed up for. Pass down two things: `signed`, which is true or false, and `onToggle`, a function. When it's clicked the card calls `onToggle` and changes nothing itself.

If I'm stuck: write `toggle(id)` first. If it's on the list, `filter` it out, and if not, add it. Pass `signed={signedIds.includes(course.id)}`. Pass `onToggle={() => toggle(course.id)}`.

Ask before moving on: Why doesn't the card just take `setSignedIds`?

Listen for: It'd work, but then the card has to know how the list is kept. Give it only a "switch", and if you keep the list another way one day, the card doesn't change.

**Step 3**

Let me do the number at the top myself first. The number is the length of the list and isn't stored separately. Only this card cares whether it's open, so it stays here. The closer state is to where it's used, the better. Move it when somebody else needs it.

If I'm stuck: `signedIds.length`. Ask yourself whether any other component needs to know it's open. And what if only one could be open at a time?

Ask before moving on: If only one can be open at a time, does `open` have to move?

Listen for: Yes. Every card has to know which one's open now, so `App` keeps the `id` of the open one.

**Watch for**

Copying a prop into state of its own, `useState(props.signed)`, so when the one above changes it doesn't follow. Putting all the state at the very top from the start, so one letter typed works out the whole page again. Passing it as `onToggle={toggle(course.id)}`, which runs while it's being drawn.

### Quick check answers (for the AI only)

1. No. That state belongs to the card. If `App` needs it, it has to live in `App`.
2. `App` gave each card a function of its own with the `id` already in it, `() => toggle(course.id)`. The card only has to call it.
3. Up to `App`, because somebody other than the card needs to know now. While only the card cared, it could stay there.

### Explain it back

1. Use a family calendar on the wall to explain why state moves up.
2. What does lifting state up mean?

For the AI only: If everyone keeps their own, somebody always forgets to change theirs. If everyone looks at the one on the wall, that's the one you change. When two components need the same data, you move the state to their closest common parent and pass it down as props.

### Next

Store less state: calculate what you can
