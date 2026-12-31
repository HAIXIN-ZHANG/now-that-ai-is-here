---
name: Who may change this record
line: The address ends in a 1. They change it to a 2, and there’s somebody else’s phone number.
need: Knowing authentication and authorisation, and having written a PATCH with Express
time: 40 min
out: One rule that looks after who can see, who can change, and which bits they can change
where: signup-api
checked: 2026-12-30
---
## Explanation

You’ve ordered some dinner to be delivered, and a text comes with a link in it. Open it and you can see where the rider’s got to. At the end of the address there’s a string of digits: 88213.

Fingers get bored sometimes. You change the last digit to a 4, and press Enter.

It’s somebody else’s dinner. Two laksas, go easy on the chilli, sixth floor, and a phone number.

You didn’t crack anything. You didn’t even try a password. All you did was count.

### Signed in doesn’t mean it’s theirs

It isn’t that whoever wrote this page never thought about safety. They may well have checked for signing in. But signing in only answers “Who are you?” It doesn’t answer “Is this order yours?”

This kind of hole has a name. It’s called IDOR, or broken object level authorisation. OWASP has a list of the ten biggest risks for APIs, and in the 2023 edition this one’s first. It isn’t first because it’s hard. It’s because it’s so easy to forget. Leave out one line, and the page is still fine, the tests are still green, and nobody can tell.

The code that’s broken looks almost exactly like the code that works.

### Say whose, at the moment you look

The safest way to write it is not to make “find” and “check” two separate things. At the moment you look, bring the person along:

```js
const orders = [
  { id: 88213, eater: 'mona', note: 'No coriander' },
  { id: 88214, eater: 'theo', note: 'Easy on the chilli' },
];

const findAny = (id) => orders.find((item) => item.id === id);
const findMine = (id, person) => orders.find((item) => item.id === id && item.eater === person);

console.log(findAny(88214)?.note);
console.log(findMine(88214, 'mona')?.note);
console.log(findMine(88213, 'mona')?.note);
```

It prints:

```text
Easy on the chilli
undefined
No coriander
```

When `mona` goes looking for 88214, what she gets isn’t “you’re not allowed to look”, it’s “there isn’t one”. It’s the same in SQL, with one more piece in the condition:

```sql
select * from orders where id = $1 and eater_id = $2;
```

The second value has to come from the session, and can’t come from the request. When it says “who I am” in the request, that’s only what they say.

### 404 or 403?

For somebody else’s order, should you say “You can’t look” or “There’s no such order”?

Say 403, and you’re telling them: there is such an order, you’re just not getting it. They go on counting, and they know how many you sell in a day. Say 404, and they can’t tell whether it isn’t there, or isn’t theirs.

So for other people’s things, 404 is often used. When’s 403 the one to use, then? When they already know the thing’s there, and there’s no point in hiding it. They can see the list of people on their own course, say, but they can’t change it.

Whichever you choose, it has to be the same all over the site.

### A number that’s hard to guess isn’t a lock

Some people say, change the number to a long random string that can’t be counted, and that’s that, isn’t it?

It certainly is harder to count, and it’s worth doing. But it’ll turn up in links, in screenshots, in forwarded emails. There’s a copy left on the computer of somebody who used to work there. However complicated you make the number on the gate, the house is only hard to find. The door still isn’t locked.

Use the two together. You can’t save on the lock.

### They can change it, but not all of it

There’s another half that gets missed even more easily. With your own order, of course you can change the note. So the code gets written like this: take whatever they’ve sent, and merge it in.

```js
const order = { id: 88213, eater: 'mona', note: 'No coriander', price: 42 };
const sent = { note: 'Extra lime', price: 1 };
console.log({ ...order, ...sent }.price);
```

It prints:

```text
1
```

There’s only a box for the note on the form, but anybody can write the request themselves. While they were at it they wrote in a `price` as well, and there goes forty-two dollars’ worth of laksa for one dollar.

This is called mass assignment. The way to deal with it is to think the other way round. Not “these few can’t be changed”, but “only this one can”. `note` is on the list, and nothing else gets taken. When there’s one more field in the table later on, it can’t be changed by default either.

### When there are a lot of rules, keep them in one place

In a real system there’s more than one rule. Your own you can see and change. Riders can see the ones they’re delivering, but can’t change the note. People on the help desk can see all of them, and each time they look it has to be written down.

If every endpoint writes its own, in three months nobody can say how it really is. Put them together in one function that asks three things: who, wants to do what, to which one.

```text
may(who, do what, which one) → yes / no
```

All the endpoints come and ask it. When a rule changes, only this place changes. When you want to know whether one’s been missed, look at who doesn’t come and ask.

In FastAPI, write “find this order, and it’s mine” as a dependency. Whichever endpoint needs it puts it among its parameters, and what it gets in its hands has already been checked.

Then write tests for it, and make a point of writing the “no” ones. Everybody likes to test that they can see their own. Hardly anybody goes and tests whether they can see other people’s, and of course it’s the second one that leaks.

## Topic · Who may change this record

### Before we start

1. Among the sites you've used, are there any with an address that ends in a string of digits? Have you ever wondered what would happen if you changed one? Only wonder. Don't go and try it on other people's sites.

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

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`owner.js`:

```js
import express from 'express';

const people = [
  { id: 1, name: 'lin', role: 'student' },
  { id: 2, name: 'zhou', role: 'student' },
  { id: 3, name: 'helen', role: 'teacher' },
  { id: 4, name: 'omar', role: 'teacher' },
];
const courses = [
  { id: 1, name: 'English', teacherId: 3 },
  { id: 2, name: 'Maths', teacherId: 4 },
];
const signups = [
  { id: 1, courseId: 1, studentId: 1, phone: '0400 000 001', paid: false },
  { id: 2, courseId: 1, studentId: 2, phone: '0400 000 002', paid: true },
  { id: 3, courseId: 2, studentId: 2, phone: '0400 000 002', paid: false },
];

const app = express();
app.use(express.json());

// Signing in is a pretend name badge for now: whoever the header says, that's who it is. Only in this exercise.
app.use((req, res, next) => {
  req.person = people.find((item) => item.name === req.get('X-User'));
  if (!req.person) {
    res.status(401).json({ error: 'Sign in first' });
    return;
  }
  next();
});

app.get('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (!signup) {
    res.status(404).json({ error: 'No such sign-up' });
    return;
  }
  res.json(signup);
});

app.patch('/signups/:id', (req, res) => {
  const signup = signups.find((item) => item.id === Number(req.params.id));
  if (!signup) {
    res.status(404).json({ error: 'No such sign-up' });
    return;
  }
  Object.assign(signup, req.body);
  res.json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running on port ' + port);
});
```

`as.js`, for asking as different people:

```js
// How to use it: node as.js lin GET 1      node as.js lin PATCH 1 '{"phone":"0400 000 009"}'
const [who, method, id, body] = process.argv.slice(2);
const res = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/signups/' + id, {
  method,
  headers: { 'X-User': who, 'Content-Type': 'application/json' },
  body,
});
console.log(who, method, id, res.status, await res.text());
```

In one terminal run `node --watch owner.js`. When you save, it starts again, and the data goes back to how it was. Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Change the port: type `export PORT=3005` first in both terminals. In the other terminal type `node as.js lin GET 1`, which means lin comes to look at sign-up number 1. On Windows, type it in Git Bash, or the single quotes won't work as they're written.

There are four people: `lin` and `zhou` are students, `helen` teaches English, and `omar` teaches Maths. Numbers 1 and 2 are sign-ups for English, and number 3 is for Maths. Number 1 is lin's, and numbers 2 and 3 are zhou's.

### Quick checks

1. (Step 1) The endpoint already checks for signing in. Why does it still leak?
2. (Step 2) Somebody opens another patient's file, and the endpoint says "You aren't allowed to see number 305". What has it given away?
3. (Step 3) The download address for a contract is a long random string. Somebody forwards it to a group chat. Should anyone who clicks on it get the contract?

### Goals

- Every time you take out a record, check what it has to do with this person.
- Only take the few things that are allowed to change.
- Write the rules in one place, and test the "no" ones.

### Leave out

How signing in works, permissions by role, which "Authentication and authorisation" covered, the row-level permissions that come with a database, and sharing with other people.

### References

<https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/>
<https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | As `lin`, look at number 2, and then change the phone on number 2. After that change your own number 1, handing in `{"paid":true,"studentId":2}` | Three things worked that shouldn't have: you saw zhou's phone number, changed it, and also turned your own into "paid" and put it under zhou's name |
| 2 | Write the rules first: students can only see and change their own; teachers can see the course they teach themselves, and can't change it. Write it as a function `may(person, action, signup)`, and use it for both the seeing and the changing endpoint. Answer 404 for a no | `lin GET 2` and `lin GET 9` are exactly alike, both 404. `helen GET 2` is 200, `helen GET 3` is 404, `helen PATCH 2` is 404. `lin GET 1` is still 200 |
| 3 | When changing, only take `phone`. If anything else is handed in, answer 400 and say clearly what can be changed | `{"phone":"0400 000 009"}` is 200. `{"paid":true}` is 400. `{}`, `{"phone":""}` and `{"phone":"  "}` are 400 too. Look at number 1 again: still not paid, and the phone number's still there |
| 4 | Write `owner.test.js` and test `may` with `node --test`: at least four "no" and two "yes". Then delete one condition in `may` on purpose | All green at first. After deleting, at least one turns red. Put it back and it's all green again |

### Tutor notes and answer key (for the AI only)

Only try this in this exercise. Remind me: changing numbers to look at things on other people's sites may be against the law, even if it's only out of curiosity.

**Step 1**

The commands: `node as.js lin GET 2`; `node as.js lin PATCH 2 '{"phone":"0000"}'`; `node as.js lin PATCH 1 '{"paid":true,"studentId":2}'`.

People who haven't signed in don't get in. That gate's fine. What leaks is "is this one theirs?"

Ask before moving on: There's no link to number 2 on the page at all. How did they find it?

Listen for: The numbers are 1, 2, 3. Count one on, and there it is.

**Step 2**

If I'm stuck: your own is `signup.studentId === person.id`, and `action` is `'read'` or `'edit'`. For the teacher, find the course in `courses` first and look at `teacherId`, and also `action === 'read'`. If nothing above has said yes, the last line is `return false`. Then write a `findFor(person, action, id)`: only if it's found and `may` says yes does it hand it over, and otherwise it's not found. Use it for both endpoints, and the lines with 404 don't have to change.

The `req.person` that `may` and `findFor` use is the one the server worked out. It isn't taken from `req.body`.

With the same 404, they can't tell whether it isn't there, or isn't theirs.

Ask before moving on: Why not just write `person.role === 'teacher'`?

Listen for: Then Omar could see the list for English too. What you have to look at is what they've got to do with this one, not what kind of person they are.

**Step 3**

If I'm stuck: write the list as `['phone']`, and use `Object.keys(req.body ?? {})` to find what isn't on it. Change `Object.assign(signup, req.body)` to `signup.phone = req.body.phone`. `phone` has to be there, has to be text, and can't be empty after `trim()`, or that's 400 too. If you only check whether there's anything extra, handing in a `{}` gets through, and the phone number's changed to `undefined`.

Don't write "`paid` can't be changed", write "only `phone` can". When there's one more field later on and somebody forgets to deal with it, it still can't be changed.

Ask before moving on: What about quietly dropping the extra things, and not answering 400?

Listen for: That's safe too. It's just that when the front end gets a field's name wrong, it'll think the change was made.

**Step 4**

If I'm stuck: move `may` and `courses` to `rules.js` with `export`, and `import` them from there in `owner.js`. If you `import` `owner.js` itself, the server starts up as well. `import test from 'node:test'; import assert from 'node:assert/strict';`. Use a few plain objects as people and sign-ups, there's no need to run the server.

Four "no", for reference: lin looks at number 2, helen looks at number 3, helen changes number 2, and lin does `'delete'` to her own number 1, which the rules don't say anything about yet. Two "yes": lin changes number 1, and helen looks at number 2.

Delete `action === 'read' &&`, and "helen changes number 2" should turn red.

Ask before moving on: You add a new endpoint, `DELETE /signups/:id`. How do you make sure it isn't forgotten?

Listen for: Take it from `findFor` too, and don't go looking in `signups` directly. `may` has never heard of `delete`, so it's a no for everybody, and to open it you have to write it down in the rules. When reading the code, search for `signups.find`, and there should be only one.

**Watch for**

Only hiding other people's on the page, while the endpoint still gives them out. Checking the endpoint for seeing, and forgetting the ones for changing and deleting, or checking a single one, and forgetting exports and lists. Believing the `studentId` in the request, and taking it as "who I am". Using a list of what can't be changed, and missing a field that was added.

### Quick check answers (for the AI only)

1. Signing in only says who they are. Nothing checked whether this record is theirs.
2. That there really is a number 305. With a 404 they can't tell whether it isn't there or isn't theirs.
3. No. It still has to check who's asking and whether they may see it. Hard to guess isn't locked.

### Explain it back

1. A workmate says, "We use UUIDs. Nobody can guess them, so we don't have to check." What do you say?
2. How do you stop users from seeing each other's data?

For the AI only: It's good that they're hard to guess, but links get forwarded, end up in screenshots, and stay in logs. Whoever gets hold of one is in. The server still has to look at whether this one's theirs. Every time I load a record, I check that it belongs to the signed-in user, or that they have a reason to see it. The user ID comes from the session, not from the request. If it isn't theirs, I return 404.

### Next

XSS, CSRF and SQL injection: the rules are all written correctly, and still somebody stuffs things in through the form.
