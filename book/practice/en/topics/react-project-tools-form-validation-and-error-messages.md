---
name: Form validation and error messages
line: It only says “Something is wrong”. It doesn’t say what.
need: Making a controlled form
time: 45 min
out: A sign-up form that says clearly what’s wrong and how to put it right
where: react-signup
checked: 2026-12-25
---
## Explanation

The parcel you posted came back four days later.

There was a slip stuck to the box, with a stamp on it. “Details incorrect. Returned to sender.”

Which details? Was a digit missing from the phone number, or was it the street number? You looked at the box for a long while, copied the whole form out again, and posted it.

Four days later it was back.

### What the slip should have said

“Something is wrong” on a page is that slip. People know they’ve made a mistake. They don’t know where, still less how to put it right.

| The slip | Another way to write it |
|---|---|
| Details incorrect | A mobile number has 10 digits. This one has 9 |
| Invalid format | Write the date like this: 2026-12-30 |
| Required | Please write the name of the person it’s going to |
| Illegal weight | This counter takes parcels up to 20 kilos |

Every line on the right says which box it’s about and what’s wanted. When you write one, picture somebody standing across the counter. Would you say “Illegal weight” to them?

### The browser will send things back by itself

Some checks need no code. The browser does them anyway:

```jsx
import { useState } from 'react';

export default function Parcel() {
  const [sent, setSent] = useState(false);

  function send(event) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <form onSubmit={send}>
      <label>
        Who it's for <input name="to" required />
      </label>
      <label>
        How many kilos{' '}
        <input name="kg" type="number" min="1" max="20" required />
      </label>
      <button>Post it</button>
      {sent && <p>It's on its way</p>}
    </form>
  );
}
```

Save it as `src/Parcel.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, and change it back afterwards. If you haven’t built the project, the start of the exercise builds it.

Press “Post it” with nothing filled in, and `send` doesn’t run at all. The cursor jumps to “Who it’s for” and a little bubble pops up beside it. Write 30 kilos, and that’s stopped too.

For a small project that’s enough. But the words in the bubble are the browser’s, in whatever language that person’s browser uses. Only one comes up at a time, and it’s gone as soon as you click somewhere else. If you want to decide what’s said, where and when, write `noValidate` on the `<form>`, which gives the browser the day off, and do it yourself. The exercise does it that way.

### What’s on the scales is text

When you do it yourself, the first thing to watch is that everything you get from a text box is text, even when it’s a number that was typed. Turn it into a number, and a few of the results aren’t quite what you’d think. Save this as `weigh.mjs` and type `node weigh.mjs`:

```js
for (const text of ['3', '', '  ', '3 kilos']) {
  console.log(JSON.stringify(text), Number(text));
}
```

It prints:

```text
"3" 3
"" 0
"  " 0
"3 kilos" NaN
```

Fill in nothing at all and it turns into 0, not into “nothing”. `NaN` is odder still. Compare it with anything and the answer’s no. `NaN > 20` is false and so is `NaN < 1`, and a rule that stops whatever’s too heavy waves it straight through.

So first ask whether it’s been filled in, then whether it’s a number, and only then how big it is.

### When to speak up

The page has only just opened and every box is red. That’s being told off before you’re through the door. You’ve typed half a word and it says “Too short”, which is annoying too. And if you’ve filled in the lot and pressed the button before it tells you the first one was wrong, that’s too late.

When is the best moment? Imagine you’re standing by the counter, watching somebody fill in a form. At what point would you say something? Step 3 of the exercise is where you write that.

You can’t only use colour to say it either. If the box turns red, some people can’t tell red from grey, and some are listening to the page. The words have to be written out, and a screen reader has to be told which box they’re about.

### Some slips come from the depot

There are things nobody can see at the counter. Only when it arrives does the server know, such as whether this email’s already been used. The slip it sends back belongs beside that box as well. Don’t turn it into “Submission failed”.

## Topic · Form validation and error messages

### Before we start

1. When did an error message on a form last annoy you, and what was it about?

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
import { useState } from 'react';

// Pretends to be the server: lin@example.com has already signed up
async function signUp(values) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (values.email === 'lin@example.com') {
    return { ok: false, field: 'email', message: 'This email has already signed up' };
  }
  return { ok: true };
}

export default function App() {
  const [values, setValues] = useState({ name: '', email: '', people: '1' });
  const [message, setMessage] = useState('');

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name || !values.email.includes('@') || values.people > 4) {
      setMessage('Something is wrong');
      return;
    }
    await signUp(values);
    setMessage("You're signed up");
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
      </p>
      <p>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
      </p>
      <p>
        <label htmlFor="people">How many people (up to 4)</label>
        <input id="people" name="people" inputMode="numeric" value={values.people} onChange={handleChange} />
      </p>
      <button type="submit">Sign up</button>
      <p>{message}</p>
    </form>
  );
}
```

### Quick checks

1. (Step 1) Everything else is filled in, and the number of people is 0. What happens now?
2. (Step 3) Somebody's left the email box and there are red words under it. They go back and put it right. When should the words go?
3. (Step 4) The page has checked it. Does the server still have to check?

### Goals

- Write the checks as a function of their own that you can test by itself.
- Have every message turn up in the right place at the right time.

### Leave out

How to use React Hook Form and Zod, long forms in several stages, and checking whether an email address really exists.

### References

<https://www.w3.org/WAI/tutorials/forms/notifications/>
<https://www.w3.org/WAI/tutorials/forms/validation/>
<https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Try the five ways of filling it in from Step 1 below, and note which ones should have been stopped and weren't. Then write the rule for each box and what you'll say | You've found at least three that got through. Each of the three boxes has a rule and a message |
| 2 | Make a new `src/validate.js` with `validate(values)` in it. Then make `src/try-validate.js` and try it with `node` | When everything's right it returns an empty object. For the number of people, nothing, 0, 1.5, 5 and "two" are all stopped |
| 3 | Put each message beside its box. It appears only after you've left the box, and goes when you put it right | Refresh the page after the change. There are no messages when it first opens. Skip the name, and only then does "Please write a name" appear beside it |
| 4 | If there's something wrong when you submit, the cursor jumps to the first one. When the server says the email's already signed up, that goes beside the email too | Refresh the page after the change and submit it empty, and the cursor's in the name. Fill in all three with `lin@example.com` as the email, and beside it it says "This email has already signed up" |

### Tutor notes and answer key (for the AI only)

**Step 1**

The basic version is "May" for the name, `may@example.com` for the email and 1 for the people. Each time, only change the boxes mentioned and fill in the rest from the basic version.

The five are: (a) a single space for the name, `a@b` for the email and nothing for the people, (b) 0 people, (c) `lin` for the email, (d) 5 people, (e) `lin@example.com` for the email, which has in fact already signed up.

Try them first, and note what the page says. (a), (b) and (e) all show "You're signed up". (c) and (d) only say "Something is wrong", and you can't tell which box.

If I'm stuck: does a space count as writing a name? What do you get when you compare nothing with 5? The `ok` the server sent back is `false`. Did the code look?

Ask before moving on: "Wrong number of people" or "Write a number from 1 to 4". Which is more use?

Listen for: The second. A good message says how to put it right, not only that it's wrong.

**Step 2**

Keep the rules apart and away from the page, and you can try a lot of cases quickly. It takes what was filled in and returns an object. Whichever box is wrong, that box is in it, and if nothing's wrong it's `{}`. What comes from a text box is all text, so turn the number of people into a number first, then see whether it's a whole one.

To try it, both files use `export` and `import`, with the full name `./validate.js` in the import. Open another terminal in `react-signup` and run `node src/try-validate.js`.

If I'm stuck: `trim()` the name first. For the email only check the rough shape, an `@` with a dot somewhere after it. For the people use `Number.isInteger`, then see whether it's from 1 to 4.

Ask before moving on: What's the harm in a very strict rule for emails?

Listen for: It'd keep real addresses out. Only stop what's plainly wrong. Whether it's real you find out by sending it an email.

**Step 3**

Ask me first when would be the best time to say it. Saying it's wrong while someone's typing is annoying, and waiting until everything's filled in is too late. The usual way is to speak once they leave the box (`onBlur`), and after that to update as they change it. The errors don't need storing. Work them out every time with `validate(values)`, and store only which boxes have been left.

If I'm stuck: add a state called `left`, and note the box down when they leave it. Show a message only if they've left it and there's something wrong. Put the message after the text box and give it an `id`, and put `aria-invalid` and `aria-describedby` on the text box.

Ask before moving on: Who are those two `aria-` attributes for?

Listen for: Screen readers. With them, when it reads this box it can say there's something wrong here and how to fix it. If you only turn the border red, people who can't see it and people who can't tell the colours apart don't know.

**Step 4**

First try pressing "Sign up" with everything empty. Where's the cursor? When it's submitted, treat all three boxes as left, then find the first one that's wrong and jump there with something like `event.currentTarget.elements.name.focus()`. Store what the server says is wrong separately and show it in the same place. As soon as that box is changed, clear it.

If I'm stuck: don't grey out the button because something's wrong. Let people press it, and tell them when they do. Put the form in a variable before the `await`, because afterwards `event.currentTarget` is gone. Look at `result.ok`, and if it isn't true, put the message where `result.field` says.

Ask before moving on: The page has checked everything. Why does the server have to check again?

Listen for: Someone can send things straight to the server without going through your page. The checks on the page are there to help people. The ones on the server are what guard the door.

Add that in real projects, once there are more boxes, people often use React Hook Form to look after the filling in and Zod to write the rules. What they save you is the handwork in these steps.

**Watch for**

Writing the rules as placeholder text, which disappears as soon as you type. Clearing everything that was filled in when submitting fails. Using only red to show a mistake, with no words.

### Quick check answers (for the AI only)

1. It says "You're signed up". It only stops numbers over 4, and 0 isn't over 4.
2. As soon as it's right, while they're still typing. Before they've left a box you keep quiet. After that, you keep up with every change.
3. Yes. Somebody can send a request without ever opening the page. And some things only the server knows, such as whether the email's been used.

### Explain it back

1. A designer wants the button to stay grey until everything's filled in. What do you say?
2. When should a form show an error message?

For the AI only: A grey button doesn't say what's still missing, and some people will be stuck. Let them press it, then jump to the first problem and say how to fix it. After the user leaves the field or tries to submit, not while they're still typing. Once it's shown, it should go away as soon as it's fixed.

### Next

Server data with TanStack Query
