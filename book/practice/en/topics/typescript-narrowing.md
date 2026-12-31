---
name: Narrowing
line: Find out which one it is, and then you can use it.
need: Writing union types
time: 35 min
out: An enrolment result that says the right thing whether it worked or not
where: ts-signup
checked: 2026-12-25
---
## Explanation

Nine at night and the doorbell goes. You’re in your pyjamas, so you have a look through the peephole first.

If it’s the courier, you fetch the parcels that need to go back. If it’s the woman from downstairs, she’s probably here to borrow something. Shout “Your parcels are right here!” through the door without looking, and she’ll stand there in her slippers wondering whether to mention the lemon.

### Shouting without looking

Save this as `door.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type Visitor =
  | { who: 'courier'; parcels: number }
  | { who: 'neighbour'; borrow: string };

function answer(visitor: Visitor) {
  return `${visitor.parcels} to go back, here you are`;
}

console.log(answer({ who: 'courier', parcels: 2 }));
console.log(answer({ who: 'neighbour', borrow: 'lemon' }));
```

```text
$ node door.ts
2 to go back, here you are
undefined to go back, here you are
$ npx tsc --noEmit door.ts
door.ts:6:21 - error TS2339: Property 'parcels' does not exist on type 'Visitor'.
  Property 'parcels' does not exist on type '{ who: "neighbour"; borrow: string; }'.
```

The bar in the type says there’s one of two people outside. The error has two lines. The first says no. The indented one says why: the neighbour sort has no `parcels`.

It doesn’t know who’s at the door. And you haven’t told it that you looked.

### The peephole is an if

Replace line 6 with:

```ts
  if (visitor.who === 'courier') return `${visitor.parcels} to go back, here you are`;
  return `You need a ${visitor.borrow}? One moment`;
```

```text
$ npx tsc --noEmit door.ts
$ node door.ts
2 to go back, here you are
You need a lemon? One moment
```

There’s nothing new to write. It’s an everyday `if`. You asked “Is that the courier?” and the inspector was standing next to you, listening. In the part where the answer is yes, only the courier can be outside, and couriers have `parcels`. By the next line the courier’s been dealt with, so it can only be the neighbour, and she has `borrow`.

Rest the mouse on `visitor` in each of those two lines and you’ll see two different types. It’s one name, but the further you go the fewer people it could be. That’s narrowing.

You can ask that question because both sorts have a `who`, each with a different word in it. It’s like a name badge. Everyone wears one, and a glance tells you who they are. When you design a type like this, hand out the badges first.

### No badge

Some things have nowhere to pin one. Ask people which floor they live on and one says 3, another says B1. Create `floor.ts`:

```ts
function floorName(floor: number | string) {
  if (typeof floor === 'number') return `Level ${floor}`;
  return `Basement, ${floor.toUpperCase()}`;
}

console.log(floorName(3));
console.log(floorName('b1'));
```

It prints:

```text
Level 3
Basement, B1
```

`typeof` asks what kind of thing it is. A number answers `'number'` and text answers `'string'`. Once you’ve asked, you can put it in capitals with an easy mind.

This doorman’s eyesight only goes so far, though. Show him a row of things and he says `'object'`. Show him `null` and he says `'object'` again. To recognise a row you need somebody else, `Array.isArray(x)`.

### A blank note under the door

Sometimes there’s nobody outside, but there might be a note under the door. Create `note.ts`:

```ts
function unfold(note: string | null) {
  if (note) return `The note says: ${note}`;
  return 'No note';
}

console.log(unfold('Returned your lemon'));
console.log(unfold(''));
console.log(unfold(null));
```

It prints:

```text
The note says: Returned your lemon
No note
No note
```

The second time, somebody really did crouch down and push a piece of paper through. They just forgot to write on it. You told them there was no note.

`if (note)` asks whether the thing counts for anything. In JavaScript empty text doesn’t, so it went the same way as nothing at all. The inspector won’t mention it. The types are right on both paths. It’s your question that was wrong.

If you want to know whether there’s a note, ask exactly that: `note !== null`. There’s a blank note among the numbers, too.

### Skip the peephole and just say so?

If looking first feels like a bother, you could write `(visitor as { who: 'courier'; parcels: number }).parcels`. `as` tells the inspector there’s no need to look, it’s the courier, take my word for it.

It takes your word. If it’s really the neighbour, you’re back where you started, offering her `undefined` parcels.

## Topic · Narrowing

### Before we start

1. A function might succeed or it might fail. What would you have it give back?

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

Create `narrow.ts`:

```ts
type Result =
  | { ok: true; seat: number }
  | { ok: false; reason: string };

function signUp(name: string, taken: number): Result {
  if (!name) return { ok: false, reason: 'no name given' };
  if (taken >= 10) return { ok: false, reason: 'full' };
  return { ok: true, seat: taken };
}

function show(result: Result) {
  return `You're in, seat ${result.seat}`;
}

console.log(show(signUp('Lin', 3)));
console.log(show(signUp('Zhou', 10)));
```

Seats are numbered from 0.

### Quick checks

1. (Step 1) A pet is `{ kind: 'dog'; tricks: number }` or `{ kind: 'fish'; tank: string }`. Which can you use without asking first, `pet.kind` or `pet.tricks`?
2. (Step 2) Inside `if (result.ok)`, what does TypeScript know?
3. (Step 3) What does `if (seat)` do with seat `0`?

### Goals

- Use an `if` to tell TypeScript which kind you have.
- Stay out of the trap where 0 is taken for nothing.

### Leave out

Writing your own type guards, which the topic on API data covers. `instanceof` and classes.

### References

<https://www.typescriptlang.org/docs/handbook/2/narrowing.html>
<https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, then run `npx tsc` and make sense of both lines of its message | Zhou didn't get in, but it prints "seat undefined". You can say which kind of result the second line is about |
| 2 | Change `show` to give the seat on success and the reason on failure | Both lines say the right thing and `npx tsc` reports nothing |
| 3 | Write `toList(value: string \| string[])`: give it one name or a row of names and always get a row back | `toList('Lin')` and `toList(['Lin', 'Zhou'])` both return an array, with no errors |
| 4 | Write `seatText(seat: number \| null)`: say the seat number if there is one, or "not allocated yet". Try `0`, `3` and `null` | All three are right, and `0` prints "Seat 0" |

### Tutor notes and answer key (for the AI only)

**Step 1**

`Result` is one of two kinds. Entries both kinds have can be used any time. For an entry only one has, you ask first. The first line of the error says what's not allowed and the second says why: the failed kind has no `seat`.

If I'm stuck: read each kind out loud. Which one has no `seat`? Which entry do both have?

Ask before moving on: Both have `ok`. What's special about it?

Listen for: In one it's always `true` and in the other it's always `false`, so it tells them apart.

**Step 2**

You asked with an `if`, so inside those braces it knows which kind it is. That's narrowing. There's no new syntax. It follows your ordinary checks.

If I'm stuck: return the first sentence inside `if (result.ok)`. After the `if` it must be the other kind. Rest the mouse on `result` in both places and compare the types.

Ask before moving on: Rest the mouse on `result` inside the `if`. What do you see?

Listen for: Only the successful kind.

**Step 3**

These aren't objects, so there's no shared entry to look at. Text and arrays need another way to tell them apart. `typeof value === 'string'` recognises text. For arrays use `Array.isArray(value)`, because `typeof` says `'object'`.

If I'm stuck: deal with one name first. How do you turn one name into a row? What's left must be an array, so return it.

Ask before moving on: Why not skip the check and write `value.map(...)`?

Listen for: Text has no `map`. It's reported, and it would crash when run.

**Step 4**

State only the requirement, let me write it, then have me try `0`. `if (seat)` treats `0` and empty text as nothing. TypeScript won't mention it, because the types are right and the meaning is wrong.

If I'm stuck: have you tried all three values? Which way did `0` go? Ask what you actually want to know: `seat !== null`.

Ask before moving on: Why didn't TypeScript stop this mistake?

Listen for: `0` is a number, so the type is right. It doesn't know your seats start at 0.

**Watch for**

`{ ok: boolean; seat?: number; reason?: string }`, which leaves you guessing every time and allows a result with both or neither. Using `as` to claim it's the successful kind and skipping the check. Using an entry outside the `if` when only the kind inside it has that entry.

### Quick check answers (for the AI only)

1. `pet.kind`, because both sorts have it. For `tricks` you have to find out first that it's a dog.
2. That it's the one that worked. So there's a `seat`, and there isn't a `reason`.
3. It takes it for no seat, because 0 counts as false, and goes the other way. Ask what you want to know, `seat !== null`.

### Explain it back

1. Why is it better to write the result as two kinds than as one with a question mark on everything?
2. How does TypeScript know which case it is?

For the AI only: Impossible combinations can't be written, and whoever uses it has to ask whether it worked. You check a shared field such as `ok` in an `if`. Inside that branch the union is narrowed to the matching kind.

### Next

Typing functions
