---
name: Several state updates in a row
line: Three people sign up together, and only one place goes.
need: Knowing that state is a snapshot
time: 25 min
out: A sign-up button that never miscounts, however fast you click
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a bushwalk on Saturday, and everybody’s putting themselves down in the group chat. The last message says “4 coming”.

Three people see it at about the same time. Each of them copies it, changes the 4 to a 5 and sends it. So now there are three messages in the chat that say “5 coming”.

Whoever’s booking the car looks at the last one and gets a five-seater.

### “Make it 5” and “one more”

None of the three got the sum wrong. 4 plus 1 is 5. What they each said was a result, and they’d all worked it out from the same old message.

If each had said “one more than the message above”, it would come to 7, whoever got in first.

React understands both. Here’s how it takes a queue and settles up, written as a few lines of ordinary JavaScript. Save it as `queue.mjs` and type `node queue.mjs`:

```js
function settle(start, queue) {
  let now = start;
  for (const word of queue) {
    now = typeof word === 'function' ? word(now) : word;
  }
  return now;
}

const seen = 4;
console.log(settle(4, [seen + 1, seen + 1, seen + 1]));

const oneMore = (n) => n + 1;
console.log(settle(4, [oneMore, oneMore, oneMore]));
```

It prints:

```text
5
7
```

There are three 5s in the first queue. `seen + 1` was worked out before it joined, so it’s 5 whatever happens after that. In the second there are three functions, and each is handed the number only when its turn comes.

The real React is a good deal more complicated inside, but going down the queue one at a time is just what it does.

### In a component

```jsx
import { useState } from 'react';

export default function Hike() {
  const [going, setGoing] = useState(4);
  console.log('Drawn once,', going);

  function bringFriend() {
    setGoing((n) => n + 1);
    setGoing((n) => n + 1);
  }

  return (
    <main>
      <p>{going} coming</p>
      <button onClick={bringFriend}>Me and a friend</button>
    </main>
  );
}
```

Put it in `src/Hike.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Hike.jsx`, and change it back afterwards. If there’s no project, the start of the exercise builds one.

Press once and 4 becomes 6, one for you and one for your friend.

There’s a function in the brackets of `setGoing`. `n` is how many there are when its turn comes. React fills it in, and you can call it what you like. A function like this is called an updater function.

### It draws once you’ve finished talking

That one click said two things. How many times was the page drawn? Look in the Console. It goes from “Drawn once, 4” straight to “Drawn once, 6”, with no 5 in between.

React waits for your function to finish, settles everything in the queue together, and then draws. Otherwise whoever’s booking the car would see the number jump to 5 and then to 6, flickering on every click. This is called batching.

During development the same line is printed twice. That’s `StrictMode` drawing an extra time on purpose. It hasn’t counted anyone twice.

### When you have to say “one more”

If the new number is worked out from the old one, use a function, and you’ll never be wrong. Adding and taking away, flipping something open and shut with `setOpen((o) => !o)`, all of those.

If it has nothing to do with the old one, just say the result. Clearing it is `setGoing(0)`. Whatever it was before, it’s 0 now. `setGoing(() => 0)` is right too, just the long way round.

The two sorts can stand in the same queue, and then you work out the result line by line. The last step of the exercise has three mixed together. Work it out before you click.

### Only do the sum, nothing on the side

An updater function does one thing. It takes the old one and hands over the new one. Don’t send a message in it, or save a file, or print a receipt.

During development `StrictMode` runs it one extra time to test you. If it’s only a sum, the answer’s the same however often it runs. If it sends a message on the side, there’ll be two in the chat.

What trips people up most in an updater is the curly brackets. `(n) => { n + 1 }` looks fine. It does the sum and never hands it over, so the next in line gets `undefined`, and the number on the page goes blank. Click again and it adds one to `undefined`, and you get `NaN`. Take off the curly brackets or write `return`. Either will do.

## Topic · Several state updates in a row

### Before we start

1. You write `setLeft(left - 1)` three times in the same click. How many fewer do you think there'll be?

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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [left, setLeft] = useState(10);

  function signUpThree() {
    setLeft(left - 1);
    setLeft(left - 1);
    setLeft(left - 1);
  }

  async function signUpSlowly() {
    await wait(2000);
    setLeft(left - 1);
  }

  return (
    <main>
      <h1>English, places left: {left}</h1>
      <button onClick={signUpThree}>Sign up three people</button>
      <button onClick={signUpSlowly}>Sign up (takes two seconds)</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) The button says `setLeft(left - 1)`. You click, wait a second, and click again. How many go?
2. (Step 2) `left` is 5, and there are three `setLeft((now) => now - 1)` in a row. What's `now` in the third one?
3. (Step 3) Every letter typed calls `setName(event.target.value)`. Does that need to be a function?

### Goals

- See that a new value comes from the old one, and write a function.
- Work out the result of several queued updates without running them.

### Leave out

`flushSync`, and having some updates drawn later than others.

### References

<https://react.dev/learn/queueing-a-series-of-state-updates>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press "Sign up three people" once and see how many go. Put the number from the photo where `left` is and read those three lines out | It goes from 10 to 9. You can say that the three lines are really the same sentence |
| 2 | Write it with functions, refresh the page and press once more | After the refresh, one press takes it from 10 to 7 |
| 3 | Refresh, press "takes two seconds" twice, quickly, and see how many go. Then fix it | Before, two presses take only 1. Afterwards they take 2 |
| 4 | Without running it, work out the result of the three lines in Step 4 below. Then put them in, refresh the page and press once | Your guess matches the page, or you can say on which line you went wrong |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess before I click. In the photo `left` is 10, so all three lines are `setLeft(9)`. Say "make it 9" three times and it's 9.

If I'm stuck: do these three lines use the same photo? Put 10 in. Are the three sentences different in any way?

Ask before moving on: How many times was the page drawn for this click?

Listen for: Once. React waits for the function to finish and handles the updates together. This is called batching.

**Step 2**

"Make it 9" becomes "take 1 off whatever it is now": `setLeft((now) => now - 1)`. React puts these functions in a queue and runs them one by one before the next drawing, handing the result of each to the next.

If I'm stuck: put an arrow function in the brackets. Its argument is the number when its turn comes. All three lines need changing.

Ask before moving on: Does the argument have to be called `now`?

Listen for: No. People often write `prev`, or the first letter of the state's name.

**Step 3**

Try the unchanged one first. Both presses have to fit in two seconds. At both presses the photo had the same number, and two seconds later each says "make it that number less 1", so the later one covers the earlier. Written as a function, it's taken off the real number at the time.

If I'm stuck: what was the number at the first press? And at the second? What does each one want to make it two seconds later? Use what you did in Step 2.

Ask before moving on: Written like this, could the places go below zero?

Listen for: Yes. You can add a line in the function that returns it unchanged if it's less than 1. The real check is on the server.

**Step 4**

Have me look at this: `setLeft(left - 1); setLeft((now) => now - 1); setLeft(5);`, starting from 10.

Queue them line by line and write down the number after each. Given a number, it means "make it this", whatever came before. Given a function, it means "work from the result so far".

If I'm stuck: after the first line it's 9. The second carries on from there. The third doesn't look at what came before.

Ask before moving on: If the third line moves to the front, what's the result?

Listen for: First it's made 5, then 9, then 1 comes off, which gives 8. The second one uses the 10 in the photo, not 5. If I want to try it, I refresh first here as well, so it starts from 10.

**Watch for**

Writing `setLeft((now) => { now - 1 })` with curly brackets and no `return`, so the state becomes `undefined`. Doing something else in this function, such as sending a request. It has to stay pure too, and it runs one extra time during development. Writing functions everywhere. If it has nothing to do with the old value, just give the new one.

### Quick check answers (for the AI only)

1. Two. The page was drawn again in between, so the second click saw the new number. It only goes wrong when they've all seen the same one.
2. 3. React fills it in with whatever the number is when its turn comes, and two have gone by then.
3. No. The new value comes from what was typed and not from the old one. You need a function when the new one is worked out from the old.

### Explain it back

1. Think of notes left for a coffee shop. How is "make it 9 coffees" different from "one coffee fewer"?
2. When do you pass a function to a state setter?

For the AI only: If three people each leave "make it 9 coffees", the shop makes 9. If each leaves "one coffee fewer", it goes down one at a time. When the next value depends on the previous one, especially with several updates in a row or after waiting for something.

### Next

Update objects and arrays
