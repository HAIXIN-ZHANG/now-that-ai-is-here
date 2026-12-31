---
name: Test a function with Vitest
line: Three people should have had the discount and didn’t. All that was missing was an equals sign.
need: Writing functions, and knowing that tests come from the rules
time: 40 min
out: A set of tests that run by themselves when you save, for money and for days
where: react-signup
checked: 2026-12-26
---
## Explanation

A black suitcase comes slowly round on the baggage carousel.

Right size, right wheels, a red ribbon on the handle. You pick it up and get as far as the door, and somebody comes running after you to say it’s theirs.

### Just like it, and the very one

Save this as `case.mjs` and type `node case.mjs`. The next few pieces are the same, each with a name of its own:

```js
const mine = { colour: 'black', ribbon: 'red' };
const theirs = { colour: 'black', ribbon: 'red' };
const again = mine;

console.log(Object.is(mine, theirs));
console.log(Object.is(mine, again));
```

It prints:

```text
false
true
```

Everything inside is the same, and they’re still two suitcases.

When you write tests you ask “does it match?” all day long, so decide first which of the two you’re asking. In Vitest each has its own name. `toBe` asks whether it’s the very same one. `toEqual` opens the suitcases and compares what’s in them, thing by thing.

With numbers, words, and true or false there’s no such trouble. 3 is 3, so use `toBe`. If what the function hands over is a newly made object or array, it’s always going to be another suitcase, so use `toEqual`.

### What it does for you

Vitest sounds like a big machine. The bit of work right in the middle of it, you could write yourself in a dozen lines or so:

```js
function test(name, run) {
  try {
    run();
    console.log('passed:', name);
  } catch (error) {
    console.log('failed:', name);
    console.log('  ', error.message);
  }
}
const expect = (got) => ({
  toBe(want) {
    if (Object.is(got, want)) return;
    throw new Error(`wanted ${want}, got ${got}`);
  },
});

const fee = (kilos) => (kilos > 23 ? 60 : 0);
test('23 kilos is free', () => expect(fee(23)).toBe(0));
test('24 kilos costs 60', () => expect(fee(24)).toBe(80));
```

It prints:

```text
passed: 23 kilos is free
failed: 24 kilos costs 60
   wanted 80, got 60
```

Give each thing a name and run it. If something goes wrong, catch it, say clearly what was wanted and what came, and go on to the next. The second one’s wrong on purpose. The name says 60, and inside it says 80.

The real one also finds the files by itself. Call the next piece `fee.test.js` and it knows what it is. Every time you save, it runs again. Written down it looks much the same, except that you get `test` and `expect` from it. This piece only runs once Vitest’s installed, and you’ll do that in the exercise:

```js not-run
import { expect, test } from 'vitest';
import { fee } from './fee.js';

test('24 kilos costs 60', () => {
  expect(fee(24)).toBe(60);
});
```

When one fails, look for two words first. `Expected` is the “should be” that you wrote. `Received` is what really came. Read them the wrong way round, and you’ll spend an afternoon changing perfectly good code.

### The scales say 6.8999999999999995

Three small parcels, 2.3 kilos each:

```js
console.log(2.3 * 3);
console.log(2.3 * 3 === 6.9);
console.log(Math.round(2.3 * 1000) * 3);
```

It prints:

```text
6.8999999999999995
false
6900
```

A computer writes decimals in binary, and in binary 2.3 never comes to an end, the way a third turns into 0.333. It’s out by next to nothing, but `toBe` is very stubborn, and next to nothing still isn’t the same.

For weights, which were only ever measured, use `toBeCloseTo(6.9)`, and close enough counts as right. Money won’t do that. There’s no close enough with money. Change it into the smallest unit first, do all the sums in whole numbers, and change it back when somebody has to look at it.

### Try what should be stopped, too

The rule says a piece of luggage can be 32 kilos at most. Over that it isn’t accepted, and the function throws an error. You want to see whether it really stops it, and in a hurry you write it like this:

```js
const checkIn = (kilos) => {
  if (kilos > 32) throw new Error('too heavy');
  return 'accepted';
};
const throwsError = (run) => {
  try { run(); return false; } catch { return true; }
};

console.log(throwsError(() => checkIn(40)));
try {
  console.log(throwsError(checkIn(40)));
} catch (error) {
  console.log('blew up before I could ask:', error.message);
}
```

It prints:

```text
true
blew up before I could ask: too heavy
```

The difference is the `() =>`. With it, you’re handing over something that hasn’t been done yet, and the other side does it when it’s ready. Without it, the suitcase lands on your own foot then and there, and the other side never gets to look. In Vitest you write `expect(() => checkIn(40)).toThrow('too heavy')`, and the arrow can’t be left out.

### Passes today, fails tomorrow

At the luggage storage you pay extra for each night. If the function takes a quiet look at the clock by itself, its test is green when you write it. The next morning you come to work and it’s red, and nobody’s touched the code.

Bring the looking at the clock out into the open. Hand the time in as an argument:

```js
const nights = (left, now = new Date()) =>
  Math.floor((now - left) / (24 * 60 * 60 * 1000));

const left = new Date('2026-03-01T09:00:00Z');
const now = new Date('2026-03-03T10:00:00Z');
console.log(nights(left, now));
```

It prints:

```text
2
```

Normally you hand nothing in, and it looks at the clock itself. In a test you hand in a fixed one, and whatever year you run it, it’s two nights.

Some functions aren’t yours to change. You can’t add an argument, and it’s going to look at the clock whatever you do. What then? The last step of the exercise asks you that.

## Topic · Test a function with Vitest

### Before we start

1. A function works out a price. Which numbers would you try it with?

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

This topic only uses the terminal, so it doesn't matter whether `npm run dev` is running. Type `ls src` first, and if there's already a `price.js` you want to keep, copy it to a name that isn't taken. Then make a new `src/price.js`:

```js
// $19.90 a person. From 3 people, $17.90 a person. At least 1 person.
export function priceFor(people) {
  const each = people > 3 ? 17.9 : 19.9;
  return { people, total: each * people };
}

// How many days until the course starts. If it starts today, that's 0
export function daysLeft(startsOn) {
  const today = new Date().toISOString().slice(0, 10);
  return (new Date(startsOn) - new Date(today)) / (24 * 60 * 60 * 1000);
}
```

### Quick checks

1. (Step 1) A function hands back `[1, 2]`, and `expect(list).toBe([1, 2])` still fails. Why?
2. (Step 2) In JavaScript, is `17.9 * 3` equal to 53.7?
3. (Step 4) The function looks at the clock by itself, and you can't change it. How do you test it?

### Goals

- Write tests with Vitest, and understand what it says is different.
- Test the numbers on the edge, the cases that should give an error, and functions that depend on the date.

### Leave out

Testing components and APIs, which come in later topics; coverage; and making it faster in very large projects.

### References

<https://vitest.dev/guide/>
<https://vitest.dev/api/expect>
<https://vitest.dev/guide/mocking/dates>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Install Vitest and write the first test, the price for one person. Try it with `toBe`, then change it to `toEqual` | Save the file and it runs again by itself. You can say why `toBe` fails |
| 2 | Test 1, 2, 3 and 4 people with a table, and fix `priceFor` | Before the change only the one for 3 people fails. After it all four pass |
| 3 | Write what should happen with 0 people, see it red first, then have the function give an error | 0 people gives an error, and the message has the word "people" in it |
| 4 | Test `daysLeft`, and make it come out the same whatever day you run it | Three days to go, today, and a day ago: all three pass |

### Tutor notes and answer key (for the AI only)

**Step 1**

Vitest finds the tests, runs them and says clearly what's different. Run `npm install -D vitest`. In `package.json`, add `"test": "vitest",` as the first line of `scripts` (as the last line, the extra comma would break it), then run `npm test`. It stays open and runs every time you save. Press `q` to leave. To run it only once, use `npx vitest run`.

If I've never written one, show me what it looks like first:

```js
import { expect, test } from 'vitest';
import { priceFor } from './price.js';

test('one person is $19.90', () => {
  expect(priceFor(1)).toBe({ people: 1, total: 19.9 });
});
```

If I'm stuck: the file's called `src/price.test.js`. Copy the name exactly, because that's how Vitest knows it's a test. When it fails, read what it says after Expected and Received. It may only tell you that the two "serialize to the same string". So they look the same and it still fails. Think whether the two objects are the very same one.

Ask before moving on: So when do you use `toBe`?

Listen for: When you compare numbers, text, true or false. `toBe` compares whether it's the same thing, and `toEqual` compares what's inside.

**Step 2**

To do the same check with different numbers, you don't have to copy it four times. Use `test.each([[1, 19.9], [2, 39.8]])('%i people, $%f in total', (people, total) => { … })`. Each row in the table is one test. Work out what it should be from the rule: from 3 people it's 17.90 each.

If I'm stuck: 3 people should be 53.7 and 4 people 71.6. The first thing wrong with 3 people is the rule. Is it `>` or `>=`? If it still fails after you've changed it, look at the long row of decimals after Received.

Ask before moving on: `17.9 * 3` gives 53.699999999999996. Who got it wrong?

Listen for: Nobody did. A computer writes decimals in binary, and some can't be written exactly. With money, change it to cents first, use whole numbers, and divide by 100 at the end.

To change it to cents, you could write 1790 cents a person: `(1790 * people) / 100`.

**Step 3**

For things that shouldn't happen, you still have to say what it's like when they do. To test "should give an error", wrap the call in a function: `expect(() => priceFor(0)).toThrow('people')`. If you don't, the error's thrown before `expect` gets there, and the test simply fails.

If I'm stuck: write the test first and see it say there was no error. At the start of the function add that if the number isn't whole, or is less than 1, `throw new Error('The number of people has to be a whole number, 1 or more')`. Then think, what about 1.5 people?

Ask before moving on: With 0 people, could it just return $0?

Listen for: It depends on the rule. Here there's at least 1 person, and returning $0 would cover up the earlier mistake and make it harder to find later.

**Step 4**

Write it the old way first: `expect(daysLeft('2026-08-01')).toBe(3)`. It'll most likely fail. If it happens to pass today, it won't tomorrow. The function is quietly using "now", so it's different every time. Let people hand "now" in: `daysLeft(startsOn, now = new Date())`. Normally you don't pass it and it uses today as before. In a test, pass a fixed one.

If I'm stuck: change the `new Date()` inside the function to `now`. In the test pass `new Date('2026-07-29T09:00:00Z')`, and it should be 3. Then write 0 for the day itself, and -1 for the day after.

Ask before moving on: What if you can't change the function?

Listen for: Hold the time still with Vitest's `vi.setSystemTime(…)`, and put it back afterwards with `vi.useRealTimers()`. If you can change the function, handing it in is still clearer.

One more thing: this function uses today in Coordinated Universal Time. In Australia, for some hours in the morning, that's still yesterday, so it counts a day too many. If you really used it, you'd have to settle first whose days you're counting.

**Watch for**

It says it can't find any tests. Look first at whether the file's called `price.test.js`. Changing Expected to whatever Received says when it fails, so what's wrong becomes "right". Checking ten things in one test, so that when an early one fails you can't see the rest.

### Quick check answers (for the AI only)

1. It's another list with the same things in it, and `toBe` wants the very same one. Use `toEqual`.
2. No, it comes to 53.699999999999996. Do money in whole cents.
3. Stop the clock in the test, set it to a time you choose, and start it again afterwards.

### Explain it back

1. Explain this set of tests to a workmate. What's each one guarding against?
2. How do you test code that depends on today's date?

For the AI only: The one on the edge guards against a wrong equals sign, the error one against any old number being passed in, and the date ones against being wrong tomorrow. I pass the current time in as an argument, so the test can use a fixed date. If I can't change the function, I set a fake system time.

### Next

Test a component with Testing Library
