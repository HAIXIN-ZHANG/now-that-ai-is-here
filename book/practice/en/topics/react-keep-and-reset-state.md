---
name: Keep and reset state
line: What you wrote to the English teacher turns up under the Maths teacher.
need: Using key, and knowing where state lives
time: 30 min
out: A message box that never goes to the wrong person, and keeps your words when you close it
where: react-signup
checked: 2026-12-25
---
## Explanation

You open the door of meeting room three and the whiteboard says “In the third quarter we absolutely must”, and nothing after that.

The last lot finished their meeting, pushed the chairs in and turned off the light. They didn’t wipe the board. You’re here to talk about the staff barbecue.

Components in React sometimes don’t get their board wiped either. And sometimes it’s wiped when it shouldn’t have been.

### It goes by the room

A component’s state isn’t inside that line `<Board />` you wrote. React keeps it for you. The next time the page is drawn, React holds the new one up against the old. **Same position, same kind of component, then it’s the one from before**, and it goes on using the state. A different kind, and the old one is taken apart completely and a new one put up from scratch.

One room at a time:

```jsx
import { useState } from 'react';

function Board() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}

export default function Office() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>Change rooms</button>
      {big
        ? <section><Board /></section>
        : <div><Board /></div>}
    </main>
  );
}
```

Write a few words on the board, press “Change rooms”, and they’re gone. Change back, and they’re still gone.

There’s a `<Board />` on both sides, but one lives in a `<section>` and the other in a `<div>`. React works from the outside in, and gets as far as finding that the `<div>` has become a `<section>`. It’s a different room, so there’s no need to look any further. The whole room comes down.

To see it, save it as `src/Office.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Office.jsx`, and change it back afterwards. If you’ve never built the project, the start of the exercise does it.

### They only painted the walls, and the board’s still there

Now change only the look, and not the room:

```jsx
export default function Office() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>Change rooms</button>
      <div style={{ padding: big ? 40 : 8 }}>
        <Board />
      </div>
    </main>
  );
}
```

Put it in place of the `Office` above, write something and press again. The room gets bigger and the words are still there. The `<div>` is the same `<div>`, and only its `padding` has changed.

So when two looks are nearly the same, don’t write two big blocks and choose between them with a question mark. Write one, and pick out the bits that change.

### An empty chair still has a place

What if there’s a line in front of `Board` that’s sometimes there and sometimes not?

```jsx
<main>
  {big && <p>There's a projector in this one</p>}
  <Board />
</main>
```

The line appears, the line goes away, and the words on the board are there all the time. When `big` is `false` nothing’s drawn there, but it’s still taking up the first chair, and `Board` has been sitting in the second one all along.

Positions are counted by the order they’re written in the code, not by what you can see on the screen.

### When it should be wiped

It’s the opposite trouble that comes up more often. The same room and the same board, a new lot of people come in, and the last lot’s words are still there, because as far as React’s concerned nothing’s been replaced. A few props are different, that’s all.

To let it know that these are different people, you have to give it a name tag. You’ve met this name tag in lists. In Step 2 of the exercise you’ll hang it somewhere that isn’t a list.

### A look before you go in

So when you write “this part gets swapped”, run through it in your head. After the swap, is it still the same kind of component in this position?

If it is, the words stay. If it isn’t, they go. If you want the opposite, do something about it. For words that should stay, move them outside, into a component that won’t be taken away. For words that should be wiped, give it a name tag.

There’s one case that puzzles people. Every time you type a letter, the cursor jumps out, as if somebody kept changing the whiteboard while you were writing on it. The last step of the exercise has one of those. Go and see who’s doing it.

## Topic · Keep and reset state

### Before we start

1. In a chat app you're halfway through a message, you switch to somebody else, then switch back. Would you want that half a message to be there?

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
  { id: 'c1', name: 'English' },
  { id: 'c2', name: 'Maths' },
];

function Note({ course }) {
  const [text, setText] = useState('');

  return (
    <label>
      Message for the {course.name} teacher{' '}
      <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export default function App() {
  const [course, setCourse] = useState(courses[0]);
  const [show, setShow] = useState(true);

  return (
    <main>
      {courses.map((item) => (
        <button key={item.id} onClick={() => setCourse(item)}>{item.name}</button>
      ))}
      <button onClick={() => setShow(!show)}>{show ? 'Close' : 'Write a message'}</button>
      {show && <Note course={course} />}
    </main>
  );
}
```

### Quick checks

1. (Step 1) You write `{first ? <Note course="English" /> : <Note course="Maths" />}`, type a few words and switch. Are the words still there?
2. (Step 2) How do you tell React "this is another one, start again"?
3. (Step 3) You hide a `Note` with CSS and don't take it off the page. When it's shown again, are the words still there?

### Goals

- Say what React goes by when it decides whether to keep state.
- Use a `key` to clear a component on purpose.

### Leave out

`Activity`, which hides something and keeps its state. Saving a draft in the browser.

### References

<https://react.dev/learn/preserving-and-resetting-state>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write "I'm left-handed" to the English teacher, then click "Maths" and look at the text box | The words are still there but the label says the Maths teacher. You can say why |
| 2 | Add a `key` so that changing the course clears it | It's empty when you switch to Maths, and empty when you switch back to English |
| 3 | Now have nothing lost, whether you change the course or close it, with each course keeping its own | What you wrote to the English teacher can't be seen under Maths, and it's there when you switch back, or close it and open it again |
| 4 | Look at the code in Step 4 below, try typing a few letters, and say why it breaks off after each one | You can say why a component can't be written inside another component |

### Tutor notes and answer key (for the AI only)

**Step 1**

This kind of mistake matters, because the message goes to the wrong person. React looks at the position and the kind. In the same position it's still a `Note`, so it counts as the same one. The state stays and only the props are different.

If I'm stuck: before and after changing the course, what component is in this position on the page? Which one prop was different? Who's remembering `text`?

Ask before moving on: Could the button that changes the course clear the words?

Listen for: The words are in `Note` and the button's in `App`, so it can't reach them.

**Step 2**

A `key` isn't only for lists. `<Note key={course.id} course={course} />`. When the name tag changes, React treats it as another one, takes the old one away and starts the new one from the beginning.

If I'm stuck: what should the name tag be, so that it changes with the course? It goes in `App`, where `Note` is used. Switch back to English and the words are gone too. Think why.

Ask before moving on: Why is it empty when you switch back to English as well?

Listen for: The first one has already been taken away, and its memory went with it. This is a new one.

**Step 3**

If it's going to last, it can't live in a component that gets taken away. Move it to `App` and keep it in an object, `{ c1: '…', c2: '…' }`, read and stored by the course's `id`. `Note` only takes `text` and `onChange`.

If I'm stuck: `const [notes, setNotes] = useState({});`. To read, `notes[course.id] ?? ''`. To store, `setNotes({ ...notes, [course.id]: text })`.

Ask before moving on: Is the `key` still needed?

Listen for: No, `Note` doesn't remember anything itself any more.

**Step 4**

Have me keep a copy of the finished one first. `npm run dev` is using one terminal, so open another in VS Code and type `ls src` to see whether there's an `App-notes.jsx`. If there is, choose a name that isn't taken and use it in both places below. Type `cp src/App.jsx src/App-notes.jsx`, then `ls src` again, and only once the new file is there, replace the whole of `App.jsx` with this. Afterwards, put it back with `cp src/App-notes.jsx src/App.jsx`:

```jsx
import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');

  function Note() {
    return <input value={text} onChange={(event) => setText(event.target.value)} />;
  }

  return <Note />;
}
```

Have me try typing three letters in a row first. Every time `App` is worked out, it makes a new `Note` function. It's a different kind now, so React takes the old one away and puts up the new one, and the cursor goes with it.

If I'm stuck: after one letter, is the cursor still there? Whose state did typing change? Who gets worked out again? Where does `Note` have to be written for there to be only one?

Ask before moving on: How do you fix it?

Listen for: Move `Note` outside and pass what it needs as props.

**Watch for**

Using `useEffect` to watch `course` and clear it when it changes. The old words flash up first, so a `key` is better. Using a `key` to force a refresh and cover up some other mistake. Thinking `{show && <Note />}` only hides it. It's really taken away.

### Quick check answers (for the AI only)

1. Yes. Whichever side it is, it's the same kind of component in the same position, so React takes it for the one from before.
2. Give it a `key` that changes, such as the course's `id`. A new `key` means a new one, and it starts from nothing.
3. Yes. It never left the page, so its state was there all along. If it's taken off, the state goes with it.

### Explain it back

1. Use hotel rooms to explain position, kind and `key`.
2. How can you reset a component's state?

For the AI only: The same room under the same name, and the luggage stays. Under a different name, even if it's the same room, it's cleared out before they move in. Give it a different key. React then treats it as a new component, so its state starts from the beginning.

### Next

useRef and the DOM
