---
name: A first look at generics
line: One function for courses and for students, without forgetting which is which.
need: Typing functions
time: 35 min
out: Two small functions that take anything and stay clear about it
where: ts-signup
checked: 2026-12-25
---
## Explanation

There’s a bag at the very bottom of the freezer. It’s white, rock hard and quite heavy.

Nobody in the house remembers what it is. And yet, on the day it went in, you knew perfectly well.

### In goes bolognese, out comes a bag of something

Save this as `freezer.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
function freeze(thing: any) {
  return { thing, day: 3 };
}

const bag = freeze({ dish: 'bolognese', serves: 4 });
console.log(bag.thing.dish, bag.thing.sevres);
```

```text
$ npx tsc --noEmit freezer.ts
$ node freezer.ts
bolognese undefined
```

`serves` is spelt wrong and the inspector said nothing.

If the freezer has to take anything, `any` is the least effort. You read it as “anything goes”. What it does is “stop checking”. The bolognese goes in and comes out as a bag of anything at all, and after that nobody’s looking, whatever you get wrong.

### Switch to clear bags

Change line 1 to:

```ts
function freeze<T>(thing: T) {
```

```text
$ npx tsc --noEmit freezer.ts
freezer.ts:6:39 - error TS2551: Property 'sevres' does not exist on type '{ dish: string; serves: number; }'. Did you mean 'serves'?
```

It still freezes anything, but now you can see through the bag, and it’s bolognese.

`<T>` sets aside a blank and calls it T. `thing: T` says that whatever goes in fills the blank. So in the bag you get back, `thing` is of that same kind. Nobody had to fill it in by hand. It happened the moment the bolognese went in.

Leaving a blank to be filled in at the time of use is called a generic. T is only a name. `Food` would work too, but people are used to a single letter.

You’ve been using these all along. `string[]` has a full name, `Array<string>`, a row of things, with the angle brackets saying a row of what. `Promise<number>` is another. Wait for it and you’ll get a number.

Now and then it can’t fill in the blank. A fresh `new Map()` is empty, with no bolognese to look at, so you write the brackets yourself: `new Map<string, number>()`.

### This shelf only takes things with a date on

Say you want a function that takes two things and picks the one that’s been in there longer. Create `older.ts`:

```ts
function older<T>(a: T, b: T) {
  return a.day < b.day ? a : b;
}

const soup = { day: 3, dish: 'chicken soup', bones: true };
const cake = { day: 9, dish: 'banana bread', bones: false };
console.log(older(soup, cake).dish);
```

```text
$ npx tsc --noEmit older.ts
older.ts:2:12 - error TS2339: Property 'day' does not exist on type 'T'.
older.ts:2:20 - error TS2339: Property 'day' does not exist on type 'T'.
```

T could be anything. It could be an ice cube. There’s no date on an ice cube, so how would you compare them?

So say it at the door. Bring what you like, as long as it’s dated. Change line 1 to:

```ts
function older<T extends { day: number }>(a: T, b: T) {
```

```text
$ npx tsc --noEmit older.ts
$ node older.ts
chicken soup
```

Read `extends` here as “has at least”. It must have at least a `day` that’s a number, and what else it has is up to you. The chicken soup that comes back is the same chicken soup. `dish` is there, and so is `bones`.

If someone turns up with ice cubes, `older('ice', 'ice')`, the error lands on their line.

### Not everything needs a bag

Once you’ve got the hang of it, every function starts to look as if it wants angle brackets. There’s a simple test. Count how many times T appears.

In `freeze` it goes in once and comes out once, and T is the string tied between the two. If T shows up on one parameter and is never mentioned again, there’s nothing tied to the other end. Use an ordinary type, and readers have one letter less to puzzle over.

If it’s a freezer just for bolognese, write bolognese. There’ll be time to change the bags when a second thing really does need freezing.

## Topic · A first look at generics

### Before we start

1. Have you seen the angle brackets in `Array<string>` or `Promise<number>`? What do you think they mean?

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

Create `generic.ts`:

```ts
type Course = { id: string; name: string; seats: number };

const courses: Course[] = [
  { id: 'c1', name: 'English', seats: 10 },
  { id: 'c2', name: 'Chemistry', seats: 8 },
];

function last(list: any[]) {
  return list[list.length - 1];
}

const course = last(courses);
console.log(course.nmae);
console.log(last(['Lin', 'Zhou']));
```

### Quick checks

1. (Step 1) A function takes `any[]` and hands back one of them. You get a number and write `.toUpperCase()` after it. Does the inspector say anything?
2. (Step 2) With `function last<T>(list: T[])`, you call `last([3, 5])` and then `last(['a'])`. What's `T` each time?
3. (Step 3) What does `<T extends { id: string }>` restrict?

### Goals

- Read angle brackets, and write a simple generic function.
- Tell when you don't need a generic.

### Leave out

Conditional types, mapped types, generic classes and default type parameters.

### References

<https://www.typescriptlang.org/docs/handbook/2/generics.html>
<https://www.typescriptlang.org/docs/handbook/2/functions.html#guidelines-for-writing-good-generic-functions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, then run `npx tsc`, and find the mistake nobody noticed | You've seen `undefined`, and `npx tsc` said nothing. Resting the mouse on `course` shows `any` |
| 2 | Replace `any` with a generic, and state that it may return nothing | `npx tsc` reports the misspelt `nmae`. Once that's fixed, `course` shows `Course \| undefined` |
| 3 | Write `byId(list, id)`, which finds courses or students by ID. Then try it on a row of names | It finds both courses and students. `byId(['Lin'], 'c1')` is reported, and you can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

When a function should take anything, `any` is the first idea. Look at the price first. `any` spreads. A course goes in, "anything" comes out, and nothing after that is checked.

If I'm stuck: which line printed `undefined`? Is that name spelt right? Rest the mouse on `course`.

Ask before moving on: Does TypeScript know it's a course on the way in? And on the way out?

Listen for: It knows on the way in and has forgotten by the way out. We want it to remember.

**Step 2**

A generic leaves a blank for a type and fills it in when it's used. Read `function last<T>(list: T[]): T | undefined` as: give me a row of something and I'll give you one of the same, or possibly nothing. `T` is only a name. It works out what it is from the call.

If I'm stuck: the angle brackets go after the function's name and say "I have a blank called T". Use that `T` in both the parameter and the return type. What's the last item of an empty array? Once `nmae` is fixed it also says it may be `undefined`, so handle that with `?.` or `if`.

Ask before moving on: Do you have to write `last<Course>(courses)`?

Listen for: No, it can tell from `courses`. Write it only when it can't, as in `new Map<string, number>()`.

**Step 3**

Sometimes you can't take just anything. To find something by ID, it has to have one. `<T extends { id: string }>` puts a condition on the blank: anything you like, as long as it has a text `id`.

If I'm stuck: write it without the condition and see where it objects. It says `id` may not be there, so require it. Use `find` inside.

Ask before moving on: Why not just write the parameter as `{ id: string }[]`?

Listen for: Then what you find has only an `id`, and the name and seats are forgotten again. With `T`, everything it had is still there.

**Watch for**

Making every function generic. If `T` appears only once you probably don't need it. Three or more single letters, which nobody can read. A name like `TItem` is fine. Writing `as any` inside the function to keep it quiet.

### Quick check answers (for the AI only)

1. No. What you get back is `any`, so nobody's checking. It falls over when it runs.
2. `number`, and then `string`. Whoever calls it decides, by what they hand in.
3. Whatever comes in has to have at least an `id`, and it has to be text. What else it has is up to you.

### Explain it back

1. A function only ever handles courses. Should it be generic?
2. What problem do generics solve?

For the AI only: No. Change it when a second kind of thing really needs it. They let one function work with many types without losing the information. What comes out has the same type as what went in.

### Next

Pick, Omit, Partial and Record
