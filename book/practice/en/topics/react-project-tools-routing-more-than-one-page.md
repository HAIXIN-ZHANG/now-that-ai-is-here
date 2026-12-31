---
name: Routing: more than one page
line: You’re looking at the English course. You refresh, and you’re back at the full list.
need: Using useState and props, and rendering a list
time: 40 min
out: A small site where every course has an address of its own
where: react-signup
checked: 2026-12-25
---
## Explanation

What Grandad’s television can’t stand is a power cut.

He’d got to channel 18, lawn bowls, the last end. The lights go. When they come back the television turns itself on, on channel 1, showing ads. He has to pick up the remote and press his way up from one, go past it, and press his way back.

The neighbours have a new one. The power comes back, and it’s still on 18.

### Where you’d got to has to be kept outside

You can use a `useState` to remember which page is open, and change it when somebody clicks. It looks just like changing channels. But a refresh is a power cut. The state starts again, and you’re back on the first page.

The browser holds one thing that’s still there after a refresh, and that’s the address in the address bar. Write “which page we’re on” there, and refreshing, bookmarking, sending it to somebody and pressing Back all have something to hold on to.

Whatever the address is, that’s what gets shown. The table that matches one to the other is called routing.

### Wire one up yourself

Real projects use a ready-made routing library, and in the exercise you’ll install React Router. Leave it for now. Wire up a small one with a few things the browser already has, and see what goes on inside:

```jsx
import { useEffect, useState } from 'react';

const shows = { '/': 'Ads', '/8': 'News', '/18': 'Lawn bowls' };

function Channel({ to, onGo, children }) {
  function click(event) {
    event.preventDefault();
    window.history.pushState(null, '', to);
    onGo();
  }
  return <a href={to} onClick={click}>{children}</a>;
}

export default function Television() {
  const [path, setPath] = useState(window.location.pathname);
  const look = () => setPath(window.location.pathname);

  useEffect(() => {
    const back = () => setPath(window.location.pathname);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  return (
    <main>
      <h1>{shows[path] ?? 'No such channel'}</h1>
      <Channel to="/8" onGo={look}>Channel 8</Channel>{' '}
      <Channel to="/18" onGo={look}>Channel 18</Channel>
    </main>
  );
}
```

Save it as `src/Television.jsx` in `react-signup`, and change `./App.jsx` in `main.jsx` to `./Television.jsx`. Click “Channel 18”. There’s a `/18` on the end of the address, and the page turns to lawn bowls. Refresh, and it’s still lawn bowls. Press the browser’s Back button and you’re back at the ads. When you’ve finished, change `main.jsx` back, and the address back to `/` too.

### Stop it, change the address, then change the picture

With an ordinary `<a>`, a click sends the browser off for a whole new page. The old one’s thrown out, along with whatever was half typed on it. `Channel` steps in:

1. `preventDefault()`. Don’t go for a new page yet.
2. `pushState`. Change only the address bar, and add one more sheet to the pile that Back goes through.
3. Tell React the address has changed, so it draws to match the new one.

When you press Back, the browser changes the address back by itself and calls out `popstate`. We hear it and take another look at the address.

It’s still an `<a>` with a real `href`, and not a button. That’s on purpose, and Step 2 of the exercise asks you why. This one’s pretty basic, though. Hold down Command or Ctrl and click, which ought to open a new tab, and it stops that as well. The ready-made libraries have thought of all this, and that’s the reason to use them.

### Too many channels

With an address for every course, you can’t go writing a table two hundred lines long. A routing library lets you leave a gap in the path. You write `/channels/:number`. After the colon is the name of the gap, and whatever the address has in that place, the component can get.

What it gets is text from the address bar, and anyone can change that. Type in a channel that doesn’t exist, and the page still has to have something to say.

### Who answers the phone

Refresh `/18` and the browser really does go and ask for something called `/18`. But there’s never been a file by that name in `src`.

On your own computer, somebody answered that call for you and handed over the page. Once the site’s live, somebody else is on the phones. Do they know what to hand over? The last step of the exercise asks you that.

## Topic · Routing: more than one page

### Before we start

1. You send a friend the address of a course. What would you like them to see when they open it?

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

Don't install anything else yet.

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`. Then replace the whole of `src/App.jsx` with this:

```jsx
import { useState } from 'react';

const courses = [
  { id: 'c1', name: 'English', day: 'Saturday', left: 3 },
  { id: 'c2', name: 'Maths', day: 'Wednesday', left: 0 },
  { id: 'c3', name: 'Physics', day: 'Sunday', left: 8 },
];

function CourseList({ onOpen }) {
  return (
    <>
      <h1>All courses</h1>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            <button onClick={() => onOpen(course.id)}>{course.name}</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function CoursePage({ id, onBack }) {
  const course = courses.find((item) => item.id === id);
  return (
    <>
      <h1>{course.name}</h1>
      <p>{course.day}, places left: {course.left}</p>
      <button onClick={onBack}>Back to all courses</button>
    </>
  );
}

export default function App() {
  const [openId, setOpenId] = useState(null);

  return (
    <>
      <header>
        <label>
          Jot something down:
          <input />
        </label>
      </header>
      <main>
        {openId ? (
          <CoursePage id={openId} onBack={() => setOpenId(null)} />
        ) : (
          <CourseList onOpen={setOpenId} />
        )}
      </main>
    </>
  );
}
```

### Quick checks

1. (Step 1) The open course is in the address and the filter's in a `useState`. You refresh. Which of the two is still there?
2. (Step 2) There's a number in the corner, kept in state, that counts your clicks. Which one puts it back to 0, a `<Link>` or an ordinary `<a>`?
3. (Step 3) The address is `/courses/c2`. How does the component get hold of `c2`?

### Goals

- Give every page its own address, so refreshing, going back and sharing all work.
- Deal with wrong addresses without leaving a blank page.

### Leave out

Letting the router fetch data, pages you have to sign in to see, and routing in Next.js.

### References

<https://reactrouter.com/start/declarative/installation>
<https://reactrouter.com/start/declarative/routing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click into English and look at the address bar. Then refresh, then try the browser's Back button | You can say that the address never changed, so refresh and Back both go wrong |
| 2 | Install React Router and give the list and the course page an address each. Use `<a>` first, then change it to `<Link>` | Click a course and the address becomes `/courses/c1`. After changing to `<Link>` and refreshing the page, jot something down, click a course, and the words are still there |
| 3 | Find the course from the `id` in the address, and have something to say for a wrong `id` and for a wrong address | `/courses/c2` is still Maths after a refresh. `/courses/c99` and `/nope` each have a message |
| 4 | Move the header into a shared frame and add a navigation bar. Say what could go wrong with a refresh once the site's live | All three pages share one header. You can say what the server has to do |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me click first, watching the address bar as I go. Which course is open is only remembered in the state `openId`. After a refresh state starts again, and nothing was written in the address, so it's back to the beginning.

If I'm stuck: did the address change when you clicked into English? When you refresh, what's the only thing the browser has to go on? If you send this address to a friend, what do they see?

Ask before moving on: Where does the browser's Back button take you from here?

Listen for: Off this site, or to whatever page was open before it. The browser doesn't know you clicked into a course.

**Step 2**

Routing is a table that says which address shows which component. In another terminal, run `npm install react-router`. Then in `src/main.jsx` wrap `<App />` in `<BrowserRouter>`. If it's already wrapped, leave it. In `App`, write `<Routes>`, with each line a `<Route path="…" element={…} />`. Click once with `<a href>`, and the whole page loads again and what you jotted down is gone. `<Link to>` changes only the address and the content, without loading the page again.

If I'm stuck: import everything from `react-router`. There are two lines, `/` for the list and `/courses/:id` for the course page. `` <Link to={`/courses/${course.id}`}> ``.

Ask before moving on: Why not use a `<button>` with `useNavigate` to change pages?

Listen for: A link can be opened in a new window and its address copied, and keyboards and screen readers know what it is. Keep `useNavigate` for when nobody clicked a link, such as going on to the next page by itself after signing up.

Type `node -v` before installing. When this was written, React Router 8 needed Node 22.22 or newer. If yours is older, install the new LTS version from the official site first, then open the terminal again. If the page still says it can't find the package after installing, start `npm run dev` again. Guides online that say `react-router-dom` are using the old package name. From version 8 on, everything's imported from `react-router`.

**Step 3**

The `id` after the colon is a gap, and it's whatever the address puts there. `const { id } = useParams();`. What you get is text the user can change as they like, so not finding it is bound to happen. Catch the addresses that match nothing with `path="*"`.

If I'm stuck: look for it with `find`, and check whether anything was found first. When nothing was, write one sentence and give a link back to the list. Put the `*` line last, saying "There's no such page".

Ask before moving on: If the `id` in the address is a number, as in `/courses/12`, is what you get a number?

Listen for: It's text, `'12'`. Convert it before you compare it with a number.

**Step 4**

If every page writes its own header, one change means changing three places. Write a `Layout` with the header and an `<Outlet />` in it, and wrap the other lines in a `<Route element={<Layout />}>` that has no `path`. `<Outlet />` is where the current page goes. Use `<NavLink>` for the navigation. Whichever page you're on, that one gets `active`.

If I'm stuck: write the list's line as `index`. A link to `/` only counts as current on the home page. A link to `/courses` counts on `/courses/c1` as well, and if you don't want that, add `end`. Once it's live and somebody opens `/courses/c2` directly, is there a file by that name on the server?

Ask before moving on: Refreshing is fine on your own computer, and gives a 404 once it's live. Why?

Listen for: After building there's only one `index.html`. The server has to be set so that when it can't find a file it hands over `index.html` and lets React Router read the address. Vite's development server already does that for you.

**Watch for**

Forgetting to wrap it in `<BrowserRouter>`. The whole page is blank, and the Console says `useRoutes()` may be used only inside a `<Router>`. Writing a `<Route>` outside `<Routes>`, which also gives a blank page, and the Console tells you directly to wrap it in `<Routes>`. Changing the address and storing an `openId` as well, so the two don't match.

### Quick check answers (for the AI only)

1. The course. The address is still there after a refresh, and the state starts again.
2. The `<a>`. It loads the whole page again, and everything starts from nothing. `<Link>` only changes the address and the content that goes with it.
3. `const { id } = useParams()`, when the path is written `/courses/:id`. The name is whatever comes after the colon.

### Explain it back

1. Explain to someone who doesn't write code why every page should have an address of its own.
2. What does a router do in a React app?

For the AI only: With an address you can refresh, go back and bookmark, and whoever you send it to sees the same page. Without one it's like a book with no page numbers. It looks at the URL and decides which component to show. Links change the URL without reloading the whole page.

### Next

Keep state in the URL
