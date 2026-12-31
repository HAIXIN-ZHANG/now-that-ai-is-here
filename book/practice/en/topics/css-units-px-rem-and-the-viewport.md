---
name: Units: px, rem, % and the viewport
line: Grandad made the text bigger in his browser. Your page didn’t bat an eyelid.
need: Set widths, padding and font sizes
time: 25 min
out: A page that holds together when the text gets bigger
checked: 2026-12-25
---
## Explanation

Mrs Kaur next door makes flatbread, and the recipe has never been written down. Two cups of flour, one cup of hot water, five grams of salt.

Whose cup? Oh, any cup, she says. Use a big one and you get a bigger flatbread. The flour and the water keep their proportions and it’s just as good. Only the five grams of salt don’t follow the cup. She was quite firm about using the scales.

Sizes on a web page come in the same two kinds. Some go by the cup, and some have been on the scales.

### Somebody has a bigger cup

Save this as `recipe.html` and open it in a browser.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; }
  h1 { font-size: 2rem; }
  .step { font-size: 1rem; }
  .note { font-size: 14px; }
  .card { width: 50%; max-width: 30rem; border: 1px solid; box-sizing: border-box; }
</style>
<h1>Flatbread</h1>
<div class="card">
  <p class="step">Mix flour and hot water.</p>
  <p class="note">Pour slowly.</p>
</div>
```

The r in `rem` is for root. It means the font size of the outermost layer of the page, `<html>`. If nobody has touched it, the browser usually makes that 16 pixels. That’s the cup. `2rem` is two cups, 32.

The reader is allowed to change the cup. In Chrome’s settings, under Appearance, there’s a font size. Choose Very large and the cup goes from 16 to 24.

| You write | Cup of 16 | Cup of 24 |
|---|---|---|
| `h1`, `2rem` | 32 | 48 |
| `.step`, `1rem` | 16 | 24 |
| `.note`, `14px` | 14 | 14 |

The heading and the method have both grown. “Pour slowly” is exactly as it was. That one was weighed. The person who goes and changes the font size is the person who can’t read small print, and the smallest line on the page is the one that ignored them.

So use `rem` for font sizes. Don’t fix `font-size: 16px` on `html` either. That’s confiscating the cup. And when you’ve finished, remember to put your own browser’s font size back.

### Half of what?

`width: 50%` goes by the layer outside it, not by the screen. Outside this card is `body`, and `body` fills the window. So at 800 the card is 400, and at 360 it’s 180. If you put the card in a narrow column one day, it’ll be half of that column, however large the screen.

Getting wider for ever isn’t good either. When a line of text is too long, you reach the end, go back, and can’t find the next one. `max-width` is the ceiling. It says `30rem`, which is 480 with a cup of 16. In a window 1200 wide, half would be 600. It stops at 480. With the big cup the ceiling goes up to 720 as well. The letters are larger, and a line still holds about as many of them.

If you’d fixed it at `width: 480px`, then on a phone 360 wide the card would be wider than the screen, and you’d have to drag it sideways to read it.

### Best not to decide the height

Add `height: 90px` to the card. On an ordinary day that looks just right. Both lines are inside the frame.

Now take the big cup and bring the window down to 360. The method has grown, and it folds onto two lines. The card’s still 90 high. There’s no room for “Pour slowly” down there, and the whole line falls out of the bottom of the frame.

Change `height` to `min-height` and it means at least 90, and more if you need it. Same big cup. This time the card grows to 137 by itself, with both of them inside.

One more thing that leaves people scratching their heads. You write `height: 50%` and nothing happens. Half has to ask the layer outside. The layer outside never said how high it is, because it’s waiting to see how much is inside. With each waiting for the other, the browser carries on as though you’d written nothing.

### Measuring by the window

`vh` is one hundredth of the window’s height and `vw` is one hundredth of its width. In a window 640 high, `50vh` is 320, however many layers there are around it. If the opening section should take up half the screen, `min-height: 50vh` is the very thing.

On a phone there’s a small nuisance. The address bar slides in and out, and `100vh` goes by the height when it’s out of the way. When the page has just opened, a strip at the bottom is off the screen. `dvh` changes along with the address bar.

### What should it follow?

| It should follow | Use |
|---|---|
| The font size the reader chose | `rem` |
| The width of the layer outside | `%`, with `max-width` as a ceiling |
| The window | `vw`, `vh`, `dvh` |
| Nobody | `px` |

Don’t leave a space between the number and the unit. `2 rem` cancels the whole line, and it won’t tell you.

## Topic · Units: px, rem, % and the viewport

### Before we start

Have you used any unit besides px? Why did you choose it?

### Starting code

Have me make a new folder called css-units, open it in VS Code and create these two files.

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
        <p>Sunday 10:00, upstairs in the community centre. Please come ten minutes early and bring your textbook and workbook.</p>
      </article>
    </main>
  </body>
</html>
```

style.css

```css
* { box-sizing: border-box; }
body { margin: 0; font-size: 16px; }
header { height: 100px; background: #e8eef4; }
h1 { font-size: 32px; }
main { width: 800px; padding: 16px; }
article { height: 120px; border: 2px solid #ccc; padding: 16px; }
```

### Quick checks

1. (Step 1) Somebody sets their browser's font size to 20. How big is `1.5rem`? And `18px`?
2. (Step 2) A card with `width: 50%` is in a column 400 wide, on a screen 1200 wide. How wide is the card?
3. (Step 3) Something with `height: 50vh` is inside a box 300 high, in a window 800 high. How high is it?

### Goals

- Use rem for font sizes so they follow the reader's setting.
- Use % and max-width for widths, and let the content decide the height.

### Leave out

How em multiplies through layers, `clamp()` and container units.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Raise the default font size in the browser's settings, see whether the page moves, then change the font sizes to rem | Nothing moves before the change, and the text grows after it |
| 2 | Replace the fixed width with one that can stretch and shrink | No sideways scrolling at 375 wide, and the content stays within 800 at 1200 wide |
| 3 | With the text at its largest, find what no longer fits and fix it, then make the opening block at least half a screen high | No text outside its box, and the opening block changes with the height of the window |

### Tutor notes and answer key (for the AI only)

**Step 1**

Some people can't read small text and raise the browser's default size. A font size fixed in px ignores that. rem follows the font size of the outermost element. If nobody has changed it, the default is usually 16, so 1rem is usually 16px and 2rem is 32. In Chrome it's Font size under Appearance in the settings, and Very large is a good test. Other browsers keep it elsewhere. body becomes 1rem. How many rem is an h1 of 32? Don't fix `font-size: 16px` on html, as that overrides the reader's setting again. Afterwards remind me to put the browser back.

Ask before moving on: Ctrl or Command and plus makes px text bigger too. Why bother with rem?

Listen for: That zooms the whole page. Changing the default size is a different habit, and px ignores it. The page should work for both kinds of reader.

**Step 2**

A percentage is measured against the containing box, not the screen. `width: 100%` with `max-width: 800px` fills the space and stops at 800. Ask which line causes the sideways scrolling on a phone. main fills the width by itself, so max-width is really enough. The ceiling can be in rem too, so a line gets a little wider as the letters grow. How much is 50rem?

Ask before moving on: main is inside a box 400 wide and has `width: 50%`. How wide is it?

Listen for: 200, half of the box around it.

**Step 3**

When the text grows, a fixed height can't hold it and the text runs out of the box. Avoid fixed heights and let the content decide. When you do need one, min-height sets the least and can still grow. vh is one hundredth of the window's height. Have me set the browser to Very large, look below the card, remove height from article, and give the opening block `min-height: 50vh;`. If I ask why 100vh is too tall on a phone, the address bar is the reason and dvh is the answer.

Ask before moving on: Should the 2px border become rem too?

Listen for: No need. A border's thickness doesn't affect reading, so px suits it. No unit is superior. It depends on what should change with what.

### Quick check answers (for the AI only)

1. 30, because `rem` goes by the font size of the root, which is 20 here. `18px` stays at 18.
2. 200. It's half of the layer outside it, not half of the screen.
3. 400. `vh` goes by the window, whatever's around it.

### Explain it back

Which units would you use for font size, card width and border, and why? Why rem rather than px for font sizes?

For the AI only: Font size follows the reader, so rem. The width follows its container, so % with a ceiling. The border doesn't need to change, so px. rem follows the text size the reader has chosen in the browser, and px ignores it.

### Next

Responsive pages: start with the phone
