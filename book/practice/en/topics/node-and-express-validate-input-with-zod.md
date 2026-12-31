---
name: Validate input with Zod
line: Someone signed up minus three people, and now there are more places than before.
need: Reading a request body, and having written a POST with Express
time: 40 min
out: A door that turns away sign-ups that don’t make sense, before they get in
where: signup-api
checked: 2026-12-27
---
## Explanation

On the bench at the timber yard there’s a pile of slips. Customers fill them in themselves, and the yard cuts the boards.

Where it says length, one person wrote 76. One wrote “about two and a half foot”. One wrote “same as last year”. And one wrote 7.6, probably missing the bit that says centimetres.

Once the saw’s been through, you can’t put the timber back.

### You find out when it’s cut

Other people write the slips, and you’ve no say in what they write. The code won’t worry on your behalf either. Whatever it’s given, it goes on calculating.

The yard adds two centimetres for sanding:

```js
const slip = { length: '76' };
console.log('cut', slip.length + 2, 'cm');
```

It prints:

```text
cut 762 cm
```

The 76 on that slip has quotes round it. It’s two characters, not a number. There was no error, and seven and a half metres of board have been cut.

However strict the box on your web page is, it only looks after people who come from that page. To hand a slip to the server, nobody has to use your page.

### Write out a sample first

In the end the yard learnt. Now there’s a filled-in sample on the counter. Every slip that comes in gets held up against it, and if it doesn’t look like that, it goes straight back.

Zod helps you write the sample. It has to be installed first, and you’ll do that in the exercise. Here, just see how it talks:

```js not-run
import * as z from 'zod';

const Board = z.object({
  length: z.int().min(40).max(200),
  edge: z.enum(['square', 'rounded']),
});

const slips = [
  { length: 76, edge: 'rounded' },
  { length: '76', edge: 'rounded' },
  { length: 7.6, edge: 'wavy' },
];

for (const slip of slips) {
  const result = Board.safeParse(slip);
  if (result.success) {
    console.log('taken', result.data);
    continue;
  }
  for (const issue of result.error.issues) {
    console.log('sent back', issue.path.join('.'), issue.code);
  }
}
```

Saved as `measure.mjs` and run with Zod 4.6, it gives this:

```text
taken { length: 76, edge: 'rounded' }
sent back length invalid_type
sent back length invalid_type
sent back edge invalid_value
```

The `Board` piece is called a schema, and it’s the sample. Read it from top to bottom and it’s like someone talking: the length is a whole number, forty to two hundred, and there are only two kinds of edge.

The third slip was sent back for two things at once. It didn’t wait until one was fixed to mention the other, and that saves the customer a trip.

### The sample only shows what’s right

Look at those lines in `Board` again. Not one of them says “not this”. The yard didn’t write “no feet”, and it didn’t write “no same as last year”.

Why not do it the other way, and add an `if` every time you see something bad? It sounds like less work. Think about that pile of slips first.

There’s another good thing about writing one sample. These few lines are in one place, and somebody new reads them once and knows what kind of slip this yard takes. With `if`s all over the code, they’d have to go round the whole yard asking.

### It can pass the check and still be wrong

| What you run into | How to think about it |
|---|---|
| The length says 176, and it passed | The sample says forty to two hundred, so it isn’t wrong. Their finger pressed an extra 1. Something like that needs showing to a person to confirm. |
| Does what you take from your own storeroom need checking? | You put it there yourself, and it was checked on the way in, so usually not. What another system gives you does. |
| A number from the address is always called a `string` | Everything in an address is text. Convert it, then check. Zod has `z.coerce.number()`. |
| You wrote `z.string().email()` from an old guide, and the editor’s put a line through it | Zod 4 writes it another way, simply `z.email()`. |

### Check at the door, then use the new one

It matters where you check, too. Put it at the very front, while the saw, the timber and the glue haven’t been touched. Once it’s passed, nobody further on has to ask again, “Is this 76 a number?”

There’s one thing that’s easily missed. After `safeParse` you’ve got two slips in your hand, the one the customer brought, and the one that’s been checked, in `result.data`. Which one is the rest of the work done from?

And what if the customer added a line of their own at the bottom, “Paid”? Is that line on both slips? In the exercise you’ll hand one in and see.

## Topic · Validate input with Zod

### Before we start

1. The box for the number of people on the web page only goes from 1 to 4. Can the server still receive `-3`?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If either one isn't installed there yet, run `npm install express zod` inside it. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, the one after `zod` with 4, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make three new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`good.json`:

```json
{ "courseId": 1, "name": "Lin", "people": 2 }
```

`bad.json`:

```json
{ "courseId": 1, "people": "-3", "paid": true }
```

`validate.js`:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Physics', left: 1 },
];
const signups = [];

const app = express();
app.use(express.json());

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  if (req.body.people > course.left) {
    res.status(409).json({ error: 'Not enough places' });
    return;
  }
  course.left -= req.body.people;
  signups.push({ id: signups.length + 1, ...req.body });
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/signups');
});
```

Run `node --watch validate.js`. When you change something and save, it runs again by itself, and the list and the places go back to the start too. Open another terminal, go into the same folder, and sign up with this line. Change the file name and you've changed what's sent:

`curl -i -H 'Content-Type: application/json' -d @bad.json http://localhost:3000/signups`

### Quick checks

1. (Step 1) The box on the page only takes whole numbers from 1 to 5. Can the server still be sent a `-3`?
2. (Step 2) What do `parse` and `safeParse` each do when something's wrong?
3. (Step 4) An extra `paid` was handed in. What does `z.object` do with it by default?

### Goals

- Write "what kind of sign-up do we take?" as one schema, and check it once at the door.
- Tell the other side which item's wrong, and after that use only the checked one.

### Leave out

Everything Zod can write, sharing one check between the front and back ends, and one shape for every error, which is the next topic.

### References

<https://zod.dev/basics>
<https://zod.dev/api>
<https://zod.dev/error-customization>
<https://expressjs.com/en/5x/api/request/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Hand in `bad.json` first, then look at `/signups` | It answers 201, and English has gone from 3 places to 6. You can point to three things about this entry in the list that shouldn't be so |
| 2 | Write a schema: the course number is a whole number, the name isn't empty once the spaces at both ends are gone, and the number of people is a whole number from 1 to 4. Check with `safeParse`, and answer 400 if it's wrong | `bad.json` is 400 and the list is still empty. `good.json` is 201, with 1 place left |
| 3 | In the 400, say clearly in plain words which item's wrong and how to fix it | You hand in `bad.json` and see one sentence each for `name` and `people` |
| 4 | Add `"paid": true` to `good.json`, hand it in and look at the list. Then change it to use only the checked one | Before, `paid` is in the list. After, it isn't. In the code, `req.body` doesn't turn up again once it's been checked |

### Tutor notes and answer key (for the AI only)

**Step 1**

Anyone can go round the web page, as I'm doing now, and hand in whatever they like with `curl`. `3 - '-3'` is 6, because JavaScript quietly turned the text into a number. There's no error, and the data's already spoilt, which is worse than an error.

If I'm stuck: the three things. What's missing, which one has quotes round it, and what's extra? Is `'-3' > 3` true? Why didn't "Not enough places" stop it?

Ask before moving on: Would it be enough to add a line that says "send it back if there are fewer than 1"?

Listen for: That only stops this one. The name is empty, there are 1.5 people, nothing was handed in at all: each has to be thought of again. Better to write down clearly what's right, and not take anything else.

**Step 2**

With Zod you write a "sample", called a schema, and hold the data up against it.

If I haven't used it, show me another example first:

```js
import * as z from 'zod';
const Book = z.object({ title: z.string().min(1), pages: z.int().min(1) });
const result = Book.safeParse(data);
```

`safeParse` doesn't throw an error. `result.success` says whether it's right. If it is, it's in `result.data`, and if it isn't, look in `result.error`. `parse` throws an error straight away when something's wrong.

If I'm stuck: to take the spaces off, use `.trim()`, before `.min(1)`. Put the check first thing in the route, before looking for the course. If it's wrong, answer 400, then `return`.

Ask before moving on: Hand in nothing at all, not even `Content-Type`. What happens now?

Listen for: Also 400. `req.body` is `undefined`, which isn't an object, so the schema doesn't take it either.

**Step 3**

If you only say "wrong", the other side has to guess. Print `result.error.issues` first and see what's in there. Every issue has a `path`, which says which item, and a `message`, which says what's wrong with it. You can write the words yourself: `z.int('Pages must be a whole number').min(1, 'At least 1 page')`.

If I'm stuck: use `map`, and take only two things from each. `path` is an array, so join it with `join('.')`. A `name` that wasn't handed in at all and one that's empty are two different mistakes, and both places need words.

When nothing's handed in, or `Content-Type` is missing, `req.body` is `undefined`. There's only one issue, its `path` is empty, and the words are still Zod's own, `Invalid input: expected object, received undefined`. If I come across it, tell me that the words for the whole object go in the second place in `z.object`: `z.object({ … }, 'Send a sign-up as JSON')`.

Ask before moving on: What's wrong with sending `issues` off just as they are?

Listen for: That's Zod's own shape, and the front end will be written to match it. If you change tools one day, both sides have to change.

**Step 4**

See first what's extra in the list, then think which line let it in. By default `z.object` quietly takes off anything that isn't written in it, but only in `result.data`. `req.body` stays as it was. If you go on using `req.body` after the check, you might as well not have checked.

If I'm stuck: which line tips the whole `req.body` into the list? After the check write `const signup = result.data;`, and use that for everything below. Search for `req.body` in the editor. There should be only one place left.

Ask before moving on: What if you want extra items to count as wrong too?

Listen for: Use `z.strictObject`.

**Watch for**

Putting "are there enough places?" in the schema as well. That depends on how many are left now. It's a business rule, and comes after the check on the shape. Using `z.coerce.number()` on every bit of text you see. In JSON, text and numbers can be told apart, so if it's handed in wrong, send it back. What comes from an address is what needs converting. Writing `z.string().email()` from an old guide. In Zod 4 the advice is to write `z.email()`.

### Quick check answers (for the AI only)

1. Yes. Somebody can send a request without ever opening the page. The check on the page is there to help people, and the one on the server is the one that counts.
2. `parse` throws an error. `safeParse` doesn't. It gives you a result, and you look at `success` yourself.
3. It leaves it out of the checked one, `result.data`, and doesn't complain. The one that was handed in still has it.

### Explain it back

1. The front end does the same check. Can the back end leave it out?
2. What do you do after safeParse succeeds?

For the AI only: No. Anyone can go round the front end's check, and the two sides aren't always updated at the same time. I use result.data, not the original body. It has only the fields in my schema, already checked and trimmed.

### Next

One shape for every error response
