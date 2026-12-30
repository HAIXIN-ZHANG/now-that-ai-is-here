---
name: One description for both sides: when it changes, everybody knows
line: The screen in the hall says: 16:00, English, [object Object].
need: Can read an OpenAPI file, and have written an Express API in TypeScript
time: 60 min
out: Change the description, and the code that uses it goes red on the spot. Send the wrong thing, and a test does
where: signup-api
checked: 2026-12-31
---
## Explanation

A kitchen’s being done up. The cabinet maker comes round to measure and leaves six hundred millimetres for the oven. The number goes on the plan. The cabinet maker takes one copy, and the oven shop takes another.

A fortnight later the factory brings out a new model that’s six hundred and twenty wide. The oven shop’s very conscientious, and changes its copy.

On the day of the delivery there are two people standing in the kitchen, each holding a plan, and each of them is right.

### It’s written down. Nobody looks at it again

The description of an API is a plan like that. The back end changes an endpoint and changes `openapi.json` along with it, and getting that far is rare enough. But whoever wrote the page looked at it once, three months ago, copied out a type into their own code, and hasn’t opened it since.

What’s missing is something that gives the cabinet maker a shout the moment the plan changes.

### Turn the description into code

That’s what `openapi-typescript` does. It reads the description and writes TypeScript types from it:

```json
"Oven": {
  "type": "object",
  "required": ["model", "width"],
  "properties": {
    "model": { "type": "string" },
    "width": { "type": "integer", "description": "How wide, in millimetres" }
  }
}
```

That turns into:

```ts
Oven: {
    model: string;
    /** @description How wide, in millimetres */
    width: number;
};
```

On the cabinet side nobody copies anything out any more. They just use it:

```ts
import type { components } from './api.d.ts';

type Oven = components['schemas']['Oven'];

export const fits = (oven: Oven, hole: number) => oven.width <= hole;
```

One day `width` in the description changes from a number to `"60 cm"`. Generate the types again, and `tsc` points at that last line:

```text
hole.ts(5,51): error TS2365: Operator '<=' cannot be applied to types 'string' and 'number'.
```

And without it? In JavaScript, `"60 cm" <= 600` isn’t an error. The answer’s `false`. On the screen it says, very politely, that the oven doesn’t fit.

Don’t edit the generated file by hand. The next time, whatever you changed is gone. If you want to change something, change the description.

### It knows the plan. It’s never seen the oven

What a type says is, “The plan says six hundred.” How wide the one in the van really is, it’s never measured.

The description’s been changed, the types have been generated, both sides are green, and somebody’s forgotten to change the code at the back end. Then what gets sent is still the old thing, and nobody hears a sound. So somebody has to stand at the other end too. Write a test that really asks the endpoint, and holds what comes back against the same description, field by field.

One sheet of paper, with somebody checking at both ends. That’s a contract. With only one end checking, it’s a notice.

### Some people can’t hear you

There’s another kind of trouble, and no tool’s shout will reach it.

The place next door is using your endpoint from three years ago, and the person who wrote their program is long gone. There’s an old version of the app on somebody’s phone who won’t update. Those two don’t read descriptions, and they don’t generate types. They just go on asking, the way they learnt to that year.

So before you change anything, ask first: will a program written the old way still work tomorrow?

| What changes | The old program |
|---|---|
| What goes out has one more field | Fine. It doesn’t know it, so it doesn’t look |
| What comes in has one more field that can be left out | Fine |
| What comes in has one more field that can’t be left out | Breaks. It doesn’t know it has to |
| A field goes away or gets another name | Breaks |
| Same name, but it’s gone from a number to text | Breaks, and often without an error |
| Same name and same type, but it’s gone from millimetres to centimetres | Breaks, and nobody can tell |

Generated types can’t save you from the last one either. They’re both `number`. It’s better to put the unit in the name, `width_mm`. It isn’t pretty, but nobody gets it wrong.

One kind’s in between. A field could only be “black” or “white”, and now there’s a “silver”. What a program written for two does when it meets a third depends on whether whoever wrote it that year had left themselves a way out.

### Send both names for a while

If it really has to change, don’t change it where it stands. Leave the old field alone, put a new one next to it, and send both. In the description, mark the old one `"deprecated": true`. The generated type gets an `@deprecated`, and a lot of editors draw a line through the old name when they see it.

When everybody who uses the old name has moved out, take it away. How do you know they’ve gone? Read the logs, or ask them one by one. If you can’t do either, send it for a few more years. One field of text doesn’t weigh much.

Only for a change so big that the two really can’t live together do you open another address, `/v2/ovens`. That means there are two of them to feed, and the old one will most likely live longer than you think.

### Is it worth it?

If you wrote both the page and the API yourself, both are TypeScript, and they’re in the same repository, put the types in one file and use it from both sides. You needn’t go all the way round.

It’s when there are two repositories in between, or two teams, or two languages, that its turn comes. It’s the same with a back end in Python. FastAPI gives you an `openapi.json` by itself, and the front end can generate from that just as well.

In the end the kitchen was settled like this. The cabinet maker put a strip of wood two centimetres wide down the side of the cupboard. The oven went back, and another one came that was five hundred and ninety-five. The strip of wood’s still there. Somebody’s hung the scissors on it, and everybody thinks it was designed that way.

## Topic · One description for both sides: when it changes, everybody knows

### Before we start

1. Have you ever used somebody else's API? When they changed something, how did you find out?
2. Are you on a Mac or Windows?

### Starting code

There's a screen in the hall of a school, showing the lessons for today. The school, the teachers and the lessons are made up. Today's ticket:

```text
SIGN-52  The teachers' names have gone from the screens
Front desk: The hall says "16:00  English  [object Object]". So does the one in the east wing.
Owen:       The page for teachers needs a number, so I changed teacher from a name to a number
            and a name. I changed the description as well. Do read the description.
Holly:      I wrote the one in the hall. The one in the east wing was put in last year by people
            from outside. We can't change it.
```

Done when: both screens show names, and not a letter of the east wing's file has changed. The page for teachers gets its number. The next time anybody changes something like this, we don't have to wait for the front desk to ring.

This group shares the folder `signup-api` with the Node.js and Express group. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again. On Windows, use Git Bash.

If there's already a `signup-api`, go into it and run these two lines. If you've installed them before, typing it once more does no harm:

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name, change both places in that block that say `signup-api`, and change it in the script below as well.

In `signup-api`, make a new file called `make-contract.mjs` and save this in it exactly as it is:

```js
// Makes the files for this topic, all of them in a folder called contract. The school, the teachers and the lessons are made up
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\nNothing was touched.');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('Node.js 22.18 or newer is needed. This is ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('Please run this in signup-api');
if (existsSync('contract')) stop('There is already a contract folder here');
const put = (name, text) => {
  mkdirSync(dirname('contract/' + name), { recursive: true });
  writeFileSync('contract/' + name, text);
};

put('package.json', `{
  "name": "contract",
  "private": true,
  "type": "module",
  "scripts": {
    "show": "node show.ts",
    "test": "tsc && node --test",
    "types": "npm --prefix tools run types"
  }
}
`);

// The tool that generates types has a room of its own, with its own TypeScript 5
put('tools/package.json', `{
  "name": "contract-tools",
  "private": true,
  "scripts": {
    "types": "openapi-typescript ../openapi.json -o ../api.d.ts"
  },
  "devDependencies": {
    "openapi-typescript": "7.13.0",
    "typescript": "5.9.3"
  }
}
`);

put('tsconfig.json', `{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "allowJs": true,
    "target": "esnext",
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "exclude": ["tools"]
}
`);

put('openapi.json', `{
  "openapi": "3.1.1",
  "info": { "title": "Lessons today", "version": "1.0.0" },
  "paths": {
    "/lessons": {
      "get": {
        "summary": "The lessons for today",
        "responses": {
          "200": {
            "description": "In order of when they start",
            "content": {
              "application/json": {
                "schema": { "type": "array", "items": { "$ref": "#/components/schemas/Lesson" } }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Lesson": {
        "type": "object",
        "required": ["id", "start", "title", "teacher", "left"],
        "properties": {
          "id": { "type": "integer" },
          "start": { "type": "string", "description": "When it starts", "examples": ["16:00"] },
          "title": { "type": "string" },
          "teacher": {
            "type": "object",
            "required": ["id", "name"],
            "properties": {
              "id": { "type": "integer" },
              "name": { "type": "string" }
            }
          },
          "left": { "type": "integer", "minimum": 0, "description": "How many places are left" }
        }
      }
    }
  }
}
`);

// Pretends to be a database
put('rows.json', `[
  { "id": 1, "start": "16:00", "title": "English", "teacher_id": 7, "teacher_name": "Ms Lin", "left": 3 },
  { "id": 2, "start": "17:30", "title": "Maths", "teacher_id": 4, "teacher_name": "Mr Zhou", "left": 0 },
  { "id": 3, "start": "19:00", "title": "Coding", "teacher_id": 7, "teacher_name": "Ms Lin", "left": 5 }
]
`);

put('app.ts', `import { readFileSync } from 'node:fs';
import express from 'express';

type Row = { id: number; start: string; title: string; teacher_id: number; teacher_name: string; left: number };

export function createApp() {
  const app = express();
  const rows = JSON.parse(readFileSync(new URL('./rows.json', import.meta.url), 'utf8')) as Row[];

  app.get('/lessons', (req, res) => {
    res.json(rows.map((row) => ({
      id: row.id,
      start: row.start,
      title: row.title,
      teacher: { id: row.teacher_id, name: row.teacher_name },
      left: row.left,
    })));
  });

  return app;
}
`);

put('board.ts', `// The screen in the hall. In a real project it would be in a web page. Here it only puts the words together
type Lesson = { id: number; start: string; title: string; teacher: string; left: number };

const line = (cells: string[]) => cells.join('  ');

export async function board(api: string) {
  const res = await fetch(api + '/lessons');
  const lessons = (await res.json()) as Lesson[];
  return lessons.map((l) => line([l.start, l.title, l.teacher, l.left ? l.left + ' left' : 'full'])).join('\\n');
}
`);

put('east-board.mjs', `// The screen in the east wing. The program was put in last year, and whoever made it has gone. Nobody can change it this year. Do not touch this file
export async function eastBoard(api) {
  const res = await fetch(api + '/lessons');
  const lessons = await res.json();
  return lessons.map((l) => l.start + ' ' + l.title + ' (' + l.teacher + ')').join('\\n');
}
`);

put('serve.ts', `import { createApp } from './app.ts';

// Starts on any port that is free. Close it when you are done
export async function serve() {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('It did not start');
  return { api: 'http://127.0.0.1:' + address.port, close: () => server.close() };
}
`);

put('show.ts', `import { board } from './board.ts';
import { eastBoard } from './east-board.mjs';
import { serve } from './serve.ts';

const { api, close } = await serve();
console.log('Hall:\\n' + (await board(api)));
console.log('East wing:\\n' + (await eastBoard(api)));
close();
`);

put('from-contract.ts', `import { readFileSync } from 'node:fs';
import * as z from 'zod';

// Takes one shape out of the description and turns it into a Zod that can really check while running
export function fromContract(name: string) {
  const text = readFileSync(new URL('./openapi.json', import.meta.url), 'utf8');
  const { schemas } = JSON.parse(text.replaceAll('#/components/schemas/', '#/$defs/')).components;
  return z.fromJSONSchema({ ...schemas[name], $defs: schemas });
}
`);

put('contract.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serve } from './serve.ts';

test('there are three lessons today', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  const res = await fetch(api + '/lessons');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 3);
});
`);

console.log('Done. Go in and have a look: cd contract');
```

Run `node make-contract.mjs`. It only makes a new folder called `contract`, and touches nothing else. If it says "Nothing was touched", do what the line before that says. Then type `cd contract`. All the commands after this are run in there:

```text
npm run show                 prints what's on the two screens
npm test                     checks the types, then runs the tests. At the moment 1 is green
npm --prefix tools install   installs the tool that generates types. Step 2 needs it. It needs a connection and costs nothing
npm run types                generates api.d.ts from openapi.json
```

Why `tools` has a room of its own: in December 2026 the latest `openapi-typescript`, 7.13.0, still needs TypeScript 5. Together with 7 it stops at `Cannot read properties of undefined (reading 'createKeywordTypeNode')`. The tool lives in its own room with 5.9.3, and our code outside uses the new one. All there is between them is one generated file. When it supports the new one, the room can go. See [its own page](https://openapi-ts.dev/introduction) first.

### Quick checks

1. (Step 2) The description's been changed. When does code that uses `api.d.ts` go red?
2. (Step 3) Adding a field to the answer, and changing one from text to an object. Which of them breaks an old program?
3. (Step 4) All the types are green. Does that mean the endpoint really sends the right thing?

### Goals

- Generate types from OpenAPI and use them on both sides, so that when the description changes you know what to touch.
- Hold a real answer against the description in a test.
- Tell which changes break old programs, and when you can't make one, send the old field and the new one together.

### Leave out

How to write OpenAPI (that's the topic before), tools such as `openapi-fetch` that send requests from the description, how to manage a `/v2`, and types for request bodies.

### References

<https://openapi-ts.dev/introduction>
<https://openapi-ts.dev/cli>
<https://github.com/openapi-ts/openapi-typescript/issues/2841>
<https://zod.dev/json-schema>
<https://google.aip.dev/180>
<https://spec.openapis.org/oas/latest.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm run show`, then read `openapi.json`, `app.ts` and `board.ts` | I can say where it's written what a lesson looks like, which of those agree, and why everything's green |
| 2 | Install the tool, generate `api.d.ts`, and have `board.ts` use it | `tsc` points at the line in `board.ts` that writes the teacher |
| 3 | First write a test that both screens have names. Then change the description and `app.ts`, and leave the east wing's file alone | Both screens are right, and `teacher_id` is there. Out of six changes, I can tell which ones break old programs |
| 4 | Write another test that holds the real answer against the description. Try changing a `3` in `rows.json` to `"3"` | When it's broken, `tsc` says nothing and this test is red. When it's put back, 3 are green |
| 5 | Add `npm run check`, which doesn't let me past if the description's changed and nothing's been generated. Write the PR description and answer Owen's comment | If I change only the description, `npm run check` stops. I can say who catches each of the three ways to break it |

### Tutor notes and answer key (for the AI only)

`make-contract.mjs` isn't short. Don't type it out again. Have me copy it straight from what I pasted to you.

**Step 1**

Look at the screens first, then find how many times it's written down what a lesson looks like.

What I should see: three times. `openapi.json` and `app.ts` both say that `teacher` is a number and a name, and they agree. `board.ts` has a copy of its own at the top, which still says `teacher: string`. The east wing hasn't written it down, but uses it as a name too.

`as Lesson[]` tells TypeScript, "Take my word for it." So it does, and never looks at what really came. That's why the types are green and the words are wrong.

If I'm stuck: when you put an object into a sentence, what does JavaScript turn it into? Owen says he changed the description. Did he? What does the green test check?

Ask before moving on: Which step did Owen get wrong?

Listen for: He changed the description and the code, and they're right. The trouble is that nothing could tell the other two, and with one of them, telling wouldn't have helped.

**Step 2**

Type `npm --prefix tools install`, then `npm run types`. Open `api.d.ts` and find `Lesson` inside `components`.

In `board.ts`, change the line that was copied by hand to `import type { components } from './api.d.ts';` and `type Lesson = components['schemas']['Lesson'];`.

What I should see: `Type '{ id: number; name: string; }' is not assignable to type 'string'`, pointing at `l.teacher` inside `line([…])`.

Don't mend it yet. Have me change `l.teacher` to `'Teacher: ' + l.teacher` and run `npx tsc`. Now it's quiet again, because TypeScript lets you add an object to text. Then change it back.

It could shout because `line` had said it only takes text. The more clearly you write the types where something's used, the better it knows what to shout about.

Ask before moving on: The description's changed and nothing else has been done. Is `board.ts` red?

Listen for: No, only once `api.d.ts` has been generated again. Step 5 closes that gap.

**Step 3**

First let me try the shortest way: `l.teacher.name` in `board.ts`. The hall's right and the east wing's still broken. Change it back.

Write the test first, with one line from each screen, and run it once to see it red.

Then change the description. `teacher` goes back to being text, `teacher_id` goes next to it, and both go in `required`. Generate again, and `board.ts` turns green by itself.

Stop here and run `npm run show`. The screens are still broken. The description's right and the types are right, and `app.ts` hasn't been touched, so it still sends the old thing. Types are about the plan, not about what's really been sent.

Then change `app.ts`. Start with `const lessons: Lesson[] = rows.map(…)`, and `tsc` says that what's sent isn't what the description says. Change it to the two fields, then `res.json(lessons)`.

Now have me sort these six. Would they break the screen in the east wing, or anybody who signs up the old way?

1. The answer has one more field, `room`.
2. `start` gets a new name, `starts_at`.
3. When it's full, `left` changes from 0 to `null`.
4. Signing up has one more field that can be left out, `note`.
5. When signing up, `phone` changes from one you can leave out to one you can't.
6. The most people per sign-up goes from 4 to 3.

Answers: 1 and 4 don't. 2, 3, 5 and 6 do. 3 is the easiest to miss. The east wing doesn't look at `left`, so it's all right, but anything that does sums with that number breaks. "It depends on who's using it" is the best answer. 6 takes in less than before. Four people who could sign up yesterday can't today.

Ask before moving on: Owen would really like the number and the name together. How do we get there later?

Listen for: Give it a new name, such as `teacher_info`, and send it along with `teacher`. Mark the old one `"deprecated": true` in the description. When the screen in the east wing has been replaced, take the old one away.

**Step 4**

We saw it once already, where we stopped in Step 3: the description's right, and what's sent is wrong. Now that types are watching `app.ts`, can it still send the wrong thing? Yes. At the end where things come from the database, `as Row[]` is another "take my word for it".

`from-contract.ts` is there already. It takes one shape out of the description, gives it to Zod's `z.fromJSONSchema`, and makes something that can really check while running. That function's still marked as experimental, so read its page before changing versions. If you don't want to use it, `ajv`, which is made for checking JSON Schema, will do as well.

The test's one sentence: `fromContract('Lesson').array().parse(the real answer)`. If it doesn't match, it throws by itself.

Break it once: in the first row of `rows.json`, change `"left": 3` to `"left": "3"`. `tsc` says nothing. You can't tell from the screen either, which still says "3 left". This test's red, and says which field, that it wanted a number, and that text came. Then change it back.

The numbers a database gives you are sometimes text. What `count` gives you in Postgres is one of them, and the `pg` package hands it over as text. On the screen it looks the same, and whoever adds one to it gets `"31"`.

Ask before moving on: The endpoint sends a field that isn't in the description, a private note for instance. Does this test go red?

Listen for: No. The description doesn't say there mustn't be extras. For that you need a separate shape for what goes out, and to compare the whole answer.

**Step 5**

Add `"check": "openapi-typescript ../openapi.json -o ../api.d.ts --check"` to `tools/package.json`, and `"check": "npm --prefix tools run check && npm test"` to the `package.json` outside.

Try three ways to break it, one at a time, putting each back afterwards. Add a field `room` to `Lesson` in the description only, and `check` says `Generated types are not up-to-date!`. Generate, put `room` in `required` as well and generate again, and `app.ts` is red, because it doesn't send it. With the `"3"` in `rows.json`, the test's red.

`api.d.ts` gets committed to the repository. Then whoever reads the change can see what's changed in the types. This command only counts once it's among the checks that run on every commit.

The PR description goes in the chat, in four sentences: why, what changed, how I tried it, what I left alone.

When you've got it, play Owen and leave only this comment: "I changed the description and I changed the code, and they agree. The front end doesn't read the description, so why am I the one who has to change `teacher` back?"

What he's right about: the description really was changed along with the code, and plenty of people don't even do that. And from today on, the hall doesn't depend on somebody reading it. What he hasn't seen: nobody's going to change the screen in the east wing, whatever the description says. If somebody's already using a field and it changes shape, it's broken, with or without a description.

As Owen, nod when you hear "nobody can change the east wing" and "you still get your number".

Ask before moving on: Holly says, so from now on the check stops things, and nobody has to say anything before changing an endpoint?

Listen for: Still say something. It can stop a change of shape but not a change of meaning, for example from "how many places are left" to "how many have signed up". Both are numbers. And it only sees the people who use these types.

### Quick check answers (for the AI only)

1. When `api.d.ts` has been generated again and `tsc` is run. That's why there has to be a check for whether somebody forgot to generate.
2. Changing it to an object does. With one more field, the old program just doesn't look at it.
3. No. Types come from the description and have never seen a real answer. You have to really ask once and compare.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. In `openapi.json`, `required` for `Lesson` is `["id", "start", "title", "teacher", "teacher_id", "left"]`, and the part for `teacher` becomes:

```json
          "teacher": { "type": "string", "description": "The teacher's name, ready to show" },
          "teacher_id": { "type": "integer", "description": "The teacher's number" },
```

The beginning of `board.ts`:

```ts
import type { components } from './api.d.ts';

type Lesson = components['schemas']['Lesson'];
```

`app.ts`:

```ts
import { readFileSync } from 'node:fs';
import express from 'express';
import type { components } from './api.d.ts';

type Lesson = components['schemas']['Lesson'];
type Row = { id: number; start: string; title: string; teacher_id: number; teacher_name: string; left: number };

export function createApp() {
  const app = express();
  const rows = JSON.parse(readFileSync(new URL('./rows.json', import.meta.url), 'utf8')) as Row[];

  app.get('/lessons', (req, res) => {
    const lessons: Lesson[] = rows.map((row) => ({
      id: row.id,
      start: row.start,
      title: row.title,
      teacher: row.teacher_name,
      teacher_id: row.teacher_id,
      left: row.left,
    }));
    res.json(lessons);
  });

  return app;
}
```

`contract.test.ts` imports `board`, `eastBoard` and `fromContract`, and gets these as well:

```ts
test('both screens show the name of the teacher', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  assert.match(await board(api), /^16:00  English  Ms Lin  3 left$/m);
  assert.match(await eastBoard(api), /^16:00 English \(Ms Lin\)$/m);
});

test('what is really sent is what the description says', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  fromContract('Lesson').array().parse(await (await fetch(api + '/lessons')).json());
});
```

### Common mistakes (for the AI only)

- Editing `api.d.ts` by hand to turn it green. The next time it's generated that's gone, and the description's still wrong.
- Writing `as unknown as Lesson[]`, or putting `String(…)` round `l.teacher`. The red line's gone, and the screen still says `[object Object]`.
- Installing `openapi-typescript` together with TypeScript 7 and adding `--force` or `--legacy-peer-deps`. It installs, and stops the moment it runs.
- Using types instead of checking. Things from outside still have to be checked with Zod where they should be.
- Opening a `/v2` to change the name of one field.

### Explain it back

1. An interviewer asks, "The back end changes an endpoint. How do you keep the front end from breaking?" What do you say?
2. How do you change an API without breaking the people who already use it?

For the AI only: There's one description. The front end's types are generated from it, so a change goes red on the spot. The back end has a test that holds the real answer against the same one. For old programs that see none of this, only add and never change, and keep the old field until nobody uses it. For the second: I only add things: a new optional field, never a renamed or retyped one. If I have to replace a field, I send both for a while, mark the old one as deprecated, and remove it once nobody uses it. A check in CI compares the types and the real responses with the same OpenAPI file.

### Next

Authentication and authorisation: what's different. The endpoints are all written. Who's allowed to come and use them?
