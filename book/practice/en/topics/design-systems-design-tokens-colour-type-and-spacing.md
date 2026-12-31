---
name: Design tokens: colour, type and spacing
line: 13, 14, 15, 16. Four type sizes squeezed onto one page, and nobody can say why.
need: Using CSS variables
time: 35 min
out: A list of tokens, and a page with no more numbers made up on the spot
where: react-signup
checked: 2026-12-26
---
## Explanation

Moving the sofa knocked a chip out of the wall. You go to the paint shop for a small tin to patch it.

“What colour?”

“White.”

The person behind the counter turns round. There’s a whole wall back there, and all of it is white.

### They’re all white

Make a new empty folder, save this as `wall.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Patching the wall</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .wall { padding: 40px; background: #f4f1ea; }
  .patch { width: 120px; padding: 20px; background: #f1f1ee; }
</style>
<div class="wall">
  <div class="patch">The bit I patched</div>
</div>
</html>
```

Look at either one by itself and it’s white. Put one on the other and it’s a patch.

Pages get written this way too. The first person wants a pale grey and writes `#f4f1ea`. A month later somebody else wants that same pale grey and mixes one by eye. Another month, and there are five on the page, and nobody meant it to happen.

### The tin has a name on it

Later, on the back of the meter box door, you find a bit of paper the painter left. “Lounge: Oat White.”

That’s all you need. Go to the shop, say the name, and it’s that tin.

Add the first line here to the `<style>`, then change the colour in the two places:

```css
:root { --oat: #f4f1ea; }
body { margin: 24px; font-family: system-ui, sans-serif; }
.wall { padding: 40px; background: var(--oat); }
.patch { width: 120px; padding: 20px; background: var(--oat); }
```

The patch has gone, and there are only a few words left.

Give a value that’s been settled a name, and have everyone use the name and stop writing their own. That’s a design token. The word is an old one for something you carry to show you’ve come to the right place. You hand it over, and it matches.

It’s written no differently from an ordinary CSS variable. The difference is in who’s using it. A variable is for my own convenience. A token is something everybody’s agreed on.

If you want the whole house in a cooler white one day, you change the first line. That’s also why you stop and think before you change it. Where else is this tin on the walls?

### Only a few tins on the shelf

The name isn’t even the part that saves the most trouble. That’s having fewer to choose from.

The paint shop has forty whites, and you could stand there for half an hour. The paper on the meter box has three. Five seconds.

Spacing’s the same. How far is the button from the heading? You could write any number from 1 to 100 and each could be defended, so ten people write ten different ones. If there are only four steps:

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 32px;
}
```

Very close, close, ordinary, far. One glance tells you which it is. Every step is twice the one before. There’s no 17 or 18 in between making trouble. You couldn’t see that difference side by side anyway, and all it does is make people hesitate while they write.

Whether it has to be double, or four steps or six, nobody’s laid down. There’s only one principle: you can see at a glance that two neighbouring steps are different. If you can’t, there’s one step too many.

Type sizes work the same way. A page usually has only a few: the heading, the smaller heading, the text, and the small print in the corner.

### One letter out

You can misspell a name too. On the patch’s line, write `--ota` for `--oat` and refresh.

You still can’t see the patch, and everything looks normal. If you weren’t watching for it, it’d go straight past you. In fact that bit hasn’t been painted, and what’s showing is the wall behind. Put it somewhere with a photo behind it, and you’d find the words floating on the photo.

The browser can’t find `var(--ota)`. There’s no error and no warning, and that line counts as not written. If you want to see it, select the patch in Inspect and look at `background-color` under Computed. It says `rgba(0, 0, 0, 0)`, which means completely see-through, nothing there.

Change it back when you’ve seen it.

### Keep the paper where people can find it

Why was that bit of paper on the back of the meter box door? The painter thought it was the safest place. So nobody knew it was there until the day the sofa moved.

Tokens need a place everybody knows about too, usually a file of their own. Before you write a colour, go and see whether it’s there. If it isn’t, don’t rush to add one. Try the nearest tin first.

If none of them really will do, then add it, and tell people when you do. Write a quiet little `#f1f1ee`, and there’s another patch on the wall.

## Topic · Design tokens: colour, type and spacing

### Before we start

1. When you're writing styles and want to leave a bit of space, how many pixels do you write? Where does that number come from?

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
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>Weekend courses</h1>
      <p className="notice">No power this Saturday, so Maths moves to Sunday.</p>
      <section className="card">
        <h2>English</h2>
        <p>Saturday 10:00, places left: 3</p>
        <button>Sign up</button>
      </section>
      <section className="card">
        <h2>Maths</h2>
        <p>Sunday 14:00, places left: 5</p>
        <button>Sign up</button>
      </section>
    </main>
  );
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 23px; font-family: system-ui, sans-serif; background: #ffffff; color: #1c2733; }
h1 { margin: 0 0 18px; font-size: 27px; }
.notice { padding: 14px 16px; font-size: 14px; background: #eaf1f8; color: #1d5a94; }
.card { margin-bottom: 15px; padding: 17px; border: 1px solid #c9d3dd; }
.card h2 { margin: 0 0 7px; font-size: 19px; color: #1f5a96; }
.card p { margin: 0 0 13px; font-size: 15px; color: #55636f; }
.card button { padding: 11px 18px; font-size: 16px; background: #1e5b99; color: #ffffff; border: 0; }
```

### Quick checks

1. (Step 1) You find `15px`, `16px` and `17px` on the same page. What do you do with them?
2. (Step 2) The steps are 4, 8, 16 and 32, and somebody asks for 20 between two buttons. What do you suggest?
3. (Step 4) How do you make sure no numbers have been missed on the page?

### Goals

- Take the values made up on the spot across a page and gather them into a few named tokens.
- Switch to the tokens, then use a search to prove none were missed.

### Leave out

Naming by purpose and dark mode, which the next topic does. How to choose a typeface. Exporting tokens to other platforms.

### References

<https://www.designtokens.org/TR/2025.10/format/>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Count how many colours, type sizes and spacings there are in `ui.css` | You've counted five type sizes, nine spacings and three blues that are nearly the same |
| 2 | Gather each into a few steps and write them in a new file, `src/tokens.css` | At most four type sizes and at most four spacings, and only one dark blue left. You can say who each step is for |
| 3 | Import it in `App.jsx`, and change the values in `ui.css` to `var(…)` | The page looks much the same as before. You can say which places moved by a pixel or two |
| 4 | Search for any you missed, then change one token and look | Searching `ui.css` finds no `#`, and `px` only in the one border. Change one spacing and several places change together |

### Tutor notes and answer key (for the AI only)

**Step 1**

The page doesn't look broken, and the values were made up one at a time. Count first, without judging. Type `grep -oE '[0-9]+px' src/ui.css | sort | uniq -c` in the terminal and it lists how many times each pixel value turns up. Type sizes and spacings are mixed together there, so go through the file to sort them out. For colours, change `[0-9]+px` to `#[0-9a-f]+` and run it again.

If I'm stuck: for type sizes, only look at `font-size`. For spacing look at `margin` and `padding`, and don't count 0. Put the three dark blues side by side. Can you see the difference?

Ask before moving on: Can a user tell a spacing of 15 pixels from one of 16? Then where's the harm?

Listen for: Mostly they can't. The harm's to whoever writes it. The next person doesn't know which to copy, and so there's a 17 as well.

**Step 2**

A design token is a name given to a design decision. The point isn't the name. It's that there are only these few to choose from. Spacing often goes in multiples of 4 or 8, with a difference you can see from one step to the next. Use `rem` for type sizes, so they follow when a user makes the text bigger in the browser. 16 pixels is `1rem`.

If I'm stuck: you write it as `:root { --space-1: 8px; }`. For spacing try 8, 12, 16 and 24, and move each old number to the nearest step. Type sizes could be called `--font-small`, `--font-body`, `--font-title` and `--font-page`. Name colours by how they look for now, such as `--blue-600`, where a bigger number is darker.

Ask before moving on: Why not give all nine spacings nine names, just as they are?

Listen for: That only sticks labels on a mess. Whoever writes still doesn't know which to choose.

How many steps and how big has no set answer. If I can give a reason that's fine, and it needn't match the hints.

**Step 3**

Change one kind first, look at the page, then change the next, so that a mistake is easy to find. At the very top of `App.jsx` add `import './tokens.css';`. Without it `var(…)` can't find a value, that line has no effect, and there's no error either.

If I'm stuck: the order could be colours, type sizes, spacing. If you want to compare, take a screenshot of how it was. There's only one `1px`, on the border, and it can stay.

Ask before moving on: One place on the page really needs 20 pixels, and it isn't one of the four. What do you do?

Listen for: Try 16 and 24 first. Most likely one of them will do. If neither really does, and more than one place needs it, talk with everyone about adding a step. Don't quietly write 20.

**Step 4**

Eyes miss things and a search doesn't. `grep -n '#' src/ui.css` should come up with nothing, and `grep -n 'px' src/ui.css` with only the `1px` border.

If I'm stuck: for whatever it finds, see which step it belongs to. Change `--space-3` to `32px` for a moment and see how many places follow. Change it back when you've seen it.

Ask before moving on: Change one token and the whole site changes. That's the good side. What else is it?

Listen for: A risk as well. Before you change it you have to know where it's used, and afterwards you have to look at all of them.

**Watch for**

A name like `--space-16px`, which turns into a lie as soon as the value changes. A misspelled name such as `--sapce-2`, where that line quietly has no effect. In Inspect the spacing will be 0. All the type sizes in `px`, so that when a user makes the browser's text bigger, the page doesn't move.

### Quick check answers (for the AI only)

1. Make them one, most likely 16. Nobody can see the difference, and three of them only make the next person wonder.
2. Try 16 first, and then 32. If neither works in several places, talk about adding a step. Don't write a 20 just here.
3. Search the files for `#` and `px`. Eyes miss things.

### Explain it back

1. Explain to someone who doesn't write code why having fewer to choose from makes the work quicker.
2. What is a design token?

For the AI only: There's one small decision fewer each time, several people end up with the same thing, and a change is made in one place. It's a named design decision, like a colour or a spacing step. Everyone uses the name, so we can change the value in one place.

### Next

Semantic tokens and dark mode
