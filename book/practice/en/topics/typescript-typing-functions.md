---
name: Typing functions
line: A function’s type is what it has agreed with whoever calls it.
need: Writing functions, and reading simple type errors
time: 35 min
out: A price function that reports missing or wrong arguments, and a notifier that takes a callback
where: ts-signup
checked: 2026-12-25
---
## Explanation

The key cutter at the shopping centre has a sign on his counter. Leave your key, tell us how many, $15 each.

Nobody asks how he does it. The sign says what you give him and what he gives you, and that’s enough to do business.

One day somebody handed him an umbrella.

### The first half of the sign

Save this as `key.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
function copyKey(price: number, count = 1) {
  return price * count;
}

console.log(copyKey(15, 2));
console.log(copyKey(15));
console.log(copyKey('an umbrella', 2));
```

```text
$ node key.ts
30
15
NaN
$ npx tsc --noEmit key.ts
key.ts:7:21 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

Look where the error is, on line 7. The key cutter’s done nothing wrong. It’s the person with the umbrella. The sign stands on the counter and speaks to everybody who walks up.

You have to write the `: number` after `price` yourself. He’s at his counter, the customer hasn’t come yet, and the inspector has nothing to go by. `count` doesn’t need one. `= 1` means one key unless you say otherwise. The inspector sees that 1 and knows it’s a number, and that you’re allowed to leave it out.

Things you can leave out go at the end. A customer can’t very well skip the first sentence and start with the second.

### The second half of the sign

He gives change too. Create `change.ts`:

```ts
function change(paid: number, price: number): number {
  if (paid < price) console.log('a bit short');
  else return paid - price;
}

console.log(change(50, 30) + 1);
```

The `: number` after the brackets is about what you get back.

```text
$ npx tsc --noEmit change.ts
change.ts:1:47 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

It’s saying there’s a way through that ends without handing anything over. You didn’t pay enough, so he told you it was a bit short, and now he’s just looking at you.

What if you rub out the second half and don’t write that `: number`? It works it out: you’ll get a number, or possibly nothing. And so the error moves house. It turns up on line 6, saying `change(50, 30)` might be empty. The mistake was made behind the counter and the customer gets told off.

That’s why the second half is worth writing on a function other people use. Anything you’ve left out is reported at home.

### Ring this number when it’s ready

On a busy day you leave the key and your number, and he rings you when it’s done. Create `call.ts`:

```ts
function leaveKey(who: string, done: (message: string) => void) {
  done(`${who}, it's ready`);
}

leaveKey('Nadia', message => console.log(message));
leaveKey('Tom', message => console.log(Math.round(message)));
```

The second parameter is how to reach you when the time comes, and it’s a function itself. A function you hand over for someone else to call is a callback.

Its type reads like a sentence. `(message: string) => void`: when I ring I’ll say some text, and I won’t wait to hear what you say back. `void` is the not waiting.

```text
$ npx tsc --noEmit call.ts
call.ts:6:51 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

Tom tried to round off a phone call. You never wrote a type for `message`, and it already knew it was text. If it’s on the sign, the person picking up the phone doesn’t have to copy it out again.

### The ticket isn’t the key

Some keys can’t be cut on the spot. He tears off a ticket and you come back in a few days. Create `ticket.ts`:

```ts
async function orderKey(count: number): Promise<number> {
  return count;
}

const mine = orderKey(2);
console.log(mine.toFixed());
```

With `async` in front of the function, what you’re handed is the ticket. In `Promise<number>` the angle brackets say what you’ll be able to collect with it later.

```text
$ npx tsc --noEmit ticket.ts
ticket.ts:6:18 - error TS2339: Property 'toFixed' does not exist on type 'Promise<number>'.
```

You’re trying to open the front door with a ticket. Change it to `await orderKey(2)`, wait for it to be ready, and then you’ve got the number in your hand.

It could stop this one because a ticket has no `toFixed`. If it’s something a ticket can do as well, you won’t be stopped. Which things are those? You’ll bump into one in the exercise.

### The sign gets longer

Add the metal, whether it’s urgent and whether you want a key ring, and one call turns into `copyKey(15, 2, true, false, true)`. Which `true` is the key ring? You’d have to go back and count.

Past three things, hand over a filled-in slip: `copyKey({ price: 15, count: 2, ring: true })`. The order doesn’t matter, because everything comes with its own name. What goes on the sign now is what that slip looks like.

## Topic · Typing functions

### Before we start

1. You're using a function someone else wrote. Which two things do you want to know first?

### Starting code

This group shares one folder, `ts-signup`. If you've done the first topic, go into it and carry on. If not, run this:

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

Open it in VS Code and create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "types": []
  },
  "include": ["*.ts"]
}
```

Two commands: `node filename` really runs a file, and `npx tsc` only checks types. `npx tsc` checks every `.ts` in the folder, so ignore errors from other files for now.

Create `total.ts`:

```ts
function total(price, count, discount) {
  return price * count - discount;
}

console.log(total(80, 2, 10));
console.log(total(80, 2));
console.log(total('eighty', 2, 10));
```

### Quick checks

1. (Step 1) In `prices.map(p => p * 2)` you never wrote a type for `p`, and nobody complains. Why not?
2. (Step 2) You've written `: number` for what a function hands back. Somebody changes the inside, and now one way through hands back nothing. Where's the error?
3. (Step 4) `getTotal` is an `async` function that says `return 80`. What type is `await getTotal()`, and what is it without the `await`?

### Goals

- Write types for parameters, return values and callbacks.
- Notice when an `await` has been forgotten.

### Leave out

Overloads, the type of `this`, and rest parameters.

### References

<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#functions>
<https://www.typescriptlang.org/docs/handbook/2/functions.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, then write types for all three parameters and run `npx tsc` | You've seen two `NaN`s. With the types on, it reports what's wrong with each of the last two calls |
| 2 | Let the discount be left out, in which case it's 0. State that it returns a `number`. Add a line: if the count is below 1, `return;`. See what it says, then throw an error there | `total(80, 2)` gives 160. You've seen the error about `return;`. After the change nothing is reported |
| 3 | Write `notifyAll(names, send)`, which calls `send` once for each name. Write out the type of `send` | It works with a function that prints the name. One that wants a number is reported |
| 4 | Write an `async` `getPrice(id)` and multiply its result by 2, without `await` at first | You've seen `NaN` and the error. With `await` the number is right, and the return type is `Promise<number>` |

### Tutor notes and answer key (for the AI only)

**Step 1**

You always have to write the types of parameters. The function's here, its callers are somewhere else, and it has no value to go by. With types on, leaving one out says Expected 3 arguments, but got 2. Passing the wrong kind says what doesn't fit where.

If I'm stuck: all three are the same type. The colon goes after the parameter's name. Is the error on the function's line or on the call?

Ask before moving on: Before you wrote any types, what did it report?

Listen for: All three parameters could be anything, so it saw no problem with the text. It does already mention the call that's one short.

**Step 2**

With a default, `discount = 0`, it can be left out and the type is inferred. The return type goes after the brackets: `): number {`. With that in place, a missing return is reported inside the function and not somewhere far away where it's used.

If I'm stuck: the default goes with the parameter. `return;` gives nothing back, so what type is that? Swap it for `throw new Error('at least 1 needed')` and the error goes. At the end, have me delete or correct the `'eighty'` call.

Ask before moving on: Why does throwing an error mean it no longer asks for a number back?

Listen for: Throwing stops the function right there, so it never returns anything.

**Step 3**

You can pass in a function as an argument too. It's called a callback and it has a type. `send: (name: string) => void` means: give me a function, I'll hand it some text, and I won't wait for what it returns.

If I'm stuck: write the first line and leave the inside empty. Use `for…of` and call `send(name)` each time. In the call, `name => console.log(name)` needs no type on `name`.

Ask before moving on: Why doesn't `name` need a type in the call?

Listen for: The type of `send` already says it'll be given a `string`.

**Step 4**

An `async` function doesn't return a number. It returns a ticket for a number later. The type is `Promise<number>`, and the angle brackets say what you'll get once it's ready.

If I'm stuck: just return a number inside. Leave out `await` on purpose and look at both commands. A `.ts` file can use `await` at the top level here.

Ask before moving on: You forget `await` and only print the result. Does TypeScript report it?

Listen for: No. A ticket can be printed too, and you see `Promise { … }`. Only arithmetic is reported. So when you see that, first look for a missing `await`.

**Watch for**

An optional parameter in front of a required one, which is reported. Optional ones go last. Parameters piling up until a call reads `total(80, 2, 0, true, false)`. Past three, pass one object. A return type of `any`, after which nothing outside is checked.

### Quick check answers (for the AI only)

1. It's a callback, and `map` already says what it'll be handed, one thing out of `prices`. In a function that stands by itself, you write the type.
2. At the function itself. If you hadn't written it, the error would turn up wherever somebody uses the result.
3. `number`. Without it you've only got the ticket, `Promise<number>`.

### Explain it back

1. Do you write the return type on every function?
2. Do you always annotate return types?

For the AI only: Write it on functions other files use, because it's part of the agreement. For a small local helper it's fine to let TypeScript infer it. Follow the team's habit.

### Next

A first look at generics
