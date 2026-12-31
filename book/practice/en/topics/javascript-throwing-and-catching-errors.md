---
name: Throwing errors and catching them
line: Nobody got enrolled, and the program said it went well.
need: Functions and objects
time: 30 min
out: An enrolment that can tell you why it didn’t go through
checked: 2026-12-24
---
## Explanation

Your meeting’s at two. You ask a colleague to go up to level three and borrow the projector.

He comes back, sits down and gets on with his own work. On the stroke of two you walk your visitors into the meeting room and face a blank wall.

“Oh, that. Somebody’s got it.”

It’s fine that he couldn’t get it. He just didn’t say.

### Say nothing and it counts as done

Programs have this colleague too. `borrow` finds that the thing isn’t there, mumbles something to itself and carries on as usual. Save each example on its own as `meet.mjs` and run `node meet.mjs`.

```js
function borrow(room, what) {
  if (!room.includes(what)) {
    console.log('(mumbling) somebody’s got it');
  }
  return `one ${what}`;
}

const got = borrow(['whiteboard', 'speaker'], 'projector');
console.log('Meeting starts with ' + got);
```

It prints:

```text
(mumbling) somebody’s got it
Meeting starts with one projector
```

`console.log` talks to the person at the terminal. The line of code that called the function can’t hear it. That line was handed “one projector” and went off happily to the meeting.

### Shout, and everything after it stops

When it can’t be done, throw an error with `throw`.

```js
function borrow(room, what) {
  if (!room.includes(what)) {
    throw new Error(`the ${what} is out`);
  }
  return `one ${what}`;
}

try {
  const got = borrow(['whiteboard', 'speaker'], 'projector');
  console.log('Meeting starts with ' + got);
} catch (error) {
  console.log('Reading from notes, because ' + error.message);
}
console.log('Finished by three');
```

It prints:

```text
Reading from notes, because the projector is out
Finished by three
```

At `throw`, `borrow` stops on the spot and never gets to its `return`. The rest of the `try` is skipped too, so there’s no line about the meeting starting. Everything jumps to `catch`, which says what to do when this happens. After that it carries on below the closing brace.

`new Error(…)` also makes a note of which line in which file did the shouting. So don’t save yourself some typing with `throw 'it’s out'`. Throw a bare piece of text and there’s no `error.message`, and no scene of the crime.

### If nobody catches it, it keeps going up

There can be several floors between the one who shouts and the one who catches.

```js
function bulb() {
  throw new Error('the bulb has gone');
}
function projector() {
  bulb();
  console.log('We have a picture');
}
function host() {
  try {
    projector();
  } catch (error) {
    console.log('Just a chat, then, because ' + error.message);
  }
}
host();
```

It prints:

```text
Just a chat, then, because the bulb has gone
```

The shout came from the bulb. `projector` had no `try` to hand, so its work stopped there as well, and “We have a picture” was never printed. The sound kept travelling up until it reached the host.

The projector doesn’t need to catch it. What would it do? It can’t change a bulb and it can’t decide whether the meeting goes ahead. Whoever can make that decision should do the catching. If nobody does, all the way up, Node.js prints the error and the whole program stops.

### Listen to what’s being shouted

`catch` has a weakness. It’ll take anything. It takes “somebody’s got it”, and it takes your own typing mistakes.

```js
function meet(borrow) {
  try {
    return borrow();
  } catch (error) {
    return 'Reading from notes, the projector is out';
  }
}
console.log(meet(() => room.first));
```

It prints:

```text
Reading from notes, the projector is out
```

The real reason is that there’s no variable called `room` at all. But it insists the projector is out. You’ll go and ask who has it, and that’s your afternoon gone.

Put a badge on the failures you expect. If something turns up without one, you don’t know it, so throw it on exactly as it came.

```js
function meet(borrow) {
  try {
    return borrow();
  } catch (error) {
    if (error.name !== 'Taken') throw error;
    return 'Reading from notes';
  }
}

function taken() {
  const error = new Error('somebody’s got it');
  error.name = 'Taken';
  throw error;
}

console.log(meet(taken));
try {
  meet(() => room.first);
} catch (error) {
  console.log(error.name, '|', error.message);
}
```

It prints:

```text
Reading from notes
ReferenceError | room is not defined
```

This time the typing mistake came out and told the truth by itself. Go by the badge and not by the words in `message`. Those are written for people. One day someone will change “somebody’s got it” to “on loan”, and your check will quietly stop working.

The worst of the lot is an empty `catch {}`. Someone shouted and someone heard, and the one who heard decided they hadn’t.

### Throw, or just say there isn’t one?

Not every disappointment needs a shout. It depends on what you promised.

“See if there’s a meeting room free on Friday.” If there isn’t, that’s a perfectly normal answer, and `undefined` will do. “Book me that room on Friday.” If you can’t, you haven’t done what you said you’d do, so throw.

| What you see | What it probably is |
|---|---|
| It failed and the page still says it worked | The good news is outside the `try…catch`, or the function only printed something and didn’t throw. |
| It didn’t happen and there’s not a sound | There’s an empty `catch` somewhere, or it was caught and nobody told the user. |
| Just the words `it’s out` and no line number | Somebody threw text and not `new Error`. |

## Topic · Throwing errors and catching them

### Before we start

When something goes wrong in a program, what would you like the user to see?

### Starting code

Create a new folder, open it in VS Code and make signup.mjs. Run node signup.mjs.

```js
const course = { name: 'English', seats: 1, signed: ['Lin'] };

function signUp(course, name) {
  if (course.signed.length >= course.seats) {
    console.log('Full');
  }
  course.signed.push(name);
}

signUp(course, 'Ming');
console.log('Enrolled', course.signed);
```

### Quick checks

1. (Step 1) When the course is full, a function throws. The next line adds the name to the list. The course is full. Is the name on the list?
2. (Step 2) The line that prints "Signed up" comes after the whole try...catch. Signing up fails and is caught. What gets printed?
3. (Step 3) Your catch says "The course is full" for every error. Then you misspell a variable inside the try. What do people see?

### Goals

- Throw an error when something can't be done, and never pretend it worked.
- Catch the error and tell the user in plain words.
- Tell an expected failure from a mistake in the code.

### Leave out

Custom error classes, finally and error reporting.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and find what's wrong, then change the Full line to a throw | Ming isn't on the list, the program stops and the error says Full |
| 2 | Catch it with try…catch where signUp is called and print Not enrolled: Full | It says so when the course is full. With 2 places it says Enrolled |
| 3 | Misspell course.signed as course.signd and see what it shows. Then catch only Full and let other errors carry on out | With the misspelling you can see the real error and its line number |

### Tutor notes and answer key (for the AI only)

**Step 1**

After printing Full the function carries on, which is how the name got added anyway. When it can't be done, throw, so that whoever called it knows. The current function stops immediately. Hints in order: `throw new Error('Full');`. It goes where the print was. Look at whether the Enrolled line was printed. If they write `throw 'Full'`, that throws a piece of text with no record of where it happened, so use new Error.

Ask before moving on: Why wasn't the Enrolled line printed either?

Listen for: Nobody caught the error, so the whole program stopped.

**Step 2**

try holds what might fail and catch says what to do if it does. Then the program carries on after the try…catch. A caught error has to be dealt with, never left in an empty catch. Hints in order: both signUp and the Enrolled line go inside try. Use `catch (error)`, with the explanation in error.message. Run both cases. Don't wrap the entire program in one big try, or you can't tell which step failed.

Ask before moving on: Why does the Enrolled line belong inside try?

Listen for: Outside, it would print even when nobody was enrolled.

**Step 3**

There are two kinds of failure. One is expected, such as a full course. The other is a mistake in the code. catch should handle only what it recognises and throw the rest on. An empty catch hides the error and nobody finds out. Hints in order: first see what odd thing the user would be told. Mark the expected error: create it, set `error.code = 'FULL'`, then `throw error`. In catch, write `if (error.code !== 'FULL') throw error;`

Ask before moving on: Why not just check whether error.message says Full?

Listen for: The wording may change or be translated. The mark won't.

### Quick check answers (for the AI only)

1. No. The function ended at throw and never got to that line.
2. "Signed up", all the same. Once it's caught, the program carries on below. Put that line inside the try.
3. "The course is full", which isn't true, and nobody goes looking for the mistake. Throw on any error you don't know.

### Explain it back

To whoever called the function, how does printing Full differ from throwing it? When do you throw an error?

For the AI only: Only a person can see something printed, so the caller thinks it worked. A throw stops and goes to whoever can deal with it. I throw when the function cannot do what it promised, so the caller has to know.
