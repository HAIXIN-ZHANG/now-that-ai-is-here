---
name: Flexbox: getting things to sit in a row
line: Three cards, all determined to have a row to themselves.
need: Borders and padding in CSS
time: 30 min
out: Course cards that wrap
where: course-signup
checked: 2026-12-25
---
## Explanation

There’s a new departure board at the ferry terminal. You used to be able to see four sailings at a glance. Now you can see one. Scroll down and the other three are there.

All four ferries ran on time. You missed yours looking for the other three.

### Who belongs in the row?

Save this little board as `pier.html` and open it in a browser.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .sailings {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .sailings > div {
    box-sizing: border-box;
    flex: 1 1 140px;
    border: 1px solid;
    padding: 8px;
  }
</style>
<h1>South Pier</h1>
<div class="sailings">
  <div>08:15<br>Bikes on left</div>
  <div>08:45</div>
  <div>09:15</div>
  <div>09:45</div>
</div>
```

In Inspect, select the element with `class="sailings"`. Untick `display: flex` in Styles. The departures stack up. Each of these `div` elements normally starts a new line as a block. Tick the box again. That outer element becomes a flex container. Its four immediate children become flex items, laid out in the default direction, a row.

Look one level up. South Pier is a sibling of the container, so the heading stays above it. Look one level down. The message for cyclists belongs to the first sailing. It doesn’t get a place of its own in the queue. If you make `body` the flex container, you’ll get the heading beside the whole board. Pick the wrong level and the result can be quite handsome, if a little unexpected.

The dot selects a class. Read the angle bracket in `.sailings > div` as “directly inside”. You could turn each time into a link inside its box. The same four boxes would still line up and the links would still work.

### Allow for three gaps

How much space does each sailing get in a 680-pixel window? A fair split sounds like 170 each. That uses the entire window and leaves the boxes touching.

`gap` puts space between neighbours, with none at either end. Four items leave three gaps, so take away 36 first. That leaves 644. We measured 161 per item, including the padding and border. For space at the ends, give the container some padding. Watch for old margins on the items too. Those still take up room.

Read `flex: 1 1 140px` from the end. Each item would like to start at 140 pixels. The first number controls growth when there’s space left over. The second lets the item shrink when space is tight. Here all four start equal, have equal shares in the extra space and have words that fit. They end up the same width. For a simple equal split in one row with short text, you’ll often see `flex: 1`. We’ve kept the 140 for a reason.

The first sailing gets an extra line for cyclists. The others get an empty line’s worth of space. With no set height here, shorter boxes stretch to the height of their row by default. The next row gets to decide its own height.

### One pixel sends the last ferry downstairs

Four departures at their proposed widths need `4 × 140 + 3 × 12`, exactly 596 pixels. Narrow the window slowly. At 596 they still fit. At 595 the first three stay upstairs and the last one gets all 595 pixels downstairs. It followed the same sharing rule. There was nobody to share with.

`flex-wrap: wrap` lets items start a new row. Turn it off for a moment. By default they have to stay together and the 140 can shrink. Go narrower still and a long, unbreakable word can stick out.

Some boards want as many departures as will fit. What if the harbour master will accept four across or one per line, with absolutely no twos or threes in between? That’s a job for a media query. We’ll meet one later.

## Topic · Flexbox: getting things to sit in a row

### Before we start

Do the three cards and contents links work?

### Starting code

Use your project or make a fresh course-signup with these files.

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

style.css

```css
* { box-sizing: border-box; }
main { max-width: 640px; margin: 0 auto; }
article { border: 2px solid #ccc; padding: 20px; margin-bottom: 16px; }
```

### Quick checks

1. (Step 1) You put display: flex on each of three cards, and they're still stacked. Why?
2. (Step 2) Three cards have flex: 1, in a row 620 pixels wide with a gap of 10. How wide is each card?
3. (Step 3) Six cards, each with min-width: 200px, are in a row 700 pixels wide. You haven't written flex-wrap. What happens?

### Goals

- Line up items with even gaps between them.
- Share the available width and let cards wrap when they run out of room.

### Leave out

Grid and media queries.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put the contents links in a row | Three working links with space between them |
| 2 | Arrange three equal cards below the contents | Check width and height on a wide screen |
| 3 | Let the cards wrap before the text gets squeezed | Resize from three to two plus one to a single column |

### Tutor notes and answer key (for the AI only)

**Step 1**

The parent controls its immediate children. Start with display: flex on ul and a 24px gap. Bullets can remain.

Ask before moving on: Why didn't flex on li put all three names in a row?

Listen for: It controls what's inside each li.

**Step 2**

Wrap the articles alone in a div with class courses. Use flex and a 16px gap on .courses, flex: 1 on article. Drop the old bottom margin and widen main to a maximum of 960px.

Ask before moving on: If one description grows, will the cards still line up?

Listen for: Items in the same row stretch to match the tallest by default.

**Step 3**

Enable flex-wrap: wrap on .courses. Change the cards to flex: 1 1 220px. Each starts at 220px and can grow or shrink. If the window won't go narrow enough for a single column, dock Inspect on the right and drag the divider.

Ask before moving on: Why does the last card get a whole row?

Listen for: It's the only one sharing that row's spare space.

### Quick check answers (for the AI only)

1. It goes on the box that holds them. It lines up whatever's directly inside it.
2. 200. The two gaps take 20, and the three share the 600 that's left.
3. They stay in one row and stick out on the right. They only start a new row if you write flex-wrap: wrap.

### Explain it back

When would you use flexbox? Why gap instead of margins here?

For the AI only: Arrange items along an axis. Gap puts space only between them.

### Next

For the project, try the phone next. On the CSS checklist, try Grid.
