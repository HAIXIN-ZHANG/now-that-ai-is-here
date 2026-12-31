---
name: Responsive pages: start with the phone
line: It looks good on your computer. Your friend has to pinch to read it.
need: A row of flex cards
time: 30 min
out: One page for both phones and computers
where: course-signup
checked: 2026-12-25
---
## Explanation

The courier rings to ask which gate to use. You send the collection instructions. A minute later the phone rings again.

“Could you read them out to me?”

On your computer the words are enormous. You open the page on your phone. The browser has been very thorough. It even brought along both acres of empty space from the desktop.

### How wide does the phone think it is?

Save this as `gate.html` and open it in a browser.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; padding: 16px; }
  main { display: flex; flex-direction: column; gap: 16px; }
  section { flex: 1; border: 1px solid; padding: 12px; }
  @media (min-width: 560px) {
    main { flex-direction: row; }
  }
</style>
<main>
  <section>Collections<br>East gate. Ring the bell.</section>
  <section>Returns<br>West gate. Ask at the shop.</section>
</main>
```

In Chrome, open Inspect and click the little phone and tablet in the developer tools. Choose Responsive, set the width to 360, select Mobile as the device type and reload. If the device type is hidden, show it from the device toolbar menu. Collections comes first, with Returns underneath.

Cut out the whole `viewport` line and keep it handy. Save and reload. The words get smaller and the two signs sit side by side. You haven’t touched the layout rules. How did they get involved?

A phone browser faced with an old page that says nothing about its width may give it a generous space to lay everything out, then scale the entire result down to fit the screen. A media query asks **how wide that layout space is**. You’re holding a small phone and the page thinks it qualifies for the wide layout.

Paste the line back. `width=device-width` sizes the layout viewport to the device width and `initial-scale=1` sets the initial zoom to one. Width here is measured in CSS pixels. The number of tiny dots across the display in the phone brochure is a different measurement. Leave the option to zoom in available. The courier might appreciate it.

### When can the two signs share a row?

Ignore the little `@media` block for a moment. The flex container `main` uses `column` to arrange the signs from top to bottom with a gap of 16. The narrow layout already works.

The rules inside `@media` join in when the condition is met. The number in `min-width` counts too. Try 559 and 560 in the device toolbar. That’s where the signs go from stacked to side by side. Only the direction changes. The borders, padding and gap all carry over. Duplicate the entire set of rules for the wide page and you’ll have two sets of spacing to maintain.

Why that width? At 560, take off 16 on either side and 16 in the middle. Each sign gets 256. Try the real address. If “West Gate” looks ridiculous split across two lines, let the signs wait a little longer to share a row. Pick a point where the words sit comfortably and you won’t need a new rule every time somebody buys a new phone.

### A little extra page on the right

Deliberately add `width: 400px;` to the `section` rule and go back to 360. Swipe left and the page moves sideways. Inspect the sign and follow the highlighted area to the right. Even the border is off the screen. Untick the width you added and try again. If the sideways movement is gone, you’ve found the cause this time.

On a real page, start with the widest block and work inwards. Try turning off a fixed width. Look for an unbroken web address or a picture bigger than its box. Hiding the overhang might hide the street number too.

Finally, try the links on your page with a real phone. A mouse can land between two letters. A thumb is generous enough to include the link next door. Keep separate notes on what fitted in the simulator and what you could actually tap first time.

## Topic · Responsive pages: start with the phone

### Before we start

Can you open the browser's device toolbar? Is there a phone to check later?

### Starting code

Use your own project or put these two files in a fresh course-signup folder.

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
    <header>
      <h1>Course enrolment</h1>
    </header>
    <main>
      <ul>
        <li><a href="#english">English</a></li>
        <li><a href="#maths">Maths</a></li>
        <li><a href="#coding">Coding</a></li>
      </ul>
      <div class="courses">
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
      </div>
    </main>
  </body>
</html>
```

style.css

```css
* { box-sizing: border-box; }
main { max-width: 960px; margin: 0 auto; }
ul { display: flex; gap: 24px; }
.courses { display: flex; gap: 16px; flex-wrap: wrap; }
article { flex: 1 1 220px; border: 2px solid #ccc; padding: 20px; }
```

### Quick checks

1. (Step 1) In a narrow window on your computer the layout's fine. On a phone the words are tiny and the columns sit side by side. What did you probably leave out?
2. (Step 2) Which layout goes outside the media query in a mobile-first design?
3. (Step 3) The screen is 360 wide and the page slides sideways. One picture has width: 400px. What would you write instead?

### Goals

- Preview a phone-sized page on a computer.
- Start with the narrow layout and use a media query for wider screens.
- Find out what makes a page overflow.

### Leave out

Device-specific layouts and CSS frameworks.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Media_queries>
<https://developer.chrome.com/docs/devtools/device-mode>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try a phone width with and without the viewport tag | See the text shrink, explain it and restore the line |
| 2 | Start with a column and switch to a row at 700px | One column at 699 and three across at 700, with no two-plus-one stage |
| 3 | Check at 320px and on a phone if available | No sideways scrolling. Links are easy to tap. Record whether a real phone was used |

### Tutor notes and answer key (for the AI only)

**Step 1**

Use mobile emulation at 375px. Temporarily omit the viewport meta tag, save and reload. A phone may lay out a much wider page, often about 980px, then shrink it. Restore the tag and reload.

Ask before moving on: Why might resizing a desktop window miss this?

Listen for: A narrow desktop window doesn't necessarily simulate a phone's layout viewport.

**Step 2**

Use flex-direction: column by default and drop wrapping. In a min-width media query change direction to row and move flex: 1 inside it. In a column that property acts vertically.

Ask before moving on: Why begin with the phone?

Listen for: The narrow layout needs fewer rules. Add only the differences for wider screens.

**Step 3**

Inspect overwide elements, long URLs and images. Try inline-block links with 12px vertical padding. For a previously cleared published project, commit and push safe changes, wait and open it. Otherwise use emulation and say so.

Ask before moving on: Is emulation enough?

Listen for: It can't prove how the actual browser, type and finger taps feel.

### Quick check answers (for the AI only)

1. The viewport meta tag. Without it the phone lays the page out as if it were wide, then shrinks the lot.
2. The one for phones. The wide one goes inside a media query with min-width.
3. max-width: 100%, so that it's never wider than the box it's in.

### Explain it back

What does mobile first mean?

For the AI only: Start narrow and layer on changes where there's room.

### Next

For the project, practise JavaScript in separate files before returning to the page. On the CSS checklist, try positioning and stacking.
