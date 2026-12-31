---
name: A back end in TypeScript
line: The type’s right there, and so is the English course, and it says there’s no such course.
need: Having written routes with Express, and having seen a `type` in TypeScript
time: 45 min
out: A server that checks its types before it opens, and really looks at what comes in
where: signup-api
checked: 2026-12-27
---
## Explanation

It’s a meeting, and there’s a row of name cards on the table. Behind the one that says “Mrs Kaur” sits a fellow in his early twenties, peeling a mandarin.

Mrs Kaur couldn’t make it at the last minute, and he’s keeping her seat.

There’s nothing wrong with the card. It’s just that a card has no say in who sits down.

### The cards are for the person who does the seating

The types in TypeScript are a row of cards like that. While you’re writing code, they help you get the seating right. Once it’s running, they don’t ask who sat down.

Save this as `meeting.ts`. There’s nothing to install. Node.js 22.18 and newer can run it directly:

```ts
type Guest = { name: string; age: number };

const note = '{ "name": "Mrs Kaur", "age": "sixty" }';
const guest: Guest = JSON.parse(note);

console.log(guest.name, guest.age + 1);
console.log(guest.nmae);
```

```text
$ node meeting.ts
Mrs Kaur sixty1
undefined
```

The card says the age is a number. What sat down is the word “sixty”, and with one added, it’s “sixty1”. On the last line `name` is spelt wrong, and nobody said a thing about that either.

Before Node.js runs a `.ts` file, it rubs out the words that make up the types, and runs what’s left as ordinary JavaScript. The cards were cleared away before the meeting began.

### Someone else reads the cards

The one who reads the cards is `tsc`, the inspector that comes with TypeScript. You’ll install it in the exercise. Have it check the same file, and it says:

```text
meeting.ts(7,19): error TS2339: Property 'nmae' does not exist on type 'Guest'.
```

Line 7, character 19: there’s no `nmae` on `Guest`. It saw the spelling mistake at a glance.

About the other one it doesn’t say a word. “sixty” came out of `JSON.parse`, and nobody knows what’s in there until it runs. You say it’s a `Guest`, and it believes you.

| | The misspelt `nmae` | The “sixty” that was sent |
|---|---|---|
| Run with `node` | Says nothing, and gives you `undefined` | Says nothing, and works out “sixty1” |
| Checked with `tsc` | An error, there’s no such item | Says nothing |

The two of them don’t do the same job. `node` only runs and doesn’t check, and `tsc` only checks and doesn’t run. The right-hand column says “says nothing” from top to bottom, and that’s the one a back end has to watch most.

### A back end has a great many doors

When you write a web page, most of the data is your own. When you write a back end, the room’s full of people who’ve come in from outside:

- the request body somebody handed in, and the parameters in the address;
- environment variables, which all come in as text;
- what other services answer;
- the rows you take out of the database.

In all these places, the type you write in the code is only saying “it ought to be, I think”.

If you really want to know, somebody has to stand at the door and look at faces. That’s what tools like Zod do, and they’re still there when it runs. You need both the cards and someone on the door, and in the exercise you’ll use the two together.

### It can only run what it can rub out

Node.js only rubs out. It won’t rewrite anything for you. There are a few things in TypeScript that leave nothing behind when they’re rubbed out, and there it refuses. Save this as `tea.ts`:

```ts
enum Tea { Green, Black }
console.log(Tea.Green);
```

```text
$ node tea.ts
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode
```

`enum` looks like a type, but when it runs there has to be something real there. Change it to an ordinary object, or write it as a type like `'green' | 'black'`, and it’s fine.

In `tsconfig.json` there’s a setting `erasableSyntaxOnly`. Turn it on, and the editor tells you ahead of time that this one can’t be rubbed out.

### When the card and the person don’t match

| What you see | Think first |
|---|---|
| There’s no red anywhere, and when it runs you get `undefined` | Find which door the thing came in by, and whether anybody looks at faces there. |
| You wrote `as Guest`, and the red line’s gone | You sent the inspector away. The person hasn’t changed. |
| It can’t find `./guest` | When you run it directly with Node.js, import your own files by their full name, `./guest.ts`. |

## Topic · A back end in TypeScript

### Before we start

1. When you're writing TypeScript, who tells you "the type's wrong here"? The editor, a command, or nobody?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run these two lines. If you've installed them before, typing it once more does no harm:

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24
```

If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make three new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names. There'll be red lines in the editor straight away. Leave them for now, and see what happens if you ignore them.

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["typed.ts"]
}
```

`bad.json`, a sign-up that was handed in some other way than by the web page:

```json
{ "courseId": 1, "people": "-3" }
```

`typed.ts`:

```ts
import express from 'express';

type Course = { id: number; name: string; left: number };

const courses: Course[] = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Physics', left: 1 },
];

const app = express();
app.use(express.json());

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === req.params.id);
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  res.json(course);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  course.left -= req.body.people;
  res.status(201).json({ left: course.left });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/courses/1');
});
```

There are two commands. `node typed.ts` really runs it, and when you change something you have to stop it and run it again. `npx tsc` only checks the types and doesn't run anything. To sign up, use this line in another terminal:

`curl -i -H 'Content-Type: application/json' -d @bad.json http://localhost:3000/signups`

### Quick checks

1. (Step 1) `node typed.ts` runs through without a word. Does that tell you the types are right?
2. (Step 2) What's in `@types/express`, and is it used when the program runs?
3. (Step 3) Somebody sends `"seats": "two"`. Your type says it's a number, and `tsc` found nothing wrong. Who should have caught it?

### Goals

- Tell "it runs" from "the types have been checked", and do both.
- With what's handed in from outside, really check it first, and then give it a type.

### Leave out

The basics of TypeScript, which the TypeScript group covers, compiling to `.js` before putting it online, and adding types to middleware you write yourself.

### References

<https://nodejs.org/docs/latest-v24.x/api/typescript.html#type-stripping>
<https://www.typescriptlang.org/docs/handbook/2/type-declarations.html>
<https://www.typescriptlang.org/docs/handbook/2/basic-types.html>
<https://zod.dev/basics#inferring-types>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `node typed.ts` and open `/courses/1`. Then sign up for a course that isn't there, with number 9 | The server opens all the same. The English course, which is there, is 404, and the course that isn't there is 500. You can say whether `node` paid any attention to the types |
| 2 | Run `npx tsc`. First add the type descriptions for Express, then change the code by what the remaining lines say | `npx tsc` says nothing at all. `/courses/1` shows the English course, and signing up for course 9 is 404 |
| 3 | Write a type `Signup` for what's handed in, and hand in `bad.json`. Then change to really checking it with Zod | Before the change `npx tsc` has no objection, and yet it answers 201 and English goes from 3 places to 6. After it, it's 400 |
| 4 | Put the check in `package.json`, so that it's only opened once it's passed. Misspell `left` once on purpose | With the spelling mistake the server doesn't open, and you can see it guess that you meant `left`. Put it right and it opens |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't look at the red lines yet. Treat it as something a workmate has written, and just run it. To sign up for course 9, change `-d @bad.json` in the `curl` line to `-d '{"courseId":9,"people":1}'`. When Node.js runs a `.ts` file, it only rubs out the words that make up the types and runs it as JavaScript. It doesn't look at whether they're right, and it doesn't read `tsconfig.json` either.

If I'm stuck: is the `1` in the address a number or text when you get it? Course 9 wasn't found, so what is `course`? Which line does that `TypeError` in the terminal mean?

Ask before moving on: The editor had red lines all along. Why did it still run?

Listen for: The red lines are TypeScript talking, and what runs it is Node.js. They're two different people. Nobody made a rule that you have to ask the first one before the second.

**Step 2**

With errors, look at the first one first. The ones after it are often caused by it. The first says it can't find the type descriptions for `express`. Express is written in JavaScript, and its types were written separately by other people and are kept in `@types/express`. Install them with `npm install --save-dev @types/express`. They're only used for checking, and not when it runs. Zod brings its own types, so there's nothing more to install.

If I'm stuck: once they're installed, run it again. How many are left? `types 'number' and 'string' have no overlap` says that these two can never be equal. Which side should be converted? `'course' is possibly 'undefined'`: when it isn't found, what do you have to answer first?

For checking: once they're installed there are three left, one on line 15 and one each on lines 25 and 26. For the first use `Number(req.params.id)`. For the other two use `if (!course)`, answer 404, then `return`.

Don't let me write `course!` or `as any`. That's telling the inspector to be quiet, and course 9 is still 500.

Ask before moving on: Which two things you saw in step 1 match the two that `npx tsc` found?

Listen for: One is the English course being 404, and the other is course 9 being 500. It knew before anybody had signed up.

**Step 3**

Rest the mouse on `req.body` and it's `any`, which is "anything goes, no checking". First do what most people think of, and write it a type: `type Signup = { courseId: number; people: number };`, then `const signup: Signup = req.body;`, and use `signup` below that. Types are for the inspector to read, and they're rubbed out when it runs. While you're writing, nobody knows what will be handed in from outside. `people` was supposed to be a number, what came is the text `"-3"`, and `3 - '-3'` turned into 6.

If I haven't used Zod, show me another example first:

```ts
import * as z from 'zod';
const BookSchema = z.object({ title: z.string().min(1), pages: z.int().min(1) });
type Book = z.infer<typeof BookSchema>;
const result = BookSchema.safeParse(data);
```

`safeParse` really does check while it's running. `z.infer` works the type out from that schema, so you don't have to write it a second time.

If I'm stuck: the number of people is a whole number from 1 to 4: `z.int().min(1).max(4)`. Look at `result.success` first, and if it's wrong answer 400, then `return`. What's been checked is in `result.data`, and that has a type of its own.

Ask before moving on: Why not keep the `Signup` you wrote by hand and put a schema next to it?

Listen for: One thing would be written twice. Change one and forget the other, and they don't match again.

**Step 4**

If you count on remembering to run `npx tsc`, you'll forget when you're busy. Have it stand in front of the door. `npm pkg set scripts.check=tsc` writes a command into `package.json`, and after that you use `npm run check`. `&&` means do the next one only if the one before it worked: `npm run check && node typed.ts`.

If I'm stuck: it can be misspelt anywhere, `course.left` as `course.lefft`, for example. See whether "Running" turns up at the end. It says `Did you mean`. Is what comes after it the one you wanted?

Ask before moving on: Everything's passed the check. Can you say there's nothing wrong with this server?

Listen for: No, only that the types match. That it goes on taking people when there aren't enough places, for example, it won't say a word about. That takes tests.

**Watch for**

When you import a `.ts` file of your own, `.ts` has to be written too, with a line `"allowImportingTsExtensions": true` added in `tsconfig.json`. Using `enum`, or writing `private` on a class's parameters: Node.js can't rub those out, and it won't run. `erasableSyntaxOnly` has `npx tsc` say so first. When you're only importing a type, it has to be `import type { Request } from 'express'`. Having `node --watch` running and thinking it checks the types as well. All it does is run it again.

### Quick check answers (for the AI only)

1. No. It rubs them out and runs the rest. `tsc` is the one that checks.
2. A description of Express's types, for `tsc` and your editor. Nothing in it is used when the program runs.
3. Something that looks while the program's running, such as Zod. `tsc` was finished before anybody sent anything.

### Explain it back

1. A workmate says, "We use TypeScript, so we don't have to check `req.body` any more." What do you say?
2. Why can a TypeScript server still get bad data?

For the AI only: Types are only there while you're writing, and they're gone when it runs. What comes from outside has to be really checked at the door, and used after that. Types are removed before the code runs, so they can't check what a client sends. I validate the request body at runtime and derive the type from the schema.

### Next

Configuration and environment variables
