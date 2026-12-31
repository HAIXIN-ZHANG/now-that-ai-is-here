---
name: Can you trust the type of API data?
line: The type says it’s a number. What turned up is text.
need: fetch and await, and knowing what unknown is
time: 40 min
out: A gate that checks data from outside and keeps the bad data out
where: ts-signup
checked: 2026-12-25
---
## Explanation

The jar says “pitted olives”.

Dentists are very fond of this jar.

### You stuck the label on yourself

Save this as `jar.ts` in `ts-notes`, the folder from the start of “Why types, and how to run them”:

```ts
type Olive = { pits: number };

const parcel = Response.json({ pit: 1 });

const olive: Olive = await parcel.json();
console.log(olive.pits > 0 ? 'Careful, there is a stone' : 'Bite away');

export {};
```

`Response.json` makes a pretend reply on the spot, which saves going on the network. The last line, `export {}`, has nothing in it. With it there, the inspector treats this file as a module and allows `await` on the outside.

```text
$ npx tsc --noEmit jar.ts
$ node jar.ts
Bite away
```

It says in there, plain as day, that there’s a stone. They sent it as `pit` and you have it as `pits`. One letter out, so you get `undefined`, which isn’t more than 0, so bite away.

The inspector let it through because on line 5 you said it was an `Olive`. `parcel.json()` returns an `any`. It doesn’t know what it’s got, you stuck a label on the outside, and it went by the label.

The type goes on while you write the code. The goods arrive once it’s running. On delivery day, whoever stuck on the labels has long since gone home.

### Open one and look

There’s only one way to find out about stones. Open it and look. Create `gate.ts`:

```ts
type Olive = { pits: number };

function isOlive(thing: unknown): thing is Olive {
  return typeof thing === 'object'
    && thing !== null
    && 'pits' in thing
    && typeof thing.pits === 'number';
}

const parcels = ['{"pits":0}', '{"pit":1}', 'null'];
for (const parcel of parcels) {
  const thing: unknown = JSON.parse(parcel);
  if (isOlive(thing)) console.log('Taken in, stones:', thing.pits);
  else console.log('Sent back:', parcel);
}
```

It prints:

```text
Taken in, stones: 0
Sent back: {"pit":1}
Sent back: null
```

Inside `isOlive` it’s all ordinary questions. Is it an object, is it `null`, does it have `pits`, is `pits` a number? One no and it isn’t coming in.

The new part comes after the brackets: `thing is Olive`. When an ordinary function answers true or false, the inspector has no idea what the question was. Written this way, you’re telling it that if I nod, you can treat this as an olive. That’s why `thing.pits` can be used directly inside the `if`. A function like this is a type guard.

### It might not be a jar at all

Sometimes you open the parcel and it’s a letter of apology. Create `sorry.ts`:

```ts
const letter = Response.json({ note: 'sold out' }, { status: 404 });

console.log(letter.ok, letter.status);
console.log(await letter.json());

export {};
```

It prints:

```text
false 404
{ note: 'sold out' }
```

The letter is perfectly good JSON too. It can be read, and there’s no error of any kind. `fetch` is the same. If the other side answers with a 404 or a 500, it reckons the post was delivered and its job is done. It only throws an error when it couldn’t get through at all.

So there’s an order to opening the post. Look at the envelope first, `response.ok`. Then see whether what’s inside matches.

### Check at the door, and check once

You don’t need to open a jar and check every time you cook, either. Have a look when the delivery comes, take the good ones through to the kitchen, and from there on they’re olives you know. Anyone can use them without worrying.

What counts as a door? The API is one, and that includes parcels from your own side. The person at the next desk wrote the back end, but they released a new version last week and you didn’t. Your page has a few other doors open besides the API. Walk round and count them. There are probably more than you’d think.

When something’s off, say so out loud. If you quietly put in a 0, the next person reads “no stones”, and you’d have been better off not checking.

### All those questions

Four questions for one olive. An order with fifteen entries would keep you at the door all day. That’s why many projects use something ready-made, such as [Zod](https://zod.dev/basics). You write down once what an olive looks like. It uses that to check with and also gives you a type, so the label and the contents come off the same sheet of paper.

With or without it, you can’t skip the look at the door. People write guards too, and if one forgets a question he’ll nod just the same. Who’s going to notice? In the last step of the exercise you’ll leave one out and see.

## Topic · Can you trust the type of API data?

### Before we start

1. The back-end people say the number of places is a number. How do you know it really is?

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

Create `api.ts`. You don't need the internet, the server's a pretend one:

```ts
type Course = { id: string; name: string; seats: number };

// A pretend server: it sends the number of places as text
async function getCourse(): Promise<Response> {
  return Response.json({ id: 'c1', name: 'English', seats: '10' });
}

const response = await getCourse();
const course: Course = await response.json();
console.log(course.name, 'after adding two places:', course.seats + 2);
```

### Quick checks

1. (Step 1) `const course: Course = await response.json()`. Has anything really been checked here?
2. (Step 2) What does a return type of `value is Course` mean?
3. (Step 3) The server's down for maintenance and sends a 503 with a web page. You go straight to `json()` without looking at `ok`. What happens?

### Goals

- Say where types help, and where they're only something you said yourself.
- Check data once where it comes in, and stop the bad data there.

### Leave out

Installing and using a validation library, and generating types from an API automatically.

### References

<https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates>
<https://developer.mozilla.org/en-US/docs/Web/API/Response/json>
<https://developer.mozilla.org/en-US/docs/Web/API/Response/ok>
<https://zod.dev/basics>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read the types and guess what it prints, then run both commands | It prints `102` and `npx tsc` says nothing. You can say who made it believe `seats` was a number |
| 2 | Write `isCourse(value: unknown): value is Course`, and throw "the course data is the wrong shape" if it isn't | With places as text it throws the error. Change them to the number `10` and it prints `12` |
| 3 | Wrap the reading in `readCourse(response)`: first see whether the server said yes, then check the shape. Try each of five replies | A table with five rows, good, places as text, no name, `null` and 500, with what you saw for each |
| 4 | Remove the part of `isCourse` that checks `seats` on purpose. See who notices, then put it back | `npx tsc` reports nothing and bad data gets in again. You can say what you'd rely on to keep this function right |

### Tutor notes and answer key (for the AI only)

**Step 1**

Types only exist while the code is being written. The data arrives at runtime, and by then the types are gone. `response.json()` returns an `any`. Writing `: Course` is me saying that it is one, not anyone checking that it is.

If I'm stuck: are there quotes round the `seats` the server sends? What's `'10' + 2`? Rest the mouse on `response.json` and see what it returns.

Ask before moving on: Would `as Course` be any better than `: Course`?

Listen for: No. It's still your word for it, and nobody checks.

**Step 2**

Have a real look at the door. Treat it as `unknown` first, and as a course only once it's been checked. `value is Course` says: if I return `true`, you can treat it as a `Course`. That's a type guard.

If I'm stuck: check for an object and for `null` first. For each of the three entries check two things, whether it's there and what kind it is. Use it as `if (!isCourse(data)) throw new Error(…)`. Below that line it's a `Course`.

Ask before moving on: The data's wrong. Why throw an error and not quietly make it 0?

Listen for: 0 would show as "Full" and look real. When something's wrong, people need to see it.

**Step 3**

There's more than one way to be bad. If the server itself is in trouble, what comes back may not be a course at all. Look at `response.ok` first. `fetch` doesn't throw on a 404 or a 500, you have to look.

If I'm stuck: a pretend 500 is `Response.json({ error: 'broken' }, { status: 500 })`. Put the five replies in an array and use `for…of`. Wrap each one in `try…catch` and print `error.message`, so one bad reply doesn't stop the rest. `error` is `unknown`, so look at `error instanceof Error` first.

Ask before moving on: Of the five, which would you tell the user to try again later, and which would you take to whoever runs the API?

Listen for: Someone can try again later after a 500. If the shape is wrong, trying again gives the same thing, so record it and tell the people who write the API.

**Step 4**

See whether it'll check the guard for you. It won't. If the guard says `true`, it believes it. So try the guard on a few pieces of bad data and keep those as tests.

If I'm stuck: remove one condition only. Run the five replies again. Which row changed? Put it back and run them once more.

Ask before moving on: There are twenty APIs. Would you write one of these by hand for each?

Listen for: No. Many projects use a library such as Zod. You write the shape once, and it does the checking and gives you a type. It's the same idea as today's.

**Watch for**

Checking everywhere the data is used. Once, where it comes in, is enough. Checking that an entry is there but not what kind it is. Deciding there's no need because you wrote the back end too. The two sides aren't released at the same moment, so they can still disagree.

### Quick check answers (for the AI only)

1. No. You've only said that it is one.
2. If it returns `true`, TypeScript treats the value as a `Course`.
3. `fetch` doesn't throw. The reading does, and all it says is that the JSON makes no sense, not that the server's in trouble. Look at `ok` first.

### Explain it back

1. Which data counts as coming from outside? Name two besides an API.
2. Does TypeScript check the data from an API?

For the AI only: Any two of: what's stored in the browser, what a user fills in, what's in the web address, a file that's read in, an answer from an AI. No, types are gone at runtime, so the annotation is only my claim. Validate the response where it enters the app.

### Next

Read a tsconfig, and what strict does
