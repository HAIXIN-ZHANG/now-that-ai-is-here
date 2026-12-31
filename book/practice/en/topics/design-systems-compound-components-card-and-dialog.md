---
name: Compound components: Card and Dialog
line: That’s the eighth prop, and there’s still no room on the card for a second button.
need: Using children, useRef and context
time: 45 min
out: A set of Card pieces you can put together freely, and a Dialog that tells you when you’ve put it together wrong
where: react-signup
checked: 2026-12-26
---
## Explanation

You’ve bought a photo album. Four slots to a page, all of them sideways.

The photo you like best was taken upright.

### The one that won’t go in

A lot of components start out as that sort of album. The slots are made already, and all you do is push things in:

```jsx
<AlbumPage
  photo="beach.jpg"
  caption="The beach"
  showDate
  date="January"
/>
```

It’s quick to use, until the day you want two photos with a leaf stuck between them.

So you go to whoever makes the album, and they add a `secondPhoto`. A couple of days later there’s a `leaf`, and a `leafPosition`. By the fifteenth, the person who makes it can’t remember either what happens when you use `leaf` and `showDate` together.

There’s another sort of album. The pages are blank, and it comes with a packet of photo corners and some little strips to write on. As many photos as you like, sideways or upright, it’s all fine:

```jsx
<AlbumPage>
  <Photo src="beach.jpg" />
  <Leaf />
  <Photo src="nan.jpg" tall />
  <Caption>The beach, January</Caption>
</AlbumPage>
```

Whoever makes the album only looks after how big the page is and how wide a margin to leave. What goes in it, and where, is up to the person sticking the photos in. A few small pieces that make one thing when you put them together are called compound components. These two bits of code are only there to compare. There’s no need to run them.

### You’ve used them all along

HTML has some. Make a new empty folder, save this as `album.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Album</title>
<details>
  <summary>The beach, January</summary>
  <p>It was so windy the hat blew off.</p>
  <p>We found it later, behind the rocks.</p>
</details>
<hr>
<summary>The mountains, July</summary>
<p>It rained the whole time.</p>
</html>
```

`<details>` and `<summary>` are a pair. Click “The beach” and the words below come out. Click again and they go back in. How many paragraphs you put in there, and whether there’s a picture, is none of its business.

You never wrote a line saying “when `summary` is clicked, open `details`”. They know by themselves.

The `<summary>` under the line has no `<details>` round it. Click it and nothing happens, and nobody tells you there’s a layer missing.

### How they get to talk to each other

If you make a pair like that yourself in React, they need to know about each other too. You can hardly ask the person with the photos to do the wiring.

The way to do it is that the outer one holds something, and the ones inside can reach out and get it, however many layers down they are. That’s context. If the album’s pages are black, the photo corners know by themselves that they should be white, and you don’t have to tell them again for every photo.

```jsx
const AlbumContext = createContext(null);

function AlbumPage({ paper = 'white', children }) {
  return (
    <AlbumContext value={{ paper }}>
      <section className={'page page-' + paper}>{children}</section>
    </AlbumContext>
  );
}

function Caption({ children }) {
  const { paper } = useContext(AlbumContext);
  const ink = paper === 'black' ? 'white' : 'black';
  return <p style={{ color: ink }}>{children}</p>;
}
```

The short way of writing it, `<AlbumContext value=…>`, only came in with React 19. Before that you had to write `<AlbumContext.Provider value=…>`.

### A photo corner on the floor

Take `Caption` out by itself, not inside an `AlbumPage`, and it reaches out and finds nothing there. What comes back is `null`. Then it goes to get `paper` from that, and over it falls. There’s a line in the Console, `Cannot destructure property 'paper'`, ending in `as it is null`.

That’s better than the `<summary>` just now. At least it made a noise. But what it says is `null`, and not that an `AlbumPage` is missing. Getting it to say so in plain words is the last step of the exercise.

### Blank pages have their troubles too

Give people blank pages and somebody will stick a photo in upside down, write in the margin and fill every last corner. No two pages are the same, and it’s tiring to leaf through.

So whoever makes this sort of album often sticks a sample on the first page: photo at the top, words underneath. If you’d rather not think about it, you copy that.

Not everything should be made as blank pages either. The little wallet for a passport photo only ever holds one, and it’s always upright. A slot’s best for that. Bring out the blank pages when what goes inside is different every time.

## Topic · Compound components: Card and Dialog

### Before we start

1. Building blocks, or a model that's already been put together. What's good about each?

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

Look at `src/App.jsx` and `src/ui.css` first. The second may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Then open `src/main.jsx` and delete the line `import './index.css'`. If it's already gone, there's nothing to do. Those are the styles that came with the project, and if they stay they'll get mixed in. Then write the files below, making any that aren't there yet.

`src/App.jsx`:

```jsx
import './ui.css';

function Card({ title, subtitle, badge, text, showButton, buttonText, onButtonClick }) {
  return (
    <section className="card">
      <h2>{title} {badge && <span className="badge">{badge}</span>}</h2>
      {subtitle && <p>{subtitle}</p>}
      {text && <p>{text}</p>}
      {showButton && <button onClick={onButtonClick}>{buttonText}</button>}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>My sign-ups</h1>
      <Card title="English" badge="Tomorrow" subtitle="Saturday 10:00" showButton buttonText="Cancel my place"
        onButtonClick={() => console.log('Wants to cancel English')} />
      <Card title="Before you come" text="Bring the textbook and the workbook. Be there ten minutes early." />
    </main>
  );
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.card { margin-bottom: 16px; padding: 16px; border: 1px solid #75828e; border-radius: 8px; }
.card h2 { margin: 0 0 8px; font-size: 1.25rem; }
.card-footer { display: flex; gap: 8px; margin-top: 16px; }
.badge { padding: 2px 8px; border-radius: 8px; background: #eaf1f8; font-size: 0.875rem; }
dialog { padding: 24px; border: 1px solid #75828e; border-radius: 8px; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
```

### Quick checks

1. (Step 1) A card takes `title`, `button` and `secondButton`. Now somebody wants a link between the two buttons. What do you change so that nobody has to ask next time?
2. (Step 3) There are two dialogs on the page, each with a button that opens it. How does a button know which one is its own?
3. (Step 4) You put `DialogClose` outside `Dialog`. What should happen?

### Goals

- Take a component with a lot of props and split it into a few pieces that go together.
- Have the pieces work together through context, and say clearly when they've been put together wrong.

### Leave out

Writing a dialog from scratch without `<dialog>`, animation, and complicated menus.

### References

<https://react.dev/learn/passing-data-deeply-with-context>
<https://react.dev/reference/react/useId>
<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a "Change time" to the English card and turn "Before you come" into a list. See how many places in the old `Card` have to change | You can say that every new request means changing `Card` itself once more |
| 2 | Split it into `Card`, `CardTitle` and `CardFooter`, and write the two cards again | Both cards have room for the new content. All three components only look after the frame and the positions |
| 3 | Make the `Dialog` set with `<dialog>` and context, so that "Cancel my place" asks first | Open it with the keyboard and the focus is in the dialog. Esc closes it and the focus goes back to "Cancel my place" |
| 4 | Try putting `DialogClose` outside `Dialog`, and have it give an error that makes sense | The red text in the Console says where it belongs. Once it's back, everything's normal |

### Tutor notes and answer key (for the AI only)

**Step 1**

Add it the old way first and get a feel for the trouble. You don't really have to finish. The old `Card` has decided for you what goes inside: one button at most, and the text can only be one paragraph. Every new kind of content needs another prop.

If I'm stuck: which props would you add for the second button? You want a list in the text. Is `text` enough? Count how many props there are now, and how many after adding them.

Ask before moving on: What happens if only one of `showButton` and `buttonText` is passed?

Listen for: With only `showButton` you get a button with no words. With only `buttonText` nothing comes out. Neither gives an error.

**Step 2**

Go at it from the other direction. `Card` only gives the frame and a few positions, and whoever uses it puts in the content. They're called compound components: a few small pieces, not much use by themselves, that are one thing when put together. Every piece takes `children`.

If I'm stuck: make a new `src/Card.jsx`, write all three and `export` them. `CardFooter` uses `card-footer` from `ui.css`, and the title just uses `h2`. The "Tomorrow" badge doesn't need a new component. Put it inside `CardTitle`.

Ask before moving on: Now it's in pieces, somebody writes the `CardFooter` right at the top. What do you do?

Listen for: That's the price of freedom. Put the usual arrangement in the guidance for people to copy. Only where it really mustn't be muddled do you take it back and let the component look after it.

**Step 3**

A dialog is a few pieces too: the button that opens it, the content, the title, the button that closes it. They all have to know which `<dialog>` it is. `Dialog` draws nothing itself. It only passes two things down through context: a `ref` pointing at the `<dialog>`, and an ID made by `useId()` for the title and `aria-labelledby`, so a screen reader can say which dialog's been opened. Whoever uses it doesn't have to deal with either.

If I'm stuck: `const DialogContext = createContext(null);`, and in `Dialog`, `return <DialogContext value={{ ref, titleId }}>{children}</DialogContext>;`. When `DialogTrigger` is clicked, `ref.current.showModal()`. When `DialogClose` is clicked, `ref.current.close()`, then call the `onClick?.()` that was passed in. `DialogContent` is `<dialog ref={ref} aria-labelledby={titleId}>`. Put "Keep my place" first, so the focus lands on it.

Ask before moving on: Why use `useId()` for the ID and not just write `id="title"`?

Listen for: With two dialogs on a page there'd be two of `title`, and a screen reader might read out the other one's.

If I've forgotten `<dialog>`, remind me that `showModal()` puts the focus inside, gives it back on closing, and lets Esc close it. The browser does all that.

**Step 4**

If it can be put together freely, somebody's bound to put it together wrong. See what that looks like first. Outside a `Dialog`, what `useContext` gets is `null`, and the error says it can't take ref from null. You can't tell from that what went wrong. Check in one place first, then say it in plain words.

If I'm stuck: write a `useDialog()` with the `useContext` inside, and if it's `null`, `throw new Error('… has to be inside <Dialog>')`. Change all the pieces to use it. Put `DialogClose` back when you've seen it.

Ask before moving on: Throwing an error turns the whole page white. Isn't that too harsh?

Listen for: It's a mistake made while writing code, and you see it as soon as you've written it, so it never reaches a user. It's when nothing happens, without a word, that it slips through.

**Watch for**

`Dialog` drawing a `div` of its own and upsetting the row at the bottom of the card. It only has to provide the context. Writing the `ref` as an ordinary variable, which is lost every time it's worked out again. Splitting everything, so that a little piece used on a single page becomes five components.

### Quick check answers (for the AI only)

1. Let people put what they like inside, with `children`. Then what goes in, and in which order, is up to them.
2. It asks the `Dialog` it's inside, through context. Each `Dialog` hands its own `ref` to the pieces in it.
3. An error straight away, saying that it belongs inside a `Dialog`. A button that quietly does nothing takes much longer to find.

### Explain it back

1. Which components are worth splitting into pieces, and which are better left as one?
2. What is a compound component?

For the AI only: If what's inside is different every time, split it. If the inside's fixed and there are only a few choices, leave it as one, like a button. It's a set of small components that work together, like Dialog, DialogTrigger and DialogContent. They share state through context, so the caller just arranges them.

### Next

Document components in Storybook
