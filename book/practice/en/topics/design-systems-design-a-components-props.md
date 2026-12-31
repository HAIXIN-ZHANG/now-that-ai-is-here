---
name: Design a component’s props
line: It’s primary and it’s dangerous, it’s big and it’s small. What kind of button is this?
need: Writing React components with props, and knowing what `...rest` is
time: 40 min
out: A Button that’s hard to use wrongly, and says so when you do
where: react-signup
checked: 2026-12-26
---
## Explanation

The first time you have a shower at somebody else’s place, you spend five minutes coming to terms with the taps.

One lever, two knobs, and a button on the wall. Not one of them has a word on it.

### Two knobs, four ways to turn them

When you write a component, you’re putting in taps for other people to use. The props it takes are the knobs.

Leave React for now and look at a plain function. The idea’s the same. Make a new empty folder, save this as `shower.mjs` and type `node shower.mjs`. The next few pieces go in files of their own and run the same way:

```js
function shower({ hot, cold }) {
  let water = 'whatever was in the pipe';
  if (hot) water = 'hot water';
  if (cold) water = 'cold water';
  return water;
}

console.log(shower({ hot: true }));
console.log(shower({ hot: true, cold: true }));
console.log(shower({ cold: true, hot: true }));
```

It prints:

```text
hot water
cold water
cold water
```

Hot and cold at once: what sort of water is that? Here it’s cold, because the `cold` line comes later. If somebody else had written it, it might be hot. Whoever wrote it never thought anyone would turn both on, and whoever uses it isn’t going to go and read the code inside.

You can only ever have one or the other, and it’s been given two switches. That makes four ways to turn them. One of the four makes no sense, and anyone can turn it that way.

### Change to one knob

```js
function shower({ heat = 'warm' } = {}) {
  const water = { cold: 'cold water', warm: 'warm water', hot: 'hot water' };
  return water[heat];
}

console.log(shower());
console.log(shower({ heat: 'hot' }));
console.log(shower({ heat: 'boiling' }));
```

It prints:

```text
warm water
hot water
undefined
```

One `heat` with three positions, and “hot and cold at once” can’t even be said. The best warning is one nobody needs, because they can’t get it wrong.

Say nothing at all and it’s warm. For a default, pick the one most people want, and the one that hurts least when something slips. If it came out scalding, nobody would ever shower at your place again.

It isn’t that you can’t use a true-or-false switch. The light’s on or the light’s off, there are only two, and it doesn’t fight with anything else. That’s a good use for one.

### Turned to somewhere that isn’t there

That last one, `boiling`, wasn’t stopped. It gave back an `undefined` without a word. All the person using it sees is that there’s no water, and they think it’s been cut off.

Have it say something: what it was turned to, and what it can be turned to. How to say it is in the exercise. In a project with TypeScript, people can see the red line while they’re still writing, and that’s earlier again.

### What everyone already knows how to turn

Hot on the left, cold on the right, wherever you go. If yours is the other way round, people will still burn themselves, even with a note stuck beside it.

Everyone already knows how to use a button in HTML. What it does when it’s clicked is called `onClick`, and when it can’t be used that’s `disabled`. When you make one of your own, it’s best to go on calling them that, and not to come up with an `onPressed`.

There’ll be other attributes you haven’t thought of, and people will write them. Don’t quietly throw them away:

```js
function lamp({ colour = 'yellow', ...rest }) {
  return { colour, ...rest };
}
function deafLamp({ colour = 'yellow' }) {
  return { colour };
}

console.log(lamp({ title: 'Bedside lamp', disabled: true }));
console.log(deafLamp({ title: 'Bedside lamp', disabled: true }));
```

It prints:

```text
{ colour: 'yellow', title: 'Bedside lamp', disabled: true }
{ colour: 'yellow' }
```

`...rest` is “everything else”, all the ones that weren’t called by name. The first lamp passed them on just as they came. The second lost `disabled`. Whoever wrote it thinks the lamp’s off. It’s still on, and nobody’s told them.

### Could we have one more knob?

Somebody comes and asks whether you could add a `slightlyWarmer`. Next month somebody else wants `warmerOnSundays`. None of them sounds unreasonable.

A knob’s easy to put on and hard to take off, because by then somebody’s turning it every day. Ask first what sort of shower they’re after. Often, a few questions in, it turns out that the one you’ve got will do, or that it’s a matter for their own house, and a short bit of pipe at their end would sort it out.

When three places come asking for the same thing, sit down and talk about it. And don’t forget to ask, when you do, whether the new knob fights with the old ones.

## Topic · Design a component’s props

### Before we start

1. When you use a component someone else wrote, which kind gives you the biggest headache?

### Starting code

This group carries on with the project from the React group, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

Look at `src/App.jsx`, `src/Button.jsx` and `src/ui.css` first. The last two may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Then open `src/main.jsx` and delete the line `import './index.css'`. If it's already gone, there's nothing to do. Those are the styles that came with the project, and if they stay they'll get mixed in. Then write the files below, making any that aren't there yet.

`src/App.jsx`:

```jsx
import { Button } from './Button.jsx';
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>Weekend courses</h1>
      <p>English <Button primary big text="Sign up" onButtonClick={() => console.log('Sign up: English')} /></p>
      <p>Maths <Button primary danger text="Cancel my place" onButtonClick={() => console.log('Cancel: Maths')} /></p>
      <p>Physics <Button big small text="Change time" onClick={() => console.log('Change time: Physics')} /></p>
      <p>Coding <Button primary text="Full" disabled onButtonClick={() => console.log('Sign up: Coding')} /></p>
      <p>Geography <Button primary color="#e8c547" text="Sign up" onButtonClick={() => console.log('Sign up: Geography')} /></p>
      <p>English <Button small icon="×" aria-label="Stop showing English" onButtonClick={() => console.log('Stop showing')} /></p>
    </main>
  );
}
```

`src/Button.jsx`:

```jsx
export function Button({ primary, danger, big, small, color, text, icon, onButtonClick }) {
  let className = 'button';
  if (primary) className += ' button-primary';
  if (danger) className += ' button-danger';
  if (big) className += ' button-big';
  if (small) className += ' button-small';

  return (
    <button className={className} style={{ background: color }} onClick={onButtonClick}>
      {icon} {text}
    </button>
  );
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.button { min-height: 44px; padding: 0 20px; border: 1px solid #75828e; border-radius: 8px; background: #ffffff; color: #1c2733; font: inherit; }
.button-primary { background: #1f5a96; color: #ffffff; }
.button-danger { background: #a3282c; color: #ffffff; }
.button-big { min-height: 56px; font-size: 1.25rem; }
.button-small { min-height: 32px; font-size: 0.875rem; }
.button:disabled { background: #ffffff; color: #1c2733; border-style: dashed; }
```

### Quick checks

1. (Step 1) `<Button big small>`. Will it be big or small?
2. (Step 2) How many combinations can you make with four switches?
3. (Step 3) Your `Button` takes `size` and hands nothing else on. A colleague writes `onClick` on it. What happens when it's clicked?

### Goals

- Take switches that fight with each other and change them into one prop with fixed choices.
- Have your own component accept the attributes of the original tag, and say which ones you leave out on purpose.

### Leave out

Limiting the allowed values with TypeScript, and how to release a version when one change affects many projects.

### References

<https://react.dev/learn/passing-props-to-a-component>
<https://react.dev/reference/react-dom/components/common>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at every button and click it, and note down where it isn't what the writer had in mind | You've found at least four: switches that fight, one that does nothing, a disabled that has no effect, one you can't read |
| 2 | Change the four switches to `variant` and `size`, each with a default | You can't write a button that's both big and small. You can say how many combinations it went down from and to |
| 3 | Change `text` and `icon` to `children`, `onButtonClick` to `onClick`, and hand on everything else with `...rest` | "Change time" does something when clicked, "Full" can't be pressed, and "×" has a name in Inspect |
| 4 | Take out `color`. When the `variant` is wrong, say so clearly in the Console | Write `variant="blue"` and there's a sentence in the Console that makes sense. You can say how you'd answer "I just want it yellow" |

### Tutor notes and answer key (for the AI only)

**Step 1**

Be a workmate who uses this component, and only look at what's written and what comes out. Of the six, only the first is right. "Cancel my place" is both primary and dangerous. "Change time" is big and small, and does nothing when clicked. "Full" has `disabled` on it and can still be clicked. White on yellow can't be read. The name for "×" wasn't handed on. Not one of them gives an error.

If I'm stuck: click each one and see which line is missing in the Console. Look at "Full" in Inspect. Does it have `disabled`? Is there an `onClick` among the parameters of `Button`?

Ask before moving on: With both big and small, why does it happen to be small?

Listen for: Both were added to the class names, and in the CSS small is written later and covers big. Change the order and it changes. It's pure luck.

**Step 2**

When only one of several can be chosen, it shouldn't be several switches. Four switches make sixteen combinations, and most of them mean nothing. Change to two choices, `variant` with three and `size` with three, which is nine, and every one makes sense. Give the default to the one that's used most and does the least harm.

If I'm stuck: `variant = 'secondary'`, `size = 'medium'`. `secondary` is how `.button` looks already, so it needs no more styles. For the class names use `` `button button-${variant} button-${size}` ``. Change them one at a time in `App`, and look after each one.

Ask before moving on: When is a true-or-false switch the right thing after all?

Listen for: When there really are only yes and no, and it doesn't fight with anything else, like `disabled` and `loading`.

**Step 3**

Your workmates already know how to use `<button>`. Let them write it the way they're used to and have it work. The names follow the original tag: use `onClick`, and don't make up an `onButtonClick`. The words and the icon go in the middle, with `children`. Whatever isn't listed goes to the `<button>` inside with `...rest`, and then `disabled` and `aria-label` both get through.

If I'm stuck: write the parameters as `{ variant = 'secondary', size = 'medium', type = 'button', children, ...rest }`. `<button {...rest} type={type} className={…}>`, with your own written after, so they can't be covered up. For "×", look at its name under Accessibility in Inspect.

Ask before moving on: Could you do without `...rest` and list them one by one?

Listen for: Yes, but you'll always miss some, and there's no error when you do, just like `disabled` a moment ago.

**Step 4**

Every opening you make is one more use you have to look after for good. If any colour can be passed in, nothing's been agreed on, and nobody's looking after the contrast either. Take it out, then give whoever gets it wrong a sentence: `if (!VARIANTS.includes(variant)) console.error('Button has no such variant: ' + variant);`.

If I'm stuck: `const VARIANTS = ['primary', 'secondary', 'danger'];`, outside the component. Write a `variant="blue"` on purpose and try it. Which of the ones you have should Geography change to?

Ask before moving on: A workmate says, "This event really needs a yellow one." What do you answer?

Listen for: Ask first what they're trying to solve. If it's only for once, write it on that page and keep it out of the component. If several places want it, talk about adding one, and settle the contrast at the same time.

During development the sentence turns up twice, or as one line with a 2 beside it. That's `StrictMode` working it out an extra time on purpose, not a mistake.

**Watch for**

Leaving the old props in "to make it easier", so the two ways of writing live side by side for ever. Writing `{...rest}` after `className`, so that when somebody passes a `className` in, the whole look is gone. Adding a prop for every small difference, and ending up with thirty.

### Quick check answers (for the AI only)

1. Whichever rule comes later in the CSS wins, and that's pure luck. One `size` can't say both.
2. Sixteen, and most of them make no sense.
3. Nothing, and there's no error either. Pass everything else on to the `<button>` inside.

### Explain it back

1. What makes a component pleasant to use? Say it from the side of the person using it.
2. How do you decide on a component's props?

For the AI only: Write it the way you're used to and it's right, you can't write a look that makes no sense, and it tells you when you get it wrong. I use one prop with fixed choices instead of several booleans, I keep the native names like onClick, and I pass the other attributes through. I only add a prop when several places really need it.

### Next

Compound components: Card and Dialog
