---
name: Object types: type and interface
line: Name the shape of a thing once, then check everything against it.
need: Reading the types TypeScript infers
time: 30 min
out: A named Course type, and an online course with one thing more
where: ts-signup
checked: 2026-12-25
---
## Explanation

There’s a poster on the lamp post. Lost dog. White, chubby, answers to Dumpling, smiles at everyone. It’s a lovely photo. Dumpling really is smiling.

There’s no phone number.

A woman from number 12 saw Dumpling this morning. She stands in front of the poster for a bit, then goes home.

### Nobody said what a poster needs

Save this as `poster.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
function read(poster) {
  return `${poster.pet}. Please call ${poster.phone}`;
}

const lost = { pet: 'Dumpling', look: 'white, chubby' };
console.log(read(lost));
```

Run it, then have the inspector read it:

```text
$ node poster.ts
Dumpling. Please call undefined
$ npx tsc --noEmit poster.ts
poster.ts:1:15 - error TS7006: Parameter 'poster' implicitly has an 'any' type.
```

It doesn’t mention the phone number. What it says is that you’ve handed it a `poster` and it doesn’t know what one looks like. If it doesn’t know which lines there should be, it can’t see that one’s missing.

### Print a stack of blank ones

So print a blank first, with the lines ruled on it. Replace all of `poster.ts` with this:

```ts
type Poster = {
  pet: string;
  look: string;
  phone: string;
};

function read(poster: Poster) {
  return `${poster.pet}. Please call ${poster.phone}`;
}

const lost: Poster = { pet: 'Dumpling', look: 'white, chubby' };
console.log(read(lost));
```

`type Poster` gives the blank form a name. It doesn’t produce a dog, and it leaves nothing behind when the program runs. Wherever you want one, write the name after a colon.

```text
$ npx tsc --noEmit poster.ts
poster.ts:11:7 - error TS2741: Property 'phone' is missing in type '{ pet: string; look: string; }' but required in type 'Poster'.
```

`missing` is what isn’t there and `required` is what has to be. Your hand’s still on the lamp post and somebody is already saying you forgot the phone number.

The same goes for a misspelt name. Change line 11 to:

```ts
const lost: Poster = { pet: 'Dumpling', look: 'white, chubby', phnoe: '0491 570 156' };
```

```text
$ npx tsc --noEmit poster.ts
poster.ts:11:64 - error TS2561: Object literal may only specify known properties, but 'phnoe' does not exist in type 'Poster'. Did you mean to write 'phone'?
```

It has even guessed what you meant to write.

### One more line: REWARD

The owner’s getting desperate and adds a reward. The blank form has no line for that. Change line 11 to:

```ts
const thanks = { pet: 'Dumpling', look: 'white, chubby', phone: '0491 570 156', reward: 500 };
```

Change the last line to `console.log(read(thanks));` and there’s no complaint. It takes the poster.

All three lines `read` wants are there, and one extra doesn’t get in its way. TypeScript compares which lines are on the paper. It doesn’t care who printed it. The lost cat poster next door would do as well, so long as it has the same three.

But `phnoe` was an extra line too. Why was that one stopped?

Because you wrote it there and then. You had a pen in your hand and a blank `Poster` in front of you, and you filled in a line the form doesn’t have. Nine times out of ten that’s a slip. `thanks` already existed, and if it has other lines there’s probably a reason. The same one extra line gets a strict look when it’s freshly written and a relaxed one when you bring something you made earlier.

### Two machines for printing forms

In other people’s code you’ll meet another way to write it:

```ts
interface Poster {
  pet: string;
  look: string;
  phone: string;
}
```

There’s no equals sign. The rest is the same, and so is the way you use it. They differ when you want something more:

| What you want | `interface` | `type` |
|---|---|---|
| Add a reward line to `Poster` | `interface Paid extends Poster { reward: number }` | `type Paid = Poster & { reward: number }` |
| Write the same name twice | No error. The two quietly become one | An error: duplicate name |
| Say “this or that” | Can’t | `type Id = string \| number` |

The middle row is the one to remember. Three hundred lines further down somebody writes another `interface Poster`, and from then on every lost dog needs one more line filled in. All they wanted was to advertise a gig.

Plenty of people use each of them, and neither is wrong. Carry on with whichever the project already has.

## Topic · Object types: type and interface

### Before we start

1. The same kind of object is written out in three places and one of them is missing an entry. How would you find out?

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

Create `course.ts`:

```ts
const english = { id: 'c1', name: 'English', seats: 10, signed: ['Lin'] };
const chemistry = { id: 'c2', name: 'Chemistry', seat: 8, signed: [] };

function describe(course) {
  return `${course.name}: ${course.seats - course.signed.length} places left`;
}

console.log(describe(english));
console.log(describe(chemistry));
```

### Quick checks

1. (Step 2) How does the position of the error differ when the type is on the function's parameter and when it's on the variable?
2. (Step 3) You have a type called `Course` and want one called `Trip` with all of that and a `bus`, which is text. How do you write it with `interface`, and with `type`?
3. (Step 3) You write an object with one entry too many straight into the brackets of the call. Does it pass?

### Goals

- Write a type for an object, so that a missing or misspelt entry is reported on the spot.
- Read `type` and `interface` in other people's code and say how they differ.

### Leave out

`class`, read-only properties and index signatures.

### References

<https://www.typescriptlang.org/docs/handbook/2/objects.html>
<https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, then run `npx tsc`, and compare what each one tells you | It prints "NaN places left". `npx tsc` complains about the parameter `course` and never mentions the misspelt entry |
| 2 | Write a `type Course`. Put it on the parameter only and see where the error is. Then put it on both variables, see where the error moves to, and fix it | You've noted the line number both times. After the fix it prints "8 places left" and nothing is reported |
| 3 | Rewrite it as an `interface`, then make an `OnlineCourse` with an extra `url` and pass one to `describe` | Leaving out `url` is reported. With it, `describe` works without a change |

### Tutor notes and answer key (for the AI only)

**Step 1**

A function's parameter has no value to infer from. Without a type it knows nothing. implicitly has an 'any' type means: you didn't say, so I'm treating it as anything at all. When it could be anything, a wrong name inside can't be spotted.

If I'm stuck: which course came out wrong? Which line does `npx tsc` name? Does that line say what a course looks like?

Ask before moving on: Why didn't it notice that `seat` is a letter short?

Listen for: Nobody told it which entries a course should have, so it had nothing to compare with.

**Step 2**

Give the shape of a course a name: `type Course = { id: string; … };`. With the type on the parameter, the error is on the call. With it on the variable, the error is on the wrong entry, and it asks whether you meant `seats`. The nearer the mistake, the easier it is to find.

If I'm stuck: what type is each of the four entries? `signed` is a row of text. On the variable it's `const chemistry: Course = { … }`.

Ask before moving on: Which of the two errors told you at a glance what to change?

Listen for: The second. It points straight at the wrong name.

**Step 3**

`interface Course { … }` describes an object too, without the equals sign. To add an entry, `interface` uses `extends` and `type` uses `&`. Either will do for an object, so follow the project. "One of these" can only be written with `type`.

If I'm stuck: `interface OnlineCourse extends Course { url: string }`. Don't copy the original entries. Pass the online course straight into `describe(...)`.

Ask before moving on: The online course has an extra `url`. Why does `describe` still take it?

Listen for: It only looks for the entries it needs. Extras don't matter. TypeScript compares shapes, not names.

**Watch for**

Writing a new object directly in the call with an extra entry, getting an error, and deciding extras aren't allowed. Fresh objects are checked more strictly, to catch misspelt names. Declaring the same `interface` twice, which merges them silently, while two `type`s with one name are reported. Spending a long time arguing over which to use. Consistency within the project is enough.

### Quick check answers (for the AI only)

1. On the parameter, the error's on the line that calls the function. On the variable, it's where the object was written, next to the mistake.
2. `interface Trip extends Course { bus: string }`, or `type Trip = Course & { bus: string }`.
3. No. Freshly written, one too many is taken for a slip. Put it in a variable first and it passes, because everything that's wanted is there.

### Explain it back

1. Half the team writes `type` and half writes `interface`. What do you suggest?
2. What's the difference between `type` and `interface`?

For the AI only: For objects there's little in it. Put one in the team's conventions, use `type` for "one of these", and don't rewrite old code for this. Both describe an object. An interface can be extended and reopened later. A type can also describe a union, and it can't be reopened.

### Next

Optional, null and undefined
