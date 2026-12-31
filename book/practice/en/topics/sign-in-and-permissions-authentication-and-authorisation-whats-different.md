---
name: Authentication and authorisation: what’s different
line: The pass opened the front door, so surely it opens the finance office too.
need: Having written a few routes with Express, and knowing what middleware is
time: 35 min
out: Two gates: one asks who you are, the next looks at whether you can go in
where: signup-api
checked: 2026-12-30
---
## Explanation

Somebody new starts on Monday and gets a pass on a lanyard. Front door, beep, green light. Lift, beep, green light.

They get to the finance office. Beep. Red light.

They give the pass a wipe on their sleeve and try again. Still red. There’s nothing wrong with the pass. The machine knows perfectly well who they are, and because it knows, it stays shut.

### Two questions

That one beep asked two things:

- **Who are you?** This is called authentication. It looks at whether the pass is real, and whose it is.
- **Can you do this?** This is called authorisation. It looks at this person, and at this door.

The two words look like cousins, and in code they often get cut down to `authn` and `authz`. That’s one letter apart, and plenty of people read it wrong. If you can’t keep them straight, never mind, think of the pass: first the person, then the door.

It can’t go the other way round. If you don’t know who it is, you can’t say whether they can go in.

### Two ways of being turned away

| Status code | Meaning | What they should do |
|---|---|---|
| 401 | I don’t know who you are | Sign in, and come back |
| 403 | I know who you are, and you can’t go in | Send somebody else, or ask for permission |

The official name of 401 is Unauthorized, which sounds like “not authorised”. What it really means is “not authenticated”. It got its name early on and it’s too late to change it, so the best we can do is all know about it.

Once the two are kept apart, the front end knows what to do. For a 401 it takes them to the sign-in page. A 403 is still a 403 if they sign in a hundred times, so what it should do is tell them who to ask for permission.

### One shop, three kinds of people

Take the office side of a florist’s. Anybody can look at the flowers, the staff can change prices, and only the owner can see the accounts. Write it out as a table:

| | See the flowers | Change a price | See the accounts |
|---|---|---|---|
| Someone walking past | Yes | 401 | 401 |
| Staff | Yes | Yes | 403 |
| The owner | Yes | Yes | Yes |

Draw this table first, and write the code after. While you’re drawing it, all the arguments happen on paper. Can the staff see the accounts? What about the one who’s only here for the holidays? A programmer can’t settle those alone, and nobody will answer you until it’s been drawn.

Dividing it up by “what kind of person” is called going by role. People come and go, and all you have to change is which role they are. You don’t have to go round every door.

### In code it’s two gates

```js
const staff = { ravi: 'clerk', helen: 'owner' };

function whoIs(card) {
  return staff[card] ? { name: card, role: staff[card] } : null;
}

function enter(card, allowed) {
  const person = whoIs(card);
  if (!person) return 401;
  if (!allowed.includes(person.role)) return 403;
  return 200;
}

console.log(enter(undefined, ['owner']));
console.log(enter('ravi', ['owner']));
console.log(enter('ravi', ['clerk', 'owner']));
```

It prints:

```text
401
403
200
```

`whoIs` only looks after knowing people, and `allowed` only says who this door lets in. Write the two separately, and when you change to another way of signing in one day, only the first half changes. When there’s one more door, only the second half does.

In Express these two happen to be two pieces of middleware. The first works out who it is and puts them on `req`. The second looks at the role, and if it’s wrong, stops them.

### The door nobody put a lock on

When something really goes wrong, it’s seldom a lock that’s been picked. Mostly it’s a door that nobody remembered to put a lock on.

The shop gets a new page, “Refunds this month”. Whoever’s writing it thinks they’ll get it running first and add the permissions later. Then they get busy with something else, and the door stands wide open. Anybody who types the address walks straight in.

Add them door by door and one will always get missed. It’s better the other way round: **locked by default**, and whatever’s to be open to the public is written down, line by line. Then when somebody forgets, the result is a person who can’t get in coming to ask you, and not a person who’s quietly got in.

There’s something else that looks like a lock: hiding the button. The word “Accounts” isn’t anywhere on the staff’s page, but the address is still there, and the request can still be sent. Hiding a button keeps the page tidy. It doesn’t lock the door. The door has to be on the server.

### FastAPI writes it another way

FastAPI has middleware too, but its documentation writes these two with dependencies. One function works out who it is. Another function first gets that person, then looks at the role. Whichever endpoint needs it has it among its parameters.

If you want a whole group locked, hang it on `APIRouter(dependencies=[…])`, and any endpoint added to the group later has it by itself.

### Half of it’s still missing

Knowing they’re staff isn’t enough. Staff can change prices, but can they change another shop’s prices? A student can cancel a booking, but can they cancel somebody else’s?

Looking at the role won’t answer that. You have to go and see whose record it is. That’s another topic, and it’s the one where the most goes wrong.

## Topic · Authentication and authorisation: what’s different

### Before we start

1. Have you ever been signed in, clicked on a page, and been told "You don't have permission"? Would signing in again have helped?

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

Open the folder in VS Code and make a new `who.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const people = [
  { id: 1, name: 'lin', role: 'student' },
  { id: 2, name: 'helen', role: 'teacher' },
];
const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
];
const signups = [
  { id: 1, courseId: 1, student: 'lin', phone: '0400 000 001' },
  { id: 2, courseId: 1, student: 'may', phone: '0400 000 002' },
];

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/me', (req, res) => {
  const person = people.find((item) => item.name === req.get('X-User'));
  res.json({ hello: person.name, role: person.role });
});

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.patch('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  course.left = req.body.left;
  res.json(course);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/courses');
});
```

Run `node --watch who.js`. When you change something and save, it runs again by itself. Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch who.js`, and change the 3000 in the lines below too.

Open another terminal and ask with these. `lin` is a student and `helen` is a teacher:

- Without saying who you are: `curl -i http://127.0.0.1:3000/me`
- Saying you're lin: `curl -i -H 'X-User: lin' http://127.0.0.1:3000/me`
- Changing the places: `curl -i -X PATCH -H 'X-User: lin' -H 'Content-Type: application/json' -d '{"left":99}' http://127.0.0.1:3000/courses/1`

"Signing in" here is a sticky name badge you write yourself. Whoever the header says you are, that's who you are. Use it for now to practise keeping the two jobs apart. Real signing in comes in the topics after this one.

### Quick checks

1. (Step 1) Somebody's typed the right password, and then the accounts page won't let them in. Which of the two stopped them?
2. (Step 2) Somebody's been signed in all morning, and suddenly every request comes back 401. What's probably happened, and what should the page do?
3. (Step 4) Every door's open unless somebody adds a check, and a colleague forgets one. How do you find out?

### Goals

- Say what authentication and authorisation each look after, and which comes first.
- Use 401 and 403 correctly.
- Have a newly added endpoint be locked by default.

### Leave out

Passwords, cookies and tokens, which are later topics, only being able to change your own records, which "Who may change this record" covers, and signing in with Google.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403>
<https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
<https://expressjs.com/en/guide/using-middleware.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without changing the code, ask for four things as each of three people (nobody, `lin`, `helen`): see the courses, see yourself, see all the sign-ups, change the places. Draw a table of three rows and four columns, write what happens now, and then what should happen | You can point out three things that shouldn't be open: without signing in you can see other people's phone numbers, and change the places too; `lin` can do all of it as well; `/me` without signing in is 500, and it should be 401 |
| 2 | Write the middleware `signedIn`: if it knows them it puts them on `req.person`, and if it doesn't it answers 401. Use it for `/me` | `lin` is 200, not saying is 401, and a name that isn't there is 401 too |
| 3 | Write `only('teacher')`, and use it both for seeing all the sign-ups and for changing the places | `lin` is 403, `helen` is 200, not saying who you are is 401, the same as the "should" part of your table |
| 4 | Right at the bottom add a new endpoint, `/refunds`, without any checks for now, and ask for it without signing in. Then change it so that everything needs signing in by default, and only `/courses` is open to the public | At first it's 200, and after the change it's 401, without a word of that endpoint itself being touched |
| 5 | Be the teacher for once, without a password: `curl -H 'X-User: helen' http://127.0.0.1:3000/signups` | You can say which half is real now, and which half is still pretend |

### Tutor notes and answer key (for the AI only)

**Step 1**

Anybody can see the courses. Seeing yourself needs signing in. Seeing all the sign-ups and changing the places are only for a teacher. Ask me to fill in the "should" part myself first, and then give me this to compare.

Authentication asks "Who are you?" and authorisation asks "Can you do this?" The person always comes first.

Ask before moving on: Why is `/me` without signing in a 500?

Listen for: Nobody's found, `person` is `undefined`, and reading `person.name` blows up. The server isn't broken. It didn't ask properly first.

**Step 2**

If I'm stuck: middleware has three parameters, `(req, res, next)`. When nobody's found, answer 401 and `return`, and don't call `next()` after that. When somebody is, `req.person = person; next();`. Put it only on `/me` for now: `app.get('/me', signedIn, …)`.

Ask before moving on: You forget to write `next()`. What will you see?

Listen for: The request keeps spinning, and there's no answer.

**Step 3**

If I'm stuck: `only` is a function that takes a role and hands back a piece of middleware: `const only = (role) => (req, res, next) => { … }`. Put on both, `signedIn` first and then `only('teacher')`.

Swap them round, and it'll ask what the role is of somebody who isn't there yet, and that's another 500.

Ask before moving on: Why not write "is this a teacher" inside every route?

Listen for: Copy it four times, and when it changes one will get missed. Give it a name, and you can also see at a glance, reading the route, what permission it needs.

**Step 4**

Write the new endpoint as `app.get('/refunds', (req, res) => { res.json(['Lin, $40 back']); });`.

If I'm stuck: leave `app.get('/courses', …)` right at the front. Below it write one line, `app.use(signedIn);`, and everything further down needs signing in. The `signedIn` that was put on by itself earlier can come off.

Only the "signed in" part is there by default. `/refunds` should have `only('teacher')` added too. Ask me to put it in.

After the change, asking for an address that isn't there is 401 as well, and not 404. That's quite normal. Someone who hasn't signed in doesn't need to know whether there's such a page.

Ask before moving on: The front end hides the "Refunds" button. Do you still need this check?

Listen for: Yes. Anyone can type the address, and hiding a button doesn't stop a request.

**Step 5**

The authorisation half is real, and the rules are written on the server. The authentication half is pretend, and anybody can write that name badge. Really signing in means showing something other people couldn't have written, and that's what the topics after this one do.

Ask before moving on: When it's changed to real signing in, which lines need changing?

Listen for: Only the one in `signedIn` that works out who it is. `only` and the routes aren't touched.

**Watch for**

Answering 403 when they haven't signed in, so the front end doesn't know to take them to sign in. Believing a role sent by the front end, `{"role":"teacher"}`. The server has to look the role up itself. Leaving a pretend badge like `X-User` in what goes online. It's only for this exercise.

### Quick check answers (for the AI only)

1. Authorisation, which asks what they can do. Authentication asks who they are, and that went through.
2. Their sign-in has run out, so the server doesn't know who they are any more. Take them to sign in again. For a 403 that wouldn't help, so you'd say they haven't got permission.
3. Perhaps you don't, because nothing looks wrong. If it's locked by default, somebody who can't get in comes and asks.

### Explain it back

1. A workmate says, "They're all signed in, so it should be safe, shouldn't it?" What do you say?
2. What's the difference between authentication and authorisation?

For the AI only: Signing in only tells us who they are. A student who's signed in still shouldn't see everybody's phone number. Every endpoint also has to look at whether they can do this. Authentication is about who you are. Authorisation is about what you're allowed to do. We check who you are first; if we don't know, it's a 401, and if you're not allowed, it's a 403.

### Next

How to store passwords: to know who somebody is, there first has to be something only they know.
