---
name: Semantic tokens and dark mode
line: You turn the white dark. The page goes black, and you can’t read the button any more.
need: Using CSS variables and useState
time: 45 min
out: A page that can be light, dark or follow the system, and remembers after a refresh
where: react-signup
checked: 2026-12-26
---
## Explanation

There’s a note stuck on the back of every front door in the building. “Trouble with the pipes? Call Ray.”

Last winter Ray retired.

### Thirty flats, thirty notes

Somebody from the building office went from door to door changing them. Twenty-odd flats in, worn out, they missed four. It was those four whose pipes went, that very month.

What the note should have said wasn’t Ray at all. It should have said, “Trouble with the pipes? Call whoever’s on duty.” Who’s on duty is written in one place, downstairs in the lobby. When Ray retires you change that one, and none of the thirty notes has to move.

The same goes for colours. Make a new empty folder, save this as `note.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>The note</title>
<style>
  :root {
    --cream: #fbf7ee;
    --ink: #22303c;
    --rust: #9a3f1d;

    --paper: var(--cream);
    --writing: var(--ink);
    --urgent: var(--rust);
  }
  body {
    margin: 0; padding: 24px; font-family: system-ui, sans-serif;
    background: var(--paper); color: var(--writing);
  }
  strong { color: var(--urgent); }
</style>
<p>Trouble with the pipes? <strong>Turn off the mains first</strong>, then call whoever's on duty.</p>
</html>
```

The top three names say what colour something is: cream, ink, rust. The bottom three say what it’s doing here: paper, writing, the urgent bit.

The first kind are called primitive tokens, and they’re people’s names. The second kind are called semantic tokens, and they’re jobs. The styles on the page only know about jobs. They don’t know who’s doing them.

### A different shift at night

Once you’ve got this layer, dark mode is a change of shift. By day cream plays “paper”. At night it’s somebody darker.

Change the `:root` part to:

```css
:root {
  color-scheme: light dark;
  --cream: #fbf7ee;
  --ink: #22303c;
  --rust: #9a3f1d;
  --night: #1b242c;
  --moon: #e6ebef;
  --peach: #f0a988;

  --paper: light-dark(var(--cream), var(--night));
  --writing: light-dark(var(--ink), var(--moon));
  --urgent: light-dark(var(--rust), var(--peach));
}
```

Not a word has changed in `body` or `strong`. Switch the computer to its dark appearance, then back again, and the two shifts hand over by themselves.

There are two in the brackets of `light-dark()`. The first is the day shift and the second is the night shift. It doesn’t look at the sky itself. It looks at `color-scheme` on the first line, which says that this page has somebody on by day and by night. Delete it and see. At night it’s still the day shift that turns up.

The main browsers from 2024 on all know `light-dark()`. If you have to look after older ones, use `@media (prefers-color-scheme: dark)` and hand out the three jobs again inside it. The idea hasn’t changed.

### The night shift isn’t the day shift with the lights off

Why can’t the urgent bit go on being rust? Do the sum. How far the writing is from what’s behind it has a number, called contrast, and text of ordinary size needs at least 4.5:

| Who’s written on whom | Contrast |
|---|---|
| Rust on cream | 6.33 |
| Rust on night | 2.32 |
| Peach on night | 8.04 |

Rust does a fine job by day. At night it’s as dark as everything round it, and nobody can see it’s there. So at night the urgent bit needs somebody brighter.

Turning every colour round isn’t enough either. You have to look at each pair again. Can you still tell the writing from the bit underneath it?

### It just happens to be the same person

In a small building, it may be Ray who fixes the pipes and Ray who takes in the parcels. Should the two notes be made into one, “Need anything? Call Ray”?

Not yet. Today it happens to be one person. Tomorrow Imani takes over the parcels and Ray still does the pipes, and the combined note is wrong at both ends. Two more names cost nothing.

Don’t go the other way and give every single place one of its own, either. `--third-paragraph-second-line` is thirty notes all over again. When you’re not sure, ask: if this changes one day, will these two always change together, or might they part?

### Some people just like the night shift

And there are people whose computer is light and who want this one page dark. So there has to be somewhere to choose, and the choice has to be remembered.

There’s one more bend in this than you’d think. It’s been remembered all right, and still on a refresh the page flashes white before it turns dark. How to stop the flash is something you’ll meet in the exercise.

## Topic · Semantic tokens and dark mode

### Before we start

1. In the apps you use, what can you choose for dark mode? Is there a "follow the system"?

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

Look at `src/App.jsx`, `src/tokens.css` and `src/ui.css` first. The last two may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Then open `src/main.jsx` and delete the line `import './index.css'`. If it's already gone, there's nothing to do. Those are the styles that came with the project, and if they stay they'll get mixed in. Then write the files below, making any that aren't there yet.

`src/App.jsx`:

```jsx
import './tokens.css';
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>Weekend courses</h1>
      <section className="card">
        <h2>English</h2>
        <p className="quiet">Saturday 10:00, places left: 3</p>
        <p><label>Note <input /></label></p>
        <button>Sign up</button>
      </section>
    </main>
  );
}
```

`src/tokens.css`:

```css
:root {
  --white: #ffffff;
  --grey-100: #f2f5f8;
  --grey-300: #c9d3dd;
  --grey-600: #55636f;
  --grey-800: #2a3846;
  --grey-900: #1c2733;
  --blue-300: #8fbce6;
  --blue-600: #1f5a96;
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--white); color: var(--grey-900); }
h1 { color: var(--blue-600); }
.card { margin-bottom: 16px; padding: 16px; background: var(--grey-100); border: 1px solid var(--grey-300); }
.quiet { color: var(--grey-600); }
.card button { padding: 12px 16px; font-size: 1rem; background: var(--blue-600); color: var(--white); border: 0; }
```

### Quick checks

1. (Step 1) The page background and the words on the button both use `--white`. What goes wrong when you make it dark?
2. (Step 2) A component uses `--blue-600`, and at night that blue is too dark. Why not give `--blue-600` a lighter value at night?
3. (Step 4) You've chosen dark, and on a refresh it's white for a moment before it goes black. Why?

### Goals

- Split tokens into two layers, one saying which colour it is and one saying where it's used.
- Offer three choices, follow the system, light and dark, with no flash on refresh.

### Leave out

High-contrast mode, several brands with a set of colours each, and remembering the choice with server rendering.

### References

<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme>
<https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try changing `--white` to `#1c2733`, see what breaks, then change it back | You can say why one change breaks it: one name is looking after two uses |
| 2 | Add a layer of tokens that say what they're for. `ui.css` uses only that layer, and the look stays the same for now | Searching `ui.css` finds no `--white`, `--grey` or `--blue` |
| 3 | Use `light-dark()` to give each use two colours, and check the contrast | Switch the system to dark and the whole page goes dark, text box included. The contrast of all four pieces of text reaches 4.5 |
| 4 | Add a switch with three choices, remember which was chosen, and don't let it flash on refresh | The system's light and you choose dark, and after a refresh it's dark the whole time. Choose "Follow the system" again and it goes with the system |

### Tutor notes and answer key (for the AI only)

**Step 1**

The easiest idea is that dark mode means changing white to black. Try it. The page background goes dark, but the heading's still dark blue and the card's still light. The words on the button use `--white` too, so they've become dark words on dark blue and you can't read them. `--white` says what colour it is and not what it's for, and it's tied two uses together.

If I'm stuck: where is `--white` used? In dark mode, should those be the same colour? Change it back to `#ffffff` when you've seen it.

Ask before moving on: Then how about writing a second `ui.css` just for dark mode?

Listen for: It works, but from then on every change has to be made twice, and sooner or later one gets missed.

**Step 2**

Add another layer that says only where it's used, and let the components know only that one. The layer above is called primitive tokens, and this new one semantic tokens: `--page: var(--white);`, `--on-action: var(--white);`. The value's the same and there are two names, so that they can change separately later.

If I'm stuck: count the uses on the page. The page background, the card background, lines, text, less important text, headings, button background, words on a button. Write them all in the same `:root` in `tokens.css`. Use `grep -nE 'white|grey|blue' src/ui.css` to see whether you've missed any.

Ask before moving on: The heading and the button are the same blue now. Should they share one `--action`?

Listen for: Apart is safer. They only happen to be the same now. In the dark the heading and the button won't necessarily be.

**Step 3**

Dark mode changes only this layer: the same use, a different colour. First write `color-scheme: light dark;` in `:root`, then `--page: light-dark(var(--white), var(--grey-900));`. The first is for light and the second for dark, and the browser picks. Without `color-scheme` it always uses the first. With it, text boxes and scrollbars change too.

If I'm stuck: in Inspect press Ctrl or Command with Shift and P, type `dark`, and choose to emulate `prefers-color-scheme: dark`. On a dark background blue has to be the light `--blue-300`, and the words on the button change to dark ones. The card's a little lighter than the page background, so use `--grey-800`.

Ask before moving on: In dark mode, could the button keep the old dark blue?

Listen for: Dark blue doesn't stand out on a dark background. If you change to light blue, the words on it have to go dark with it, and then check the contrast again.

The four pieces of text are the heading, the course name, the "Saturday 10:00" line and the words on the button. Select the text, click the little square in front of `color` in Inspect, and it shows the contrast.

**Step 4**

Some people's system is light and they'd still like this site dark. So there are three choices, not two. The choice goes on `<html>`: `document.documentElement.dataset.theme = next;`. In the CSS add two lines: `:root[data-theme='light'] { color-scheme: light; }`, and the same for dark. `light-dark()` follows `color-scheme`, so not one colour has to be written again. With "Follow the system" neither line matches, and it's back to how it was.

If I'm stuck: use a `<select>` with the values `system`, `light` and `dark`. When something's chosen, do three things: update the state, write to `localStorage`, change the `dataset`. The state starts from what's in `localStorage`, and if there's nothing it's `'system'`. If it goes back after a refresh, that's because nobody's written the `dataset` yet. Add a small piece in the `<head>` of `index.html`: `<script>document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'system';</script>`.

Ask before moving on: Why does this small piece go in the `<head>`, and not in a React component?

Listen for: React only runs once its code has been downloaded, so the page would be drawn light first and then turn dark. In the `<head>`, it's settled before anything's drawn.

**Watch for**

Forgetting `color-scheme`, so `light-dark()` is always the light one. One `--grey-600` left in a component, which you can't read in the dark. Offering only light and dark, so that once you've chosen you can never get back to following the system.

### Quick check answers (for the AI only)

1. Both turn dark together, and the words on the button can't be read.
2. Then the name's no longer true, and everything else that uses it changes too. Have the component use `--action`, and give that another blue at night.
3. The page is drawn once in light colours, and your choice only goes on when React has started. It has to go on before the first drawing.

### Explain it back

1. Use the parts in a play and the actors to explain the two layers of tokens.
2. Why do you need semantic tokens for dark mode?

For the AI only: The components only say "the lead". One actor plays it in the light show, another in the dark one, and the script doesn't change. Components use names that describe a role, like page or action. In dark mode I only change which colour each role points to, and no component changes.

### Next

Build a Button: sizes, variants and states
