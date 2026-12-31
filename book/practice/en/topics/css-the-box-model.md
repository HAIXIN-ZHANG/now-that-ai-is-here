---
name: The box model
line: You asked for 300 pixels. You got 344.
need: A page with several courses
time: 30 min
out: Three course cards with room to breathe
where: course-signup
checked: 2026-12-25
---
## Explanation

“The words are too close to the edge,” says the baker. The notice reads “Cinnamon buns today.” You give the words twelve pixels of breathing room. Now the whole notice sticks out on the right.

The baker, who distinctly remembers measuring this once already, gets the ruler out again.

### Where does the ruler stop?

Save this as `bakery.html` and open it in Chrome or Edge. We’ll be borrowing the ruler they come with. Keep the tab open as you edit. Save and reload after each change.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  aside {
    width: 240px;
    padding: 12px;
    border: 3px solid;
    margin: 18px;
  }
</style>
<aside>Cinnamon buns today.</aside>
```

The words sit in the content area of the `aside`. They have 240 pixels to play with. The empty space after the full stop still belongs to that area. Change the notice to “Gone.” It keeps its width.

Walk out from the content and you cross the **padding** first. A single value gives you that much on each of the four sides. Next comes the solid line, the **border**. Once you step over that you’re in the **margin**, the space between the notice and its neighbours.

Swap the padding and margin values. The two numbers still add up to the same thing. The words have more room inside the line and the line has moved closer to the window edge. Ask the baker whether the measurement should include the gap outside the ink.

### Borrow the browser’s ruler

Right-click the words and choose Inspect. Select `<aside>` in Elements and look for the nested rectangles under Computed. The content width and height sit in the middle, with a column of figures on either side. Hover over each layer and watch the corresponding strip light up on the page. Put the original numbers back if you changed them.

From the outside edge of one black line to the other we measured `3 + 12 + 240 + 12 + 3`, or 270 pixels. The 18 on the left moves the notice 18 pixels in from the window. It adds nothing to that measurement. And the twelve pixels above and below the words? A horizontal ruler never crosses them.

Add `box-sizing: border-box;` inside the `aside` rule. Measure again. The outside width is now 240 and the words have 210. Both the line and the padding kept their sizes. The width now pays for everything out to the border. The default here, `content-box`, only covered the content area.

Watch what happens to a line of text that only just fitted before. It might take two lines now. Worth checking when there’s a small “Limit two per person” just below it.

### Leave room for the whole shop

The same `aside` rule applies to every such element on this page. When the baker asks for a thinner line, there’s one number to change. To share the rule across pages, move everything between the style tags into `bakery.css` in the same folder. Replace the whole style block with `<link rel="stylesheet" href="bakery.css">`. If the lines all disappear on reload, check the file name and path first.

Keep `border-box`, **remove** the fixed `width` and use `max-width: 480px;` instead. Change the margin to `margin: 18px auto;`. The first value takes care of top and bottom. The browser splits the remaining width between the two sides. To find out how wide the window is, type `innerWidth` in the Console tab of Inspect. In a 720-pixel window we got a 480-pixel notice and 120 on each side. At 360 the notice came down to 360. There was nothing left to split. If your window won’t go that narrow, dock Inspect on the right and drag the line between it and the page.

If the line now touches the edge of the phone, give `body` a little padding on the left and right. Tomorrow’s “Sold out” notice will line up with today’s offer.

## Topic · The box model

### Before we start

Are there three articles in index.html? Can you open the file?

### Starting code

Use your own course-signup. If starting fresh, save the following page in that folder.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
  </head>
  <body>
    <header>
      <h1>Course enrolment</h1>
    </header>
    <main>
      <article id="english">
        <h2>English</h2>
        <p>Sunday 10:00</p>
        <p>Places left: 10</p>
      </article>
      <article id="maths">
        <h2>Maths</h2>
        <p>Saturday 14:00</p>
        <p>Places left: 3</p>
      </article>
      <article id="coding">
        <h2>Coding</h2>
        <p>Saturday 10:00</p>
        <p>Full</p>
      </article>
    </main>
  </body>
</html>
```

### Quick checks

1. (Step 1) A card has a coloured background, and its words touch the edge. Do you add padding or margin?
2. (Step 2) How wide is an article with width 300px, padding 20px and a 2px border by default?
3. (Step 3) A column has max-width: 600px and margin: 0 auto. How much is left on each side in a window 800 wide? And in one 500 wide?

### Goals

- Tell content, padding, border and margin apart and choose which one to adjust.
- Use Inspect to measure a box in the browser.
- Give a card breathing room and keep its lines from stretching too far.

### Leave out

Flexbox and grid layout.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Connect style.css and give every course a border and padding | Three boxes, text clear of the edges, one rule |
| 2 | Set width to 300px, predict and measure before making the total 300 | Show 344px in Inspect, then 300px |
| 3 | Remove the fixed width and centre the column | It stops growing on a wide screen and shrinks on a narrow one |

### Tutor notes and answer key (for the AI only)

**Step 1**

Link the stylesheet from head. Use article as the selector. Work from content out through padding, border and margin. Try a 2px solid #ccc border and 20px padding.

Ask before moving on: Which space separates the words from the border?

Listen for: Padding. Margin is outside.

**Step 2**

The default for an article counts content only. Add both sides of the padding and border. Inspect the article in Chrome or Edge. Safari needs “Show features for web developers” switched on under Advanced settings first. Try `* { box-sizing: border-box; }` at the top and measure again.

Ask before moving on: How wide is the content now?

Listen for: 256px. The 44px now comes out of the 300.

**Step 3**

Try max-width of 640px on main and margin: 0 auto to share spare space. Space cards with 16px of bottom margin.

Ask before moving on: Why not fix the column at 640px?

Listen for: A narrow phone would need sideways scrolling.

### Quick check answers (for the AI only)

1. Padding. It's inside the border, so the colour fills it too. Margin is outside, between the card and its neighbours.
2. 344 pixels. That's 300, plus 40 for the padding on both sides and 4 for the two borders.
3. 100 on each side at 800. At 500 there's nothing, because the column takes up the whole width.

### Explain it back

Where do padding and margin go? Why did 300 turn into 344?

For the AI only: Padding sits inside the border and margin outside. Content-box adds padding and border to the width.

### Next

Flexbox: getting things to sit in a row
