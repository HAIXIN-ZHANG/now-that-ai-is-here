---
name: Build a Button: sizes, variants and states
line: You only wanted to save it for later, and the form went off.
need: Writing React components with props, and using CSS variables
time: 45 min
out: A Button with three variants, two sizes and a full set of states
where: react-signup
checked: 2026-12-26
---
## Explanation

You’re at a friend’s front door. You press the bell.

You don’t hear anything. Is it broken, or did it ring inside where you can’t hear it? Would pressing again be a bit much?

You stand there with your hand in the air.

### A button has to answer

Make a new empty folder, save this as `bell.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Doorbell</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .bell {
    min-height: 44px; padding: 0 24px; font: inherit;
    border: 2px solid #2f5d50; border-radius: 8px;
    background: #2f5d50; color: #ffffff;
  }
</style>
<button class="bell">Ring</button>
<button class="bell" disabled>Ring</button>
</html>
```

Click the first one and it doesn’t stir. The second has `disabled` on it and can’t be pressed at all, and it looks just like the first.

That’s often all there is in a design: one button, calm and quiet, before anybody’s touched it. A real one goes through several looks in a day.

### The looks it has in a day

Add this in front of `</style>`:

```css
.bell:hover { background: #24493f; }
.bell:active { background: #17312a; }
.bell:focus-visible { outline: 3px solid #b5502b; outline-offset: 3px; }
.bell:disabled {
  background: #ffffff; color: #5b6770;
  border-style: dashed; border-color: #5b6770;
}
```

Try them one at a time:

- **Move the mouse over it** and it goes a little darker. It’s saying, yes, this is the one. That’s `:hover`.
- **Press and hold** and it goes darker still. It’s saying, got it. That’s `:active`.
- **Come to it with the Tab key** and there’s a ring round it. It’s saying, you’re standing at my door now. That’s `:focus-visible`.
- **The second one** has a dashed line and a white background. It’s saying, not today. That’s `:disabled`.

The order matters. While you’re pressing, the mouse is over it too, so both rules count, and the one written later wins. Move `:active` above `:hover`, and nothing changes when you press.

There’s no such thing as moving the mouse over it on a phone. A finger arrives and it’s a press. So don’t put anything important only in `:hover`.

### One more, the one designs leave out most

It’s already ringing inside, and somebody’s getting up off the couch. What should the bell look like in the meantime?

Sending a form, downloading, paying: they all have a stretch like that. It’s when silence is worst, because if nothing stirs people press again. So there has to be a look for “working on it”, and changing the words will do: “Fetching someone…”

The hard part comes after. If it’s pressed again now, it mustn’t ring twice. And someone using a keyboard mustn’t lose track of where they are because it’s changed its look. Popping a `disabled` on it seems to settle both. Whether it really does, you’ll see in the exercise.

### Some bells need to be louder

There may be more than one button on a door. Ring the bell, leave a message, set off the fire alarm. If all three look the same, somebody in a panic presses the wrong one.

So there are a few kinds, and in code they’re often called `variant`. What sets them apart isn’t colour. It’s weight:

- The one you most want pressed is solid, and one of those in an area is enough.
- One that can also be pressed has only a border.
- One that can’t be taken back is another colour, and the words make it plain too.

If a fourth blue turns up in the design, ask a question first. Which one is it heavier than, and which is it lighter than? If nobody can say, they haven’t worked out yet which kind it is.

### How big is a finger?

Don’t make up the size on the spot either. Offer two or three with names, `medium` and `small`. Small may be small, but not so small that you can’t hit it. One line in the accessibility standard says [at least 24 by 24 pixels](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), with some exceptions when there’s enough space round it. For the ones that get pressed a lot, most people make them about 44.

Write `min-height`, not `height`. “Ring” fits nicely. One day it becomes “Press here to call the building manager”, and somebody makes the browser’s text a size bigger. With a fixed height, the words spill out of the bell.

## Topic · Build a Button: sizes, variants and states

### Before we start

1. Apart from its everyday look, what other looks does a button have?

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

Look at `src/App.jsx` and `src/ui.css` first. The second may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Then open `src/main.jsx` and delete the line `import './index.css'`. If it's already gone, there's nothing to do. Those are the styles that came with the project, and if they stay they'll get mixed in. Then write the files below, making any that aren't there yet.

`src/App.jsx`:

```jsx
import { useState } from 'react';
import './ui.css';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    await wait(2000);
    setSending(false);
    console.log('Signed up');
  }

  return (
    <main>
      <h1>English</h1>
      <form onSubmit={handleSubmit}>
        <label>Name <input required /></label>
        <button>Sign up</button>
        <button>Save for later</button>
      </form>
      <h2>Already signed up</h2>
      <p>Maths, Sunday 14:00 <button>Change time</button> <button>Cancel my place</button></p>
    </main>
  );
}
```

`src/ui.css`:

```css
:root {
  --page: #ffffff;
  --text: #1c2733;
  --line: #75828e;
  --action: #1f5a96;
  --action-strong: #17466f;
  --danger: #a3282c;
  --danger-strong: #7d1d20;
  --on-action: #ffffff;
}
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--page); color: var(--text); }
```

### Quick checks

1. (Step 1) A `<button>` in a form has no `type`. What happens when it's clicked?
2. (Step 3) Why use `:focus-visible` and not `outline: none`?
3. (Step 4) While it's submitting, the button gets `disabled`. What happens to someone using a keyboard?

### Goals

- Make a Button whose variant and size are each picked from a few fixed choices.
- Give it all five states: hover, pressed, focus, disabled and loading.

### Leave out

Buttons with only an icon. How open the props should be, which the next topic does.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible>
<https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Fill in the name, click "Save for later", wait two seconds and look at the Console. Write a `Button` that doesn't submit by default, and use it for all four buttons | Click "Save for later" and "Signed up" no longer turns up in the Console. Click "Sign up" and it still does |
| 2 | Add `variant` and `size`, with the styles in `Button.css` | "Sign up" is the main one, "Save for later" and "Change time" are secondary, and "Cancel my place" is the dangerous one. The two at the bottom are a size smaller |
| 3 | Make hover, pressed, keyboard focus and disabled | Go through once with the mouse and once with the Tab key, and each time you can tell where you are. You can see at a glance that the disabled one can't be pressed |
| 4 | Add `loading`. Do it with `disabled` first, see where the focus goes, then change it | While it's submitting the button says "One moment…". Press Enter several times and it signs up only once, and the focus is still on it |

### Tutor notes and answer key (for the AI only)

**Step 1**

The four buttons look alike, and "Save for later" sends the form off as well. See that fault first. In a form, a `<button>` with no `type` is `submit`. In the component, change the default to `button`, and have the one that should submit say `type="submit"` itself.

If I'm stuck: make a new `src/Button.jsx` with `export function Button({ type = 'button', children, ...rest })`. Inside is `<button {...rest} type={type}>{children}</button>`. `...rest` gathers up everything you didn't list and hands it to the `button` inside just as it came, which is why `onClick` doesn't get lost.

Ask before moving on: Why not have `submit` as the default?

Listen for: When somebody forgets to write it, "nothing happens" is easier to notice than "it quietly went off", and does no harm.

**Step 2**

A variant isn't just picking a colour. It says how much this button matters. `variant` is one of `primary`, `secondary` and `danger`, `size` is one of `medium` and `small`, and both have a default. Join them into class names: `` `button button-${variant} button-${size}` ``. What they share goes in `.button`, and what differs goes in its own.

If I'm stuck: this is how they look. The main one is solid blue, the secondary one is white with a border, the dangerous one is solid red. The colours already have names in `ui.css`. `font: inherit` makes the button's words follow the page. Use `min-height` for the height and not `height`, so it can stretch when there are more words.

Ask before moving on: Could the small button be 20 pixels high?

Listen for: Too small. A finger easily misses. One of the W3C's requirements is 24 by 24 pixels, with exceptions, for example when there's enough space beside it. What we're after here is 44 high for the ordinary button, and never below 24 for the small one.

**Step 3**

The everyday look is only one of them, and often it's the only one the design shows. All four have to be visible: `:hover` is the mouse over it, `:active` is being pressed, `:focus-visible` is the keyboard has got there, `:disabled` is can't be pressed. The focus ring mustn't be taken away. Without it, people using a keyboard don't know where they are.

If I'm stuck: for focus, `outline: 3px solid var(--action); outline-offset: 2px;`. For disabled, don't only make it paler. You could change to a dashed border. Put `disabled` on "Change time" for a moment to have a look, then take it off.

Ask before moving on: You click with the mouse and the focus ring doesn't show. Is it broken?

Listen for: No. `:focus-visible` lets the browser judge. Clicking a button with the mouse usually doesn't show it, and getting there with the keyboard does.

**Step 4**

Do it the handiest way first: `disabled={loading}`, with the words changed to "One moment…". Get to "Sign up" with Tab and press Enter. When it's turned back into "Sign up", don't touch the mouse yet. See whether the focus ring is still on it, then press Tab once more and see where it carries on from. Ask me what I saw.

When a button's disabled it may not be able to hold the focus. Browsers aren't all quite the same, so go by what I see. In Chrome the ring has often gone, and it doesn't come back by itself after submitting. Use `aria-disabled` instead. It tells a screen reader that the button can't be pressed now, and the focus stays put. It doesn't really stop clicks, so you have to do that yourself.

If I'm stuck: `aria-disabled={loading || undefined}`. Take `onClick` out of `rest` and wrap it yourself. While `loading`, `event.preventDefault()` and then `return`. Otherwise `onClick?.(event)`. Give `.button[aria-disabled="true"]` the disabled styles too.

Ask before moving on: Why `preventDefault()` while `loading`? Isn't `return` enough?

Listen for: It's a submit button. With only `return` your own `onClick` doesn't run, and the browser sends the form off anyway.

Add that the button has stopped it, and the server still has to guard against doubles.

**Watch for**

`{...rest}` written last, so a `className` passed in covers up its own. Only doing hover. There's no hover on a phone, so people on phones see nothing at all. Words that get longer while it's loading and push the next button along, so a quick hand presses the wrong one. You can leave it enough width.

### Quick check answers (for the AI only)

1. It submits the form, because that's the default. Write `type="button"` if it's only meant to do something on the page.
2. `outline: none` takes the ring away, and anyone using a keyboard can't see where they are. `:focus-visible` shows it when it's needed, and mostly not on a mouse click.
3. The button may lose the focus. The ring disappears, and they don't know where on the page they are any more.

### Explain it back

1. There's only one blue button in the design. What would you go back and ask about?
2. What states does a button need?

For the AI only: What it looks like for hover, pressed, keyboard focus, disabled and loading, what happens when the words are long, and when to use the secondary kind. Default, hover, active, keyboard focus, disabled and loading. While it's loading I keep the focus on it and ignore extra clicks.

### Next

Design a component's props
