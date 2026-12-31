---
name: GET, POST, PUT, PATCH, DELETE
line: Bad connection. You press Enrol twice, and now there are two of you on the list.
need: Read one request and response
time: 30 min
out: A table that says what happens if you send it again
checked: 2026-12-25
---
## Explanation

It’s a bit chilly in here. You point the remote at the air conditioner and press the button for one degree warmer. Nothing. You press it again. Still nothing. You take two steps closer and press once more.

A moment later the air conditioner goes beep, beep, beep.

If the remote had a button that just said 26, you could press it as often as you liked and get 26.

When the connection’s bad, browsers and phone apps press the button again too.

### The address says who, the method says what

Every request starts with a word in capitals. That’s the method. Take a playlist.

| What you want | How it’s written |
|---|---|
| See which songs are on it | `GET /songs` |
| Add one | `POST /songs` |
| Replace everything we have on number 7 | `PUT /songs/7` |
| Change only the title of number 7 | `PATCH /songs/7` |
| Delete number 7 | `DELETE /songs/7` |

There’s no number in the address when you add one, because the song doesn’t have a number yet. It’s waiting for the server to give it one. The other three are about a song that’s already there, so you need to say which.

`POST` actually has a wider meaning, closer to “deal with this, would you?” Use it for things that don’t fit the others, such as sending an email.

### The word’s a promise. People write the code

Write `DELETE` and no hand comes out to delete anything. The server receives a word. Whether it deletes something, and how, is up to the code on the back end. You could perfectly well write a server that deletes a song whenever it hears `GET`. It would run.

So why keep the promise? Because your server isn’t the only one listening. Browsers, search engines and the caches in between that save everybody some traffic all take these words at face value. `GET` is supposed to look and not touch, so they feel free to look whenever they like, look early, and keep what they saw for next time. Hide something that changes data behind a `GET`, and sooner or later somebody will helpfully take an extra look for you.

### The whole lot, or a few details?

`PUT` and `PATCH` both change something. They differ over the parts you didn’t mention. Two small functions can play the roles. Save this as `song.mjs` and run `node song.mjs`.

```js
const song = { title: 'Serenade', singer: 'Marg' };
const sent = { title: 'Serenade (slow)' };

const patch = (old, sent) => ({ ...old, ...sent });
const put = (old, sent) => ({ ...sent });

console.log(patch(song, sent));
console.log(put(song, sent));
```

It prints:

```text
{ title: 'Serenade (slow)', singer: 'Marg' }
{ title: 'Serenade (slow)' }
```

We handed over exactly the same thing both times, just a title. `PATCH` hears “change the title to this and leave the rest”. `PUT` hears “here’s the new version, bin the old one”, and that’s the end of Marg. There’s no error. You really did send only that much.

### Press it again. Then what?

Back to the air conditioner.

```js
const room = { temp: 23 };
const up = () => { room.temp += 1; };
const setTo = (n) => { room.temp = n; };

up(); up(); up();
console.log('One degree up, three times:', room.temp);

setTo(24); setTo(24); setTo(24);
console.log('Set to 24, three times:', room.temp);
```

It prints:

```text
One degree up, three times: 26
Set to 24, three times: 24
```

If doing something once and doing it many times leave things in the same state, it’s called idempotent. It’s an awkward word. Remember the button that says 26.

It matters because when a connection drops, you can’t tell which end it dropped at. Maybe the request never arrived. Maybe it arrived, the job was done, and only the “done” got lost on the way back. From where you’re sitting they look identical. A spinner, then a timeout.

Whether it’s safe to send again depends on the method. By agreement, `GET`, `PUT` and `DELETE` should be idempotent. What counts is the state the data ends up in. The replies may differ. Delete a song a second time and the server might say there’s no such song. That’s still idempotent. The song is only gone once.

`PATCH` could go either way. Send “make the temperature 24” twice and no harm’s done. Send “one degree more” twice and you’re back with the beeping air conditioner.

### And of course it’s the POST that drops out

`POST` makes no promise to be idempotent, yet it’s often in charge of the very things you don’t want twice. Placing an order, paying, sending a message.

A common answer is to give this particular action a number. Make one when the button is pressed and send the same one if you have to try again. The server checks first. If it’s already dealt with that number, it doesn’t do the job again. It gives you the same answer as last time. Payment companies often have a field for this in their APIs, called an idempotency key.

| What you see | Most likely |
|---|---|
| Changed the title and lost the singer | You sent half of it with `PUT`. Use `PATCH`, or send everything. |
| The play count is always too high | “Add one” got sent again. |
| `404`, but the address is right | The method can do that too. This address only takes `POST` and you sent `GET`. A more careful server replies `405`. |
| You can’t get the address bar to send a `POST` | The address bar only sends `GET`. Use `curl -X POST` or a few lines of `fetch`. |

## Topic · GET, POST, PUT, PATCH, DELETE

### Before we start

Looking at courses, enrolling and cancelling. What trouble could we get into if all three used the same kind of request?

### Starting code

Make a new folder, open it in VS Code and add this file. We only try things on it here. We don't change it.

server.mjs

```js
import { createServer } from 'node:http';

const courses = [{ id: 1, name: 'English', seats: 10 }];
let nextId = 2;

async function readBody(request) {
  let text = '';
  for await (const part of request) text += part;
  return text ? JSON.parse(text) : {};
}

const server = createServer(async (request, response) => {
  const id = Number(request.url.split('/')[2]);
  const course = courses.find((item) => item.id === id);
  const body = await readBody(request);
  let result = courses;

  if (request.method === 'POST') {
    result = { id: nextId++, name: body.name, seats: body.seats };
    courses.push(result);
  } else if (request.method === 'PUT' && course) {
    course.name = body.name;
    course.seats = body.seats;
    result = course;
  } else if (request.method === 'PATCH' && course) {
    if (body.name !== undefined) course.name = body.name;
    if (body.seats !== undefined) course.seats = body.seats;
    result = course;
  } else if (request.method === 'DELETE') {
    if (course) courses.splice(courses.indexOf(course), 1);
    result = { left: courses.length };
  }
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(result) + '\n');
});

server.listen(3000, '127.0.0.1', () => console.log('Open: http://localhost:3000/courses'));
```

Run node server.mjs, leave it open and use a second terminal for commands. The data lives in memory only. Stop it and run it again to start afresh.

### Quick checks

1. (Step 1) Opening a message marks it as read. Somebody wants to do the marking with a `GET` to `/messages/7/read`. Is that a good idea?
2. (Step 2) A profile has a name, a phone number and a city. You send only a new city. What's left after a `PUT`, and after a `PATCH`?
3. (Step 3) The same `POST` that adds a song arrives twice, and so does the same `PUT`. What does the data look like?

### Goals

- Choose a suitable method for looking, adding, changing and deleting.
- Say whether sending a request again could cause trouble.

### Leave out

HEAD, OPTIONS, designing a full set of addresses and what to reply when something fails, which comes next.

### References

<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods>
<https://curl.se/docs/manpage.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at the courses with GET, then add Maths with POST | A second look shows two courses, and the new one has its own number |
| 2 | Change only the places in English with PATCH, then try PUT with only the places | The name survives PATCH and disappears after PUT, and I can say why |
| 3 | Send GET, POST, PUT and DELETE twice each, unchanged, and fill in a table | The table says for each whether the data changed again after the second one |

### Tutor notes and answer key (for the AI only)

**Step 1**

The method says what you want to do. GET looks. POST often creates. GET must not change anything, because browsers and search engines send GET freely. A link that deletes something when opened would be a disaster. If curl is new, show the form with another course, `curl -X POST -H 'Content-Type: application/json' -d '{"name":"History","seats":5}' http://localhost:3000/courses`. -X is the method, -H a header and -d the content. Hints in order: look with `curl http://localhost:3000/courses`. Add by replacing the name and places in that example. Single quotes outside, double inside, all straight. Curly quotes give a JSON error that stops the server. Fix them and run it again.

Ask before moving on: Who gave the new course its number, you or the server? Why do it that way?

Listen for: The server. When several people add courses at once, only it knows the next number.

**Step 2**

PATCH changes some details. PUT replaces the whole thing. The address now has a number, /courses/1, to say which. Without it nothing changes. Hints in order: send only `{"seats":8}` both times. Use PATCH and look. Use PUT and see where the name went.

Ask before moving on: How would you use PUT to change only the places and keep the name?

Listen for: Send both the name and the places, because it replaces everything.

**Step 3**

On a bad connection you can't tell whether the last one worked, so people send again. Know beforehand if that's safe. When once and many times end in the same result, that's idempotent. By agreement GET, PUT and DELETE should be. POST doesn't promise it. The method isn't a switch. The server's code decides what really happens. Hints in order: look at the list, send twice, look again. Send the same content in both PUTs. Compare the data at the end, not the two replies.

Ask before moving on: Enrolling uses POST and someone double-clicks. What could you do? One idea will do.

Listen for: Open answer. Disable the button after a click, or have the server check whether this person is already enrolled. The first isn't enough by itself.

### Quick check answers (for the AI only)

1. No. It changes something, and `GET` should only look. A browser may fetch it early or again, and then it's marked as read and nobody's read it.
2. After the `PUT`, only the city, because it replaces the lot. After the `PATCH`, all three, with the new city.
3. The `POST` may have added the song twice. The `PUT` leaves it as it would be after one, because it's the same whole version both times. `DELETE` is like that as well.

### Explain it back

Why shouldn't “cancel my place” be an ordinary link? What does idempotent mean, and which methods should be?

For the AI only: A link sends GET. A browser or preview tool may open it by itself and cancel before anyone has clicked. Idempotent means sending the same request again leaves the data in the same state. GET, PUT and DELETE should be. POST usually isn't.

### Next

Status codes: 200, 400, 401, 403, 404, 500
