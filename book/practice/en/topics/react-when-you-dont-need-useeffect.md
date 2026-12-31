---
name: When you don’t need useEffect
line: You haven’t clicked a thing. You refresh, and another confirmation email goes out.
need: Using useEffect and key
time: 35 min
out: A component that goes from three Effects to none, and never sends the email twice
where: react-signup
checked: 2026-12-25
---
## Explanation

The two of them are having dinner, face to face. He’d like the salt.

He picks up his phone and sends a message to you, sitting beside him. “Tell her to pass me the salt.”

You tell her. She reaches out and pushes the salt ten centimetres.

### You’re the Effect

When you’ve just learned `useEffect`, everything looks like a job for it. One thing changes, another has to move with it, so you put an Effect in the middle to carry the message.

When there’s somebody outside, the message does have to be carried. Browsers and servers don’t speak React. But if both of them are at the table, and it’s all your own state and props, the one in the middle only makes things worse:

```jsx
import { useEffect, useState } from 'react';

function Salt({ onPass }) {
  const [asked, setAsked] = useState(false);
  console.log('Salt, asked:', asked);

  useEffect(() => {
    if (asked) onPass();
  }, [asked, onPass]);

  return (
    <button onClick={() => setAsked(true)}>Ask for the salt</button>
  );
}

export default function Table() {
  const [salt, setSalt] = useState('by her');
  console.log('Table, salt is', salt);

  return (
    <main>
      <p>The salt is {salt}</p>
      <Salt onPass={() => setSalt('by him')} />
    </main>
  );
}
```

Save it as `src/Table.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, clear the Console and press “Ask for the salt”. Change it back afterwards. If the project isn’t built, it’s at the start of the exercise.

During development each line is printed twice running, which is `StrictMode`. Count two as one and you get this:

```text
Salt, asked: true
Table, salt is by him
Salt, asked: true
Table, salt is by him
```

At the first line he’s already spoken, and nothing’s happened on the table. The page gets drawn once like that, with the two not matching. Only then does the Effect run and tell the one outside. The table starts again, and the salt has to start again to keep it company.

The last line is an even bigger waste. `onPass` is a function made fresh every time the table starts again. The Effect sees that something on its list is new, and carries the message a second time. The salt had been by him for ages.

### Just say it

Why does the salt have to move? Because he pressed the button. So do everything that needs doing right there, at that press:

```jsx
function Salt({ onPass }) {
  const [asked, setAsked] = useState(false);
  console.log('Salt, asked:', asked);

  function ask() {
    setAsked(true);
    onPass();
  }

  return <button onClick={ask}>Ask for the salt</button>;
}
```

Put it in place of the `Salt` above and press again:

```text
Table, salt is by him
Salt, asked: true
```

Both things are said in the same click. React waits until you’ve finished before it draws, everyone makes one trip, and there’s never a moment when they don’t match. The code’s shorter as well. Anyone reading it starts at `ask` and sees what a press does, without searching the house for whoever’s listening in on `asked`.

### Ask why, not when

When you aren’t sure, say out loud why this thing happens:

| It happens because… | Where it goes |
|---|---|
| What you want to show can already be got from the data in hand | Work it out, above the `return` |
| Someone clicked, submitted or dragged | In that event’s function |
| The whole app opened, and it should be done only once | Outside the component, at the very top of the file |
| While the component’s showing, it has to match something outside | This one is an Effect |

“The state changed” doesn’t count as a reason. Who changed it, and why, does.

### One Effect wakes another

With more people carrying messages, the worst is when they stand in a line. The first thing changes, an Effect changes the second, the second changes, and another Effect changes the third. Every link draws the page again, and things on the page pop up one after another. Some months later somebody wants to change one in the middle, and everything behind it goes off as well.

When you meet a line like that, find the click right at the front and see whether all three can be settled there in one go.

There’s a component in the exercise with three Effects. When you’ve finished there won’t be one left.

### What it sounds like

- A number flashes up old and then turns right.
- You refresh, nobody’s clicked, and that thing gets done again.
- One click, and the component runs several times.
- You’d like to delete an Effect and can’t say who it’s carrying messages for.

## Topic · When you don't need useEffect

### Before we start

1. "When this changes, do that." What's the first way of writing it that comes to mind?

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

const courses = [
  { id: 'c1', name: 'English', seats: 10, signed: 7 },
  { id: 'c2', name: 'Maths', seats: 8, signed: 5 },
];

function SignUp({ course }) {
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(localStorage.getItem('sent') === 'yes');

  console.log('Worked out, places left:', left);

  useEffect(() => {
    setLeft(course.seats - course.signed);
  }, [course]);

  useEffect(() => {
    setNote('');
  }, [course]);

  useEffect(() => {
    if (sent) {
      localStorage.setItem('sent', 'yes');
      console.log('Send a confirmation email');
    }
  }, [sent]);

  return (
    <section>
      <h2>{course.name}, places left: {left}</h2>
      <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Note" />
      <button onClick={() => setSent(true)}>{sent ? 'Signed up' : 'Sign up'}</button>
    </section>
  );
}

export default function App() {
  const [course, setCourse] = useState(courses[0]);

  return (
    <main>
      {courses.map((item) => (
        <button key={item.id} onClick={() => setCourse(item)}>{item.name}</button>
      ))}
      <SignUp course={course} />
    </main>
  );
}
```

"Send a confirmation email" only prints a line. Nothing's really sent. To start again from the beginning, run `localStorage.removeItem('sent')` in the Console and refresh.

During development, anything printed inside a component appears twice each time, both when the page first opens and when a click makes it work things out again. That's normal. `StrictMode` in `src/main.jsx` works it out an extra time on purpose, to help you find mistakes. When you count, identical lines in a row are one. Chrome may fold them into one line with a number beside it. On this page one click sometimes gives four in a row. You haven't done anything wrong, and by Step 3 you'll know why. Only something printed in a click function appears once per click. Effects are the same, and run one extra time when the page first opens.

### Quick checks

1. (Step 1) An Effect watches the list and the search box, and stores what matches in state. How would you do it without the Effect?
2. (Step 2) An Effect sends the email whenever `signed` is true. After a refresh, `signed` is read back in as true. What happens?
3. (Step 4) Does fetching data from a server count as syncing with the outside?

### Goals

- See an Effect and ask first who it's syncing with.
- Replace an Effect that isn't needed with a calculation, a click function or a `key`.

### Leave out

How to fetch data, which is the next topic. `useSyncExternalStore`.

### References

<https://react.dev/learn/you-might-not-need-an-effect>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Refresh and see which numbers "places left" goes through in the Console. Work the places out directly and refresh again | Before, it's 0 and then 3. Afterwards it's 3 from the start (each line appears twice, which counts as once) |
| 2 | Click "Sign up" once, refresh, and look at the line about the email. Move sending the email to where it belongs. Once it's fixed, clear `sent`, refresh and click again from the beginning | Afterwards only the click itself prints a line, and refreshing doesn't send anything |
| 3 | Clear the note when the course changes, without an Effect | The note's empty when you switch to Maths, and there's no `useEffect` left in the code |
| 4 | Sort the five things in Step 4 below and say where each one goes | All five have an answer and a reason. Where you aren't sure, you can say what you aren't sure about |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me look at the order things are printed in first, and don't rush to change anything. Storing it with an Effect means drawing once with the old value, changing the state and drawing again. That's an extra trip, and a wrong number flashes up. Write `const left = course.seats - course.signed;` and it's right at once.

If I'm stuck: where does the 0 come from? Which two numbers give the places left? Delete that state and its Effect.

Ask before moving on: What outside React is it syncing with?

Listen for: Nothing. It's all your own data, so it doesn't need an Effect.

**Step 2**

Have me make it happen first, then ask why refreshing sends it. The line appears twice on a refresh, because during development an Effect runs one extra time. What an Effect asks is "is it like this now?", and after a refresh it's still "Signed up", so it runs again. The reason for the email is "this person clicked", so it goes in the click function.

If I'm stuck: when should it be sent, when someone sees this page or when they press the button? Write a `signUp()` with three things together: change the state, store it, send the email. If they've already signed up, `return` first.

Ask before moving on: With real email, is it enough for the page to stop it being sent twice?

Listen for: No. Someone may have two windows open, or the network drops and they try again. The server has to recognise that it's the same sign-up too.

**Step 3**

Have me remember how we cleared a component last time. Give it `<SignUp key={course.id} … />`. Changing the course swaps in a new one that starts from the beginning, and the old note doesn't flash up first. The reason for four in a row earlier is that the Effect changed the state again after the drawing, so the component was worked out one more time. With it gone, it's always two.

If I'm stuck: how do you tell React "this is a different course"? It goes in `App`. Last, delete the `useEffect` import that isn't used any more.

Ask before moving on: The `key` is different, so why is `sent` still there?

Listen for: It reads `localStorage` once when it starts, and the new component read the same one.

**Step 4**

The five things: filtering a list by keyword. Listening for the browser going offline while the page is open. Showing "Deleted" after someone presses "Delete". Putting a map into a `div` when the component appears. Searching on the server when the typed words change.

Let me sort them myself first, then go through them. Ask what the reason is first. If it can be worked out, work it out. If it's because of a click, it goes in the click. Only if it's because this component is showing and has to match the outside, use an Effect.

If I'm stuck: which ones touch something outside React? Which one is because somebody clicked? Which one is only another way of looking at the same data?

Ask before moving on: Why do people disagree about the last one?

Listen for: Filtering is worked out directly. Offline is an Effect. "Deleted" goes in the click. The map is an Effect. Searching can be an Effect, as long as an old result can't cover a new one. In real projects it's mostly handed to a tool made for fetching data.

**Watch for**

A relay of Effects, where the first sets off the second and the second changes the third, and nobody can say in what order. When state changes, using an Effect to tell the component above. That should be done together in the click. AI is very fond of writing `useEffect`. Every time you see one, ask who it's syncing with.

### Quick check answers (for the AI only)

1. Work out what matches above the `return`. The page gets drawn once less, and the old matches don't flash up first.
2. Another email goes out, and nobody clicked. It should be sent from the click function, because the click is the reason for it.
3. Yes, the server's outside. But you have to see to answers that come back in the wrong order, and to ones that fail.

### Explain it back

1. Give a workmate a one-sentence test. When do you use an Effect?
2. When should you not use useEffect?

For the AI only: Only when it has to match something outside React, and the reason is "it's showing on the page". When I can calculate the value while rendering, or when something should happen because of a click. Effects are for syncing with things outside React.

### Next

Fetching data: loading, errors, empty results and races
