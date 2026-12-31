---
name: any, unknown and never
line: One says stop checking, one says check first, one says you shouldn’t be here.
need: Narrowing types
time: 35 min
out: A function that survives bad data, and one that speaks up when a status is missed
where: ts-signup
checked: 2026-12-25
---
## Explanation

A friend comes back from a walk in the hills with a bag of mushrooms.

What sort are they, you ask. The good sort, he says.

### Straight into the pan

Save this as `mushroom.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
function cook(label: string) {
  const bag = JSON.parse(label);
  return bag.kind.trim() + ', into the pan';
}

console.log(cook('{"kind":"shiitake"}'));
console.log(cook('{"knid":"smudged"}'));
```

```text
$ npx tsc --noEmit mushroom.ts
$ node mushroom.ts
shiitake, into the pan
TypeError: Cannot read properties of undefined (reading 'trim')
```

The label on the second bag is spoilt and there’s no `kind` in it. The inspector didn’t make a sound, and the program fell over.

Rest the mouse on `bag` and you’ll see `any`. You never wrote that word. `JSON.parse` turns a piece of text into data, and until it’s been read nobody knows what’s inside. So it gives you back an `any`, meaning do as you like, stop checking.

`any` rubs off, too. The `kind` you take out of it is `any`. Do `trim()` on that and it’s still `any`. One mushroom nobody could name, and now there’s a whole pot of soup nobody can name.

### Name it first, then eat it

The word that tells the truth is `unknown`. Change line 2 to:

```ts
  const bag: unknown = JSON.parse(label);
```

```text
$ npx tsc --noEmit mushroom.ts
mushroom.ts:3:10 - error TS18046: 'bag' is of type 'unknown'.
```

Both words will take anything at all. They part ways when you want something back out. `any` says they’re the good sort, eat up. `unknown` says I don’t know what these are, and they stay out of the pan until you find out.

You find out with an everyday `if`. Start on something simple. Create `smell.ts`:

```ts
function smell(thing: unknown) {
  if (typeof thing === 'string') return thing.trim();
  return 'no idea, leave it out';
}

console.log(smell('  shiitake '));
console.log(smell(3));
console.log(smell(null));
```

It prints:

```text
shiitake
no idea, leave it out
no idea, leave it out
```

Only once you’ve asked whether it’s text will it let you `trim()`. If there should be an object in there, you have a few more questions to get through. Is it an object, is it `null`, does it have that entry, and what kind of thing is the entry? It’s fussy. People who pick their own mushrooms are fussy in just this way.

There’s one place you’ll meet it every day. In the `catch (error)` that follows a `try`, `error` is `unknown`, because JavaScript lets you throw anything and it may not be a proper error at all. Ask `error instanceof Error` first, then reach for `error.message`.

### Nothing should be left in the basket

The oddest-looking word is `never`. It can’t be anything.

Take out every kind you know and the basket ought to be empty. `never` is a note taped to the bottom of it: by the time you see this, there should be nothing here. Create `basket2.ts`:

```ts
type Mushroom = 'shiitake' | 'oyster';

function minutes(kind: Mushroom) {
  if (kind === 'shiitake') return 10;
  if (kind === 'oyster') return 5;
  const left: never = kind;
  throw new Error(`Never seen one of these: ${left}`);
}

console.log(minutes('oyster'));
```

Both kinds have been taken out, so the `kind` that’s left really can’t be anything, and the inspector has no objection. A few months later somebody adds enoki to the menu. Change line 1 to:

```ts
type Mushroom = 'shiitake' | 'oyster' | 'enoki';
```

```text
$ npx tsc --noEmit basket2.ts
basket2.ts:6:9 - error TS2322: Type '"enoki"' is not assignable to type 'never'.
```

There’s something at the bottom of the basket. You only changed the menu. It hadn’t crossed your mind that there was a function for cooking times, but it crossed the inspector’s.

Don’t leave out the `throw` after it. Types only cover the code you write. Once it’s running, something nobody’s ever heard of can still find its way in from outside. Stopping there beats giving it five minutes and hoping.

### The any you wrote yourself

At least the `any` from `JSON.parse` was somebody else’s doing. Most of them we write ourselves. There’s a red line that won’t go away, it’s late, and after the colon you type three letters. Peace at last.

The red line’s gone. The mushroom’s still in the pan.

If you honestly don’t know what it is, write `unknown`. It’ll take the thing as well, and you don’t have to explain yourself on the spot. It’ll just ask again when you reach for it. By then it’ll probably be light outside.

## Topic · any, unknown and never

### Before we start

1. Have you seen `any` in someone else's code? Why do you think they wrote it?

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

Create `unknown.ts`:

```ts
function readSeats(text: string) {
  const data = JSON.parse(text);
  return data.seats.toFixed(0);
}

console.log(readSeats('{"seats":10}'));
console.log(readSeats('{"seat":10}'));
```

### Quick checks

1. (Step 1) You write `const n = JSON.parse('3')` and rest the mouse on `n`. Does it say `number`?
2. (Step 2) `thing` is `unknown`, and you've asked whether `typeof thing === 'object'`. Can you reach for `thing.name` now?
3. (Step 3) A function deals with two kinds and ends with a plain `return 5`, with no `never` anywhere. A third kind's added. What does the inspector say?

### Goals

- Use `unknown` in place of `any`, so that you have to check before you use it.
- Use `never` to make a missed case report itself.

### Leave out

The details of type assertions, and fetching data over the network, which is the next topic.

### References

<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#any>
<https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown>
<https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npx tsc` first, then run the file and see which line crashes. Rest the mouse on `data` | `npx tsc` said nothing and the program crashed. You've seen that `data` is `any` |
| 2 | Give `data` the type `unknown` and check one thing at a time as it asks. If the number can't be read, say "can't read the places" | None of five texts crashes it. The good one shows 10. A missing entry, places given as text, `null` and `3` all show that sentence |
| 3 | Write a `switch` that turns the three statuses into labels, with `never` guarding the last branch. Then add `'refunded'` | Nothing is reported before you add it. Afterwards it says at once that `"refunded"` doesn't fit `never`. Handle it and the error goes |

### Tutor notes and answer key (for the AI only)

**Step 1**

Some things can't be known in advance, such as data read out of a piece of text. `any` means stop checking. `JSON.parse` returns an `any`. I didn't write it, and it still gets in without a sound.

If I'm stuck: which call crashed? What's the entry called in that text? Does the type of `data` say it has `seats`?

Ask before moving on: Strict checking is on. Why did it still say nothing?

Listen for: Strict checking is about an `any` you didn't write and it couldn't work out. This one is stated openly as what `JSON.parse` returns.

**Step 2**

`unknown` holds anything too, but won't let me use it until I've checked. The order is: is it an object, is it `null`, does it have that entry, is the entry a number. `typeof null` is `'object'` as well, so `null` needs its own check. Have me add three calls: `'{"seats":"10"}'`, `'null'` and `'3'`.

If I'm stuck: write `const data: unknown = …` and read what it reports at once. First question: `typeof data === 'object' && data !== null`. Second: `'seats' in data`. Third: `typeof data.seats === 'number'`. Join them with `&&`.

Ask before moving on: Both `any` and `unknown` can hold anything. Where do they differ?

Listen for: When you take it out and use it. With `any` you use it freely and only find out when it runs. With `unknown` you have to check.

**Step 3**

`never` means there's no possible value. Once every case is handled, `never` is what's left. In `default`, write `const missed: never = status;`. With everything handled it isn't reported. Miss one and that one falls through to here and is.

If I'm stuck: write the three statuses as a union type, one `case` each, each with its own `return`. In `default`, put that line first and then throw an error. Add `'refunded'` to the type only, and run the check.

Ask before moving on: The types have been checked. Why throw an error in `default` as well?

Listen for: Real data may come from outside with a value the type doesn't have. Something has to stop it at runtime.

**Watch for**

Turning `unknown` straight back with `data as Course`, which jumps over every check. Checking for an object and forgetting `null`. Writing `default: return ''` in the `switch`, after which nobody will ever know a case was missed.

### Quick check answers (for the AI only)

1. No, it says `any`. The text isn't read until the program runs, so nobody knows yet what's in it.
2. Not yet. `null` answers `'object'` too, and there may not be a `name` in it. Ask about both first.
3. Nothing, and the third kind quietly gets 5. If what's left goes into a `never`, it's only quiet when every kind's been dealt with.

### Explain it back

1. You take over a project with two hundred `any`s in it. What do you do?
2. What's the difference between `any` and `unknown`?

For the AI only: Not all at once. Stop new ones first, then start where things go wrong most often and where data comes in from outside. Both can hold anything. With `any` TypeScript stops checking. With `unknown` you have to check what it is before you use it.

### Next

Can you trust the type of API data?
