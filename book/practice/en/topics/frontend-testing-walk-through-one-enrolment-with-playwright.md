---
name: Walk through one enrolment with Playwright
line: Every piece was tested. Put together, nobody could sign up.
need: Writing React pages, and installing things with npm
time: 45 min
out: A test that opens a browser by itself and goes from choosing a course to being signed up
where: react-signup
checked: 2026-12-26
---
## Explanation

The new shoe cabinet’s here. You measured it, and there’s nothing wrong with the cabinet. The front door’s an old one, and there’s nothing wrong with that either.

You put the cabinet in place, take the cardboard down to the bins and come back up. The door opens halfway, and stops.

### Each thing was fine

You’ve tested the functions one by one and the components one by one, and each was fine. Put them together, walk through it, and sometimes you still can’t get in the door. So at the end you need a kind of test that doesn’t look at the parts. It comes up from downstairs, gets out its keys, opens the door and goes in.

That’s called an end-to-end test, and it’s what Playwright’s for. It opens a real browser and clicks, fills in and looks, the way you wrote it.

Give it a door first. Make a new empty folder, save this as `hall.html`, and open it in the browser and click through it yourself:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Hallway</title>
<h1>Somewhere for the shoes</h1>
<ul id="list"></ul>
<p id="note" role="status"></p>
<script>
  const spots = ['By the door', 'Balcony', 'Under the bed'];
  setTimeout(() => {
    for (const spot of spots) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = 'Put them here';
      button.onclick = () => {
        note.textContent = 'Shoes are now: ' + spot;
      };
      row.append(spot + ' ', button);
      list.append(row);
    }
  }, 700);
</script>
</html>
```

The list takes 0.7 seconds to appear, and the three buttons look alike. They’re all called “Put them here”. Most real pages are like that.

### Give directions the way a person would

Here’s how you’d describe the walk. Playwright has to be installed first, and the exercise takes you through that. For now, just see how it talks:

```js not-run
test('put the shoes on the balcony', async ({ page }) => {
  await page.goto('/hall.html');

  const row = page.getByRole('listitem')
    .filter({ hasText: 'Balcony' });
  await row.getByRole('button', { name: 'Put them here' }).click();

  await expect(page.getByRole('status'))
    .toHaveText('Shoes are now: Balcony');
});
```

Simply say “click ‘Put them here’” and it won’t. There are three, so it stops, gives an error, and lists all three for you. It doesn’t guess, and it doesn’t make do with the first one. Putting them in the wrong place and saying it passed is far more trouble than an error.

So say which row first, and then which button in the row. When you give somebody directions over the phone, that’s how you do it too.

### Not one word about waiting

The list isn’t there for the first 0.7 seconds, and yet nothing above says how long to wait.

`click()` waits by itself. Has the button appeared, can it be clicked, is anything in the way? It only clicks when all of that’s fine, and only counts it as a failure when it’s waited too long. `expect(…).toHaveText()` is the same. It takes a look, it isn’t right, and a moment later it looks again.

You can copy how it does that in Node.js. Save this as `wait.mjs` and type `node wait.mjs`:

```js
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(look, limit = 2000) {
  const end = Date.now() + limit;
  while (Date.now() < end) {
    if (look()) return 'saw it';
    await pause(20);
  }
  return 'waited a long time, nothing';
}

let door = 'shut';
setTimeout(() => { door = 'open'; }, 300);

console.log(door === 'open' ? 'saw it' : 'nothing');
console.log(await until(() => door === 'open'));
console.log(await until(() => door === 'gone', 200));
```

It prints:

```text
nothing
saw it
waited a long time, nothing
```

The first line took one look and left. The second looks every little while, and leaves as soon as the door’s open, without standing there a second longer. The third only says there’s nothing when its time’s up.

Write “wait two seconds” and the door’s open after 0.3, and the rest is standing about. Then one day the computer’s busy, the door takes two and a half, and it leaves too early. A test like that passes some days and not others. After a while everybody’s learned what to do: it’s red, click it again.

One thing to be careful about. If you `await` a number first and then compare it, what you compare is that one moment. It won’t take a second look for you. To have `expect` do its own looking, hand it the thing to look at, and don’t do the looking for it.

### Where it fell, there’s a recording

When it doesn’t get through, it tells you clearly which step it stopped at and what it was waiting for. The report can also keep what the page looked like then, and each step before and after. That’s called a Trace. Look at the scene first, then go through the code. When you see that the button was greyed out, or that a box had popped up in front of it, that’s often quicker than reading code for ages.

### Walk only the way that matters most

A walk like this has to open a browser and start the site, and it’s far slower than trying one function. It falls over when the network’s slow, it falls over when a new window pops up somewhere, and then you have to find out whose fault it was.

So “there should be a message when the name’s missing” and “you can’t click when it’s full” are for the earlier kinds, which are quick and exact. Keep the walk for the one or two things that would leave you standing outside your own door if they broke.

Whether the cabinet holds thirty pairs, you can find out with a tape measure. Whether the door opens, somebody really has to come up the stairs once.

## Topic · Walk through one enrolment with Playwright

### Before we start

1. Your site can keep only one automatic check. Which would you keep?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`. Then replace the whole of `src/App.jsx` with this:

```jsx
import { useEffect, useState } from 'react';

const courses = [
  { id: 'c1', name: 'English', when: 'Saturday 10:00' },
  { id: 'c2', name: 'Maths', when: 'Sunday 14:00' },
  { id: 'c3', name: 'Coding', when: 'Sunday 10:00' },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [list, setList] = useState(null);
  const [course, setCourse] = useState(null);
  const [name, setName] = useState('');
  const [status, setStatus] = useState('editing');

  useEffect(() => {
    wait(800).then(() => setList(courses));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    await wait(1200);
    setStatus('done');
  }

  if (status === 'done') return <h1>{name}, you're signed up for {course.name}</h1>;

  if (course) {
    return (
      <form onSubmit={handleSubmit}>
        <h1>Sign up: {course.name}</h1>
        <label>Name <input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <button disabled={status === 'sending'}>Send</button>
      </form>
    );
  }

  return (
    <main>
      <h1>Weekend courses</h1>
      {!list && <p>Getting the courses…</p>}
      <ul>
        {list?.map((item) => (
          <li key={item.id}>
            {item.name}, {item.when} <button onClick={() => setCourse(item)}>Sign up</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

### Quick checks

1. (Step 2) There are three "Sign up" buttons on the page. How do you make it clear that you mean the one for Maths?
2. (Step 3) On your own computer, waiting one second is just enough, so that's what you put in the test. What happens on the machine that runs the checks?
3. (Step 4) What's wrong with using this kind of test for everything?

### Goals

- Write a test that opens a real browser and signs up all the way through, and understand why it fails when it does.
- Have a test come out the same every time, without "wait a few seconds".

### Leave out

Running it automatically whenever the code changes, signing in during a test, and comparing screenshots.

### References

<https://playwright.dev/docs/intro>
<https://playwright.dev/docs/locators>
<https://playwright.dev/docs/test-webserver>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Install Playwright, get its own example to pass, and open the report and have a look | The terminal says it passed. You can say which browser it opened and which site it went to |
| 2 | Have it start your site by itself and click "Sign up" for Maths | It runs even with `npm run dev` closed. It gets to the page that says "Sign up: Maths" |
| 3 | Fill in a name, send it, and wait for "Lin, you're signed up for Maths". Run it five times in a row | All five pass. There's no `waitForTimeout` in the file |
| 4 | Break one place on purpose and find the reason from the report alone. Then say what doesn't belong in this kind of test | Without looking at the code, you can say which step it stopped at and what the page looked like then |

### Tutor notes and answer key (for the AI only)

**Step 1**

The earlier tests used a pretend page. This one opens a real browser and clicks like a person. Run `npm init playwright@latest` inside `react-signup`. It asks a few things: choose JavaScript for the language, `e2e` for the folder, no for GitHub Actions, and yes for installing browsers. The browsers are a few hundred megabytes, so on a slow connection it takes a while. When it's installed, run `npx playwright test`.

If I'm stuck: look at the example that came with it in `e2e`. It goes to Playwright's own site. `npx playwright show-report` opens the report. When you've looked, press Ctrl and C in the terminal. `npx playwright test --ui` lets you watch it click, step by step.

Ask before moving on: There's one example. Why did several run?

Listen for: `projects` in `playwright.config.js` lists several browsers, and it runs once in each. Keep only `chromium` for now and delete the others, and it's quicker.

If the connection's bad and its own example can't open the site, that doesn't mean it isn't installed properly. Go straight on to step 2.

**Step 2**

First tell it where your site is, then teach it where to click. The test starts a copy of the site for itself on a port of its own, 5199, so it won't bump into 5173, which other projects often use. Before starting, press Ctrl and C in the terminal where `react-signup` has `npm run dev` running, because Vite doesn't let one project run twice at the same time. Other projects don't have to be closed.

Change two places in `playwright.config.js`. In the file that came with it they're mostly there already, just commented out, and the address and the command have to be changed to these. In `use`, add `baseURL: 'http://localhost:5199'`. Then add `webServer: { command: 'npm run dev -- --port 5199 --strictPort', url: 'http://localhost:5199', reuseExistingServer: false }`. It starts the server by itself and closes it afterwards.

`reuseExistingServer` has to be `false`. If there's already a site on 5199 it stops with an error, and doesn't go and test somebody else's by mistake.

If the error says `Found another Vite dev process`, that's `react-signup`'s own `npm run dev` still running, so close it. If it says `is already used`, 5199 is taken. See first whether it's your own last test, or a `--ui` window you haven't closed, and if so close that. If it isn't yours, don't close it. Change all three places with 5199 to another number, such as 5299.

Make a new `e2e/signup.spec.js`, and show me what it looks like first:

```js
import { expect, test } from '@playwright/test';

test('from the list to being signed up for Maths', async ({ page }) => {
  await page.goto('/');
});
```

If I'm stuck: write `await page.getByRole('button', { name: 'Sign up' }).click();` first and see what it complains about. Find the Maths row first, `page.getByRole('listitem').filter({ hasText: 'Maths' })`, then look for the button inside it. To check where it's got to: `await expect(page.getByRole('heading', { name: 'Sign up: Maths' })).toBeVisible();`.

Ask before moving on: Why doesn't it simply click the first "Sign up"?

Listen for: It finds three and won't guess for you, so it gives an error. Clicking the wrong one and passing would be worse than an error.

The example that came with it isn't needed any more. You can delete `e2e/example.spec.js`, which it made.

**Step 3**

The list takes 0.8 seconds, and sending takes 1.2, and you don't have to write one word about waiting. `click()` waits until the button's there and can be clicked. `await expect(…).toBeVisible()` keeps looking, for five seconds at most by default. If you fix it at "wait two seconds", you wait for nothing when it's quick, and it isn't enough when it's slow.

If I'm stuck: for the name use `page.getByLabel('Name').fill('Lin')`. At the end check the heading "Lin, you're signed up for Maths". `npx playwright test --repeat-each=5` runs it five times.

Ask before moving on: Why does `expect(await page.getByRole('listitem').count()).toBe(3)` often get 0?

Listen for: `count()` only counts at that moment, and the list hasn't come yet. Change it to `await expect(page.getByRole('listitem')).toHaveCount(3)`, which waits.

**Step 4**

When a test goes red, look at the scene first, and don't rush into the code. Comment out `setStatus('done')` in `App.jsx` and run it again. The report says which line it stopped at and what it was waiting for. To see what every step looked like, run `npx playwright test --trace on` and open the Trace in the report.

If I'm stuck: look first at which words it's waiting for. Then look at the page at that moment. What does the button look like? When you've seen it, change the code back and run it again.

Ask before moving on: "You can't send without a name", "the button can't be pressed when it's full". Should each have a test like this?

Listen for: No, component tests are quicker. Only keep what would be a disaster if it broke, like signing up, which can only be proved with several pieces really put together.

When one passes sometimes and not others, don't just click it again and leave it at that. Find out first what it's waiting for. Otherwise, when something really does break, nobody will believe it.

**Watch for**

Forgetting `await`, so it checks before the click's finished, and it passes sometimes and not others. If Vitest's installed, `npm test` suddenly says Playwright's `test()` shouldn't be here: it's taken the files in `e2e` and run those too. In `test` in `vite.config.js`, write `include: ['src/**/*.test.{js,jsx}']`. A test that needs something the one before it left behind, so it fails when it's run alone.

### Quick check answers (for the AI only)

1. Find the row for Maths first, then the button in that row.
2. It fails whenever that machine's a little slower. Say what you're waiting for, not how long.
3. They're slow, they fail over things that have nothing to do with it, and it's hard to tell which part is broken.

### Explain it back

1. The earlier topics already tested functions and components. Why have this one too?
2. When would you write an end-to-end test?

For the AI only: Each piece is right by itself, and they can still be joined up wrongly. This one proves that a user can really get all the way through. For the few journeys that must not break, like signing up or paying. For rules and small pieces of UI, I use faster function and component tests.

### Next

That's all the front-end groups. Go on to the next group, Node.js and Express, and write a real server for this site.
