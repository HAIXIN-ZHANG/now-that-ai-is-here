---
name: Scope and closures
line: The function has finished. How does it still remember that number?
need: Functions
time: 30 min
out: Two counters that each keep their own count
checked: 2026-12-24
---
## Explanation

There’s an old kind of money box made of clay, with a slot in the top. Coins go in. You can’t see them once they’re there. To find out how much you’ve saved, you pick it up and shake it, or you get the hammer.

People who write programs rather envy that money box. Their numbers are usually lying on the table, where anyone walking past can change them.

### Braces are walls

Save this as `jar.mjs` and run `node jar.mjs`. The examples below run on their own, except one that carries on from the one before.

```js
const rate = 2;
if (rate > 1) {
  const coin = 5;
  console.log(coin * rate);
}
try {
  console.log(coin);
} catch (error) {
  console.log(error.message);
}
```

It prints:

```text
10
coin is not defined
```

A variable made with `const` or `let` can be used inside the braces it was made in, and in anything further in. That area is called its scope.

From inside you can see out, so `rate` works within the walls. From outside you can’t see in. Past the closing brace, it’s as if `coin` never existed.

When the program looks for a name, it tries the layer it’s in. If it’s not there, it goes out one layer, and so on to the edge of the file. The nearest one wins. Which makes room for a very quiet kind of mistake.

```js
let total = 0;
for (const coin of [5, 2]) {
  let total = 0;
  total = total + coin;
}
console.log(total);
```

It prints:

```text
0
```

An extra `let` slipped in inside the loop. Every time round makes a brand new `total`, adds to it and throws it away. The one outside waits the whole time and never sees a cent. Delete the inner `let total = 0;` and you get 7.

### Leave only the slot

Now for the money box. There’s a number inside `makeJar`. What it hands you isn’t the number. It’s a function for putting money in.

```js
function makeJar(owner) {
  let total = 0;
  return (coin) => {
    total = total + coin;
    return `${owner}: ${total} dollars`;
  };
}

const mine = makeJar('Me');
mine(5);
console.log(mine(2));
console.log(mine.total);
```

It prints:

```text
Me: 7 dollars
undefined
```

You’d think that once `makeJar` had finished, the `total` inside its walls would be no use to anyone and could be cleared away. But the function it handed over still needs it, so it’s kept.

A function carries the variables that were around it where it was written, and can use them wherever it goes. That’s a closure. The `mine` you’re holding is a function, and it travels with an `owner` and a `total` on its back.

Try to look at `mine.total` from outside and there’s nothing there. The slot is the only way in. Drop a coin through and it tells you how much there is. Nobody can quietly change it to a million.

Make another for Hana and put three dollars in. Add this after the code above. Before you run it, guess what it’ll say.

```js continues
const hers = makeJar('Hana');
console.log(hers(3));
```

It prints:

```text
Hana: 3 dollars
```

Not 10. `makeJar` was called twice, so two boxes came out of the kiln. Each has its own `total` and neither gets in the other’s way.

### It carries the box, not a photo of it

A closure remembers the variable itself. It doesn’t remember what was in there at the time. If the value changes later, it sees the new one.

```js
let price = 10;
const tag = () => `Today: ${price} dollars`;
price = 12;
console.log(tag());
```

It prints:

```text
Today: 12 dollars
```

`tag` was written when the price was ten, but it didn’t copy down the 10. It only knows where to look for `price`. It looks when you call it, and by then it says 12.

To hold on to the number as it was, store it separately at the time under a name that won’t change, `const then = price;`, and have the function use `then`.

With `const` or `let` in a loop, every time round gets a new one, so they don’t get mixed up.

```js
const bells = [];
for (const day of ['Monday', 'Tuesday']) {
  bells.push(() => `It’s ${day}`);
}
console.log(bells[0](), '/', bells[1]());
```

It prints:

```text
It’s Monday / It’s Tuesday
```

The loop finished long ago and the two functions still remember a day each. Every function you write now to be called later leans on this, whether it runs three seconds from now or picks up when some data comes back.

### When the money box misbehaves

| What you see | What it probably is |
|---|---|
| `coin is not defined` | You’re outside the wall using something that’s inside it. Make it one layer further out. |
| You keep adding and it always gives the first number | You’re making a new box every time, as in `makeJar('Me')(5)`. Make it once, keep it in a variable, and from then on just use the slot. |
| Two numbers that should be separate change together | The `let` is outside the function, so everyone’s sharing one box. |
| It prints `[Function (anonymous)]` | You left off the brackets and printed the function itself. |
| `Cannot access 'total' before initialization` | There’s a `let total` further down in this layer and you’ve used the name before reaching it. It already hides the one outside, and it isn’t ready itself. |

## Topic · Scope and closures

### Before we start

If you make a variable inside a function, can you see it from outside?

### Starting code

Create a new folder, open it in VS Code and make count.mjs. Run node count.mjs.

```js
function makeCounter() {
  let count = 0;
  return () => {
    count = count + 1;
    return count;
  };
}
```

### Quick checks

1. (Step 1) let fee = 10 is at the top, and inside an if you write let fee = 5. What's fee after the if?
2. (Step 2) makeCounter() has finished running. How can the function it gave you still add to count?
3. (Step 3) You move let count = 0 out of makeCounter to the top of the file, make two counters and press each once. What do they say?

### Goals

- Tell where a variable can be used.
- Explain a closure in your own words, with an example.

### Leave out

var, this and garbage collection.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | In a separate scope.mjs, make a const inside the braces of an if. Print it inside, then again outside | It prints inside. Outside there's a ReferenceError |
| 2 | Make a counter with makeCounter() and call it three times | Print 1, 2 and 3 |
| 3 | Guess, then try: make two counters, call the first three times and the second once. Then write makeSignUp(seats), where each call enrols one person and returns Full once there's no room | The counters say 3 and 1. With 2 places, the third call says Full |

### Tutor notes and answer key (for the AI only)

**Step 1**

A variable works inside its own braces and anything further in. That's its scope. From inside you can see what's outside, and not the other way round. Hints in order: `if (true) { const note = 'inside'; }`. Add another print after the closing brace. Look for "note is not defined" in the error.

Ask before moving on: You'd like to use it outside as well. What do you change?

Listen for: Declare it outside the braces.

**Step 2**

makeCounter returns a function, not a number. That function still remembers count. A function together with the variables around it where it was written is a closure. Hints in order: `const next = makeCounter();`. next is a function, so it only runs with brackets after it. Call it three times and print each result.

Ask before moving on: makeCounter has finished. Why hasn't count disappeared?

Listen for: The function it returned is still using it.

**Step 3**

State the task only and have them adapt makeCounter. Every call to the outer function makes a new set of variables, so the two counters don't share. Hints in order: keep the number of places left outside the returned function. Each time, check first whether there are any. If so, take one off and return Enrolled.

Ask before moving on: Why not keep the number of places at the top of the file?

Listen for: Anything could change it, and two courses would share one number.

Watch for makeCounter()(), which starts again every time and always gives 1, and for missing brackets, which print [Function (anonymous)].

### Quick check answers (for the AI only)

1. 10. The one inside the braces was a different variable, and it's gone.
2. A function keeps the variables that were around it where it was written. That's a closure.
3. 1 and 2, because now they share one number. Inside makeCounter, each call would make its own.

### Explain it back

Where will you run into closures? What is a closure?

For the AI only: One example is a function that runs after a button is clicked and still knows which course it was for. A closure is a function together with the variables around it when it was written, so it can still use them later.
