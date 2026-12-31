---
name: Controlled forms
line: You can click in the box, but nothing you type goes in.
need: Using useState, and responding to typing
time: 35 min
out: A sign-up form you can only submit when it’s filled in, and that clears itself afterwards
where: react-signup
checked: 2026-12-25
---
## Explanation

The old railway station still has one window with a person behind it.

You say through the little holes in the glass, “One to Kiama, please.” She taps a few keys and the small screen on your side lights up. NIAGARA.

What’s on the screen was never what you said. It’s what she typed in. You say it again, she corrects it, and then the screen says KIAMA.

### It has to go through her hands

Type in an ordinary text box and the words are just there. The browser looks after it. In React people often use the other kind, with the woman at the window in between:

```jsx
import { useState } from 'react';

export default function Window3() {
  const [train, setTrain] = useState('');

  function hear(event) {
    setTrain(event.target.value.toUpperCase());
  }

  return (
    <main>
      <label>
        Train <input value={train} onChange={hear} />
      </label>
      <p>On the screen: {train || 'Which train, please?'}</p>
    </main>
  );
}
```

Save it as `src/Window3.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, and change it back when you’ve finished. If you’ve no project yet, just read. The start of the exercise builds it.

Type a small `g` and what comes up in the box is a capital `G`. You did press the small one. It went the long way round:

1. `onChange` hears what you typed.
2. `setTrain` writes it down, and makes it a capital while it’s there.
3. The component runs again, and `value={train}` tells the box what to show.

What the box shows is always what’s written down in the state. A box like this is called controlled. Leave out a link in the chain and it gets very stubborn. Step 1 of the exercise lets you run into that first.

### She can tidy it up for you

Having someone in between is a bit more trouble, and you get a few things for it.

**Tidying as you go.** Train numbers always in capitals, spaces trimmed off the ends, all of it can go in `hear`. Be careful with languages that are typed in stages, though, like Chinese or Japanese. The letters come through one by one before the word’s been chosen, so don’t be in a hurry to delete or cut anything at that moment.

**Change it in one place and it changes everywhere.** The line on the screen and the text box both read the same `train`.

**To clear it, just say so.** `setTrain('')` and the box is empty. You needn’t go looking for it on the page.

### When there’s more to ask

Train, date, name, seat, with a `useState` for each. That works, it’s just a bit long. You can put them in one object, and use each box’s `name` to tell which is which:

```jsx
import { useState } from 'react';

export default function Window4() {
  const [form, setForm] = useState({ from: '', to: '' });

  function hear(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <main>
      <input name="from" value={form.from} onChange={hear} />
      <input name="to" value={form.to} onChange={hear} />
      <p>From {form.from} to {form.to}</p>
    </main>
  );
}
```

The square brackets round `[name]` mean the name is looked up on the spot. If it’s `to` that comes in, `to` is what changes. Two boxes, one `hear`. Save this as `Window4.jsx` and run it the same way.

### There are windows where you fill in the slip yourself

You can also leave out `value` and let the browser look after what’s in the box. That’s called uncontrolled. If you want something in it to begin with, write `defaultValue`. When you’d use it comes up in the last step of the exercise.

Choose one and stay with it from start to finish. If someone’s looking after a box one minute and nobody is the next, React complains about it in the Console.

### It won’t take what you say, or it takes it and nothing comes of it

| What you see | Most likely |
|---|---|
| ``value` prop on `input` should not be null`` | That entry came back empty from the server. Write `value={form.to ?? ''}`. |
| Two boxes change together | They have the same `name`, or they read the same state. |
| You put a letter in the middle and the cursor jumps to the end | You altered what it reported. If you want to tidy it, you can wait until the cursor has left. |

## Topic · Controlled forms

### Before we start

1. When you fill in a form online, which kind of message annoys you most?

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

export default function App() {
  const [name, setName] = useState('');

  return (
    <form>
      <h1>Sign up</h1>
      <label>
        Name <input value={name} />
      </label>
      <p>Hello, {name || 'no name yet'}</p>
    </form>
  );
}
```

### Quick checks

1. (Step 1) You only wrote `value={name}`. Why can't you type?
2. (Step 2) Does a checkbox go by `value`?
3. (Step 3) Do you need another state for "can it be submitted"?

### Goals

- Keep a text box and the state the same.
- Do typing, choosing, ticking and submitting properly.

### Leave out

Form libraries, `useActionState` and uploading files.

### References

<https://react.dev/reference/react-dom/components/input>
<https://react.dev/learn/reacting-to-input-with-state>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try to type, read what the Console says, and fix it | You can type, and the "Hello" underneath changes as you do |
| 2 | Add a drop-down to choose a course, and a checkbox for "I've read the notes" | Both are decided by the state, and you can see the change when you choose or tick |
| 3 | Add a "Submit" button that only works when the name isn't empty and the box is ticked | You can't press it with only spaces typed. You can once it's filled in and ticked |
| 4 | Submit without reloading, print what was filled in, then clear the name and the tick | It prints the name and the course. Once it's cleared, the button can't be pressed again |

### Tutor notes and answer key (for the AI only)

**Step 1**

The words in the box do what the state says now. The state's always empty, so the box is always empty. `value` says what to show and `onChange` says who to tell when it changes, and you write the two together. This is called controlled.

If I'm stuck: what does the Console say is missing? When you type, the new text has to go into the state. `onChange={(event) => setName(event.target.value)}`.

Ask before moving on: You type a letter and it appears in the box. What happened in between?

Listen for: `onChange` got the new text, it went into the state, the component was worked out again, and `value` became the new one.

**Step 2**

Have me write the drop-down myself first, the way I did Step 1. It's `<select value={course} onChange={…}>` with `<option>`s inside. A checkbox goes by `checked`, and you read `event.target.checked`, which is true or false.

If I'm stuck: make a state for each one. The course starts as "English". The checkbox needs `type="checkbox"`.

Ask before moving on: What if the starting value is `useState()`, with nothing in it?

Listen for: At first nobody's looking after it, and once you've typed, somebody is. The Console says it changed from uncontrolled to controlled. For text, start with `''`.

**Step 3**

Say only what's wanted, not how to write it. Whether it can be submitted can be worked out from the name and the tick, so just work it out: `const ready = name.trim() !== '' && agreed;`. Don't store it separately.

If I'm stuck: how do you get rid of spaces? Both conditions have to hold. On the button, `disabled={!ready}`.

Ask before moving on: The button's grey. Does anyone know why?

Listen for: Not always. It's best to say beside it what's still missing. Some sites let you press it and then explain.

**Step 4**

Clearing it is setting the state back to how it began. It goes on `<form onSubmit={…}>`, with `event.preventDefault()` first.

If I'm stuck: print an object with the name and the course in it. The name goes back to `''` and the tick to `false`. See whether the button has gone grey.

Ask before moving on: A form only needs what's in it once, when it's submitted. Do you still have to store every letter?

Listen for: Not necessarily. You can leave it alone and read it all at once on submitting with `new FormData(event.target)`. Use controlled when you want to give hints or work things out as people type.

**Watch for**

Writing `setName(event.value)` in `onChange`, with `target` missing. Using placeholder text instead of a label, so once you've typed something nobody knows what the box is for. Thinking that checking it on the page is enough. The server has to check it again.

### Quick check answers (for the AI only)

1. The box always shows what's in the state, and nothing's changing the state. It needs an `onChange` that does.
2. No, by `checked`. In `onChange` you read `event.target.checked`.
3. No. Work it out from what's been filled in. Store it as well, and one day the two won't agree.

### Explain it back

1. "Controlled". Who controls what?
2. What is a controlled input?

For the AI only: The state controls the text box. What it shows is always the text in the state, and typing only asks the state to change. It's an input whose value comes from React state. Every change updates the state, and the state decides what the input shows.

### Next

Where state lives: lifting and sharing
