---
name: Your first component
line: Three identical course cards, written once.
need: Writing a JavaScript function, and running commands in the terminal
time: 30 min
out: A course card you write once and use three times
where: react-signup
checked: 2026-12-25
---
## Explanation

The water’s going off in the building. The caretaker writes a notice, makes twelve copies and puts one up on every floor. Then he sees he’s got the day wrong. It’s Thursday, not Wednesday.

Up he goes again with a red pen. On the seventh floor it’s behind the fire hose, and he misses it. So on Wednesday the seventh floor fills two buckets, and on Thursday morning they stand looking at the tap.

Plenty of web pages get their twelve notices the same way. Write some HTML, copy, paste, paste again.

### Write one, put up as many as you like

React goes about it another way. You write the notice once and give it a name. Wherever you want one, you write the name:

```jsx
function Notice() {
  return (
    <section>
      <h2>No water</h2>
      <p>Thursday, 9 am to 11 am</p>
    </section>
  );
}

export default function Building() {
  return (
    <main>
      <h1>Block C</h1>
      <Notice />
      <Notice />
    </main>
  );
}
```

`Notice` is an ordinary JavaScript function, except that it doesn’t hand back a number or some text. It hands back a piece of the page. A function like that is called a component.

`Building` is one too. What it hands back has a heading in it and two places that say “put a `Notice` here”. Components can have components inside them, and that’s how a whole page gets built.

And if the day changes again? Change that one line and both of them change, the one behind the fire hose included.

Just read this one for now. The exercise takes you through setting up the project. When you’ve got it and want to see this run, save it in `src` as `Notice.jsx`, change `./App.jsx` in `main.jsx` to `./Notice.jsx`, and change it back when you’ve finished.

### What reaches the page is still ordinary tags

Look with the browser’s Inspect and you won’t find a tag called `Notice`:

```html
<main>
  <h1>Block C</h1>
  <section>
    <h2>No water</h2>
    <p>Thursday, 9 am to 11 am</p>
  </section>
  <section>
    <h2>No water</h2>
    <p>Thursday, 9 am to 11 am</p>
  </section>
</main>
```

The browser never hears about `Notice`. When React sees `<Notice />` it calls that function and puts what it hands back in that spot. By the time it’s finished, only tags the browser knows are left.

So the two sorts of name have to be easy to tell apart. `section` and `h2` belong to the browser and start with a small letter. Yours start with a capital. What happens if you write `notice` and not `Notice`? You’ll see for yourself in the exercise, which works better than remembering this sentence.

There’s one more thing that takes getting used to. You wrote the function, and you’re not the one who calls it. There’s no `Notice()` in the code, only `<Notice />`. When it’s called, and how many times, is React’s business.

### The bracket after return

There’s a round bracket after every `return`, and it looks as if it’s there to be neat. Take it away, start a new line and see. This is plain JavaScript. Save it as `notice.mjs` and type `node notice.mjs`:

```js
function notice() {
  return
  'No water';
}
console.log(notice());
```

It prints:

```text
undefined
```

JavaScript has a kind habit. It sees nothing after `return` on that line and puts a semicolon in for you. The function comes back with empty hands, and nobody ever reads the “No water” underneath.

The bracket tells it you haven’t finished, keep reading. Components usually run to several lines, so you nearly always write one.

### You put it up and it isn’t there

If that part of the page is empty and there’s nothing red in the Console, look at the `return` line first. If there’s a line break straight after it and no bracket, JavaScript thinks you’d finished, and the component comes back with nothing.

If there is something red, it’s usually quite specific. `Notice is not defined` means it can’t find that name. It’s misspelled, or it’s in another file and hasn’t been imported. `Functions are not valid as a React child` means you wrote `{Notice}` and handed over the function itself. Write `<Notice />`.

If it’s neither, and you’ve changed the words and the page won’t budge, look down. Is the file saved? Is `npm run dev` still running in the terminal? People who’ve done this for years forget those two as well.

## Topic · Your first component

### Before we start

1. When you've written web pages, have you ever copied the same HTML several times? How did you change it later?

### Starting code

This is a new project. It's separate from `course-signup`, where the sign-up page is built. They live in two folders and don't affect each other. Type `pwd` first, and if you're still inside `course-signup`, come out with `cd ..`. Then type `node -v`. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then run this and open `react-signup` in VS Code. All the later React topics carry on using it:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

Replace the whole of `src/App.jsx` with this. If you're doing this topic again and there's something in it you want to keep, first open another terminal in VS Code, type `ls src` to see which names are taken, and copy it to one that isn't, for example `cp src/App.jsx src/App-1.jsx`:

```jsx
export default function App() {
  return (
    <main>
      <h1>Course sign-up</h1>
      <section>
        <h2>English</h2>
        <p>Places left: 3</p>
      </section>
      <section>
        <h2>English</h2>
        <p>Places left: 3</p>
      </section>
      <section>
        <h2>English</h2>
        <p>Places left: 3</p>
      </section>
    </main>
  );
}
```

### Quick checks

1. (Step 1) Which file does drawing the page start from?
2. (Step 2) The function's called `CourseCard`, and you write `<courseCard />`. What does React take it for?
3. (Step 3) A component is in another file. Which two words do you need before you can use it?

### Goals

- Say that a component is just a function that returns a piece of the page.
- Take something repeated, make it a component and put it in a file of its own.

### Leave out

Cards that show different courses, which comes in a later topic. Class components and server components.

### References

<https://react.dev/learn/your-first-component>
<https://react.dev/learn/importing-and-exporting-components>
<https://vite.dev/guide/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open `index.html`, `src/main.jsx` and `src/App.jsx` and say how they join up. Then change the main heading and look at the page | You can say which element `App` is drawn into, and the page changed |
| 2 | Turn one card into a `CourseCard` component and use it three times. Then start its name with a small letter and see what happens | The page still has three cards and the code has one. You've seen the cards disappear with the small letter, and changed it back |
| 3 | Move `CourseCard` to `src/CourseCard.jsx` and import it in `App.jsx` | The page hasn't changed. Change one word and all three cards change |

### Tutor notes and answer key (for the AI only)

**Step 1**

A React page is put together from components. A component is a function that returns a piece of the page. `index.html` has an empty `<div id="root">`. `main.jsx` finds it and draws `App` into it.

If I'm stuck: look for `root` in `index.html`. Look for `getElementById` in `main.jsx`. What does it draw after that?

Ask before moving on: Right-click and view the page source. Why can't you find "Course sign-up"?

Listen for: The page that was sent has only an empty `root`. The content is drawn once the JavaScript has run.

**Step 2**

Once a component's written, you use it like a tag you've invented yourself. Write `function CourseCard() { return ( … ); }` and use it as `<CourseCard />`. The first letter of the name has to be a capital. With a small letter it's taken for an ordinary HTML tag.

If I'm stuck: the function goes outside `App`. Cut one `section` and paste it into the `return`. With the small letter, look for `incorrect casing` in the Console.

Ask before moving on: Why not write `CourseCard` inside `App`?

Listen for: Then every time `App` runs it makes a brand-new `CourseCard`, and strange things go wrong later. Components go at the outermost level.

**Step 3**

Let me try first. It's the usual `export` and `import`. When a file has one main component, use `export default`. The import needs the right relative path.

If I'm stuck: in the new file, write `export default function CourseCard()`. The import goes at the very top. The path is `'./CourseCard.jsx'`.

Ask before moving on: When is something worth making into a new component?

Listen for: When the same piece turns up several times, or one has grown until you can't see what it does. Smaller isn't always better.

**Watch for**

A line break straight after `return` with no bracket, so nothing's returned. Calling it as `CourseCard()`. Write `<CourseCard />` and let React call it. Changing a file, not saving it, and thinking it made no difference.

### Quick check answers (for the AI only)

1. `src/main.jsx`. It draws `App` into the element whose id is `root`.
2. One of the browser's own tags, because it starts with a small letter. There isn't one by that name, so your card doesn't appear.
3. `export` in the file it's written in, and `import` in the one that uses it.

### Explain it back

1. A friend who knows HTML asks, "How's a component different from copying and pasting some HTML?" What do you say?
2. What is a React component?

For the AI only: Copying gives you three, to be changed three times, and if you miss one they no longer match. There's only one component however often you use it, and one change changes them all. It's a JavaScript function that returns a piece of UI. You write it once and use it like a tag.

### Next

The rules of JSX
