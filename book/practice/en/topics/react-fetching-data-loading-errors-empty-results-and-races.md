---
name: Fetching data: loading, errors, empty results and races
line: You were looking for English. Three seconds later, up pops the History of England.
need: Using useEffect with a cleanup function, and async and await
time: 40 min
out: A search box with something to say in all four situations, that never shows the wrong results
where: react-signup
checked: 2026-12-25
---
## Explanation

In a big shopping centre you ask the security guard how to get to the station. “I’ll find out for you,” he says, picks up his radio and walks off to one side.

A while goes by and you find you need something else. You ask a woman in a shop where the toilets are. She points. Turn right.

You turn right, and you’re nearly at the door when the guard comes running up behind you. “Straight ahead! Two floors down!”

There’s nothing wrong with his answer. It’s the answer to the last question.

### First to be asked isn’t always first to answer

A page that fetches data runs into this every day. Somebody changes a letter in the search box, and while the last request is still on its way the next one sets off. Which gets back first depends on what sort of mood the server and the network are in.

Here are two timers playing the two of them. Save it as `ask.mjs` and type `node ask.mjs`:

```js
const ask = (answer, ms) => new Promise((back) => {
  setTimeout(() => back(answer), ms);
});

let heard = '';
const guard = ask('Station: straight ahead, two floors down', 200)
  .then((words) => { heard = words; });
const clerk = ask('Toilets: turn right', 50)
  .then((words) => { heard = words; });

await Promise.all([guard, clerk]);
console.log(heard);
```

It prints:

```text
Station: straight ahead, two floors down
```

The last thing you asked about was the toilets, and what you’re left with is the station. Every line of the code is right, only whoever turns up last has the final word. This is called a race condition.

It’s a mistake that hides well. On your own computer the network’s fast and the two answers always come back in order, so you can’t see it. On a train it shows up, and not every time either.

The way round it is to remember, every time you ask, whether this one still counts. Once you’ve asked something else, the last one doesn’t. When its answer catches up with you, you hear it and don’t go that way. In React, who should be the one to say “that doesn’t count any more”? Think back over the last two topics, to who gets called first when something’s swapped. That’s Step 2 of the exercise.

### No answer yet and nothing there aren’t the same

Once you’ve asked, there are several things it could be:

| What’s really happening | What you should see |
|---|---|
| He’s still asking | Looking… |
| He got through, and there are some | The list |
| He got through, and there isn’t one | Nothing found, try another word |
| The radio’s flat and he never got through | Couldn’t ask. Try again |

The third and the fourth are the easiest to mix up, since the page is blank for both. But one’s “there really isn’t any”, and the user should try another word. The other’s “we don’t know whether there is”, and the user should press again. Write “No data” for both and people take it that there’s nothing, and leave.

Don’t skip the first one either. After two seconds of blank page, plenty of people have pressed three more times.

### You can only be in one at a time

Some people keep track with three switches: is it looking, is there an error, is there data. Three switches can be set eight ways, and a few of those make no sense at all, like still looking and already failed.

Make it one piece of state that says how far you’ve got, like `'loading'`, `'done'` or `'failed'`. It’s only ever one of them. The impossible ones can’t even be written down.

“There isn’t one” doesn’t need writing down separately. If it’s got to `'done'` and the list is empty, that’s it.

### When it doesn’t count, you can also tell him to stop

Not listening is one way. With a real network request you can turn the radio off as well, and save a bit of data. The browser’s own `AbortController` looks after that. It’s written like this, just to show you the shape:

```js not-run
const stop = new AbortController();
fetch('/api/places', { signal: stop.signal });

stop.abort();
```

Once you call `abort()`, that `fetch` throws an error called `AbortError`. You’re the one who called it off, nothing’s gone wrong, so don’t go telling the user “Failed”.

### What you heard isn’t right

| What you see | Most likely |
|---|---|
| You’ve stopped, and the results change once more by themselves | The answer to the last question has caught up. |
| It goes round and round for ever | On the way that fails, somebody forgot to move the state on from `'loading'`. |
| `Unexpected token '<'` | What came was a web page and not JSON. When the address is wrong, some servers hand you the home page. |
| The same data is fetched twice during development | `StrictMode` had it move in an extra time. With “doesn’t count” in place, the first one is ignored and the page isn’t affected. |

## Topic · Fetching data: loading, errors, empty results and races

### Before we start

1. You ask a server for a list. What are the different things that could happen?

### Starting code

This group shares one project, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

First make a new file `api.js` in `src` and paste this into it. It pretends to be the server. One letter by itself takes 3 seconds, and "bad" fails. Capitals matter:

```js
const all = ['English for beginners', 'English writing', 'History of England', 'Maths', 'Physics'];

export async function searchCourses(keyword) {
  const slow = keyword.length === 1;
  await new Promise((resolve) => setTimeout(resolve, slow ? 3000 : 500));
  if (keyword === 'bad') throw new Error('No answer from the server');
  return all.filter((name) => name.includes(keyword));
}
```

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this:

```jsx
import { useEffect, useState } from 'react';
import { searchCourses } from './api.js';

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    if (keyword === '') return;
    searchCourses(keyword).then((found) => setCourses(found));
  }, [keyword]);

  return (
    <main>
      <h1>Find a course</h1>
      <input value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <ul>
        {courses.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </main>
  );
}
```

### Quick checks

1. (Step 1) The list starts as `[]`, and the page says "None found" for half a second before the results turn up. What's missing?
2. (Step 2) You type `m`, `ma`, `mat`, and three requests go out. The one for `ma` is the last to come back. What should be on the page?
3. (Step 3) It failed, and somebody presses "Try again". What should the page say until the answer's back?

### Goals

- Write something for each of the four: loading, failed, empty and results.
- Say how a race between requests happens, and keep it out.

### Leave out

How to use tools like TanStack Query, waiting a moment while someone types before searching, and pages of results.

### References

<https://react.dev/learn/synchronizing-with-effects#fetching-data>
<https://react.dev/learn/you-might-not-need-an-effect#fetching-data>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | List the ways the page can look, add a `status`, and do "Looking", "No such course" and the results first | Type "Coding" and it says there's no such course. While it waits it says it's looking |
| 2 | Type "E", stop for a moment, then type "nglish", all within 3 seconds. Wait 4 seconds and look at the list. Draw when the two requests, "E" and "English", each left and came back, then fix it | Before, an old result covers the list and History of England is there. Afterwards it stays at the two English courses |
| 3 | Type "bad" and see what happens now. Add a message for a failure and a "Try again" | When it fails there's a message and it isn't stuck on "Looking". Pressing try again searches again |
| 4 | Say what's still missing from the one you've written, and what you'd use in a real project | You can name at least two, such as no cache, and having to fetch again when you switch back and forth |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down the different looks on paper before any code. Use one `status` for how far it's got, `'loading'`, `'done'` or `'failed'`, and not three trues and falses. Set it to `'loading'` before starting and `'done'` once it's here.

If I'm stuck: when nothing's typed, ask for a course name. Empty means it's finished looking and the list has length 0. Write one line with a condition for each look.

Ask before moving on: While it's looking, should the old list stay?

Listen for: It depends. If it stays there's no flicker, but people have to be able to tell it's still looking. If you aren't sure, start by showing only "Looking".

**Step 2**

It all has to be typed within 3 seconds, and then watch how the list changes. Every letter sends a request of its own. Only the single "E" is slow, so it comes back after all the others. This is called a race condition. The search for "E" set off first, came back last and covered the results for "English". Put a `let ignore = false` in the Effect, set it to `true` in the cleanup, and look at it when the answer comes back. If it doesn't count any more, don't use it.

If I'm stuck: draw two lines and mark when each one left and came back. When another letter's typed, whose cleanup does React run first? Once the result's here, first write `if (ignore) return;`.

Ask before moving on: Is the `ignore` in each Effect the same one?

Listen for: No, each has its own. The old one was set to `true`, and the new one's still `false`.

**Step 3**

Have me see what it's like with nothing done about it first. There's red text in the Console and the page doesn't say a word. Use `try … catch`, and set `status` to `'failed'` when it fails, checking `ignore` first there too. For trying again, add a number `attempt`, add one on each press, and put it in the dependencies.

If I'm stuck: write an `async` function inside the Effect and call it. The Effect itself can't be `async`. Don't forget the one that doesn't count in the `catch`. When someone presses "Try again", how do you make the same Effect run once more?

Ask before moving on: With a real `fetch`, if the server answers with a 500, does it go to the `catch`?

Listen for: No. `fetch` only fails when it can't connect. Check `response.ok` yourself, and throw an error if it isn't.

**Step 4**

Have me say what's good before what's wrong. What does it do now, and what's still missing? In real projects most teams use the way of fetching that comes with their framework, or a tool like TanStack Query, which looks after caching, retrying and races. Having written one yourself, you know what they're doing for you.

If I'm stuck: type "Maths", change to "English" and change back. Do you have to wait again? If two components want the same list, how many requests go out? One request for every letter. Is the server happy?

Ask before moving on: You take over a project that already has a tool like that. Do you still write Effects yourself?

Listen for: No, do it the project's way.

**Watch for**

Writing `useEffect(async () => …)`. It gives back a Promise, and React never gets the cleanup function. Only making the look with results, and leaving the others blank. Showing people the server's own words when it fails. They can't make sense of them, and it may show something it shouldn't.

### Quick check answers (for the AI only)

1. A state that says it's still looking. Until there's an answer, an empty list doesn't mean there aren't any.
2. The results for `mat`, because that's the last thing that was asked. The answer for `ma` doesn't count any more, however late it comes.
3. That it's looking, with the old error gone. Otherwise people think it's failed again, and keep pressing.

### Explain it back

1. Use two letters in the post to explain what a race is.
2. How do you handle a race condition when fetching data?

For the AI only: The first letter you sent is slow and arrives later. If you act on the last one you received, you get it wrong. So when you send a new one, say that the old one doesn't count. In the effect I keep an ignore flag and set it in the cleanup, so an old response can't overwrite a newer one. In real projects a data library usually handles this.

### Next

Custom Hooks
