---
name: useReducer: when state gets complicated
line: Signing up failed, and the button says “Sending” for ever.
need: Using useState, and making a controlled form
time: 40 min
out: A reducer you can test by itself, and a sign-up form that never gets stuck
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s an umpire sitting beside the table tennis table, with a flip board by one hand.

The ball lands, and neither player goes near the board. Somebody calls, and the umpire turns a card. “Point to the left”, and it’s the umpire who looks: what’s the score, has anyone got to eleven, are they two clear, is this game over.

What if the players turned the cards themselves? One of them remembers to add the point and forgets to see whether they’ve finished. The other, at eleven to three, gives themselves one more.

### One thing happens, and several numbers hang on it

When a component has a lot of state it gets like that. Each button changes a few `useState`s, and every one of them has to remember to change them all.

You’d do better with an umpire. All the rules go in one function. It takes the score as it is and what’s just happened, and hands back the new score. Forget the page for now. Save this as `referee.mjs` and type `node referee.mjs`:

```js
const start = { left: 0, right: 0, over: false };

function referee(score, action) {
  if (action.type === 'again') return start;
  if (action.type !== 'point') {
    throw new Error(`Didn't catch that: ${action.type}`);
  }
  if (score.over) return score;

  const next = { ...score };
  next[action.side] += 1;
  const { left, right } = next;
  const enough = Math.max(left, right) >= 11;
  next.over = enough && Math.abs(left - right) >= 2;
  return next;
}

let score = { left: 10, right: 10, over: false };
for (const side of ['left', 'right', 'left', 'left', 'left']) {
  score = referee(score, { type: 'point', side });
  console.log(score.left, score.right, score.over);
}
```

It prints:

```text
11 10 false
11 11 false
12 11 false
13 11 true
13 11 true
```

At the last “point to the left” the cards didn’t turn, because the game was already over. That rule was written once, and whoever calls, from whichever button, there’s no getting past it.

A function like this is called a reducer. The slip of paper you hand it, `{ type: 'point', side: 'left' }`, is called an action. `type` is what happened, and you can put whatever you like after it.

It’s also an honest set of scales. The same score and the same action always give the same result. It doesn’t change the one it was handed, and it doesn’t send requests.

### Bring the umpire to the table

Make a new file `src/Match.jsx`, paste in the `start` and `referee` from above, and put this after them:

```jsx
import { useReducer } from 'react';

export default function Match() {
  const [score, dispatch] = useReducer(referee, start);
  const shout = (side) => dispatch({ type: 'point', side });

  return (
    <main>
      <p>{score.left} to {score.right}</p>
      {score.over && <p>That's the game</p>}
      <button onClick={() => shout('left')}>Point to the left</button>
      <button onClick={() => shout('right')}>Point to the right</button>
      <button onClick={() => dispatch({ type: 'again' })}>
        Another game
      </button>
    </main>
  );
}
```

As usual, change `./App.jsx` to `./Match.jsx` in `main.jsx` in `react-signup`, and change it back afterwards.

`useReducer` hands back two things. `score` is the score as it is now. `dispatch` is the voice that calls out. Whatever you call, React takes that and the current score to `referee`, uses what comes back as the new state, and draws again.

The lines with the buttons don’t know what eleven means, or what two clear is. They only say what happened.

### Call out what happened, not which card to turn

The names of the actions deserve a bit of thought.

| Calling this | isn’t as good as this |
|---|---|
| `set_left`, with 11 | `point`, with `left` |
| `set_over`, with `true` | Nothing. The umpire can see that |
| `set_score_and_over` | `again` |

With the ones on the left, the players have already turned the cards in their heads and the umpire only reads them out. You might as well use `useState`.

There’s another good thing about the ones on the right. When the score’s wrong one day, you can print everything that was called, line by line, like watching the replay, and see at which call it went off.

## Topic · useReducer: when state gets complicated

### Before we start

1. From filling in a form to being signed up, which stages does it go through?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this. If the name is "bad" it fails, and anything else succeeds:

```jsx
import { useState } from 'react';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function send(name) {
  await wait(1000);
  if (name === 'bad') throw new Error("It didn't get there");
}

export default function App() {
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    try {
      await send(name);
      setSending(false);
      setDone(true);
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <button disabled={sending}>{sending ? 'Sending' : 'Sign up'}</button>
      {error && <p>{error}</p>}
      {done && <p>{name}, you're signed up</p>}
    </form>
  );
}
```

### Quick checks

1. (Step 1) Four pieces of state kept separately. Why do combinations that make no sense turn up so easily?
2. (Step 2) A reducer writes `state.step = 'sent'` and returns `state`. Why doesn't the page change?
3. (Step 4) A component has only one switch in it. Does it need `useReducer`?

### Goals

- Write "what happened" and "how the state changes" separately.
- Test how the state changes without opening a web page.

### Leave out

Redux, Zustand and `useActionState`.

### References

<https://react.dev/learn/extracting-state-logic-into-a-reducer>
<https://react.dev/reference/react/useReducer>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Type "bad" as the name, sign up, and find the mistake. Then list the four things that can happen to this form | You can say which line is missing from the `catch`. You've written down typing, submitting, success and failure |
| 2 | Make a new `src/signupReducer.js` with the starting state and how each of the four things changes it | Every one returns a new state, and something it doesn't know gives an error |
| 3 | Make a new `src/try-reducer.js` and, without a web page, use `node` to go through a failure first and then a success | It prints the state at every step. After the failure it's back to where you can fill it in |
| 4 | Change to `useReducer` in `App.jsx`, then try "bad" and "Lin" | After a failure the button can be pressed again. Change the name and the error message goes |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me look for it first without changing anything. Four `useState`s each go their own way, and every event has to remember to change several of them. Miss one and you get something that makes no sense, like sending and failed together.

If I'm stuck: after a failure, what's `sending`? Which line should change it back? After a success, change the name. Is "you're signed up" still there?

Ask before moving on: Why not just add that line? Why write it another way?

Listen for: With a form this small, adding it is enough. With a few more stages, every place has to remember them all, and sooner or later something's missed again. This one's only for practice.

**Step 2**

The component only says what happened, and how things change is all in one function. A reducer receives two things, the current state and an action, and returns the next state. `status` is only ever one of `'editing'`, `'sending'` and `'done'`. It has to be pure. It doesn't change the old one and it doesn't send requests.

If I'm stuck: to start, `{ name: '', status: 'editing', error: '' }`. Use `switch (action.type)`, with the types `'typed'`, `'submitted'`, `'succeeded'` and `'failed'`. Each one does `return { ...state, … }`, and the `default` at the end throws an error.

Ask before moving on: Why should an action it doesn't know give an error?

Listen for: Most likely the name's misspelled. If it quietly does nothing, you'll be looking for a long time.

**Step 3**

It's only an ordinary function and doesn't need a browser. Get a list of actions ready, start from the starting state, hand them over one by one, and print each time.

If I'm stuck: write the import in full, `'./signupReducer.js'`. Use `for … of`, with `state = signupReducer(state, action)` each time. In `react-signup`, run `node src/try-reducer.js`.

Ask before moving on: What's better about testing it like this than clicking on the page?

Listen for: It's quick, it's the same every time, and you can test cases directly that are hard to click your way into.

**Step 4**

Only the way the state's kept changes, and what's on the page hardly moves. `const [state, dispatch] = useReducer(signupReducer, start);`, and to change something, `dispatch({ type: 'submitted' })`. The request still goes in the submit function, and success and failure each call out once.

If I'm stuck: for typing, `dispatch({ type: 'typed', name: event.target.value })`. The button looks at `state.status === 'sending'`. When it fails, send the `message` along.

Ask before moving on: When is `useState` enough?

Listen for: When there isn't much state and it changes in simple ways. Use a reducer when several pieces always change together, or there are many ways to change them.

**Watch for**

Writing `state.name = …` in the reducer. Calling the actions `setName` and `setError`, which is only `useState` in different clothes. Write what happened, not what to change. Sending requests in the reducer.

### Quick check answers (for the AI only)

1. Each of them changes by itself, so any mixture is possible. Forget one, and it's sending and failed at the same time.
2. It handed back the same object, so React thinks nothing's happened. Return a new one, `{ ...state, step: 'sent' }`.
3. No, `useState` will do. A reducer earns its keep when one thing that happens has to change several values.

### Explain it back

1. Use the sign-in book at a front desk to explain actions and a reducer.
2. When do you reach for useReducer?

For the AI only: Everybody only comes up and says what happened. The person at the desk changes the book by one set of rules, and when something's wrong, that's the only place to check. When several pieces of state change together or there are many ways to update them. It keeps the logic in one place, and I can test it without the UI.

### Next

Context: skip the prop chain
