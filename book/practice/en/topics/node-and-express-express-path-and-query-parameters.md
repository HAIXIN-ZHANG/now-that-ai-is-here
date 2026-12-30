---
name: Express: path and query parameters
line: Course 1 is definitely there. You ask for it, and what comes back is blank.
need: Having written a route with Express, and using `find` and `filter`
time: 35 min
out: A course API that looks things up by number and picks out what still has places
where: signup-api
checked: 2026-12-27
---
## Explanation

At the florist’s there’s a row of tin buckets, each with a number painted on it.

“Bucket three,” you say, and the florist walks over to three. Then you say, “White ones, not fully open,” and the florist bends down and starts choosing.

The first thing you said was which bucket. The second was how to choose. Without the first, the florist doesn’t know where to walk. Without the second, you’d get any old bunch, and that would be all right too.

### Before the question mark, and after it

A web address has the same two parts:

```text
/buckets/3?colour=off white&open=half
```

`/buckets/3` is called the path, and says which one you want. What comes after the question mark are the query parameters, and they say how to choose. Each is a pair, “name=content”, with `&` between them.

Leave Express out of it for now, and see how a note like that gets taken apart. Save this as `flowers.mjs`:

```js
const note = new URL(
  '/buckets/3?colour=off white&open=half',
  'http://127.0.0.1',
);

const [, , id] = note.pathname.split('/');
console.log('bucket:', id);
console.log('colour:', note.searchParams.get('colour'));
console.log('wrap it:', note.searchParams.get('wrap'));
console.log('on the road:', note.search);
```

It prints:

```text
bucket: 3
colour: off white
wrap it: null
on the road: ?colour=off%20white&open=half
```

For the thing nobody mentioned, you get nothing, and not an error. So with whatever comes after the question mark, always think what to do if they didn’t write it.

In the last line the space has turned into a percent sign and a number. Out on the road, an address only carries plain English letters, numbers and a few symbols. Anything else is changed into this first, and changed back when it arrives. The browser does it for you. When you see it in a log, don’t think something’s been scrambled.

### Express leaves you a gap

One route for each bucket, and by number twenty you’d have had enough. Express lets you leave a gap in the address:

```js not-run
app.get('/buckets/:id', (req, res) => {
  console.log(req.params.id, req.query.colour);
  res.json({ ok: true });
});
```

The `id` after the colon is a name for the gap. Whatever people fill in, you’ll find it at `req.params.id`. What’s after the question mark, Express collects in `req.query`.

The gap isn’t fussy. `/buckets/3` fits, and so does `/buckets/abc`. It won’t ask, “Is there such a bucket?” for you.

### Everything on the note is text

There’s a 3 painted on the bucket, and in your head that’s a quantity. But an address is a slip of paper, and everything written on it is text.

```js
const id = '3';
console.log(id + 1);
console.log(typeof id, typeof Number(id));
```

It prints:

```text
31
string number
```

The bucket after number three is now number thirty-one.

The trouble is that when you print them, the 3 that’s text and the 3 that’s a number look just the same. What happens when you hold it up against the numbers on your own list is the very first thing in the exercise.

It’s the same with `true` and `false`. Written on the note, they’re four letters and five letters.

### Be careful when you write the note, too

Now the other way round. When your code has to put together an address to ask somebody else, don’t just join it up with plus signs. If the colour says “red&white”, that `&` will be taken for a divider, and the second half’s lost.

Save this as `write-note.mjs`:

```js
const mix = 'red&white';

const glued = new URL('http://127.0.0.1/?colour=' + mix);
console.log(glued.searchParams.get('colour'));

const safe = new URL('http://127.0.0.1/');
safe.searchParams.set('colour', mix);
console.log(safe.searchParams.get('colour'));
```

It prints:

```text
red
red&white
```

Put it in with `searchParams.set`, and it does the wrapping for you.

### In front, or behind?

| What you’re not sure about | Ask yourself |
|---|---|
| Where the number goes | Without it, do you still know what’s being asked for? If not, it goes in the path. |
| Sorting, filtering, which page | It can be answered without them, so they go after the question mark. |
| Passwords and codes | Neither. Addresses stay in the browsing history, and in the server’s log too. |
| `curl` goes strange as soon as there’s an `&` | The terminal uses `&` for something else. Put the whole address in single quotes. |

## Topic · Express: path and query parameters

### Before we start

1. `/courses/1` and `/courses?open=true`. What do you think each one's asking?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If it isn't installed there yet, run `npm install express` inside it. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `params.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Physics', left: 1 },
];

const app = express();

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === req.params.id);
  res.json(course);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/courses');
});
```

Run `node --watch params.js`. When you change something and save, it runs again by itself. Open another terminal for `curl -i`. When there's a question mark in the address, put the whole address in single quotes.

### Quick checks

1. (Step 1) Course 2 is on the list, but `courses.find((c) => c.id === req.params.id)` never finds it. Why not?
2. (Step 2) The course can't be found. What should you answer?
3. (Step 3) With `?open=false`, what happens if you simply write `if (req.query.open)`?
4. (Step 4) Will `/courses/count` be taken by `/courses/:id`?

### Goals

- Take numbers and conditions out of an address, knowing that they're all text.
- Say what goes in the path and what goes after the question mark.

### Leave out

Paging and sorting, checking more complicated input, which the Zod topic covers, and addresses with many levels.

### References

<https://expressjs.com/en/guide/routing.html>
<https://expressjs.com/en/5x/api/request/>
<https://expressjs.com/en/guide/migrating-5.html>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask for `/courses`, then `/courses/1`. In the route, print `req.params.id` and its `typeof`, find the reason and fix it | Before, it's 200 with nothing in it. After, the English course comes back. You can say what's on each side of the `===` |
| 2 | Ask for `/courses/9` and `/courses/abc`, and change it so that it says so when it can't find one | Both are 404 and `{"error":"No such course"}`. `/courses/1` hasn't changed |
| 3 | Have `/courses?open=true` give only the courses that still have places. Then try `?open=false`, and nothing at all | With `true` it's English and Physics. In the other two cases all three courses are there |
| 4 | Add `/courses/count`, which answers `{ "count": 3 }`. Write it at the very bottom first and see what happens | You've seen "No such course". Once it's fixed it's 3, and you can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

In `/courses/:id`, there's a gap after the colon. Whatever people fill in goes into `req.params.id`. An address is a string of text, and what you take out of it is text too. `1 === '1'` isn't true, so `find` didn't find anything and gave back `undefined`, and what Express sent off was empty.

If I'm stuck: what's the `typeof` you printed? Do the `id`s in the list have quotes? Use `Number(…)` to turn one side into the same kind as the other.

Ask before moving on: With two equals signs, `==`, it finds it too. Why not do that?

Listen for: It quietly converts for you, by a lot of rules, and somewhere else you won't guess what it'll do. Convert it yourself once, where it can be seen.

**Step 2**

The status code is 200 and there's nothing in it, so the other side thinks everything's fine. When you can't find something, you have to say so yourself. Check first, answer 404, then `return`.

If I'm stuck: what does `find` give back when it finds nothing? After `res.status(404)` you can go straight on with `.json(…)`. `Number('abc')` is `NaN`, which isn't equal to anything, so it isn't found either, which suits us.

Ask before moving on: What if you leave out `return`?

Listen for: It carries on and answers again, and gives `Cannot set headers after they are sent`.

**Step 3**

What's after the question mark is in `req.query`. The path says "which one", and without it you don't know what's being asked for. After the question mark is "how to choose", and it can be answered without that. Only say what's wanted, and don't give the code.

If I'm stuck: print `req.query` first and look. Put the text `'false'` in an `if`. Does it count as true or false? Compare it directly with `'true'`.

Ask before moving on: Somebody writes `?open=true&open=false`. What will `req.query.open` be?

Listen for: An array. So you can't count on it being text. If you go straight ahead with something like `.trim()`, it may go wrong.

**Step 4**

Write it at the very bottom first, ask once, and see who answered. The gap `:id` takes anything, and that includes `count`. Express looks from the top down, so fixed addresses go before the ones with gaps.

If I'm stuck: which route said "No such course"? What did it take `count` for? Swap the two round.

Ask before moving on: What if one day there's a course whose number is `count`?

Listen for: Two meanings are after one address, and one of them has to change. Use numbers for the courses, or put the count at another address, and they won't collide.

**Watch for**

There's an `&` in the address after `curl` with no quotes round it, and the terminal takes the second half for another command. Writing `/courses/:id?` from an Express 4 guide to mean it's optional. 5 doesn't accept the question mark, and it has to be `/courses{/:id}`. Putting passwords or emails in the address, which stays in the browser's history and the server's log.

### Quick check answers (for the AI only)

1. `req.params.id` is the text `'2'`, and the list has the number 2. Use `Number` first.
2. 404, with a sentence that says so.
3. It counts as true, the opposite of what was meant. `'false'` is a piece of text with something in it.
4. Yes, if it's written below. Express takes the first one that fits, and `:id` fits anything.

### Explain it back

1. "Find English courses on Saturday morning that still have places." How would you write that address, and why?
2. When do you use a path parameter, and when a query parameter?

For the AI only: The answer's open. For example `/courses?name=…&time=…&open=true`: what's wanted is a set of courses, and the rest are conditions for choosing, so they go after the question mark. A path parameter says which thing I want, like /courses/1. A query parameter filters or adjusts the result, and it is usually optional.

### Next

Read a request body
