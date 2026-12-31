---
name: Use ready-made unstyled components
line: You wrote a menu and it’s fine with a mouse. You press an arrow key, and nothing.
need: Writing React components, and installing things with npm
time: 45 min
out: A “More” menu that works with a keyboard and looks like your own site
where: react-signup
checked: 2026-12-26
---
## Explanation

You want to make your own wall clock.

You saw a board into a circle, sand it, paint twelve numbers on it, and at three o’clock you paint a cat. The movement you buy. It’s a black box the size of your palm, with a battery in the back.

Nobody’s going to say you didn’t make that clock.

### What you see, and what’s round the back

The cat’s yours. Whether it keeps time is up to the movement.

Some things on a web page are like that. Click, and a small window opens. To look at, it’s a white background and a few words. Round the back there’s a heap to do. It has to close on Esc, close when you click somewhere else, sit on top of everything, and not get half of it cut off.

For some of these, the browser comes with a movement. Make a new empty folder, save this as `clock.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Wall clock</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .box { height: 40px; overflow: hidden; }
</style>
<div class="box">
  <button popovertarget="back">Look round the back</button>
  <div id="back" popover>One AA battery, changed last October.</div>
</div>
</html>
```

Click “Look round the back” and the little window comes out. Press Esc and it closes. Open it again and click an empty spot, and it closes too. The `.box` round it is only 40 pixels high and says to cut off whatever sticks out. The little window’s all there anyway, because it’s been put on the very top layer.

You haven’t written a line of JavaScript.

### You still paint the cat

The look it comes with is very plain, a black border, bang in the middle. Add this in front of `</style>`:

```css
#back {
  padding: 24px; border: 0; border-radius: 16px;
  background: #22403a; color: #f6efe0;
}
#back::backdrop { background: rgb(0 0 0 / 0.4); }
```

It looks completely different, and Esc still closes it.

Something that only looks after how a thing moves, and not how it looks, is called unstyled, or headless. A black box hasn’t got a face, of course. The face is your job.

### Which spindle do the hands go on?

The browser only comes with a few. For a menu you can go up and down with the arrow keys, or a list that narrows as you type, you have to install a movement somebody else has made, such as [Base UI](https://base-ui.com/react/overview/quick-start).

Round the back a movement looks complicated. At the front there are only a couple of spindles sticking out, waiting for you to push the hands on. An unstyled component has a few places like that too. Whether it’s open, which item you’re on, it’s all written on the tag as attributes, often starting with `data-`. You write your styles to follow the attributes, and wherever it turns, the look follows.

So the first thing to do after installing one isn’t to write styles. It’s to open Inspect, press the arrow keys, and watch which attribute moves.

### Building a movement yourself

You could write the whole thing. It’s a menu. Click and it comes out, click again and it goes back. Ten lines.

With the ten-line one, people with a mouse see nothing wrong. Then somebody presses an arrow key. Somebody presses Esc. Somebody chooses an item, presses Tab, and lands at the very top of the page. You patch one, then another, and by about the fifth you remember that a movement costs fifteen dollars.

And there are some you’ll never hear about. A screen reader has to know that this is a menu, how many items it has and which one you’re on. It makes no sound and gives no error when that’s missing. Only the people who need it know.

Building one yourself to find out how it goes round is well worth it. For the one on the lounge room wall, buy one.

### You don’t have to buy everything

If all the wall needs is a calendar, don’t go and buy a movement. To choose one of five cities there’s `<select>`, which comes with the browser, and on a phone it even brings up the system’s own picker. To ask “are you sure?” there’s `<dialog>`. Have a look round the house first.

If you do have to buy, check a few things. Is anybody still mending it? Does it say clearly how the keyboard works? How much heavier does it make the page?

And don’t walk off when it’s in. Stand in front of the clock for a minute and go through Tab, Esc and the arrow keys. The movement may be fine, but if the hands have gone on crooked, it still won’t tell the right time.

## Topic · Use ready-made unstyled components

### Before we start

1. A drop-down menu. How long do you think it takes to write one? Apart from opening and closing, what else has to be looked after?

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

function MoreMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="menu">
      <button className="trigger" onClick={() => setOpen(!open)}>More</button>
      {open && (
        <div className="popup">
          <div className="item" onClick={() => console.log('Change time')}>Change time</div>
          <div className="item" onClick={() => console.log('Add a person')}>Add a person</div>
          <div className="item" onClick={() => console.log('Cancel my place')}>Cancel my place</div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <h1>My sign-ups</h1>
      <p>English, Saturday 10:00</p>
      <MoreMenu />
      <p><a href="#help">Before you come</a></p>
    </main>
  );
}
```

`src/ui.css`:

```css
:root { --page: #ffffff; --text: #1c2733; --line: #75828e; --hover: #eaf1f8; --action: #1f5a96; }
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--page); color: var(--text); }
.menu { position: relative; }
.trigger { min-height: 44px; padding: 0 20px; border: 1px solid var(--line); border-radius: 8px; background: var(--page); color: var(--action); font: inherit; }
.popup { padding: 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--page); }
.menu .popup { position: absolute; top: 52px; left: 0; }
.item { padding: 12px 16px; border-radius: 4px; }
.item:hover { background: var(--hover); }
```

### Quick checks

1. (Step 1) The menu's open. What should happen when you press Esc, click somewhere else, or press an arrow key?
2. (Step 3) In "unstyled component", what does "unstyled" mean?
3. (Step 4) You only need a paragraph that opens when somebody clicks on it. Should you install a component library?

### Goals

- Say what a menu has to look after besides its looks, and check it with a keyboard.
- Replace your own with a ready-made unstyled component, and dress it in your own tokens.

### Leave out

Writing an accessible menu from scratch, component libraries that come with styles, and submenus.

### References

<https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/>
<https://base-ui.com/react/overview/quick-start>
<https://base-ui.com/react/components/menu>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try the hand-written menu with only the keyboard, then click somewhere else, and list what's wrong | You've listed at least five, each saying what you pressed, what should happen and what happens now |
| 2 | Install Base UI, follow its documentation to replace the menu, and go through the same list again | Every point on the list has been tried again, with the result now written beside it |
| 3 | Put your own styles on it, so you can tell which item you're on with the mouse and with the arrow keys | Go along with the arrow keys, and the item you're on has a background. Tab to "More" and it has a focus ring |
| 4 | Move it into your own `MoreMenu.jsx`, then decide whether four jobs need a library | There's no `@base-ui` in `App.jsx`. Each of the four jobs has a one-sentence reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

Put the mouse down and try it with the keyboard. The W3C has written what a menu should do. When it opens the focus goes to the first item, the arrow keys go up and down, Enter chooses, it closes when something's chosen, Esc closes it, and the focus goes back to the button. This hand-written one opens, and does none of the rest.

If I'm stuck: Tab to "More", press Enter, then press down. Press Esc, then click the heading, and see whether it closes. Choose "Add a person". Did it close? Then look in Inspect. What tag is each item?

Ask before moving on: Change each item to a `<button>`. Is that enough?

Listen for: You can get to them with Tab, so it's a bit better. But the arrow keys, Esc, closing on a click elsewhere and the focus going back are all still missing.

**Step 2**

Plenty of people have written these things and been improving them for years. You can borrow only the behaviour, and not the looks. In another terminal run `npm install @base-ui/react`, then `import { Menu } from '@base-ui/react/menu';`. It's put together from pieces: `Menu.Root` goes round `Menu.Trigger`, and round `Menu.Portal` with `Menu.Positioner`, `Menu.Popup` and `Menu.Item` inside. `Portal` puts the menu at the outermost level of the page, so other boxes can't cover it or cut it off.

If I'm stuck: open the Menu page from the references first, and look at how the first example is put together. Pass `className` as before, and change all three items to `<Menu.Item className="item" onClick={…}>`. The `open` state and the `div` round it both go, because it looks after that itself.

Ask before moving on: The menu's now at the outermost level of the page. Does the old `.menu .popup` rule still work?

Listen for: No, it isn't inside `.menu` any more. The position is up to `Positioner`, and that rule can be deleted.

The first time you use it, follow its quick start page and add `isolation: isolate;` to `#root`. Only then is the menu sure to be on top.

**Step 3**

Unstyled means it brings no colours and no spacing. The looks are all up to you. When you go along with the arrow keys there's no `:hover`. It writes `data-highlighted` on the item you're on. Write your style for that, and mouse and keyboard are the same: `.item[data-highlighted] { background: var(--hover); }`.

If I'm stuck: open the menu, look at the items in Inspect, press the arrow keys, and see which attribute runs along. The old `.item:hover` can be replaced. Use `:focus-visible` for the button's focus ring. The menu's position goes on `Positioner`: `sideOffset={8}` leaves a gap. By default it's centred on the button and sticks out to the left, and with `align="start"` it lines up with the button's left edge.

When you open it with the mouse, no item has a background. That's normal. Press an arrow key and one does.

Ask before moving on: Why not simply use a component library that comes with styles?

Listen for: You can. People often do for internal tools, and it's quicker. When it has to look like your own brand, changing someone else's styles is often more tiring than writing your own.

**Step 4**

Don't have every page using someone else's library directly. Wrap it yourself and show only what this site needs, for example `<MoreMenu items={[…]} />`. If you change libraries later, you change one file.

If I'm stuck: make a new `src/MoreMenu.jsx`, where each item has a name and what to do when it's clicked. Keep everything to do with `@base-ui` in this file. Then decide on these four jobs: choosing one of five cities, confirming whether to cancel, finding one of three hundred courses while typing, and choosing a date. Think first whether the browser already has one.

Ask before moving on: Before you install a library, what do you look at?

Listen for: Whether anyone's still looking after it, whether it's clear about keyboards and screen readers, how much bigger it makes the page, and how hard it would be to replace.

The four can be answered like this. A `<select>` for the city, a `<dialog>` for confirming, try `<input type="date">` first for the date, and only finding while typing is worth a library. If the reasoning holds up, it's right.

**Watch for**

Not testing any more once there's a library. If the styles are wrong you still can't tell where the keyboard's got to. Installing a whole set for the sake of one menu. Following a guide for another version, where the names don't match. Go by the documentation for the version you installed.

### Quick check answers (for the AI only)

1. Esc closes it and the focus goes back to the button. Clicking somewhere else closes it too. The arrow keys move up and down.
2. It brings the behaviour and the keyboard, and leaves the colours and spacing to you.
3. No. `<details>` comes with the browser and does the job, and it works from the keyboard.

### Explain it back

1. Explain it to your boss. A menu looks so simple. Why use someone else's library?
2. Why would you use an unstyled component library?

For the AI only: The part you see is simple. The part you don't, the keyboard, the focus and screen readers, is hard, and other people have been fixing it for a long time. The looks are still ours. It handles the hard behaviour, like keyboard control and focus, and I keep full control of the styling. I still test it with a keyboard myself.

### Next

From Figma to code: keep them matching
