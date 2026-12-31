---
name: What middleware is
line: You added one line that prints something, and now nothing on the site will open.
need: Having written routes with Express, and passing a function as an argument
time: 35 min
out: A middleware that records every request, and a sign-up door you can close
where: signup-api
checked: 2026-12-27
---
## Explanation

At the automatic car wash you sit in the car with the windows up, in neutral.

A chain pulls the car along. First you’re covered in foam, then come the brushes, then the rinse, and at the end two rows of big blowers roaring away. Every station only looks after its own bit. When it’s done, it passes the car on to the next.

### Passed on from station to station

When a request goes into Express, that’s the kind of lane it’s on. The stations before the route are called middleware.

Build a lane with the most ordinary functions, and save it as `carwash.mjs`:

```js
function wash(stations, car) {
  let at = 0;
  function next() {
    const station = stations[at];
    at += 1;
    if (station) station(car, next);
  }
  next();
}

const foam = (car, next) => {
  car.foam = true;
  console.log(car.plate, 'foam');
  next();
};
const rinse = (car, next) => {
  car.foam = false;
  console.log(car.plate, 'rinse');
  next();
};
const exit = (car) => {
  console.log(car.plate, car.foam ? 'comes out covered in suds' : 'comes out clean');
};

wash([foam, rinse, exit], { plate: "Lin's car:" });
```

It prints:

```text
Lin's car: foam
Lin's car: rinse
Lin's car: comes out clean
```

Each function’s given two things, the car and `next`. Call `next()`, and the car goes on to the next station.

You can leave things on the car. The first station wrote `car.foam`, and the next one can see it. In Express, the car is `req` and `res`. The content that’s been read, the number that’s been given out: an earlier station puts them on, and a later one takes them off and uses them.

### You can’t change the order

Swap two of the stations, and don’t touch a word of the rest:

```js continues
wash([rinse, foam, exit], { plate: "May's car:" });
```

It prints:

```text
May's car: rinse
May's car: foam
May's car: comes out covered in suds
```

Every station’s in good order and there’s no error, and the car’s a sight. More than half the trouble with middleware is of this kind. Look at any of them alone and it’s right, and they’ve been put in the wrong order.

### In Express it’s just this one line

```js not-run
app.use((req, res, next) => {
  req.arrivedAt = Date.now();
  next();
});
```

`app.use` adds a station to the lane, and wherever you write it in the code, that’s where it stands. The cars go from top to bottom.

And not every car needs waxing. A station that’s only for one route is written in that route, between the address and the function at the end:

```js not-run
app.get('/wax', checkTicket, (req, res) => {
  res.send('All waxed');
});
```

There are no brackets after `checkTicket`. You’re handing the station over to Express, to switch on when a car comes, and not switching it on now.

### Some stations don’t let you through

The attendant at the entrance takes a look and says, “Your sunroof’s open. You can’t go in like that.” The car stops here, and goes no further.

Middleware can do that too. It answers by itself, and that’s the end of this trip. Those without a ticket, those who aren’t signed in, get stopped at a station like this, and the ones further on never know they came.

So in the end every station has to finish somehow. Either it passes the car to the next one, or it says all there is to say itself. What if it does both? What if it does neither? You’ll do each once in the exercise, and see what the person in the car gets to see.

### When the car doesn’t come out

| What you see | Look here first |
|---|---|
| You added a station, and there’s not one word from it in the log | Where’s it standing? Has somebody before it already answered? |
| Something you need further on is empty | Has the station that puts it there ended up behind you? |
| `next is not a function` | The function’s one parameter short, or they’re in the wrong order. |
| You don’t know which station the request got to | Print one word at the start of every station, and count where it breaks off. |

## Topic · What middleware is

### Before we start

1. There's something every address has to do, such as noting down who came. Where would you write it?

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

Open the folder in VS Code and make a new `middleware.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

const seats = { 'Saturday morning': 3, 'Sunday afternoon': 0 };

const app = express();

app.use((req, res) => {
  console.log(req.method, req.url);
});

app.get('/seats', (req, res) => {
  res.json(seats);
});

app.post('/signups', (req, res) => {
  res.status(201).json({ message: "You're signed up" });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/seats');
});
```

Run `node --watch middleware.js`. When you change something and save, it runs again by itself. Open another terminal for `curl -i -m 5`, where `-m 5` means wait 5 seconds at most. To sign up, use `curl -i -m 5 -X POST http://localhost:3000/signups`.

### Quick checks

1. (Step 1) What happens if a middleware doesn't write `next()`?
2. (Step 2) The middleware's already answered. Does it still need `next()`?
3. (Step 3) You write `app.use` below all the routes. When does it run?

### Goals

- Say that a middleware has only two ways to go: pass it on, or answer itself.
- Put them in order by "who has to go first".

### Leave out

Error handling with four parameters, which comes in the topic on one shape for every error; checking who's signed in; and how to choose middleware other people have written.

### References

<https://expressjs.com/en/guide/writing-middleware.html>
<https://expressjs.com/en/guide/using-middleware.html>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask for `/seats` once and see what each of the two terminals says. Then fix that printing line so it isn't in the way | Before, `GET /seats` was printed and `curl` waited the full 5 seconds. After, there's something on both sides |
| 2 | Write a `checkOpen`, with a variable `open` that remembers whether sign-ups are open today. When they aren't, it answers 403 and `{"error":"No sign-ups today"}` itself. Put it only on the sign-up route | When `open` is `false`, signing up is 403 and `/seats` is as usual. Change it to `true` and signing up is 201 |
| 3 | Move the piece that records requests below all the routes. Guess first which of `/seats` and `/abc` will still be printed, then try | Only `/abc` was printed. You can say why. At the end you moved it back up |

### Tutor notes and answer key (for the AI only)

**Step 1**

A request comes in like a form that's passed along a row of counters from top to bottom. The function in `app.use` is a counter in front of the routes, and it's called middleware. Every counter has three things: `req`, `res` and `next`. When it's done its own job, it has to call `next()` for the form to go on. If it doesn't pass it on and doesn't answer, the other side just waits.

If I'm stuck: it was printed, so how far did the form get? Was the route called? The function has only two parameters now.

Ask before moving on: "It won't open", or "it just waits". Which is it this time? Did the server stop?

Listen for: It just waits. The server didn't stop. The form's stuck halfway.

**Step 2**

A counter may also not pass it on. It answers by itself, and the trip ends there.

If I haven't used it, show me how it's written first: `app.get('/report', checkTeacher, (req, res) => { … })`. `checkTeacher` only looks after this one route.

There are two ways, and you choose one: `next()`, or answer. If you answer and then call `next()`, somebody further on answers again, and the terminal says `Cannot set headers after they are sent to the client`.

If I'm stuck: write `function checkOpen(req, res, next)` first. When it's closed, answer 403, then `return`. What you pass in is the function's name, with no brackets after it.

Ask before moving on: Write this door as `app.use(checkOpen)` at the very top. Who else does it stop?

Listen for: Every address. You couldn't even see how many places are left.

**Step 3**

Have me write down a guess first. Whoever's written first gets it first. The `/seats` route has already answered, so the form goes no further. Nobody claims `/abc`, so it goes all the way to the bottom.

If I'm stuck: who answered `/seats`? Was there a `next()` after the answer? Is there a route that takes `/abc`? Only move it, and don't change anything else.

Ask before moving on: `express.json()` is middleware as well. Why does everybody write it at the top?

Listen for: It has to open what's been sent first, so the routes below can use it.

**Watch for**

Writing `app.use(checkOpen())`. That calls it first and hands in the result, and `checkOpen` gets no `req`. Making middleware out of rules like whether there are enough places. That depends on which course it is, and it's clearer in the place that handles the sign-up. More and more middleware, with every request going through all of it. If only one route needs it, put it only on that route.

### Quick check answers (for the AI only)

1. If it hasn't answered either, the other side waits and waits, and nothing further along gets a turn.
2. No. If you call it, the next one answers as well, and one request can only be answered once.
3. When no route above it has answered, for example because there's no such address. That's a good place for the 404.

### Explain it back

1. A workmate says, "The whole API's stuck, and there's no error." Where do you look first?
2. What does next() do in Express?

For the AI only: Look at the middleware that was added last, and whether there's any way through it with neither `next()` nor an answer. It passes the request to the next middleware or route. If you neither call it nor send a response, the request hangs.

### Next

Layers: routes, business rules and data
