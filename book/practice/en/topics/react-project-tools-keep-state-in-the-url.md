---
name: Keep state in the URL
line: You’ve filtered down to the weekend courses. You look at one, go back, and have to do it again.
need: Making two pages with React Router
time: 35 min
out: Filtered results that stay the same after a refresh, after going back, and when you send them to a friend
where: react-signup
checked: 2026-12-25
---
## Explanation

It’s one in the morning and you’ve picked a sofa.

Fabric, navy, two seats, timber legs. You send the address to the friend you’re moving in with. That’s the one, you say.

They answer straight away. “Beige is fine by me, but will a three-seater fit?”

### If it isn’t in the address, they can’t see it

Your friend opened the same address, and saw what it looks like when it first opens. The navy and the two seats you clicked were remembered in the page’s state on your side. They didn’t travel with the address.

To have the address say it for itself, write the choices after a question mark. This time the address is all there is, and the component remembers nothing of its own:

```jsx
const colours = { beige: 'Beige', navy: 'Navy' };

export default function Sofa() {
  const query = new URLSearchParams(window.location.search);
  const colour = colours[query.get('colour')] ?? 'Beige';
  const seats = query.get('seats') === '2' ? 2 : 3;

  return (
    <main>
      <h1>{colour}, {seats} seats</h1>
      <p><a href="?colour=navy&seats=2">Navy, two seats</a></p>
      <p><a href="?colour=beige&seats=3">Beige, three seats</a></p>
    </main>
  );
}
```

Save it as `src/Sofa.jsx` in `react-signup` and put it in place of `./App.jsx` in `main.jsx`. Click “Navy, two seats”, and `?colour=navy&seats=2` appears on the end of the address. Copy the whole address, open a new tab and paste it in. Still navy, two seats. When you’ve finished, change `main.jsx` back and delete that bit from the address too.

These are ordinary links, so every click opens the page again. It’s a little slow, but you can see at a glance what’s happening. The exercise uses React Router’s `useSearchParams`. You read it the same way, and writing to it doesn’t open the page again.

### After the question mark, everything is text

After the question mark come pairs: a name, an equals sign, a value, with `&` between them. Leave both the reading and the writing to `URLSearchParams` and don’t join it up yourself. Save this as `sofa.mjs` and type `node sofa.mjs`:

```js
const query = new URLSearchParams({ legs: 'timber & steel', seats: 2 });
console.log(query.toString());

const back = new URLSearchParams(query.toString());
console.log(back.get('legs'));
console.log(typeof back.get('seats'));
console.log(back.get('colour'));
```

It prints:

```text
legs=timber+%26+steel&seats=2
timber & steel
string
null
```

There was already an `&` inside the value. It was changed to `%26` for you, and it reads back just as it was. If you’d joined the text up yourself, it would have snapped in two there.

You put in the number 2 and got out the text `'2'`. For the one that isn’t there you get `null`. So the sofa above checks first. If it knows the colour, it uses it, and if it doesn’t, it’s beige. Anyone can change an address, and it might be one that somebody bookmarked last year.

### Not everything goes in the address

Take a piece of state and picture two scenes:

- Somebody presses refresh. Would they want it to still be there?
- They send it to a friend. Should the friend see the same thing?

Colour, filters, sorting, which page of results you’re on. It’s yes to both, so into the address they go. Which picture the mouse is over, or whether the menu’s open, nobody minds about. Leave it in the component.

There’s another question that matters more. **Does it matter if somebody else sees this?** An address stays in the browsing history, goes out with screenshots, and is in the server’s logs. Phone numbers, home addresses, passwords: however handy it would be, don’t put them there.

### A bit you can’t read

An address turns up with `d%C3%A9cor` in it. Nothing’s broken. It’s “décor”, with the é written another way. If you find it ugly, use a short plain name as we did above, like `navy`, and put the proper words on the page.

Once you’ve chosen a name, try not to change it. Your friend’s bookmark says `navy`. If you rename it `deep-blue` one day, they open it and it’s beige again. If you really must, go on recognising the old name for a while.

## Topic · Keep state in the URL

### Before we start

1. Have you ever spent ages filtering on a shopping site, clicked into one thing, gone back, and found the filters all gone?

### Starting code

This group carries on with the project from the React group, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

`npm run dev` is using one terminal, so open another in VS Code. If you haven't installed React Router yet, type `node -v` first. When this was written it needed 22.22 or newer. If yours is new enough, run `npm install react-router`.

Both `src/main.jsx` and `src/App.jsx` get replaced. If there's anything of yours in them you want to keep, copy each one first. Type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/main.jsx src/main-1.jsx` and `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there.

Replace `src/main.jsx` with:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
```

Then replace `src/App.jsx` with:

```jsx
import { useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router';

const courses = [
  { id: 'c1', name: 'English for beginners', day: 'weekend' },
  { id: 'c2', name: 'Maths', day: 'weekday' },
  { id: 'c3', name: 'Physics', day: 'weekend' },
  { id: 'c4', name: 'English conversation', day: 'weekday' },
];

function CourseList() {
  const [day, setDay] = useState('');
  const [keyword, setKeyword] = useState('');

  const shown = courses.filter(
    (course) => (day === '' || course.day === day) && course.name.includes(keyword),
  );

  function handleSearch(event) {
    event.preventDefault();
    setKeyword(new FormData(event.currentTarget).get('q').trim());
  }

  return (
    <main>
      <h1>All courses</h1>
      <label>
        Which days
        <select value={day} onChange={(event) => setDay(event.target.value)}>
          <option value="">Any day</option>
          <option value="weekend">Weekends</option>
          <option value="weekday">Weekdays</option>
        </select>
      </label>
      <form onSubmit={handleSearch}>
        <label>
          Course name
          <input name="q" defaultValue={keyword} />
        </label>
        <button type="submit">Search</button>
      </form>
      <ul>
        {shown.map((course) => (
          <li key={course.id}>
            <Link to={`/courses/${course.id}`}>{course.name}</Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p>No courses like that</p>}
    </main>
  );
}

function CoursePage() {
  const { id } = useParams();
  const course = courses.find((item) => item.id === id);
  return <h1>{course ? course.name : 'There is no such course'}</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CourseList />} />
      <Route path="/courses/:id" element={<CoursePage />} />
    </Routes>
  );
}
```

The search cares about capitals, so type "Eng" and not "eng".

### Quick checks

1. (Step 1) Why are the filters gone when you come back from the course page?
2. (Step 2) How do you read what's after the question mark in the address, and how do you write to it?
3. (Step 4) A course's details open in a dialog, and people want to send a friend straight to them. Does "which one's open" go in the address?

### Goals

- Put filters in the address, without keeping a second copy.
- Decide which state belongs in the address and which doesn't.

### Leave out

Complicated filters with lots of conditions, and asking a server for one page of results at a time.

### References

<https://reactrouter.com/start/declarative/url-values>
<https://reactrouter.com/api/hooks/useSearchParams>
<https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Choose "Weekends", search for "Eng", click into English for beginners, then press Back | All four courses are there again. You can say where the two filters went |
| 2 | Change "Which days" to read from the address and write to it | Refresh the page after the change and choose Weekends, and the address becomes `/?day=weekend`. Refresh again, or click into a course and go back, and it's still there |
| 3 | Put the course name in the address too, without either filter wiping out the other | The address has `day` and `q` in it together. Choose "Any day" and `day` disappears from the address |
| 4 | Change the address by hand to `/?day=abc` and have the page go on working. Then sort five kinds of state | It's shown as "Any day". All five have an answer and a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me click through it first. When you change to the course page, `CourseList` is taken away, and the `day` and `keyword` it was remembering go with it. Coming back, it's a brand new `CourseList`.

If I'm stuck: who was remembering the two filters? Once you've clicked into a course, is it still on the page? When you come back, does the address say anything about weekends?

Ask before moving on: Would moving both pieces of state up into `App` solve it?

Listen for: For going back, yes. Refreshing and sending it to a friend still don't work.

**Step 2**

After the question mark an address can carry a row of names and values, which is just right for remembering filters. `const [params, setParams] = useSearchParams();`. Read with `params.get('day') ?? ''` and write with `setParams`. The address is the state, so the old `useState` has to go.

If I'm stuck: import it from `react-router`. When something's chosen, `setParams({ day: event.target.value })`. Press Back and see whether the drop-down follows.

Ask before moving on: Why not keep the `useState` and use an Effect to match it to the address?

Listen for: The same thing would be recorded twice. Going back changes the address and not the state, and then they don't match.

**Step 3**

Have me write the course name the way I did Step 2 first, then see whether "Weekends" is still there. `setParams({ q: 'Eng' })` replaces the whole row, and `day` is gone. Make a copy first, then change one of them: `const next = new URLSearchParams(params);`, `next.set(…)` if there's a value, `next.delete(…)` if there isn't, and `setParams(next)` at the end.

If I'm stuck: write a `change(name, value)` and use it in both places. The course name only goes in the address when "Search" is pressed. Add `key={keyword}` to the text box, so that what's in the box changes too when you go back.

Ask before moving on: If the address were written on every letter typed, what would Back do?

Listen for: You'd have to press it many times, going back one letter at a time. If you really want to search while typing, keep the letters in ordinary state first and replace the address with `setParams(next, { replace: true })`, which leaves no extra step behind.

**Step 4**

The five are: (a) which page of results, (b) whether the dialog's open, (c) the phone number being filled in, (d) sorting by price or by time, (e) the list of courses that came from the server.

Anyone can change an address, and it might have been bookmarked a year ago, so when you read it, first see whether you recognise it. Ask three things to decide. Should it still be there after a refresh? If it's sent to a friend, should they see the same? Does it matter if other people see it?

If I'm stuck: only recognise `weekend` and `weekday`, and treat anything else as empty. An address stays in the browsing history and in the server's logs. Can the list be got again from somewhere else?

Ask before moving on: Why must (c) never go in?

Listen for: (a) In. (b) Usually not, unless the dialog is itself something worth sharing. (c) No, personal details would stay in the history and the logs. (d) In. (e) No, the address only has the filters, and the list is fetched to match them.

**Watch for**

`setParams({ q })` wiping out the other filter. Leaving empty ones behind, `?day=&q=`. It works, but it isn't pretty and it's harder to compare. Trusting a value from the address straight away and using it as a number, which gives `NaN`.

### Quick check answers (for the AI only)

1. The list was taken off the page when you went to the course, and its state went with it. Nothing in the address had remembered it.
2. With `const [params, setParams] = useSearchParams()`. `params.get('day')` reads one, and `setParams({ day: 'sat' })` writes it.
3. This time, yes, because the friend should see the same thing. A dialog that only asks "Are you sure?" can stay in the component.

### Explain it back

1. A workmate keeps the filters in `localStorage`. How is that different from keeping them in the address?
2. What kind of state belongs in the URL?

For the AI only: `localStorage` is only on this one computer. It's no use to a friend you send it to, and two open windows affect each other. An address can be shared, and you can go back through it. State you'd want to keep after a refresh or share with someone, like filters, sorting and the page number. Never private data.

### Next

Form validation and error messages
