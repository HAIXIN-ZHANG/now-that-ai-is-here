---
name: Respond to clicks and typing
line: Nobody’s clicked, and it’s already signed somebody up.
need: Writing components and functions
time: 30 min
out: A page that hears clicks, typing and submitting, and doesn’t reload when you submit
where: react-signup
checked: 2026-12-25
---
## Explanation

The electrician’s been to put in a doorbell. She joins up the wires, says that’s it, and you go outside and press. Ding-dong.

Next door had theirs done earlier, and it was wired wrong. Every time there’s a power cut, when the power comes back the bell rings by itself and frightens the dog. There’s nobody at the door at all.

Buttons in React quite often get wired like the one next door.

### What you hand over is how to ring

```jsx
export default function House() {
  function ring() {
    console.log('ding-dong');
  }

  return <button onClick={ring}>Doorbell</button>;
}
```

Save it as `src/Bell.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Bell.jsx`, open the Console and click. One “ding-dong”. Change it back when you’ve finished. If you’ve no project yet, just read. The start of the exercise builds it.

What’s after `onClick` is `ring`, a function, with no brackets. That’s the wire joined to the bell. It doesn’t ring now. It waits for somebody to press.

With brackets and without, you’re handing over two different things. Save this as `bell.mjs` and type `node bell.mjs` and you’ll see:

```js
const ring = () => 'ding-dong';
console.log(typeof ring);
console.log(typeof ring());
```

It prints:

```text
function
string
```

The first is the bell. The second is the sound, after it’s rung. When the page is drawn, whatever’s in the curly brackets gets worked out there and then, and it doesn’t wait for anyone to press. You can probably guess by now how next door’s was wired. Step 1 of the exercise has you wire one that way and then put it right.

### Whoever presses may not have a finger on it

The `<button>` tag knows a lot of manners by itself. Walk to it with Tab on the keyboard and press Enter, or press the space bar, and that counts as a press. `onClick` goes off all the same.

Change it to `<div onClick={ring}>` and the mouse can ring it, but the keyboard can’t even get near. So for anything that can be clicked, start with `<button>`, and for going to another page, `<a>`. If you don’t like how it looks, change that with CSS and leave the tag alone.

### The bell’s rung, and you’d like to know more

When React calls your function, it hands in something that says what just happened. People usually call it `event`:

```jsx
export default function Note() {
  function heard(event) {
    console.log(event.type, event.target.value);
  }

  return <input onChange={heard} onBlur={heard} />;
}
```

Type an `h`, then an `i`, then click somewhere else, and the Console has:

```text
change h
change hi
blur hi
```

`event.type` is which sort of thing happened, and `event.target` is which element. `change` comes once for every letter. `blur` means the cursor has left. Save this one as `Heard.jsx` and run it the same way.

If you’ve written plain JavaScript before, there’s one habit to change. There, `change` doesn’t come until the cursor leaves. React’s `onChange` doesn’t wait.

The common ones all start with `on` and a capital: `onClick`, `onChange`, `onSubmit`, `onKeyDown`.

### You can put a doorbell on somebody else’s house

A component of your own can take a function as well. The name’s up to you, though people still start it with `on`:

```jsx
function Doorbell({ name, onRing }) {
  return <button onClick={onRing}>{name}</button>;
}

export default function House() {
  return (
    <main>
      <Doorbell
        name="Front door"
        onRing={() => console.log('go and answer it')}
      />
      <Doorbell
        name="Back door"
        onRing={() => console.log('the groceries are here')}
      />
    </main>
  );
}
```

`Doorbell` only does the ringing. What happens after that is up to whoever put it in. It’s the same bell at the front and at the back, with two different answers. Save it as `Doorbell.jsx` if you’d like to try.

The browser only listens to real tags. `onRing` is a name you made up, so inside the component it has to be joined to the `onClick` of a `<button>`. Only then does the wire go all the way.

### You press and it doesn’t ring, or it rings and you haven’t pressed

| What you see | Most likely |
|---|---|
| It rings as soon as the page opens | There’s an extra pair of brackets after the name. |
| ``Expected `onClick` listener to be a function`` | The same trouble. What came back after ringing was a piece of text, and nobody can press that. |
| ``Invalid event handler property `onclick` `` | The letter in the middle has to be a capital: `onClick`. |
| You wrote `onClick` on your own component and nothing happens | It isn’t joined up inside. See whether the component puts that prop on the real button. |
| You click a button inside and the layer outside reacts too | A click travels outwards. There’s a step in the exercise just for how to stop it. |

## Topic · Respond to clicks and typing

### Before we start

1. In plain JavaScript, how do you make a button do something when it's clicked?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this:

```jsx
function signUp(name) {
  console.log('Signed up:', name);
}

export default function App() {
  return (
    <main>
      <section onClick={() => console.log('Open the course details')}>
        <h2>English</h2>
        <button>Sign up for English</button>
      </section>
      <form>
        <input name="person" placeholder="Name" />
        <button>Submit</button>
      </form>
    </main>
  );
}
```

### Quick checks

1. (Step 1) The function needs to know which course, so you write `onClick={remove(course.id)}`. What happens, and what should it say?
2. (Step 2) You want to tidy up the spaces once they've finished typing. Is that `onChange` or `onBlur`, and how do you get the words?
3. (Step 3) You click a button in a form. Why does the whole page reload?

### Goals

- Give a button a function without running it early.
- Stop a form from reloading the page, and stop a click from travelling outwards.

### Leave out

Making the page change as well, which is the next topic. The details of keyboards and touch screens.

### References

<https://react.dev/learn/responding-to-events>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | First write `onClick={signUp('English')}`, refresh the page and look at the Console. Then put it right | You can say why it printed before you clicked. Once it's right, nothing prints until you click, and one click prints two lines, "Signed up: English" and "Open the course details". Leave the second one for Step 2 |
| 2 | Click "Sign up for English" once and see what else it prints. Make it only sign up, without opening the details | Clicking the button gives only the "Signed up" line. Clicking elsewhere on the card still gives "Open the course details" |
| 3 | Print what's in the box now, every time a letter is typed | Type "Lin" and the last line printed is "Lin" |
| 4 | Click "Submit" and watch the address bar and the page. Then stop the reload | You've seen the page reload and `?person=` appear on the end of the address. Afterwards it doesn't reload, and prints "Submitted" |

### Tutor notes and answer key (for the AI only)

**Step 1**

`onClick` wants a function, and calls it when there's a click. With brackets after it, it means run this right now and give `onClick` the result. To pass an argument, wrap it: `onClick={() => signUp('English')}`.

If I'm stuck: when the page is drawn, does what's in the curly brackets get worked out? How do you hand over "do this" without doing it now? Add `() =>`.

Ask before moving on: Does a function with no arguments need wrapping too?

Listen for: No, just write its name.

**Step 2**

Have me click once first and count the lines. A click travels from the inside out. The button gets it, and so does the `section` around it. The handler can take an `event`, and once you call `event.stopPropagation()` it goes no further.

If I'm stuck: who printed "Open the course details"? Take the `event` in the arrow function. Stop it first, then sign up.

Ask before moving on: The whole card can be clicked and there's a button in it as well. What other trouble does that bring?

Listen for: Someone who only uses the keyboard can't get to the `section`. It's better to make the course name itself a link or a button.

**Step 3**

The text box tells you every time it changes. Use `onChange`, and the text is in `event.target.value`.

If I'm stuck: `onChange={(event) => …}`. `event.target` is this box. It's normal to get a line for every letter on the way.

Ask before moving on: What type is it? And if you typed a number?

Listen for: Text, both times. To do sums with it, turn it into a number first.

**Step 4**

When a form's submitted, the browser opens an address again with what's in the form on the end. It's been the rule for decades. Listen to the form's `onSubmit` and not the button's `onClick`, so that pressing Enter works too. The first thing inside is `event.preventDefault()`.

If I'm stuck: it goes on the `<form>`. Stop it first, then print. Try again with Enter.

Ask before moving on: There's a "Clear" button in the form, and clicking it submits as well. Why?

Listen for: A button in a form submits unless you say otherwise. Write `type="button"` and it won't.

**Watch for**

Writing `onclick`, all in small letters. Mixing up `stopPropagation` and `preventDefault`. One stops it travelling outwards, the other stops what the browser would normally do. Adding `stopPropagation` everywhere, so later, when something outside really does need to know about a click, it never hears.

### Quick check answers (for the AI only)

1. It runs while the page is being drawn, before anyone clicks. Wrap it in a function: `onClick={() => remove(course.id)}`.
2. `onBlur`, because it only comes when the cursor leaves. The words are in `event.target.value`, the same as in `onChange`.
3. The button submits the form, and the browser's habit is to load a page again when that happens. `event.preventDefault()` in `onSubmit` stops it.

### Explain it back

1. A friend says, "My button runs by itself as soon as the page opens." Where do you look first?
2. What's the difference between preventDefault and stopPropagation?

For the AI only: In the curly brackets of `onClick`, whether there are round brackets after the function's name. preventDefault stops what the browser would normally do, like reloading on submit. stopPropagation stops the event from reaching parent elements.

### Next

useState: a component's memory
