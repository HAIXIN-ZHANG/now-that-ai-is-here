---
name: Put it together: check places, enrol, cancel
line: Everything so far, joined up into a small program that works.
need: Functions, array methods and throwing errors from this list
time: 45 min
out: A small program that checks places, enrols people and cancels
checked: 2026-12-24
---
## Explanation

Behind the flats is a clothesline with six pegs. The whole building shares it.

“Where’s my sheet?”

### Say it before you write it

You’d like to make a little program for the line. Don’t open the editor yet. Say what it has to do. See how many pegs are free. Hang something up. Take something down.

Three sentences, three small functions. Each does one thing and gets its name from its sentence. If a function needs an “and” in its name, it probably wants to be two.

Make a new empty folder, save this as `rope.mjs` and run `node rope.mjs`.

```js
const rope = { pegs: 3, hung: ['sheet'] };

function free() {
  return rope.pegs - rope.hung.length;
}

console.log(`Room for ${free()} more`);
rope.hung.push('towel');
console.log(`Room for ${free()} more`);
```

It prints:

```text
Room for 2 more
Room for 1 more
```

Six pegs take too long to fill, so for now pretend there are three.

Run it as soon as you’ve got this far. If you run it every five lines and something’s wrong, it’s in those five lines. Write two hundred and then run it, and the mistake’s still there. You just don’t know where.

### Stop the bad ones at the gate

Hanging something up sounds like one step. Think about when it can’t work. There are no pegs left. Or someone says they’re hanging something up and their hands are empty.

`push` doesn’t care about any of that. There could be forty things on the line and it would squeeze in another. So ask before you touch anything. Add this at the end.

```js continues
function hang(thing) {
  if (!thing) throw new Error('nothing to hang');
  if (free() === 0) throw new Error('no pegs left');
  rope.hung.push(thing);
}

for (const thing of ['socks', '', 'coat']) {
  try {
    hang(thing);
    console.log(`Hung up: ${thing}`);
  } catch (error) {
    console.log(`Not hung up: ${error.message}`);
  }
}
console.log(rope.hung);
```

It prints:

```text
Hung up: socks
Not hung up: nothing to hang
Not hung up: no pegs left
[ 'sheet', 'towel', 'socks' ]
```

Everything that can go wrong is dealt with at the top, one line each, and each line says which kind of wrong it is. Only when they’ve all been passed does the last line really touch the clothesline. So there’s one thing you don’t have to worry about. If it didn’t go up, the line is just as it was. Nothing’s left dangling by one peg.

That `throw` isn’t for you to read. It’s for whoever called the function. Print “no pegs left” inside and nothing more, and the caller won’t hear it. They’ll go straight back indoors and say it’s all hung up.

### Which question goes first?

What if the two `if` lines swapped places?

Here, it would still work. But when the pegs have run out, a person with empty hands would be told “no pegs left”. In other places you can’t swap them, and if you do the program falls over on the spot. The exercise has three to put in order, and you’ll run into exactly that.

When you’re not sure, ask it like this. Does the later check need the earlier one to stand on?

### Once, on a sunny day, isn’t a test

The program’s finished. You hang something up, it goes up, and you’re pleased. That was the fine day.

Now try it with the line full. Try it with empty hands. And there’s the third job, taking things down. What happens if somebody comes for something that was never up there?

It does happen. They’ve got the wrong building. Does your program say there’s no such thing? Or does it say nothing and take down somebody else’s sheet? The second one gives no error, and on the screen it looks quite normal.

So after a test, go and look at the clothesline. That’s what the `console.log(rope.hung)` above is for. Don’t go by what the program tells you. Look at what’s on the line.

### If you’re stuck

For taking things down, the exercise gives you no hints, so that you write it yourself. Getting stuck is normal.

Don’t stare at the code. Go back to the sentence. From the line, take one thing, the one with this name. Break it up. Look for it first. If it’s there, take it. If it isn’t, say so. Write one small step, print something to see, then write the next.

Once it runs, go through everything that could go wrong as well. And if somebody upstairs is still asking about the sheet, at least you can look up what’s been taken down today and by whom.

## Topic · Put it together: check places, enrol, cancel

### Before we start

Which of the earlier topics on this list still feel shaky? Would you like to do this in one go or in two?

### Starting code

Create a new folder, open it in VS Code and make these two files. Run node main.mjs.

courses.mjs

```js
export const courses = [
  { id: 1, name: 'English', seats: 2, signed: ['Lin', 'Ming'] },
  { id: 2, name: 'Maths', seats: 3, signed: ['Lin'] },
  { id: 3, name: 'Coding', seats: 1, signed: [] },
];
```

main.mjs

```js
import { courses } from './courses.mjs';
```

### Quick checks

1. (Step 1) Should the number of places left be stored as a field of its own?
2. (Step 2) `signUp` finds that it's full, prints "Full" and returns as usual. The next line sends a confirmation. What does the person get?
3. (Step 3) You cancel someone who never enrolled, using splice(indexOf(name), 1). What happens?

### Goals

- Break a requirement up into a few small functions.
- Try the cases that fail and not only the ones that work.
- Write a new feature without looking at any hints.

### Leave out

Web pages, databases and TypeScript.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Print the places left in each course, or Full if there are none | English is full, Maths has 2 and Coding has 1 |
| 2 | Write signUp(id, name). No such course, full and already enrolled each need their own reason | You've run all four: enrolled, no such course, full and already enrolled |
| 3 | Write cancel(id, name). There are no hints for this step until ten minutes of being stuck | After a cancellation there's one more place. Cancelling someone who never enrolled leaves the list alone and gives a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have them say which small jobs there are before they start. The number of places left is worked out as capacity minus the number enrolled. Stored separately, the two can stop agreeing. Hints in order: put that sum in a function. In the loop, deal with full courses first. Build the sentence with a template literal.

Ask before moving on: If there are more names on the list than places, what does your program say?

Listen for: It's an open question. They need to really try it once.

**Step 2**

State the task only. Turn away what can't work first, and add the name last. Every failure goes to the caller with throw, or the caller won't know that nobody was enrolled. Hints in order: use find for the course, and check that you found one. Three ifs, each throwing an error with its own explanation. Where it's called, use try…catch and print error.message.

Ask before moving on: Could changing the order of the three checks cause trouble?

Listen for: No such course has to come first. Otherwise reading signed gives an error.

**Step 3**

State the task and don't say how. Hold the hints back until they've been stuck for ten minutes. Hints in order: what ways are there to take one name off a list? For someone who never enrolled, what does indexOf give back? You could also use filter to keep everyone else.

Ask before moving on: Run it now. Cancel someone who never enrolled. Did the list change?

Listen for: It shouldn't. With splice(indexOf(...), 1) and no check, indexOf gives -1 and the last person is removed by mistake. This case has to be tried. One successful run doesn't mean it's finished.

### Quick check answers (for the AI only)

1. No. Take the number of people enrolled away from the number of places. If you store it as well, one day the two won't agree.
2. A confirmation, for a place they haven't got. If it had used `throw`, whoever called it would have known, and the next line wouldn't have run.
3. `indexOf` gives `-1`, and `splice(-1, 1)` takes out the last person on the list. Check for `-1` first.

### Explain it back

When something fails, why throw and not print a line? How do you know your program works?

For the AI only: The caller has to know it failed so that it can stop or tell the user. I ran the normal case and the failing ones: a full course, a missing course, and a name that was never signed up.
