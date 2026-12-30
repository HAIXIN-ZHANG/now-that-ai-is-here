---
name: Use the page with only a keyboard
line: Put the mouse in a drawer. Does your page still work?
need: HTML, CSS and click events
time: 30 min
out: A page you can enrol on without a mouse
checked: 2026-12-25
---
## Explanation

The power’s out. You put a hand on the wall and set off for the toilet.

A door frame. That’s the bedroom. Further along there’s another one, the study.

It’s normally three steps. Tonight you’re counting doors.

### Door by door

This is how people get around a web page without a mouse. Press Tab to reach the next thing you can use. Shift and Tab takes you back one. When you’re there, press Enter or Space to push the door.

Make a new empty folder, save this in it as `hall.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Hallway</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .hall { display: flex; gap: 16px; }
  .hall > * {
    padding: 40px 16px; border: 2px solid #5a4632;
    background: #f1e7da; color: #2e2419; font: inherit;
  }
  .toilet { order: -1; }
</style>
<div class="hall">
  <button>Bedroom</button>
  <div class="painted">Storeroom</div>
  <button>Study</button>
  <button class="toilet">Toilet</button>
</div>
<pre>Still standing at the front door</pre>
<script>
  const painted = document.querySelector('.painted');
  painted.onclick = () => alert('In you go');
  document.addEventListener('focusin', (event) => {
    document.querySelector('pre').textContent =
      'Hand on: ' + event.target.textContent;
  });
</script>
</html>
```

Click in the address bar, take your hand off the mouse and keep pressing Tab. The line at the bottom tells you which door you’ve got your hand on. (On a Mac, use Chrome for this. Safari normally skips some things.)

Whatever you’re touching right now has the focus. The browser draws a ring around it. That’s the cold of the door handle against your fingers.

### One of the doors is painted on

Bedroom, study, toilet. There’s one missing. The storeroom.

Click it with a mouse and it’s fine. “In you go,” it says. Feel for it with your hand and the wall’s flat. That’s no door. Somebody has painted one on the wall, and painted it rather well.

A `<div>` is wall. Give it a colour, a border and a click and it looks just like the door beside it. Tab slides straight over without so much as slowing down.

Whoever painted it won’t notice. They’ve had the lights on the whole time.

The easiest way to get a real door is not to paint your own. For anything you can push, use something that was born a door. The one that comes with the web is called `<button>`.

### The toilet’s on the left and your hand finds it last

There’s another odd thing. On the screen the toilet is on the far left, first in line. Press Tab and it comes last.

`order: -1` in the styles moved it to the front, and all it moved was where it appears. Tab doesn’t go by appearances. It goes in the order things are written in the HTML, and there the toilet’s at the end.

Your eyes say left and your hand goes right. With four doors you can put up with it. Put forty things on a page, with the focus leaping about between them, and people get dizzy.

So if something should come first, write it first in the HTML. Don’t let the styles push in.

### Whoever took the ring away

Some people find that ring ugly. They write `outline: none` in the styles and it’s gone.

The doors are all still there, and they open. It’s your fingers that have gone numb. You touch something and feel nothing. You’ve pressed Tab seven times, you don’t know which door you’re standing at, and you’re not about to push it.

If it’s ugly, draw a nicer one. Don’t take it away.

### It isn’t only your power that’s out

Some people’s hands shake and the mouse won’t stay still. Some can’t see the arrow on the screen. Somebody has an arm in plaster and will be fine next month. And somebody else is just quick, and can’t be bothered lifting a hand off the keys in the middle of a form.

Checking doesn’t take much. Five minutes, starting at the address bar and pressing all the way to the end. At each press, ask three things.

- Where am I now, and can I tell?
- Can I get to everything I ought to?
- Once I’m there, does it open?

The third one often gets forgotten. People touch the door and walk on without trying the handle.

## Topic · Use the page with only a keyboard

### Before we start

How would you use your computer if you hurt your hand or the trackpad broke?

### Starting code

Have me make a new folder called a11y-keyboard, open it in VS Code and copy this into index.html exactly as it is. Tell me only that it works perfectly with a mouse and that three things are wrong with a keyboard.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
    <style>
      :focus { outline: none; }
      .button { display: inline-block; background: #1f5a96; color: white; padding: 12px 20px; cursor: pointer; }
    </style>
  </head>
  <body>
    <h1>Course enrolment</h1>
    <a href="#rules" tabindex="3">Read the rules first</a>
    <p><label for="name">Name</label> <input id="name" tabindex="1"></p>
    <p><label for="phone">Extension</label> <input id="phone" tabindex="2"></p>
    <div class="button" id="join">Enrol</div>
    <p id="message" role="status"></p>
    <h2 id="rules">Rules</h2>
    <p>You can cancel up to one day before the course.</p>
    <script>
      document.querySelector('#join').addEventListener('click', () => {
        document.querySelector('#message').textContent = 'You are enrolled';
      });
    </script>
  </body>
</html>
```

### Quick checks

1. (Step 1) You're on the third button and you want the second. Which keys take you there, and which press it?
2. (Step 2) A div has a click handler, and you give it tabindex="0". Can you press it with Enter now?
3. (Step 3) Why shouldn't you write tabindex="3"?

### Goals

- Go through my own page with a keyboard and note where I get stuck.
- Fix the three most common faults: can't reach it, can't see where I am, wrong order.

### Leave out

Focus in dialogs (the next topic), building complex widgets and keyboard shortcuts.

### References

<https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html>
<https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html>
<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without the mouse, start at the address bar, try to fill in a name and enrol, and note where I get stuck | All three faults are written down and nothing has been changed yet |
| 2 | Make Enrol work from the keyboard | Tab reaches it, Enter and Space both press it, and “You are enrolled” appears |
| 3 | Make it clear where I am, in the same order as on the screen | Tab goes through the rules link, Name, Extension and Enrol, with a visible ring at each |

### Tutor notes and answer key (for the AI only)

**Step 1**

Some people's hands shake, some can't see the pointer and some simply prefer keys. Tab goes forward, Shift and Tab goes back, Enter opens a link, and Enter or Space presses a button. The place I've reached is called the focus. Safari on a Mac doesn't stop at links by default, so use Chrome here. Have me click the address bar first. Starting from a click in the middle of the page makes the earlier items look unreachable. At each press ask where I am and how I can tell, and at the end whether anything was never reached.

The three are Enrol can't be reached, nothing shows where the focus is, and the focus jumps to Name first and gets to the link last.

Ask before moving on: Which of the three stops someone enrolling altogether?

Listen for: The button that can't be reached. The other two make the page hard to use. This one makes it impossible.

**Step 2**

To the browser a div is only a box. It doesn't know it can be pressed. A button can be reached, answers to Enter and Space, and is announced as a button by a screen reader, all built in. Ask which tag was made for this. Keep the id and the click code needs no change. `border: 0; font: inherit;` tidies the look. Make sure I try Enter and Space, not only Tab.

Ask before moving on: Would adding tabindex="0" to the div be enough?

Listen for: No. It could be reached, but Enter and Space would do nothing and a screen reader wouldn't know it's a button. I'd have to add all that myself.

**Step 3**

`outline: none` took the ring away, and keyboard users depend on it. If it's ugly, replace it with something as clear. `:focus-visible` shows a ring when the browser thinks it's needed, which usually leaves out mouse clicks on a button. Order follows the HTML, so don't use a tabindex above 0. Remove `:focus { outline: none; }`, offer `:focus-visible { outline: 3px solid #1f5a96; outline-offset: 2px; }`, delete all three tabindex values and go round again. Don't put tabindex="0" on everything either. Stopping at plain text is tiring.

Ask before moving on: What happens to an order made with tabindex when you add a field in the middle?

Listen for: Every number after it has to change, and missing one spoils the order. Get the HTML in the right order and there's nothing to maintain.

### Quick check answers (for the AI only)

1. Shift and Tab together to go back one, then Enter or Space to press it.
2. No. The focus gets there now, but the keys still do nothing. A real button does both by itself.
3. It jumps ahead of everything that's in the normal order, and it gets into a muddle as soon as the page changes.

### Explain it back

How do you check in five minutes that a page works with a keyboard?

For the AI only: Put the mouse away, start at the address bar and press Tab through the page. Can I reach everything, see where I am, follow a sensible order, and press things with Enter or Space?

### Next

Where focus should go
