---
name: Where focus should go
line: The dialog closed, and the keyboard user was thrown back to the top of the page.
need: Go through a page with a keyboard and write click events
time: 35 min
out: A dialog nobody gets lost in, open or closed
checked: 2026-12-25
---
## Explanation

Halfway through the film you slip out to the toilet.

You push the door open again and it’s pitch black. You stand in the aisle and think, which row was I in?

### Your seat’s gone

Someone using a keyboard has a seat on a web page too. Whichever button they’re on now is where the next Tab sets off from. That place is the focus.

Now and then they’re still sitting there when somebody takes the chair. Make a new empty folder, save this in it as `seats.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Seats</title>
<h1>Tickets for tonight</h1>
<p>Row 7, seat 5 <button>Refund</button></p>
<p>Row 7, seat 6 <button>Refund</button></p>
<p>Row 7, seat 7 <button>Refund</button></p>
<pre></pre>
<script>
  for (const button of document.querySelectorAll('button')) {
    button.onclick = () => {
      button.closest('p').remove();
      const now = document.activeElement;
      document.querySelector('pre').textContent =
        'Refunded. Now sitting on: ' + now.tagName;
    };
  }
</script>
</html>
```

Press Tab until you’re on Refund for seat 6, then press Enter. The ticket’s gone, and below it says

```text
Refunded. Now sitting on: BODY
```

`document.activeElement` is the place the browser has on file. The button went when its row went, so there was nothing left to sit on, and the browser said, right, you’re sitting on the whole page. In other words, standing in the aisle.

Press Tab once more and where do they end up? Some browsers remember roughly where they were. Some start counting again from the top. Anybody with a mouse noticed none of this. Their eyes never left the spot.

### Being shown to a seat

When the page changes by itself, somebody has to come along with a torch and show them the way. There’s only one line for that, `element.focus()`.

Try showing them to the heading first. Add this line under `button.closest('p').remove();`.

```js not-run
document.querySelector('h1').focus();
```

Refresh and refund another ticket. It still says `BODY`.

No error, and nobody was shown anywhere. A heading is writing on the wall. It isn’t normally a seat, so you can’t sit on it. You have to give it a chair, in the HTML.

```html
<h1 tabindex="-1">Tickets for tonight</h1>
```

Try again and it says `H1`. The `-1` means an usher may bring people here, but anyone walking along by themselves with Tab won’t stop at it. There’s no need to stop at a heading every time anyway.

Still, they’ve only refunded the middle ticket. Is marching them to the heading right at the front a good idea? Seat 7 is right next door, with nobody in it. Where’s the best place to take them, and what if next door has been refunded as well? That one’s for the exercise.

### Out, and back in

It’s more common for a small window to pop up in the middle. Are you sure you want a refund?

That’s like someone coming to fetch you before the end for a quick word outside. Two things have to go right.

- **When you go out, you really go out.** The window opens and the focus has to go inside it. Otherwise they’re looking at “Are you sure?”, they press Enter, and what they’ve pressed is something back there in the dark.
- **When you come back, you get the same seat.** The window closes and the focus returns to the button they pressed, and they carry on from there.

If you build your own from scratch, you have to remember both. The browser comes with a `<dialog>`. Open it with `showModal()` and it does both for you, and throws in a third. Esc closes it.

There’s one case where even that can’t help. They have their word outside, come back in, and the seat was the very one they’ve just refunded.

### Stop tapping people on the shoulder

Once you know about `focus()`, your hands start to itch. A new message has arrived, let’s take them to see it. The search results are in, let’s take them to those.

They were typing. Halfway through a sentence the cursor vanished, and the rest of it went into a different box.

If they haven’t moved, don’t move them. If all you want is to mention something, write it on the page and give it `role="status"`. A screen reader will find a gap and read it to them, and they stay in their seat.

You only need to show people the way on a few occasions. They opened something, they closed something, or the chair they were on has gone.

## Topic · Where focus should go

### Before we start

Have you gone through your own page with a keyboard? When a dialog opens, where does the next Tab take you?

### Starting code

Have me make a new folder called a11y-focus, open it in VS Code and copy this into index.html exactly as it is.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
    <style>
      .box { position: fixed; inset: 20% 20px auto; background: white; border: 2px solid #1c2733; padding: 20px; }
    </style>
  </head>
  <body>
    <h1>My courses</h1>
    <ul>
      <li>English <button data-name="English">Cancel</button></li>
      <li>Maths <button data-name="Maths">Cancel</button></li>
      <li>Coding <button data-name="Coding">Cancel</button></li>
    </ul>
    <p id="message" role="status"></p>
    <a href="#top">Back to top</a>

    <div class="box" id="ask" hidden>
      <h2 id="question">Cancel?</h2>
      <button id="yes">Cancel enrolment</button>
      <button id="no">Keep it</button>
    </div>

    <script>
      const ask = document.querySelector('#ask');
      let current;
      for (const button of document.querySelectorAll('li button')) {
        button.addEventListener('click', () => {
          current = button;
          document.querySelector('#question').textContent = 'Cancel ' + button.dataset.name + '?';
          ask.hidden = false;
        });
      }
      document.querySelector('#no').addEventListener('click', () => {
        ask.hidden = true;
      });
      document.querySelector('#yes').addEventListener('click', () => {
        ask.hidden = true;
        current.closest('li').remove();
        document.querySelector('#message').textContent = current.dataset.name + ' cancelled';
      });
    </script>
  </body>
</html>
```

### Quick checks

1. (Step 1) A dialog is open. You press Tab a few times and end up on a link in the page behind it. What's wrong?
2. (Step 2) The fourth Edit button on a list opens a dialog, and you close it with Esc. Where should the focus be?
3. (Step 3) The button that was pressed has been deleted. What about the focus?

### Goals

- Build a dialog with `<dialog>` that works from a keyboard.
- Put people somewhere sensible when things open, close or disappear.

### Leave out

Building a dialog from scratch, focus when a single-page app changes page, and complex menus.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog>
<https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>
<https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the dialog with the keyboard and see where the focus is, then switch to `<dialog>` | The focus is inside once it's open, and can't reach the page behind |
| 2 | Close the dialog and see where the focus returns | Both Keep it and Esc bring it back to the same Cancel button |
| 3 | After a course is really cancelled, put the focus somewhere sensible | The next Tab doesn't start again from the top, and removing all three causes no error |

### Tutor notes and answer key (for the AI only)

**Step 1**

The box covers the page but the focus is still behind it. A keyboard user looks at the box and presses what's underneath. When a dialog opens the focus must go in, and it mustn't reach the page behind until it closes. The browser's own dialog element, opened with showModal(), does both and closes on Esc. Have me try the old one with the keyboard first. Press Enter on Cancel for English, then Tab. Where am I? Then replace `<div class="box" id="ask" hidden>` with `<dialog id="ask" aria-labelledby="question">`, change its closing tag and drop the .box styles. `ask.hidden = false` becomes `ask.showModal()`, and `ask.hidden = true` becomes `ask.close()`. With `ask.show()` the page behind can still be reached and Esc won't close it.

Ask before moving on: Once it's open, the focus lands on Cancel enrolment. What happens to someone who presses Enter twice in a hurry?

Listen for: They've cancelled. Put Keep it first, or give it autofocus, so the focus starts on the safe one.

**Step 2**

After closing, people should be back where they were and able to carry on. dialog returns the focus to whatever had it before it opened. A home-made one has to remember that itself. Have me try Maths, then Keep it, then again with Esc. Typing `document.activeElement` in the Console shows who has the focus.

Ask before moving on: The old version hid the box with hidden. Where did the focus go?

Listen for: The focused button disappeared, so the browser put the focus back on the page as a whole. Where the next Tab goes varies, and it's often the top.

**Step 3**

After a successful cancellation the row and its button are gone, so there's nothing to return to. I have to choose a place. It should be close to where I was and make sense. `element.focus()` puts it there. Headings and paragraphs can't normally take it. They need tabindex="-1", which lets code put the focus there and keeps Tab from stopping. If I'm stuck, save the next row's button before removing with `const next = current.closest('li').nextElementSibling;`, then use `(next?.querySelector('button') ?? title).focus();`, where title is the h1 with tabindex="-1". Do it after closing and removing, or closing will hand the focus back again.

Ask before moving on: Why not put it on the message “Maths cancelled”?

Listen for: That has role="status", so a screen reader announces it anyway. The focus is more use where the person will act next.

### Quick check answers (for the AI only)

1. The focus has got out. While the dialog's open it should stay inside. Open a dialog element with showModal() and the browser sees to that.
2. On that fourth Edit button, so that the next Tab carries on from there.
3. Put it somewhere close by that makes sense, such as the button in the next row, or the heading of that part if there are no rows left.

### Explain it back

Where does the focus go when a dialog opens, when it closes and when something is deleted?

For the AI only: Into the dialog, where it stays while it's open. Back to the button that opened it. If that button is gone, somewhere nearby that makes sense. Don't grab the focus every time the page changes. Someone may be typing.

### Next

Labels, names and the first rule of ARIA
