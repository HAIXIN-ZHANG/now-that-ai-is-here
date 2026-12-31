---
name: Layers: routes, business rules and data
line: The rule was copied out twice, only one copy was changed, and Maths sold minus one places.
need: Having written routes with Express, and putting functions in another file and importing them
time: 45 min
out: Three files that each look after one thing, with the rule about places written only once
where: signup-api
checked: 2026-12-27
---
## Explanation

There’s a tennis court behind the flats. Each flat can book it once a week.

If you ring up, the building manager takes the booking, and remembers the rule. Later on there was a group chat as well. The manager’s nephew looks after that one, and nobody ever told him.

On Saturday morning, flat 302 played for four hours straight.

### Copy a rule out twice, and sooner or later they differ

The manager did nothing wrong, and nor did the nephew. What’s wrong is that the rule was kept in the manager’s head, the nephew needed a copy of his own, and something got lost in the copying.

It happens a lot in code. You can book on the website, and you can book from the office, and each has its own “have they booked already?”. One day it becomes twice a week. One place gets changed and the other gets forgotten.

The way out is to take the rule out and keep it in one place, and whoever comes asks it there.

### Three people, one job each

First find some empty ground:

```text
$ cd ~
$ mkdir court && cd court
$ pwd
/Users/lin/court
```

Go on if it ends in `court`. If it says `File exists`, choose another name and start again.

The one who looks after the booking book, `book.mjs`. Who’s booked, and where that’s written down, only this one knows:

```js not-run
const lines = [];
export const count = (home) =>
  lines.filter((line) => line === home).length;
export const write = (home) => lines.push(home);
```

The one who looks after the rule, `rules.mjs`. It doesn’t care how the book’s written, and only asks “how many times have they booked?”:

```js not-run
import { count, write } from './book.mjs';

export function reserve(home) {
  if (count(home) >= 1) return { done: false, why: 'again' };
  write(home);
  return { done: true };
}
```

The ones who do the talking at the front, `desk.mjs`. The manager and the nephew are both here. They don’t talk alike, and they ask the same rule:

```js not-run
import { reserve } from './rules.mjs';

function phone(home) {
  const { done } = reserve(home);
  console.log(done ? 'Lovely, I have you down for that.' : 'You have already booked this week, I am afraid.');
}
function chat(home) {
  const { done } = reserve(home);
  console.log(done ? '👌' : 'next week mate');
}

phone('302');
chat('302');
chat('501');
```

```text
$ node desk.mjs
Lovely, I have you down for that.
next week mate
👌
```

302 rang up first, then asked in the chat, and still didn’t get another go.

### Who knows whom

When you write a server, these three have names:

| Here | Usually called | Looks after |
|---|---|---|
| `desk.mjs` | Routes | Understanding what people want, and answering in words they understand |
| `rules.mjs` | Business rules, or the service | Whether they can, and whether they should |
| `book.mjs` | Data | Where things are kept, how they’re put in and how they’re taken out |

Going inwards, the front knows the rules, and the rules know the book. The other way round, they don’t.

The book has no idea that there’s such a thing as “once a week”. The rules don’t know either whether somebody rang or sent a message. All they give is a result, `{ done: false, why: 'again' }`, and what words that turns into is up to the front.

If the rules themselves said “You have already booked this week, I am afraid”, the nephew couldn’t use them.

Everybody uses slightly different names, and some people divide it up further. Express doesn’t mind how you do it, and has no rules about it.

### Change one thing, touch one place

Try it out on a few things that are going to happen:

- Once a week becomes twice. Only `rules.mjs` is touched.
- The building puts in a booking screen as well. Add one more at the front, and the rules and the book stay as they are.
- The book’s full, and it has to move to a database. Which one is touched? You tell me.

### What it looks like when it’s divided up wrongly

| What you see | What it’s telling you |
|---|---|
| The file with the rules has whole sentences in it for people to read | It’s speaking for the front. With another way in, that sentence is no use. |
| The same `if` is in two files | It’s been copied out again. Choose one place and keep it there. |
| To change one rule you have to touch five files | It’s been cut up too finely, or not along the line of “who looks after what”. |

## Topic · Layers: routes, business rules and data

### Before we start

1. "You can't sign up once it's full." The website needs that rule, and so does the front desk when it signs people up. How many times would you write it?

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

Open the folder in VS Code and make a new folder inside it, `layers`. If there's already one, choose another name. Put two files in it.

`layers/full.json`. Lin wants to sign up for Maths, which is number 2:

```json
{ "courseId": 2, "name": "Lin" }
```

`layers/app.js`:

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

app.get('/courses', (req, res) => {
  res.json(courses);
});

// People signing themselves up on the website
app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  if (course.left <= 0) {
    res.status(409).json({ error: 'Full' });
    return;
  }
  course.left -= 1;
  signups.push({ courseId: course.id, name: req.body.name });
  res.status(201).json({ left: course.left });
});

// The front desk signing up someone who rang
app.post('/desk/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  course.left -= 1;
  signups.push({ courseId: course.id, name: req.body.name });
  res.status(201).json({ left: course.left });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/courses');
});
```

Run `node --watch layers/app.js` in `signup-api`. When you change something and save, it runs again by itself, and the places go back to the start too. Open another terminal, go into `signup-api`, and sign up with this line. Change the address and you've changed the way in:

`curl -i -H 'Content-Type: application/json' -d @layers/full.json http://localhost:3000/signups`

### Quick checks

1. (Step 2) Should `req` and `res` turn up in the file that looks after the rules?
2. (Step 3) Later the list has to move to a database. Ideally, which file is the only one that changes?
3. (Step 4) Can you try "you can't sign up when it's full" without starting the server?

### Goals

- Put a rule in one place, and have several ways in all come and use it.
- Say what each of the three layers, routes, business rules and data, looks after.

### Leave out

Dividing it into more layers, writing it with classes, connecting to a database, and one shape for every error, which has a topic of its own later.

### References

<https://expressjs.com/en/guide/routing.html>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409>

Dividing it into these three layers is very common. It isn't a rule of Express, and the names vary from place to place.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign up for Maths, once by the website's way in and once by the front desk's, then look at `/courses` | The website answers 409, and the front desk answers 201 and `-1`. You can point to where the two pieces of code differ |
| 2 | Make a new `layers/service.js`, and gather "can they sign up, and how is it recorded" into one `signUp` that both ways in use. Move the courses and the list there too for now | Both ways in give 409, and Maths is still 0. There's no `req` or `res` in `service.js` |
| 3 | Make a new `layers/data.js` and move the courses and the list here. The other files only get and save things through functions | The results are the same as in the last step. Neither `app.js` nor `service.js` has a `courses.find` or a `signups.push` in it |
| 4 | Make a new `layers/try.js`. Without starting the server, use `signUp` directly to sign up for Physics twice, then for a course that doesn't exist | It prints three kinds of result: signed up, full, no such course |

### Tutor notes and answer key (for the AI only)

**Step 1**

This isn't bad code made up for the exercise. The second piece was copied from the first, and later somebody added the "Full" check on the website's side and forgot this one. Copy one rule out twice, and sooner or later they'll differ.

If I'm stuck: the front desk's address is `/desk/signups`. Look at the two pieces side by side. Which one's missing an `if`?

Ask before moving on: Put that `if` in, and isn't it fixed?

Listen for: It is for today. Next time it becomes "keep one place for someone who missed out last time", you still have to remember to change two places.

**Step 2**

First sort out what each line's concerned with. Some are receiving and sending, and some are keeping the rule. When you take the rule out, that's called the service. `service.js` has no idea that there's a website. It only takes the course's number and a name, and says what the result is. Which status code and what sentence are the route's business.

If I can't think how to say the result, show me one way first: when it works, give back `{ left: 2 }`, and when it doesn't, give back `{ problem: 'full' }`.

If I'm stuck: write `export function signUp(courseId, name)` first. It can end in three ways. What does each give back? The route looks at `result.problem` and decides whether to answer 404, 409 or 201.

For checking: if the two routes now look the same, they can share one handler, but it isn't required. `/courses` needs the courses too, so import them from `service.js` for now, and move them in the next step.

Ask before moving on: Why not let `signUp` do `res.status(409)` directly?

Listen for: Then only the website could use it. A test, or a program that runs by itself in the middle of the night, has no `res` to hand.

**Step 3**

What's left is where things are kept. It's an array now, and later it'll be a database. The others only say "give me course 2" and "record a sign-up", and don't mind how it's stored inside. When it moves to a database, this is the main file that changes.

If I'm stuck: which functions do you need? List what the others use. For example `listCourses`, `findCourse`, `addSignup`. Taking one off the places goes together with "record a sign-up".

Ask before moving on: The check "is it full?", should that stay in the service or move to the data?

Listen for: It stays in the service, because it's a rule. When there really is a database and two people go for the last place at once, the database will have to guard it as well.

**Step 4**

When a rule can stand by itself, it can be tried by itself, without starting a server or using `curl`. Only say what's wanted, and don't give the code.

If I'm stuck: import `signUp`, call it three times, and print each result. Physics is number 3 and has only 1 place left. Run it with `node layers/try.js`.

Ask before moving on: Does a little server with only one route need three layers too?

Listen for: No. Wait until the same rule's needed in a second place, or one file's too much to take in, and then divide it.

**Watch for**

Leaving out `./` or `.js` when importing your own files, which gives `Cannot find module` or `Cannot find package`. There are three files now, and the rule's been written out once more in the route all the same. The service gives back a sentence like "Sorry, it's full", and the route decides by the sentence. Change a word and they don't match any more, so use a fixed word.

### Quick check answers (for the AI only)

1. No. Those belong to the front. Hand the rules plain values and let them give back a result, and any way in can use them.
2. The one that looks after the data. The others only ask it questions, and don't know where the list is kept.
3. Yes. Call the function that has the rule, with a full course, and look at what it gives back.

### Explain it back

1. "You can't sign up after the closing date." Where does this new rule go, and how many places have to change?
2. Why keep business rules out of the route handler?

For the AI only: In `signUp`, one place. The route only has one more result to recognise, and answers with a suitable status code. So every entry point uses the same rule, and I can test the rule without starting a server.

### Next

Validate input with Zod
