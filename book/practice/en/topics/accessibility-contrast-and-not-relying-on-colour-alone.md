---
name: Contrast, and not relying on colour alone
line: “The red ones are full.” Red and green look the same to him.
need: Set colours in CSS
time: 25 min
out: A timetable that still makes sense printed in black and white
checked: 2026-12-25
---
## Explanation

There’s a little light on the charger. Red, still charging. Green, full.

Dad has had it for two years. “Isn’t it always that colour?”

### Always that colour

Make a new empty folder, save this in it as `charger.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Charger</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; background: #ffffff; }
  .light { display: inline-block; width: 24px; height: 24px; border-radius: 12px; }
  .busy { background: #c8453b; }
  .done { background: #3b8a4a; }
  small { color: #9aa3ab; }
</style>
<p><span class="light busy"></span> Phone</p>
<p><span class="light done"></span> Earphones</p>
<p><small>Please unplug when full</small></p>
</html>
```

You can tell straight away which one’s full. Now add `filter: grayscale(1);` to the `body` line, refresh, and the whole page turns black and white.

Two lights, much the same grey.

Some people can’t tell red from green. It’s more common in men, and they may not know it themselves. Black and white isn’t what they see. It does remind you that this light says just one thing, and says it only in colour.

### Say it again, another way

You don’t have to take the colour out. For many people it’s the quickest part. Just add one more thing. The red light could blink and the green one stay still. Or simply write beside it, “charging” and “full”.

There are more places on a page that speak only in colour than you’d expect. Which of the five lines on the chart is which. The days that turned red on the calendar. A link in the middle of a paragraph. The line you just added is a quick way to find them. Take it out again when you’ve had your look.

### That small print

Look at the bottom line again. “Please unplug when full.” You can read it, if you lean in a bit. Out in the sun it’s gone.

There’s a number for how far text and its background are apart, called the contrast ratio. Two identical colours give 1. Black on white gives 21. The method is public and doesn’t take much code. Save this as `ratio.mjs` and run `node ratio.mjs`.

```js
function light(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}
function show(name, a, b) {
  const exact = ratio(a, b);
  console.log(name, exact.toFixed(2), exact >= 4.5 ? 'enough' : 'not enough');
}

show('Small print:', '#9aa3ab', '#ffffff');
show('A bit darker:', '#656e76', '#ffffff');
console.log('Red light, green light:', ratio('#c8453b', '#3b8a4a').toFixed(2));
```

It prints:

```text
Small print: 2.56 not enough
A bit darker: 5.19 enough
Red light, green light: 1.13
```

`light` works out how bright a colour is. It adds up the red, the green and the blue, and the green counts for most because our eyes are most sensitive to it. `ratio` divides the brighter by the darker.

For text of ordinary size the standard asks for [at least 4.5](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Large text gets away with 3. The small print has 2.56, which is nowhere near. The darker one is enough, and it’s still grey, and still keeps out of the way.

The last line is a bonus. The red light and the green light are almost equally bright. No wonder they looked alike in black and white. All the difference between them was in the colour.

You don’t normally work this out by hand. Select the text in Inspect and click the little square in front of `color`. It’s written in there.

### Near enough

You get 4.47. Can that pass for 4.5? No. The guidance says outright that you don’t round up. Make it a touch darker and it’s through, so there’s no point arguing with it.

Some are more annoying. Text in `#777777` on `#070707` prints as 4.50, and it’s really 4.498. That’s why the code above compares the original number, and only then trims it to two places to show you.

Don’t look only at the everyday state either. There’s the paler colour when a mouse passes over, and the words on top of a photo. It’s the same line of text, but new colours mean a new sum. A button that really can’t be pressed is let off by the standard. People would still like to know what it says.

In the end the number is the least you can do. Get past 4.5 with letters that are tiny or very thin and they’re still hard to read. Walk over to the window, turn the screen brightness down and have a look. That’s a way of measuring too.

## Topic · Contrast, and not relying on colour alone

### Before we start

When you use your phone in the sun, which words disappear first?

### Starting code

Have me make a new folder called a11y-colour, open it in VS Code and copy this into index.html exactly as it is.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Timetable</title>
    <style>
      body { background: #ffffff; color: #1c2733; font-size: 16px; }
      .time { color: #a9b4be; }
      .dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; }
      .open { background: #4c9a52; }
      .full { background: #c0504d; }
      a { color: #1f5a96; text-decoration: none; }
      button { background: #7fb2e5; color: #ffffff; border: 0; padding: 12px 20px; font-size: 16px; }
      input.wrong { border: 2px solid #c0504d; }
    </style>
  </head>
  <body>
    <h1>Timetable</h1>
    <p><span class="dot open"></span> English <span class="time">Sunday 10:00</span></p>
    <p><span class="dot full"></span> Coding <span class="time">Saturday 10:00</span></p>
    <p>Before you enrol, please read how to cancel at the bottom of <a href="#rules">this page</a>.</p>
    <label for="name">Name</label> <input id="name" class="wrong">
    <button>Enrol</button>
    <p id="rules">You can cancel up to one day before the course.</p>
  </body>
</html>
```

### Quick checks

1. (Step 1) Large, bold letters come out at 3.6 against their background. Is that enough? What if ordinary text has the same colours?
2. (Step 2) A red dot and a green dot show whether a course is full. Who can't read that?
3. (Step 3) You turn the page black and white, and a link in the middle of a paragraph can't be seen any more. What do you add?

### Goals

- Measure the contrast of text against its background and adjust it when it falls short.
- Whenever I use colour, add something else such as a word, a shape or a line.

### Leave out

Colour theory, choosing chart colours and brand guidelines.

### References

<https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html>
<https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Measure the contrast of four pieces of text and bring any that fall short up to 4.5 or more | All four numbers are written down and the two I changed reach 4.5 without rounding up |
| 2 | Find three places that rely only on colour and add something else to each | All three are changed and make sense without the colour |
| 3 | Turn the page black and white and read it again | I can say which course is full, what can be clicked and which field is wrong |

### Tutor notes and answer key (for the AI only)

**Step 1**

Legibility has a number, the difference in brightness between two colours. Identical colours are 1 to 1. Black and white are 21 to 1. Ordinary text needs at least 4.5 to 1 and large text at least 3 to 1. Large means roughly 24px and up, or bold from 18.66px. The four are the body text, the times, the link and the words on the button. Select each in Inspect and click the small square in front of color to see the contrast ratio. If it falls short, darken the text or the button's background a little at a time. Compare the exact value. Something just below 4.5 falls short even when a tool shows it rounded to 4.5. Have me check the hover state as well as the ordinary one.

The two that fall short are the times, at about 2.1, and the words on the button, at about 2.2.

Ask before moving on: The times are pale to say they matter less. How else could you say that?

Listen for: Smaller, further along or not bold. Less important still has to be readable.

**Step 2**

Quite a few people can't tell certain colours apart, more of them men, and red and green is the most common pair. Colour is welcome. It just can't be alone. Add a word, a shape or a line. Ask what separates the two dots besides colour. “Places left” and “Full” is the simplest fix. Ask how anyone can tell that “this page” is a link in the middle of a sentence, where an underline helps. Ask whether the red border says what's wrong. Put “Enter your name” below it and connect the two with aria-describedby.

Ask before moving on: Would a cross for the red dot and a tick for the green one do?

Listen for: For people who can see it, yes. A screen reader still has no name for a drawing, so words are safer. Keep the shapes as well if you like.

**Step 3**

I can test this alone. In Inspect, press Ctrl or Command, Shift and P, type vision and choose achromatopsia. The page turns black and white. It helps me find problems and doesn't show what another person really sees. Read from the top, then cover the words beside the course names and see whether the full one still stands out. Turn it off afterwards.

Ask before moving on: A colleague writes, “Click the green button.” How would you change that?

Listen for: Use the words on it. “Click Enrol.”

### Quick check answers (for the AI only)

1. Enough for the large letters, which need at least 3. Not for ordinary text, which needs at least 4.5.
2. Anyone who can't tell red from green, anyone with a black and white printout, and anyone who has the page read out to them.
3. Something besides the colour, such as an underline.

### Explain it back

A designer says paler grey looks classier, and the contrast is only 3. How do you handle it? Why shouldn't you rely on colour alone?

For the AI only: Say who won't be able to read it and show the number, then offer other ways such as size or position, and try one together that reaches 4.5. Some people can't tell certain colours apart, and colour disappears in print or for a screen reader. So I add words, a shape or an underline too.
