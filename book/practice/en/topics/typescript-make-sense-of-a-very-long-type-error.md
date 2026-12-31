---
name: Make sense of a very long type error
line: Eight lines of error, and one word to change.
need: Writing object types and union types
time: 30 min
out: A way to read long errors, and three mistakes fixed
where: ts-signup
checked: 2026-12-25
---
## Explanation

“The scissors are in the bedroom, in the wardrobe, in the tin on the left.”

You go upstairs, into the bedroom, open the wardrobe, feel around for the tin and take the lid off. Nail clippers.

Some people come back down and say “Not there.” Others start their report from the first stair. TypeScript is the second kind.

### It tells you the whole journey

Save this as `scissors.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type House = {
  floors: number;
  bedroom: { wardrobe: { box: { scissors: number } } };
};

function cutPaper(house: House) {
  return house.bedroom.wardrobe.box.scissors;
}

const home = {
  floors: 2,
  bedroom: { wardrobe: { box: { clippers: 1 } } },
};

console.log(cutPaper(home));
```

```text
$ npx tsc --noEmit scissors.ts
scissors.ts:15:22 - error TS2345: Argument of type '{ floors: number; bedroom: { wardrobe: { box: { clippers: number; }; }; }; }' is not assignable to parameter of type 'House'.
  The types of 'bedroom.wardrobe.box' are incompatible between these types.
    Property 'scissors' is missing in type '{ clippers: number; }' but required in type '{ scissors: number; }'.
```

The first line is the longest and the least use. It has described the entire house from the foundations up in order to say no.

One step in, it’s answering “where?” `bedroom.wardrobe.box`. Bedroom, wardrobe, tin. Another step in, it’s answering “what’s wrong with it?” There should be `scissors`, and there’s `clippers`.

Each time it steps in, it has opened another door. So the quickest way to read it is from the bottom.

### Last line first

There are three moves, and they’re the same every time:

1. Look at the file name and line number at the start, so you know what this is about.
2. Jump to the last line and see what doesn’t match what.
3. Look back up a line or two and piece together the way there.

When you’ve got it, say it to yourself in one sentence. The tin should have scissors in it, and it has clippers. If you can say that, you’ve finished with this error. Never mind the rest.

With more layers the last line can be amazingly short, something like `Type 'string' is not assignable to type 'number'`. That’s about the innermost little box. Which box? It’s on the line above.

### Where it points is often not where it went wrong

It started by naming line 15, `cutPaper(home)`. There’s nothing wrong with that line. The mistake was on line 12, when the clippers went into the tin.

Nobody was watching at the time, because `home` never said it was a `House`. It wasn’t until line 15, when somebody took this house along to borrow the scissors, that anyone compared the two.

So compare them sooner. Change line 10 to:

```ts
const home: House = {
```

```text
$ npx tsc --noEmit scissors.ts
scissors.ts:12:33 - error TS2353: Object literal may only specify known properties, and 'clippers' does not exist in type '{ scissors: number; }'.
```

Three lines have become one, and the finger’s right on the clippers.

Next time you meet one that’s too long to face, reading it isn’t your only choice. Go back and find the thing that never had a type and got this far without one. Give it one and run the check again. If the error gets shorter, you’ve probably found the culprit.

Some people write `as House`, and that quietens it too. That’s you saying there’s nothing the matter with this house. It’s still clippers in the tin.

### Several doors, and none of them opened

There’s another sort of long error that starts like this. Create `list.ts`:

```ts
const drawers = [1, 2, 3];
console.log(drawers.concat('four'));
```

```text
$ npx tsc --noEmit list.ts
list.ts:2:28 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type 'string' is not assignable to parameter of type 'number | ConcatArray<number>'.
```

`overload` means the same function can be used in several ways. It tried every one, none of them fitted, and this time it picked the last to explain why. That may not be the one you were after.

For the same mistake, slightly older versions of TypeScript explain both. With a few more ways to call it, that can fill a screen. Don’t go through the lot. Pick the way you meant to use it and read that one’s last line. All of this comes down to text not fitting into a row of numbers.

### Fix one and up comes another

You fix a spot, run it again, and there’s a new error. You haven’t necessarily broken anything. It’s going down two lists side by side, and at the first mismatch it often just stops and tells you. It hasn’t looked at the rest yet.

See whether the path in the new one has changed. If you were in the tin last time and you’re in the study now, you’re getting somewhere. If it’s still the tin, that’s when to stop and wonder whether that last fix was right.

## Topic · Make sense of a very long type error

### Before we start

1. You see a big block of red text. What do you usually do first?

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

Create `receipt.ts`:

```ts
type Order = {
  id: string;
  student: { name: string; contact: { email: string; phone?: string } };
  items: { courseId: string; price: number }[];
};

function sendReceipt(order: Order, options: { language: 'zh' | 'en' }) {
  const sum = order.items.reduce((total, item) => total + item.price, 0);
  return `${order.student.name}: ${sum} (${options.language})`;
}

const order = {
  id: 'o1',
  student: { name: 'Lin', contact: { mail: 'lin@example.com' } },
  items: [
    { courseId: 'c1', price: 80 },
    { courseId: 'c2', price: '90' },
  ],
};
const options = { language: 'en' };

console.log(sendReceipt(order, options));
```

### Quick checks

1. (Step 1) An error ends with `The types of 'course.teacher' are incompatible between these types.` and then `Property 'email' is missing in type …`. Say what's wrong in one sentence.
2. (Step 2) There were two errors. You fix one, and now there are three. Is it worse than before?
3. (Step 3) The error points at `save(order)`, and `order` was made forty lines further up. What do you add, and where?

### Goals

- Find the path in a long error: which entry of which entry, what it wants and what it got.
- Make the error shorter, not cover it up.

### Leave out

Enormous errors from libraries full of generics, and writing conditional types.

### References

<https://www.typescriptlang.org/docs/handbook/2/understanding-errors.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and look at the amount, then run `npx tsc`. Change nothing yet and fill in one sentence: which entry of which entry, what it wants, what it got | You've seen `8090`, and written "`student.contact` wants `email` and got `mail`" |
| 2 | Fix it and run again. Fill in the same sentence for each new one and fix it, until nothing is reported | Three fixes in all, with a sentence for each. It prints `170` |
| 3 | Put `mail` and `'90'` back, give only `const order` a type, and run the check | Both mistakes are reported at once, on the very lines that are wrong. You can say why it got shorter. Put them right at the end |

### Tutor notes and answer key (for the AI only)

**Step 1**

A long error is like peeling an onion, one layer of reasons at a time. Each line that's indented further answers "why?" for the line above. Three moves: file and line number first, then jump to the last line to see what really doesn't match, then piece the path together from the lines in between, such as `student.contact`.

If I'm stuck: skip the long string in the first line, which is the shape of the whole object. Which entry does the last line say is missing? The line before it says where.

Ask before moving on: The error points at the call on the last line. Is that really where the mistake is?

Listen for: No, it's further up, where `order` is made. The call is only the first time it's compared with anything.

**Step 2**

When one place doesn't match, it stops and tells you about that. Only when it's fixed can it get to the next. The second is the longest and is read the same way. The last line is text not fitting a number, the one before is `price`, and above that is `items`. The lines in the middle are it picking out which of two shapes is the one that doesn't fit.

If I'm stuck: look only at the last two lines each time. Which `price` in `items` is different from the others? The third is `options`, which it only took as `string`. Think of `next` in the topic on statuses.

Ask before moving on: New ones keep coming. How do you know you're getting anywhere?

Listen for: See whether the path in your sentence has changed. If it names a new place each time, you're moving forward.

**Step 3**

The mistake is here and it's reported over there, with a whole object in between. That makes it long. Put the type on the line where it's made, `const order: Order = {`, and it speaks up at the very entry that's wrong.

If I'm stuck: put both mistakes back first. Add only the type and touch nothing else. Count how many lines the error had, and how many it has now.

Ask before moving on: A colleague added `as Order` and the errors went too. Is that the same thing?

Listen for: No. That asks it to trust you. It checks far less and the mistakes may still be there. `: Order` asks it to compare.

**Watch for**

Pasting the whole long error to an AI and changing whatever it says. Asking is fine, but fill in the sentence first and compare it with the answer. Covering it with `as any`. Panicking at No overload matches this call. It means the function has several ways to be called and none of them fitted. Start with the one it describes after that, and read it the same way.

### Quick check answers (for the AI only)

1. The `teacher` inside `course` should have an `email`, and it hasn't. The last line says what, and the one above says where.
2. Not necessarily. It often stops at the first mismatch, so others were waiting behind it. See whether the one you fixed has gone and the new ones are somewhere else.
3. The type, on the line where `order` is made: `const order: Order = …`. Then the error lands on the entry that's wrong.

### Explain it back

1. You're showing a new colleague how to read a long error. Which move do you teach first?
2. How do you read a long TypeScript error?

For the AI only: Leave the middle alone. Look at the line number and the last line, then say which entry, what it wants and what it got. The last line says what really doesn't match. Then read upwards for the path.

### Next

Go to the next group, Node, npm and build tools, for the layer about installing packages and bundling.
