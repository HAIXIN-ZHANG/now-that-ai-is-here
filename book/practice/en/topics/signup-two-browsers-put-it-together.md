---
name: Put it together: another browser, the same list
line: Enrol in this one, and there’s one place fewer in that one.
need: Fetch data with useEffect, make screens for submitting, success and failure, and have an API that takes enrolments
time: 75 min
out: An enrolment page that asks the real list, and two browsers showing the same number of places
where: react-signup
checked: 2026-12-30
---
## Explanation

The bowling club does lunch from two counters, front and back, and there’s one kitchen behind the pair of them. Each counter has a blackboard. In the morning somebody goes and asks the kitchen what’s on, and writes it up.

At twenty past twelve the front counter sells the last roast lamb. The woman serving reaches over and wipes it off her board.

You’re in the queue at the back. On that board, it’s still lamb.

### The board isn’t the oven

Nobody at the back counter lied to you. When that board was written, there was lamb in the oven.

Save this as `lunch.mjs` and run it with `node lunch.mjs`. There’s one oven and there are two boards.

```js
let oven = 1;

function openCounter(name) {
  let board = oven;
  return {
    show() {
      console.log(name + ' board: ' + board);
    },
    order() {
      const answer = oven > 0 ? 'coming up' : 'all gone';
      if (oven > 0) oven -= 1;
      board = oven;
      console.log(name + ' counter: ' + answer);
    },
  };
}

const front = openCounter('Front');
const back = openCounter('Back');
front.order();
front.show();
back.show();
back.order();
back.show();
```

It prints:

```text
Front counter: coming up
Front board: 0
Back board: 1
Back counter: all gone
Back board: 0
```

Look at line three. The front’s down to 0 and the back still says 1, because nobody went and changed it. It’s only when somebody really orders, and the order’s called through to the kitchen, that they find out there’s none left. Then the board gets changed too.

“Places left: 1” in a browser is a board as well. It’s allowed to be a bit out of date. There’s no harm in that. The harm’s in selling the lamb because the board says so. The kitchen decides whether there’s any left. All the page does is ask, and be clear about what it was told.

### You call out and nothing comes back

Call an order through and there are a few things you might hear. “Righto” means they got it. “All gone” means they got that too, there just isn’t any.

And then there’s the one where you call out and the kitchen doesn’t make a sound.

Was the door shut, and they never heard? Or did they hear, and they’re plating it up right now, and the exhaust fan drowned out the answer? Write “Order failed, please try again” at this point and you’re making up a line for the kitchen. It’s more honest to say you heard nothing back and you don’t know if the order went in.

If they call it out again, will there be two plates? That’s up to the kitchen. Last time you put a rule on your list, one row for one name in one course, and this is where it earns its keep. Change the name before you call again, though, and as far as the list knows, that’s somebody else.

### Somebody at the door to pass it on

The page is on one port and the API is on another. As far as the browser’s concerned, different ports are different households, and a page from one can’t just read what the other one says back.

There’s an easy way round it while you’re developing. Vite is already bringing you the page, so ask it to carry messages as well. Anything that starts with `/api`, it turns round, asks the API behind it and brings the answer back. The browser only ever deals with one household. If the API isn’t running, the messenger comes back with empty hands and still gives you a status code of five hundred and something. That’s why the page has to have a screen for “couldn’t get it”.

This messenger only works while you’re developing. Once it’s online, you’ll have to find somebody else to stand at that door.

### Do two browsers count as two computers?

Version 1 told you that if you enrolled on your phone, the computer wouldn’t show it. Each kept its own list. This time you want exactly the opposite.

But your API only listens to your own computer, and the phone can’t reach it yet. So a second browser plays the part of the other computer. Chrome has no idea what Safari has stored. They live separate lives, and the only thing that can get the same number in front of both is the one list behind them.

Be clear about what that hasn’t tested. What happens when the network drops, whether it’s easy to use with a thumb, whether a stranger could open it at all. None of that’s been tried. To open it on a real second computer it has to go online. That’s version 3, and it costs extra.

## Topic · Put it together: another browser, the same list

### Before we start

1. Is the enrolment API on your computer? When it's running, does `curl` get you three courses?
2. How many browsers have you got? If there's only one, do you know how to open a private window?
3. Where was the version 1 list kept? Could you see it from another browser?

### Starting code

This uses two folders. The API is in `signup-api`. Run it the way you did last time and don't change it. Everything you write goes in `react-signup`.

**The API side.** Open a terminal, go into `signup-api` and bring in the database the way you did last time. Run `source ../signup-db/pg.sh`, and if you took the Docker way, set those variables that begin with `PG` again too. Check with `psql -Atc 'SELECT current_database()'` that you're on your practice database, then run `psql -f desk.sql` once (`psql < desk.sql` with Docker) to put the list back to how it started, and after that `node desk.ts`. Ask it with `curl http://127.0.0.1:3000/api/courses`. If you see three courses with `left`, you're through. Leave it running.

If you don't have this API, do “Put it together: the enrolment API” first. It starts from an empty folder. If you only want to practise the page, make `desk-lite.mjs` in `react-signup` and let `node desk-lite.mjs` stand in for it. It keeps everything in variables and forgets it all when it stops, so the fourth thing in step 3 won't work.

```js
import { createServer } from 'node:http';

const courses = [
  { id: 1, name: 'English', time: 'Sunday 10:00', seats: 10, signed: [] },
  { id: 2, name: 'Maths', time: 'Saturday 14:00', seats: 3, signed: ['Ming'] },
  { id: 3, name: 'Coding', time: 'Saturday 10:00', seats: 2, signed: ['Lin', 'Zhou'] },
];

function signUp(text) {
  const { courseId, name } = JSON.parse(text);
  const course = courses.find((item) => item.id === courseId);
  const who = String(name ?? '').trim();
  if (who === '') return [400, { error: 'Please fill in a name' }];
  if (!course) return [404, { error: 'There is no such course' }];
  if (course.signed.includes(who)) return [409, { error: who + ' is already enrolled in ' + course.name }];
  if (course.signed.length >= course.seats) return [409, { error: course.name + ' is full. Have a look at the other courses' }];
  course.signed.push(who);
  return [201, { course: course.name, left: course.seats - course.signed.length }];
}

const server = createServer(async (req, res) => {
  let answer = [404, { error: 'There is no such address' }];
  if (req.method === 'GET' && req.url === '/api/courses') {
    answer = [200, courses.map(({ id, name, time, seats, signed }) => ({ id, name, time, left: seats - signed.length }))];
  }
  if (req.method === 'POST' && req.url === '/api/signups') {
    let text = '';
    for await (const part of req) text += part;
    answer = signUp(text);
  }
  res.writeHead(answer[0], { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(answer[1]));
});

server.listen(3000, '127.0.0.1', () => console.log('Running: http://127.0.0.1:3000/api/courses'));
```

**The page side.** Open another terminal. If there's already a `react-signup` on the computer, go into it and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `react-signup`.

Once you're in `react-signup`, run `npm install --save-dev typescript`. If it's installed already, running it again does no harm. If there's no `tsconfig.json` at the top of the project, make one:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "target": "esnext",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "types": ["vite/client"]
  },
  "include": ["src/SignupPage.tsx", "src/desk-api.ts"]
}
```

If there is one, change only its `include` line to the one above. This time it checks just these two files.

Leave `src/App.jsx` alone and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`src/desk-api.ts`, where everything that talks to the API goes:

```ts
export type Course = { id: number; name: string; time: string; left: number };

export async function loadCourses(): Promise<Course[]> {
  const response = await fetch('/api/courses');
  if (!response.ok) throw new Error('No courses, status code ' + response.status);
  return response.json();
}
```

`src/SignupPage.tsx`. It already looks like an enrolment page, but the numbers are typed in and the button doesn't do anything yet:

```tsx
import { useState, type SubmitEvent } from 'react';
import type { Course } from './desk-api.ts';

const courses: Course[] = [
  { id: 1, name: 'English', time: 'Sunday 10:00', left: 99 },
  { id: 2, name: 'Maths', time: 'Saturday 14:00', left: 99 },
];

export default function SignupPage() {
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState(1);
  const [message, setMessage] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('This hasn’t really gone anywhere yet');
  }

  return (
    <main>
      <h1>Course enrolment</h1>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}, {course.time}. {course.left > 0 ? `Places left: ${course.left}` : 'Full'}
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <label>
          Name <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Course{' '}
          <select value={courseId} onChange={(event) => setCourseId(Number(event.target.value))}>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </label>
        <button>Enrol</button>
      </form>
      <p role="status">{message}</p>
    </main>
  );
}
```

In `src/main.jsx`, change `./App.jsx` to `./SignupPage.tsx`. Then run `npm run dev`, open the address it gives you in the browser and keep the developer tools open the whole time. When you've finished, or if you stop halfway to do another topic, change that line back to `./App.jsx`. The other topics still use it.

Use made-up names throughout.

### Quick checks

1. (Step 1) The page is on 5173 and the API is on 3000. Why can't the browser get at it, and what do you do about it while you're developing?
2. (Step 2) You've sent it and no answer has come back. Can you say “enrolment failed”?
3. (Step 3) The other browser says there's 1 place left. You click “Enrol”. Are you certain to get it?

### Goals

- Join the page to the API, and name the stops an enrolment makes on its way.
- Have separate words for getting the courses, not getting them, full, enrolled, and no answer.
- Say why two browsers see the same number, and what this still hasn't tested.

### Leave out

Putting it online, signing in, a page that updates by itself, and how it looks.

### References

<https://vite.dev/config/server-options>
<https://react.dev/reference/react/useEffect>
<https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have Vite pass messages on, and fetch the courses as soon as the page opens. Say something both while it's fetching and when it can't | Three courses, with the same places as `curl` gives. Stop the API and refresh, and you see that it couldn't get them, with “Try again”. Start the API and one click puts it right |
| 2 | Make “Enrol” really send it. The button can't be clicked while it's on its way. Enrolled, turned away and no answer each get their own words, and then the courses are fetched again | Lin enrols in English and 10 becomes 9. Enrol Lin again and you see the API's own sentence, “already enrolled”. Send one while the API's stopped and you see that no answer came back. Start it, fetch again, and the name's still in the box |
| 3 | Open a second browser, try the four things on the list and write them down | All four have a result. After a refresh both sides show the same numbers. The time the place had just gone, what you saw was “full” |
| 4 | Run `npx tsc`. Write a one-page `README.md` with what has to be running, what to start first and what it still can't do. Follow it from the beginning | `npx tsc` says nothing at all. With only that page to go by, you get from everything switched off to one name enrolled |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't change the page yet. Have me open the address that `npm run dev` gave me with `/api/courses` on the end, and see what comes back.

The essential: in `vite.config.js`, after `plugins`, add the line `server: { proxy: { '/api': 'http://127.0.0.1:3000' } },`. The page only ever says `/api/courses`, with no port. If I moved the API to another port, this is the line to change.

Before messages are passed on, that address gives you the web page itself, and the status code is still 200, so the code tries to take a web page apart as JSON. Have me see that first and add the line afterwards.

If I'm stuck: call `loadCourses()` in a `useEffect` and put the result in state, with one `status` for fetching, ready or failed. Don't take an answer that turns up after you've left: change an `ignore` to `true` in the cleanup function. For “Try again”, have the `useEffect` watch a number, and add 1 with each click.

Ask before moving on: The API isn't running. Who sent the browser that five hundred and something?

Listen for: Vite. It went and asked, nobody answered, and it sent one back itself. The API knows nothing about it.

**Step 2**

Have me count first how many ways it can end after a click. If I've only got success and failure, one's missing.

The essential: when the API can give a reason (400, 404, 409), show people its `error` as it is, and don't make up another set on the page. Only a five hundred and something, or `fetch` itself throwing, is no answer. Then say you don't know whether it was written down, and that clicking again with the same name won't write it down twice. Change the name and it counts as somebody else, so if the first one did go in, the list ends up with two rows.

If I'm stuck: write `signUp(courseId, name)` in `desk-api.ts`, with `POST` and a `Content-Type`. Give back empty text when it's enrolled, the reason when it isn't, and throw when there's no answer. Call `setSending(true)` before it goes, and change it back at the end however it turned out. Fetch the courses again whether it was enrolled or not, so a course that's just filled up says “Full” straight away.

Don't take 1 off on the page. The numbers only come from the API.

Ask before moving on: The page could check for “already enrolled” by itself. Why listen to the API instead?

Listen for: The page hasn't got the list, and it shouldn't have. Even if it did, it would be the one from when it was opened, and that gets old.

**Step 3**

Each browser keeps its own things and can't see the other's, so the second one stands in for another computer. If I only have one browser, a private window will do. That's kept apart too.

Have me try them one at a time and write down what I see. Call the two A and B:

1. Lin has already enrolled from A. B opens the page for the first time. How many places are left in English?
2. A enrols Priya in English as well. Without refreshing, what does B say? And after a refresh?
3. Fill Maths until there's 1 place left. Refresh B and leave it on “Places left: 1”. A takes that place, and then B tries to enrol.
4. Stop the API and start it again, without running `desk.sql`. Refresh both. Are the numbers the same as before?

The essential: in the second one, it's fine for B to be out of date. That's what it heard last time it asked. The third is the one that matters. An old number doesn't fool the API, and nobody extra got in.

If I'm stuck: the first is 9. In the second it's still 9 before the refresh and 8 after it. In the third I see that Maths is full, and the number changes to “Full” as well. If the two don't agree, first see whether they have the same address open.

Be clear about how far this goes. These are two browsers on one computer, not two computers. A phone can't open it now, because the API and the page only listen to this computer. It has to go online for that, which is version 3 and costs extra.

Ask before moving on: Look at this page's `localStorage` in the developer tools. Is the list in there? Where is it kept, then?

Listen for: It isn't there. It's in a Postgres table, and the page asks every time. Clear the browser and the list is as long as it was.

**Step 4**

Open this again in two weeks and I'll have forgotten what to start first. This page is for me, on that day.

The essential: the order is the database, the API, the page. Say which folder, which command, and what you see when it's running. Don't write the password in it. Just write “it'll ask you for the password”.

If I'm stuck: scroll back up through the terminals. The commands to copy are all there. For what it can't do yet, think about these: other people can't open it, two people with the same name can't be told apart, there's no cancelling, and the places don't change by themselves. When it's written, switch all three off and start from the beginning with only that page to look at.

Ask before moving on: One click on “Enrol”. Which stops does it make?

Listen for: The page, Vite passes it on, the API checks it, Postgres writes it down. The answer comes back the same way, and then the page asks again how many places are left.

### Quick check answers (for the AI only)

1. The ports are different, so the browser treats them as two households. While developing, have Vite pass `/api` on.
2. No. It may have been written down, and only the answer didn't arrive.
3. Not certain. That's the number from the last time it asked, and the API decides.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `vite.config.js`:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
})
```

One more function in `src/desk-api.ts`:

```ts
// Enrolled: gives back empty text. Turned away: gives back the API's reason. No answer: throws.
export async function signUp(courseId: number, name: string): Promise<string> {
  const response = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, name }),
  });
  if (response.ok) return '';
  if (response.status >= 500) throw new Error('No answer, status code ' + response.status);
  const answer: { error: string } = await response.json();
  return answer.error;
}
```

`src/SignupPage.tsx`:

```tsx
import { useEffect, useState, type SubmitEvent } from 'react';
import { loadCourses, signUp, type Course } from './desk-api.ts';

export default function SignupPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [courses, setCourses] = useState<Course[]>([]);
  const [round, setRound] = useState(0);
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState(1);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;
    loadCourses()
      .then((list) => {
        if (ignore) return;
        setCourses(list);
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('failed');
      });
    return () => {
      ignore = true;
    };
  }, [round]);

  function tryAgain() {
    setStatus('loading');
    setRound(round + 1);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage('');
    try {
      const problem = await signUp(courseId, name);
      if (problem === '') {
        const course = courses.find((item) => item.id === courseId);
        setMessage(`${name.trim()} is now enrolled in ${course?.name}`);
        setName('');
      } else {
        setMessage(problem);
      }
    } catch {
      setMessage('No answer came back, so we can’t tell if that went in. Wait a moment and click again. The same name won’t go down twice.');
    }
    setSending(false);
    setRound(round + 1);
  }

  return (
    <main>
      <h1>Course enrolment</h1>
      {status === 'loading' && <p>Getting the courses…</p>}
      {status === 'failed' && (
        <p>
          Couldn’t get the courses. The API may not be running. <button onClick={tryAgain}>Try again</button>
        </p>
      )}
      {status === 'ready' && (
        <>
          <ul>
            {courses.map((course) => (
              <li key={course.id}>
                {course.name}, {course.time}. {course.left > 0 ? `Places left: ${course.left}` : 'Full'}
              </li>
            ))}
          </ul>
          <form onSubmit={handleSubmit}>
            <label>
              Name <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              Course{' '}
              <select value={courseId} onChange={(event) => setCourseId(Number(event.target.value))}>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </label>
            <button disabled={sending}>{sending ? 'Enrolling…' : 'Enrol'}</button>
          </form>
        </>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
```

### Common mistakes (for the AI only)

- `Unexpected token '<'`. What came back is the web page, not the courses. `vite.config.js` isn't right, or it wasn't saved.
- It never gets the courses. The API isn't running, or it's on another port. Ask the API with `curl` first, then the address Vite gave you with `/api/courses` on the end, and see which stretch is broken.
- Writing the address as `http://127.0.0.1:3000/api/courses`, and the Console says CORS blocked it. Change it back to `/api/courses`.
- The page doesn't change. See whether `src/main.jsx` imports `./SignupPage.tsx`.
- The button can't be clicked again after enrolling. `setSending(false)` is only on the path where it worked.
- Making the API listen on `0.0.0.0` so that a phone can open it. This API takes anybody and there's no signing in, so don't open it to the outside yet.

### Explain it back

A friend says, “Version 1 survived a refresh too. All that work for version 2, and what have you got to show for it?” What do you say? And what happens when two people have the page open and one of them enrols?

For the AI only: Version 1 kept the list in its own browser, and another browser started from nothing. Now there's one list, and whoever asks, that's the one they get. Full means full. The other page still shows the old number until it asks again. If they try to take a place that has gone, the API says the course is full, and the page shows that and updates.

### Next

Change one line of code now and you have to click through all of that again. The next topic turns it into a test.
