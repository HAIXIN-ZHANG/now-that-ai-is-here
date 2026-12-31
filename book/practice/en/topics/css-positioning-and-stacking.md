---
name: Positioning, and what goes on top
line: You wrote z-index: 9999 and it’s still hiding at the back.
need: Use the box model and class selectors
time: 30 min
out: A badge stuck to a corner and a bar that stays put
checked: 2026-12-25
---
## Explanation

There’s a tea set in the box. You ask for a FRAGILE sticker.

The box is already moving along the belt when you go to put it on, your hand slips, and you’ve stuck it to the belt. The box has been collected. FRAGILE is still going round, warning everyone who passes to be careful with that conveyor.

### What’s it stuck to?

Save this as `case.html` and open it in a browser.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .belt { padding: 20px; }
  .bag { width: 260px; height: 120px; margin-bottom: 20px; background: #dfe6ec; }
  .fragile { position: absolute; top: 0; right: 0; background: #b3261e; color: white; }
</style>
<div class="belt">
  <div class="bag">SYD 0417</div>
  <div class="bag">SYD 0418 <span class="fragile">FRAGILE</span></div>
</div>
```

In the HTML the sticker is plainly inside the second bag. Open the page and it’s in the top right corner of the whole thing.

`position: absolute` means leave the queue and say where you want to be. `top: 0; right: 0` is up against the top and the right. Of what, though? It looks outwards from where it is until it finds something that has been positioned, and takes that as its wall. Neither bag has been positioned, and nor has the belt. It goes looking all the way out, and there’s nothing for it but to stick to the page.

Give the bags one line.

```css
.bag { position: relative; }
```

The sticker’s back on the top right corner of the second bag. The bag itself hasn’t budged, since `relative` never said how far to move. It’s only there to put its hand up and say, measure from me.

A sticker takes up no room. The bag has no idea it’s wearing one, and if the writing on it gets long enough, it’ll run right underneath. Leaving space for it is your job.

### Along for a while, then stop

It’s a long belt. As you scroll down, you’d like the words “Baggage claim” to stay at the top. Put `<div class="bar">Baggage claim</div>` before the belt and add two lines to the styles.

```css
.bar { position: sticky; top: 0; background: #ffffff; padding: 12px; }
.belt { height: 1500px; }
```

Something `sticky` normally stands in the queue like everybody else. When scrolling brings it to 0 from the top of the window, it stops there. `top: 0` is the line it stops at. Leave that out and it doesn’t know where to stop, so it scrolls away with the rest.

How long it can stay depends on the layer outside. It only sticks within that layer, and when the layer scrolls away, it goes too. Give it a box of its own, exactly tall enough to hold it, and it’ll never stick, whatever you write.

Then there’s `fixed`, which leaves the queue at once and is nailed to the window. Nobody keeps its place. What comes after moves up to fill the gap, with its first few lines hidden underneath.

### The sticker slides over the sign

Now scroll down and wait for the second bag to go under the sign. The bag does. The word FRAGILE slides right across the front of it.

The sign and the sticker have both been positioned and neither has said who’s higher. In that case it goes by who’s written later, and later means on top. The sticker’s later.

Height is what `z-index` is for. The bigger number’s on top.

```css
.bar { z-index: 1; }
```

There. It goes underneath.

### Ten thousand won’t get you out of the folder

Now for something that looks as though it has nothing to do with it. Give the bags a level too, and give the sticker an enormous one.

```css
.bag { z-index: 0; }
.fragile { z-index: 9999; }
```

Scroll again. The sticker still goes under the sign.

Picture a pile of folders. The sign is in a folder marked 1. The bag is in a folder marked 0. Inside the bag’s folder the sticker is number 9999, the topmost sheet of all. But the entire folder is at the bottom of the pile, and the sticker’s down there with it.

A folder like that is called a stacking context. A `z-index` is only compared with others in the same folder. Take the `.bag` line out and the bag is no longer a folder. The sticker is up against the sign directly, 9999 to 1, and it’s on top again.

You can get a folder without any `z-index` at all. Give the bag `opacity: 0.9`, only to make it a little paler, and the sticker’s shut in as well. `transform` does it too.

### It won’t cover, or it won’t stop

| What you see | Check first |
|---|---|
| A little label has run off to the corner of the page | Does the layer that should be its wall have `position: relative`? |
| A huge `z-index` and it’s still covered | Stop adding noughts. Work outwards one layer at a time until you find one with its own `z-index`, `opacity` or `transform`, and compare that one. |
| You wrote a `z-index` and nothing whatsoever happened | It hasn’t been positioned, and isn’t in a Flexbox or Grid either. The number doesn’t count. |
| `sticky` won’t stick | Is there a `top`? Is the layer outside too short? Further out, has something got `overflow: hidden`? |

## Topic · Positioning, and what goes on top

### Before we start

You want the word Full in the top right corner of a card. How would you write it?

### Starting code

Have me make a new folder called css-position, open it in VS Code and create these two files.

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
    <header>Course enrolment</header>
    <main>
      <article><h2>English</h2><p>Places left: 10</p></article>
      <article><h2>Coding</h2><p>Saturday 10:00</p><span class="badge">Full</span></article>
      <article><h2>Maths</h2><p>Places left: 3</p></article>
      <article><h2>History</h2><p>Places left: 5</p></article>
      <article><h2>Geography</h2><p>Places left: 6</p></article>
    </main>
  </body>
</html>
```

style.css

```css
* { box-sizing: border-box; }
body { margin: 0; }
header { background: #e8eef4; padding: 16px; }
main { padding: 16px; }
article { border: 2px solid #ccc; padding: 20px; margin-bottom: 16px; min-height: 200px; }
.badge { background: #b3261e; color: white; padding: 4px 8px; }
```

### Quick checks

1. (Step 1) A label with `position: absolute` is inside a card, and the card is inside a box with `position: relative`. The card has no `position`. Whose corner does `top: 0; right: 0` mean?
2. (Step 2) You change a heading at the top from `sticky` to `fixed`, and the first lines under it can't be seen. Why?
3. (Step 3) A menu with `z-index: 9999` is inside a positioned box with `z-index: 1`. The box beside it has `z-index: 2`, and they overlap. Which is on top?

### Goals

- Stick something small to the corner of something else.
- Make a bar that stays at the top while the page scrolls.
- Know which layer to check when something won't come to the front.

### Leave out

Laying out a whole page with positioning (that's for Flexbox and Grid), anchor positioning and float.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Positioning>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put Full in the top right corner of the Coding card | It's in the corner of the card, not of the page, and the words in the card haven't been pushed aside |
| 2 | Make the bar stop at the top when the page scrolls | “Course enrolment” is always visible while scrolling, and the bar doesn't cover the first card at the start |
| 3 | While scrolling, Full slides over the bar. Find out why, then fix it | Full passes under the bar. I've also tried a version where `z-index: 9999` doesn't help and can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

Things normally follow one another down the page. `position: absolute` takes one out of the queue and lets it say where to be. It's measured from the nearest positioned ancestor, or from the page if there isn't one. That's why the card needs `position: relative`, which doesn't move it. Have me write only `position: absolute; top: 8px; right: 8px;` on .badge first and see where it goes. Ask what it was measured from. Then add `position: relative;` to article.

Ask before moving on: With a very long course name, could it overlap with Full?

Listen for: Yes. Full takes up no room and nothing knows it's there. Leave space on the right of the name.

**Step 2**

sticky stays in the queue and stops when it reaches the edge. It needs to know where, so `top: 0` is required. fixed leaves the queue straight away and is pinned to the window, and the content slides under it unless I leave room. Put `position: sticky; top: 0;` on header and scroll. A shorter window shows it better. If it won't stop, look for a missing top or an ancestor with `overflow: hidden`.

Ask before moving on: What happens to the first card with fixed? Try it, then change it back.

Listen for: It moves up and the bar covers part of it.

**Step 3**

Watch the Coding card while scrolling. When both are positioned and neither gives a level, the later one is on top. z-index says who's higher, but only within the same group. Once an outer layer has its own z-index, nothing inside can get out of it, however large the number. Try `z-index: 1;` on header first. Then as an experiment put `z-index: 0;` on article and `z-index: 9999;` on .badge. Does it cover the bar? Compare the outer layers, 0 for article and 1 for header. An opacity below 1 or a transform makes a group too. On an element that isn't positioned, z-index does nothing, unless it's a Flexbox or Grid item.

Ask before moving on: Something covers your dialog. Do you raise its number first, or look at something else?

Listen for: Look for an outer layer that forms a group of its own. The number isn't too small. It can't get out.

### Quick check answers (for the AI only)

1. The box's. It looks outwards for the nearest layer that's been positioned, and the card hasn't.
2. `fixed` doesn't keep its place, so what comes after moves up underneath it. `sticky` does keep its place.
3. The box with 2. The menu's number only counts inside its own box, and that box has already lost.

### Explain it back

How did Full get to the corner of the card? Why might a large z-index not work?

For the AI only: Full is absolute and the card is relative, so it's measured from the card's corner. A z-index is only compared inside the same stacking context. If the parent is behind, so is the child.

### Next

CSS variables and dark mode
