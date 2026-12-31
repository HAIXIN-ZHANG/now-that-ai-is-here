---
name: Screens for submitting, success and failure
line: You click and nothing happens. You click again, and now there are two Lins on the list.
need: Making a controlled form, and using try and catch
time: 45 min
out: A sign-up form that never signs you up twice, and says what to do when it fails
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a button at the crossing. “To cross the road, push the button.”

You push it. No sound, no light, and the little figure opposite is still red. You push it again. Somebody comes up beside you, looks at you, and gives it a push as well. A child behind you pushes it seven times.

Nobody knows whether the first one counted.

### When it’s pushed, something has to happen

Two streets over they’ve put in a new one. Push it and two words light up on the box: “Please wait”. The child reaches out, sees the words, and puts the hand away again.

The wait’s just as long.

It’s the same button on a web page. You press “Submit” and the request goes off. It takes a second or two, and nothing on the page has changed. People think they missed, and click again, and now they’ve signed up twice, or paid twice.

```jsx
import { useState } from 'react';

const wait = (ms) => new Promise((done) => {
  setTimeout(done, ms);
});

const words = {
  idle: 'To cross the road, push the button',
  waiting: 'Please wait',
  walk: 'You can go. Watch out for cars',
};

export default function Crossing() {
  const [light, setLight] = useState('idle');

  async function press() {
    if (light !== 'idle') return;
    console.log('Got one push');
    setLight('waiting');
    await wait(3000);
    setLight('walk');
    await wait(4000);
    setLight('idle');
  }

  return (
    <main>
      <button onClick={press}>Button</button>
      <p role="status">{words[light]}</p>
    </main>
  );
}
```

Save it as `src/Crossing.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Crossing.jsx`, and change it back afterwards. If there’s no project, the start of the exercise builds it.

Do as the child did and push it seven times. There’s only one “Got one push” in the Console. “Please wait” is lit up on the box, and three seconds later it changes to “You can go”.

One `light` remembers how far it’s got, and every stage has words of its own. `role="status"` tells a screen reader that the words here will change, and to read them out when they do.

### Count how many looks there are

When a page is designed there’s usually only one drawing: the form filled in, waiting for a click. When it’s really used there are several more that nobody drew.

| Where it’s got to | What the person’s thinking | What the page should answer |
|---|---|---|
| Being sent | Did my click count? | Got it, working on it |
| It worked | And then? | What’s been done, and what to do next |
| It didn’t, and can be tried again | Is what I typed still there? | It’s all here, just click again |
| It didn’t, and trying again won’t help | So what do I do? | Another way round, such as a different time |

List them before you start. The one you leave out doesn’t go away. It turns up some evening on somebody else’s phone, as a blank.

### When it works, say all of it

The page for success is the easiest one to skimp on. “Submitted”, and a green tick.

But before they close it people still want to know a few things. Which course did I sign up for, what day and time, do I need to bring anything, will there be an email, and who do I ask if it doesn’t come? If you don’t say it now, it comes back a little later as emails, one after another, asking.

### No answer. Which kind is that?

The hardest one isn’t a button that says no. It’s a button that says nothing.

You pushed it and the light didn’t come on. Perhaps it never got the push. Or perhaps it did, and inside it’s already counting down, and it’s only the bulb that’s gone. From where you’re standing the two look exactly alike.

Requests do this too. You’ve waited ages and there’s no answer. What should the page say now? If you ask them to push again, will it count as two? Step 4 of the exercise is there to cure exactly that.

## Topic · Screens for submitting, success and failure

### Before we start

1. You're paying for something and it keeps on spinning. Do you dare click again? Why?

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

Look at `src/App.jsx` and `src/api.js` first. The second may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx` and `cp src/api.js src/api-1.js`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Make `src/api.js` say this, and create it if it isn't there. It pretends to be the server. The last topic used a file by this name too:

```js
// Pretends to be the server. The name "full": no places left.
// The name "lost": the first try never arrives.
// The name "quiet": the first try is written down, but the answer gets lost.
const list = [];
const seen = new Set();

export async function signUp({ name, requestId }) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  if (name === 'full') throw Object.assign(new Error('No places left'), { code: 'full' });

  const first = !seen.has(name);
  seen.add(name);
  if (name === 'lost' && first) throw new Error('It never arrived');

  const known = requestId && list.some((item) => item.requestId === requestId);
  if (!known) list.push({ name, requestId });
  console.log("On the server's list: " + list.map((item) => item.name).join(', '));

  if (name === 'quiet' && first) throw new Error('No answer came back');
}
```

Replace the whole of `src/App.jsx` with:

```jsx
import { useState } from 'react';
import { signUp } from './api.js';

export default function App() {
  const [name, setName] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    await signUp({ name });
    setName('');
  }

  return (
    <main>
      <h1>English, Saturday 10 am</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <button type="submit">Sign up</button>
      </form>
    </main>
  );
}
```

Type the three special names in small letters, just as they're written.

### Quick checks

1. (Step 2) After a click there's a wait of a second and a half. What should the button look like?
2. (Step 3) "No places left". Should there be a "Try again"?
3. (Step 4) No answer came back, so they press it again. How does the server know it isn't a second sign-up?

### Goals

- Make a clear page each for submitting, success and failure.
- Use an ID so that trying again never signs someone up twice.

### Leave out

Real payments, keeping things while offline and sending them later, and `useActionState`.

### References

<https://react.dev/learn/reacting-to-input-with-state>
<https://docs.stripe.com/api/idempotent_requests>
<https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write "Lin", click "Sign up" twice quickly and look at the Console. Then try "lost" and "full", and list the looks this page will need | There are two Lins on the list. You've listed five: filling in, submitting, success, never arrived, no places |
| 2 | Add a `status`. While it's submitting, disable the button and say so. When it works, change to a page that says clearly what happens next | Refresh the page after the change, click twice quickly, and there's only one on the list. The success page has the name, the time and what to bring |
| 3 | Deal with the two failures separately. One that never arrived can be tried again. One with no places gets another way out | Refresh the page after the change. Write "lost", and the word's still there, and trying again works. Write "full", and nobody's told to try again |
| 4 | Write "quiet", try again and look at the list. Give each sign-up an ID, so trying again doesn't sign them up twice | Before the change there are two "quiet" on the list. After it, once you've refreshed, there's only one |

### Tutor notes and answer key (for the AI only)

**Step 1**

Be an impatient user for once. Tell me that "lost" and "quiet" fail only the first time after a refresh, so to see it again I refresh first. During the second and a half the page says nothing, so people click again. When it fails the page doesn't change either, and there's only red text in the Console. List all the looks before writing any code.

If I'm stuck: after you clicked, what changed on the page? If it worked, how would anyone know? After writing "full", what would people think had happened?

Ask before moving on: Why isn't it enough just to empty the text box when it works?

Listen for: It looks as if it didn't work, or as if something went wrong, and people fill it in again.

**Step 2**

It's only ever one look at a time, so remember it with one `status` and not several trues and falses. It starts as `'editing'`, changes to `'sending'` before it goes off, and to `'done'` when it works. While submitting, the button's disabled, its words change to "Signing up", and the text box can't be changed for now. The success page says three things: what you signed up for, when it is, and what to do next.

If I'm stuck: `disabled={status === 'sending'}`. When `status === 'done'`, just `return` a different page. Leave a "Sign someone else up" there, which puts everything back to how it started.

Ask before moving on: The button's disabled. Does the server still have to guard against doubles?

Listen for: Yes. People can open two windows, and the network may send it again by itself.

**Step 3**

They're both called failure, and what the person can do next is different. In the `catch`, look at `error.code`. If it's `'full'`, say it's full and point them to other courses. For anything else, say no answer came back, and give them "Try again". Always keep what they filled in. The `<p role="alert">` for the message stays on the page the whole time, empty, and gets words only when something goes wrong. That makes it easier for a screen reader to notice it's changed. Whether and when it's read out differs from one to another, so if you have one to hand, listen to it yourself.

If I'm stuck: add two more to `status`, `'failed'` and `'full'`. Don't show people `error.message` as it is. If there are no places, does trying again help?

Ask before moving on: "Something went wrong. Please try again later." What's lacking in that?

Listen for: It doesn't say whether you're signed up, how long to wait, or whether what you filled in is still there.

**Step 4**

Don't change anything yet. Write "quiet", try again after it fails, and look at the Console. No answer isn't the same as not done. This time the server did write it down, and only the answer got lost. So each sign-up first makes an ID, and carries the same one when it's tried again. The server can tell it's the same sign-up and doesn't write it down twice. When you can safely try again like this, it's called idempotent.

If I'm stuck: `const requestId = useRef(null);`, because it isn't shown. Before sending, make one only if there isn't one yet: `requestId.current ??= crypto.randomUUID();`, then send it with the name. If the name's changed, or it's the next person's turn, clear it.

Ask before moving on: Would it do to make a new ID on every click?

Listen for: No, the server would take them for two. The ID belongs to this sign-up, not to this click.

Add that an ID by itself is no use. The server has to check it. The `api.js` here already does.

**Watch for**

Forgetting to change `status` back after a failure, so the button stays grey. Showing only a spinner, with no words. A success message that pops up for two seconds and goes, so that anyone who missed it doesn't know whether they're signed up.

### Quick check answers (for the AI only)

1. Turned off, with words on it that say it's signing you up. Then nobody has to wonder whether the click counted.
2. No. Pressing again won't make a place. Offer another way, such as another time or a waiting list.
3. Both times carry the same ID. The server's seen it before, so it doesn't write it down twice.

### Explain it back

1. Use posting a letter to explain why no reply doesn't mean it never arrived.
2. How do you make a retry safe?

For the AI only: The letter may have arrived and the reply been lost. Put the same number on the next one you send, and they'll know it's the same matter and won't do it twice. I send the same request ID with every retry, so the server can tell it's the same request and doesn't do it twice.

### Next

Go on to the next group, Design systems, and make these buttons and messages look alike.
