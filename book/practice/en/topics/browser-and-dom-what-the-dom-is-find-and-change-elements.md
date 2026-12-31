---
name: What the DOM is, and how to find and change things in it
line: Turn ten places into three without touching the file. Then refresh.
need: Functions, loops and an HTML page
time: 30 min
out: A page that gets its numbers from data
where: course-signup
checked: 2026-12-25
---
## Explanation

At half past four the bakery still has “Cinnamon rolls, on special today” chalked outside. You get to the counter just as the baker spots the empty tray. She sends the apprentice out to rub off the special. He comes straight back.

“There are two boards out there. Which one?”

### The browser has a copy

Save this as `bakery.html`. Open it in a browser, then look back at the file in your editor. Both trays say “Counting” in the file. The browser’s been busy.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Fresh today</title>
<article id="loaf"><h2>Loaves</h2><p>Counting</p></article>
<article id="roll"><h2>Cinnamon rolls</h2><p>Counting</p></article>
<script>
  const trays = [
    { key: 'loaf', baked: 12, sold: 8 },
    { key: 'roll', baked: 9, sold: 9 }
  ];

  function showTray(tray) {
    const note = document.querySelector('#' + tray.key + ' p');
    const left = tray.baked - tray.sold;
    note.textContent = left > 0 ? left + ' left' : 'Sold out';
  }

  for (const tray of trays) showTray(tray);
</script>
</html>
```

The loaves say “4 left” and the rolls say “Sold out”. There isn’t even a `4` in the file.

As the browser reads the HTML, it makes room in memory for an `article`, with a heading and a paragraph tucked inside. Then another `article` with its own pair. This tree of objects and the ways a program can get at them make up the Document Object Model, or DOM. The script gets hold of the document through `document`.

When the browser paints the page, what matters is the tree as it stands now. By the time it reaches the script at the bottom, both boards are up. The script changes the writing on each one. You may never see them say “Counting”.

### The apprentice stops at the first match

Right-click “Sold out” and choose Inspect. In the Elements panel you can see the `p` with those words inside. Switch to the Console on the same page. Type `document.querySelector('p').textContent` and press Enter. It says “4 left”. You pointed at the rolls. How did you get the loaves?

`querySelector` takes its instructions from inside the brackets. It uses the same selectors you’d write in CSS. A plain `p` will take any paragraph, so it returns the first one in document order. Try `#roll p` to narrow the search to a paragraph inside the element marked `roll`. That space matters. On its second trip through the function, `tray.key` is `roll`. Join the pieces around it and you get exactly that selector.

Type `document.querySelector('#roll p').textContent = 'Try tomorrow'` in the Console. The board changes on the spot. Refresh and you’re back to “Sold out”. The script in the file ran again. Your offhand instruction never made it into the file.

### Another tray comes out of the oven

Change the second `baked` to `15`, save and refresh. The rolls now say “6 left”. When `left > 0` is true, the question mark takes you to the expression before the colon. Otherwise you get the words after it. One calculation and one small patch of writing, repeated for each tray.

Watch where you put the eraser. Set `textContent` on the whole `article` and you’ll wipe out the heading too. You’re replacing everything inside the chosen element. On the other hand, give the paragraph some words in angle brackets and it faithfully displays the brackets as text. Just what you want for words somebody else has typed.

Sometimes the board seems to be missing altogether. Misspell `roll` in the selector and the search returns `null`. Trying to write on that will give you an error. Spelling fine? Check the time. If you later move the code into `board.js` alongside the page, replace the original script with `<script src="board.js" defer></script>` in the head. That lets the browser finish parsing the HTML before it runs the external script. The boards will be up when the apprentice arrives.

## Topic · What the DOM is, and how to find and change things in it

### Before we start

Can you open the page and browser console? What happens today when you refresh?

### Starting code

Keep your project or use this new course-signup starter. Match course IDs to the article IDs.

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
        <p>Places left: 2</p>
      </article>
      <article id="coding">
        <h2>Coding</h2>
        <p>Saturday 10:00</p>
        <p>Full</p>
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

### Quick checks

1. (Step 1) You correct a spelling mistake on the page in Inspect, then refresh. Is it still correct?
2. (Step 2) document.querySelector('#totl').textContent = '3' gives an error that mentions null. What do you check?
3. (Step 3) Should a typed name go into textContent or innerHTML?

### Goals

- Explain how the DOM differs from an HTML file.
- Find an element with `querySelector` and change its `textContent`.
- Show the number of places left from the course data.

### Leave out

Frameworks, events and storage.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting>
<https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector>
<https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change the English heading in the console | English (Sunday) appears, then disappears on refresh |
| 2 | Connect app.js and change the Maths count on load | A refresh shows one place left, though index.html still has its old number |
| 3 | Render three counts with one function | A changed capacity updates the page and a full course reads Full |

### Tutor notes and answer key (for the AI only)

**Step 1**

The DOM is the browser's working tree. Use document.querySelector with the CSS selector #english h2. Check the first match, read textContent and assign a new value. Only type commands you understand on your own practice page.

Ask before moving on: Why did refresh undo the change?

Listen for: It built another tree from the unchanged file.

**Step 2**

Give each availability line class left. In head load app.js with a script tag and defer. Select #maths .left in the script and set its textContent.

Ask before moving on: What if a script runs before the target exists?

Listen for: The lookup returns null. Trying to assign its textContent fails.

**Step 3**

Give only the data: const courses = [{id:'english',name:'English',seats:10,signed:[]},{id:'maths',name:'Maths',seats:3,signed:['Ming']},{id:'coding',name:'Coding',seats:2,signed:['Lin','Zhou']}]. Let me write seatsLeft and showSeats. Hint at for…of, '#' + course.id + ' .left' and calling showSeats(). If I changed English to twelve places in an earlier topic, use my number. Use textContent so input stays text rather than being interpreted as HTML.

Ask before moving on: Change English capacity to 0 and then 12. How many places in the code need changing?

Listen for: One data value. Restore the original number after checking.

### Quick check answers (for the AI only)

1. No. You changed the tree in memory. The file still has the mistake, and the browser reads it again.
2. It found nothing. Check the spelling, then whether that element was on the page yet when the script ran.
3. textContent. It treats the name as words and never as code.

### Explain it back

What happens between refresh and seeing the right numbers?

For the AI only: The browser reads HTML, builds the tree and runs the deferred script, which updates the tree from data.

### Next

Events: click, type and submit
