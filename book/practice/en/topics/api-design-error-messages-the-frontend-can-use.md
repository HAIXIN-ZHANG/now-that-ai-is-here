---
name: Error messages the front end can use
line: You filled in four boxes, and the page says “Invalid input”. Which one? Have a guess.
need: Having written a POST with Express, and knowing a little HTML and JavaScript in the browser
time: 50 min
out: A sign-up form where the words turn up right beside whatever’s wrong
where: signup-api
checked: 2026-12-30
---
## Explanation

You’re at the counter to renew a licence. You push your papers across, and the person behind the glass says, “This isn’t complete.”

What’s missing? “Have a look for yourself.” You go home, hunt around for ages, add a photo, and queue again. “The photo’s here this time. Where’s the copy?”

The third time, you bring every piece of paper in the house.

### The back end knew all along

The person behind the glass could see it perfectly well. Three things are needed, and one look tells them which is missing. They just didn’t say.

A lot of APIs are like that. Take the order form for a small bookshop. The receiver’s empty, and the number of copies says 80. The server checked every one of them, and what it answered in the end was:

```json
{ "error": "Invalid input" }
```

When the front end gets that, the only thing it can do is say it again exactly as it is, in a red box: “Something went wrong”. The user looks at six boxes and starts guessing from the first.

So the person writing the page copies the rules out once more in the front end, to be able to tell which box it is. From that day on the same rule lives in two places, and sooner or later somebody forgets to change one of them.

### One error, three readers

An error message is for three kinds of reader, and each needs something different:

- **The user**: a sentence they can understand, best of all one that tells them what to do next.
- **The page**: which box, and what kind of mistake, so it can decide where to put the words and whether to show a different button.
- **Whoever gets woken up in the middle of the night**: an ID that finds that one time in the log.

Put each of the three in its own place, and none of them has to make do:

```json
{
  "error": "2 things to fix",
  "code": "INVALID_INPUT",
  "fields": [
    { "field": "receiver", "code": "REQUIRED", "message": "Who is it for? Fill in a name" },
    { "field": "copies", "code": "OUT_OF_RANGE", "message": "You can order 1 to 5 copies at a time" }
  ]
}
```

The name in `field` is the same as the box’s name in the form, so the page can go and find it, and write the words beside it. Two things are wrong, and they’re both said at once, so there’s no queuing a second time.

### The words change, the code doesn’t

`code` is a word for programs, like `REQUIRED` or `OUT_OF_STOCK`. The good thing about it is that once it’s agreed, it stays.

The sentence for people isn’t like that. Today it’s “You can order 1 to 5 copies at a time”. Next month somebody finds it stiff, and changes it to “Five copies at most, sorry!”. If the page went by that sentence:

```js
function advise(body) {
  if (body.error === 'Out of stock') return 'See other editions';
  return 'Try again';
}

console.log(advise({ code: 'OUT_OF_STOCK', error: 'Out of stock' }));
console.log(advise({ code: 'OUT_OF_STOCK', error: 'Sorry, the last one just went' }));
```

It prints:

```text
See other editions
Try again
```

All that happened is that it was put a little more politely, and for the user “See other editions” has turned into “Try again”. They can try a hundred times and there still won’t be one. Go by `code` instead, and it doesn’t matter how the wording changes, or whether it’s translated into French.

So divide up the codes by what the page is going to do. If the page would react in two different ways, there should be two codes. If it reacts the same way, there’s no need to split them.

### Keep going until they know what to do

Measure the sentence for people with one question. When they’ve read it, where do they put their hand?

| Not like this | Like this |
|---|---|
| Invalid parameter | Copies has to be 1 to 5 |
| Incorrect email format | An email address needs an @ |
| Operation failed | There are only 2 of this book left |
| Access denied | You’ve been signed out. Please sign in again |

“Access denied” is an especially alarming pair of words. All they did was leave a tab open overnight.

Saying no isn’t enough either. Hand over any number that’s useful while you’re at it. Not enough in stock: so how many are left? The back end knows, so put in a `"left": 2`, and the page can offer a “Change to 2 copies” button without asking again.

### Whose mistake is it?

The status code sorts them into big groups first, and the code gives the detail:

- **400**: it’s filled in wrongly. Change it and come back. A lot of teams use 422 too, and that’s FastAPI’s default.
- **409**: it’s all filled in correctly, but things as they are right now don’t allow it. The last one’s just been sold, say.
- **500**: it’s broken at our end, and nothing you change will help.

Be careful with the third. The more detail you give, the worse it gets. The database’s address, which line of code, which table: the user can’t make sense of it, and somebody who’s up to no good can. On the outside, say only “Something went wrong at our end”, with an ID. The real reason, along with that same ID, goes in your own log.

The user takes a screenshot and sends it to you with the ID on it, and one search gets you there. That’s a good deal quicker than asking, “What did you click on just then?”

There’s one kind of mistake you have to be vague about on purpose: signing in. Whether the email isn’t registered or the password’s wrong, answer “The email or password isn’t right”. Say it exactly, and you’re helping other people find out who has an account here.

### FastAPI has already said half of it

FastAPI does the checking by itself. With 8 copies and an empty title, it answers 422, and the body goes something like this:

```text
{"detail":[
  {"type":"string_too_short","loc":["body","title"],"msg":"String should have at least 1 character", …},
  {"type":"less_than_equal","loc":["body","copies"],"msg":"Input should be less than or equal to 5", …}
]}
```

All three things are there. `loc` is which box, `type` can serve as the code, and `msg` is a sentence. You don’t have to use that sentence. Write your own to go with the `type`.

It’s just that it doesn’t look like the `HTTPException` you throw yourself. In that one `detail` is a sentence, and not a list. The front end has to know two shapes, and it’s easy to miss one. You can write a handler that turns the two into the same shape.

### Is there a standard shape?

There is one, called Problem Details, number RFC 9457. It lays down a few names, `type`, `title`, `status` and `detail`, and you can add others yourself.

If a lot of people outside are going to use it, following that saves a lot of explaining. If it’s only for your own pages, choosing one of your own, and having only that one from beginning to end, is very good too.

## Topic · Error messages the front end can use

### Before we start

1. The last time a form wouldn't go through, what did the page say? Did you know what to change?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express`. If you've installed it before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names, and change the `form.html` in `form.js` to match.

`form.js`:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', left: 1 },
  { id: 2, name: 'Maths', left: 5 },
];

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(import.meta.dirname + '/form.html');
});

app.post('/signups', (req, res) => {
  const { courseId, name, email, people } = req.body ?? {};
  const course = courses.find((item) => item.id === courseId);
  if (!course || !name?.trim() || !email?.includes('@') || !Number.isInteger(people) || people < 1 || people > 4) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }
  if (people > course.left) {
    res.status(400).json({ error: 'Failed' });
    return;
  }
  course.left -= people;
  res.status(201).json({ course: course.name, people });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port);
});
```

`form.html`:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Sign up</title>
<style>
  body { font: 16px/1.6 system-ui; max-width: 24rem; margin: 2rem auto; }
  label { display: block; margin-top: 1rem; }
  input, select { font: inherit; width: 100%; box-sizing: border-box; }
  .problem { color: #b3261e; margin: 0; min-height: 1.6em; }
</style>
<form novalidate>
  <label>Course <select name="courseId"><option value="1">English<option value="2">Maths</select></label>
  <p class="problem" id="courseId-problem"></p>
  <label>Name <input name="name" aria-describedby="name-problem"></label>
  <p class="problem" id="name-problem"></p>
  <label>Email <input name="email" aria-describedby="email-problem"></label>
  <p class="problem" id="email-problem"></p>
  <label>How many people <input name="people" value="1" aria-describedby="people-problem"></label>
  <p class="problem" id="people-problem"></p>
  <button>Sign up</button>
  <p id="result" role="status"></p>
</form>
<script type="module">
const form = document.querySelector('form');
const result = document.querySelector('#result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const line of document.querySelectorAll('.problem')) line.textContent = '';
  const data = Object.fromEntries(new FormData(form));
  const res = await fetch('/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, courseId: Number(data.courseId), people: Number(data.people) }),
  });
  const body = await res.json();
  if (res.ok) {
    result.textContent = 'Signed up: ' + body.course + ', people: ' + body.people;
    return;
  }
  result.textContent = 'Something went wrong: ' + body.error;
});
</script>
</html>
```

Run `node --watch form.js` and open `http://127.0.0.1:3000` in the browser. When you change `form.js` and save, the server starts again by itself, and the places go back to how they were. When you change `form.html`, just refresh the page.

Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch form.js`. For the addresses below, go by what comes after "Running", and don't just remember 3000.

### Quick checks

1. (Step 2) Three boxes are wrong and the server stops at the first mistake it finds. How many times is the form sent before it goes through?
2. (Step 3) There aren't enough places. 400 or 409? What can go with it besides a sentence?
3. (Step 4) The sentence changes from "Full" to "Sorry, no places left", and the "See other courses" button stops appearing. What was the page going by?

### Goals

- Design one shape for errors: words for people, a code for programs, and which box it is.
- Have the page write the words beside the right box, and offer a next step too.
- When it's gone wrong at your end, say little on the outside, and leave an ID that can be looked up.

### Leave out

Writing the checks with Zod, the ins and outs of handling errors in one place, since the Node.js group covers that, more than one language, and complete accessible forms.

### References

<https://www.rfc-editor.org/rfc/rfc9457.html>
<https://google.aip.dev/193>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409>
<https://www.w3.org/WAI/tutorials/forms/notifications/>
<https://expressjs.com/en/guide/error-handling.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Leave the name empty, write `abc` for the email and 9 for the people, and press Sign up. Then fill it all in correctly, and sign up 3 people for English. Each time look only at the page, and write down whether you'd know what to change. Then look at `form.js`: what does the server know? | The page says `Invalid input` and `Failed`. You can write down that the server knows, for each of the four boxes, whether it's right, and also that English has 1 place left |
| 2 | Have the server check box by box and say it all at once: `{ error, code, fields }`, with `field`, `code` and `message` for each. The page writes the words below that box | With the same three boxes wrong, three sentences are each below their own box, and the line at the bottom is "3 things to fix". Put one right and send it again, and that sentence is gone |
| 3 | Change "not enough places" to 409 with the code `NOT_ENOUGH_SEATS`, and send `left` with it. When the page sees this code, it offers one more button, "Change to 1" | Sign up 3 for English and you see how many places are left, and the button. Press it, and 1 person's signed up. Sign up again, and the words say 0 places are left, with no button |
| 4 | Put the server's sentence about places another way, and leave the page as it is. Then make the server go wrong once on purpose, and on the outside give only one sentence and an ID | With new words the button's still there. When it goes wrong, there's nothing about the code on the page, and in the terminal you can find the real reason by the ID |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask me to be the user for once, and not to look at the code yet.

Ask before moving on: If the front end checks it all again itself, is there any need to change the back end?

Listen for: It can say so sooner, but the same rule has two copies then, and you change one and forget the other. As for how many places are left, the front end has no idea.

**Step 2**

If I'm stuck on the server: make an empty array `fields`, one `if` for each box, and `push` when it's wrong, without hurrying to `return`. When the checking's done, look: if the array isn't empty, answer 400. `field` has to be the same as `name` in the form.

If I'm stuck on the page: there's already a `<p>` below each box, whose `id` is the box's name with `-problem` after it. `for (const { field, message } of body.fields ?? [])`, and put the words into `#`, then `field`, then `-problem`. Use `textContent`, not `innerHTML`.

The `aria-describedby` on the input points to that line, so people using a screen reader hear the words too when they get to that box. If I like, I can also put the cursor in the first box that's wrong: `form.elements[…].focus()`.

Suggested codes for the four boxes: `NOT_FOUND`, `REQUIRED`, `EMAIL_FORMAT`, `OUT_OF_RANGE`. Other words are fine, as long as they stay the same.

Ask before moving on: What if a `field` comes back that isn't on the page?

Listen for: `querySelector` doesn't find it and gives `null`, and the page itself goes wrong. Allow for that when you write it, and if it isn't found put the words in the line at the bottom.

**Step 3**

If I'm stuck: the body for 409 is `{ error, code, left }`. Make the button with `document.createElement('button')`, and when it's pressed, change the box for people to `left`. It's inside the form, so pressing it sends the form again by itself. If `left` is 0, don't give a button.

400 is filled in wrongly, and 409 is filled in correctly and things as they are don't allow it. Divide up the codes by what the page is going to do. Here it's going to have an extra button, so it deserves a code of its own.

Ask before moving on: You can see there's 1 place left. When you press the button, are you sure to get it?

Listen for: Not for sure. Somebody else may take it in between. Then you get another 409, with 0 places this time.

**Step 4**

New words: change "Only 1 place left" to "English is nearly full, 1 place to go". The page goes by `code`, so it isn't affected.

Going wrong on purpose: add a line to the route for a moment, `if (name === 'boom') throw new Error('Could not reach the database');`, and fill in "boom" as the name. See first what the page does when it isn't handled. Then below all the routes add the middleware that takes errors, with four parameters, `(error, req, res, next)`. When it isn't handled, Express answers with a page of HTML, the page's `res.json()` fails, the line at the bottom still has the words from last time, and the user doesn't know a thing.

If I'm stuck: `crypto.randomUUID()` needs nothing installed. `console.error(requestId, error)`, and in the body only `error`, `code` and `requestId`. On the page, write the ID after the words. Once it's been tried, take that line out.

Ask before moving on: Is it a good idea to send `error.message` to the front end as well, to make it easier to look into?

Listen for: No. There may be the database's address in it, or names of tables, or file paths. With the ID you can look it up.

**Watch for**

Answering 200 when it went wrong, with `success: false` in the body. `res.ok` is true, and the page treats it as a success. A number for each error, `E1037`, that has to be looked up in a table. Use words people can read. The front end printing the whole of `fields` for the user to see. Saying "No such email" when signing in. That's helping other people find out who has an account.

### Quick check answers (for the AI only)

1. Four. Each of the first three brings back one more mistake. The server could have listed all of them the first time.
2. 409. It's filled in correctly, but things as they are don't allow it. Send how many places are left, and the page can offer something that will work.
3. The sentence, and sentences get reworded and translated. It should go by `code`, which stays the same once it's agreed.

### Explain it back

1. The back end says, "I'll keep my error messages short, and the front end can word them itself." What do you ask them to give you at the very least?
2. What makes a good API error response?

For the AI only: A code that doesn't change, which box is wrong, and any number that helps the user get further, such as how many places are left. With those, I'm happy to write the words. It has a clear message for people, a stable code for the program, and the name of the field that's wrong, so the page can show the message in the right place. Server errors only give a request ID, not the details.

### Next

Describe an API with OpenAPI: the addresses, the answers and the errors are all settled, and now they get written down in one list that both people and programs can read.
