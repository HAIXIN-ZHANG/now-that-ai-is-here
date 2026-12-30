---
name: Forms: inputs, labels and buttons
line: The hint says “Enter your name”. One keystroke and the hint’s gone.
need: A page with several courses
time: 30 min
out: A form you can use with a keyboard and a reminder for missing names
where: course-signup
checked: 2026-12-25
---
## Explanation

The print shop hands you a slip with a six on it. Six prints? Six inches? Come back at six? You knew exactly what it meant while the clerk was saying it.

A form can give you the same remarkably short memory. The hint inside a box asks for a collection number. You type it, look down at your phone for a moment and look back up at a six. You’ve just typed over the question.

### Give the question a place of its own

Save this as `prints.html` and open it in a browser. Make up a ticket number. There’s no print shop at the other end, but your browser can keep a record of what you look up.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Find my prints</title>
<form method="get">
  <p>
    <label for="ticket">Collection number (required)</label>
    <input id="ticket" name="ref" placeholder="e.g. P74" required>
  </p>
  <p>
    <label for="shop">Pick-up shop</label>
    <select id="shop" name="branch">
      <option value="e">East Station</option>
      <option value="w">West Bridge</option>
    </select>
  </p>
  <button type="submit">Find my prints</button>
</form>
</html>
```

Imagine you’ve got a bag in each hand and one finger free. Aim for the words “Collection number”. The cursor lands in the box. Press Tab to get to the shop menu and Tab again to reach the button. You can put the mouse well out of reach and still make your way through the form. In Safari on a Mac, Tab may pass the button by. Turn on Keyboard Navigation under Keyboard in System Settings, or try Chrome.

How does the browser know which box you meant? It doesn’t measure the distance. Swap the first label and input lines. The words move to the right and a click still works. Look for `ticket` in two places, the label’s `for` and the input’s `id`. That link also lets a screen reader announce the field’s name when you arrive there.

Copy a field to make another one and it’s easy to leave both with the same ticket. The clerk may hand you the first bag they find. Keep each `id` unique on the page. The grey `placeholder` has a useful job too. An example can disappear once you’ve typed. The question needs to stay.

### What can the clerk catch?

Leave the number blank, choose West Bridge and press “Find my prints”. The browser takes you back to the empty field. The wording depends on your browser and language. Watch where the cursor goes and whether the page moves on.

One word, `required`, got you that check. What if you type a question mark? This is a plain text box. The browser knows when it’s empty. It has no idea what a genuine ticket looks like.

Notice how `<form>` wraps all the way around the button. Pressing this submit button asks the browser to check the form before sending it. Move the button outside the form without telling it which form it belongs to. It looks just the same. Now nobody even reminds you to fill in the number.

### What if the shop moves?

Keep West Bridge selected and enter `P74`. Submit and look at the end of the new address. Here’s the part that appeared in the test.

```text
?ref=P74&branch=w
```

Cover the left half. Where did West Bridge go? The shop travels under a short code, `w`. If it moves up the road next year, you can change the sign on the menu and keep the same code for the people processing the ticket.

On the left, `ref=P74` is another pair. The `ref` comes from `name`. We deliberately picked a different word from `ticket`. One tells the shop which detail it’s receiving. The other helps the label find its box on this page.

We chose `get` here so the search travels in the address. Share that address and you share the search too. Keep passwords well away from this experiment. The page has opened again, but you’re still none the wiser about your prints. To put “Checking…” right where you were looking, you’ll need to find a particular spot on the page that’s already open.

## Topic · Forms: inputs, labels and buttons

### Before we start

Does your page list three courses? How would you use it without a mouse?

### Starting code

Keep your page. Otherwise create a fresh course-signup with this starter. Only use fictional names. A browser can put form values in the address.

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

1. (Step 1) You copy a field and change its words, but both boxes still have id="ticket". You click the second label. Where does the cursor go?
2. (Step 2) An option says East Station and has no value. What gets sent when somebody chooses it?
3. (Step 3) A box has an id but no name. You fill it in and submit. What does the address say about it?

### Goals

- Match each label to its form control.
- Use the browser’s built-in checks to catch missing information.
- Identify which values a form submits.

### Leave out

Processing submissions and styling the form.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Your_first_form>
<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label>
<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a name field and an Enrol button after the courses | Clicking Name focuses the input and Tab reaches both controls |
| 2 | Add a course menu and require a name | Choose any course and check the browser blocks a blank name |
| 3 | Submit fictional details and compare the addresses | Locate both fields, remove the input's name temporarily, compare and restore it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Show a different example first: `<label for="city">City</label> <input id="city">`. In main add a heading and a form with id signup. Pair a label's for with the input id name. Put the button inside the form. Explain how the label helps a screen reader. If Tab skips the button in Safari on a Mac, the code may be fine. Turn on Keyboard Navigation in System Settings or use Chrome.

Ask before moving on: Can a placeholder replace a label?

Listen for: It disappears when you type and may be hard to see.

**Step 2**

Label a select with id course. Match option values english, maths and coding to the article IDs. Visible English can differ from its value. Add required to the name input.

Ask before moving on: What about a name made of spaces?

Listen for: It isn't empty to this check. Later we'll trim it.

**Step 3**

Use name="name" and name="course". Default GET places the values after ? and can encode special characters. Never try a password. Distinguish id, for and name.

Ask before moving on: Have you taken a place yet?

Listen for: No. The browser sent values but nothing processed them.

### Quick check answers (for the AI only)

1. Into the first box. The browser takes the first one it finds with that id.
2. The words themselves, East Station. Change the sign, and what's sent changes too.
3. Nothing. Only boxes with a name get sent.

### Explain it back

How do id, for and name differ? Why label each input?

For the AI only: id identifies, for points to that id, name labels submitted data. Labels remain visible and make controls easier to find and focus.

### Next

For the project, try the DOM next. On the HTML checklist, try images and alternative text.
