---
name: CSS variables and dark mode
line: You want the blue a little darker. Search finds fifty of them.
need: Write styles with class selectors
time: 30 min
out: A page that goes dark and light with the system
checked: 2026-12-25
---
## Explanation

It’s two in the morning and you’d like to know when the first train goes. The phone lights up and the entire room turns white, as if somebody had opened a fridge.

Ten past six. You’ve seen it. So has the person beside you, who is now awake.

### Give the colours names first

Save this little timetable as `night.html` and open it in a browser.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  :root {
    color-scheme: light dark;
    --sky: #ffffff;
    --words: #20262e;
    --signal: #a3341f;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --sky: #14181d;
      --words: #e6e9ec;
      --signal: #f2937f;
    }
  }
  body { background: var(--sky); color: var(--words); }
  .late { color: var(--signal); }
  .board { border: 2px solid var(--signal); padding: 12px; }
</style>
<div class="board">
  <p>06:10 to the coast</p>
  <p class="late">06:40 to the mountains, delayed</p>
</div>
```

Look only at the first `:root` for now. The things that begin with two hyphens are custom properties. Most people call them CSS variables. `--signal` is the name, and after it comes the colour it has at present. Where you want to use it, you write `var(--signal)`, which means go and see what’s kept under that name.

`:root` is the outermost layer of the page. Put a name there and anything inside can use it. The delayed train and the frame round the board share one. Change it once and both change.

The name says what the colour is for. It doesn’t say which colour. If you’d called it `--dark-red`, then later on, in the middle of the night, it would have to go around being pale red under that name.

### After dark, only the values change

When the system is set to dark, the browser knows. `@media (prefers-color-scheme: dark)` is how you ask. If the answer’s yes, the part inside counts.

There are three lines in there. Under each of the three names there’s a new colour. Further down, `body`, `.late` and `.board` haven’t been rewritten at all. They only know the names.

You needn’t change your system to see it. In Inspect in Chrome or Edge, press Ctrl or Command with Shift and P, type `dark`, and pick the one that emulates `prefers-color-scheme: dark`. Remember to turn it off when you’ve finished.

The two blocks can’t change places. They’re equally specific, so the later one wins. Move the dark one to the front and the light one covers it straight back up, and at two in the morning it’s broad daylight again.

`color-scheme: light dark` is for the things the browser draws itself, such as scroll bars, input boxes and drop-down menus. With that there, they go dark too.

### Don’t carry the colours straight over

Dark isn’t black and white swapped round. The red for the delay is a different colour on each side, and there’s a number that shows why.

Contrast measures how far apart the text and the background are. The same colour is 1. Pure black on pure white is 21. Text of ordinary size needs at least 4.5.

| Text | Background | Contrast |
|---|---|---|
| Dark red `#a3341f` | White `#ffffff` | 6.84 |
| Dark red `#a3341f` | Nearly black `#14181d` | 2.60 |
| Pale red `#f2937f` | Nearly black `#14181d` | 7.86 |

The middle row is what happens if you forget to change it. “Delayed” is perfectly clear by day, and at night you have to hold it up to your nose. And whoever’s looking at a timetable in the middle of the night is just the person who needs to see it.

You needn’t work it out yourself. In Inspect, select the text and click the little square in front of `color`. The contrast is written under the colour picker. Look at it once in each mode.

### A name can change in just one place

Variables get passed down from the outside in. Give one a new value on the board, and only what’s in the board follows.

```css
.board { --signal: purple; }
```

The delay and the frame both turn purple. If anything outside the board uses `--signal`, it isn’t affected. When one part of the page should look different, this is less trouble than copying out all the rules inside it.

### Get it wrong and it says nothing

CSS doesn’t report what it doesn’t recognise. It simply takes no notice.

| You wrote | What you get |
|---|---|
| `color: --signal` | No `var( )`, so the whole line is void. The text has the colour of the layer outside. |
| `color: var(--singal)` | A misspelt name with nothing under it. Again the colour of the layer outside. |
| `color: var(--singal, orange)` | What comes after the comma is a spare. It can’t find the name, so it’s orange. |
| One place still says `#20262e` | By day you can’t tell. In dark mode it’s nearly black writing on nearly black, as though nobody had written anything. |

The last one happens most. When you’ve finished, search the file for `#`. Apart from the two `:root` blocks there shouldn’t be any left.

## Topic · CSS variables and dark mode

### Before we start

Is your phone always dark, or only after sunset? Where do you set that?

### Starting code

Have me make a new folder called css-dark, open it in VS Code and create these two files.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header><h1>Course enrolment</h1></header>
    <main>
      <article>
        <h2>English</h2>
        <p class="note">Sunday 10:00</p>
        <button>Enrol</button>
      </article>
      <article>
        <h2>Maths</h2>
        <p class="note">Saturday 14:00</p>
        <button>Enrol</button>
      </article>
    </main>
  </body>
</html>
```

style.css

```css
body { margin: 0; padding: 16px; background: #ffffff; color: #1c2733; }
h1 { color: #1f5a96; }
article { background: #f2f5f8; border: 1px solid #c9d3dd; padding: 16px; margin-bottom: 16px; }
.note { color: #55636f; }
button { background: #1f5a96; color: #ffffff; border: 0; padding: 12px 20px; }
```

### Quick checks

1. (Step 1) The main colour changes from blue to green. What's the trouble with a variable called `--blue`?
2. (Step 2) Inside `prefers-color-scheme: dark`, do you have to write the rules for `body` and the buttons again?
3. (Step 3) Grey text is easy to read on white. You make the background black and leave the grey alone. Is that all right?

### Goals

- Name the colours I use again and again, so one change reaches them all.
- Switch to a second set with the system setting and keep both easy to read.

### Leave out

Building a switch, remembering the reader's choice and a full design system.

### References

<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme>
<https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Replace every colour with a variable, leaving the look as it is | Apart from the block at the top there's no `#` left in the file, and one change moves the heading and the buttons together |
| 2 | Use a second set of values when the system is dark | Emulating dark in Inspect turns the whole page dark, and none of the rules below were changed |
| 3 | Check in both modes that the text is easy to read and fix what isn't | Four pieces of text reach a contrast of 4.5 in both modes, with the numbers written down |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give the colours names, use only the names, and write each value in one place. In :root the whole page can use them. A name starts with two hyphens and is used as `var(--name)`. It says what the colour is for, not what it is, because in dark mode the colour changes and the purpose doesn't. If this is new to me, show me the pattern first.

```css
:root { --page: #ffffff; }
body { background: var(--page); }
```

Have me count the colours and where they're used. Possible names are --page, --text, --quiet, --card, --line, --accent and --on-accent. Then I change --accent for a moment and count what follows. If a line silently fails, look for a missing var().

Ask before moving on: White is used twice, for the page and for the text on the buttons. Should they share a variable?

Listen for: No. They only happen to match. In dark mode the page goes dark, and the button text might not.

**Step 2**

The reader has chosen dark in the system and the browser knows. A media query asks. Inside it only the values change, and no rule below is written again. `color-scheme: light dark` in :root takes scroll bars and input boxes along. In Inspect, press Ctrl or Command, Shift and P, type dark and emulate `prefers-color-scheme: dark`. Put `@media (prefers-color-scheme: dark) { :root { … } }` after the first :root, or the light values win again. Start with the page and the text, then do the rest. Turn the emulation off afterwards.

Ask before moving on: One place still has a fixed colour. What happens in dark mode?

Listen for: It doesn't change, and may end up as dark text on a dark background that nobody can see.

**Step 3**

Whether it looks nice is a matter of opinion. Whether it's readable has a number. Text of ordinary size needs at least 4.5 to 1 and large text 3 to 1. Dark isn't a simple reversal. Some people find pure white on pure black harsh, and an accent often has to be lighter on a dark background. The four are the body text, the note, the heading and the text on the buttons. Select each in Inspect and click the small square in front of color. If it falls short, go darker in light mode and lighter in dark mode, and change only the variables. Compare before rounding.

Ask before moving on: The blue is clear on white. Why might it not be on a dark background?

Listen for: Contrast is the difference between two colours. A new background means working it out again.

### Quick check answers (for the AI only)

1. It'd be green under that name. Name it after what it's for, such as `--accent`.
2. No. They only know the names. Give the names new values in there, and everything that uses them follows.
3. You can't tell until you measure it again. The background's changed, so the contrast has too, and both versions have to be readable.

### Explain it back

How many places did you change to take the page from light to dark, and why so few? How did you add dark mode?

For the AI only: Only the values of the variables, since everything else uses the names. I named the colours with CSS variables, changed their values inside a prefers-color-scheme media query and checked the contrast in both modes.

### Next

Transitions, animation and reduced motion
