---
name: Name resources and URLs
line: Someone posted a link in the group chat. The chat app had a look at it first, to be helpful, and one sign-up was gone.
need: Having written a few routes with Express, and taking a number out of an address
time: 35 min
out: A set of addresses you can guess from the first two
where: signup-api
checked: 2026-12-30
---
## Explanation

You’re at a friend’s place and you need a pair of scissors. You try the kitchen drawer first, then the desk, and most likely you’ve found them.

There are also homes where the scissors are in a biscuit tin on the second shelf of the linen cupboard. The owner finds that very handy. The owner put them there.

It’s the same with the addresses of an API. Whoever wrote them sees them every day and doesn’t find them odd. Whoever comes to use them is standing at the door, and can only guess.

### Four people, four ways to guess

The back end of a small cinema has been written by four people, one after another, and these are the addresses they left:

```text
/getMovies
/movie?id=7
/screening_list_by_movie?movie=7
/cancelTicket?no=31
```

Each one by itself makes sense. But if you want the details of one screening, is it `/getScreening` or `/screening?id=`? Is the number called `id` or `no`? You can’t guess, so every time you have to go and look it up, or ask someone.

People who choose names all have their own ideas, and that’s fine. What matters is settling on one rule, so that nobody has to think about the next address.

### The address says what, the method says how

The most common rule today is this. The address has only the name of a thing in it, and that thing’s called a resource. Looking, adding, changing and deleting are left to the HTTP method.

| What you want to do | The request |
|---|---|
| See all the movies | `GET /movies` |
| See movie 7 | `GET /movies/7` |
| See when movie 7 is on | `GET /movies/7/screenings` |
| Buy a ticket | `POST /tickets` |
| Return ticket 31 | `DELETE /tickets/31` |

Once you’d seen the first two lines, you could have written the rest yourself. With the same `/tickets/31`, `GET` looks at it and `DELETE` returns it, and the address stays as it is.

How to write the names isn’t laid down in the standard, and the guides that companies publish don’t all agree. These are used a lot:

- **Plural**: `/movies` is the whole shelf, and `/movies/7` is one on the shelf.
- **Small letters, and a hyphen between two words**: `/gift-cards`, not `/giftCards`, and not `/gift_cards`.
- **Numbers, not names**: a movie’s title can change, and two can have the same one. Numbers don’t.
- **Filters go after the question mark**: `/movies?lang=fr`. It’s still the same shelf of movies, only you’ve picked some out.

If a project already uses another set, go along with it. Being the same all the way through matters more than which set is prettier.

### Two layers are enough

`/movies/7/screenings` reads nicely, so somebody kept going:

```text
/cinemas/2/movies/7/screenings/88/tickets/31
```

To look at one ticket, you first have to know which cinema it’s at, which movie and which screening. But there’s only one ticket 31, and `/tickets/31` finds it.

One layer inside another is there to say “whose”. If something has a number of its own, let it have an address of its own.

### Looking at a thing shouldn’t make it disappear

Back to that `/cancelTicket?no=31`. Type it into a browser and it works, which is very convenient, and convenient enough to be a little frightening.

With `GET`, it’s agreed that you only look and don’t touch. So when other software comes across a `GET`, it goes and looks by itself without worrying. Search engines follow one link after another. Chat apps fetch you a preview picture. Browsers get the next page ready ahead of time. None of them mean any harm, and none of them know that every look at this address returns a ticket.

The standard calls methods like that, which only look and don’t touch, safe. Safe here isn’t about keeping bad people out. It means click as much as you like, nothing will happen.

So for changing and deleting, use `POST`, `PATCH` and `DELETE`, and not `GET`.

### Some things don’t feel like things

A screening’s a thing. Returning a ticket is something you do. If you also have to give a reason and work out a fee, one `DELETE` can’t hold all of it.

One way is to treat the doing as a thing too. Every time a ticket’s returned, it leaves a refund slip behind, so that’s `POST /tickets/31/refund`. If you want to find out later why it was returned, `GET` the same address.

Some teams simply write `POST /tickets/31/cancel`. You can understand it, and it doesn’t break the rule about not changing data by looking. This is the sort of thing you can talk over. There’s no need to argue about it until the credits roll.

### Capital letters, and that last slash

When an address reaches the server, frameworks have their own ideas of what counts as “the same one”. With only one route written, `/movies`, I tried each of these once:

| The address that comes | Express 5 | FastAPI |
|---|---|---|
| `/movies` | Found | Found |
| `/movies/` | Found | 307, please go to `/movies` |
| `/Movies` | Found | 404 |

Express is easygoing. That’s how it is by default, and you can turn it off. The trouble with easygoing is that when the front end gets the capitals wrong, nobody finds out for a long time, and the day the back end changes frameworks, it all breaks at once. So both sides write it as the documentation has it, and don’t count on being let off.

### The name’s changed, and the regulars still have the old one

If an address was badly named, can you change it? You can, as long as you remember that some people have the old one written down. A web page can be swapped over today, all at once. An app on a phone can’t. Some people don’t update for six months.

What’s usually done is to keep both for a while. The old one points the way and sends whoever comes to the new address, and once nobody comes any more, you take it down.

For an old `GET` address, pointing the way with 301 is fine. Be careful with the other methods. Some programs, when they follow a 301, change `POST` to `GET`. To have it go across just as it is, use 308.

## Topic · Name resources and URLs

### Before we start

1. You see an address like `GET /deleteSignup?id=1`. What seems wrong with it? It's fine if you can't quite say.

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

Open the folder in VS Code and make a new `names.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Coding', left: 1 },
];
let signups = [
  { id: 1, courseId: 1, name: 'Lin' },
  { id: 2, courseId: 1, name: 'May' },
  { id: 3, courseId: 3, name: 'Zhou' },
];

const app = express();
app.use(express.json());

app.get('/getCourses', (req, res) => {
  res.json(courses);
});

app.get('/course', (req, res) => {
  res.json(courses.find((item) => item.id === Number(req.query.id)));
});

app.get('/signup_list_of_course', (req, res) => {
  res.json(signups.filter((item) => item.courseId === Number(req.query.course)));
});

app.get('/deleteSignup', (req, res) => {
  signups = signups.filter((item) => item.id !== Number(req.query.id));
  res.json({ ok: true, count: signups.length });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/getCourses');
});
```

Run `node --watch names.js`. When you change something and save, it runs again by itself, and the list goes back to the start too. For looking, use the browser, or open another terminal and type `curl -i address`. When there's a `?` in the address, put it in single quotes.

Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch names.js`. For the addresses below, go by what comes after "Running", and don't just remember 3000.

### Quick checks

1. (Step 1) `GET /courses/2/cancel` cancels a course. One morning it's been cancelled and nobody clicked on anything. What could have happened?
2. (Step 2) `/courses/2` and `/course?id=2`: why do most people choose the first?
3. (Step 3) Does `/courses/1/signups/3` need to be that long?

### Goals

- Write something that has to be done as "method plus noun", so that anyone who's seen the first two can guess the rest.
- Say why an address for looking at things can't change things.
- Tell what goes in the path, what goes after the question mark, and when to put one layer inside another.

### Leave out

What to send back and which status code, which is the next topic, paging, version numbers for APIs, and GraphQL.

### References

<https://www.rfc-editor.org/rfc/rfc9110.html#name-safe-methods>
<https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design>
<https://google.aip.dev/122>
<https://expressjs.com/en/guide/routing.html>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open each of the four addresses once. Then open `/deleteSignup?id=1` once in the browser, and go back to the list for English. Write a table: the address now, what it's meant to do, what's wrong with it | The list for English goes from two people to one. The table has four rows, and you can name one thing wrong in each |
| 2 | Change the two for looking at courses to `/courses` and `/courses/:id`. When there's no such course, say so | `/courses` is three courses, `/courses/2` is Maths, and `/courses/9` is 404, not a blank any more |
| 3 | Change the list for one course to `/courses/:id/signups`, and cancelling a sign-up to `DELETE /signups/:id` | `/courses/1/signups` is two people, `/courses/2/signups` is `[]`, and `/courses/9/signups` is 404. After a `curl -X DELETE` there's one person fewer. Open `/signups/2` in the browser, and nobody's gone |
| 4 | Don't take the old `/getCourses` down yet. Have it point to the new address, and take away the other three old ones. Then name three new jobs, only writing them down and not building them | With `curl -i` you see 301 and `Location: /courses`, and the browser goes there by itself. The three names belong to the same set as the ones before |

The three jobs to name in step 4: change the name on sign-up 3; see only the courses that still have places; join the waiting list for a course.

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me only look and fill in the table, and change nothing yet. Chat apps making a preview, search engines, browsers loading ahead: they all send `GET` by themselves. They only dare to because the standard says that `GET` just looks and doesn't touch.

If I'm stuck: which of the four addresses have a verb in them? Do the two that say "which course" use the same name for it? Which one changes something when you only look?

The four faults: `/getCourses` has a `get` too many, since the method's already said that. `/course` is singular and doesn't match the others, and for a number that isn't there it still answers 200 and a blank. `/signup_list_of_course` uses underscores, and the number's called `course` and not `id`. `/deleteSignup` deletes with `GET`. If I've got the sense of it, that counts.

Ask before moving on: Change the fourth to `POST /deleteSignup?id=1`. Is the danger still there? Is the name all right now?

Listen for: Nobody can look it away any more. But it's still a new name for every job, and you'd have to guess the next one all the same.

**Step 2**

The plural `/courses` is a whole shelf, and `/courses/2` is one of the books on it.

If I'm stuck: the number comes from `req.params.id` and it's text, so put it through `Number()` before comparing. If it isn't found, answer 404 first, then `return`.

Ask before moving on: To see only the courses that still have places, would you write `/courses/open` or `/courses?open=true`?

Listen for: The second. They're still courses, only some have been picked out. Written as `/courses/open`, it looks just like `/courses/:id`, and the two would fight over who goes first.

**Step 3**

If I'm stuck: see first whether the course is there, then pick out the list. Nobody having signed up and there being no such course are two different things. For deleting, use `app.delete`. If it's found, delete it and `res.status(204).end()`. If not, 404. This one deletes things, so before typing it, look whether the port's the same as in the "Running" line: `curl -i -X DELETE http://127.0.0.1:3000/signups/1`.

Opening `/signups/2` in the browser shows `Cannot GET /signups/2`, and that's right. The address bar only sends `GET`, and there's nothing written here for it to look at.

The list goes inside the course, because that says whose list it is. A sign-up has a number of its own, so to cancel it you don't have to say first which course it's for.

Ask before moving on: Keep going like `/courses/1/signups/3/name`. What's wrong with that?

Listen for: There's only one sign-up 3, so the course's number in front is one too many. And if somebody gets it wrong and writes `/courses/2/signups/3`, you'd have to decide which of the two to believe.

**Step 4**

If I'm stuck: `res.redirect(301, '/courses')`. Browsers remember a 301, so if you keep changing it and see no difference, look with `curl -i`, or open a private window.

Suggested names: `PATCH /signups/3`; `GET /courses?open=true`; `POST /courses/2/waitlist`, or `/courses/2/waitlist-entries`. The words can be different, but they have to be nouns, the method has to be right, and they have to belong to the same set as the ones before. These are common rules, and not the law. If you join a project that already has another set, go along with that.

Ask before moving on: An old address is still being used with `POST` by an app on people's phones. What happens if you point that one the way with 301 too?

Listen for: When they follow it, some programs change `POST` to `GET` and leave the content behind. It has to be 308, or let the old address go on doing its job until nobody comes any more.

**Watch for**

Making a verb address for every action you see, `/updateName`, `/changePhone`, one for each field. Use `PATCH /signups/3` instead. Moving the names of the database tables straight into the addresses. The addresses are for the people who use them, and the tables will change. Putting `.json` or `/api/v1/getAll` in the names. Whether there's an `/api` in front depends on the project, and doesn't affect the rules here. Putting personal information in an address, `/signups?phone=…`. Addresses stay in logs and in the browsing history.

### Quick check answers (for the AI only)

1. Something opened the address by itself, such as a search engine or the preview in a chat app. `GET` is only for looking, so nobody expects it to change anything.
2. The number says which one it is, so it belongs in the path, and `/courses` and `/courses/2` make a pair. What comes after the question mark is for filtering.
3. No. A signup has a number of its own, so `/signups/3` finds it.

### Explain it back

1. A workmate says, "It works if you delete with `GET`, so why go to the trouble?" What do you answer?
2. How do you name your API endpoints?

For the AI only: It does work, but other software will go and click on a `GET` by itself. One preview or one visit from a search engine, and the data's gone. Delete with `DELETE`, and nobody sets it off in passing. I use plural nouns for resources and let the HTTP method say what to do. For example, GET /courses lists them, and DELETE /signups/3 cancels one sign-up.

### Next

What create, update and delete should return: you've got the addresses, and now it's about what they should say back.
