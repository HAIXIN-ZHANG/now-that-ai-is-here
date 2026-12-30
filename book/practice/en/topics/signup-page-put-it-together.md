---
name: Put it together: the enrolment page
line: All the parts are on the bench. Time to give someone a place.
need: Handle a form submission and store data locally
time: 60 min
out: A working enrolment page that remembers a fictional booking
where: course-signup
checked: 2026-12-25
---
## Explanation

It’s pouring. I borrow the last umbrella from a café. The person behind the counter clicks a button. Umbrellas available, zero. On my way out I glance back. They’ve refreshed the page.

There’s another umbrella.

If you manage to get that one, save it for me. In the meantime, where did it come from?

### Three places to ask

There’s a number on the screen, a list of loans in memory and a copy of that list in the browser’s storage. On a good day they all tell the same story.

Change just the number and it jumps back to one the next time the program draws the page from the empty list. Update just the list and the customer still sees one. Update both but forget to save, and you can run a perfectly respectable lending service right up until somebody reloads the page.

That last one sounds promising. There’s another possibility, though. The café saved the list just fine and opened for business by saving a fresh, empty list over it.

Check the stored entry **before** refreshing. No name there yet? Look at the path from the button to the save. Name there until you reload? Look at what the page reads and writes on startup, in order. Resist the urge to clear all your browser data. That’s the crime scene.

### Send in a second customer

Leave the screen out of it for a minute. Give the program a list and a customer and ask for a decision. Save this whole block as `umbrella.mjs` in your practice folder and run `node umbrella.mjs`. A scrap of paper called `slip` stands in for the string the browser would keep.

```js
{
  let slip = '[]';
  let loans = JSON.parse(slip);
  function lend(raw) {
    const name = raw.trim();
    if (!name) return 'A name, please';
    if (loans.includes(name)) return 'You already have it';
    if (loans.length >= 1) return 'All out';
    loans.push(name);
    slip = JSON.stringify(loans);
    return 'Here you go';
  }
  for (const who of ['  ', ' Ray ', 'Ray', 'Sunny']) {
    console.log(lend(who), slip);
  }
  loans = JSON.parse(slip);
  console.log('Left after reading it back', 1 - loans.length);
}
```

It prints:

```text
A name, please []
Here you go ["Ray"]
You already have it ["Ray"]
All out ["Ray"]
Left after reading it back 0
```

Look at line three. When Ray comes back, we’re also out of umbrellas. Swap those two checks and the list stays exactly the same, but the person behind the counter says something different. Which would you like Ray to hear? That’s a decision for the café. And if two people called Ray walk in, this little list can’t tell them apart. I wouldn’t try to collect a debt on the strength of it.

### Put the button back

Our scrap of paper can only do so much. The program ends and `slip` goes with it. A working page reads the saved string from `localStorage` and uses the starting list if there’s no entry yet. Draw the page once from what you read.

On submission, stop the form’s default navigation, find the item the customer picked this time and ask for a decision. A refusal gets a reason and stops there. On success, update the list, redraw from it and then save it. Storage can fail too. If it does, don’t promise the customer the record will survive a reload.

Back on your enrolment page, jot down what you’ll try. For each attempt, note which course changed and which stayed put, as well as what the message said. Fill one course, then switch to another and try again. A handler that always updates the first course can look impeccable all day if you only ever test the first course.

Try a very long made-up name on a narrow screen. You can get the count right and still leave someone scrolling sideways to find out whether they got in.

Running only on your computer? Mark the phone check as untested. If your practice page is already public, ask a friend to open the same address on their phone and both try it with made-up names. If you both get the last umbrella, speed has very little to do with it. You’ve each been handed the same kit for setting up shop. You’re sitting behind separate counters. That’s worth mentioning in the instructions you’ll write next.

## Topic · Put it together: the enrolment page

### Before we start

What happens on submit? Do the counts survive a refresh?

### Starting code

Keep your own project. Check app.js for loading, saving, seatsLeft, showSeats and a submit handler. Fill only missing pieces from the starter. Use both files only for a fresh project. Use fictional names and an unused practice storage key.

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
      <p id="message" role="status"></p>
    </main>
  </body>
</html>
```

app.js

```js
const firstCourses = [
  { id: 'english', name: 'English', seats: 10, signed: [] },
  { id: 'maths', name: 'Maths', seats: 3, signed: ['Ming'] },
  { id: 'coding', name: 'Coding', seats: 2, signed: ['Lin', 'Zhou'] },
];
const saved = localStorage.getItem('course-signup');
const courses = saved ? JSON.parse(saved) : firstCourses;

function save() {
  localStorage.setItem('course-signup', JSON.stringify(courses));
}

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

function findCourse(id) {
  for (const course of courses) {
    if (course.id === id) {
      return course;
    }
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const course = findCourse(document.querySelector('#course').value);
  document.querySelector('#message').textContent = 'Received: ' + name + ', ' + course.name;
}

document.querySelector('#signup').addEventListener('submit', handleSubmit);
showSeats();
```

### Quick checks

1. (Step 1) You save to `localStorage` first and add the name to the list afterwards. What's wrong with what's been saved?
2. (Step 2) English is full and Maths has places. Somebody who's already in English signs up for Maths. Which of your checks should stop them?
3. (Step 3) Why test against a list rather than going by feel?

### Goals

- Trace one enrolment from a click to the data, the screen and storage.
- Reject invalid enrolments and explain why.
- Check the page against the list and describe what it still can’t do.

### Leave out

Accounts, shared databases and real enrolments.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event>
<https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage>
<https://www.w3.org/WAI/test-evaluate/preliminary/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make one enrolment stick | Lin takes English from ten to nine places and nine survives a refresh |
| 2 | Give three different reasons for turning someone away | Try spaces, a repeat name and a full course. No places lost |
| 3 | Try six different paths and improve one thing | Record each result or mark it untested. Show one improvement |
| 4 | Commit and, if already published, push and open it on a phone | Try an enrolment and name two limitations. If local only, commit and record that the phone test wasn't run |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with fresh exercise data. Add the trimmed name to course.signed, call showSeats and save, confirm via textContent and clear the input. Work in the existing submit handler.

Ask before moving on: What if only the number on screen changed?

Listen for: The next calculation or refresh would start from the old data.

**Step 2**

Check before mutation. Write whyNot(course, name) with early returns. Check a trimmed empty name, signed.includes(name), then seatsLeft <= 0. Return an empty string on success. In the handler show a problem and return immediately.

Ask before moving on: If I'm already on a full list, what should I hear?

Listen for: That I'm already enrolled. Check that first.

**Step 3**

Try keyboard only and visible focus, 320px width, a very long name, the literal name `<b>Lin</b>`, filling Maths then trying again, and refreshing after removing only this exercise's stored record. Use textContent if the name turns bold. Try overflow-wrap: anywhere for long names. In Safari on a Mac, Tab reaches buttons only with Keyboard Navigation on in System Settings. If all pass, clarify a message.

Ask before moving on: Which result surprised you?

Listen for: An honest observation or the least certain check.

**Step 4**

Inspect changes before staging only safe files. Wait for publication and try a private window if stale. Never invite real details. A phone and a computer have separate lists.

Ask before moving on: What if two phones take the last place together?

Listen for: Both may appear to succeed. A shared server and database would have to make that decision.

### Quick check answers (for the AI only)

1. It's the old list, without the new name. Change the data first, then draw the page from it and save it.
2. None of them. They look at the course that was picked: there's a name, it isn't on that list yet, and there's room.
3. Going by feel, you take the road you know works. A list takes you to the ones you hadn't thought of, such as an empty name or a second course.

### Explain it back

Walk me through a booking in one minute. What can the page still not promise?

For the AI only: Validate, update the list, render and save. There's no shared count or reliable identity.

### Next

A README someone can actually follow
