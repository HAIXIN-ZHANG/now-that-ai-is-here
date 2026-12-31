---
name: Pick, Omit, Partial and Record
line: One type copied out three times. When it changes, one copy always gets missed.
need: Writing object types and union types
time: 30 min
out: One student type, with the form and the edit types made from it
where: ts-signup
checked: 2026-12-25
---
## Explanation

A man had his portrait done at the weekend market and hung it in the lounge room. Everyone who visits says it’s just like him.

Then he cut off his ponytail. The one in the portrait didn’t.

There’s a mirror in the lounge room as well. The one in there had his cut the same afternoon.

### A hand-made copy doesn’t change with you

Save this as `mirror.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type Person = {
  who: string;
  hair: 'long' | 'short';
  city: string;
  phone: string;
};

type Badge = Pick<Person, 'who' | 'city'>;

const badge: Badge = { who: 'Nadia', city: 'Hobart' };
console.log(badge);
```

At a conference everybody wears a badge with a name and a city on it. The obvious thing is to copy two lines out of `Person` and call them `Badge`. That’s having a portrait done. Whatever happens to the person later, it won’t know.

This uses `Pick`, which takes a few entries out of a type, like a mirror that only shows those two. It has nothing of its own. It is whatever `Person` is.

Change something and see. Replace line 4 with:

```ts
  suburb: string;
```

```text
$ npx tsc --noEmit mirror.ts
mirror.ts:8:27 - error TS2344: Type '"city" | "who"' does not satisfy the constraint 'keyof Person'.
  Type '"city"' is not assignable to type 'keyof Person'.
```

`keyof Person` means the names that `Person` has. You’ve asked for a reflection of `city`, and there’s no longer anything there by that name. A hand-made copy in the same spot wouldn’t say a word. It’d stay up on the wall.

### Four that come with it

TypeScript comes with a good few of these mirrors. These four get used the most:

| Written | What you get |
|---|---|
| `Pick<Person, 'who'>` | Just the name |
| `Omit<Person, 'phone'>` | Everything but the phone number |
| `Partial<Person>` | Every entry, but you can leave any of them out |
| `Record<'S' \| 'M', number>` | A lookup table, with one number each for S and M |

What you get is a type too, so you can hold another mirror up to it. To change what’s on a badge, name or city, giving only the one that changes, write `Partial<Pick<Person, 'who' | 'city'>>`. By the third layer people lose count of the angle brackets, so stop and give the middle one a name.

`Record` isn’t quite like the other three. It doesn’t reflect anyone. It’s a sheet with the boxes already ruled, waiting for you. The names of the boxes come from a union type, as many boxes as there are names. What if you leave one empty? There’s a table like that in the exercise, and it happens to be one short.

### Misspell it, and one of them won’t tell you

Give `Pick` a name that isn’t there and it’s reported straight away, as you’ve just seen. `Omit` is different. Write `Omit<Person, 'phnoe'>` and it doesn’t say a thing. It’s presumably thinking: everything except `phnoe`, sure. The phone number’s still in there.

That’s how it was designed. You’re allowed to leave out something that was never there. So when you use `Omit`, rest the mouse on the new name and check that the one that should have gone has gone.

### A mirror can’t take the real thing away

You don’t want strangers to see your phone number, so you `Omit` it. Create `phone.ts`:

```ts
type Contact = { who: string; phone: string };

const me: Contact = { who: 'Nadia', phone: '0491 570 157' };
const shown: Omit<Contact, 'phone'> = me;
console.log(shown);
```

```text
$ npx tsc --noEmit phone.ts
$ node phone.ts
{ who: 'Nadia', phone: '0491 570 157' }
```

There’s no phone number in the type. There is one on the screen, every digit of it.

You’ve tilted the mirror so it doesn’t show what’s in your hand. It’s still in your hand. Types only affect what you see as you write the code, and when the program runs they’re all gone. If you really don’t want people to see it, make something new and put in only what they may have: `const shown = { who: me.who };`.

With passwords and Medicare numbers, somebody discovers this afresh every so often.

## Topic · Pick, Omit, Partial and Record

### Before we start

1. Are the entries people fill in on the enrolment form the same as the ones stored in the system?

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

Create `utility.ts`:

```ts
type Student = { id: string; name: string; email: string; status: 'paid' | 'waiting' | 'cancelled' };
type StudentPatch = { name?: string; mail?: string };

const labels = { paid: 'Paid', waiting: 'On the waiting list' };

function update(student: Student, patch: StudentPatch): Student {
  return { ...student, ...patch };
}

const lin: Student = { id: 's1', name: 'Lin', email: 'lin@example.com', status: 'cancelled' };
console.log(update(lin, { mail: 'new@example.com' }));
console.log(labels);
```

### Quick checks

1. (Step 2) Next month `Student` gets an `email`. Will `Omit<Student, 'id'>` have it too?
2. (Step 2) A function wants a `Partial<Student>`, and you hand it `{}`. Does it take it?
3. (Step 3) You leave one entry out of a `Record<'a' | 'b', string>`. Is it reported?

### Goals

- Make other types from one type, without copying it out again.
- Use `Record` to be sure that every case is covered.

### Leave out

Writing tools like these yourself, `Readonly` and `ReturnType`.

### References

<https://www.typescriptlang.org/docs/handbook/utility-types.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, then run `npx tsc`, and find out why the email didn't change | There's an extra `mail` in the result and `email` is still the old one. `npx tsc` said nothing |
| 2 | From `Student`, make `StudentForm` (no ID and no status) and `StudentPatch` (every entry on the form, each one optional) | `npx tsc` points at `mail` and asks whether you meant `email`. After the fix the email really changes |
| 3 | Give `labels` a type, so that every status needs a label | It reports that `cancelled` is missing. Once that's added nothing is reported |

### Tutor notes and answer key (for the AI only)

**Step 1**

`StudentPatch` was copied by hand from `Student`, and one entry was copied wrong. When you merge with three dots it doesn't mention an extra entry, so the mistake stayed hidden.

If I'm stuck: how many entries are in the result, and how many should there be? Which one is new? Compare it with `Student`.

Ask before moving on: Suppose `email` is later renamed `contactEmail`. How many places need changing?

Listen for: With hand-made copies, every one. And a missed one isn't always reported.

**Step 2**

TypeScript comes with a few tools that make one type from another. When the original changes, so does what's made from it. `Pick` takes a few entries, `Omit` takes some away and `Partial` makes every entry optional. They can go inside one another.

If I'm stuck: `type StudentForm = Omit<Student, 'id' | 'status'>;`. The edit type is the form with what wrapped around it? Delete the hand-made copy.

Ask before moving on: How would you write `StudentForm` with `Pick`? Which would you choose?

Listen for: `Pick<Student, 'name' | 'email'>`. If someone later adds an internal entry to `Student`, `Omit` carries it into the form and `Pick` doesn't. `Pick` is safer for anything the outside sees.

**Step 3**

A table with one label for each status is a job for `Record`. It's `Record<type of the keys, type of the values>`. When the keys are a union type, leaving one out is reported.

If I'm stuck: the three statuses are already written in `Student`, so don't copy them. `Student['status']` gets the type of that entry. `const labels: Record<Student['status'], string> = …`

Ask before moving on: Someone adds "refunded" later. What happens?

Listen for: `labels` immediately reports one missing. Nobody has to find a blank on the page first.

**Watch for**

A misspelt name in `Omit`, which isn't reported and takes nothing away. `Pick` does report it. Layer inside layer until no one can read it. Past two, name one, or write it out. Believing `Omit` removes the entry from the data. It only changes the type. Passwords and the like have to be taken out in the code.

### Quick check answers (for the AI only)

1. Yes. It's everything in `Student` but the `id`, whatever's in there at the time. With `Pick` you'd have to name it.
2. Yes. Every entry can be left out, so all of them can. The ones you do give still have to be the right type.
3. Yes, and it says which one's missing.

### Explain it back

1. The back end sends student details to the page and must not include identity details. Is writing `Omit<Student, 'idNumber'>` enough?
2. Why derive types instead of writing them again?

For the AI only: No, that's only the type. The code itself has to pick the entries that may be sent and send those. There's one source of truth. When the original changes the derived ones follow, and mistakes show up right away.

### Next

any, unknown and never
