---
name: Children and composition
line: The same frame, with something completely different inside.
need: Using props
time: 25 min
out: A frame component that can hold anything
where: react-signup
checked: 2026-12-25
---
## Explanation

“What’s in it?”

“Just wrap it, please.”

It’s the week before Christmas, at the gift-wrapping table in the shopping centre. The girl behind it doesn’t open boxes and doesn’t pry. Socks, a mug, whatever slides across, she folds paper round it, ties a ribbon and slides it back. She has one question. What colour ribbon?

### A box with an opening

```jsx
function Wrap({ ribbon, children }) {
  return (
    <section style={{ border: `4px solid ${ribbon}` }}>
      {children}
    </section>
  );
}

export default function GiftDesk() {
  return (
    <main>
      <Wrap ribbon="teal">
        <p>A pair of woolly socks</p>
      </Wrap>
      <Wrap ribbon="orange">
        <p>A mug</p>
        <p>Fragile, this way up</p>
      </Wrap>
    </main>
  );
}
```

The page has two frames, one teal and one orange, each with its own things in it. To see it, save it as `src/Wrap.jsx` in `react-signup`, change `./App.jsx` in `main.jsx` to `./Wrap.jsx`, and change it back afterwards. If there’s no project yet, the start of the exercise has it.

Until now, when you used a component of your own you wrote `<Song />` and it closed itself. This one has a beginning and an end, and room for things in the middle. Whatever’s in the middle, one thing or several, React hands to `Wrap` under a name that’s always the same, `children`.

`children` is a prop as well. It just isn’t written on the tag, it’s written between the tags. Wherever `Wrap` puts it, that’s where it turns up.

### What’s in the box is none of the box’s business

There’s no “socks” in the code for `Wrap`, and no “mug”. It doesn’t know what it’s wrapping, so nobody has to change it once for socks and again for mugs.

Whoever wrote those things is in charge of them. If `GiftDesk` has a variable, the part in the middle can use it directly, without giving it to `Wrap` first:

```jsx
export default function GiftDesk() {
  const wish = 'no more cold feet';

  return (
    <Wrap ribbon="teal">
      <p>A pair of woolly socks, {wish}</p>
    </Wrap>
  );
}
```

Put these lines in place of the old `GiftDesk` and the frame says “A pair of woolly socks, no more cold feet”. `wish` never went across the wrapping table at all.

That’s going to be useful. Say the outer layer has some data, the innermost one needs it, and there are three frames in between that only look after appearances. Written this way, none of the three has to pass the message on.

### A box in a box

Put one inside the other:

```jsx
export default function GiftDesk() {
  return (
    <Wrap ribbon="orange">
      <Wrap ribbon="teal">
        <p>There's another one in here</p>
      </Wrap>
    </Wrap>
  );
}
```

Small components inside other components, building up to something big, is called composition. Pop-ups, cards, sections with a heading, two-column layouts are all the same sort of thing. The look is fixed and the inside is empty.

When you write a frame like that, hold back and don’t ask. If the wrapping table starts saying “Is it socks? Would you like the toes to show?”, there’ll be nothing it can do for the next person, who’s holding a vase.

What if you want to tuck a card under the ribbon as well? The middle is only one place, and the card goes in another. The answer’s close by, and you’ve already used half of it. Try it in Step 2 of the exercise.

### You unwrap it and it’s empty

The frame’s there, there’s nothing in it, and there’s no error. There are two ends to check. One is where it’s used. Were you in a hurry and wrote `<Wrap ribbon="teal" />`, which closes itself, so nothing ever went in? The other end is inside `Wrap`, and Step 1 of the exercise has you make that happen with your own hands.

If the error is `wish is not defined`, look at who’s using it. The lines in the middle were written by `GiftDesk` and can see `GiftDesk`’s variables. `Wrap` itself can’t. A box doesn’t know who the present’s from.

## Topic · Children and composition

### Before we start

1. Is there a kind of frame that keeps turning up on web pages with something different inside every time?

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
export default function App() {
  return (
    <main>
      <section style={{ border: '1px solid teal', padding: 16 }}>
        <h2>English</h2>
        <p>Places left: 3</p>
        <button>Sign up</button>
      </section>
      <section style={{ border: '1px solid teal', padding: 16 }}>
        <h2>Before you come</h2>
        <ul>
          <li>Bring the textbook and the workbook</li>
          <li>Be ten minutes early</li>
        </ul>
      </section>
    </main>
  );
}
```

### Quick checks

1. (Step 1) You write `<Card title="Maths" />`, and it closes itself. What's `children` inside `Card`?
2. (Step 2) A frame has two places for different contents. What do you do?
3. (Step 3) A component has ten props that switch things on and off. What does that tell you?

### Goals

- Use `children` to make a component that holds any content.
- See the props piling up and think of composition.

### Leave out

Changing what's inside `children`, and ways for several components to share state.

### References

<https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Turn the frame and heading into a `Panel` and use it for both pieces | The page hasn't changed, and the border style is written once. You can say what happens without `{children}` |
| 2 | Give `Panel` a bottom part that can be there or not, and put the "Sign up" button for English in it | English has a button and the other one doesn't. The words "Sign up" don't appear in `Panel` |
| 3 | Look at the line of code in Step 3 below, say what's awkward about it, and rewrite it with composition | The same contents, without a single switch that starts with `show` |

### Tutor notes and answer key (for the AI only)

**Step 1**

An HTML `section` can have anything in it, and so can your own component. What's between `<Panel>` and `</Panel>` is passed in as a prop called `children`. Write `{children}` in the component and that's where it appears.

If I'm stuck: the argument is `{ title, children }`. Move the frame first, then replace the inside with `{children}`. Delete `{children}` on purpose and see what's missing.

Ask before moving on: If you forget `{children}`, is there an error?

Listen for: No, the contents just quietly aren't there. When you see an empty frame, check here first.

**Step 2**

There's only one `children`. For another opening, add another prop. JSX is a value too, so it can go in a prop: `footer={<button>Sign up</button>}`.

If I'm stuck: add `footer` to the argument. Put `{footer}` at the bottom of the frame. What about the piece that didn't pass one? What does `undefined` show?

Ask before moving on: Why not have `Panel` write the "Sign up" button itself?

Listen for: `Panel` only looks after the frame. Once that's in it, nobody else can use it.

**Step 3**

Have me look at this line: `<Panel title="English" showSeats seats={3} showButton buttonText="Sign up" showList list={[]} />`

If every new request adds a switch, the component gets harder and harder to follow. Turn it round: whoever uses it puts in what they want, and `Panel` needn't know what's inside.

If I'm stuck: which of these props are only saying what goes inside? Turn them into tags in the middle. The only one that really belongs to the frame is `title`.

Ask before moving on: So when should you still use ordinary props?

Listen for: When there are only a few fixed choices, such as large and small, or where things have to look exactly the same.

**Watch for**

Writing `<Panel children={...} />`. It works, but it's easier to read in the middle. Making a component out of a `div` for the sake of one heading. Writing text into the frame that only suits one course.

### Quick check answers (for the AI only)

1. `undefined`, because there was nothing in between. React draws nothing there, and there's no error.
2. Add another prop and hand it a piece of JSX. `children` only looks after one of the places.
3. It's looking after too much. Leave a gap, and let whoever uses it put the contents in.

### Explain it back

1. Use a picture frame or a lunch box to explain `children`.
2. When would you use children instead of more props?

For the AI only: The lunch box looks after the compartments and the lid. Whoever packs it decides what goes in. When the component is only a frame and the content changes a lot. The caller passes in any JSX, so the component stays simple.

### Next

Conditional rendering
