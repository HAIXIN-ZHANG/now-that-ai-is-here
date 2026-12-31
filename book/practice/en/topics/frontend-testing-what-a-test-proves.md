---
name: What a test proves
line: Every test’s green, and a ninth person still got into a course for eight.
need: Writing functions, and running Node in a terminal
time: 35 min
out: Checks written from the rules, and a table of what to test which way
where: react-signup
checked: 2026-12-26
---
## Explanation

You’re buying gumboots. You walk up and down the shop twice. Your feet are dry, so you pay.

It wasn’t raining in the shop.

### Twice up and down, and nothing checked

These boots come with a rule. In water up to 20 centimetres deep, and exactly 20 counts, your feet stay dry. Make a new empty folder, save this as `boots.mjs` and type `node boots.mjs`. The next few pieces go in files of their own and run the same way:

```js
import { equal } from 'node:assert/strict';

const staysDry = (depth) => depth < 20;

equal(staysDry(0), true, 'twice round the shop');
console.log('passed');
```

It prints:

```text
passed
```

`equal` takes three things: what it really is, what it should be, and what to say when they don’t match. When they do match it makes no sound, and carries on.

Writing a test means taking “how it should be” and turning it into a sentence the computer can check for you. The one above counts too. What it checks is that there’s no water on the floor.

Swap the boots for a pair of thongs, and it still passes:

```js
import { equal } from 'node:assert/strict';

const staysDry = () => true;

equal(staysDry(0), true, 'twice round the shop');
console.log('thongs pass too');
```

It prints:

```text
thongs pass too
```

You’re better off without a check that a pair of thongs can pass. Without it, you’d at least hesitate on a rainy day.

### Step in exactly that deep

You can’t tell whether the boots are any good in the shop, and you can’t tell in the sea either. In a metre of water everybody’s feet get wet. If you’re going to step in, step in at exactly 20 centimetres.

```js
const staysDry = (depth) => depth < 20;

const puddles = [
  [19, true],
  [20, true],
  [21, false],
];
for (const [depth, want] of puddles) {
  const got = staysDry(depth);
  const mark = got === want ? 'right' : 'wrong';
  console.log(depth, mark);
}
```

It prints:

```text
19 right
20 wrong
21 right
```

The mistake was hiding on that one centimetre. Whoever wrote it turned “up to, and exactly counts” into `<`, and left out an equals sign. Step in at 5 centimetres or at 50, and you’d never find out.

Wherever there’s a number in the rule, go and stand on that number, then take one step to each side.

### Who says what it should be?

Those three lines of `true` and `false`, where were they copied from?

From the rule. If you were being lazy and copied down from `depth < 20`, you’d write “20 centimetres, wet, right”. The code’s wrong and the check goes wrong along with it, and the two of them nod at each other. It’s all very friendly.

So cover the code up first. Look only at the rule, and write every “in this case, it should be that” on a piece of paper. If one goes red, don’t rush to change the answer either. Go back and look at the rule once more, and see which side got it wrong.

### Cut a hole and see

Everything’s passed, and you’re still not sure. Are the boots really good, or did you just not check?

Cut a hole in the boot and step in again. If the water comes in, this step does reach that spot. If it doesn’t, nobody’s ever stepped there.

In code, that means breaking one place on purpose, running it, seeing whether anything speaks up, and then changing it back. Do one place at a time. Don’t cut three holes in one go. Where you broke it and nobody said a word, add a check.

### Three ways to try

- **Pinch the seam.** Try only one function. It takes a few milliseconds, and it points very exactly at what’s wrong. Where there are a lot of rules and numbers, try them here.
- **Step in a bucket.** Try a small piece of the page: a button, a form, whether anything happens when you click.
- **Go out in the rain.** Open a browser and walk it from start to finish. It’s the most like the real thing, and the slowest, and when you fall over you can’t say whether it was the boots or the road.

A walk in the rain takes an afternoon, and pinching a seam takes a second. So pinch the seams a few hundred times, and for the rain choose the one or two walks that matter most. Some things you needn’t try at all. If the label inside the boot comes off, your feet won’t get wet.

And once you’ve tried all of it, the most you can say is still: these puddles, I’ve stood in them, and I was dry.

## Topic · What a test proves

### Before we start

1. You've changed some code. How do you know you haven't broken anything else?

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

This topic only uses the terminal, so it doesn't matter whether `npm run dev` is running. There are two files to make. Type `ls src` first, and if there are already files with those names you want to keep, copy them to names that aren't taken.

`src/signup.js`:

```js
// The rules: the course hasn't started; there are enough places left for this many people; 1 to 4 people at a time.
export function canSignUp(course, people, now) {
  if (now > course.startsAt) return false;
  if (course.taken > course.seats) return false;
  return people <= 4;
}
```

`src/check.js`:

```js
import assert from 'node:assert/strict';
import { canSignUp } from './signup.js';

const course = { seats: 8, taken: 3, startsAt: '2026-08-01T10:00' };
const before = '2026-07-30T09:00';

assert.ok(canSignUp);
assert.equal(canSignUp(course, 1, before), true, 'places left, so it should be allowed');

console.log('all passed');
```

### Quick checks

1. (Step 2) "You can sign up while there are places left." Which numbers most need trying?
2. (Step 3) You change `<=` to `<` in the code, and every test still passes. Which number did nobody try?
3. (Step 4) All thirty tests pass, and then somebody signs up for minus two places. Did the tests lie?

### Goals

- Write down how it should be from the rules first, then write the checks, without copying from the code.
- Break the code on purpose and see whether the tests make a noise.

### Leave out

How to use a testing tool, which comes in the next topic; coverage; writing tests before the code.

### References

<https://nodejs.org/api/assert.html>
<https://vitest.dev/guide/learn/writing-tests>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `node src/check.js`, then look only at the line with the rules and write at least seven of "in this case, it should be that" | There are three rules, and each has at least one that's exactly on the edge |
| 2 | Turn all seven into checks, run them, and fix `canSignUp` | You've seen at least three fail along the way. Once it's fixed it prints "all passed" |
| 3 | Break three places on purpose and see whether the checks make a noise. Find the one that never will | Each of the three makes one check fail. You can say which check is useless, and why |
| 4 | Choose a way for each of six things: test the function, test the component, walk it from start to finish, or don't write one for now | Each has a one-sentence reason. No more than two are walked from start to finish |

### Tutor notes and answer key (for the AI only)

**Step 1**

It prints "all passed", and yet there are mistakes in the code. Don't look at the code yet, only at the rules. A test takes "how it should be" and turns it into something that can be checked automatically. If you write it from the code and the code's wrong, the test's wrong too, so it has to come from the rules.

If I'm stuck: there are three rules, and each has a number that's exactly on the edge. Eight places, and seven are taken. What if one person comes? What if two do? What about signing up 0, 4 or 5 at a time?

Ask before moving on: Why are the numbers on the edge most worth writing?

Listen for: If greater-than and greater-than-or-equal have been mixed up, it only shows on the edge. Everywhere else it's right.

**Step 2**

One sentence, one line of checking, and the name is just what you wrote down before. It's `assert.equal(actual, expected, message)`. When they differ it stops and prints the message. It only tells you about the first one that's wrong, so fix one and run it again.

If I'm stuck: for a different number of places, write `{ ...course, taken: 7 }`. Write them all before you fix anything, and see it go red first. While you're fixing it, think "with this lot added, is it over?".

Ask before moving on: Why see it fail first, before fixing it?

Listen for: With a check that's never been red, you don't know whether it's checking anything.

Compare answers. There are three mistakes. You can't sign up at the very moment it starts either, so it has to be `>=`. The places have to include the people coming now, `taken + people > seats`. And the number of people is missing "at least 1".

**Step 3**

Now test the tests. Break the code, and they should make a noise. `assert.ok(canSignUp)` only checks that the function exists, and it passes however wrong the code is. A check like that is worse than none, because it makes people feel safe.

If I'm stuck: break one place, run it, change it back, then break the next. You could change `>=` to `>`, change `4` to `40`, and then make it always return `true`. Keep only the `assert.ok` line, and try breaking it again.

Ask before moving on: You broke something and every check still passes. What does that tell you?

Listen for: Nobody's watching that place. There's a check missing.

**Step 4**

Not everything needs a test, and they don't all need the same kind. The closer it is to a real user, the more it's like the real thing, and the slower it gets and the more likely it is to fail for some other reason. Rules are tested with functions, fast and in detail. From start to finish, keep only the one or two that matter most.

The six things are: how the member discount is worked out; whether there's a message when the name's missing; from choosing a course to being signed up; the words on the "About us" page; whether the button can be pressed when it's full; and whether paying works all the way through.

If I'm stuck: can you prove it without opening a browser? Then use a function. If it only needs a small piece of the page, test the component. Only when it would be a disaster if it broke, and it goes across several pages, walk it from start to finish.

Ask before moving on: All the tests pass. Where could it still go wrong once it's live?

Listen for: The rule was misunderstood in the first place, there was a case nobody thought of, or the real server isn't like the fake one in the tests.

One way to answer: a function test for the discount, component tests for the missing name and the full course, start to finish for signing up and paying, and nothing for "About us" for now. It's fine if the reasoning holds up.

**Watch for**

Writing how it should be while looking at the code, so what's wrong gets written down as right. Changing the answer in the check as soon as it fails. Go back to the rule first, then decide which side to change. Testing only the good cases, and not the ones that should be turned away.

### Quick check answers (for the AI only)

1. The ones on the edge: exactly full, one place left, and more people than there are places left.
2. The one exactly on the limit. It's the only one where the two give different answers.
3. No. They only said that what they'd tried was right, and nobody had tried that. Add it.

### Explain it back

1. Use a smoke alarm to explain why you'd break the code on purpose.
2. What does a passing test prove?

For the AI only: If an alarm never goes off, you don't know whether there's no fire or it's broken. You press the button, and then you can trust it. It proves the code does what I expected in the cases I checked. It doesn't prove there are no bugs, so I choose the edge cases carefully.

### Next

Test a function with Vitest
