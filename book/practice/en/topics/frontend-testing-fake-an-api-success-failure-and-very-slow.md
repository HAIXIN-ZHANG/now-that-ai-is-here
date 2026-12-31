---
name: Fake an API: success, failure and very slow
line: The server slipped up and the whole page went white. Nobody had ever seen that before.
need: Using fetch and useEffect, and testing components with Testing Library
time: 45 min
out: Five tests that go through success, no connection, an error, very slow, and an empty list
where: react-signup
checked: 2026-12-26
---
## Explanation

You want to ask the landlord whether the rent could come down a bit. You don’t dare ring straight away, so you get a friend to play the landlord first.

The first time, your friend says sure. The second time, no. The third time, your friend says nothing at all, and just looks at you.

The third time’s the most useful. You find out that everything you’d prepared was for “sure”.

### Get someone to play the part

A page asks a server for things, and most of the time what it hears is “sure”. You may never once have seen what it looks like when the other side goes wrong. You can hardly break the real server just to have a look.

So get someone to play it. Save this as `landlord.mjs` and type `node landlord.mjs`. The next few pieces all carry on from it:

```js
async function askRent() {
  const response = await fetch('http://127.0.0.1/rent');
  const data = await response.json();
  return `The rent is $${data.rent} a week`;
}

globalThis.fetch = async () => Response.json({ rent: 520 });
console.log(await askRent());
```

It prints:

```text
The rent is $520 a week
```

There’s no server, and nothing went over the network. `fetch` is only a name, kept in the global scope, and whoever calls it gets whatever’s there. Put one you wrote yourself in its place, and `askRent` has no idea. It thinks it really went and asked.

Putting an obedient fake there is called a mock. In Vitest it’s a bit shorter to write: `vi.spyOn(globalThis, 'fetch')`, followed by what it should answer. The idea’s the same.

### Two kinds of “no”

Not getting through, and getting through and being told no, are two different things. Add this after it:

```js continues
globalThis.fetch = async () => {
  throw new TypeError('fetch failed');
};
console.log(await askRent().catch((e) => "Couldn't get through: " + e.message));

globalThis.fetch = async () =>
  Response.json({ message: "I'm busy" }, { status: 500 });
console.log(await askRent().catch((e) => "Couldn't get through: " + e.message));
```

It prints:

```text
Couldn't get through: fetch failed
The rent is $undefined a week
```

With the first kind, `fetch` throws an error by itself, and `catch` catches it. With the second, the call went through and the other side said “I’m busy”. As far as `fetch` is concerned somebody answered, and it brings those words back quite happily. And so the rent is $undefined a week.

Whether to treat that as a failure, you have to look for yourself, at `response.ok`. Most people who write pages have forgotten to at some time or other, and you don’t notice, because most of the time it’s “sure”.

### While nobody’s saying anything

You want to see what the page looks like while it waits, “Asking…”, and you don’t want to really wait. Write one that takes five seconds to answer, and every time the tests run you sit there for five seconds, two hundred times a day.

The way to do it is to keep “when to speak” in your own hand:

```js continues
let speak;
globalThis.fetch = () => new Promise((resolve) => { speak = resolve; });

let screen = 'Asking…';
const done = askRent().then((text) => { screen = text; });
console.log(screen);

speak(Response.json({ rent: 490 }));
await done;
console.log(screen);
```

It prints:

```text
Asking…
The rent is $490 a week
```

`new Promise` gives you a `resolve`, and only when you call it is there a result. Normally that switch is hidden inside. Here it’s been brought out and kept in `speak`. So your friend sits across the table saying nothing, you look for as long as you like, and when you’ve seen enough you nod, and only then does your friend speak.

At no point did you really wait a second.

### When it’s over, see them out

Each of the pieces above simply replaced `fetch`, and never put it back. If you only run this one file, that doesn’t matter. When dozens of tests are queueing up to run, the pretend landlord from the last one is still sitting on the sofa. The next one comes in, and whatever it asks, the answer is 490.

And so something odd happens. Run it alone and it passes. Run them together and it fails. Change the order and it passes again. When you meet one like that, look first at who hasn’t left. In Vitest, `vi.restoreAllMocks()` puts back everything `vi.spyOn` replaced. Call it after every test.

You also have to ask your guest in early. If the page’s already been drawn, and the call’s already gone out to the real one, and only then do you show your friend in, it’s too late.

### A friend isn’t the landlord

When you’ve practised all three, what you can say is: if that’s the answer, I know what to do.

Whether that will be the answer, you don’t know. You wrote those lines for your friend yourself. The real landlord may never say “rent”. It may be “the weekly amount”. Over there somebody changes `rent` to `price`, and your tests all still pass. Your friend’s still reciting the old lines.

So practise by all means, but somebody has to make a real call once. Which call’s worth making for real is for the next topic.

## Topic · Fake an API: success, failure and very slow

### Before we start

1. What does your page look like when the server goes wrong? Have you seen it with your own eyes?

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

Next, install what the tests need. If you've done the earlier topics in this group and `src/test-setup.js` is already there, go straight down to "Last, make a new `src/CourseList.jsx`". If not, run the line below inside `react-signup`. If you see `EBADENGINE`, your Node is too old. Install the new LTS version from the official site, open the terminal again and try once more:

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```

In `package.json`, add `"test": "vitest",` as the first line of `scripts`, unless it's there already. If you add it as the last line, the extra comma will break it. Change `vite.config.js` to this. If you've added things of your own in there, only put in the `test` part:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
```

Then make a new `src/test-setup.js`:

```js
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());
```

Last, make a new `src/CourseList.jsx`. Type `ls src` first, and if there's already a file with that name you want to keep, copy it to a name that isn't taken:

```jsx
import { useEffect, useState } from 'react';

export function CourseList() {
  const [status, setStatus] = useState('loading');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    let ignore = false;
    fetch('/api/courses')
      .then((response) => response.json())
      .then((data) => {
        if (ignore) return;
        setCourses(data);
        setStatus('done');
      })
      .catch(() => {
        if (!ignore) setStatus('failed');
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (status === 'loading') return <p>Getting the courses…</p>;
  if (status === 'failed') return <p role="alert">The courses didn't come. Refresh and try again.</p>;

  return (
    <ul>
      {courses.map((course) => (
        <li key={course.id}>{course.name}</li>
      ))}
    </ul>
  );
}
```

### Quick checks

1. (Step 1) The data takes a moment to arrive. Will `getByText` find it?
2. (Step 2) The test for a dropped connection passes. Does that prove what the page says when the server answers 503?
3. (Step 3) "Saving…" is only there for a blink. How can a test be sure to see it?

### Goals

- Make an API succeed, fail or go slow in a test, whenever you say so.
- Say what a fake API can't prove, and what fills the gap.

### Leave out

Using MSW to fake a whole set of APIs, testing the real server, and how quickly a page has to appear to count as fast.

### References

<https://vitest.dev/api/vi>
<https://testing-library.com/docs/dom-testing-library/api-async/>
<https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Fake a success with one English course in it. Use `getByText` first, then change to `findByText` | You can find "English" on the page. You can say why the first way is too early |
| 2 | Fake having no connection, then fake the server answering 500, and fix the component | The one with no connection passes from the start. The 500 one fails first, and once it's fixed you see "The courses didn't come" there as well |
| 3 | Fake a very slow one. You decide when to answer, and watch "Getting the courses…" come and go | Nobody really waits. The words are there before the answer and gone after it |
| 4 | Fake an empty list and fix the component. Then list what a fake API can't prove | With an empty list there's a sentence. You can list at least two things that still haven't been proved |

### Tutor notes and answer key (for the AI only)

**Step 1**

A test shouldn't go looking for the real server. It can be slow, it can drop out, and its data changes. Put one in its place that does as you say. `vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([{ id: 'c1', name: 'English' }]));` means that whoever calls `fetch` gets this. It has to come before `render`. After every test it has to be put back, or it'll affect the next one: `afterEach(() => vi.restoreAllMocks());`.

The file's called `src/CourseList.test.jsx`. Import `afterEach`, `expect`, `test` and `vi` from `vitest`, and `render` and `screen` from `@testing-library/react`.

If I'm stuck: write `screen.getByText('English')` first, and look at what's on the page when it fails. `getBy` takes one look. `findBy` waits a little, by default a second at most. It's `await screen.findByText('English')`, with `async` in front of the test function.

Ask before moving on: Should you also check which address it asked?

Listen for: Yes. `expect(fetch).toHaveBeenCalledWith('/api/courses')`. Otherwise, if the address is wrong, the test won't notice.

**Step 2**

There are two kinds of failure: not getting through, and getting through and being told no. With no connection `fetch` fails and goes into `catch`. When the server answers 500, that counts as having got an answer and it doesn't go into `catch`. You have to look at `response.ok` yourself.

If I'm stuck: no connection is `.mockRejectedValue(new TypeError('Failed to fetch'))`. An error is `Response.json({ message: 'Broken' }, { status: 500 })`. In the component, look at `response` as soon as you have it. If it isn't `ok`, `throw new Error(…)`, and the `catch` further down will catch it.

Ask before moving on: Before it was fixed, what was on the page with a 500?

Listen for: Nothing at all. It took the error message for the list and tried to `map` it, and the whole component broke.

**Step 3**

To see what waiting looks like you don't have to really wait. Keep "when to answer" in your own hand. Give `fetch` a Promise that has no result yet, and keep its switch:

```js
let answer;
vi.spyOn(globalThis, 'fetch').mockReturnValue(
  new Promise((resolve) => { answer = resolve; }),
);
```

After it's drawn, look at the waiting state first, then call `answer(Response.json([…]))`. Only then has the server answered.

If I'm stuck: before the answer, `getByText('Getting the courses…')` should find it. After the answer, `await` until "English" is there first. Then use `queryByText` to check that the words have gone.

Ask before moving on: Why not write "wait two seconds, then look"?

Listen for: You'd wait two seconds for nothing on every run, and when the computer's busy it might not be enough, so it would pass sometimes and not others.

**Step 4**

Nothing went wrong and there's nothing there. That's a state too. You made up the fake API's answer. What it proves is "if the server answers like this, the page does that". It doesn't prove that the server really answers like this.

If I'm stuck: answer with an empty `[]` and see what's on the page. Before the `return` with the list, look at the length first and write "No courses this week yet." If the server renames `name` to `title`, will these tests go red?

Ask before moving on: Then how do you find out that the server changed a name?

Listen for: The fake ones will all still pass. You need one real test that goes from start to finish, or an agreement that the front end and back end share.

When there are more APIs to fake, writing it out in every test gets tiresome. Then have a look at MSW. It does its faking at the network layer, and the components don't have to change.

**Watch for**

Calling `render` first and faking it afterwards, when the real `fetch` has already gone out. A `Response` can only be read once. If the component fetches twice, it needs a new one each time: `.mockImplementation(async () => Response.json([…]))`. Forgetting to put it back, so whether this test passes depends on which ran before it.

### Quick check answers (for the AI only)

1. No, it's still waiting at that point. Use `findByText`, which waits.
2. No. A dropped connection goes into `catch` and a 503 doesn't. It needs a test of its own.
3. Give it a Promise that you hold the switch to. Look first, and then let it through.

### Explain it back

1. Use a fire drill to explain why you'd pretend that an API has broken.
2. What does a mocked API test not prove?

For the AI only: You can see where people go and whether the doors open without a real fire. What a real fire will be like, there are still things you don't know. It proves how my page reacts to a given response. It doesn't prove the real server sends that response, so I still keep one end-to-end test.

### Next

Walk through one enrolment with Playwright
