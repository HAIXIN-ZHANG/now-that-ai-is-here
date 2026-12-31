---
name: The rules of JSX
line: It looks just like HTML. Paste HTML in and it all goes red.
need: Writing a React component
time: 25 min
out: A piece of HTML turned into JSX, with no warnings in the Console
where: react-signup
checked: 2026-12-25
---
## Explanation

The man at the shoe repair kiosk understands half a sentence. You put the boots on his counter and say “the back bit”, and he knows you mean the heels.

The ticket machine at the station isn’t like that. Leave out one thing and it stays on that screen until you’ve done it again.

HTML in a browser gets the man at the kiosk. JSX has to get past the ticket machine.

### The man fills in the rest

This HTML is missing two closing tags. Save it as `shoes.html`, open it in a browser, and the list is perfectly fine:

```html
<ul>
  <li>New heels
  <li>Laces
</ul>
```

The browser worked out what you meant, put in the `</li>`s and didn’t mention it.

Put the same lines in React and you get no page at all. It isn’t that React’s bad-tempered. JSX goes by a different road.

### It’s really JavaScript

Write a line like this:

```jsx
const work = <li className="soft">Laces</li>;
```

Before it gets to the browser, a tool translates it into something roughly like this:

```js not-run
const work = jsx('li', {
  className: 'soft',
  children: 'Laces',
});
```

The tag’s gone, and there’s a function call in its place. The tag name is the first thing, and the attributes and the contents have been gathered into an object.

Once you’ve seen that, you don’t have to learn the rules of JSX by heart. They all grow out of this:

- **Every tag gets closed.** A function’s bracket has to have its other half. If there’s nothing inside, it closes itself: `<img />`.
- **Attributes are names in an object.** When a name is made of several words they’re run together, and the later ones start with a capital, like `tabIndex`. A few old HTML names clash with JavaScript’s own words, so those have to change too.
- **An attribute’s value can be anything.** It doesn’t have to be text. `style`, as it happens, won’t take text at all. You’ll meet it in the exercise.

### One thing at a time

`work` is a variable, and it holds one thing. `return` is the same, and hands over one thing at a time. But sometimes you’ve got two, and neither belongs inside the other.

Take a row in a price list, where you need to hand over two cells. Wrap a `<div>` round them without thinking and the page looks all right, but the Console says you can’t have a `<div>` in a table row. This is when you use a pair of empty tags:

```jsx
function HeelCells() {
  return (
    <>
      <td>New heels</td>
      <td>$25</td>
    </>
  );
}

export default function PriceList() {
  return (
    <table>
      <tbody>
        <tr><HeelCells /></tr>
      </tbody>
    </table>
  );
}
```

`<>` and `</>` are like a rubber band that holds two things together so you can hand them over as one. By the time they’re on the page the band’s gone, and the `<tr>` has two `<td>`s in it and nothing else. Its name is Fragment.

To see it run, save it in `src` in `react-signup` as `Shoes.jsx`, change `./App.jsx` in `main.jsx` to `./Shoes.jsx`, and change it back afterwards. If you haven’t got that project yet, the start of the exercise sets it up.

### The red text often points past the mistake

The ticket machine doesn’t say which button you got wrong. It waits until the last step and tells you there’ll be no ticket. The tool that translates JSX is similar. If a tag isn’t closed it reads on and on until it can’t make sense of anything, and it points at the line where it gave up.

So if that line looks fine, go up from there and find the nearest thing that isn’t closed. Save after each fix. The errors behind it often go at the same time.

They aren’t all as fierce as that. If the grammar doesn’t work, the whole file can’t be translated and red text covers the page. A wrong name is only a warning. The page comes up anyway, and there’s a message in the Console that even tells you what to write:

```text
Invalid DOM property `tabindex`. Did you mean `tabIndex`?
```

So glance at the Console, even when the page looks fine.

### When you’re moving HTML in

| In HTML | In JSX |
|---|---|
| `<img src="heel.png">` | `<img src="heel.png" />` |
| `tabindex`, `colspan`, `readonly` | `tabIndex`, `colSpan`, `readOnly` |
| `onclick="…"` | `onClick={…}`, with a function in it, not text |
| `<!-- no gumboots for now -->` | `{/* no gumboots for now */}` |
| `aria-label`, `data-size` | No change, the hyphen stays |

## Topic · The rules of JSX

### Before we start

1. Have you pasted HTML into React and got an error? Do you remember what it said?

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

Look at `src/App.jsx` first. If there's anything of yours in it you want to keep, make a copy. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/App.jsx src/App-1.jsx`. Then replace the whole of `src/App.jsx` with this. The HTML in it was copied from an old page and will give errors. Don't fix it yet:

```jsx
export default function App() {
  return (
    <h1>Course sign-up</h1>
    <form class="signup">
      <label for="name">Name</label>
      <input id="name" type="text" maxlength="20">
      <p style="color: teal; font-weight: bold">Places left: 3<br>First come, first served</p>
    </form>
  );
}
```

### Quick checks

1. (Step 1) Can you write `const cells = <td>Laces</td><td>$4</td>;`?
2. (Step 2) What goes after the equals sign of `style` in JSX?
3. (Step 3) What do `class` and `for` become in JSX?

### Goals

- Turn a piece of HTML into JSX that works.
- See a JSX error and say which rule it is.

### Leave out

What you can write in curly brackets, which is the next topic. The different ways to write CSS.

### References

<https://react.dev/learn/writing-markup-with-jsx>
<https://react.dev/reference/react-dom/components/common>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Follow the errors until the red ones are gone: wrap it first, then close the tags | You can say two of the rules. There's no red error on the screen, but the page is empty |
| 2 | Look at what the Console says about `style` and put it right | The page is there, with the words teal and bold |
| 3 | Look at the three warnings left in the Console and fix them one by one | Those warnings are gone. Click the word "Name" and the cursor jumps into the box |

### Tutor notes and answer key (for the AI only)

**Step 1**

JSX looks like HTML but it's a way of writing JavaScript. It's translated into function calls first, which is why it's stricter. You can only return one thing, so things side by side have to be wrapped. If you don't want an extra `div`, use `<>…</>`. Every tag is closed: `<input>` becomes `<input />` and `<br>` becomes `<br />`.

If I'm stuck: the first error has `Adjacent` in it, meaning next to each other. Once it's wrapped, three errors turn up, and there's nothing wrong with the line that the first one, `Unexpected token`, points to. Look for the ones that say `closing tag for`, starting with the earlier one. Which tag isn't closed? Two tags have a beginning and no end.

Ask before moving on: Why can't a function return two tags at once?

Listen for: A tag is translated into a value, and a function returns one value at a time. You can't write `return 1 2` either.

**Step 2**

There's no red error and the page is empty, so look in the Console. In HTML `style` is a string. In JSX it wants an object: `style={{ color: 'teal', fontWeight: 'bold' }}`. The outer brackets mean "JavaScript here", the inner ones are the object.

If I'm stuck: the error says it expected a mapping, not a string. In a name with a hyphen, drop the hyphen and give the second word a capital. Separate with commas, not semicolons.

Ask before moving on: Why did one wrong `style` empty the whole page?

Listen for: Something went wrong while drawing and nobody caught it, so React took the whole page away. How to catch it comes later, in Error boundaries.

**Step 3**

A warning doesn't stop you, but it means something's written wrong. React usually tells you what to write. `class` becomes `className` and `for` becomes `htmlFor`, because those two are JavaScript's own words. Attributes made of several words use capitals: `maxLength`. The ones that start with `aria-` and `data-` keep their hyphens.

If I'm stuck: read the word after `Did you mean`. Fix one place per message, save and look again. Click "Name" and see whether `htmlFor` works.

Ask before moving on: Next time there's a lot of HTML to move, will you change it by hand, one place at a time?

Listen for: You can use the editor or a converter, or ask an AI. Afterwards you look through the Console yourself.

**Watch for**

Wrapping everything in `<div>`s, so the page has lots of layers it doesn't need. Use `<>`. Writing `style={color: 'teal'}` with one pair of brackets missing. Looking only at the page and never at the Console, while the warnings pile up.

### Quick check answers (for the AI only)

1. No. A variable holds one thing, just as `return` hands over one. Wrap the two in `<>` and `</>`.
2. A JavaScript object, so there are two pairs of brackets: `style={{ color: 'green' }}`.
3. `className` and `htmlFor`. `class` and `for` are already words in JavaScript.

### Explain it back

1. Where is JSX stricter than HTML?
2. Why do we write className instead of class in JSX?

For the AI only: One outermost thing to return, every tag closed, attribute names with capitals in the middle, and an object for `style`. JSX is JavaScript, and class is already a reserved word there. So React uses className.

### Next

JavaScript inside JSX
