---
name: Promises and async/await
line: You asked the server for the list. It isn’t back yet and you’re already counting.
need: Functions, and catching errors
time: 30 min
out: A program that waits for its answer and copes when there isn’t one
checked: 2026-12-24
---
## Explanation

You order a laksa at the food court. The cashier hands you a round plastic buzzer and says it’ll go off when it’s ready.

You carry the buzzer over to a table. Nobody would pick up a spoon and start on it.

A program would.

### What you’re carrying is a buzzer

`order` below pretends to be the kitchen and takes 0.3 seconds. Save this as `lunch.mjs` and run `node lunch.mjs`.

```js
function order(dish) {
  return new Promise((done) => {
    setTimeout(() => done(dish), 300);
  });
}

const lunch = order('laksa');
console.log(lunch);
console.log('Lunch is ' + lunch);
```

It prints:

```text
Promise { <pending> }
Lunch is [object Promise]
```

Asking a server, reading a file and searching a database all take time. JavaScript won’t stand at the counter for that. So functions like these give you something at once, called a promise, which means “I’ll let you know”.

A promise is in one of three states. Not ready yet (pending), ready (fulfilled) or can’t be done (rejected). The `<pending>` on the screen says it hasn’t buzzed. Those `new Promise` lines are the kitchen’s business. Most of the time somebody else has written them, and all you do is carry the buzzer.

### await: hold the spoon until it goes off

Carry on from there and add two lines at the end.

```js continues
const dinner = await order('beef noodles');
console.log('Dinner is ' + dinner);
```

It prints:

```text
Dinner is beef noodles
```

Put a promise after `await` and it waits until there’s news, then takes out what’s inside and gives it to you. What’s in `dinner` is a real piece of text. You can join it, count it and store it.

Leave out an `await` and the program usually won’t complain there and then. It walks on with the buzzer in its hand, and only gets found out much later. So when you see `Promise { <pending> }` or `[object Promise]`, work backwards. Which step didn’t wait?

### You’re waiting. The food court isn’t

One person waits for lunch and everybody else keeps ordering. `await` only pauses the function it’s in.

```js
const cook = (ms) => new Promise((done) => {
  setTimeout(done, ms);
});

async function eat(who, ms) {
  console.log(who, 'takes a buzzer');
  await cook(ms);
  console.log(who, 'starts eating');
}

eat('Priya', 200);
eat('Marco', 100);
console.log('Cashier: next, please');
```

It prints:

```text
Priya takes a buzzer
Marco takes a buzzer
Cashier: next, please
Marco starts eating
Priya starts eating
```

Walk through it. `eat('Priya', 200)` is called and starts running straight away. It prints its first line, reaches `await`, pauses there and gets out of the way. The code outside goes on to call Marco, who pauses too. So the cashier gets a word in. After 0.1 seconds Marco’s is ready and his function picks up where it left off. Another 0.1 seconds and it’s Priya’s turn.

To use `await` inside a function, write `async` in front of it. Whatever an `async` function returns, the outside gets a buzzer.

When a web page is waiting for data and you can still press buttons and scroll, this is why.

### The kitchen’s run out of laksa

The buzzer goes off, you walk over, and what you get might be an apology. When that happens, `await` throws an error on the spot. Catch it with `try…catch`, like any other.

```js
async function order(dish) {
  if (dish === 'laksa') {
    throw new Error('the laksa ran out');
  }
  return dish;
}

async function lunch(dish) {
  try {
    const meal = await order(dish);
    return meal;
  } catch (error) {
    return 'toast, because ' + error.message;
  }
}

console.log(await lunch('laksa'));
console.log(await lunch('beef noodles'));
```

It prints:

```text
toast, because the laksa ran out
beef noodles
```

If you `throw` in an `async` function, the outside gets a promise that can’t be done. `await` it and the error comes out. Don’t save on the `await` inside that `try`. You’ll find out what happens without it in the exercise, and trying it once is enough to remember.

If nobody ever catches it, Node.js prints the error and the whole program stops. In a browser the page is still there, with an extra line in the Console saying `Uncaught (in promise)`. If the page said “Loading”, it’ll go on loading forever. Nobody’s coming back to change the word.

### What not waiting looks like

| What you see | What it probably is |
|---|---|
| `Promise { <pending> }` | There’s an `await` missing. You’re still holding the buzzer. |
| `if (isFull())` is true every time | `isFull` is `async` and you didn’t wait. A promise is an object, and in an `if` every object counts as true, even with `false` inside it. |
| `SyntaxError: Unexpected reserved word` | You wrote `await` in an ordinary function. Put `async` in front. |
| There’s an `await` inside `forEach` and the next line still ran first | `forEach` doesn’t wait for anybody. Use `for…of`. |
| `Cannot read properties of undefined`, but only now and then | Something isn’t being waited for. Some days the data happens to get there first. |

In older code you’ll see `.then(…)` and `.catch(…)` hung on the end, one after another. It’s the same buzzer and another way of waiting for it. In new code, `await` is fine.

## Topic · Promises and async/await

### Before we start

You press a button and the result takes a second. What is the program doing in that second? Guess first.

### Starting code

Create a new folder, open it in VS Code and make wait.mjs. Run node wait.mjs.

```js
function loadCourses() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(['English', 'Maths']), 1000);
  });
}

const courses = loadCourses();
console.log(courses);
```

loadCourses pretends to ask a server and has its answer after a second. There's no need to understand the inside of it yet.

### Quick checks

1. (Step 1) getSeats is async and returns 3. What does getSeats() + 1 give?
2. (Step 2) save takes a second. You call save() without await, and the next line prints "Saved". What's wrong with that?
3. (Step 3) Inside try you write return order(), with no await, and order fails. Does the catch below get the error?

### Goals

- See `Promise { <pending> }` and know what's missing.
- Wait for a result with `await`, and catch it when it fails.

### Leave out

Writing new Promise yourself, chains of .then and the details of the event loop.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and see what it prints, then add await | You've seen Promise { <pending> } and also [ 'English', 'Maths' ] |
| 2 | Write async function show() that waits for the courses and prints them. Call it, and on the very next line print Have a look around | Have a look around comes first and the courses second. Explain why |
| 3 | Add one that fails: function loadBroken() { return Promise.reject(new Error('The server did not answer')); } then wait for it and catch it | Print Could not load: The server did not answer, and the code after it still runs |

### Tutor notes and answer key (for the AI only)

**Step 1**

Something that takes time gives you a promise first, meaning a result will come later. `Promise { <pending> }` says it hasn't come yet. await waits for the result and then goes on. Hints in order: run it once without changing anything. await goes in front of loadCourses(). Count how long it takes to print this time.

Ask before moving on: Without await, what is courses.length?

Listen for: undefined, because you're holding a promise and not an array.

**Step 2**

A function that uses await needs async in front. await pauses this function and not the whole program. Hints in order: move the waiting and the printing into the function. Call it without await for now: `show();`. Print on the line right after the call. An await in an ordinary function gives "Unexpected reserved word".

Ask before moving on: You want them to appear in order. What do you change?

Listen for: Write `await show();`. An async function gives back a promise as well.

**Step 3**

A promise ends in one of two ways, with a result or with news of a failure. When it fails, await throws an error, so the await goes inside try…catch. Hints in order: leave it uncaught first and watch the program stop. Put `await loadBroken();` in try. Use error.message in catch.

Ask before moving on: If you forget the await inside try, does catch still get it?

Listen for: No. The function has already moved on and the failure happens later.

### Quick check answers (for the AI only)

1. The text '[object Promise]1'. You need await in front to get the 3 out.
2. "Saved" comes first. If the saving fails after that, you've already said it worked.
3. No. The promise has left before it fails, and the error comes out wherever somebody waits for it. Write return await order().

### Explain it back

What is await waiting for? What happens if you forget it?

For the AI only: It waits for the promise to settle and gives you the value inside. If it failed, it throws. Without await I get a promise instead of the value, so the next line works with the wrong thing.
