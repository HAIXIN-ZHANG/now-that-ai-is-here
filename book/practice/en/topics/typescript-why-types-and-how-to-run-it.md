---
name: Why types, and how to run them
line: One wrong letter. No error, just a quietly wrong answer.
need: Objects and functions, and Node.js 22.18 or later on your computer
time: 35 min
out: A practice folder that checks your work, used by the next 12 topics
where: ts-signup
checked: 2026-12-25
---
## Explanation

You’re away for a week, so you buy the mint on the balcony an automatic waterer. You set the time and the amount. You come home to a full tank and a pot of mint lying down.

One setting had gone in the wrong slot. The machine never complained. At eight every morning it woke up on time and, very politely, watered nothing.

### NaN millilitres

Here’s that machine as a program. Find some empty space first, go in, and check you’re standing in the right place:

```text
$ cd ~
$ mkdir ts-notes && cd ts-notes
$ pwd
/Users/lin/ts-notes
```

Carry on when that last line ends in `ts-notes`. If it says `File exists`, choose another name and start again. Then let an inspector in. We’ll need one shortly:

```bash
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript@7.1.2
```

The version is fixed so that what you see matches what’s here. The next few topics use this folder too. It’s separate from `ts-signup`, which is for the exercises.

Save this as `pot.ts`:

```ts
const pot = { plant: 'Mint', ml: 200 };

function water(ml: number, days: number) {
  return ml * days;
}

const total = water(pot.mI, 7);
console.log(`${pot.plant}: ${total} ml`);
```

Run it with Node.js, version 22.18 or later:

```text
$ node pot.ts
Mint: NaN ml
```

`NaN` stands for “not a number”. There’s no error. The program finished, feeling pretty good about itself.

The trouble is on line 7, in `pot.mI`. That last letter is a capital i. The object has nothing by that name, and JavaScript doesn’t shout about it. It hands you `undefined`, and `undefined` times 7 is what you just saw. You could stare at it for a while. In some fonts the two letters are identical.

### Ask someone to read it first

The inspector you let in is called `tsc`. It doesn’t water anything. It reads the instructions:

```text
$ npx tsc --noEmit pot.ts
pot.ts:7:25 - error TS2339: Property 'mI' does not exist on type '{ plant: string; ml: number; }'.
```

There are a few more lines after that, which copy out the spot and draw a wavy line under it. The first line is enough for now. In `pot.ts`, line 7, character 25, there’s no `mI`. What that object does have is `plant` and `ml`.

The extra `: number` after `ml` on line 3 is written for the inspector. It says a number goes here. That kind of note is called a type. TypeScript is JavaScript, plus somewhere to write those notes.

You wrote nothing on the `pot` line, and it worked that one out by itself. Not everything needs a label.

Change `mI` to `ml` and have it read again. This time it says nothing at all. Silence means it found nothing wrong.

### It can’t stop the machine

Now get something wrong on purpose. Change line 7 to:

```ts
const total = water('two hundred', 7);
```

Ask them both:

```text
$ npx tsc --noEmit pot.ts
pot.ts:7:21 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
$ node pot.ts
Mint: NaN ml
```

One says no. The other goes right ahead.

When Node.js meets a note like `: number`, it treats it as blank space. What’s left is ordinary JavaScript. Node.js doesn’t check, and it doesn’t wait for anyone who does. So these are two separate jobs. `npx tsc` reads, `node` runs. If you’ve read the bad news and still want to run it, nobody will stop you.

You won’t have to keep remembering the first command, though. The red squiggle in VS Code is the same inspector, standing behind you and drawing as you type.

### Right slot, drowned plant

Change line 7 once more:

```ts
const total = water(2000, 7);
```

Neither of them objects. 2000 is a number, and it’s in the right slot. Whether a mint plant can get through two litres a day is something the types don’t know.

They notice a thing in the wrong slot. They don’t notice the wrong amount. For that you need tests, or someone who has kept mint alive.

### Where people get stuck at first

| What you see | What it probably is |
|---|---|
| It asks whether to install a package called `tsc` | You’re not in `ts-notes`. Answer n, go back in and try again. That package is something else. |
| `command not found: tsc` | The `npx` in front is missing. It’s installed in this folder, not on your PATH. |
| `Unknown file extension ".ts"` | Node.js is too old. Check `node -v`. |
| `node` runs it fine but the editor still shows red | They’re both right. One only runs, the other only reads. |

## Topic · Why types, and how to run them

### Before we start

1. Have you ever mistyped a name and taken ages to find it?
2. What does `node -v` print in your terminal?

### Starting code

Have me run this in a new location, then open `ts-signup` in VS Code. The later topics carry on in it:

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

If `node -v` is below 22.18, I should first install a version marked LTS from the official Node.js site.

Create `tsconfig.json`. Copy it as it is, because a later topic is all about it:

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

Then create `first.ts`:

```ts
const course = { name: 'English', seats: 10, signed: 3 };

function seatsLeft(seats: number, signed: number) {
  return seats - signed;
}

console.log(course.name, 'places left:', seatsLeft(course.seats, course.signd));
```

### Quick checks

1. (Step 1) `pot` has no `size`, and you write `pot.size.toFixed(1)`. Does JavaScript raise an error, and at which point?
2. (Step 2) You've changed `first.ts`, and `npx tsc` prints nothing. What do you know now, and what don't you?
3. (Step 3) `node first.ts` runs without an error. Does that mean the types are right?

### Goals

- Say which kind of mistake types catch early.
- Tell checking from running, and know which command to type.

### Leave out

What each setting means, adding TypeScript to a web project, and bundling.

### References

<https://www.typescriptlang.org/docs/handbook/2/basic-types.html>
<https://nodejs.org/en/learn/typescript/run-natively>
<https://nodejs.org/api/typescript.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Set up the folder, change nothing and run `node first.ts` | It prints "places left: NaN", and you can say whether the program raised an error |
| 2 | Run `npx tsc`, fix the spot it names, then run both commands again | `npx tsc` prints nothing. `node first.ts` prints "places left: 7" |
| 3 | On the last line replace `course.signed` with `'3'`. Predict what each command will do, then run them | One reports an error and the other still works out 7. You can say why a lucky answer isn't worth keeping. Change it back at the end |

### Tutor notes and answer key (for the AI only)

**Step 1**

TypeScript is JavaScript with one addition: you can write down what each thing should be. That written part is a type. `seats: number` means a number goes here.

If I'm stuck: check the terminal is in `ts-signup`. Don't hunt for the mistake yet, just look at the result. NaN is "not a number", so something halfway through wasn't one.

Ask before moving on: The answer is wrong. Does the program know?

Listen for: No, there was no error. Reading a missing property gives `undefined`, and the sum turned that into `NaN`.

**Step 2**

`tsc` is the inspector that comes with TypeScript. It never runs the program. It reads it and looks for things that don't match. Have me find the file name `first.ts` first, then the two numbers, line 7 and character 73, then the name `signd`. It even guesses: Did you mean 'signed'?

If I'm stuck: which file and which line? What name is in the quotes? Compare it with line 1.

Ask before moving on: Are the red line in VS Code and `npx tsc` telling you the same thing?

Listen for: Yes. The editor runs the same check alongside, so you see it as you type.

**Step 3**

Predict first, then run. When Node.js runs a `.ts` file it takes the types out and checks nothing. So you run the check yourself, or let the editor or an automated check do it.

If I'm stuck: `'3'` has quotes, so it's text. JavaScript tries to turn text into a number when it subtracts. What would adding do?

Ask before moving on: Swap the minus for a plus. What's `10 + '3'`?

Listen for: `'103'`. The text is joined on the end. The subtraction only came out right by luck.

**Watch for**

Taking a clean `node` run to mean there are no type errors. Running `npx tsc` in another folder, where it prints a page of help or offers to install a package called `tsc`. That package isn't TypeScript, so don't install it. Run `pwd` first. Typing plain `tsc` and getting command not found. It's installed in this folder, so it needs `npx tsc`.

### Quick check answers (for the AI only)

1. Yes, but not for the missing property. That only gives `undefined`. It fails at the next step, because `undefined` has no `toFixed`.
2. That it found nothing in the wrong slot. It only reads, so you don't know yet whether the answer's right. For that you run `node first.ts`.
3. No. Node.js treats the types as blank space and never checks them. Only `npx tsc` does.

### Explain it back

1. A colleague says "We have tests, we don't need types." What do you say?
2. What does TypeScript give you over JavaScript?

For the AI only: They look after different things. Types catch a wrong name or the wrong kind of value while you type. Tests check that the rules work out right. Types can be fine and the rule still wrong. The types are gone at runtime.

### Next

Basic types and inference
