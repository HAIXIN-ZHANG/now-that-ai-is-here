---
name: Union and literal types
line: There are only three statuses. Don’t leave room for a fourth.
need: Writing object types
time: 30 min
out: An enrolment status that speaks up when one letter’s wrong
where: ts-signup
checked: 2026-12-25
---
## Explanation

Work is ordering T-shirts. An email goes round asking everybody for their size.

Back come L, l, large, large but not huge, same as last year. One person has sent his waist measurement.

### Too much room to write

Save this as `shirt.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type Size = string;
type Order = { who: string; size: Size };

const orders: Order[] = [
  { who: 'Nadia', size: 'M' },
  { who: 'Tom', size: 'l' },
];

function shelf(size: Size) {
  if (size === 'S') return 'left shelf';
  if (size === 'M') return 'middle shelf';
  if (size === 'L') return 'right shelf';
  return 'no such size';
}

for (const { who, size } of orders) {
  console.log(who, shelf(size));
}
```

```text
$ npx tsc --noEmit shirt.ts
$ node shirt.ts
Nadia middle shelf
Tom no such size
```

The inspector has nothing to say, and Tom has nothing to wear.

Line 1 gives `string` another name, `Size`. It sounds good. Inside, it’s still any text you like. A lower-case `l` is text. So is “same as last year”. What could it possibly object to?

### Three boxes to tick

The smart move is never to hand out a blank line. Print three boxes and let people tick one. Change line 1 to:

```ts
type Size = 'S' | 'M' | 'L';
```

```text
$ npx tsc --noEmit shirt.ts
shirt.ts:6:17 - error TS2820: Type '"l"' is not assignable to type 'Size'. Did you mean '"L"'?
```

It’s even asked him which box he was going for.

When `'S'` turns up where a type goes, it doesn’t mean “some text”. It means this one letter and nothing else. That’s a literal type. Join a few with bars and you get “one of these”, which is a union type.

You’ll like it even more while you’re typing. Type a quote after `size:` and the editor lays out all three for you to pick from. Anyone hoping to send a waist measurement has nowhere to put it.

The two sides of the bar can also be different sorts of thing. With `number | string`, one person’s floor is 3 and another’s is `'B1'`. Then you have to find out which you’ve got before you can use it, and that’s the next topic.

### Pencil and pen

With the three boxes printed, some people still get stopped at the door and feel hard done by. Create `pen.ts`:

```ts
type ShirtSize = 'S' | 'M' | 'L';

let pencil = 'M';
const pen = 'M';

const first: ShirtSize = pen;
const second: ShirtSize = pencil;
```

```text
$ npx tsc --noEmit pen.ts
pen.ts:7:7 - error TS2322: Type 'string' is not assignable to type 'ShirtSize'.
```

They both say M. Only line 7 is turned away.

`const` is a pen. Once it’s written it won’t change, so the inspector took one look and noted `'M'`. `let` is a pencil. For all it knows you’ll rub that out later and put your waist size. The most it dares write down is “text goes here”, and some text or other can’t be guaranteed to be one of three.

So the message isn’t saying you filled it in wrong. It’s saying it can’t be sure. Recognise that and you’ll save yourself a good deal of time glaring at a perfectly good `'M'`.

The answer is to say so up front: `let pencil: ShirtSize = 'M';`. It’s still a pencil, but from now on it can only be changed to one of the three.

There’s one more place that looks like pen and is really pencil. When you make an object with `const`, you can’t swap the object, but you can still change what’s inside it. You’ll run into one in the exercise. Don’t be too quick to blame it.

### It doesn’t know if you printed the right boxes

You’re the one who printed those three. This year there’s an XL and nobody added a box. Along comes a big bloke with nothing to tick, and this time it’s the form that’s wrong.

Before you print, find out how many there really are. If the list isn’t fixed and grows every day, like people’s names or what’s on the menu, be honest and leave a blank line. Three to five that stay put for years are worth printing as boxes.

## Topic · Union and literal types

### Before we start

1. What statuses can an enrolment have? What would you use to represent them?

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

Create `status.ts`:

```ts
type Signup = { name: string; status: string };

const signups: Signup[] = [
  { name: 'Lin', status: 'paid' },
  { name: 'Zhou', status: 'waitting' },
  { name: 'May', status: 'cancelled' },
];

function label(status: string) {
  if (status === 'paid') return 'Paid';
  if (status === 'waiting') return 'On the waiting list';
  return 'Cancelled';
}

for (const signup of signups) console.log(signup.name, label(signup.status));
```

### Quick checks

1. (Step 1) You write `if (status === 'piad')`. Is that reported when `status` is a `string`? And when it's `'paid' | 'waiting'`?
2. (Step 2) The type's `'sat' | 'sun'`, and somebody hands over `'Sat'`. Does that fit?
3. (Step 3) In `const next = { status: 'paid' }`, is `status` the type `'paid'` or `string`?

### Goals

- Use a few fixed words in place of any text at all.
- Read "Type 'string' is not assignable to type 'Status'" and know where to go and fix it.

### Leave out

Enums and template literal types.

### References

<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types>
<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types>
<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-inference>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and look at Zhou's line, then run `npx tsc` | Zhou is waiting but it prints "Cancelled". `npx tsc` doesn't say a word |
| 2 | Write a `Status` with only three values, use it in the two places that need it, and fix the spelling | The error points at `waitting` and has guessed `waiting`. After the fix Zhou shows "On the waiting list" |
| 3 | First make a separate `next`: Chen, paid. Then add it to `signups`. Read the error and fix it one way | All four are printed and `npx tsc` reports nothing. You can say why it was refused at first |

### Tutor notes and answer key (for the AI only)

**Step 1**

Only look in this step, change nothing. To TypeScript, `'waitting'` is a perfectly good piece of text.

If I'm stuck: which of the three lines is wrong? What status does Zhou have? Follow it through `label`. Which line does it land on?

Ask before moving on: In a real enrolment system, how would this mistake come to light?

Listen for: Most likely Zhou rings up to ask why the place was cancelled.

**Step 2**

A type can be one fixed word. That's a literal type. The bar means "or", one of several, which is a union type. The line is `type Status = 'paid' | 'waiting' | 'cancelled';`. Both `status` in `Signup` and the parameter of `label` need it.

If I'm stuck: write that line first. Then find the two statuses still marked `string`. Type a quote inside `label` and see whether the editor offers three choices.

Ask before moving on: What happens if you write `status === 'payed'` in `label`?

Listen for: That's reported as well. It isn't one of the three, so the two can never be equal.

**Step 3**

Let me write it my own way first and wait for the error. What's inside an object can still change, so it's taken as `string` and not as `'paid'`.

If I'm stuck: read the last line of the error. What doesn't fit where? Can you tell it from the start that `next` is a `Signup`? The other way is `status: 'paid' as const`, meaning this exact word and it won't change.

Ask before moving on: Which of the two fixes would you choose?

Listen for: Usually `const next: Signup`, since that catches mistakes in the other entries too.

**Watch for**

`status: string | 'paid'`, which is still any text at all. Silencing the error with `as Status`, which asks it to trust you, so a spelling mistake goes unmentioned too. Expecting types to stop bad data sent by someone else. They only check the code you write.

### Quick check answers (for the AI only)

1. Not with `string`, because any text will do. With the two words it is, because it can never be `'piad'`.
2. No. It has to be one of those two exactly as written, and a capital makes it a different word.
3. `string`. You can't swap the object, but what's in it can still be changed, so it doesn't note the exact word.

### Explain it back

1. The product team wants to add "refunded". Where do you start?
2. Why not just use `string` for the status?

For the AI only: Add it to `Status` first, then see what else has to handle it. `label` won't report anything here, it'll show "Cancelled". The later topic on `never` catches that too. Any typo is still a string. With a union only the listed values are accepted, and the editor suggests them.

### Next

Narrowing
