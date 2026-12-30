---
name: Grid: lining things up both ways
line: Three cards looked fine. Now there are five, and the last two have put on weight.
need: Put things in a row with Flexbox
time: 30 min
out: A grid that stays tidy however many courses you add
checked: 2026-12-25
---
## Explanation

The seed shop has a wall of little drawers. Tomatoes get one, cucumbers get one. Sunflower seeds are bigger, and they get one too.

No carpenter would say, there are only two left for the bottom row, let’s make those drawers wider so they fill the wall. Flexbox would.

### Build the drawers, then fill them

Save this as `seeds.html` and open it in a browser, with the window about 800 wide.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .drawers {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 10px;
  }
  .drawers > div { border: 1px solid; padding: 8px; }
</style>
<div class="drawers">
  <div>Tomato</div>
  <div>Cucumber</div>
  <div>Basil<br>Sow after winter</div>
  <div>Pumpkin</div>
  <div>Sunflower</div>
  <div>Mint</div>
  <div>Carrot</div>
</div>
```

Seven kinds of seed, five in the first row and two in the second. The two in the second row are neither fat nor thin. They’re as wide as the ones above, right underneath the tomatoes and the cucumbers.

Lay out the same seven with Flexbox, letting them wrap when they run out of room and share what’s left over, and you get four in the first row at 192.5 each. The second row has three at 260 each. Nothing lines up from one row to the next. Flexbox does the sums for each row separately. Grid draws the upright lines first, from top to bottom, and every row uses the same ones.

`display: grid` goes on the box that holds the drawers. It looks after the layer directly inside.

### How much is one share?

Swap `grid-template-columns` for something easier to read, `120px 1fr 2fr`. That says three columns. The first is 120. Whatever’s left gets cut into three shares, one for the second column and two for the third.

At 800 wide, take off the 120, then two gaps of 10. That leaves 660. One share is 220, two are 440. An `fr` is one share of what’s left after everyone else has taken theirs.

Three times `1fr` is three equal columns, 260 each. When a fourth thing turns up, it goes into the next row by itself and uses those same three columns.

### Let it count the columns

With a fixed number of columns, a narrow window gets cramped. Put back the line we started with, `repeat(auto-fill, minmax(150px, 1fr))`. That’s a different way to ask. I don’t mind how many columns you make. At least 150 each, as many as will fit, and share out whatever’s over.

- `minmax(150px, 1fr)` means at least 150 and at most one share.
- `repeat(auto-fill, …)` means keep going with that until there’s no more room.

Try the sums for an 800 window. Five columns need `5 × 150 + 4 × 10`, which is 790. That fits. Six need 950. That doesn’t. So it’s five, and the spare 10 is shared out, 152 for each.

Narrow the window slowly. Four columns need 630, so at 629 you’re down to three, and each one jumps to 203. Three need 470, so at 469 there are two. You haven’t written a single `@media`. It changes over at those numbers without being told.

To move where it changes over, change the 150. Find the longest line in there first and see how wide it needs to be to sit comfortably.

### When there are only two

`auto-fill` has a sibling called `auto-fit`. When there’s plenty in there, they do exactly the same. You only see the difference when there isn’t. Go back to 800, leave just the tomato and the cucumber, and try each one.

| You write | Width of each drawer |
|---|---|
| `auto-fill` | 152, with three empty places on the right |
| `auto-fit` | 395. The empty places are folded away and the two share the row |

A wall of drawers wants the first. If the shop has two posters and they’re meant to fill the wall, that’s the second.

### Level across the row as well

Put the five drawers back, and `auto-fill` too, with the window at 800 still. In the first row, basil has an extra line about winter, and all five in that row have grown to match. We measured 54 for them. Nobody in the second row has much to say, and theirs come to 36. Each row is as high as the tallest thing in it, and the other rows don’t join in.

Sometimes you do want one thing bigger. Tell it so.

```css
.drawers > div:first-child { grid-column: span 2; }
```

The tomatoes now take two columns with the gap in between, 314 across. Everyone after them moves along. Pumpkin ends up last in the first row and sunflower starts the second. When the window’s so narrow that only one column fits, the tomatoes still insist on two, and the browser has to add one on the outside. So put this kind of thing in a `@media` and use it only when there’s room.

### Which one do I use?

Count the directions you need to line up. A row of buttons or a line of links, all different lengths, that only have to sit in one row. Flexbox. If they have to line up looking down the page as well, Grid. The wall of drawers is Grid. Inside a drawer, with the name on the left and the price on the right, it can be Flexbox again.

If you’re coming over from Flexbox, you can delete the old `flex: 1 1 150px` lines. They do nothing in Grid, and if you leave them there, the next person will think they do.

## Topic · Grid: lining things up both ways

### Before we start

Have you laid out cards with Flexbox? What did the last row look like when it wasn't full?

### Starting code

Have me make a new folder called css-grid, open it in VS Code and create these two files.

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
    <main class="courses">
      <article><h2>English</h2><p>Sunday 10:00</p></article>
      <article><h2>Maths</h2><p>Saturday 14:00</p></article>
      <article><h2>Coding</h2><p>Saturday 10:00</p></article>
      <article><h2>History</h2><p>Friday 19:00</p></article>
      <article><h2>Build a household budget page you can use for years</h2><p>Sunday 14:00</p></article>
    </main>
  </body>
</html>
```

style.css

```css
* { box-sizing: border-box; }
.courses { display: flex; flex-wrap: wrap; gap: 16px; }
article { flex: 1 1 220px; border: 2px solid #ccc; padding: 20px; }
```

### Quick checks

1. (Step 1) A box is 500 wide, with no gap, and its columns are `100px 1fr 1fr`. How wide is each one?
2. (Step 2) A box is 700 wide, with no gap. How many columns does `repeat(auto-fill, minmax(220px, 1fr))` make?
3. (Step 3) A wall of photos has to line up across and down. Three buttons only have to sit in a row. Which do you use for each?

### Goals

- Lay out a tidy grid that follows the screen without a media query.
- Say what Flexbox and Grid are each good for.

### Leave out

`grid-template-areas`, subgrid and masonry layouts.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Note what it looks like now, then turn it into a grid with three columns | All five cards are the same width and the two in the second row line up with those above |
| 2 | Let the number of columns follow the screen, down to one, without a media query | Narrowing slowly drops one column at a time, and at 320 wide there's one column and no sideways scrolling |
| 3 | Let the first course span two columns, then say where this page needs Grid and where Flexbox | English spans two columns when it's wide, and nothing sticks out when there's only one |

### Tutor notes and answer key (for the AI only)

**Step 1**

Flexbox arranges each row separately and shares out the spare room in the last one, which is why those cards get so wide. Grid draws the columns first, and every row uses the same ones. `grid-template-columns` says how many columns and how wide. `1fr` is one share of the space left over. On `.courses` use `display: grid;`, drop flex-wrap and keep gap. Then `grid-template-columns: 1fr 1fr 1fr;`. The old flex on article has no effect any more, so remove it. If nothing changes, see whether display went on the cards instead of their container.

Ask before moving on: What happens if you change `1fr 1fr 1fr` to `2fr 1fr 1fr`?

Listen for: The first column is about twice as wide as the others, in every row.

**Step 2**

Don't say how many columns. Say how narrow one may get, and fit as many as possible. In `repeat(auto-fill, minmax(220px, 1fr))`, each column is at least 220 and the spare room is shared. Change the value, narrow the window and count. If the cards touch the window's edge, give body a little margin. If one column is wider than expected, look for a long unbroken word or web address. `1fr` won't go below the longest one. `minmax(0, 1fr)` or letting long words break will help.

Ask before moving on: What would 400 instead of 220 do on a phone that's 320 wide? Guess first, then try.

Listen for: A column of at least 400 is wider than the screen, so you have to scroll sideways.

**Step 3**

To take up two columns, write `grid-column: span 2;` on the item itself. When only one column fits, that item forces a second one, so it belongs in a media query. Have me give the English card a class called wide, write `.wide { grid-column: span 2; }` on its own first, narrow the window to see the trouble, then wrap it in `@media (min-width: 600px) { … }`.

Ask before moving on: Would you use Flexbox or Grid for the row of links at the top? And for these cards?

Listen for: The links are one row of different widths, so Flexbox. The cards line up both ways, so Grid. One page can use both.

### Quick check answers (for the AI only)

1. 100, 200 and 200. The 100 comes off first, and `1fr` is one share of what's left.
2. Three, at a bit over 233 each. A fourth would need 880.
3. Grid for the photos, because they line up in two directions. Flexbox for the buttons, which only need one.

### Explain it back

Why do these five cards look tidier in a grid? When do you use Grid instead of Flexbox?

For the AI only: Every row uses the same columns, so the last row isn't stretched. Grid when things have to line up in both rows and columns, Flexbox for a single row or column.

### Next

Units: px, rem, % and the viewport
