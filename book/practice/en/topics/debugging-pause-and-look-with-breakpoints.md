---
name: Pause and look around with breakpoints
line: Zac cancels his place. Chloe’s name disappears.
need: Click events and finding problems with console.log
time: 30 min
out: A repaired Cancel button and the knack of stopping to look
checked: 2026-12-25
---
## Explanation

The show’s over and there’s a queue at the cloakroom. The first person hands in ticket number one and leaves with a beige coat. Good.

The second hands in number two and gets a red scarf. They arrived in a black raincoat. It’s pouring outside.

### On its own, it behaves

Save this as `coat.html` and open it in Chrome or Edge.

```html
<!doctype html>
<meta charset="utf-8">
<label>Ticket number <input id="ticket"></label>
<button id="hand">Collect</button>
<p id="coat"></p>
<script>
  const hooks = ['beige coat', 'black raincoat', 'red scarf'];

  function take(ticket) {
    const place = ticket - 1;
    const [coat] = hooks.splice(place, 1);
    return coat;
  }

  document.querySelector('#hand').addEventListener('click', () => {
    const ticket = Number(document.querySelector('#ticket').value);
    document.querySelector('#coat').textContent = take(ticket);
  });
</script>
```

Type 1 and collect. Beige coat. Then 2. Red scarf, wrong. Refresh and go straight to 2. Black raincoat, right.

So there’s nothing wrong with ticket two. Something changed in the cloakroom after the first person left. You can’t see it in the result. What you need is for everybody to freeze just as the second hand comes over the counter.

### Nobody move

Right-click the page, choose Inspect and open Sources. Pick `coat.html` on the left. Find the line with `const [coat]` and click its line number. A marker appears. That’s a breakpoint.

Refresh, type 1 and collect. The page stops. Clicking gets you nowhere and one line is highlighted. It hasn’t broken. It’s waiting for you. The highlighted line hasn’t run yet. It’s about to.

Let this one through with F8 and you get the beige coat. Type 2 and collect. Same line, stopped again. This time look at Scope on the right, where you’ll find everything the code can reach at this moment. Look for these three. You’ll see something like this.

```text
ticket: 2
place: 1
hooks: ['black raincoat', 'red scarf']
```

The `place` is 1, and that’s correct. We count from zero, so the raincoat is on the second hook. Don’t go looking for `coat`. Its line hasn’t run, so there’s nothing in it yet.

It’s `hooks` that looks odd. There were three things on the wall. Now there are two, and the raincoat has moved to the front. If you can’t find `hooks`, open the Script section under Scope. It was declared outside the function.

### One step, one look

Press F10 to run one line. Now `coat` has something in it, a red scarf, and `hooks` is down to the raincoat.

There’s your whole story. `splice` takes an item out of the array and everything behind it shuffles up to fill the gap. When the beige coat went, the raincoat moved from the second hook to the first. By the time ticket two turned up, the second hook had the scarf. The numbers on the tickets hadn’t changed. The numbers on the hooks all had.

While you’re paused, you can switch to the Console and ask questions. Type `hooks[0]` or `ticket` and it answers as things stand right now. With `console.log` you have to guess what you’ll want to see, edit, save and start again. Once you’re paused, you can look at whatever you like.

There’s also a Call Stack on the right, listing who called whom. `take` is at the top. Click the entry below it and you’re back in the code for the button, where you can see what it handed over. If a value was already wrong when it came through the door, look here.

### You don’t have to stop for everyone

With three hundred people in the queue, nobody has the patience to stop three hundred times.

Right-click that line number, choose Edit breakpoint and enter `hooks.length < 3`. From now on it works that out each time it reaches the line and stops only if the answer is yes. Refresh and try again. The first person sails through and the second one stops. This is a conditional breakpoint.

### Leave the hook where it is

People can take their coats. The hooks have to stay put.

```js not-run
function take(ticket) {
  const place = ticket - 1;
  const coat = hooks[place];
  hooks[place] = null;
  return coat;
}
```

Save, turn off the breakpoint, refresh and repeat the order that caused the trouble. One, then two, then three. Coat, raincoat, scarf, one each. Try 1 again and you get nothing. That hook’s empty.

### A few keys

| Press | What happens |
|---|---|
| F8 | Carry on to the next breakpoint |
| F10 | Run one line. If it calls another function, run all of that in one go |
| F11 | Run one line. If it calls another function, go in and look |
| Shift + F11 | Finish this function and go back to whoever called it |

If a laptop ignores you, it’s probably using that key for the volume. Hold Fn as well, or click the icons at the top of the panel. Clear the breakpoint when you’ve finished. Otherwise it’ll be waiting for you on the same line tomorrow.

## Topic · Pause and look around with breakpoints

### Before we start

What annoys you most about finding problems with console.log?

### Starting code

Make a new folder called course-cancel, open it in VS Code and copy these two files exactly.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Cancel a place</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>English</h1>
    <p>Enrolled: <span id="list"></span></p>
    <label for="name">Name</label> <input id="name">
    <button>Cancel place</button>
    <p id="message"></p>
  </body>
</html>
```

app.js

```js
const signed = ['Lin', 'Amir', 'Chloe'];

function show() {
  document.querySelector('#list').textContent = signed.join(', ');
}

function cancel(name) {
  const place = signed.indexOf(name);
  signed.splice(place, 1);
  return name + ' has cancelled';
}

document.querySelector('button').addEventListener('click', () => {
  const name = document.querySelector('#name').value;
  const message = cancel(name);
  document.querySelector('#message').textContent = message;
  show();
});

show();
```

Open index.html in Chrome or Edge. Cancel Amir first and see it work. Refresh, then cancel Zac.

### Quick checks

1. (Step 1) You're stopped on const total = add(a, b). What's in total?
2. (Step 2) You're on a line that calls add, and you think the mistake is inside add. Step over or step into?
3. (Step 3) A loop goes round 500 times and only goes wrong when id is 37. How do you stop just there?

### Goals

- Stop a program on a chosen line in the browser and read the values at that moment.
- Step through line by line and see which one spoils things.

### Leave out

The Performance panel, debugging a server with breakpoints and source maps.

### References

<https://developer.chrome.com/docs/devtools/javascript>
<https://developer.chrome.com/docs/devtools/javascript/breakpoints>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put a breakpoint on the first line of cancel, enter Zac and make the program stop | The page is paused and I can say what name and signed hold |
| 2 | Step on, watching place and the list | Give the value of place and name the line that spoils the list |
| 3 | Fix it, then check with a breakpoint that stops only when nobody is found | Cancelling Zac leaves the list alone and says “Zac not found”. Cancelling Amir doesn't stop and the list loses one name |

### Tutor notes and answer key (for the AI only)

**Step 1**

With console.log you guess what to look at first. A breakpoint stops the program so every value is there to see. The highlighted line has not run yet. Open Inspect, then Sources, and pick app.js. Click the line number of `const place`. Enter Zac and press Cancel place. Read Scope or hover over a name. If it doesn't stop, check for a breakpoint on an empty line or a button that wasn't pressed again. If the page seems frozen, it's paused. F8 continues.

Ask before moving on: What is place right now, and why?

Listen for: undefined. That line hasn't run. It gets a value after one step.

**Step 2**

F10 runs a line without going into functions. F11 goes in. F8 runs to the next breakpoint. If a laptop keeps those keys for itself, use the icons in the panel or hold Fn. Hints in order: press F10 once and look at place. What does indexOf give when it finds nothing? While paused, try `signed.slice(-1)` in the Console and see who -1 points to.

Ask before moving on: What did `splice(-1, 1)` do, and why was there no error?

Listen for: Negative numbers count from the end, so -1 is the last item and Chloe was removed. That's a supported use, not a mistake as far as JavaScript is concerned.

**Step 3**

Someone not being on the list will happen, so decide what to do about it. After a fix, retry the case that failed and one that always worked. Hints in order: before splice, check `place === -1` and return a sentence. Right-click the line number of the return or the splice, choose Add conditional breakpoint and enter `place === -1`. Zac stops, Amir doesn't. Clear the breakpoint at the end.

Ask before moving on: With a thousand names and one that goes wrong, what does a conditional breakpoint save you?

Listen for: Stopping a thousand times. It stops only for the one that matters.

### Quick check answers (for the AI only)

1. Nothing yet. The highlighted line hasn't run. Step once and look again.
2. Step into, which takes you inside line by line. Stepping over runs the whole function in one go.
3. With a conditional breakpoint, id === 37.

### Explain it back

When would you use console.log and when a breakpoint? How do you use a breakpoint to find a bug?

For the AI only: Print for one or two known values. Pause when there are many, when you don't know which matters or when you want every step. Pause just before the problem, look at the values, then step until one isn't what you expected.

### Next

No error, wrong answer: what to check.
