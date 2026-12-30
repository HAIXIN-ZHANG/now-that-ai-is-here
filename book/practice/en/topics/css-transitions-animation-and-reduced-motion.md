---
name: Transitions, animation and reduced motion
line: You think the animation’s cool. Somebody else feels sick.
need: Write CSS rules and media queries
time: 30 min
out: A card that responds without making a fuss
checked: 2026-12-25
---
## Explanation

When the people upstairs shut their door, the whole building used to know. Strata had a door closer fitted. Now it eases itself shut without a sound.

It’s slightly on the slow side. Six seconds. Someone stands there with their arms round a cardboard box, waiting for a door to finish what it’s saying.

### Give it a moment to get there

Save this as `door.html`, open it in a browser, move the mouse onto the button and off again.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  .door {
    padding: 16px 32px;
    background: #dfe6ec;
    transition: background-color 200ms ease, transform 200ms ease;
  }
  .door:hover { background: #a9c3d9; transform: translateY(-4px); }
</style>
<button class="door">Come in</button>
<p>Someone’s at the door</p>
```

`:hover` is for when the mouse is resting on it. All that line says is what it turns into, a bit darker and 4 pixels higher. When a style changes, the browser normally jumps there in one go.

`transition` says how to get there. When these two things change, take 200 milliseconds over each. We stopped it in Chrome at a few moments along the way and measured.

| Time passed | How far up |
|---|---|
| 50 milliseconds | 1.6 pixels |
| 100 milliseconds | 3.2 pixels |
| 150 milliseconds | 3.8 pixels |
| 200 milliseconds | 4 pixels |

Half the time has gone and it’s already eight tenths of the way. That’s what `ease` is like. It’s quick once it gets going, and slows down gently as it arrives, like somebody putting a hand to the door.

Change 200 to 2000 and try again. You’ll notice you’re waiting for it. For small responses on a page, a tenth or two of a second is plenty.

### It goes up and nobody has to move over

The button went up, and the line below it stayed where it was, 75 pixels from the top both before and after. `transform` only shifts the finished picture. The original place is still being kept.

Do it another way. In `:hover`, use `margin-top: -4px` instead of `transform`. It looks like the same 4 pixels, but the line below has hopped up to 71 as well. The browser has to work out again where everything on the page goes. If it has to do that for every single frame, a full page starts to stutter.

That’s why it’s mostly these two that you’ll see moving. `transform` is for shifting, growing and turning, and `opacity` is for how visible something is. They don’t disturb the neighbours.

### Nobody pushed it and in it comes

A transition needs somebody to push the door. Something has to change. If you’d like “Someone’s at the door” to slide in as soon as it’s there, write the route down with `@keyframes` and ask it to follow.

```css
@keyframes arrive {
  from { opacity: 0; transform: translateX(-12px); }
}
p { animation: arrive 250ms ease-out; }
```

`from` is where it starts, invisible and 12 pixels to the left. There’s nothing about where it ends, so it ends the way it normally looks, and stops exactly where it belongs. It does this once each time you refresh.

This one earns its keep. There’s suddenly another line on the page, it moves a little, and your eyes know where to go. If a dozen things on the page are all moving, your eyes don’t want to go anywhere.

### For some people it’s unpleasant

There are people who see something large slide or grow and get dizzy, or feel sick, and take a good while to recover. It has nothing to do with taste. It’s rather like being carsick.

They can tell their system once. On a Mac or an iPhone it’s Reduce motion, under Motion in the Accessibility settings. On Windows it’s in Accessibility too, under Visual effects, where you switch off Animation effects. The browser passes it on to the page. The page has to listen.

```css
@media (prefers-reduced-motion: reduce) {
  @keyframes arrive { from { opacity: 0; } }
  .door:hover { transform: none; }
}
```

Put it at the very end of the styles. It changes two things. The new line only fades in, without sliding. The button doesn’t rise, though its colour still changes. There’s still a response, and nothing’s running about.

Switching everything off isn’t good either. If a button does nothing at all, people think they missed it. What goes is moving, growing and turning. Colour and a fade can stay.

To see this version, press Ctrl or Command with Shift and P in Inspect, type `reduced`, choose the one that emulates it and refresh. Turn it off again when you’re done.

### It moves, but not right

| What you see | Most likely |
|---|---|
| It eases in when you move on, and snaps back when you move off | The `transition` ended up inside `:hover`. Move it back to `.door` itself. |
| No transition at all | The name in `transition` isn’t the thing that’s really changing. |
| The line never shows up | The `p` has `opacity: 0` of its own. It ends the way it normally looks, and normally it’s invisible. |
| Something else is slowly changing for no reason | You wrote `transition: all`. Name just the two things that should move. |

## Topic · Transitions, animation and reduced motion

### Before we start

Have you come across an animation on a web page that annoyed you? What was annoying about it?

### Starting code

Have me make a new folder called css-motion, open it in VS Code and create these two files.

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
    <main>
      <article>
        <h2>English</h2>
        <p>Places left: 10</p>
        <button>Enrol</button>
      </article>
      <p class="message">Lin, you're enrolled in English</p>
    </main>
  </body>
</html>
```

style.css

```css
body { margin: 40px; }
article { border: 1px solid #c9d3dd; border-radius: 16px; padding: 24px; max-width: 320px; }
button { background: #1f5a96; color: #ffffff; border: 0; border-radius: 999px; padding: 12px 24px; }
button:hover { background: #174572; }
```

### Quick checks

1. (Step 1) You write `transition` in `button:hover` only. Which half of the movement do you lose?
2. (Step 2) A box opens by growing in `height`, and on a full page it stutters. Why? What would you use instead?
3. (Step 3) A banner slides in from the side. What should somebody who chose reduced motion see?

### Goals

- Add short changes to a button and a message.
- Follow the system setting for people who are made unwell by animation.

### Leave out

Animation libraries, animation that follows scrolling and 3D.

### References

<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions/Using>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Let the button's colour change gradually, and shrink it slightly while it's pressed | Moving on, moving off and pressing all show a change that's neither sudden nor slow |
| 2 | Let the “you're enrolled” message fade in from slightly below | It appears on refresh and comes to rest where it was before |
| 3 | When the system asks for reduced motion, remove the movement and keep only gentle changes | With the setting emulated in Inspect nothing moves, and the button still visibly responds |

### Tutor notes and answer key (for the AI only)

**Step 1**

When a style changes, the default is to jump. transition says which properties should take some time to get there. On button itself it works both ways. Only on :hover, it snaps back when the mouse leaves. A tenth or two of a second is enough for a small response. Longer feels like waiting. Offer `transition: background 150ms ease, transform 150ms ease;`, then `button:active { transform: scale(0.97); }`. Have me try 1500ms to feel why it shouldn't be long.

Ask before moving on: Why not `transition: all`?

Listen for: When another style changes later, that moves too, and nobody can tell why. Name only what should move.

**Step 2**

A transition needs a change to set it off. To move something as soon as it appears, write the route with `@keyframes`. Prefer transform and opacity. They don't push the neighbours and are easier on the browser. Changing width or top means working out the layout again every time, and it can stutter. If this is new to me, show me a different example first.

```css
@keyframes grow { from { transform: scale(0.9); } }
h2 { animation: grow 300ms ease-out; }
```

The start is invisible and 8px lower, `opacity: 0; transform: translateY(8px);`. With only from, the end is the element's normal look. Use it on .message for 200 to 300 milliseconds. If the message vanishes when it's finished, the starting look was put on the element itself.

Ask before moving on: What does this animation tell the reader? If it told them nothing, would you keep it?

Listen for: That there's a new message here. If it says nothing, take it out.

**Step 3**

Large things moving or growing make some people dizzy and sick. They can choose reduced motion in their system, and a page can ask. Reduced doesn't mean everything off. Remove moving and scaling. Gentle colour changes and fades can stay, because the response itself is useful. In Inspect, press Ctrl or Command, Shift and P, type reduced and emulate it. Put `@media (prefers-reduced-motion: reduce) { … }` at the end. Inside, stop the button from shrinking and take the upward movement out of the fade. If only transform on the message was changed, the old animation still runs. A second `@keyframes` with opacity alone fixes that.

Ask before moving on: You could also write it the other way round, still by default and moving only when nobody has asked for less. What's good about that?

Listen for: A new animation I forgot to deal with won't reach the people it makes unwell.

### Quick check answers (for the AI only)

1. The way back. Put it on `button` and it works in both directions.
2. The browser works out where everything goes again for every frame. Use transform and opacity, which leave the neighbours alone.
3. The same banner without the slide. It can fade in, or just be there.

### Explain it back

How do you decide whether something should be animated? How do you make animation safe for people who are sensitive to motion?

For the AI only: Does it help people see what changed, is it short, and would anything be lost without it? Check prefers-reduced-motion, and when it's on, remove the movement and keep only a gentle fade or colour change.
