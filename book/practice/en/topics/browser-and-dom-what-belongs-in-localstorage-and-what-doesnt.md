---
name: What localStorage can keep, and what it can’t
line: You got in. One refresh and the page has forgotten you.
need: Display remaining places from course data
time: 30 min
out: Counts that survive a refresh
where: course-signup
checked: 2026-12-25
---
## Explanation

You can’t remember how far you got in the atlas last night. Open it at your desk and there’s the bookmark, just where you left it. You read a little further, catch the bus, pull out your phone and the atlas opens at page one.

It’s easy to get the address of that bookmark wrong. It lives in the browser you used at your desk. Your phone got a copy of the book. The bookmark stayed behind.

### A bookmark with just a page number

The browser gives a site a little space called `localStorage`. Put a name on one side, the key, and a piece of text on the other, the value. Write under the same key again and you replace the old text. A refresh starts your variables from scratch. This little space usually survives.

Save this as `atlas.html` and open it in Chrome. A file you double-click has an address beginning with `file:`, and browsers make no common promise about looking after your bookmark there. If another browser forgets after one refresh, try Chrome before you blame your code. Once a page is online its address begins with `https:` and that doubt goes away.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Atlas</title>
<p id="page"></p>
<button id="next">+1</button>
<p id="note"></p>
<script>
  const key = 'atlas-demo:bookmark';
  const page = document.querySelector('#page');
  const note = document.querySelector('#note');
  let number = 1;

  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (Number.isInteger(saved?.page) && saved.page > 0) {
        number = saved.page;
      }
    }
  } catch {
    note.textContent = 'Could not read bookmark';
  }

  page.textContent = 'Page ' + number;
  document.querySelector('#next').addEventListener('click', () => {
    number += 1;
    page.textContent = 'Page ' + number;
    try {
      localStorage.setItem(key, JSON.stringify({ page: number }));
      note.textContent = '';
    } catch {
      note.textContent = 'Bookmark not saved';
    }
  });
</script>
</html>
```

On the first visit there’s no entry under this key. `getItem` gives you `null`, so we keep the initial page number, `1`. Press the plus button twice. You’ll see `Page 3`. Refresh. Nobody pressed the button twice for you, but there’s `Page 3` again.

Open developer tools on your own page. In Chrome, look under Application, then Local Storage, and select the origin of this page. Here are the actual characters alongside the key.

```text
{"page":3}
```

### Even the braces are text

On the way in, `JSON.stringify` wrote an object containing a page number as that line of text. On the way out, `JSON.parse` reads the JSON and gives us an object with a number inside again. Look closely. There are quotes around `page` and none around `3`. Store `{"page":"3"}` and the page inside comes back as a string. Add one to that and you might turn straight from page three to page thirty-one.

So the program asks one more question. Is this page a positive integer? With `saved?.page` even a stored JSON value of `null` leaves the field safely undefined. A failed check leaves us on page one. If the text won’t even parse, say there’s just an opening brace, execution jumps from `try` to `catch`. You can still read, with a small notice saying `Could not read bookmark`.

Writes can fail too. The browser might block storage or the space might be full. We turn the page first, then try to put in the bookmark. If you see `Bookmark not saved`, keep reading. Just don’t count on finding your place tomorrow.

### Who has a hand on the bookmark?

In that same row, edit the value to `{"page":86}`, press Enter and refresh. In the test it opened on `Page 86`. You didn’t read any of the intervening pages. If there were prizes for finishing the atlas, you’d run out of prizes rather quickly.

Within the same browser profile on this device, pages with the same scheme, hostname and port normally share this space. Change directories and your key may still be there. Move to a different hostname, or go from `http:` to `https:`, and you’ve changed origins. To start over, type `localStorage.removeItem('atlas-demo:bookmark')` in the Console on your practice page and refresh. You’ve taken out just your bookmark. Emptying the whole space could take the neighbours’ things too.

Lose your map colour or a reading position you don’t mind sharing and you can pick it again. For anything else, ask who can see it, who can change it and who loses out if it disappears. Scripts running in this origin can read it. A malicious script could walk off with passwords, sign-in tokens or somebody else’s home address. Keep those out. And if two people want the last ferry ticket, even two perfectly honest phones have separate memories. You’ll need a ticket office they can both ask, somewhere that can check and record the sale.

## Topic · What localStorage can keep, and what it can’t

### Before we start

Can you find courses and showSeats in app.js? Which browser are you using?

### Starting code

Use your own course-signup or these files if starting fresh. Work on an isolated practice origin with fictional data. Check keys are unused. Storage for file URLs can vary by browser. If values disappear after a refresh, try Chrome or the published address.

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

1. (Step 1) Is a stored 3 still a number when you read it back?
2. (Step 2) Why use JSON.stringify for an array of records?
3. (Step 3) The text size somebody chose, their home address and their password. Which would you keep in localStorage?

### Goals

- Save data in the browser and read it back after a refresh.
- Explain what belongs in local storage and what should stay out.

### Leave out

Real credentials, a shared database and cross-origin requests.

### References

<https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage>
<https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API>
<https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Save a value in the console and read it after refreshing | The number 3 comes back as the string '3' |
| 2 | Save the courses and load the saved copy first | Add a fictional English enrolment in the console, save and refresh. Nine places remain |
| 3 | Change the saved capacity to 999 and sort six examples | See over 900 places, explain six choices and restore the original counts |

### Tutor notes and answer key (for the AI only)

**Step 1**

Pick an unused key. For instance, if practice-n is free, try `localStorage.setItem("practice-n", 3)`, then `localStorage.getItem("practice-n")` on this page. After refreshing run only the read. Inspect Application or Storage. Remove just that temporary key.

Ask before moving on: What does a missing key give you?

Listen for: null.

**Step 2**

Rename the initial array firstCourses. Read the course-signup key. If absent use firstCourses, otherwise use JSON.parse. In save use JSON.stringify before setItem. Confirm the key belongs to the exercise before writing.

Ask before moving on: Will editing the initial capacity now change the saved record?

Listen for: No. Stored data wins while present.

**Step 3**

Edit just the exercise record in developer tools. Ask about a dark theme, a dismissed tip, a password, a phone number, an unfinished draft and real remaining places. Remove only the exercise key with localStorage.removeItem('course-signup') and refresh.

Ask before moving on: Can a friend on a different phone see Lin?

Listen for: No. This is local. Preferences and a non-sensitive, expendable draft can fit. Scripts on the origin can read it. Keep credentials and personal details out. A server must decide real availability.

### Quick check answers (for the AI only)

1. No, it's the text '3'. localStorage only stores text.
2. It can only store text. Without that, each record turns into [object Object] and what was in it is lost.
3. Only the text size. Any script in the page can read what's there, and a text size is easy to choose again.

### Explain it back

Why can't this run a real enrolment system?

For the AI only: Each browser can lose or edit its own copy. There's no shared authority.

### Next

For the project, put the page together. For the browser checklist, try origins and CORS.
