---
name: A project you’ve never seen: where to look first
line: Day one at work. You open the project. Four hundred files.
need: Use a terminal and read functions and imports
time: 40 min
out: A page of notes for the next new person
checked: 2026-12-25
---
## Explanation

A friend’s away for a while and lends you the house. You get a key and a note, written three years ago. “Hot water switch is in the kitchen.”

You let yourself in. What do you do first?

Presumably not start at the shoe cupboard in the hall and work your way through every drawer. You look for a light. Then the toilet. Then you go to the kitchen to turn on the hot water. There’s no switch in the kitchen.

### Get the water hot

On day one with somebody else’s project, with files by the hundred, plenty of people do start at the first drawer. By the thirtieth they’ve forgotten what was in the first, and the water’s still cold.

Get it running. Once it runs, every guess you make after that has somewhere to be tried.

Let’s practise on a very small house. Find some free space and make a folder.

```text
$ mkdir cottage && cd cottage
$ pwd
/Users/lin/practice/cottage
```

When the end of that says `cottage`, start moving the furniture in. If the name’s taken, choose another. These lines make a few files and a set of instructions. Don’t study them. Pretend somebody left them behind.

```text
$ mkdir src
$ echo '# Cottage: run node water.js' > README.md
$ echo '{ "type": "module", "scripts": { "start": "node src/tap.js" } }' > package.json
$ echo '{ "boost": 20 }' > settings.json
$ echo 'import { heat } from "./heater.js"; console.log("Water", heat(15));' > src/tap.js
$ echo 'import settings from "../settings.json" with { type: "json" };' > src/heater.js
$ echo 'export const heat = (cold) => cold + settings.boost;' >> src/heater.js
$ ls
README.md
package.json
settings.json
src
```

Do what the instructions say.

```text
$ node water.js 2>&1 | grep Error:
Error: Cannot find module '/Users/lin/practice/cottage/water.js'
```

The `2>&1 | grep Error:` part keeps the one line that matters out of a screenful of red. It says there’s no such file.

It isn’t you. That note is three years old and there have been renovations. Whoever wrote the instructions stopped needing them long ago, so when they broke, nobody noticed. Except you.

The command people really use every day is in `package.json`, under `scripts`.

```text
$ npm start --silent
Water 35
```

Running water, 35 degrees. Do correct the note for your friend. It’s your first good deed in the house.

### Follow one pipe

After two days of showers, 35 is a bit cool. You’d like it hotter. What do you turn?

You don’t need to understand the whole house. Start at the tap and feel your way back along the pipe. At every joint ask just one thing. **Who gave me this number?**

```text
$ cat src/tap.js
import { heat } from "./heater.js"; console.log("Water", heat(15));
$ cat src/heater.js
import settings from "../settings.json" with { type: "json" };
export const heat = (cold) => cold + settings.boost;
```

The tap says cold water comes in at 15, and for hot it asks `heat`, over in `heater.js`. The heater says, I only do the adding. If you want to know how much, ask `settings`.

A bit further along, the pipe goes through the wall. `../` means one level up. The number isn’t in `src` at all. It’s outside, in `settings.json`. Search only the room where the code lives and you could read every line without ever finding a 20.

In a real project the pipe often runs much further than that. A cell in a database. Somebody else’s API. A value that only gets filled in at deployment. Reaching a wall doesn’t mean you’re lost. See where the pipe goes through and you’ll know whose door to knock on next.

When a pipe’s long there’s a short cut. Take one word and search the whole house for it.

```text
$ grep -rn "boost" .
./settings.json:1:{ "boost": 20 }
./src/heater.js:2:export const heat = (cold) => cold + settings.boost;
```

The dot means everything from here down. `-r` goes into every folder and `-n` gives the line number. Your two lines may come in the other order. In an editor you can also hold Command or Ctrl and click on a name to jump straight there.

### Change a light bulb

Two days in, you feel like doing something about the place. The sofa’s in a ridiculous spot. It’s also somebody else’s sofa.

Change a light bulb first. Or a word on the screen. It’s a small change and it goes the whole way round. You make it, try it, show it to someone, get a nod and merge it. The first time round you’ll most likely trip on something, a permission you haven’t got, a thing you haven’t installed. Better to trip over a light bulb than a load-bearing wall.

If the project has tests, run them before you touch anything, and see which ones were broken when you arrived. Otherwise you’ll make your change, see red, assume it was you, and lose the afternoon.

### While you can still see it

You have something in the first few days that’s gone within the week, and it’s being a stranger. Right now it’s perfectly clear where people trip and which sentence makes no sense. Live there long enough and you’ll never notice again.

So take notes as you go, while it lasts. How to get it running, which file looks after what, and the few places you still don’t follow. Bring them along when you ask someone. “How much the heater adds is in `settings.json`. If I change it, does the room upstairs change too?” That takes two sentences to answer. Ask “How does this house work?” and they’ll have to take you out to dinner.

## Topic · A project you’ve never seen: where to look first

### Before we start

Have you ever opened a project someone else wrote? Which file did you click on first?

### Starting code

Have me make a new folder called unknown-booking, open it in VS Code and create these seven files. I copy them as they are without studying them. Tell me that one thing in the README is out of date.

README.md

```md
# Course enrolment

Run: node server.mjs
Test: npm test
```

package.json

```json
{
  "name": "unknown-booking",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "test": "node --test"
  }
}
```

src/main.js

```js
import { listCourses } from './courses.js';
import { toLine } from './format.js';

for (const course of listCourses(process.argv[2])) {
  console.log(toLine(course));
}
```

src/courses.js

```js
import { seatsLeft } from './rules.js';

const courses = [
  { name: 'English', day: 'Sunday', seats: 10, signed: 3 },
  { name: 'Maths', day: 'Saturday', seats: 6, signed: 6 },
  { name: 'Coding', day: 'Saturday', seats: 8, signed: 2 },
];

export function listCourses(day) {
  return courses
    .filter((course) => !day || course.day === day)
    .map((course) => ({ ...course, left: seatsLeft(course) }));
}
```

src/rules.js

```js
// One seat is always kept for the teacher's guest.
export function seatsLeft(course) {
  return Math.max(0, course.seats - course.signed - 1);
}
```

src/format.js

```js
export function toLine(course) {
  return course.name + ' (' + course.day + ') places left: ' + course.left;
}
```

src/rules.test.js

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { seatsLeft } from './rules.js';

test('one seat is kept back', () => {
  assert.equal(seatsLeft({ seats: 10, signed: 3 }), 6);
});

test('never below zero', () => {
  assert.equal(seatsLeft({ seats: 6, signed: 6 }), 0);
});
```

### Quick checks

1. (Step 1) The README says `npm run serve`, and npm tells you there's no such script. Where do you look?
2. (Step 2) The page says "3 places left", and you want to know where the 3 comes from. What do you do first?
3. (Step 3) Two tests fail after your change. How do you know whether you did that?

### Goals

- Get it running before reading the code.
- Follow one thing from end to end instead of reading every file in order.

### Leave out

Searching very large codebases, architecture diagrams and rewriting old code.

### References

<https://nodejs.org/api/test.html>
<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Using only the README and package.json, get it running, then run the tests | Three courses appear, two tests pass, and I can say what's out of date in the README |
| 2 | Follow one question. English has 10 places and 3 people enrolled. Why does it say 6 left and not 7? | I can point to the file and line, and sketch the files passed on the way there |
| 3 | Make one very small change, check that nothing else broke, then write a page of notes | A full course says Full, both tests still pass, and the notes cover how to run it, what each file is for and one open question |

### Tutor notes and answer key (for the AI only)

**Step 1**

Get it moving first, so later guesses can be tested. Read the README, then scripts in package.json, which holds the commands in real use. When they disagree, trust the one that runs and then correct the README. Let me type what the README says and read the result. After that hint at `npm start`, then `npm test` and the pass and fail counts near the end.

Ask before moving on: You've found that the instructions are out of date. How can you already help on day one?

Listen for: Correct them and open a very small pull request. A newcomer is the best person to notice.

**Step 2**

Don't read from the first file to the last. Pick a result you can see and trace where it came from. Start at the entry point, follow the imports and function names, and at each stop ask who supplied this number. The entry point is named in package.json. The number shown is course.left, so who put it there? Command or Ctrl and a click on a function name jumps to where it's written.

Ask before moving on: Is the missing place a mistake or on purpose? How do you know?

Listen for: On purpose. A comment says so and a test guards it. When something looks wrong, find the reason before changing it.

**Step 3**

The smaller the first change, the better. The point is to go once round changing, testing and showing it to someone. The tests passed before and must pass after. Only the wording changes, so only touch the file that does the wording. If I'm stuck, ask which file that is and what it should say when nothing is left. Write the notes for the next new person, starting with the three things I most wanted to know on day one. If I start tidying dozens of places, stop me. Nobody dares merge that.

Ask before moving on: How would you ask a colleague about the question you still have?

Listen for: Where I looked, what I think and what I want to confirm. For example, “rules.js keeps one seat for the teacher's guest. Should the page mention it?”

### Quick check answers (for the AI only)

1. At `scripts` in `package.json`. The names there are the ones that work. Put the README right while you're at it.
2. Search the project for "places left". That's where it shows, and from there you ask who gave it the number, one step at a time.
3. Compare with the run you did before you touched anything. If the same two failed then, it wasn't you.

### Explain it back

You've joined a new team. How do you get familiar with the code in your first week?

For the AI only: Get it running and run the tests. Follow one feature from start to finish. Make a small change, correct the instructions and ask specific questions. If I'd have an AI explain the project, every claim should be traceable in the code. For a real company project, ask first what may be shared with an AI.
