---
name: Test a component with Testing Library
line: All you did was rename one variable, and twenty tests went red at once.
need: Writing React forms, and writing tests with Vitest
time: 45 min
out: Two tests that look, click and type the way a user does
where: react-signup
checked: 2026-12-26
---
## Explanation

You’re away, and you urgently need one page out of a book. You ring your housemate and ask for a photo of it.

“Second shelf, seventh from the left.”

Back comes a page of *Slow Winter Stews*. There was a big clean-up last week, and somebody put the books in a different order.

You should have just said the title.

### Finding by position, and finding by name

Make a new empty folder, save this as `shelf.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Bookshelf</title>
<button class="b7">Borrow</button>
<button class="b8">Return</button>
<pre></pre>
<script>
  const buttons = [...document.querySelectorAll('button')];
  const byClass = buttons.find((b) => b.className === 'b7');
  const byName = buttons.find((b) => b.textContent === 'Borrow');
  document.querySelector('pre').textContent =
    'Looking for b7: ' + (byClass?.textContent ?? 'nothing') + '\n' +
    'Looking for "Borrow": ' + (byName?.textContent ?? 'nothing');
</script>
</html>
```

Both lines find it.

Now for the big clean-up. Change `class="b7"` to `class="main"` and refresh. The button looks the same, it’s in the same place, it has the same word on it, and nobody who comes to borrow a book will notice a thing. But the first line now says “nothing”.

Change it back to `b7`, and change something else: the “Borrow” on the button becomes “Take”. This time it’s the second line that says “nothing”. The first one tells you, quite calmly, `Take`. The person who’s come to borrow a book, though, will stop for a moment.

Tests have to find things in the same way, and which one you choose decides when they’ll make a noise. If they follow the class names, they shout every time you tidy up the code, and after enough shouting nobody listens. If they follow the words people can see, then when they shout, it’s mostly because somebody really will be affected.

### Be the user for a while

Testing Library was made with the second idea in mind. It draws the component on a pretend page and gives you a few ways of finding things, most of them by what people see and hear.

The next piece doesn’t run just like that. A few things have to be installed first, and the exercise takes you through it. See first whether it sounds like a person talking:

```jsx
test('write the title, borrow it', async () => {
  const user = userEvent.setup();
  render(<Borrow />);

  await user.type(screen.getByLabelText('Title'), 'Slow Winter Stews');
  await user.click(screen.getByRole('button', { name: 'Borrow' }));

  expect(screen.getByRole('status')).toHaveTextContent('All yours');
});
```

Find the box marked “Title” and type. Find the button called “Borrow” and click it. Then look whether it says “All yours”.

There isn’t one variable name in the whole piece, and no mention of React state. If you rename the `done` inside to `finished`, it won’t know, and it shouldn’t.

The `role` in `getByRole` is what kind of thing it is: a button, a heading, a list. The `name` is what it’s called. Those two are just what a screen reader reads out to people who can’t see the screen: “Borrow, button”. So if it won’t find something whatever you do, don’t look for a way round it yet. If it can’t hear the thing, there are people who can’t either.

### Three ways to look, and what they do when it isn’t there

| Starts with | When it isn’t there | What it’s for |
|---|---|---|
| `getBy…` | Gives an error on the spot, and lists what is on the page | Things that should be there now |
| `queryBy…` | Gives you a `null` | Checking that something “isn’t there” |
| `findBy…` | Waits a little, by default a second at most, and only then gives an error | Things that take a moment to appear |

“Isn’t there” is the one that’s easiest to get wrong. You want to say that the message shouldn’t be on the page, and you go looking with `getBy`. Before you’ve got as far as “shouldn’t”, it’s given an error by itself. Your housemate stands in front of the shelf, shouts “It isn’t here!” and hangs up. You were about to say “Good, that’s how it should be”, and nobody heard.

### Whatever takes hands, wait for it

There’s an `await` in front of both `user.type` and `user.click`. A real person types one letter at a time, and it copies that. The page may change several times along the way.

Leave out one `await` and it often goes like this. Sometimes it passes, sometimes it doesn’t, and after a few more runs it’s fine again. They’ve only typed as far as “Slow Wi”, and you’ve already turned round to see whether it says “All yours”.

When you meet one that comes and goes like that, first count the `await`s from top to bottom.

### It said so. Is the book out?

If “All yours” comes up on the page, that only proves it can say the words. Whether the title was ever handed over is another matter.

When a component hands a result to the outside, it does it with a function somebody passed in. In a test, pass in one that keeps a record. In Vitest it’s called `vi.fn()`. Whoever calls it, and whatever they bring, it writes it down. At the end, open the record and hold it up against the words on the page. When you’ve checked both, the book’s been borrowed.

## Topic · Test a component with Testing Library

### Before we start

1. You ask somebody to try out a sign-up form for you. Do you tell them "click Sign up", or "turn `done` into `true`"?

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

Next, install what the tests need. If you've done the earlier topics in this group and `src/test-setup.js` is already there, go straight down to "Last, make a new `src/SignUpForm.jsx`". If not, run the line below inside `react-signup`. If you see `EBADENGINE`, your Node is too old. Install the new LTS version from the official site, open the terminal again and try once more:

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

Last, make a new `src/SignUpForm.jsx`. Type `ls src` first, and if there's already a file with that name you want to keep, copy it to a name that isn't taken:

```jsx
import { useState } from 'react';

export function SignUpForm({ onSignUp }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please write your name');
      return;
    }
    onSignUp(name.trim());
    setDone(true);
  }

  if (done) return <p role="status">{name}, you're signed up</p>;

  return (
    <form onSubmit={handleSubmit}>
      <span>Name</span>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button>Sign up</button>
    </form>
  );
}
```

### Quick checks

1. (Step 1) To find a text box, do you use the class name, or the words beside it?
2. (Step 3) How do you check that something "isn't there"?
3. (Step 4) Somebody puts one more `<div>` around the button. Should the test fail?

### Goals

- Find things on the page by name and role, then use them the way a user does.
- Tell which changes should make a test fail and which shouldn't.

### Leave out

Faking an API, which comes in the next topic; comparing screenshots; and testing hooks you've written yourself.

### References

<https://testing-library.com/docs/queries/about/>
<https://testing-library.com/docs/user-event/intro/>
<https://github.com/testing-library/jest-dom>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write the first test: draw the form, and find the text box by the word "Name". It will fail, so fix the component | Before the change it says it can't find the label. Once it's fixed it finds it, and you can say what that does for people who use a screen reader |
| 2 | Type, click Sign up, and check what you see and also what was handed over | You see "Lin, you're signed up". What `onSignUp` received is "Lin" |
| 3 | Write a second test: click Sign up without a name | There's no message before the click and there is one after. `onSignUp` was never called |
| 4 | Change three things: rename the state, change the words on the button, delete the line with the message. See what the tests say to each | With the first they all pass, and with the other two something fails. You can say whether that's right |

### Tutor notes and answer key (for the AI only)

**Step 1**

The test plays the user for a while. Users don't know class names. They only know words and buttons. `render(<SignUpForm onSignUp={() => {}} />)` draws the component on a pretend page, and `screen.getByLabelText('Name')` finds the text box by its label.

The file is called `src/SignUpForm.test.jsx`. Give me the imports for the top first:

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { SignUpForm } from './SignUpForm.jsx';
```

If I'm stuck: use `getByLabelText` first and see what it says. In the component "Name" is a `<span>`. Has it anything to do with the text box? Change it to a `<label>` that goes round both the word and the text box.

Ask before moving on: Why not use `document.querySelector('input')` instead? It would pass straight away.

Listen for: That only proves there's a text box. Someone with a screen reader can get the cursor to it and still can't hear what goes in it, because the word "Name" isn't connected to it. This time the test has found a real fault for you.

**Step 2**

There are three parts: draw it, use it, look at the result. `const user = userEvent.setup();`, and after that `await user.type(…)` and `await user.click(…)` all need `await`, with `async` in front of the test function. For what's handed over, catch it with `const onSignUp = vi.fn();`, which writes down how it was called.

If I'm stuck: find the button with `getByRole('button', { name: 'Sign up' })`. What you see: `expect(screen.getByRole('status')).toHaveTextContent("Lin, you're signed up")`. What was handed over: `expect(onSignUp).toHaveBeenCalledWith('Lin')`.

Ask before moving on: If you only check the words "you're signed up", what's been missed?

Listen for: It said so, but the name may never have been handed over. You have to check both.

**Step 3**

What should be stopped has to be tested too. `getBy…` gives an error when it finds nothing, so you can't use it to check for "isn't there". Use `queryBy…` for that, which gives you `null` when it finds nothing: `expect(screen.queryByRole('alert')).not.toBeInTheDocument()`.

If I'm stuck: fill in nothing and click. Check once before the click that there's no message. Never called: `expect(onSignUp).not.toHaveBeenCalled()`.

Ask before moving on: Why check before the click as well?

Listen for: If the message was always there, checking only after the click would pass as well, and it would have proved nothing.

**Step 4**

A good test only makes a noise when a user would notice. Rename `done` and users can't tell, so the test shouldn't fail. Change the words on the button or lose the message and users can tell, so the test should fail. Then it's for you to decide whether the code's wrong or the requirement has changed.

If I'm stuck: change one thing at a time, and change it back when you've looked. Change the button to "Send" and see what it says it can't find, and what it lists. Is there anything a user would notice and the tests didn't?

Ask before moving on: The words on the button were changed on purpose, and the test's gone red. What do you do?

Listen for: Change the words in the test too. It's done its job and told you that what users see has changed.

**Watch for**

Forgetting `await`, so it looks at the result before the typing's finished. `src/test-setup.js` not being connected: it'll say it doesn't know `toBeInTheDocument`, or that it's found several the same, because what the last test drew hasn't been cleared away. Saving the whole page as one big snapshot, so it goes red when a word changes, and people update it without looking.

### Quick check answers (for the AI only)

1. The words beside it, which are its label.
2. Use `queryBy…`, then say that it isn't on the page.
3. No. The people using it can't see any difference.

### Explain it back

1. Explain why it's a good thing when a test can't find a text box.
2. Why do you query by role or label instead of class name?

For the AI only: It goes looking for "Name" and can't find it, which means this box has no name. Somebody with a screen reader gets there and can't hear what to fill in, and it was found before it went live. Because that's how people find things on the page. The test keeps passing when I refactor, and it fails when something users rely on changes.

### Next

Fake an API: success, failure and very slow
