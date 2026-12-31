---
name: Events: click, type and submit
line: You click Enrol. The page blinks and your name’s gone.
need: Find and edit elements in the DOM
time: 30 min
out: A page that responds to clicks, typing and form submission
where: course-signup
checked: 2026-12-25
---
## Explanation

You’re designing a luggage tag. Each letter appears on the proof as you type. You turn it over. Blank on the back, good. You turn it over again, press Enter and the whole page opens afresh. There goes your lettering.

All that action in the space of a few centimetres. Tell the program to do something whenever anyone touches the area and it might turn the tag over with every keystroke.

### Leave a name for later

The browser can tell a program what happened. A button was activated, `click`. Someone edited the contents of a field, `input`. A form is ready to go, `submit`. Each of these named occurrences is an event.

This little shop only makes proofs. Save it as `tag.html`, open it in a browser and try a made-up place name.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Luggage tag</title>
<form>
  <label for="word">Lettering</label>
  <input id="word" required>
  <button type="button" id="flip">Turn over</button>
  <button type="submit">Approve</button>
</form>
<p id="proof">Front awaiting lettering</p>
<p id="result"></p>
<script>
  const box = document.querySelector('#word');
  const proof = document.querySelector('#proof');
  const result = document.querySelector('#result');
  let back = false;

  function preview() {
    const word = box.value.trim();
    proof.textContent = back ? 'Blank back' : (word || 'Front awaiting lettering');
  }

  function turn() {
    back = !back;
    preview();
  }

  function confirmText(event) {
    event.preventDefault();
    const word = box.value.trim();
    result.textContent = word ? 'Last approved: ' + word : 'Spaces alone won’t do';
  }

  document.querySelector('#flip').addEventListener('click', turn);
  box.addEventListener('input', preview);
  document.querySelector('form').addEventListener('submit', confirmText);
</script>
</html>
```

With those last three lines the script has made its arrangements and can knock off. There’s no line saying “Wait here until someone turns the tag over”. Go and make tea. When you come back and press “Turn over”, the browser calls `turn`.

Inside `turn` there’s a `preview()`, brackets and all. You need to see the new side straight away, so `turn` makes that call itself. Two lines from the bottom, `preview` goes in by name. The browser keeps the function for the next edit and the one after that. Put brackets on it there and you draw the proof immediately. What you hand over is the return value of that one drawing job. With no `return` in the function, that’s `undefined`. Nobody left to call next time.

### Does the front know what you typed on the back?

Type “Cloud”, turn the tag over and add “ Bay”. The box says “Cloud Bay”. The proof still says “Blank back”. Turn it back and both words are there.

Two things have a memory here. The variable `back` keeps track of which side is up. It starts at `false` and `!` reverses it each time. The lettering lives in the field. Read `box.value` whenever you need the latest version. Deleting a word or pasting a whole sentence also fires `input`. Counting keystrokes would have a hard time with paste.

`trim()` gives you a copy with the space at either end removed. The field keeps the original. If the copy is empty, `||` supplies “Front awaiting lettering” for the proof.

### How turning over could put in an order

Press Enter in the field. The page stays put and “Last approved: Cloud Bay” appears below the proof. Add “ Island”. The proof changes. The approved line stays at “Cloud Bay”. The two last read the field one edit apart.

“Turn over” gets an explicit `type="button"`. An ordinary button in a form can default to submitting it. You only meant to check the back and the engraver is already getting to work.

Listen for approval on the form itself. Whether you press Approve or hit Enter in this field, the browser checks the required field first. Delete everything and try. The reminder arrives before `confirmText` even gets a call. Once the check passes, the browser hands the function details of this particular submission in an argument we’ve called `event`.

`event.preventDefault()` stops the browser going ahead with its usual job of sending the form and opening the destination. The rest of the function still runs, so you can see the approved wording. Refresh and that line is gone too. If the shop is to remember it tomorrow, it’ll need somewhere to keep it.

## Topic · Events: click, type and submit

### Before we start

What does Enrol do today? Is showSeats working?

### Starting code

Keep your project or use these two files in a fresh course-signup. Use made-up names.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <header>
      <h1>Course enrolment</h1>
    </header>
    <main>
      <article id="english">
        <h2>English</h2>
        <p>Sunday 10:00</p>
        <p class="left">Places left: 10</p>
      </article>
      <article id="maths">
        <h2>Maths</h2>
        <p>Saturday 14:00</p>
        <p class="left">Places left: 2</p>
      </article>
      <article id="coding">
        <h2>Coding</h2>
        <p>Saturday 10:00</p>
        <p class="left">Full</p>
      </article>
      <h2>Enrol</h2>
      <form id="signup">
        <label for="name">Name</label>
        <input id="name" name="name" required>
        <label for="course">Course</label>
        <select id="course" name="course">
          <option value="english">English</option>
          <option value="maths">Maths</option>
          <option value="coding">Coding</option>
        </select>
        <button>Enrol</button>
      </form>
    </main>
  </body>
</html>
```

app.js

```js
const courses = [
  { id: 'english', name: 'English', seats: 10, signed: [] },
  { id: 'maths', name: 'Maths', seats: 3, signed: ['Ming'] },
  { id: 'coding', name: 'Coding', seats: 2, signed: ['Lin', 'Zhou'] },
];

function seatsLeft(course) {
  return course.seats - course.signed.length;
}

function showSeats() {
  for (const course of courses) {
    const line = document.querySelector('#' + course.id + ' .left');
    const left = seatsLeft(course);
    if (left > 0) {
      line.textContent = 'Places left: ' + left;
    } else {
      line.textContent = 'Full';
    }
  }
}

showSeats();
```

### Quick checks

1. (Step 1) You write addEventListener('click', save()). It saves as soon as the page opens, and clicking does nothing. Why?
2. (Step 2) A counter shows how many letters are left, and it has to be right after a paste as well. Which event do you listen for?
3. (Step 3) You take preventDefault out. Somebody submits the form, and your message flashes up and is gone. Why?

### Goals

- Make a button, an input and a form respond.
- Explain what calls my event handler.
- Read a submitted form without reloading the page.

### Leave out

Persisting entries and deciding who gets a place.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events>
<https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event>
<https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a button to show available courses only | Coding disappears on the first click and returns on the second |
| 2 | Preview the trimmed name while typing | Lin shows the chosen name. Empty input or spaces ask for a name |
| 3 | Acknowledge the enrolment without reloading | Lin and English appear together whether submitted by button or Enter |

### Tutor notes and answer key (for the AI only)

**Step 1**

Use type="button" and id only-open above the cards. Register a click with addEventListener. Pass a function, don't call it. Toggle onlyOpen with ! and hide each article when onlyOpen && seatsLeft(course) === 0.

Ask before moving on: Has the handler run just because you registered it?

Listen for: No. It waits for the event.

**Step 2**

Put a paragraph with id name-note after the input. Listen for input on #name. Check value.trim() against the empty string.

Ask before moving on: How would change behave on a text input?

Listen for: It generally waits for a committed change, often when focus leaves.

**Step 3**

Listen to submit on #signup. Required checks run first. Try event.preventDefault(), then add a paragraph with id message and role="status". Match the select value to a course ID and show the name and course via textContent.

Ask before moving on: Did the number of places fall?

Listen for: No. We haven't changed the data or called showSeats again.

### Quick check answers (for the AI only)

1. The brackets run save straight away, and what's handed over is its result. Hand over save, without brackets.
2. input. It fires whenever the text changes, however the change was made.
3. The browser sends the form and opens the page afresh, and your message goes with the old page.

### Explain it back

Why prevent the default action? Why listen to submit?

For the AI only: The default can navigate away. The form handles valid keyboard and button submissions alike.

### Next

For the project, practise reading errors away from the site. On the browser checklist, try localStorage.
