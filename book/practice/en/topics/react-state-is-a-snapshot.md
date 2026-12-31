---
name: State is a snapshot
line: You print it straight after changing it. Why is it still the old one?
need: Using useState
time: 25 min
out: What it prints, guessed right for once, and the reason in one clear sentence
where: react-signup
checked: 2026-12-25
---
## Explanation

You’re meeting a friend at a fish and chip shop. You look it up on the street photos in the map first. Blue sign, a dog lying in the doorway. Got it.

You get there and it sells phone cases.

The photo didn’t lie to you. It was taken last April. Last April it really was a fish and chip shop, and there really was a dog.

### Every drawing is a photo

When React draws the page it calls your component function once. Whatever the state is at that moment gets handed to that one call, and everywhere in that call sees that value.

```jsx
import { useState } from 'react';

export default function Corner() {
  const [shop, setShop] = useState('fish and chip shop');

  return (
    <main>
      <h1>On the corner: a {shop}</h1>
      <p>In the photo, a dog outside the {shop}</p>
      <button onClick={() => setShop('phone case shop')}>
        New shop moves in
      </button>
    </main>
  );
}
```

Save it as `src/Street.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Street.jsx`, and change it back afterwards. If you haven’t built the project, read on. The start of the exercise does that.

Press once, and the heading and the line under it both turn into the phone case shop together. There’s never a moment when the top has changed and the bottom’s still fish and chips, because they’re in the same photo.

Now look at the word in front of `shop`. It’s `const`. It doesn’t change, and nobody can change it. What happens on a click is that React calls `Corner` again, and this time it has a `shop` of its own, with the value “phone case shop”. The two `shop`s have the same name and they aren’t the same thing.

### People in a photo say what’s in the photo

You can make functions inside a function, like the things to do on a click. They see the values from the time they were made. You don’t need React for this, a few lines of JavaScript will show it. Save this as `street.mjs` and type `node street.mjs`:

```js
function takePhoto(shop) {
  return () => `I'm outside the ${shop}`;
}

const april = takePhoto('fish and chip shop');
const june = takePhoto('phone case shop');

console.log(april());
console.log(june());
console.log(april());
```

It prints:

```text
I'm outside the fish and chip shop
I'm outside the phone case shop
I'm outside the fish and chip shop
```

June’s photo has been taken, and the person in April’s still says what they said in April. It makes no difference when you ask, or how long you leave it.

Put a component where `takePhoto` is, and `onClick` where the little function inside is, and that’s what goes on in React every day.

### setShop doesn’t touch the photo

What `setShop('phone case shop')` does is ask somebody to go and take another. It doesn’t paint over the one you’re holding.

Which raises a question. In the same function, on the line after `setShop`, you look at `shop`. What do you see? And if you wait five seconds and look? Don’t go and ask anyone. Step 1 of the exercise has you write down your guess and then click.

If the map people went round changing old photos while they took new ones, the shops on your map would swap over one by one while you were still walking there. There’s something to be said for the way it is. While a piece of code runs from start to finish, the ground under it stays put.

### Don’t draw on the photo

When state is a number or some text, the photo’s safe. With an object, be careful, because what’s in the photo is “where to find it”:

```js
const corner = { shop: 'fish and chip shop' };
const photo = corner;
corner.shop = 'phone case shop';
console.log(photo.shop);
```

It prints:

```text
phone case shop
```

Somebody touched the original object and the old photo changed too, as if they’d gone at it with a pen. So you never change an object that’s in state. If it has to be different, you put up a new one. How to do that has a topic of its own later.

### When was this one taken?

When you run into an old number, don’t be too quick to suspect that React hasn’t updated. Ask one thing first. **The line of code that’s reading it, in which drawing of the page was it made?**

There’s one bug this question finds straight away. A `setInterval` adds one every second, gets to 1 and stops there for good. Every time it runs it’s looking at the same photo, and working out 0 plus 1.

And if it’s the other way round and the page just won’t change, see whether somebody’s been drawing on an old photo. You’ve changed an object in state and handed the same one back. To React it looks like the photo it already has, so it hasn’t taken another.

## Topic · State is a snapshot

### Before we start

1. Have you ever called `setSomething`, printed it on the next line, and got what it was before?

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
  const [left, setLeft] = useState(3);

  function signUp() {
    setLeft(left - 1);
    console.log('Straight after the click, places left:', left);
  }

  function remindLater() {
    setTimeout(() => {
      console.log('Five seconds later, places left:', left);
    }, 5000);
  }

  return (
    <main>
      <h1>English, places left: {left}</h1>
      <button onClick={signUp}>Sign up</button>
      <button onClick={remindLater}>Remind me in five seconds</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) On the line after `setLeft(left - 1)`, what's `left`?
2. (Step 2) You click when `left` is 3, and again when it's 2. Each click prints `left` five seconds later. What gets printed?
3. (Step 3) You want to use the new number straight after the change. How do you write it?

### Goals

- Guess correctly what one click will print.
- Use the photo to explain why it's still the old value after a change.

### Leave out

Changing it several times in one click, which is the next topic.

### References

<https://react.dev/learn/state-as-a-snapshot>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write down your guess first. After one click on "Sign up", what does it print and what does the page say? Then click | It prints 3 and the page says 2. You can say which drawing the printed `left` belongs to |
| 2 | Refresh the page. Press "Remind me in five seconds" and then "Sign up" twice, quickly. Guess what it'll print after five seconds | The page says 1 and the reminder says 3. You can say why |
| 3 | Fix the line that prints in `signUp` so that it says how many are left after signing up. Refresh the page and click | After the refresh, one click prints 2 and the page says 2 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Always have me write down a guess before I click. Each time it draws the page, React gives the component a photo of that moment, and `left` is the number in the photo. The photo doesn't change. `setLeft` doesn't alter it, it asks React to take another.

If I'm stuck: at the moment of the click, what number was on the page? In which drawing was this function made? Put the number from the photo where `left` is and read those two lines out.

Ask before moving on: If you wait a second after `setLeft` and then print, is it the new one?

Listen for: No. The function's still holding the old photo, however long it waits.

**Step 2**

Guess, then try, and be quick about it. The function that runs five seconds later was made when there were 3 places left, and it takes that photo with it.

If I'm stuck: what was on the page when you pressed "Remind me in five seconds"? Does a new page, drawn later, alter a function that's already been handed over? Press "Remind me in five seconds" again. Which number does it take this time?

Ask before moving on: Is that good or bad? Give an example where you'd want exactly this.

Listen for: Often it's good. You're sending a message with Lin selected, and while it's on its way you switch to Zhou. That one should still go to Lin.

**Step 3**

Tell me only what's wanted and let me think first. Work out the new number yourself, put it in a variable, then use that for `setLeft` and for printing.

If I'm stuck: how is the new number worked out? Give it a name, such as `next`. Use `next` in both places.

Ask before moving on: Why doesn't React just change `left` straight away?

Listen for: Then the number would change halfway through a function, and the page might be half new and half old.

**Watch for**

Thinking `setLeft` is slow, and adding a `setTimeout` to wait for it. Putting `await` in front of `setLeft`, which has nothing to wait for. Moving it outside the component just to read the new number.

### Quick check answers (for the AI only)

1. Still the old one. `setLeft` asks for a new drawing, and this one keeps the value it started with.
2. 3, and then 2. Each function keeps the value from the moment it was made, however late it runs.
3. Work it out first and put it in a variable, such as `const next = left - 1`, and use `next` in both places.

### Explain it back

1. A workmate says, "`setState` is asynchronous, that's why you read the old one." What does that leave out?
2. Why does console.log show the old state?

For the AI only: It isn't only a matter of being late. The value this function holds is always the one from the drawing it was made in, and it won't change however long you wait. State is fixed for each render. Setting it asks React for a new render, but the running function still has the old value.

### Next

Several state updates in a row
