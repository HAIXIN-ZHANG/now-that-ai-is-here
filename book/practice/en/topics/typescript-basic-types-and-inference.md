---
name: Basic types and inference
line: You didn’t write a type and it guessed anyway. So when do you write one?
need: A ts-signup folder, and what npx tsc is for
time: 25 min
out: A short list of when to write a type and when not to
where: ts-signup
checked: 2026-12-25
---
## Explanation

There’s a new row of hooks in the hallway of the share house.

On the first day somebody hangs the front door key on the one at the far left. No house meeting, no note on the wall. From then on, that’s the key hook. When someone hangs a dripping umbrella on it, everybody says the same thing. “Oi, that’s for keys.”

### The first thing on it decides

Save this as `hook.ts` in `ts-notes`, the folder from “Why types, and how to run them”. If you don’t have one, the first few lines of that topic make it in a minute.

```ts
let hook = 'front door key';
hook = 'letterbox key';
hook = 3;
```

Get the inspector to have a look:

```text
$ npx tsc --noEmit hook.ts
hook.ts:3:1 - error TS2322: Type 'number' is not assignable to type 'string'.
```

It doesn’t mind line 2. That’s another key, and a key’s a key. Line 3 has hung up a number.

You never said what `hook` was. The inspector saw that the first thing on it was text and made a note: text goes here. This is called type inference.

You’ll see the word `assignable` every day from now on. No need to learn it by heart. Read it as “fits”. A number doesn’t fit where text goes.

### Which kind did it write down?

You don’t have to guess what it noted. Ask it. In VS Code, rest the mouse on the name and read what comes after the colon. These are the usual ones:

- **`string`**: text, however long.
- **`number`**: numbers. Whole, decimal and negative are all the same type.
- **`boolean`**: true or false.
- **`string[]`**: a row of text. The square brackets mean “a row of these”.

They’re all lower case. `String` with a capital is something else. Walk around it.

One thing may surprise you. Write `const` instead of `let`, rest the mouse on the name, and you won’t see `string`. You’ll see `"front door key"`, those exact words. A `const` promises never to be swapped, so the inspector goes ahead and notes the finer detail. Leave that for now. A later topic is about nothing else.

### The basket by the door

Next to the hooks there’s an empty basket. Nobody has said what it’s for. Create `basket.ts`:

```ts
const basket = [];
basket.push('gloves');
basket.push(2);
basket.push('batteries');
console.log(basket);
```

Not a word from the inspector. Rest the mouse on `basket` in the last line and it says `(string | number)[]`, a row of things, some text and some numbers.

An empty basket has no first thing to look at, so it watches what you put in, and it nods at everything. One day you go to count the gloves and dig out a lonely 2.

Who put the 2 there, and why? The basket has no idea. Nobody ever told it what sort of basket it was.

### When it can’t guess, it asks

It keeps quiet about the empty basket. Elsewhere it speaks up. Create `guest.ts`:

```ts
function welcome(guest) {
  return guest.trim() + ', umbrellas on the left';
}

console.log(welcome(' Priya '));
```

The program runs perfectly well. The inspector won’t have it:

```text
$ npx tsc --noEmit guest.ts
guest.ts:1:18 - error TS7006: Parameter 'guest' implicitly has an 'any' type.
```

The guest hasn’t arrived. What’s it supposed to guess from? There’s one down on line 5, yes, but a function stands there for anybody to use, and it won’t make a rule out of whoever turns up first.

This is where you say something. The colon goes after the name, then the kind. Change line 1 to:

```ts
function welcome(guest: string) {
```

It stops asking. If someone passes in a number later, the error lands on the person who passed it, and not inside the function.

Variables can be written that way too. `let last: string;` saves a spot and says text is coming. As for where to put a label on the basket and what to write, there’s a basket waiting in the exercise.

### Too many labels

Once you know how, it’s tempting to do every line: `let hook: string = 'front door key';`.

It isn’t wrong. But there’s plainly a key hanging on the right, and you’ve stuck a note on the left that says “key”. Label everything in the house and nobody reads the few that matter.

Let it work out what it can. Speak up where it can only stare. If you’re not sure which one you’ve got, leave the type off, rest the mouse on the name and look.

## Topic · Basic types and inference

### Before we start

1. The number of places could be `10` or `'10'`. What difference does it make when you use it?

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

Create `basic.ts`:

```ts
let title = 'English';
let seats = 10;
const open = true;
const tags = ['weekend', 'beginner'];

seats = '12';
tags.push(3);

const waiting = [];
waiting.push('Lin');
waiting.push(5);

console.log(title, seats + 1, open, tags, waiting);
```

### Quick checks

1. (Step 1) `let seats = 10;` has no type written. Does it know what `seats` is?
2. (Step 2) After `let seats = 10;` you write `seats = '10';`. Does that fit?
3. (Step 3) You write `const waiting: string[] = [];` and later push a 2. Which line gets the error?

### Goals

- See what type a variable has been given.
- Write types where they help, not everywhere.

### Leave out

`bigint`, `symbol`, tuples and enums.

### References

<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html>
<https://www.typescriptlang.org/docs/handbook/type-inference.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess the type of each of the first four variables, then rest the mouse on the names to see | A table with four rows: my guess, and what it says. The `tags` row is `string[]` |
| 2 | Run it and see what `seats + 1` prints. Then run `npx tsc` and fix the two places it names | You've seen `121`. After the fixes those two are no longer reported, and it prints `13` |
| 3 | A `5` got into `waiting` and nothing was reported. Write a type in one place so that it is, then fix it | `npx tsc` points at the `push(5)` line. After the fix it reports nothing |

### Tutor notes and answer key (for the AI only)

**Step 1**

You give it a starting value and it works the type out from that. This is type inference. The three you'll use most are `string` for text, `number` for numbers and `boolean` for true or false. A row of text is `string[]`.

`open` shows as `true` and not `boolean`, because a `const` can't be swapped and it keeps the finer detail. Mention that in one sentence. A later topic covers it.

If I'm stuck: rest the mouse on the variable's name, not the value. The part after the colon is the type. Brackets after it mean a row of those.

Ask before moving on: Are whole numbers and decimals two types here?

Listen for: No, both are `number`.

**Step 2**

Once the type is settled you can't change it halfway. That's exactly the help we want. Type 'string' is not assignable to type 'number' reads literally: text doesn't fit where a number goes.

If I'm stuck: first place, which two characters do you remove to make it a number? Second place, what was the tag meant to say? Make up some text. Fix one, then run it again.

Ask before moving on: Why did it print `121`?

Listen for: `'12'` is text, so `+` joined the `1` on the end.

**Step 3**

An empty array has no value to go by. It can only look at what you put in later, and it accepts anything. The type goes after the name: `const waiting: string[] = [];`. From then on, a wrong item is reported on the line that adds it.

If I'm stuck: which line should it go on, where it's made or where things are added? The colon goes between the name and the equals sign. Copy the kind of type shown for `tags`.

Ask before moving on: Is the `: string` in `let title: string = 'English';` any use?

Listen for: It does no harm but it's spare, since it can work that out. Worth writing: empty arrays, variables that get their value later, and function parameters.

**Watch for**

`String` and `Number` with capitals. Use lower case. Writing `any` to make an error go away, which tells it to stop checking and gets its own topic later. A type on every line, so the code reads like a form.

### Quick check answers (for the AI only)

1. Yes, it's a `number`. It worked that out from the 10.
2. No. In quotes it's text, however much it looks like a number, and `seats` was noted down as a `number`.
3. The one with the push. Without the type, the array would have taken the 2 and nobody would have said a word.

### Explain it back

1. In which three places do you write a type yourself?
2. When do you add a type annotation?

For the AI only: Empty arrays, variables that get their value later, and function parameters. The obvious ones can be inferred.

### Next

Object types: type and interface
