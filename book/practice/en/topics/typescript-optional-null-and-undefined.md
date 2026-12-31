---
name: Optional, null and undefined
line: One person didn’t leave a phone number, and the program fell over on their line.
need: Writing object types
time: 30 min
out: A list of names that survives a blank
where: ts-signup
checked: 2026-12-25
---
## Explanation

There’s a box on the medical form for allergies.

One person has written “none”. Another has left it empty. The nurse looks up and asks the second one: is that no allergies, or did you not see the question?

### Left blank, and “none”

Save this as `form.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type Form = {
  who: string;
  allergy: string | null;
  coffee?: number;
};

const forms: Form[] = [
  { who: 'Nadia', allergy: null, coffee: 0 },
  { who: 'Tom', allergy: 'peanuts' },
];

for (const form of forms) {
  console.log(form.who, form.allergy, form.coffee);
}
```

It prints:

```text
Nadia null 0
Tom peanuts undefined
```

The allergy box is `string | null`. Read the bar as “or”. This box has to be filled in, either with what it is, or with `null`, which means we asked and there aren’t any. Skip it and the inspector stops you there and then.

Cups of coffee a day has a question mark after its name. That whole box can be left out. Tom left his out, so what you get when you read it is `undefined`.

One is a “none” that somebody took the trouble to write. The other is a space nobody has touched. A doctor hearing those two answers does rather different things next.

### Pick it up and use it

Now you’d like the cups printed with one decimal place. Replace the last three lines with:

```ts
for (const form of forms) {
  console.log(form.who, form.coffee.toFixed(1));
}
```

Don’t run it yet. Ask the inspector:

```text
$ npx tsc --noEmit form.ts
form.ts:13:25 - error TS18048: 'form.coffee' is possibly 'undefined'.
```

`possibly`. It isn’t saying this is broken now. It’s saying there’s a kind of person who’ll trip on this line. Run it anyway, and Nadia gets across while Tom’s on the floor:

```text
$ node form.ts
Nadia 0.0
TypeError: Cannot read properties of undefined (reading 'toFixed')
```

Anyone who’s written JavaScript has probably met `Cannot read properties of undefined`, usually on somebody else’s computer.

### Fill it in for them

Say we count two cups a day for anyone who left it out. There are two common ways to write that, so try both. Replace the last three lines with:

```ts
for (const form of forms) {
  const a = form.coffee || 2;
  const b = form.coffee ?? 2;
  console.log(form.who, a, b);
}
```

```text
$ node form.ts
Nadia 2 0
Tom 2 2
```

Tom left it blank and gets 2 both ways. No problem there. Now look at Nadia. She doesn’t touch the stuff, she honestly wrote down 0, and `||` has her on two cups a day.

`||` asks whether the thing in front counts for anything. `0`, empty text and `false` don’t, as far as it’s concerned. `??` only asks whether there’s nothing there, and steps in for `null` and `undefined` alone. When you’re filling in a blank for somebody, use the two question marks.

There’s a lookalike, `?.`, for reaching further in. `form.allergy?.length` measures the word if there’s an allergy. If there isn’t, it stops right there and gives you `undefined`. Nobody trips. You’ll often see a `??` after it to finish the sentence.

### Vouching for them

There’s a short cut, and it’s only one character. Replace the last five lines with:

```ts
for (const form of forms) {
  console.log(form.who, form.coffee!.toFixed(1));
}
```

There’s an exclamation mark after `coffee` now. The inspector goes quiet:

```text
$ npx tsc --noEmit form.ts
$ node form.ts
Nadia 0.0
TypeError: Cannot read properties of undefined (reading 'toFixed')
```

And the program falls over at Tom, same as before. The exclamation mark checks nothing. It’s you telling the inspector that you’ll vouch for this one, somebody filled it in. It takes your word and stops asking.

You can do that now and then, when you’re able to say what you’re going on. If you’re adding one to get rid of a red line, that red line was about Tom.

### A question mark on every box?

Mark everything optional and the form’s a breeze to fill in. Nobody ever gets stopped. After that, everyone who uses it has to pause at every single box and look whether there’s anything in it.

The person filling it in saves a minute once. The people reading it lose one every day. To decide about a box, ask whoever has to use it: without this, can you still do your job?

## Topic · Optional, null and undefined

### Before we start

1. One cell in a table is empty. What could the reasons be?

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

Create `optional.ts`:

```ts
type Student = { name: string; phone?: string; cancelledAt: string | null };

const students: Student[] = [
  { name: 'Lin', phone: '0491 570 006', cancelledAt: null },
  { name: 'May', phone: '', cancelledAt: '2026-12-01' },
  { name: 'Zhou', cancelledAt: null },
];

function lastDigits(student: Student) {
  return student.phone.slice(-3);
}

for (const student of students) console.log(student.name, lastDigits(student));
```

### Quick checks

1. (Step 1) You make an object and don't mention `cancelledAt` at all. Is that reported if the type says `cancelledAt: string | null`? And if it says `cancelledAt?: string`?
2. (Step 2) `const label = note ?? 'No note'`, and `note` is `''`. What's in `label`?
3. (Step 3) You write `seats.find(…)!.price`, and there's no such seat. Who notices, the inspector or the program?

### Goals

- Use a type to say which entry may be missing.
- Deal with a value that may be missing before using it.

### Leave out

`exactOptionalPropertyTypes`, and empty values in databases.

### References

<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#optional-properties>
<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#null-and-undefined>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read the types and guess who will crash the program. Run it, then run `npx tsc` | The program stops at Zhou. `npx tsc` points at `student.phone` and says it may be `undefined` |
| 2 | Show "no phone" for anyone who didn't leave one. Use `??` first, then swap in `\|\|`, and compare May's line | All three are printed, and you can say why May's line changed |
| 3 | Use `find` to look for Chen and print the name. If there's no such person, say "nobody by that name" | It doesn't crash, `npx tsc` reports nothing, and there's no `!` in the code |

### Tutor notes and answer key (for the AI only)

**Step 1**

The question mark in `phone?` means the entry can be left out. `string | null` means it must be written, but may be written as empty. Reading an entry that was left out gives `undefined`. `null` is a "none" that somebody wrote on purpose.

If I'm stuck: which of the three has no `phone`? Whose name was the last one printed? possibly 'undefined' means it may not be there.

Ask before moving on: Why isn't `cancelledAt` written with a question mark too?

Listen for: `null` makes everyone say "not cancelled". It can't simply have been forgotten.

**Step 2**

`?.` goes further in only if there's something there. `??` uses what follows when there's nothing in front. `??` is only about `null` and `undefined`. `||` also treats empty text, `0` and `false` as nothing.

If I'm stuck: `student.phone?.slice(-3)`, followed by `?? 'no phone'`. Then change only those two characters and run it again.

Ask before moving on: There are `0` places and the code says `seats || 10`. What happens?

Listen for: It becomes 10, and a full course opens again. Use `??` for numbers.

May left empty text. Whether that counts as leaving a number is for people to decide. The type can't.

**Step 3**

`find` may find nobody, so the type it returns includes `undefined`. Give me only the requirement here. Writing `!` after a name is vouching that it's there. TypeScript believes it and stops checking, and if it isn't there the program still crashes.

If I'm stuck: keep what you found in a variable first. Use `if` to see whether there's anything in it. `if (!found) … else …`

Ask before moving on: When is `!` all right?

Listen for: When you really are certain and can write down why. Usually an `if` is better, and it lets you say something sensible.

**Watch for**

Adding `!` the moment it says possibly undefined. Putting a question mark on every entry to save effort, which means checking at every use. Testing with `if (student.phone)`, which shuts out empty text as well without anyone noticing.

### Quick check answers (for the AI only)

1. Yes with the first, because it has to be there, even if it's only `null`. No with the second, because the question mark says it can be left out.
2. The empty text. `??` only steps in for `null` and `undefined`. With `||` you'd have got `'No note'`.
3. The program, by falling over. The `!` checks nothing. It only tells the inspector not to ask.

### Explain it back

1. For the "notes" box on a form, would you use a question mark, `null` or empty text?
2. What does the question mark mean in `phone?: string`?

For the AI only: Any of them, as long as the whole project agrees and says which one means "not filled in". Leaving the entry out is common. The property may be missing, so reading it gives a string or undefined and both have to be handled.

### Next

Union and literal types
