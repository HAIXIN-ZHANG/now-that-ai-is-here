---
name: Pass data with props
line: All three cards say English. How do they each say something different?
need: Writing components, and using curly brackets
time: 25 min
out: One component showing three different courses
where: react-signup
checked: 2026-12-25
---
## Explanation

The lights in the restaurant go down and three waiters come out with a cake, singing. The first two lines are good and loud. Then comes the line with the name in it. All three go vague for a moment, “dear mmmm”, and come back strong at the end.

Nobody told them whose birthday it was.

There’s only one song, and they sing it at several tables a night. The one thing that’s different at each table is the name.

### Write the song once, hand over the name on the night

```jsx
function Song({ name, candles }) {
  return (
    <section>
      <p>Lights down, cake out</p>
      <p>Happy birthday, {name}</p>
      <p>{candles} candles</p>
    </section>
  );
}

export default function Dinner() {
  return (
    <main>
      <Song name="Priya" candles={6} />
      <Song name="Nonna" candles={8} />
    </main>
  );
}
```

Two tables, one song, and the page says “Happy birthday, Priya” and “Happy birthday, Nonna”.

To run it, save it in `src` in `react-signup` as `Song.jsx`, change `./App.jsx` in `main.jsx` to `./Song.jsx`, and change it back when you’ve had a look. If there’s no project yet, read on. The start of the exercise builds one.

The `name` and `candles` written on the tag are called props. They look like HTML attributes, but you’ve chosen the names yourself. The browser doesn’t know them and doesn’t need to. They only go to `Song`.

### When it comes down to it, they’re arguments

Take the page away and what’s left is an ordinary function call. Save this as `song.mjs` and type `node song.mjs`:

```js
function song({ name, candles }) {
  return `Happy birthday, ${name}, ${candles} candles`;
}
console.log(song({ name: 'Priya', candles: 6 }));
console.log(song({ name: 'Nonna', candles: 8 }));
```

It prints:

```text
Happy birthday, Priya, 6 candles
Happy birthday, Nonna, 8 candles
```

React gathers what’s on the tag into one object and hands it to your function. The curly brackets inside the round ones take that object apart on the spot, so you get just the bits you want.

How you write it on the tag depends on what you’re handing over. Text gets quotes. Numbers, true and false, arrays and objects all get curly brackets. As for what happens when you mix them up, there’s a card in the exercise that can’t add, and it’s waiting for you.

### The mumbled line

Change `name="Priya"` in `Dinner` to `who="Priya"` and the page says “Happy birthday, ” and stops. There’s nothing red, and no warning.

`Song` was waiting for a `name` and something called `who` turned up, so it carries on as if nothing had arrived, exactly like the three in the restaurant. When there’s a gap somewhere on the page, read out the names on both sides, the one on the tag and the one in the round brackets.

### When there’s a lot, hand over the whole thing

The booking sheet has a full record, and you needn’t copy it onto the tag one item at a time:

```jsx
const table9 = { name: 'Priya', candles: 6 };

export default function Dinner() {
  return <Song {...table9} />;
}
```

The three dots spread the object out. Whatever’s in it, it’s as if you’d written it on the tag. Swap these lines for the `Dinner` above and it runs.

It saves typing, and it carries along things that have nothing to do with it as well. If the booking sheet has a phone number, `Song` gets that too. So only write it like this when the two sides already match.

You can hand over more than data. A function works too. “What to do once the candles are out” can go in as a prop. It’ll be useful when we get to clicks.

### The singers don’t change the name on the cake

Props go one way only, from whoever uses the component to the component.

If the name’s wrong, the waiters don’t scrape it off with a spoon and do another. They tell the kitchen, the kitchen writes a new one, and out it comes again. A component also only looks at what it’s been given and doesn’t change it. For a change, the one above has to hand down a new one.

What if you do change it yourself? Try it once in the last step of the exercise. React has something to say about it.

### The cake went to the wrong table

The hardest kind to find is a gap where a name should be, with no error anywhere. It’s nearly always that the names on the two sides don’t match. One’s written on the outside and another’s taken out on the inside, and one letter is enough.

If you get a strange number like `61` when you meant to add one, what was handed in was text in quotes, not something in curly brackets.

If every table’s singing to the same person, the name’s been written into the component and nobody replaced it with `{name}`.

And there’s a red one that gives people a fright, `Objects are not valid as a React child`. Mostly a pair of curly brackets is missing from the round ones and it says `Song(name)`. Then `name` is the object with all the props in it, and React doesn’t know how you sing a whole object.

## Topic · Pass data with props

### Before we start

1. What makes a function give a different result each time?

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
function CourseCard() {
  return (
    <section>
      <h2>English</h2>
      <p>Places left: 3</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>Course sign-up</h1>
      <CourseCard />
      <CourseCard />
      <CourseCard />
    </main>
  );
}
```

### Quick checks

1. (Step 1) What's the difference between `left="3"` and `left={3}`?
2. (Step 2) `left` wasn't passed. How do you give it a default?
3. (Step 3) A card's been given `left={3}`, and somebody signs up. How does the 3 on the card turn into a 2?

### Goals

- Pass text, numbers and objects to a component.
- Say why props are for looking at and not for changing.

### Leave out

`children`, which is the next topic. Making the card do something when it's clicked, which comes later.

### References

<https://react.dev/learn/passing-props-to-a-component>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have `CourseCard` take a `name` and a `left`, and show English with 3 places, Maths with 5 and Physics with 1 | Three different cards, and only one `CourseCard` in the code |
| 2 | Add a line, "If one more opens up:", that works out `left + 1`. Write the Maths one as `left="3"` and don't pass `left` to Physics | You've seen Maths show 31 and can say why. Physics got nothing and shows the default 0 |
| 3 | Take it in as `props` this time, write `props.left = props.left - 1` inside, and read the error | You've seen `Cannot assign to read only property`, and changed it to work out a new variable |

### Tutor notes and answer key (for the AI only)

**Step 1**

Props are a component's arguments. Whoever uses it writes them on the tag, and the component takes them from its argument. Write `<CourseCard name="English" left={3} />`, and receive them with `function CourseCard({ name, left })`. The curly brackets here take the object apart.

If I'm stuck: change the function's arguments first. Then replace the fixed words with curly brackets. Last, write each one's values on the three tags.

Ask before moving on: How many arguments do all the props really arrive in?

Listen for: One object. `{ name, left }` just takes it apart on the spot.

**Step 2**

Guess what the Maths line will show before you look. In quotes it's text, and `"3" + 1` joins the characters and gives `31`. Numbers, true and false, and objects all need curly brackets. A default goes where you take it apart: `left = 0`.

If I'm stuck: quotes or curly brackets, which is the number? A default is only used when nothing was passed. Does passing `null` count as not passing it? Try.

Ask before moving on: Could a default of `left = 0` mislead people?

Listen for: Yes, they may think it's full. It's better to find out early that something wasn't passed, and later TypeScript can catch it.

**Step 3**

Change it first and see whether it lets you. Data goes from the top down, and whoever gave it is the one who changes it. If a component changes what it received, the one above doesn't know, and the two no longer agree.

If I'm stuck: write the argument as `props` and use `props.left`. Look for read only in the error. To show the number less one, give it another name: `const next = left - 1`.

Ask before moving on: After someone presses "Sign up" there should be one fewer. Who should be in charge of that number?

Listen for: Whichever side changes, kept in state, which comes later. Props only pass it down.

**Watch for**

Writing the argument as `(name, left)` without the curly brackets, so `name` is the whole props object. Passing it as `seatsLeft` and receiving it as `left`, so there's a gap on the page and no error. When a prop is an object, changing an entry inside it. That gives no error, and it's even harder to find.

### Quick check answers (for the AI only)

1. The first is text and the second is a number. Add one, and you get `31` from the first and `4` from the second.
2. In the round brackets, where the props are taken apart: `{ name, left = 0 }`.
3. The one above changes its own number and hands the new one down. The card only looks at what it's given and never changes it.

### Explain it back

1. Use a function's arguments to explain what props are.
2. Can a component change its own props?

For the AI only: You write a function once, and different arguments give different results. You write a component once, and different props give different pages. No, props are read-only. If something needs to change, the parent keeps it in state and passes the new value down.

### Next

Children and composition
