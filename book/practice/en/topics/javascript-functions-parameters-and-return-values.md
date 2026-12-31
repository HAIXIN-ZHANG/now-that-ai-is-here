---
name: Functions: what goes in, what comes back
line: One rule. Three places to forget to update it.
need: Objects and conditions
time: 30 min
out: Two functions you can reuse
where: js-practice
checked: 2026-12-24
---
## Explanation

The laundry wipes the price board clean. The new sign says “Drying, $4 a basket”.

The till gets the new price. So does the booking page. At the end of the month the hotel manager opens his invoice and smiles. He’s still on the old rate.

Write a rule in three places and one copy will be remarkably good at hiding on the day the price changes.

### Same question, different laundry

Give the calculation a name. Each example runs on its own. Save it as `laundry.mjs` and run `node laundry.mjs` from the same directory.

```js
function dryerFee(order) {
  return order.baskets * 4;
}
const home = { baskets: 2 };
const hotel = { baskets: 9 };
const bill = dryerFee(home);
console.log(bill + 3);
console.log(dryerFee(hotel));
```

It prints:

```text
11
36
```

From `function` to the closing brace we’ve defined a function. Its name is `dryerFee`. The `order` in parentheses is a parameter. We don’t know which customer we’ll be serving yet, so we give the incoming order a name we can use inside.

At `dryerFee(home)` we actually ask it to do the job. That’s a call. This time the argument we supply is `home`. Inside the function that order goes by the name `order`. Read the two baskets, multiply by four and `return` sends 8 back to the point of the call. Outside, `bill` gets the number and we can add a three-dollar collection fee.

The second call supplies the hotel’s order. It’s still called `order` inside, but this time it has nine baskets. Each call gets its own parameters. Try swapping the order of the calls and see whether that saves the hotel any money.

### Calling out the total doesn’t put it in the till

One day you tire of repeating the print instruction. You move it inside the function and take out `return` while you’re there. A perfectly legible 8 appears in the terminal. Look one line further down.

```js
function dryerFee(order) {
  console.log(order.baskets * 4);
}
const bill = dryerFee({ baskets: 2 });
console.log(bill);
```

It prints:

```text
8
undefined
```

The first line came from `console.log` inside the function. Everyone standing at the counter heard the amount. When the call on the right finished, what did `bill` on the left receive? The function reached the end without returning a value, so the result of the call was `undefined`.

A quick way to trace a screen full of numbers is to label the outer print, like `console.log('bill', bill)`. Now you can tell what the assistant called out from what went into the ledger.

Once the function hands back a number, the till can print it, the phone can display it and the monthly invoice can add it to other charges. As long as they all use the same function, there’s one place to look when the price changes.

### Should the wool jumper go in?

An accurate bill won’t save a jumper. This dryer takes up to six kilograms and some fabrics have to go on the line. The assistant wants to ask one question first. Can this load go in?

```js
function canDry(machine, load) {
  if (load.kg > machine.limit) {
    return false;
  }
  if (machine.avoid.includes(load.fabric)) {
    return false;
  }
  return true;
}
const dryer = { limit: 6, avoid: ['wool', 'silk'] };
console.log(canDry(dryer, { kg: 6, fabric: 'cotton' }));
console.log(canDry(dryer, { kg: 7, fabric: 'cotton' }));
console.log(canDry(dryer, { kg: 3, fabric: 'wool' }));
console.log(canDry(dryer, { kg: 8, fabric: 'wool' }));
```

It prints:

```text
true
false
false
false
```

There are two parameters this time. Position matters. The first gets the machine details and the second gets the load. Pass them backwards and the program won’t spot the word `fabric` and kindly swap them for you.

Check the weight first. Too heavy? `return false` ends this call immediately. It never gets as far as the fabric. For lighter loads and those right on the limit, `includes` asks whether the fabric appears on the list. If it does, the call ends there too. Only a load that gets to the last line earns a `true`. The caller can use that boolean in an `if`.

The last bag of wool is both too heavy and too delicate. Test only that bag and you could leave out the fabric check entirely and still get the right answer. Bring a light bag of wool as well. It has to get past the scales before you can tell whether anyone’s checking the labels.

## Topic · Functions: what goes in, what comes back

### Before we start

Can you explain what signed contains?

### Starting code

Open your separate js-practice folder and check for existing files. Save this as rules.mjs. Run node rules.mjs.

```js
const english = { name: 'English', seats: 2, signed: ['Lin'] };
const maths = { name: 'Maths', seats: 1, signed: ['Ming'] };

console.log(english.seats - english.signed.length);
console.log(maths.seats - maths.signed.length);
```

### Quick checks

1. (Step 1) function fee(hours) returns hours * 4, and you call fee() with nothing in the brackets. What comes back?
2. (Step 2) const total = add(2, 3) shows a 5 on the screen, and total + 1 gives NaN. What's missing from add?
3. (Step 3) A function starts with if (seats === 0) return 'Full', and the next line returns 'Open'. Why doesn't it need an else?

### Goals

- Turn a rule into a function and try it with different inputs.
- Explain how `return` differs from `console.log`.

### Leave out

Changing the records and writing user-facing error messages.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write seatsLeft(course) and use it for both courses | Print 1 and 0 with only one subtraction in the file |
| 2 | Replace return with console.log and examine the caller's value | Print left after const left = seatsLeft(english), see undefined and restore return |
| 3 | Write canSignUp(course, name) yourself | Test available, full, already enrolled and both full and enrolled. Only the first gives true |

### Tutor notes and answer key (for the AI only)

**Step 1**

A parameter stands for the input on this call. Subtract the length of signed from the capacity and return it.

Ask before moving on: Which course does the parameter refer to?

Listen for: Whichever record this call supplied.

**Step 2**

Separate what the terminal shows from what the caller receives. A function that reaches the end without returning a value gives undefined.

Ask before moving on: Which one lets another function compare the result with zero?

Listen for: return.

**Step 3**

Initially give only the rules. If stuck, ask about seatsLeft, then signed.includes. An early return ends the call. Reject either problem before allowing the rest.

Ask before moving on: Can a false result tell someone why they were turned away?

Listen for: No. Later we'll return a reason.

### Quick check answers (for the AI only)

1. NaN. hours is undefined, and that can't be multiplied.
2. return. It printed the 5 for you to read and handed nothing back, so total is undefined.
3. When it's full, the function has already ended. Whatever gets to the next line isn't full.

### Explain it back

What is the difference between printing and returning?

For the AI only: One displays something. The other supplies a value the caller can use.

### Next

For the project, return to course-signup for forms. On the JavaScript checklist, try map, filter and find.
