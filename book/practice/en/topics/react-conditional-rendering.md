---
name: Conditional rendering
line: Nobody’s waiting, and there’s a 0 on the page.
need: Using props
time: 25 min
out: A course card that changes with the situation
where: react-signup
checked: 2026-12-25
---
## Explanation

The barber has a wooden sign on his door, OPEN on one side and CLOSED on the other.

One day he went out for a pie. Neither side was right, so he turned it to CLOSED and stuck a bit of paper underneath. “Back in ten minutes.” He didn’t say when the ten minutes started.

One sign, two ways to change it. Turn it over and show the other side, or stick something on and pull it off when you’re done. Things that change on a page mostly come down to those two.

### Turning it over and sticking it on

```jsx
function Door({ open, note }) {
  return (
    <section>
      <h2>{open ? 'Open' : 'Closed'}</h2>
      {note && <p>{note}</p>}
    </section>
  );
}

export default function Street() {
  return (
    <main>
      <Door open={true} />
      <Door open={false} note="Back in ten minutes" />
    </main>
  );
}
```

The first door just says “Open”. The second says “Closed”, with a bit of paper underneath.

As usual, to run it save it as `src/Door.jsx` in `react-signup`, put it in place of `./App.jsx` in `main.jsx`, and change it back afterwards. If the project isn’t built yet, the start of the exercise does that.

`open ? 'Open' : 'Closed'` is turning the sign over. If what’s before the question mark is true, you get what’s on the left of the colon. If not, what’s on the right. One side always faces out. Either side can be text or a whole piece of JSX.

`note && <p>…</p>` is the bit of paper. If there’s something on the left, what’s on the right gets stuck up. If there’s nothing on the left, nothing gets stuck up.

### What && hands over

It wasn’t invented for React. In ordinary JavaScript, `&&` hands over one of its two sides. Save this as `door.mjs` and type `node door.mjs`:

```js
const slip = 'Back in ten minutes';
console.log(true && slip);
console.log(false && slip);
console.log(undefined && slip);
```

It prints:

```text
Back in ten minutes
false
undefined
```

If the left side holds, it hands over the right. If it doesn’t, it never looks at the right, and what it hands over is **the left side itself**.

React never draws `false` or `undefined`, which is why there was nothing extra on the first door. But those two aren’t the only things that don’t hold. In the exercise something will turn up on the page that nobody wrote. Remember this part when you go to catch it.

### A sign with three sides or more

The barber’s thought about it since, and had a sign made that can say three things. If you’re still using question marks, you’re now putting one inside another, and by the third layer even the person who wrote it has to follow along with a finger.

Use a table of matching words:

```jsx
const signs = {
  open: 'Open',
  closed: 'Closed',
  soon: 'Back soon',
};

function Door({ state }) {
  return <h2>{signs[state]}</h2>;
}

export default function Street() {
  return <Door state="soon" />;
}
```

The page says “Back soon”. For one more, add a line to the table. Replace the whole of `Door.jsx` with this to see it.

If each one doesn’t only say something different but looks different altogether, split them with an ordinary `if` before the `return`. An `if` won’t fit inside the curly brackets. Outside them you can write what you like.

### Not stuck up, or stuck up and covered

When the condition doesn’t hold, the bit of paper isn’t hidden. It isn’t there at all. Look at the first door with Inspect and the `<section>` has an `<h2>` in it and no empty `<p>`.

`display: none` in CSS is different. The thing’s there with a cloth over it, and anyone who opens Inspect can see it.

That matters in two ways. If something isn’t meant to be seen, not drawing it beats covering it, though not sending the data to the browser in the first place is better still. And when something’s been drawn and then taken away, what was in it goes too. Take away a half-filled box, put it back, and it’s empty.

### Trouble at the door

If the sign says “Open” whichever way you turn it, see whether you’ve written `open="false"`. In quotes it’s text, and any text at all counts as true, even if what it says is “false”. Write `open={false}`.

If both sides are showing, or neither, you’ve used two `&&`s with conditions that aren’t exact opposites. For one or the other, use `? :`. It always chooses one side, and only one.

Then there’s the paper. Pull it off, stick it up again, and what you’d just written on it has gone, because taking it away really takes it away and what goes up next is a new sheet. If you want to keep the words, store them somewhere outside, where they don’t leave with the paper.

## Topic · Conditional rendering

### Before we start

1. Which situations can a course be in? What should the page show for each?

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
function CourseCard({ name, left, waiting, cancelled }) {
  return (
    <section>
      <h2>{name}</h2>
      <p>Places left: {left}</p>
      {waiting && <p>{waiting} people waiting</p>}
      <button>Sign up</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <CourseCard name="English" left={3} waiting={0} cancelled={false} />
      <CourseCard name="Maths" left={0} waiting={2} cancelled={false} />
      <CourseCard name="Physics" left={5} waiting={0} cancelled={true} />
    </main>
  );
}
```

### Quick checks

1. (Step 1) You write `{open ? 'Open' : null}`, and `open` is false. What's on the page?
2. (Step 2) What does `{waiting && <p>…</p>}` show when `waiting` is 0?
3. (Step 3) The component starts with `if (cancelled) return …`. Does the code below that still have to think about cancelled ones?

### Goals

- Choose the one that suits out of three ways of writing it.
- Stay out of the trap where there's a number in front of `&&`.

### Leave out

Hiding things with CSS, and showing different pages for different addresses.

### References

<https://react.dev/learn/conditional-rendering>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | When there are no places, replace "Places left: 0" with "Full" and the button with "Join the queue" | Maths says "Full" and "Join the queue", and the other two haven't changed |
| 2 | Find where the 0 on the English and Physics cards comes from, and fix it | There's no 0 on cards with nobody waiting, and Maths still says "2 people waiting" |
| 3 | For a cancelled course, show only its name and "This one's been cancelled" | Physics has no places and no button. The decision is made only once |

### Tutor notes and answer key (for the AI only)

**Step 1**

Curly brackets want a value, and `condition ? this : that` comes to exactly one. For one of two, use `? :`. Either side can be text or a piece of JSX.

If I'm stuck: the condition is `left === 0`. In the line about places, "Places left: 3" can be written with a template string. Do the same with the words on the button.

Ask before moving on: With three situations or more, do you keep putting one inside another?

Listen for: No. Work it out with `if` above the `return` and put the result in. It's much easier to read.

**Step 2**

Have me look for it first, and don't tell me. In `this && that`, when this doesn't hold you get this itself. If it's `false`, nothing shows. If it's the number 0, the 0 shows. Put a real true or false in front: `waiting > 0 &&`.

If I'm stuck: which cards have a 0? Which of their numbers is 0? Try `0 && 'hello'` in the Console. Turn what's in front into a comparison.

Ask before moving on: If there's an empty string `''` in front, does anything show?

Listen for: You see nothing, because an empty string has nothing in it. But it's a good habit to write a comparison anyway, so you needn't think about it each time.

**Step 3**

Asking "is it cancelled?" on every line gets messy. Write `if (cancelled) return …;` at the very start and the rest only has to deal with the normal case. To show nothing at all, return `null`.

If I'm stuck: it goes above the normal `return`. Keep only the name and one sentence. Nothing below has to change.

Ask before moving on: Return `null` in `CourseCard`, or don't put the card in `App`. Which is better?

Listen for: Deciding outside is usually clearer, because you can see in `App` whether it's there. Returning `null` can have people hunting for ages.

**Watch for**

Using `courses.length && …`, which gives a 0 when the list is empty. Three layers of `? :`. Hiding the button and thinking nobody can sign up now. The server has to check as well.

### Quick check answers (for the AI only)

1. Nothing. React doesn't draw `null`. If it's something or nothing, `&&` is shorter.
2. A 0. The left side doesn't hold, so `&&` hands over the 0 itself, and React draws numbers. Write `waiting > 0 && …`.
3. No. A cancelled one has already gone back by then, so what comes after only deals with the others.

### Explain it back

1. `if`, `? :` and `&&`. When do you use each?
2. Why did my page show a zero?

For the AI only: `if` with an early return when the whole piece is different, `? :` for one of two, `&&` for there or not there, with a true or false in front. Because `0 && something` gives 0, and React renders numbers. Compare it first, like `count > 0 && something`.

### Next

Lists and keys
