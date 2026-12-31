---
name: JavaScript inside JSX
line: The course name is written into the page, so a new course means changing the code.
need: Knowing the rules of JSX, and using objects
time: 25 min
out: A course card whose contents all come from data
where: react-signup
checked: 2026-12-25
---
## Explanation

There’s a sign at the gate of the building site. “This site has worked 57 days without an accident.”

The words are painted, and one coat lasts years. Only the number in the middle is on two little metal plates that hang on hooks, and every morning somebody comes out and changes them. Nobody repaints the sign every day.

The words on a web page come in the same two kinds, the painted ones and the ones on hooks.

### Curly brackets are where the plates hang

```jsx
const site = { gate: 'East', days: 57, limit: 3000 };

export default function Gate() {
  return (
    <main>
      <h1>{site.gate} gate</h1>
      <p>{site.days} days without an accident</p>
      <p>Load limit {site.limit / 1000} tonnes</p>
      <progress value={site.days} max={100} />
    </main>
  );
}
```

The page says “East gate”, “57 days without an accident” and “Load limit 3 tonnes”, and under that there’s a progress bar a bit over half full.

To follow along, save it in `src` in `react-signup` as `Site.jsx`, change `./App.jsx` in `main.jsx` to `./Site.jsx`, and change it back afterwards. If the project isn’t there yet, the start of the exercise has it.

Outside the curly brackets is paint. What you write is what you get. Inside is JavaScript. It’s worked out first, and the answer goes on the hook. With `{site.limit / 1000}` there’s no division sign on the page, only a 3.

Change `57` to `58` and save, and the number and the bar both move. They read the same number, so one can’t be changed and the other forgotten.

### It has to be one thing you can hang up

What’s allowed in there? In your head, put it on the right of an equals sign and see:

```js
const site = { days: 57 };
const a = site.days + 1;
const b = site.days > 50 ? 'not bad' : 'keep going';
const c = String(site.days).padStart(4, '0');
console.log(a, b, c);
```

It prints:

```text
58 not bad 0057
```

Adding, choosing one of two, calling a function. Each of them comes to one thing. It can stand on the right of an equals sign, so it can go in curly brackets. `const x = for (…)` can’t stand there, so `for` can’t go in either. Something that comes to a value is called an expression.

If it takes several steps to work out, do that above the `return`, give it a name, and put only the name in the brackets. What hangs on the sign is the number, not the piece of paper you did the sums on.

### You can hang things on attributes too

In the progress bar, `value={site.days}` has no quotes. Either you use quotes and paint in some text, or you use curly brackets and work out a value. It’s one or the other.

Use both, `title="{site.gate}"`, and when you hover over it you’ll see `{site.gate}`, brackets, dot and all. Inside quotes, curly brackets are just two characters with a bend in them.

### Arrays get hung up one by one, with no commas

```jsx
const crew = ['chippy', 'brickie', 'sparky'];

export default function Roster() {
  return (
    <main>
      <p>On site today: {crew}</p>
      <p>On site today: {crew.join(', ')}</p>
    </main>
  );
}
```

The first line says “chippybrickiesparky”, all squashed together. React puts out the things in an array one after another with nothing in between. The second line used `join` to make them into one piece of text first, and that’s where the commas come from. You can save this one as `Crew.jsx` and run it the same way.

Arrays are fairly easy-going. A whole object isn’t. In the exercise you’ll put one in on purpose and watch it lose its temper.

### A new line isn’t a space

In HTML, two tags on two lines have a little gap between them. In JSX, white space that touches a line break is taken out:

```jsx
export default function Days() {
  return (
    <p>
      <b>57</b>
      <span>days</span>
    </p>
  );
}
```

The page says `57days`. If you want the space, hang one up where everybody can see it. Write `{' '}` after `</b>`. You’ll run into this one every week.

### When the sign looks wrong

| What you see | Most likely |
|---|---|
| `{site.days}` appears on the page as it is | The curly brackets are inside quotes. |
| “ days without an accident” with nothing in front, and no error | The name’s misspelled, such as `site.day`. You’ve got `undefined`, and it hangs nothing up. |
| `NaN` | You did sums with something that isn’t a number. Check whether it’s the row above, a misspelled name that then got multiplied. |
| `[object Object]` | An object was joined onto some text, such as `'Site: ' + site`. Choose one entry from inside it. |
| `site is not defined` | The data’s written inside another function and can’t be seen from here. |

## Topic · JavaScript inside JSX

### Before we start

1. Have you used `${}` in a template string? What does it do?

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
const course = {
  name: 'English',
  seats: 10,
  signed: 7,
  start: '2027-02-03T10:00:00+08:00',
};

export default function App() {
  return (
    <main>
      <h1>Course name</h1>
      <p>How many places left</p>
      <p>Which day it starts</p>
      <button>Sign up</button>
    </main>
  );
}
```

### Quick checks

1. (Step 1) Can you write an `if` in curly brackets?
2. (Step 2) With `disabled="false"`, can you press the button?
3. (Step 3) What happens if you put an object straight into curly brackets?

### Goals

- Use curly brackets to put data into text and attributes.
- Make sense of `Objects are not valid as a React child`.

### Leave out

Showing things under a condition and showing a list, which have topics of their own later.

### References

<https://react.dev/learn/javascript-in-jsx-with-curly-braces>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Replace the course name and the places left with data | It shows "English" and "Places left: 3". Change `signed` to 8 and the page says 2 |
| 2 | Use a function to show the date as "Wednesday 3 February". When there are no places, the button can't be pressed | The date's right. Change `signed` to 10 and the button goes grey |
| 3 | Write `{course}` on purpose and read the error. Then try `{true}`, `{null}` and `{0}` and see what each shows | You understand the error, and can say which show nothing and which one shows |

### Tutor notes and answer key (for the AI only)

**Step 1**

Curly brackets in JSX are a window with JavaScript inside, and the value it comes to is put there. What fits is anything that comes to a value: variables, sums, function calls. `if` and `for` aren't values and don't fit.

If I'm stuck: the course name is `course.name`. The places left can be worked out above the `return` first. Text and curly brackets can sit side by side.

Ask before moving on: Do the sum straight in the brackets, or work it out above first?

Listen for: Either, when it's short. When it's longer, work it out and give it a name, which is easier on whoever reads it.

**Step 2**

Attributes can use curly brackets too, and then there are no quotes. `disabled={left === 0}` gives true or false. With quotes it's a string, and `"false"` is a string with something in it, so the button still can't be pressed.

For the date, write your own `formatDay(text)` with `Intl.DateTimeFormat`. The first argument is `'en-AU'`. Without it, it follows the browser's language. After that you need `weekday: 'long'`, `day: 'numeric'` and `month: 'long'`, and also `timeZone: 'Australia/Perth'`.

If I'm stuck: the function goes outside the component. Turn the string into a date with `new Date(...)` first. Call it in the curly brackets.

Ask before moving on: If you leave out `timeZone` and open it in Sydney, what's different?

Listen for: It uses the time zone of the computer it's being read on, so the time is a few hours out and sometimes even the date changes.

**Step 3**

Guess, then try, one at a time. Text and numbers show. `true`, `false`, `null` and `undefined` show nothing. An object isn't allowed and empties the whole page.

If I'm stuck: look for `Objects are not valid` in the Console. It also lists the names in that object. Which entry in it do you want to show?

Ask before moving on: Can you put a date object, `new Date()`, straight in?

Listen for: No, that's an object too. Turn it into text first.

**Watch for**

Writing `"{course.name}"`, so the brackets really appear on the page. Putting an object on the page just to have a look at it. Use `console.log` or `JSON.stringify(course)`. Stuffing a long calculation into the brackets where nobody can read it.

### Quick check answers (for the AI only)

1. No. An `if` doesn't come to a value. Use `? :`, or do it above the `return` and put only the result in the brackets.
2. No. `"false"` is a piece of text with something in it, so it counts as true. Write `disabled={false}`.
3. There's an error, `Objects are not valid as a React child`, and the whole page goes blank. Choose one entry from it, such as `course.name`.

### Explain it back

1. What's the difference between `{ }` and `{{ }}`?
2. What can you put inside curly braces in JSX?

For the AI only: One pair means "JavaScript here". Two means there's an object written inside it, which you mostly see in `style`. Any JavaScript expression, like a variable, a calculation or a function call. Not statements like if or for.

### Next

Pass data with props
