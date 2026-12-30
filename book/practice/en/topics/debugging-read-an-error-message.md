---
name: Reading an error message
line: A screenful of red. Start with three clues.
need: Node, functions, objects and loops
time: 25 min
out: Three errors you can explain and a repaired report
where: js-practice
checked: 2026-12-25
---
## Explanation

The parcel label makes it halfway out of the printer and jams. Lift the lid and there’s a wrinkle under the roller. Where did the paper first go crooked? Worth a look back at the feed tray.

An error often tells you where the paper jammed. Luckily, it also remembers who handed it over.

### Let it jam once

Save the following as `parcel.mjs` and run `node parcel.mjs` in that folder. The depot prints destinations in capitals. The parcel is bound for `pier`, so we’re expecting `PIER`. There’s a deliberate fault in the code.

```js not-run
function label(parcel) {
  return parcel.route.toUpperCase();
}

function dispatch() {
  const box = { destination: 'pier' };
  console.log(label(box));
}

dispatch();
```

Here’s one line from the middle of the error on Node.js 24.14.1.

```text
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

Pick out three things on that busy screen. First, find your own filename followed by `:2`. That’s line two. Look for the little caret under the code. It points to the start of `toUpperCase`. If you see `:2:23`, the last number is the column. No need to scroll down to line 23.

Second, take the word before the colon, `TypeError`. The program got to work but the value it had couldn’t do the job at hand. Third, read the rest of the message, especially the bit in brackets. The program reached for the property `toUpperCase` on a value that turned out to be `undefined`. That’s a JavaScript value you can get when something is missing. Even an empty string would behave differently. You can turn it into capitals. It just comes out empty again.

### Who failed to show up?

The message names `toUpperCase`, so it’s tempting to count its capital letters. Put a finger on the dot just before that word and read to the left. The whole expression on that side is `parcel.route`. If the parcel itself had been missing, we’d have tripped earlier, trying to read `route`.

Look down the lines beginning with `at`. Your folders will have different names. Follow the functions and the line and column numbers. Here we get `label` at `2:23`, then `dispatch` at `7:15`, then `10:1` in the file itself. Leave the `node:internal` lines below them for later.

This is the call stack. Read those three entries from the bottom up and the story unfolds in order. Line ten calls `dispatch`. On line seven the dispatcher hands `box` to `label`. On line two the pen stops. To investigate, go the other way. Start where the pen stopped and walk back to line seven. Which box did we give it?

The paperwork is right there on line six. The dispatcher wrote `destination`. The label maker asked for `route`. Take the paperwork as our agreement and change just `parcel.route` on line two to `parcel.destination`. Save and run the same command. It prints `PIER`. We’ve managed to avoid both replacing the printer and sending every parcel with a missing destination to the pier.

### When the next error has a different name

Leave out a closing bracket and Node may get stuck even earlier, trying to make sense of the file. That can give you a `SyntaxError`. In this case, even a friendly greeting added at the very top won’t run. The caret may have made it as far as the next line. Check how the previous one ended.

A `ReferenceError` might say that a name `is not defined`. Check the spelling, then look for a declaration you can see from the spot where you used the name. A name given to something inside a function may draw a blank stare outside it.

Change one thing and put the same parcel through again. If you get a different complaint, see how far you got this time. Eventually you might get a perfectly smooth label bearing the name of the wrong pier. The program won’t have a word to say about that. Next we’ll ask it to tell us what it’s carrying along the way.

## Topic · Reading an error message

### Before we start

Can you run Node? Have you read a stack trace?

### Starting code

Copy signup.mjs exactly into your separate js-practice folder. Run node signup.mjs. There is more than one mistake. Don't reveal them yet. When it works, it should print “English places left: 1”, then “Maths places left: 0”.

```js
const courses = [
  { id: 1, name: 'English', seats: 2, signed: ['Lin'] },
  { id: 2, name: 'Maths', seats: 1, signed: ['Ming'] },
];

function seatsLeft(course) {
  return course.seats - course.signed.length;
}

function report(id) {
  const course = courses[id];
  return course.name + ' places left: ' + seatsLeft(course);
}

console.log(report(1);
console.log(raport(2));
```

### Quick checks

1. (Step 1) The program prints two lines and then stops with an error. Could a missing bracket in that file be the cause?
2. (Step 2) You see "raport is not defined". Does raport exist and hold nothing, or is there no raport at all?
3. (Step 3) The error points to line twelve, which reads price.toFixed(2), and price is undefined. What do you look for next?

### Goals

- Find the line, error type and message in a report.
- Follow the calls backwards to find where a bad value came from.

### Leave out

Breakpoints and catching exceptions.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_went_wrong>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run the file before touching it and point out the first three clues | Identify the location, type and message, then make one change and get a different error |
| 2 | Predict what's causing the next error and change one thing | Another run gives a different error |
| 3 | Trace the bad value to its source and repair it | English has one place left and Maths zero, in that order |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask for the error with personal paths masked. Skip node:internal initially. Look just before the caret and count parentheses on the first print line.

Ask before moving on: How much of the file ran before this SyntaxError?

Listen for: None. The first call is missing a closing parenthesis.

**Step 2**

Read the new message. Compare the name in the second print call letter by letter with the declared function. A ReferenceError here points to raport.

Ask before moving on: Was the first course printed correctly?

Listen for: No. Maths came first. Keep that clue.

**Step 3**

The TypeError points to reading name, but trace course back through the call stack. IDs start at one here. Positions start at zero. Ask me to loop over courses and match course.id === id. If I settle for courses[id - 1], have me put Maths first in the list and run it again.

Ask before moving on: Would optional chaining alone fix this?

Listen for: No. It would conceal a symptom and the lookup would still select the wrong course.

### Quick check answers (for the AI only)

1. No. With a bracket missing the file can't be read, so not one line would have run.
2. There's no such name where you used it. Look for a spelling mistake, or something you forgot to declare or import.
3. The place that gave price its value or handed it over. Line twelve is only where it was noticed.

### Explain it back

How do you read an error? Why might its line number mislead you?

For the AI only: Read the location, type and message. Trace callers and inputs backwards. The failure site may not be where a value went wrong.

### Next

Tracking down a problem with console.log
